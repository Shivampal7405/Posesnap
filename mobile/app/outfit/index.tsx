// app/outfit/index.tsx
// AI outfit recommendations for a destination, based on scene + the user's vibe.

import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  Pressable,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { api, type OutfitRecommendation } from '../../services/api'
import { useUser } from '../../store/UserContext'
import { COLORS } from '../../lib/constants'

export default function OutfitScreen() {
  const { vibe, detectedGender } = useUser()
  const [location, setLocation] = useState('')
  const [recommendation, setRecommendation] = useState<OutfitRecommendation | null>(null)
  const [loading, setLoading] = useState(false)

  const getOutfitSuggestion = async () => {
    if (!location.trim() || loading) return
    setLoading(true)
    try {
      const result = await api.getOutfitRecommendation({
        location: location.trim(),
        vibe: vibe ?? 'cinematic',
        gender: detectedGender ?? 'neutral',
      })
      setRecommendation(result.data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Text style={styles.title}>What to wear?</Text>
      <Text style={styles.sub}>Enter your destination for outfit ideas</Text>

      <TextInput
        style={styles.input}
        placeholder="e.g. Taj Mahal, Tokyo streets, Paris cafe..."
        placeholderTextColor={COLORS.muted}
        value={location}
        onChangeText={setLocation}
        onSubmitEditing={getOutfitSuggestion}
        returnKeyType="search"
      />

      <Pressable style={styles.btn} onPress={getOutfitSuggestion} disabled={loading}>
        <Text style={styles.btnText}>
          {loading ? 'Analyzing...' : 'Get Outfit Ideas →'}
        </Text>
      </Pressable>

      {recommendation && (
        <ScrollView style={styles.results} showsVerticalScrollIndicator={false}>
          <Section label="COLOR PALETTE">
            <View style={styles.colors}>
              {recommendation.colors.map((color, i) => (
                <View key={i} style={styles.colorChip}>
                  <View style={[styles.colorSwatch, { backgroundColor: safeColor(color) }]} />
                  <Text style={styles.colorName}>{color}</Text>
                </View>
              ))}
            </View>
          </Section>

          <Section label="VIBE">
            <Text style={styles.styleText}>{recommendation.style}</Text>
            {!!recommendation.vibe_match && (
              <Text style={styles.reason}>{recommendation.vibe_match}</Text>
            )}
          </Section>

          <Section label="WEAR THIS">
            {recommendation.items.map((item, i) => (
              <Text key={i} style={styles.item}>✓  {item}</Text>
            ))}
          </Section>

          <Section label="AVOID">
            {recommendation.avoid.map((item, i) => (
              <Text key={i} style={styles.avoidItem}>✗  {item}</Text>
            ))}
          </Section>

          {!!recommendation.color_reasoning && (
            <Section label="WHY THESE COLORS">
              <Text style={styles.reason}>{recommendation.color_reasoning}</Text>
            </Section>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}

const Section: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionLabel}>{label}</Text>
    {children}
  </View>
)

// CSS color names returned by the model are mostly valid RN colors; fall back to a
// neutral swatch if it isn't something RN can parse.
function safeColor(name: string): string {
  return /^[a-zA-Z]+$|^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(name.trim()) ? name.trim() : COLORS.dim
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 24 },
  title: {
    fontFamily: 'Syne_800ExtraBold',
    fontSize: 28,
    color: COLORS.text,
    letterSpacing: -1,
    marginTop: 16,
    marginBottom: 6,
  },
  sub: { fontFamily: 'DMSans_300Light', fontSize: 14, color: COLORS.muted, marginBottom: 24 },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.borderLit,
    borderRadius: 12,
    padding: 16,
    color: COLORS.text,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    marginBottom: 14,
  },
  btn: {
    backgroundColor: COLORS.gold,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 28,
  },
  btnText: { fontFamily: 'Syne_700Bold', fontSize: 15, color: '#000' },
  results: { flex: 1 },
  section: { marginBottom: 24 },
  sectionLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    letterSpacing: 2,
    color: COLORS.muted,
    marginBottom: 10,
  },
  colors: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorChip: { alignItems: 'center', gap: 4 },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLit,
  },
  colorName: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.muted },
  styleText: { fontFamily: 'Syne_700Bold', fontSize: 20, color: COLORS.gold, letterSpacing: -0.5 },
  reason: {
    fontFamily: 'DMSans_300Light',
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 6,
    lineHeight: 18,
  },
  item: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: COLORS.text, paddingVertical: 4 },
  avoidItem: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: COLORS.coral, paddingVertical: 4 },
})
