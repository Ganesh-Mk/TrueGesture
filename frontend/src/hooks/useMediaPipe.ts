import { useState, useEffect, useRef } from 'react';
import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

export interface Keypoint {
  x: number;
  y: number;
  z: number;
}

export const useMediaPipe = () => {
  const [hands, setHands] = useState<Hands | null>(null);
  const [keypoints, setKeypoints] = useState<Keypoint[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const cameraRef = useRef<Camera | null>(null);

  useEffect(() => {
    let isMounted = true;

    const initializeHands = async () => {
      if (isInitialized) return; // Prevent multiple initializations

      console.log('Initializing MediaPipe Hands...');
      try {
        const handsInstance = new Hands({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          }
        });

        handsInstance.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        handsInstance.onResults((results) => {
          if (!isMounted) return;

          if (results.multiHandLandmarks && results.multiHandLandmarks[0]) {
            const landmarks = results.multiHandLandmarks[0];
            const keypointsArray: Keypoint[] = landmarks.map((landmark) => ({
              x: landmark.x,
              y: landmark.y,
              z: landmark.z
            }));
            setKeypoints(keypointsArray);
          } else {
            setKeypoints([]);
          }
        });

        await handsInstance.initialize();
        if (isMounted) {
          console.log('MediaPipe Hands initialized successfully');
          setHands(handsInstance);
          setIsInitialized(true);
        }
      } catch (error) {
        console.error('Failed to initialize MediaPipe Hands:', error);
      }
    };

    initializeHands();

    return () => {
      isMounted = false;
      if (hands) {
        hands.close();
      }
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
    };
  }, [isInitialized, hands]);

  const startDetection = (videoElement: HTMLVideoElement) => {
    if (!hands || !isInitialized) {
      console.warn('MediaPipe hands not initialized yet');
      return;
    }

    // Stop existing camera if any
    if (cameraRef.current) {
      cameraRef.current.stop();
    }

    console.log('Starting camera detection...');
    cameraRef.current = new Camera(videoElement, {
      onFrame: async () => {
        if (hands && isInitialized) {
          try {
            await hands.send({ image: videoElement });
          } catch (error) {
            console.error('Error sending frame to MediaPipe:', error);
          }
        }
      },
      width: 640,
      height: 480
    });

    cameraRef.current.start();
  };

  const stopDetection = () => {
    if (cameraRef.current) {
      cameraRef.current.stop();
      cameraRef.current = null;
    }
  };

  return {
    keypoints,
    startDetection,
    stopDetection
  };
};