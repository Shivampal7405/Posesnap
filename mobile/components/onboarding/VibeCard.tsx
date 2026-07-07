import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { AnimatedPress } from '../shared/AnimatedPressable'
import { COLORS } from '../../lib/constants'
import type { VibeId } from '../../lib/poses/types'
import { VIBES } from '../../lib/vibes'
import { useHaptics } from '../../hooks/useHaptics'

interface Props {
  selected: VibeId | null
  onSelect: (v: VibeId) => void
}

export function VibeCard({ selected, onSelect }: Props) {
  const { light } = useHaptics()

  return (
    <View style={styles.grid}>
      {VIBES.map((vibe) => {
        const active = selected === vibe.id
        return (
          <AnimatedPress
            key={vibe.id}
            onPress={() => {
              light()
              onSelect(vibe.id)
            }}
          >
            <View
              style={[
                styles.card,
                { borderColor: active ? vibe.color : COLORS.border },
                active && { backgroundColor: `${vibe.color}14` },
              ]}
            >
              <Text style={styles.emoji}>{vibe.emoji}</Text>
              <Text style={[styles.name, active && { color: vibe.color }]}>
                {vibe.name}
              </Text>
              <Text style={styles.descriptors}>
                {vibe.descriptors.join(' · ')}
              </Text>
            </View>
          </AnimatedPress>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  card: {
    width: 150,
    paddingVertical: 20,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    gap: 6,
  },
  emoji: { fontSize: 32 },
  name: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  descriptors: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: 'center',
  },
})
