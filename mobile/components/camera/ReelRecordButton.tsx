import React, { useState, useEffect, useRef } from 'react'
import { TouchableOpacity, View, Text, StyleSheet, Animated } from 'react-native'
import { COLORS } from '../../lib/constants'
import type { ReelSequence } from '../../services/reelCapture'

interface ReelRecordButtonProps {
  sequence: ReelSequence
  onRecordingStart: () => void
  onRecordingEnd: () => void
  isRecording: boolean
  currentStep: number
  currentInstruction: string
}

export const ReelRecordButton: React.FC<ReelRecordButtonProps> = ({
  sequence,
  onRecordingStart,
  onRecordingEnd,
  isRecording,
  currentStep,
  currentInstruction,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1.0, duration: 600, useNativeDriver: true }),
        ]),
      ).start()

      setElapsed(0)
      timerRef.current = setInterval(() => {
        setElapsed((prev) => {
          if (prev >= sequence.durationMs / 1000) {
            if (timerRef.current) clearInterval(timerRef.current)
            return prev
          }
          return prev + 0.1
        })
      }, 100)
    } else {
      pulseAnim.stopAnimation()
      pulseAnim.setValue(1)
      if (timerRef.current) clearInterval(timerRef.current)
      setElapsed(0)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isRecording, sequence.durationMs, pulseAnim])

  const remaining = Math.max(0, sequence.durationMs / 1000 - elapsed)

  return (
    <View style={styles.wrap}>
      {isRecording && (
        <View style={styles.instructionWrap} pointerEvents="none">
          <Text style={styles.stepNum}>
            Step {currentStep + 1} of {sequence.instructions.length}
          </Text>
          <Text style={styles.instruction}>{currentInstruction}</Text>
        </View>
      )}

      {isRecording && <Text style={styles.timer}>{remaining.toFixed(1)}s</Text>}

      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity
          style={styles.btn}
          onPress={isRecording ? onRecordingEnd : onRecordingStart}
          activeOpacity={0.85}
        >
          <View style={[styles.inner, isRecording && styles.innerStop]} />
        </TouchableOpacity>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 12 },
  instructionWrap: {
    position: 'absolute',
    bottom: 140,
    left: -100,
    right: -100,
    alignItems: 'center',
    gap: 4,
  },
  stepNum: {
    fontFamily: 'DMSans_300Light',
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 1,
  },
  instruction: {
    fontFamily: 'Syne_700Bold',
    fontSize: 22,
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  timer: {
    fontFamily: 'Syne_800ExtraBold',
    fontSize: 18,
    color: COLORS.coral,
    letterSpacing: -0.5,
  },
  btn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'transparent',
    borderWidth: 4,
    borderColor: COLORS.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: { width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.coral },
  innerStop: { width: 28, height: 28, borderRadius: 6, backgroundColor: COLORS.coral },
})
