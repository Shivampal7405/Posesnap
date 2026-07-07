import React from 'react'
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native'
import { COLORS } from '../../lib/constants'

interface PoseVariationSelectorProps {
  totalPoses: number        // always 3
  currentIndex: number      // 0, 1, or 2
  onSelect: (index: number) => void
  glowState: string
}

export const PoseVariationSelector: React.FC<PoseVariationSelectorProps> = ({
  totalPoses,
  currentIndex,
  onSelect,
  glowState
}) => {
  const activeColor = glowState === 'matched' ? COLORS.green
    : glowState === 'matching' ? COLORS.gold
    : COLORS.text

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>
        Pose {currentIndex + 1} of {totalPoses}
      </Text>
      <View style={styles.dots}>
        {Array.from({ length: totalPoses }).map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => onSelect(i)}
            style={[
              styles.dot,
              i === currentIndex && { backgroundColor: activeColor, transform: [{ scale: 1.3 }] }
            ]}
          />
        ))}
      </View>
      <Text style={styles.hint}>Swipe or tap to change pose</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8 },
  label: {
    fontFamily: 'Syne_700Bold',
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1,
  },
  dots: { flexDirection: 'row', gap: 10 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  hint: {
    fontFamily: 'DMSans_300Light',
    fontSize: 10,
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 0.5,
  }
})
