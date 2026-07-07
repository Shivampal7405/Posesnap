import type { PoseLandmarks, PosePrimitives } from '../mediapipe/types'

export type Gender = 'male' | 'female' | 'neutral'
export type VibeId = 'cinematic' | 'candid' | 'luxury' | 'editorial' | 'adventure'
export type SceneType =
  | 'mountain'
  | 'beach'
  | 'monument'
  | 'city'
  | 'sunset'
  | 'cafe'
  | 'garden'
  | 'market'
  | 'indoor'
  | 'street'
  | 'nature'
  | 'unknown'

export interface Pose {
  id: string
  name: string
  gender: Gender | 'all'
  vibe: VibeId[]
  scene: SceneType[]
  landmarks: PoseLandmarks
  framingHint: string
  description: string
  difficulty: 'easy' | 'medium' | 'advanced'
}

export interface SceneAnalysis {
  scene_type: SceneType
  detected_gender: Gender
  gender_confidence: number
  camera_depth?: string
  symmetry?: boolean
  dominant_lines?: string
  crowd_density?: string
  background_focus?: string
  foreground_objects?: string[]
  best_composition?: string
  camera_recommendation?: string
  energy?: string
  mood: string
  lighting: 'bright' | 'golden' | 'overcast' | 'dark' | 'indoor'
  framing_advice: string
  lens_advice: string
  top_poses: PoseSuggestion[]
  confidence: number
  cached: boolean
}

export interface PoseSuggestion {
  pose_id: string
  pose_name: string
  difficulty: string
  framing_hint: string
  description: string
  body_orientation?: string
  arm_style?: string
  movement?: string
  pose_energy?: string
  landmarks?: PoseLandmarks
  primitives?: PosePrimitives
}
