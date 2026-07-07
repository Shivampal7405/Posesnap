// lib/mediapipe/types.ts

// Single body landmark from MediaPipe
export interface Landmark {
  x: number       // normalized 0-1 (left to right)
  y: number       // normalized 0-1 (top to bottom)
  z: number       // depth (relative)
  visibility: number  // 0-1, how visible this joint is
}

// All 33 MediaPipe pose landmarks
export interface PoseLandmarks {
  nose: Landmark
  leftEye: Landmark
  rightEye: Landmark
  leftEar: Landmark
  rightEar: Landmark
  leftShoulder: Landmark
  rightShoulder: Landmark
  leftElbow: Landmark
  rightElbow: Landmark
  leftWrist: Landmark
  rightWrist: Landmark
  leftHip: Landmark
  rightHip: Landmark
  leftKnee: Landmark
  rightKnee: Landmark
  leftAnkle: Landmark
  rightAnkle: Landmark
  // simplified — use these 17 key joints only
}

// Target pose expressed as primitive values
// Gemini returns these — converted to target landmarks
export interface PosePrimitives {
  shoulderWidth: number      // 0.1-0.5
  torsoAngle: number         // -20 to +20 degrees lean
  hipOffset: number          // -0.1 to +0.1
  leftArmAngle: number       // 0=down, 90=horizontal, 180=up
  rightArmAngle: number
  leftElbowBend: number      // 0=straight, 1=fully bent
  rightElbowBend: number
  stanceWidth: number        // 0.1=feet together, 0.4=wide
  leftKneeBend: number       // 0=straight, 1=bent
  rightKneeBend: number
  weightShift: number        // -1=left, 0=center, +1=right
  headTilt: number           // -15 to +15 degrees
  chinAngle: number          // -1=down, 0=level, 1=up
  movementEnergy: number     // 0=still, 1=dynamic
}

// Outline drawing config
export interface OutlineConfig {
  strokeWidth: number
  opacity: number
  color: string
  glowRadius: number
  animated: boolean
}
