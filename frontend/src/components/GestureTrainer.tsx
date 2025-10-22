import React, { useState } from "react";

interface GestureData {
  keypoints: number[];
  label: string;
}

interface GestureTrainerProps {
  onDataCollected: (data: GestureData[]) => void;
  collectedData: GestureData[];
  onStartRecording?: (label: string) => void;
  onStopRecording?: () => void;
}

const GestureTrainer: React.FC<GestureTrainerProps> = ({
  onDataCollected,
  collectedData,
  onStartRecording,
  onStopRecording,
}) => {
  const [currentLabel, setCurrentLabel] = useState("");
  const [isRecording, setIsRecording] = useState(false);

  const handleStartRecording = () => {
    if (!currentLabel.trim()) {
      alert("Please enter a gesture label");
      return;
    }
    setIsRecording(true);
    onStartRecording?.(currentLabel);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    onStopRecording?.();
  };

  const handleClearData = () => {
    onDataCollected([]);
  };

  const gestureCounts = collectedData.reduce((acc, item) => {
    acc[item.label] = (acc[item.label] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Gesture Training</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Gesture Label:</label>
        <input
          type="text"
          value={currentLabel}
          onChange={(e) => setCurrentLabel(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter gesture name (e.g., 'thumbs_up')"
          disabled={isRecording}
        />
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={handleStartRecording}
          disabled={isRecording}
          className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50"
        >
          Start Recording
        </button>
        <button
          onClick={handleStopRecording}
          disabled={!isRecording}
          className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50"
        >
          Stop Recording
        </button>
        <button
          onClick={handleClearData}
          className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
        >
          Clear Data
        </button>
      </div>

      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Collected Data:</h3>
        {Object.keys(gestureCounts).length === 0 ? (
          <p className="text-gray-500">No data collected yet</p>
        ) : (
          <div className="space-y-1">
            {Object.entries(gestureCounts).map(([label, count]) => (
              <div key={label} className="flex justify-between">
                <span>{label}:</span>
                <span>{count} samples</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {isRecording && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          <div className="flex items-center">
            <div className="animate-pulse w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            Recording gesture: "{currentLabel}" - Hold your gesture and move
            slightly for variety
          </div>
          <p className="text-sm mt-1">
            Samples collected: {collectedData.length}
          </p>
        </div>
      )}
    </div>
  );
};

export default GestureTrainer;
