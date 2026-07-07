// components/camera/LiveMatchBar.tsx
// A thin progress bar + percentage that fills as the user matches the pose.
// Sits in the bottom HUD, just above the capture button.

import React, { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { COLORS } from '../../lib/constants'

interface LiveMatchBarProps {
  score: number          // 0-1
  hint: string | null
}

export const LiveMatchBar: React.FC<LiveMatchBarProps> = ({ score, hint }) => {
  const widthAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.spring(widthAnim, {
      toValue: score,
      useNativeDriver: false, // animating width % — layout prop
      tension: 60,
      friction: 10,
    }).start()
  }, [score, widthAnim])

  if (score < 0.15) return null // nothing meaningful to show yet

  const pct = Math.round(score * 100)
  const color = score >= 0.95 ? COLORS.green : score >= 0.7 ? COLORS.gold : 'rgba(255,255,255,0.7)'

  return (
    <View style={styles.wrap}>
      {hint && score < 0.9 && <Text style={styles.hint}>{hint}</Text>}

      <View style={styles.barBg}>
        <Animated.View
          style={[
            styles.barFill,
            {
              backgroundColor: color,
              width: widthAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>

      <Text style={[styles.pct, { color }]}>{pct}%</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, paddingBottom: 8, gap: 8, alignItems: 'center' },
  hint: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 0.3,
  },
  barBg: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 2 },
  pct: { fontFamily: 'Syne_800ExtraBold', fontSize: 28, lineHeight: 32 },
})
