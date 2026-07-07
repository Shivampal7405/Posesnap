// lib/skia/arrowHints.ts
// Draws small directional arrows on joints that are far from their target,
// pointing the way the user should move that limb.

import { Skia } from '@shopify/react-native-skia'
import type { PoseLandmarks } from '../mediapipe/types'

export interface ArrowHint {
  x: number          // canvas px (origin = live joint)
  y: number          // canvas px
  angle: number      // radians, 0 = right, points toward the target
  distance: number   // normalized 0-1 (how far off)
  joint: keyof PoseLandmarks
}

// Joints worth nudging — the expressive limbs.
const HINT_JOINTS: (keyof PoseLandmarks)[] = [
  'leftWrist', 'rightWrist',
  'leftElbow', 'rightElbow',
  'leftAnkle', 'rightAnkle',
]

export function getArrowHints(
  live: PoseLandmarks,
  target: PoseLandmarks,
  canvasWidth: number,
  canvasHeight: number,
  minError = 0.08,
): ArrowHint[] {
  const hints: ArrowHint[] = []

  for (const joint of HINT_JOINTS) {
    const liveJ = live[joint]
    const targetJ = target[joint]
    if (liveJ.visibility < 0.4) continue

    const dx = targetJ.x - liveJ.x
    const dy = targetJ.y - liveJ.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist < minError) continue

    hints.push({
      x: liveJ.x * canvasWidth,
      y: liveJ.y * canvasHeight,
      angle: Math.atan2(dy, dx),
      distance: Math.min(dist / 0.3, 1),
      joint,
    })
  }

  // Only the 3 most-off joints — avoid a cluttered overlay.
  return hints.sort((a, b) => b.distance - a.distance).slice(0, 3)
}

// Build a simple arrow (shaft + V head) pointing along hint.angle.
export function buildArrowPath(
  hint: ArrowHint,
  size = 22,
): ReturnType<typeof Skia.Path.Make> {
  const path = Skia.Path.Make()
  const rad = hint.angle

  const tipX = hint.x + Math.cos(rad) * size
  const tipY = hint.y + Math.sin(rad) * size
  const tailX = hint.x - Math.cos(rad) * (size * 0.3)
  const tailY = hint.y - Math.sin(rad) * (size * 0.3)
  const headSize = size * 0.45

  // Shaft
  path.moveTo(tailX, tailY)
  path.lineTo(tipX, tipY)
  // Head (two barbs)
  path.moveTo(tipX, tipY)
  path.lineTo(
    tipX - Math.cos(rad - Math.PI / 6) * headSize,
    tipY - Math.sin(rad - Math.PI / 6) * headSize,
  )
  path.moveTo(tipX, tipY)
  path.lineTo(
    tipX - Math.cos(rad + Math.PI / 6) * headSize,
    tipY - Math.sin(rad + Math.PI / 6) * headSize,
  )

  return path
}
