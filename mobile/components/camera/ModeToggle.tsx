import React from 'react'
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native'
import { COLORS } from '../../lib/constants'

export type CameraMode = 'photo' | 'reel'

interface ModeToggleProps {
  mode: CameraMode
  onChange: (mode: CameraMode) => void
}

export const ModeToggle: React.FC<ModeToggleProps> = ({ mode, onChange }) => (
  <View style={styles.wrap}>
    {(['photo', 'reel'] as CameraMode[]).map((m) => (
      <TouchableOpacity
        key={m}
        style={[styles.pill, mode === m && styles.pillActive]}
        onPress={() => onChange(m)}
        activeOpacity={0.8}
      >
        <Text style={[styles.label, mode === m && styles.labelActive]}>
          {m === 'photo' ? '📸  Photo' : '🎬  Reel'}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
)

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    gap: 8,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 99,
    padding: 4,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  pillActive: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  label: {
    fontFamily: 'Syne_700Bold',
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0.3,
  },
  labelActive: { color: '#000' },
})
