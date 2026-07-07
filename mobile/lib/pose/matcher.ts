// lib/pose/matcher.ts
// Compares live body landmarks vs target pose landmarks
// Returns match score 0.0 to 1.0

import type { PoseLandmarks } from '../mediapipe/types'

// Key joints to compare for matching
// We skip face joints — focus on body position
const MATCH_JOINTS: (keyof PoseLandmarks)[] = [
  'leftShoulder', 'rightShoulder',
  'leftElbow', 'rightElbow',
  'leftWrist', 'rightWrist',
  'leftHip', 'rightHip',
  'leftKnee', 'rightKnee',
  'leftAnkle', 'rightAnkle',
]

// Joint weights — arms matter more than legs for pose matching
const JOINT_WEIGHTS: Partial<Record<keyof PoseLandmarks, number>> = {
  leftShoulder: 1.0,
  rightShoulder: 1.0,
  leftElbow: 1.2,
  rightElbow: 1.2,
  leftWrist: 1.5,     // wrists are most expressive
  rightWrist: 1.5,
  leftHip: 0.8,
  rightHip: 0.8,
  leftKnee: 0.7,
  rightKnee: 0.7,
  leftAnkle: 0.6,
  rightAnkle: 0.6,
}

export function calculateMatchScore(
  live: PoseLandmarks | null,
  target: PoseLandmarks | null
): number {
  if (!live || !target) return 0

  let totalWeightedScore = 0
  let totalWeight = 0
  const maxAcceptableError = 0.12  // 12% of frame — acceptable deviation

  for (const joint of MATCH_JOINTS) {
    const liveJoint = live[joint]
    const targetJoint = target[joint]

    // Skip low visibility joints
    if (liveJoint.visibility < 0.4) continue

    const weight = JOINT_WEIGHTS[joint] ?? 1.0

    // Euclidean distance between live and target position
    const dx = liveJoint.x - targetJoint.x
    const dy = liveJoint.y - targetJoint.y
    const dist = Math.sqrt(dx * dx + dy * dy)

    // Convert distance to score (1.0 = perfect, 0.0 = max error)
    const jointScore = Math.max(0, 1 - dist / maxAcceptableError)

    totalWeightedScore += jointScore * weight
    totalWeight += weight
  }

  if (totalWeight === 0) return 0

  return totalWeightedScore / totalWeight
}

// Determine which body part is most off — for hint text
export function getMostOffJoint(
  live: PoseLandmarks | null,
  target: PoseLandmarks | null
): string | null {
  if (!live || !target) return null

  let worstJoint: string | null = null
  let worstError = 0

  for (const joint of MATCH_JOINTS) {
    const liveJoint = live[joint]
    const targetJoint = target[joint]

    if (liveJoint.visibility < 0.4) continue

    const dx = liveJoint.x - targetJoint.x
    const dy = liveJoint.y - targetJoint.y
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist > worstError) {
      worstError = dist
      worstJoint = joint
    }
  }

  // Convert joint name to human readable hint
  const hints: Partial<Record<keyof PoseLandmarks, string>> = {
    leftWrist: 'Move left hand',
    rightWrist: 'Move right hand',
    leftElbow: 'Adjust left arm',
    rightElbow: 'Adjust right arm',
    leftShoulder: 'Turn left shoulder',
    rightShoulder: 'Turn right shoulder',
    leftKnee: 'Adjust left leg',
    rightKnee: 'Adjust right leg',
    leftAnkle: 'Move left foot',
    rightAnkle: 'Move right foot',
    leftHip: 'Shift hips left',
    rightHip: 'Shift hips right',
  }

  return worstJoint ? (hints[worstJoint as keyof PoseLandmarks] ?? null) : null
}
