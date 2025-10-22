import { useState, useEffect, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as knnClassifier from '@tensorflow-models/knn-classifier';

export interface GestureData {
  keypoints: number[];
  label: string;
}

export const useGestureModel = () => {
  const [classifier, setClassifier] = useState<knnClassifier.KNNClassifier | null>(null);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);

  useEffect(() => {
    const initClassifier = async () => {
      console.log('Initializing KNN classifier...');
      try {
        const classifierInstance = knnClassifier.create();
        setClassifier(classifierInstance);

        // Try to load saved model from localStorage
        try {
          const savedModel = localStorage.getItem('gestureModel');
          if (savedModel) {
            const modelData = JSON.parse(savedModel);
            console.log('Loading saved model with data:', Object.keys(modelData));
            await classifierInstance.setClassifierDataset(
              Object.fromEntries(
                Object.entries(modelData).map(([label, data]: [string, unknown]) => [
                  label,
                  tf.tensor(data as number[])
                ])
              )
            );
            console.log('Model loaded successfully');
          } else {
            console.log('No saved model found');
          }
        } catch (error) {
          console.error('Error loading saved model:', error);
        }

        console.log('KNN classifier initialized');
      } catch (error) {
        console.error('Failed to initialize classifier:', error);
      }
    };

    initClassifier();
  }, []);

  const trainModel = useCallback(async (trainingData: GestureData[]) => {
    if (!classifier) {
      console.warn('Classifier not initialized');
      return;
    }

    console.log(`Training model with ${trainingData.length} samples`);
    setIsTraining(true);
    setTrainingProgress(0);

    try {
      // Clear existing data
      classifier.clearAllClasses();

      // Group data by label
      const dataByLabel: Record<string, number[][]> = {};
      trainingData.forEach((item, index) => {
        if (!dataByLabel[item.label]) {
          dataByLabel[item.label] = [];
        }
        dataByLabel[item.label].push(item.keypoints);

        // Update progress
        setTrainingProgress((index + 1) / trainingData.length * 100);
      });

      console.log('Training data grouped by labels:', Object.keys(dataByLabel).map(label => `${label}: ${dataByLabel[label].length} samples`));

      // Add examples to classifier
      for (const [label, keypoints] of Object.entries(dataByLabel)) {
        console.log(`Adding ${keypoints.length} examples for label: ${label}`);
        const tensor = tf.tensor2d(keypoints);
        classifier.addExample(tensor, label);
        tensor.dispose();
      }

      // Save model to localStorage
      const dataset = await classifier.getClassifierDataset();
      const modelData: Record<string, number[]> = {};
      Object.keys(dataset).forEach(label => {
        modelData[label] = Array.from(dataset[label].dataSync());
      });
      localStorage.setItem('gestureModel', JSON.stringify(modelData));
      console.log('Model trained and saved successfully');

    } catch (error) {
      console.error('Error training model:', error);
    } finally {
      setIsTraining(false);
      setTrainingProgress(0);
    }
  }, [classifier]);

  const predict = useCallback(async (keypoints: number[]): Promise<{ label: string; confidence: number } | null> => {
    if (!classifier || keypoints.length === 0) {
      console.warn('Classifier not ready or no keypoints');
      return null;
    }

    try {
      const tensor = tf.tensor2d([keypoints]);
      const result = await classifier.predictClass(tensor);
      tensor.dispose();

      if (result.label && result.confidences) {
        const confidence = result.confidences[result.label] || 0;
        console.log(`Prediction: ${result.label} (${(confidence * 100).toFixed(1)}% confidence)`);
        return {
          label: result.label,
          confidence
        };
      } else {
        console.log('No prediction result');
      }
    } catch (error) {
      console.error('Error predicting:', error);
    }

    return null;
  }, [classifier]);

  const clearModel = useCallback(() => {
    if (classifier) {
      classifier.clearAllClasses();
      localStorage.removeItem('gestureModel');
    }
  }, [classifier]);

  return {
    trainModel,
    predict,
    clearModel,
    isTraining,
    trainingProgress
  };
};