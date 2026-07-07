import type { PoseLandmarks } from './types'

// Simple person presence check using bounding box from MediaPipe
// Returns true if a person is detected with sufficient confidence
export function isPersonInFrame(landmarks: PoseLandmarks | null): boolean {
  if (!landmarks) return false

  // Check if key joints are visible with sufficient confidence
  const keyJoints = [
    landmarks.leftShoulder,
    landmarks.rightShoulder,
    landmarks.leftHip,
    landmarks.rightHip
  ]

  const visibleCount = keyJoints.filter(j => j.visibility > 0.5).length
  return visibleCount >= 3  // need at least 3 of 4 core joints visible
}

// Get person bounding box from landmarks
export function getPersonBoundingBox(
  landmarks: PoseLandmarks
): { x: number; y: number; width: number; height: number } | null {
  const joints = Object.values(landmarks)
  const visible = joints.filter(j => j.visibility > 0.3)

  if (visible.length < 5) return null

  const xs = visible.map(j => j.x)
  const ys = visible.map(j => j.y)

  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)

  // Add padding
  const padX = (maxX - minX) * 0.1
  const padY = (maxY - minY) * 0.05

  return {
    x: Math.max(0, minX - padX),
    y: Math.max(0, minY - padY),
    width: Math.min(1, maxX + padX) - Math.max(0, minX - padX),
    height: Math.min(1, maxY + padY) - Math.max(0, minY - padY)
  }
}
