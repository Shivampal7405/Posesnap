import { useEffect, useRef, useCallback } from 'react'
import { api } from '../services/api'
import type { SceneAnalysis } from '../lib/poses/types'
import { TIMING } from '../lib/constants'
import { repetitionDetector } from '../lib/pose/repetitionDetector'

interface UseSceneDetectionOptions {
  enabled: boolean
  deviceId: string
  vibe: string
  gender: string
  facing: 'back' | 'front'
  onSceneUpdate: (analysis: SceneAnalysis) => void
  onOffline: (offline: boolean) => void
  onGenderDetected?: (gender: string, confidence: number) => void
  captureFrame: () => Promise<string | null>
}

export function useSceneDetection({
  enabled,
  deviceId,
  vibe,
  gender,
  facing,
  onSceneUpdate,
  onOffline,
  onGenderDetected,
  captureFrame,
}: UseSceneDetectionOptions) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isCallingRef = useRef(false)

  const runDetection = useCallback(async () => {
    if (isCallingRef.current) return
    isCallingRef.current = true

    try {
      const frame = await captureFrame()
      if (!frame) return

      const result = await api.analyzeScene({
        frame_base64: frame,
        vibe,
        gender,
        camera_facing: facing,
        device_id: deviceId,
      })

      if (result.data) {
        if (result.data.top_poses) {
          const validPoses = result.data.top_poses.filter((p: any) => p.primitives)
          if (validPoses.length > 0) {
            const novelPrimitives = repetitionDetector.filterNovelPoses(validPoses.map((p: any) => p.primitives))
            // Re-map back to the original pose suggestion
            result.data.top_poses = validPoses.filter((p: any) => novelPrimitives.includes(p.primitives))
          }
        }
        onSceneUpdate(result.data)
        if (onGenderDetected && result.data.detected_gender) {
          onGenderDetected(result.data.detected_gender, result.data.gender_confidence || 0)
        }
        onOffline(false)
      } else {
        onOffline(true)
      }
    } catch {
      onOffline(true)
    } finally {
      isCallingRef.current = false
    }
  }, [deviceId, vibe, gender, facing, captureFrame, onSceneUpdate, onOffline, onGenderDetected])

  useEffect(() => {
    console.log('[DEBUG useSceneDetection] effect mounted, enabled:', enabled)
    if (!enabled) return

    runDetection()
    intervalRef.current = setInterval(runDetection, TIMING.sceneInterval)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [enabled, runDetection])
}
