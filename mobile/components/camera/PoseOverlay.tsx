import React, { useEffect, useRef, useState, useCallback } from 'react'
import { StyleSheet, Dimensions } from 'react-native'
import {
  Canvas,
  Path,
  Paint,
  Circle,
  Group,
} from '@shopify/react-native-skia'
import {
  runOnJS,
  useAnimatedReaction,
  SharedValue,
} from 'react-native-reanimated'

import {
  buildOutlinePath,
  buildHeadCirclePath,
  getJointDots,
  OUTLINE_COLORS
} from '../../lib/skia/outlineRenderer'
import { isPersonInFrame } from '../../lib/mediapipe/twoStageDetector'
import { primitivesToLandmarks } from '../../lib/pose/generator'
import { calculateMatchScore, getMostOffJoint } from '../../lib/pose/matcher'
import { measureBodyProportions, scalePrimitivesToBody } from '../../lib/pose/bodyProportions'
import { getArrowHints, buildArrowPath } from '../../lib/skia/arrowHints'
import { POSE_TUNING } from '../../lib/pose/tuning'
import type { PoseLandmarks, PosePrimitives } from '../../lib/mediapipe/types'

const { width: W, height: H } = Dimensions.get('window')

// Spring interpolate a single landmark toward target
function springLandmark(
  current: { x: number; y: number },
  target: { x: number; y: number },
  velocity: { x: number; y: number },
  stiffness = 0.10,
  damping = 0.80
) {
  const vx = (velocity.x + (target.x - current.x) * stiffness) * damping
  const vy = (velocity.y + (target.y - current.y) * stiffness) * damping
  return {
    position: { x: current.x + vx, y: current.y + vy },
    velocity: { x: vx, y: vy }
  }
}

interface PoseOverlayProps {
  liveLandmarks: SharedValue<PoseLandmarks | null>
  targetPose: PosePrimitives | null   // from Gemini
  onMatchUpdate: (score: number, hint: string | null) => void
  onAutoCapture: () => void
  isPaused: boolean
}

export const PoseOverlay: React.FC<PoseOverlayProps> = ({
  liveLandmarks,
  targetPose,
  onMatchUpdate,
  onAutoCapture,
  isPaused,
}) => {
  // Live detected landmarks (synced from SharedValue)
  const [syncedLive, setSyncedLive] = useState<PoseLandmarks | null>(null)

  // Animated target landmarks (spring toward actual target)
  const [animatedTarget, setAnimatedTarget] = useState<PoseLandmarks | null>(null)

  // Match state
  const [glowState, setGlowState] = useState<keyof typeof OUTLINE_COLORS>('idle')
  const [matchScore, setMatchScore] = useState(0)

  const capturedRef = useRef(false)
  const velocitiesRef = useRef<Record<string, { x: number; y: number }>>({})
  const animatedTargetRef = useRef<PoseLandmarks | null>(null)

  // When target pose changes, reset capture lock
  useEffect(() => {
    capturedRef.current = false
    velocitiesRef.current = {}
  }, [targetPose])

  const processFrame = useCallback((detected: PoseLandmarks | null) => {
    if (isPaused) return

    setSyncedLive(detected)

    // Only proceed if a person is clearly in frame (Two-Stage Detection Upgrade)
    if (detected && isPersonInFrame(detected)) {
      // Generate target landmarks from primitives, fitted to THIS body's proportions
      if (targetPose) {
        const proportions = measureBodyProportions(detected)
        const fittedPrimitives = proportions
          ? scalePrimitivesToBody(targetPose, proportions)
          : targetPose
        const targetLandmarks = primitivesToLandmarks(fittedPrimitives, detected)

        // Spring animate each joint toward target
        const keys = Object.keys(targetLandmarks) as (keyof PoseLandmarks)[]
        const newAnimated = { ...animatedTargetRef.current } as any

        for (const key of keys) {
          const target = (targetLandmarks as any)[key]
          const current = animatedTargetRef.current
            ? (animatedTargetRef.current as any)[key]
            : target
          const vel = velocitiesRef.current[key] ?? { x: 0, y: 0 }

          const result = springLandmark(
            { x: current.x, y: current.y },
            { x: target.x, y: target.y },
            vel
          )

          newAnimated[key] = {
            ...target,
            x: result.position.x,
            y: result.position.y
          }
          velocitiesRef.current[key] = result.velocity
        }

        animatedTargetRef.current = newAnimated
        setAnimatedTarget({ ...newAnimated })
      }

      // Calculate match score
      if (animatedTargetRef.current) {
        const score = calculateMatchScore(detected, animatedTargetRef.current)
        const hint = getMostOffJoint(detected, animatedTargetRef.current)

        setMatchScore(score)
        onMatchUpdate(score, hint)

        // Update glow state
        if (score >= POSE_TUNING.MATCH_GREEN_THRESHOLD) {
          setGlowState('matched')
          if (!capturedRef.current) {
            capturedRef.current = true
            setGlowState('captured')
            setTimeout(() => onAutoCapture(), 400)
          }
        } else if (score >= POSE_TUNING.MATCH_GOLD_THRESHOLD) {
          setGlowState('matching')
        } else {
          setGlowState('idle')
        }
      }
    } else {
      // No person detected — reset match score and states
      setMatchScore(0)
      onMatchUpdate(0, null)
      setGlowState('idle')
    }
  }, [isPaused, targetPose, onMatchUpdate, onAutoCapture])

  // Sync SharedValue to JS thread (limited to 30fps max if possible to avoid blocking)
  // Actually, runOnJS inside useAnimatedReaction is exactly what we want.
  useAnimatedReaction(
    () => liveLandmarks.value,
    (current, previous) => {
      // Small optimization: only process if landmarks changed significantly or aren't null
      if (current !== previous) {
        runOnJS(processFrame)(current)
      }
    },
    [processFrame]
  )

  const colors = OUTLINE_COLORS[glowState]

  // Build Skia paths for target outline
  const targetOutlineSegments = animatedTarget
    ? buildOutlinePath(animatedTarget, W, H)
    : null

  const targetHeadPath = animatedTarget
    ? buildHeadCirclePath(animatedTarget, W, H)
    : null

  const targetDots = animatedTarget
    ? getJointDots(animatedTarget, W, H)
    : []

  // Build Skia paths for live body (dimmer — shows where user IS)
  const liveOutlineSegments = syncedLive
    ? buildOutlinePath(syncedLive, W, H)
    : null

  const liveHeadPath = syncedLive
    ? buildHeadCirclePath(syncedLive, W, H)
    : null

  // Directional nudges — only while the user is still adjusting (not matched/captured)
  const arrowHints =
    syncedLive && animatedTarget && glowState !== 'matched' && glowState !== 'captured'
      ? getArrowHints(syncedLive, animatedTarget, W, H, POSE_TUNING.ARROW_MIN_ERROR)
      : []

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">

      {/* === LIVE BODY LAYER (dim) — shows where user IS === */}
      {liveOutlineSegments && (
        <Group opacity={POSE_TUNING.LIVE_OPACITY}>
          {liveOutlineSegments.map((segment, i) => (
            <Group key={`live-${i}`} opacity={segment.opacity}>
              <Path path={segment.path}>
                <Paint
                  color="rgba(255,255,255,0.6)"
                  style="stroke"
                  strokeWidth={POSE_TUNING.LIVE_STROKE_WIDTH}
                  strokeCap="round"
                  strokeJoin="round"
                />
              </Path>
            </Group>
          ))}
          {liveHeadPath && (
            <Path path={liveHeadPath}>
              <Paint
                color="rgba(255,255,255,0.6)"
                style="stroke"
                strokeWidth={POSE_TUNING.LIVE_STROKE_WIDTH}
              />
            </Path>
          )}
        </Group>
      )}

      {/* === TARGET POSE LAYER (bright) — shows where to GO === */}
      {targetOutlineSegments && (
        <Group>

          {/* Heatmap line segments */}
          {targetOutlineSegments.map((segment, i) => (
            <Group key={`target-${i}`} opacity={segment.opacity}>
              {/* Outer glow pass */}
              <Path path={segment.path}>
                <Paint
                  color={colors.glowColor}
                  style="stroke"
                  strokeWidth={colors.glowWidth}
                  strokeCap="round"
                  strokeJoin="round"
                />
              </Path>
              {/* Main outline stroke — the Huawei white line */}
              <Path path={segment.path}>
                <Paint
                  color={colors.stroke}
                  style="stroke"
                  strokeWidth={colors.strokeWidth}
                  strokeCap="round"
                  strokeJoin="round"
                />
              </Path>
            </Group>
          ))}

          {/* Head circle */}
          {targetHeadPath && (
            <>
              <Path path={targetHeadPath}>
                <Paint
                  color={colors.glowColor}
                  style="stroke"
                  strokeWidth={colors.glowWidth}
                />
              </Path>
              <Path path={targetHeadPath}>
                <Paint
                  color={colors.headStroke}
                  style="stroke"
                  strokeWidth={colors.strokeWidth}
                />
              </Path>
            </>
          )}

          {/* Joint dots */}
          {targetDots.map((dot, i) =>
            dot.visible ? (
              <Group key={i}>
                {/* Glow dot */}
                <Circle
                  cx={dot.x}
                  cy={dot.y}
                  r={colors.jointRadius + 4}
                  color={colors.glowColor}
                />
                {/* Main dot */}
                <Circle
                  cx={dot.x}
                  cy={dot.y}
                  r={colors.jointRadius}
                  color={colors.jointFill}
                />
              </Group>
            ) : null
          )}

        </Group>
      )}

      {/* === DIRECTIONAL HINTS — arrows nudging each off-target limb === */}
      {arrowHints.map((hint, i) => (
        <Path key={`arrow-${hint.joint}-${i}`} path={buildArrowPath(hint)}>
          <Paint
            color="rgba(45, 212, 191, 0.9)"
            style="stroke"
            strokeWidth={3}
            strokeCap="round"
            strokeJoin="round"
          />
        </Path>
      ))}

    </Canvas>
  )
}
