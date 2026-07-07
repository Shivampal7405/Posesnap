import React, { useState } from 'react'
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { COLORS } from '../../lib/constants'
import { VibeCard } from '../../components/onboarding/VibeCard'
import { AnimatedPress } from '../../components/shared/AnimatedPressable'
import { useUser } from '../../store/UserContext'
import { api } from '../../services/api'
import type { VibeId } from '../../lib/poses/types'

export default function VibeScreen() {
  const router = useRouter()
  const { deviceId, setVibe, completeOnboarding } = useUser()
  const [selected, setSelected] = useState<VibeId | null>(null)
  const [loading, setLoading] = useState(false)

  const handleStart = async () => {
    if (!selected) return
    setLoading(true)

    await setVibe(selected)

    api.saveProfile({ device_id: deviceId, vibe: selected }).catch(() => null)

    await completeOnboarding()
    setLoading(false)
    router.replace('/camera')
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Choose your{'\n'}aesthetic</Text>
          <Text style={styles.subtitle}>
            Your AI photographer will match your vibe
          </Text>
        </View>

        <VibeCard selected={selected} onSelect={setSelected} />

        {selected && (
          <AnimatedPress onPress={handleStart} scale={0.96}>
            <View style={styles.startBtn}>
              {loading ? (
                <ActivityIndicator color={COLORS.bg} />
              ) : (
                <Text style={styles.startBtnText}>Start Shooting →</Text>
              )}
            </View>
          </AnimatedPress>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    gap: 36,
  },
  header: { gap: 10 },
  title: {
    color: COLORS.text,
    fontSize: 36,
    fontWeight: '800',
    lineHeight: 42,
    fontFamily: 'Syne_800ExtraBold',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 16,
    fontWeight: '300',
    fontFamily: 'DMSans_300Light',
  },
  startBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  startBtnText: {
    color: COLORS.bg,
    fontSize: 17,
    fontWeight: '700',
  },
})
