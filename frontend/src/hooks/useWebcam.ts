import { useState, useCallback } from 'react';

export const useWebcam = () => {
  const [isActive, setIsActive] = useState(false);

  const startWebcam = useCallback(async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true });
      setIsActive(true);
    } catch (error) {
      console.error('Error accessing webcam:', error);
      throw error;
    }
  }, []);

  const stopWebcam = useCallback(() => {
    setIsActive(false);
  }, []);

  return {
    isActive,
    startWebcam,
    stopWebcam
  };
};