import React, { createContext, useContext, useState, useCallback } from 'react'
import type { SceneAnalysis, PoseSuggestion, SceneType } from '../lib/poses/types'

// Offline fallback poses — Huawei-style basics that work in any scene
const FALLBACK_POSES: PoseSuggestion[] = [
  {
    pose_id: 'fallback_natural',
    pose_name: 'Natural Stand',
    difficulty: 'easy',
    framing_hint: 'Eye level · Full body · 1x',
    description: 'Stand naturally, weight on one foot, relaxed expression',
    body_orientation: 'forward',
    arm_style: 'relaxed',
    movement: 'still',
    pose_energy: 'calm',
    primitives: {
      shoulderWidth: 0.25, torsoAngle: 0.0, hipOffset: 0.0,
      leftArmAngle: 70, rightArmAngle: 70,
      leftElbowBend: 0.1, rightElbowBend: 0.1,
      stanceWidth: 0.2, leftKneeBend: 0.0, rightKneeBend: 0.0,
      weightShift: 0.0, headTilt: 0.0, chinAngle: 0.0, movementEnergy: 0.0,
    },
  },
  {
    pose_id: 'fallback_candid',
    pose_name: 'Candid Look Away',
    difficulty: 'easy',
    framing_hint: 'Mid shot · 1x · Include environment',
    description: 'Look away from camera naturally, like you did not notice it',
    body_orientation: '45_degree',
    arm_style: 'relaxed',
    movement: 'still',
    pose_energy: 'calm',
    primitives: {
      shoulderWidth: 0.25, torsoAngle: 5.0, hipOffset: 0.0,
      leftArmAngle: 60, rightArmAngle: 80,
      leftElbowBend: 0.2, rightElbowBend: 0.3,
      stanceWidth: 0.25, leftKneeBend: 0.0, rightKneeBend: 0.0,
      weightShift: 0.0, headTilt: 10.0, chinAngle: 0.0, movementEnergy: 0.2,
    },
  },
  {
    pose_id: 'fallback_reach',
    pose_name: 'Sky Reach',
    difficulty: 'easy',
    framing_hint: 'Full body · Low angle · Wide',
    description: 'Reach one arm up toward the sky, slight lean back',
    body_orientation: 'forward',
    arm_style: 'expanded',
    movement: 'still',
    pose_energy: 'free',
    primitives: {
      shoulderWidth: 0.25, torsoAngle: -3.0, hipOffset: 0.0,
      leftArmAngle: 150, rightArmAngle: 70,
      leftElbowBend: 0.1, rightElbowBend: 0.1,
      stanceWidth: 0.22, leftKneeBend: 0.0, rightKneeBend: 0.0,
      weightShift: 0.0, headTilt: -5.0, chinAngle: 0.1, movementEnergy: 0.3,
    },
  },
]

function buildOfflineAnalysis(): SceneAnalysis {
  return {
    scene_type: 'unknown' as SceneType,
    detected_gender: 'neutral',
    gender_confidence: 0,
    mood: 'natural light',
    lighting: 'bright',
    framing_advice: 'Center yourself and step back',
    lens_advice: 'Stay on 1x',
    top_poses: FALLBACK_POSES,
    confidence: 0.2,
    cached: false,
  }
}

interface CameraState {
  sceneAnalysis: SceneAnalysis | null
  activePoseIndex: number
  isOffline: boolean
  setSceneAnalysis: (a: SceneAnalysis) => void
  setActivePoseIndex: (i: number) => void
  setIsOffline: (v: boolean) => void
  activateOfflineMode: () => void
  activePose: PoseSuggestion | null
}

const CameraContext = createContext<CameraState | null>(null)

export function CameraProvider({ children }: { children: React.ReactNode }) {
  const [sceneAnalysis, setSceneAnalysis] = useState<SceneAnalysis | null>(null)
  const [activePoseIndex, setActivePoseIndex] = useState(0)
  const [isOffline, setIsOffline] = useState(false)

  const activePose = sceneAnalysis?.top_poses[activePoseIndex] ?? null

  const activateOfflineMode = useCallback(() => {
    setIsOffline(true)
    // If no scene analysis yet, load fallback poses so the user sees something
    setSceneAnalysis((prev) => prev ?? buildOfflineAnalysis())
  }, [])

  return (
    <CameraContext.Provider
      value={{
        sceneAnalysis,
        activePoseIndex,
        isOffline,
        setSceneAnalysis,
        setActivePoseIndex,
        setIsOffline,
        activateOfflineMode,
        activePose,
      }}
    >
      {children}
    </CameraContext.Provider>
  )
}

export function useCameraStore(): CameraState {
  const ctx = useContext(CameraContext)
  if (!ctx) throw new Error('useCameraStore must be used within CameraProvider')
  return ctx
}
