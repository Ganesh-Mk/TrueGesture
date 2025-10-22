import { useState } from "react";
import GestureDetector from "./components/GestureDetector";

function App() {
  const [detectedGestures, setDetectedGestures] = useState<string[]>([]);
  const [webcamActive, setWebcamActive] = useState(false);

  const handleGestureDetected = (gesture: string) => {
    console.log("Gesture detected in App:", gesture);
    console.log("Current detectedGestures before update:", detectedGestures);
    setDetectedGestures((prev) => {
      const newArray = [...prev, gesture];
      console.log("Updated detectedGestures:", newArray);
      return newArray;
    });
  };

  const handleStartWebcam = () => {
    console.log("Starting webcam from App");
    setWebcamActive(true);
  };

  const handleStopWebcam = () => {
    console.log("Stopping webcam from App");
    setWebcamActive(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">TrueGesture</h1>
          <p className="text-lg text-gray-600">
            Real-time Sign Language Recognition
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Controls and Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Start/Stop Button */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                Controls
              </h3>
              <div className="flex justify-center">
                <button
                  onClick={webcamActive ? handleStopWebcam : handleStartWebcam}
                  className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                    webcamActive
                      ? "bg-red-500 hover:bg-red-600 text-white"
                      : "bg-green-500 hover:bg-green-600 text-white"
                  }`}
                >
                  {webcamActive ? "Stop Detection" : "Start Detection"}
                </button>
              </div>
            </div>

            {/* Detected Gestures History */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                Detected Gestures:
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {detectedGestures.length === 0 ? (
                  <p className="text-gray-500 italic">
                    No gestures detected yet
                  </p>
                ) : (
                  detectedGestures.map((gesture, index) => (
                    <div
                      key={index}
                      className="bg-blue-50 border border-blue-200 rounded-lg p-3"
                    >
                      <p className="text-blue-800 font-medium">{gesture}</p>
                      <p className="text-xs text-blue-600 mt-1">
                        Gesture #{index + 1}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Panel - Webcam */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                  Sign Language Recognition
                </h2>
                <p className="text-gray-600">
                  Use our pre-trained model to recognize sign language gestures
                  in real-time
                </p>
              </div>

              <GestureDetector
                onGestureDetected={handleGestureDetected}
                isActive={webcamActive}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
