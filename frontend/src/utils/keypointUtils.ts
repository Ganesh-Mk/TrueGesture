import type { Keypoint } from '../hooks/useMediaPipe';

/**
 * Flatten keypoints array to a single array of numbers
 */
export const flattenKeypoints = (keypoints: Keypoint[]): number[] => {
  return keypoints.flatMap(kp => [kp.x, kp.y, kp.z]);
};

/**
 * Normalize keypoints relative to wrist position
 */
export const normalizeKeypoints = (keypoints: Keypoint[]): number[] => {
  if (keypoints.length === 0) return [];

  // Wrist is typically the first keypoint (index 0)
  const wrist = keypoints[0];

  const normalized = keypoints.map(kp => ({
    x: kp.x - wrist.x,
    y: kp.y - wrist.y,
    z: kp.z - wrist.z
  }));

  return flattenKeypoints(normalized);
};

/**
 * Calculate distance between two keypoints
 */
export const distance = (kp1: Keypoint, kp2: Keypoint): number => {
  return Math.sqrt(
    Math.pow(kp1.x - kp2.x, 2) +
    Math.pow(kp1.y - kp2.y, 2) +
    Math.pow(kp1.z - kp2.z, 2)
  );
};

/**
 * Check if keypoints represent a valid hand pose
 */
export const isValidHandPose = (keypoints: Keypoint[]): boolean => {
  return keypoints.length >= 21; // MediaPipe Hands has 21 keypoints
};