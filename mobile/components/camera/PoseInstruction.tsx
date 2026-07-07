import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { COLORS } from '../../lib/constants'

interface PoseInstructionProps {
  poseName: string           // e.g. "Summit Stance"
  description: string        // e.g. "Wide stance, arms out at sides"
  framingHint: string        // e.g. "Step back · Use 0.5x"
  poseIndex: number          // changes trigger re-show
}

export const PoseInstruction: React.FC<PoseInstructionProps> = ({
  poseName,
  description,
  framingHint,
  poseIndex
}) => {
  const [opacity] = useState(new Animated.Value(1))

  useEffect(() => {
    // Reset opacity on pose change
    opacity.setValue(1)

    // Fade out after 3 seconds
    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0.3,
        duration: 800,
        useNativeDriver: true
      }).start()
    }, 3000)

    return () => clearTimeout(timer)
  }, [poseIndex])

  return (
    <Animated.View style={[styles.wrap, { opacity }]}>
      <Text style={styles.name}>{poseName}</Text>
      <Text style={styles.desc}>{description}</Text>
      {framingHint ? (
        <View style={styles.hintPill}>
          <Text style={styles.hintText}>📐 {framingHint}</Text>
        </View>
      ) : null}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 100,
    left: 16,
    right: 16,
    alignItems: 'center',
    gap: 4,
  },
  name: {
    fontFamily: 'Syne_700Bold',
    fontSize: 16,
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  desc: {
    fontFamily: 'DMSans_300Light',
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
  },
  hintPill: {
    marginTop: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  hintText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: COLORS.gold,
    letterSpacing: 0.3,
  }
})
