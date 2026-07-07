// services/styleMemory.ts
// Tracks which poses/vibes/scenes the user matched most successfully and derives
// a personal "signature style" over time. Local-only (AsyncStorage), no backend.

import AsyncStorage from '@react-native-async-storage/async-storage'

export interface StyleRecord {
  poseId: string
  vibe: string
  sceneType: string
  matchScore: number
  timestamp: number
}

export interface StyleProfile {
  topVibe: string
  topScene: string
  avgMatchScore: number
  totalSessions: number
  signatureStyle: string // e.g. "Luxury Golden Hour"
  improvingSince: string // locale date string
}

const STORAGE_KEY = '@posesnap_style_history'
const MAX_RECORDS = 200
const MIN_RECORDS_FOR_PROFILE = 5

export async function recordStyleMatch(record: StyleRecord): Promise<void> {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEY)
    const history: StyleRecord[] = existing ? JSON.parse(existing) : []
    history.push(record)
    const trimmed = history.slice(-MAX_RECORDS)
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
  } catch (err) {
    console.warn('Style memory save failed:', err)
  }
}

export async function getStyleProfile(): Promise<StyleProfile | null> {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEY)
    if (!existing) return null

    const history: StyleRecord[] = JSON.parse(existing)
    if (history.length < MIN_RECORDS_FOR_PROFILE) return null

    const topVibe = mostCommon(history.map(r => r.vibe))
    const topScene = mostCommon(history.map(r => r.sceneType))
    const avgMatchScore =
      history.reduce((sum, r) => sum + r.matchScore, 0) / history.length

    const vibeLabels: Record<string, string> = {
      cinematic: 'Cinematic',
      luxury: 'Luxury',
      editorial: 'Editorial',
      candid: 'Candid',
      adventure: 'Adventure',
    }
    const sceneLabels: Record<string, string> = {
      mountain: 'Outdoor',
      beach: 'Beach',
      city: 'Urban',
      cafe: 'Intimate',
      sunset: 'Golden Hour',
    }

    const signatureStyle =
      `${vibeLabels[topVibe] ?? capitalize(topVibe)} ${sceneLabels[topScene] ?? capitalize(topScene)}`.trim()

    return {
      topVibe,
      topScene,
      avgMatchScore,
      totalSessions: history.length,
      signatureStyle,
      improvingSince: new Date(history[0].timestamp).toLocaleDateString(),
    }
  } catch {
    return null
  }
}

export async function clearStyleHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY)
  } catch {
    /* no-op */
  }
}

function mostCommon(values: string[]): string {
  const counts: Record<string, number> = {}
  for (const v of values) counts[v] = (counts[v] ?? 0) + 1
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
}

function capitalize(s: string): string {
  return s.length ? s[0].toUpperCase() + s.slice(1) : s
}
