// components/camera/MatchIndicator.tsx
// Shows match score + hint text above capture button
// Exactly like Huawei — minimal, clean

import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { COLORS } from '../../lib/constants'

interface MatchIndicatorProps {
  score: number                    // 0-1
  hint: string | null              // "Move left hand" etc
  glowState: 'idle' | 'matching' | 'matched' | 'captured'
}

export const MatchIndicator: React.FC<MatchIndicatorProps> = ({
  score,
  hint,
  glowState
}) => {
  if (score < 0.20) return null    // no person detected yet

  const pct = Math.round(score * 100)

  const color = glowState === 'matched' || glowState === 'captured'
    ? COLORS.green
    : glowState === 'matching'
    ? COLORS.gold
    : 'rgba(255,255,255,0.8)'

  const label = glowState === 'captured'  ? '📸 Got it!'
    : glowState === 'matched'   ? 'Perfect! Hold still...'
    : glowState === 'matching'  ? (hint ?? 'Almost there...')
    : (hint ?? 'Match the pose')

  return (
    <View style={styles.wrap}>
      <Text style={[styles.pct, { color }]}>{pct}%</Text>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingBottom: 12 },
  pct: {
    fontSize: 36,
    fontFamily: 'Syne_800ExtraBold',
    lineHeight: 40,
  },
  label: {
    fontSize: 13,
    fontFamily: 'DMSans_400Regular',
    marginTop: 2,
    letterSpacing: 0.3,
    opacity: 0.9,
  }
})
