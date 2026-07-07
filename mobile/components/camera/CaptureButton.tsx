import React from 'react'
import { StyleSheet, View } from 'react-native'
import { AnimatedPress } from '../shared/AnimatedPressable'
import { COLORS } from '../../lib/constants'
import { useHaptics } from '../../hooks/useHaptics'

interface Props {
  onCapture: () => void
  disabled?: boolean
}

export function CaptureButton({ onCapture, disabled = false }: Props) {
  const { heavy } = useHaptics()

  const handlePress = () => {
    if (disabled) return
    heavy()
    onCapture()
  }

  return (
    <AnimatedPress onPress={handlePress} scale={0.9}>
      <View style={[styles.outer, disabled && styles.disabled]}>
        <View style={styles.inner} />
      </View>
    </AnimatedPress>
  )
}

const styles = StyleSheet.create({
  outer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: COLORS.text,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  inner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.text,
  },
  disabled: {
    opacity: 0.4,
  },
})
