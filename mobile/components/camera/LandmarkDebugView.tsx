// components/camera/LandmarkDebugView.tsx
// Shows RAW detected landmarks as colored dots so you can see exactly what TFLite
// returns before the drawing logic processes it. Toggled by triple-tapping the
// scene tag. DEVELOPMENT ONLY — gate behind a flag before App Store submission.

import React, { useState } from 'react'
import { Canvas, Circle } from '@shopify/react-native-skia'
import { StyleSheet, Dimensions } from 'react-native'
import { useAnimatedReaction, runOnJS, type SharedValue } from 'react-native-reanimated'
import { POSE_TUNING } from '../../lib/pose/tuning'
import type { PoseLandmarks } from '../../lib/mediapipe/types'

const { width: W, height: H } = Dimensions.get('window')

interface LandmarkDebugViewProps {
  // The same SharedValue the frame processor writes to.
  liveLandmarks: SharedValue<PoseLandmarks | null>
}

// Color per body region.
const JOINT_COLORS: Partial<Record<keyof PoseLandmarks, string>> = {
  nose: '#FF0000',
  leftShoulder: '#FF6B00',
  rightShoulder: '#FF6B00',
  leftElbow: '#FFD700',
  rightElbow: '#FFD700',
  leftWrist: '#FFFFFF',
  rightWrist: '#FFFFFF',
  leftHip: '#00FF88',
  rightHip: '#00FF88',
  leftKnee: '#00BFFF',
  rightKnee: '#00BFFF',
  leftAnkle: '#A855F7',
  rightAnkle: '#A855F7',
}

export const LandmarkDebugView: React.FC<LandmarkDebugViewProps> = ({ liveLandmarks }) => {
  const [synced, setSynced] = useState<PoseLandmarks | null>(null)

  // Mirror the worklet SharedValue onto the JS thread for rendering.
  useAnimatedReaction(
    () => liveLandmarks.value,
    (current, previous) => {
      if (current !== previous) runOnJS(setSynced)(current)
    },
    [],
  )

  if (!synced) return null

  const joints = Object.entries(synced) as [keyof PoseLandmarks, PoseLandmarks[keyof PoseLandmarks]][]

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      {joints.map(([name, joint]) => {
        if (!joint || joint.visibility < POSE_TUNING.MIN_VISIBILITY) return null
        const cx = joint.x * W
        const cy = joint.y * H
        if (cx < 0 || cx > W || cy < 0 || cy > H) return null
        return <Circle key={name} cx={cx} cy={cy} r={8} color={JOINT_COLORS[name] ?? '#888888'} />
      })}
    </Canvas>
  )
}
