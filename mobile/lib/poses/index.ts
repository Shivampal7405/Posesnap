import AsyncStorage from '@react-native-async-storage/async-storage'
import { STORAGE_KEYS } from '../constants'
import type { Pose, PoseSuggestion } from './types'

export async function cachePoseLibrary(poses: Pose[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.poseCache, JSON.stringify(poses))
}

export async function getCachedPoseLibrary(): Promise<Pose[] | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.poseCache)
  if (!raw) return null
  return JSON.parse(raw) as Pose[]
}

export function findPoseById(poses: Pose[], id: string): Pose | undefined {
  return poses.find((p) => p.id === id)
}

export function suggestionToPoseDisplay(s: PoseSuggestion) {
  return {
    id: s.pose_id,
    name: s.pose_name,
    difficulty: s.difficulty,
    framingHint: s.framing_hint,
    description: s.description,
  }
}
