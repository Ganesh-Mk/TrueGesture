import React, { useRef, useEffect, useCallback } from "react";

interface WebcamFeedProps {
  onFrame: (video: HTMLVideoElement) => void;
  isActive: boolean;
  showKeypoints?: boolean;
  keypoints?: Array<{ x: number; y: number; z: number }>;
}

const WebcamFeed: React.FC<WebcamFeedProps> = ({
  onFrame,
  isActive,
  showKeypoints = false,
  keypoints = [],
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);

  const drawKeypoints = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video || !showKeypoints) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw keypoints
    ctx.fillStyle = "red";
    ctx.strokeStyle = "blue";
    ctx.lineWidth = 2;

    keypoints.forEach((keypoint, index) => {
      const x = keypoint.x * canvas.width;
      const y = keypoint.y * canvas.height;

      // Draw keypoint
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fill();

      // Draw connections for hand skeleton (simplified connections)
      if (index < keypoints.length - 1) {
        const nextKeypoint = keypoints[index + 1];
        const nextX = nextKeypoint.x * canvas.width;
        const nextY = nextKeypoint.y * canvas.height;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(nextX, nextY);
        ctx.stroke();
      }
    });
  }, [showKeypoints, keypoints]);

  useEffect(() => {
    drawKeypoints();
  }, [drawKeypoints]);

  useEffect(() => {
    if (!isActive || !videoRef.current) return;

    const video = videoRef.current;
    let isMounted = true;

    const startWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
        });
        if (isMounted) {
          video.srcObject = stream;
          await video.play();
        }
      } catch (error) {
        console.error("Error accessing webcam:", error);
      }
    };

    startWebcam();

    return () => {
      isMounted = false;
      if (video.srcObject) {
        const stream = video.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isActive]);

  useEffect(() => {
    if (!isActive || !videoRef.current) return;

    const video = videoRef.current;

    const processFrame = () => {
      if (video && video.readyState === 4) {
        onFrame(video);
      }
      animationFrameRef.current = requestAnimationFrame(processFrame);
    };

    processFrame();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isActive, onFrame]);

  return (
    <div className="relative">
      <video
        ref={videoRef}
        className="w-full h-auto border rounded-lg"
        muted
        playsInline
      />
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full pointer-events-none"
        width={640}
        height={480}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
};

export default WebcamFeed;
