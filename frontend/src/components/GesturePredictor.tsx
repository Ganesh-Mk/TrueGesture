import React from "react";

interface GesturePredictorProps {
  prediction: string | null;
  confidence: number | null;
  gestureHistory?: Array<{ gesture: string; timestamp: number }>;
}

const GesturePredictor: React.FC<GesturePredictorProps> = ({
  prediction,
  confidence,
  gestureHistory = [],
}) => {
  const recentGestures = gestureHistory.slice(-5).reverse(); // Show last 5 gestures

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Live Prediction</h2>

      <div className="text-center mb-6">
        <div className="text-4xl font-bold text-blue-600 mb-2">
          {prediction || "No gesture detected"}
        </div>

        {confidence !== null && (
          <div className="text-sm text-gray-600">
            Confidence: {(confidence * 100).toFixed(1)}%
          </div>
        )}
      </div>

      {recentGestures.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold mb-2">Recent Gestures</h3>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {recentGestures.map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span>{item.gesture}</span>
                <span className="text-gray-500">
                  {new Date(item.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!prediction && gestureHistory.length === 0 && (
        <div className="mt-4 text-gray-500 text-center">
          Start webcam and train a model to see predictions
        </div>
      )}
    </div>
  );
};

export default GesturePredictor;
