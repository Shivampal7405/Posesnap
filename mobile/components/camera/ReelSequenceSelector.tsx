import React from 'react'
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native'
import { REEL_SEQUENCES } from '../../services/reelCapture'
import type { ReelSequence } from '../../services/reelCapture'
import { COLORS } from '../../lib/constants'

interface ReelSequenceSelectorProps {
  selected: ReelSequence
  onSelect: (seq: ReelSequence) => void
}

export const ReelSequenceSelector: React.FC<ReelSequenceSelectorProps> = ({
  selected,
  onSelect,
}) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.list}
  >
    {REEL_SEQUENCES.map((seq) => (
      <TouchableOpacity
        key={seq.id}
        style={[styles.card, selected.id === seq.id && styles.cardActive]}
        onPress={() => onSelect(seq)}
        activeOpacity={0.8}
      >
        <Text style={[styles.name, selected.id === seq.id && styles.nameActive]}>{seq.name}</Text>
        <Text style={styles.duration}>{(seq.durationMs / 1000).toFixed(0)}s</Text>
      </TouchableOpacity>
    ))}
  </ScrollView>
)

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20, gap: 8 },
  card: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    gap: 2,
  },
  cardActive: { borderColor: COLORS.gold, backgroundColor: 'rgba(242,201,76,0.12)' },
  name: { fontFamily: 'Syne_700Bold', fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  nameActive: { color: COLORS.gold },
  duration: { fontFamily: 'DMSans_300Light', fontSize: 10, color: COLORS.muted },
})
