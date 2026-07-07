import React, { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { COLORS } from '../../lib/constants'

interface Props {
  confidence: number
}

export function GenderDetectionIndicator({ confidence }: Props) {
  const dotAnim = useRef(new Animated.Value(0.4)).current

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [])

  // Only visible while Gemini hasn't detected gender yet
  if (confidence >= 0.5) return null

  return (
    <View style={styles.pill}>
      <Animated.View style={[styles.dot, { opacity: dotAnim }]} />
      <Text style={styles.text}>Personalizing...</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.gold,
  },
  text: {
    color: COLORS.text,
    fontSize: 12,
    fontFamily: 'DMSans_300Light',
  },
})
