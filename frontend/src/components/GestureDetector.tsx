import { useState, useRef, useEffect, useCallback } from "react";
import "./GestureDetector.css";
import { FilesetResolver, GestureRecognizer } from "@mediapipe/tasks-vision";
import { drawConnectors, drawLandmarks } from "@mediapipe/drawing_utils";
import { HAND_CONNECTIONS } from "@mediapipe/hands";
import Webcam from "react-webcam";

interface GestureDetectorProps {
  isActive?: boolean;
  onWebcamStateChange?: (active: boolean) => void;
  onGestureDetected?: (gesture: string) => void;
  showControlsOnly?: boolean;
}

const GestureDetector: React.FC<GestureDetectorProps> = ({
  isActive = false,
  onWebcamStateChange,
  onGestureDetected,
  showControlsOnly = false,
}) => {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gestureRecognizer, setGestureRecognizer] =
    useState<GestureRecognizer | null>(null);
  const [runningMode, setRunningMode] = useState("IMAGE");
  const [webcamRunning, setWebcamRunning] = useState(isActive);

  const requestRef = useRef<number | undefined>(undefined);

  // Sync with external isActive prop
  useEffect(() => {
    console.log(
      "isActive effect triggered, isActive:",
      isActive,
      "webcamRunning:",
      webcamRunning
    );
    if (isActive !== webcamRunning) {
      console.log("Setting webcamRunning to:", isActive);
      setWebcamRunning(isActive);
    }
  }, [isActive, webcamRunning]);

  // Start/stop animation when needed
  useEffect(() => {
    if (webcamRunning && gestureRecognizer) {
      const startAnimation = () => {
        requestRef.current = requestAnimationFrame(animate);
      };
      startAnimation();
    } else if (!webcamRunning && requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  }, [webcamRunning, gestureRecognizer]);

  const predictWebcam = useCallback(() => {
    if (!gestureRecognizer) return;

    const video = webcamRef.current?.video;
    if (!video) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const canvasCtx = canvas.getContext("2d");
    if (!canvasCtx) return;

    if (runningMode === "IMAGE") {
      setRunningMode("VIDEO");
      gestureRecognizer.setOptions({ runningMode: "VIDEO" });
    }

    const nowInMs = Date.now();
    const results = gestureRecognizer.recognizeForVideo(video, nowInMs);

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

    const videoWidth = video.videoWidth;
    const videoHeight = video.videoHeight;

    // Set video width
    video.width = videoWidth;
    video.height = videoHeight;

    // Set canvas height and width
    canvas.width = videoWidth;
    canvas.height = videoHeight;

    // Draw the skeleton/hand landmarks
    if (results.landmarks) {
      for (const landmarks of results.landmarks) {
        drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {
          color: "#00FF00",
          lineWidth: 5,
        });

        drawLandmarks(canvasCtx, landmarks, { color: "#FF0000", lineWidth: 2 });
      }
    }
    if (results.gestures.length > 0 && results.gestures[0].length > 0) {
      const gesture = results.gestures[0][0].categoryName;
      const score = results.gestures[0][0].score;
      if (score > 0.5) {
        // Only detect confident gestures
        onGestureDetected?.(gesture);
      }
    }

    if (webcamRunning === true) {
      requestRef.current = requestAnimationFrame(predictWebcam);
    }
  }, [webcamRunning, runningMode, gestureRecognizer, onGestureDetected]);

  const animate = useCallback(() => {
    predictWebcam();
    // Throttle to ~30 FPS instead of 60 FPS
    if (webcamRunning) {
      setTimeout(() => {
        requestRef.current = requestAnimationFrame(animate);
      }, 33); // ~30 FPS
    }
  }, [predictWebcam, webcamRunning]);

  const enableCam = useCallback(() => {
    console.log("enableCam called, webcamRunning:", webcamRunning);
    if (!gestureRecognizer) {
      console.log("gestureRecognizer not loaded yet");
      alert("Please wait for gestureRecognizer to load");
      return;
    }

    if (webcamRunning === true) {
      console.log("Stopping webcam detection");
      setWebcamRunning(false);
      onWebcamStateChange?.(false);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    } else {
      console.log("Starting webcam detection");
      setWebcamRunning(true);
      onWebcamStateChange?.(true);
      requestRef.current = requestAnimationFrame(animate);
    }
  }, [webcamRunning, gestureRecognizer, animate, onWebcamStateChange]);

  useEffect(() => {
    async function loadGestureRecognizer() {
      console.log("Loading gesture recognizer...");
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        console.log("Vision loaded, creating recognizer...");
        const recognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/sign_language_recognizer_25-04-2023.task",
          },
          numHands: 2,
          runningMode: runningMode as "IMAGE" | "VIDEO",
        });
        console.log("Gesture recognizer loaded successfully");
        setGestureRecognizer(recognizer);
      } catch (error) {
        console.error("Error loading gesture recognizer:", error);
      }
    }
    loadGestureRecognizer();
  }, [runningMode]);

  if (showControlsOnly) {
    console.log("Rendering controls only, webcamRunning:", webcamRunning);
    return (
      <div className="flex justify-center">
        <button
          onClick={enableCam}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
            webcamRunning
              ? "bg-red-500 hover:bg-red-600 text-white"
              : "bg-green-500 hover:bg-green-600 text-white"
          }`}
        >
          {webcamRunning ? "Stop Detection" : "Start Detection"}
        </button>
      </div>
    );
  }

  return (
    <div className="signlang_detection-container">
      <div style={{ position: "relative" }}>
        <Webcam
          audio={false}
          ref={webcamRef}
          className="signlang_webcam"
          videoConstraints={{
            width: 640,
            height: 480,
            frameRate: { ideal: 30, max: 30 },
          }}
        />

        <canvas ref={canvasRef} className="signlang_canvas" />
      </div>
    </div>
  );
};

export default GestureDetector;
