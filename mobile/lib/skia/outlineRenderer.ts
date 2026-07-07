// lib/skia/outlineRenderer.ts
// Draws the Huawei-style white body outline using Skia
// This is what the user sees — clean white strokes

import { Skia } from '@shopify/react-native-skia'
import type { PoseLandmarks } from '../mediapipe/types'
import { POSE_TUNING } from '../pose/tuning'

// Skeleton connections — pairs of landmarks to draw lines between
// Exactly like Huawei AI Pose: head circle + body lines
export const CONNECTIONS: [keyof PoseLandmarks, keyof PoseLandmarks][] = [
  // Head to shoulders
  ['nose', 'leftShoulder'],
  ['nose', 'rightShoulder'],

  // Shoulders
  ['leftShoulder', 'rightShoulder'],

  // Left arm
  ['leftShoulder', 'leftElbow'],
  ['leftElbow', 'leftWrist'],

  // Right arm
  ['rightShoulder', 'rightElbow'],
  ['rightElbow', 'rightWrist'],

  // Torso
  ['leftShoulder', 'leftHip'],
  ['rightShoulder', 'rightHip'],
  ['leftHip', 'rightHip'],

  // Left leg
  ['leftHip', 'leftKnee'],
  ['leftKnee', 'leftAnkle'],

  // Right leg
  ['rightHip', 'rightKnee'],
  ['rightKnee', 'rightAnkle'],
]

// Build an array of Skia paths for the full body outline with visibility-based opacity
export function buildOutlinePath(
  landmarks: PoseLandmarks,
  canvasWidth: number,
  canvasHeight: number
): { path: ReturnType<typeof Skia.Path.Make>; opacity: number }[] {
  const segments: { path: ReturnType<typeof Skia.Path.Make>; opacity: number }[] = []

  for (const [startJoint, endJoint] of CONNECTIONS) {
    const start = landmarks[startJoint]
    const end = landmarks[endJoint]

    // Skip joints below the visibility floor
    if (start.visibility < POSE_TUNING.MIN_VISIBILITY || end.visibility < POSE_TUNING.MIN_VISIBILITY) continue

    // Opacity based on joint confidence — like Huawei's heatmap certainty
    const segmentConfidence = Math.min(start.visibility, end.visibility)
    const opacity = 0.3 + segmentConfidence * 0.7  // 0.3 min, 1.0 max

    const path = Skia.Path.Make()
    const x1 = start.x * canvasWidth
    const y1 = start.y * canvasHeight
    const x2 = end.x * canvasWidth
    const y2 = end.y * canvasHeight

    path.moveTo(x1, y1)
    path.lineTo(x2, y2)
    
    segments.push({ path, opacity })
  }

  return segments
}

// Build head circle path (Huawei draws a circle for the head)
export function buildHeadCirclePath(
  landmarks: PoseLandmarks,
  canvasWidth: number,
  canvasHeight: number
): ReturnType<typeof Skia.Path.Make> {
  const path = Skia.Path.Make()

  const nose = landmarks.nose
  const leftEar = landmarks.leftEar
  const rightEar = landmarks.rightEar

  const cx = nose.x * canvasWidth
  const cy = nose.y * canvasHeight

  // Head radius = distance from nose to ear
  const earDist = Math.abs(rightEar.x - leftEar.x) * canvasWidth
  const radius = earDist * 0.75  // slightly larger than ear-to-ear

  path.addCircle(cx, cy, radius)

  return path
}

// Joint dot positions (small circles at each joint)
export function getJointDots(
  landmarks: PoseLandmarks,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number; visible: boolean }[] {
  const keyJoints: (keyof PoseLandmarks)[] = [
    'leftShoulder', 'rightShoulder',
    'leftElbow', 'rightElbow',
    'leftWrist', 'rightWrist',
    'leftHip', 'rightHip',
    'leftKnee', 'rightKnee',
    'leftAnkle', 'rightAnkle',
  ]

  return keyJoints.map(joint => ({
    x: landmarks[joint].x * canvasWidth,
    y: landmarks[joint].y * canvasHeight,
    visible: landmarks[joint].visibility >= POSE_TUNING.MIN_VISIBILITY
  }))
}

// Color scheme per match state
export const OUTLINE_COLORS = {
  idle: {
    stroke: 'rgba(255, 255, 255, 0.90)',   // pure white — like Huawei
    jointFill: 'rgba(255, 255, 255, 0.80)',
    headStroke: 'rgba(255, 255, 255, 0.90)',
    strokeWidth: 3.0,
    jointRadius: 5,
    glowColor: 'rgba(255, 255, 255, 0.15)',
    glowWidth: 8,
  },
  matching: {
    stroke: 'rgba(242, 201, 76, 0.95)',    // gold — getting close
    jointFill: 'rgba(242, 201, 76, 0.85)',
    headStroke: 'rgba(242, 201, 76, 0.95)',
    strokeWidth: 3.5,
    jointRadius: 5,
    glowColor: 'rgba(242, 201, 76, 0.20)',
    glowWidth: 12,
  },
  matched: {
    stroke: 'rgba(34, 197, 94, 1.0)',      // green — matched!
    jointFill: 'rgba(34, 197, 94, 0.90)',
    headStroke: 'rgba(34, 197, 94, 1.0)',
    strokeWidth: 4.0,
    jointRadius: 6,
    glowColor: 'rgba(34, 197, 94, 0.30)',
    glowWidth: 18,
  },
  captured: {
    stroke: 'rgba(255, 255, 255, 1.0)',    // white flash
    jointFill: 'rgba(255, 255, 255, 1.0)',
    headStroke: 'rgba(255, 255, 255, 1.0)',
    strokeWidth: 5.0,
    jointRadius: 8,
    glowColor: 'rgba(255, 255, 255, 0.50)',
    glowWidth: 30,
  }
}
