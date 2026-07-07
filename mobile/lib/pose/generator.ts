// lib/pose/generator.ts
// Converts PosePrimitives from Gemini → target PoseLandmarks
// This is what the Huawei outline shows — WHERE to move

import type { PosePrimitives, PoseLandmarks, Landmark } from '../mediapipe/types'
import { POSE_TUNING } from './tuning'

// Convert pose primitive values into absolute landmark positions
// All positions normalized 0-1 relative to frame
export function primitivesToLandmarks(
  primitives: PosePrimitives,
  detectedLandmarks: PoseLandmarks | null  // use live body as anchor
): PoseLandmarks {

  // Use detected body center as anchor
  // If no person detected yet, use frame center
  const anchorX =
    (detectedLandmarks
      ? (detectedLandmarks.leftHip.x + detectedLandmarks.rightHip.x) / 2
      : 0.5) + POSE_TUNING.HORIZONTAL_OFFSET
  const anchorY =
    (detectedLandmarks
      ? (detectedLandmarks.leftHip.y + detectedLandmarks.rightHip.y) / 2
      : 0.65) + POSE_TUNING.VERTICAL_OFFSET

  // Estimate body height from detected landmarks (OUTLINE_SCALE tunes overall size)
  const bodyHeight =
    (detectedLandmarks
      ? Math.abs(detectedLandmarks.nose.y - detectedLandmarks.leftAnkle.y)
      : 0.7) * POSE_TUNING.OUTLINE_SCALE

  const bh = bodyHeight  // shorthand
  const sw = primitives.shoulderWidth
  const lean = primitives.torsoAngle * 0.003
  const hipShift = primitives.hipOffset
  const ws = primitives.weightShift * 0.04

  // Head
  const noseY = anchorY - bh * 0.72
  const noseX = anchorX + lean

  // Shoulders
  const shoulderY = anchorY - bh * 0.55
  const leftShoulderX = anchorX - sw / 2 + lean
  const rightShoulderX = anchorX + sw / 2 + lean

  // Arms — convert angle to position
  const leftArmRad = primitives.leftArmAngle * (Math.PI / 180)
  const rightArmRad = primitives.rightArmAngle * (Math.PI / 180)
  const upperArmLen = bh * 0.18
  const foreArmLen = bh * 0.16

  // Left elbow
  const leftElbowX = leftShoulderX - Math.cos(leftArmRad) * upperArmLen
  const leftElbowY = shoulderY + Math.sin(leftArmRad) * upperArmLen

  // Left wrist (account for elbow bend)
  const leftBendFactor = primitives.leftElbowBend
  const leftWristX = leftElbowX - Math.cos(leftArmRad + leftBendFactor * 1.2) * foreArmLen
  const leftWristY = leftElbowY + Math.sin(leftArmRad + leftBendFactor * 1.2) * foreArmLen

  // Right elbow
  const rightElbowX = rightShoulderX + Math.cos(rightArmRad) * upperArmLen
  const rightElbowY = shoulderY + Math.sin(rightArmRad) * upperArmLen

  // Right wrist
  const rightBendFactor = primitives.rightElbowBend
  const rightWristX = rightElbowX + Math.cos(rightArmRad + rightBendFactor * 1.2) * foreArmLen
  const rightWristY = rightElbowY + Math.sin(rightArmRad + rightBendFactor * 1.2) * foreArmLen

  // Hips
  const leftHipX = anchorX - sw * 0.4 + hipShift + ws
  const rightHipX = anchorX + sw * 0.4 + hipShift + ws
  const hipY = anchorY

  // Stance — feet positions
  const stanceH = primitives.stanceWidth / 2
  const leftAnkleX = anchorX + hipShift + ws - stanceH
  const rightAnkleX = anchorX + hipShift + ws + stanceH
  const ankleY = anchorY + bh * 0.45

  // Knees — between hip and ankle
  const leftKneeX = (leftHipX + leftAnkleX) / 2 - primitives.leftKneeBend * 0.03
  const leftKneeY = hipY + bh * 0.22 + primitives.leftKneeBend * 0.02
  const rightKneeX = (rightHipX + rightAnkleX) / 2 + primitives.rightKneeBend * 0.03
  const rightKneeY = hipY + bh * 0.22 + primitives.rightKneeBend * 0.02

  const j = (x: number, y: number): Landmark => ({ x, y, z: 0, visibility: 1 })

  return {
    nose: j(noseX, noseY),
    leftEye: j(noseX - 0.025, noseY - 0.01),
    rightEye: j(noseX + 0.025, noseY - 0.01),
    leftEar: j(noseX - 0.04, noseY),
    rightEar: j(noseX + 0.04, noseY),
    leftShoulder: j(leftShoulderX, shoulderY),
    rightShoulder: j(rightShoulderX, shoulderY),
    leftElbow: j(leftElbowX, leftElbowY),
    rightElbow: j(rightElbowX, rightElbowY),
    leftWrist: j(leftWristX, leftWristY),
    rightWrist: j(rightWristX, rightWristY),
    leftHip: j(leftHipX, hipY),
    rightHip: j(rightHipX, hipY),
    leftKnee: j(leftKneeX, leftKneeY),
    rightKnee: j(rightKneeX, rightKneeY),
    leftAnkle: j(leftAnkleX, ankleY),
    rightAnkle: j(rightAnkleX, ankleY),
  }
}
