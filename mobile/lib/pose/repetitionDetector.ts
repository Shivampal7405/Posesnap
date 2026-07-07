import { PosePrimitives } from '../mediapipe/types'

interface PoseHistoryEntry {
  primitives: PosePrimitives
  timestamp: number
  matchScore: number
}

const HISTORY_WINDOW_MS = 5 * 60 * 1000  // 5 minutes
const SIMILARITY_THRESHOLD = 0.85          // poses this similar = repetition

class PoseRepetitionDetector {
  private history: PoseHistoryEntry[] = []

  // Record a matched pose
  recordMatch(primitives: PosePrimitives, score: number): void {
    this.history.push({
      primitives,
      timestamp: Date.now(),
      matchScore: score
    })

    // Keep only recent history
    const cutoff = Date.now() - HISTORY_WINDOW_MS
    this.history = this.history.filter(h => h.timestamp > cutoff)
  }

  // Check if a candidate pose is too similar to recent ones
  isTooRepetitive(candidate: PosePrimitives): boolean {
    return this.history.some(h => {
      return this.computeSimilarity(candidate, h.primitives) > SIMILARITY_THRESHOLD
    })
  }

  // Filter a list of poses — remove repetitive ones
  filterNovelPoses(candidates: PosePrimitives[]): PosePrimitives[] {
    const novel = candidates.filter(c => !this.isTooRepetitive(c))
    // If all are repetitive, return all (better than nothing)
    return novel.length > 0 ? novel : candidates
  }

  // Similarity score between two poses (0=different, 1=identical)
  private computeSimilarity(a: PosePrimitives, b: PosePrimitives): number {
    const fields: (keyof PosePrimitives)[] = [
      'shoulderWidth', 'torsoAngle', 'hipOffset',
      'leftArmAngle', 'rightArmAngle',
      'leftElbowBend', 'rightElbowBend',
      'stanceWidth', 'weightShift', 'chinAngle'
    ]

    let totalDiff = 0
    for (const f of fields) {
      const range = this.getFieldRange(f)
      const diff = Math.abs((a[f] as number) - (b[f] as number)) / range
      totalDiff += diff
    }

    return 1 - (totalDiff / fields.length)
  }

  private getFieldRange(field: keyof PosePrimitives): number {
    const ranges: Partial<Record<keyof PosePrimitives, number>> = {
      shoulderWidth: 0.4,
      torsoAngle: 40,
      hipOffset: 0.2,
      leftArmAngle: 180,
      rightArmAngle: 180,
      leftElbowBend: 1,
      rightElbowBend: 1,
      stanceWidth: 0.3,
      weightShift: 2,
      chinAngle: 2
    }
    return ranges[field] ?? 1
  }

  // Get a message to show when repetition detected
  getRepetitionMessage(): string {
    const messages = [
      "Try something different this time",
      "Let's mix it up",
      "New pose incoming",
      "Break the pattern",
    ]
    return messages[Math.floor(Math.random() * messages.length)]
  }
}

export const repetitionDetector = new PoseRepetitionDetector()
