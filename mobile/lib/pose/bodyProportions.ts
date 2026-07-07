// lib/pose/bodyProportions.ts
// Measures the live body's proportions from detected landmarks, then scales the
// target pose primitives so the outline fits THIS person (tall vs short, wide vs
// narrow shoulders) instead of a one-size-fits-all silhouette.

import type { PoseLandmarks, PosePrimitives } from '../mediapipe/types'

export interface BodyProportions {
  heightRatio: number         // person height as a fraction of the frame (0-1)
  shoulderWidthRatio: number  // shoulder width as a fraction of the frame (0-1)
  torsoRatio: number          // torso length as a fraction of body height
  legRatio: number            // leg length as a fraction of body height
}

// Baseline shoulder width the pose generator implicitly assumes (frame fraction).
// Used as the reference point when scaling a pose to the detected body.
const REFERENCE_SHOULDER_WIDTH = 0.25
const MIN_VISIBILITY = 0.4

export function measureBodyProportions(
  landmarks: PoseLandmarks,
): BodyProportions | null {
  const { nose, leftShoulder, rightShoulder, leftHip, rightHip, leftAnkle, rightAnkle } = landmarks

  // Need the core skeleton clearly visible to trust the measurement.
  const required = [nose, leftShoulder, rightShoulder, leftHip, rightHip, leftAnkle, rightAnkle]
  if (required.some(j => j.visibility < MIN_VISIBILITY)) return null

  const ankleY = (leftAnkle.y + rightAnkle.y) / 2
  const bodyHeight = Math.abs(nose.y - ankleY)
  if (bodyHeight < 0.1) return null // person too small in frame to be reliable

  const shoulderWidth = Math.abs(rightShoulder.x - leftShoulder.x)
  const shoulderY = (leftShoulder.y + rightShoulder.y) / 2
  const hipY = (leftHip.y + rightHip.y) / 2

  const torsoLength = Math.abs(hipY - shoulderY)
  const legLength = Math.abs(ankleY - hipY)

  return {
    heightRatio: bodyHeight,
    shoulderWidthRatio: shoulderWidth,
    torsoRatio: torsoLength / bodyHeight,
    legRatio: legLength / bodyHeight,
  }
}

// Scale a pose's horizontal primitives to the detected body. The generator already
// anchors vertically to the live body, so here we only correct width-related fields
// (shoulder + stance) toward the person's real shoulder span.
export function scalePrimitivesToBody(
  primitives: PosePrimitives,
  proportions: BodyProportions,
): PosePrimitives {
  // How much wider/narrower this person is vs the generator's baseline.
  const widthScale = clamp(proportions.shoulderWidthRatio / REFERENCE_SHOULDER_WIDTH, 0.6, 1.8)

  return {
    ...primitives,
    shoulderWidth: clamp(primitives.shoulderWidth * widthScale, 0.1, 0.5),
    stanceWidth: clamp(primitives.stanceWidth * widthScale, 0.1, 0.45),
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}
