import React, { useRef } from 'react'
import { Pressable, Text, StyleSheet } from 'react-native'
import { COLORS } from '../../lib/constants'
import type { SceneType } from '../../lib/poses/types'

const SCENE_EMOJI: Record<SceneType, string> = {
  mountain: '🏔',
  beach: '🏖',
  monument: '🏛',
  city: '🌆',
  sunset: '🌅',
  cafe: '☕',
  garden: '🌿',
  market: '🛍',
  indoor: '🛋️',
  street: '🛣️',
  nature: '🌲',
  unknown: '📸',
}

interface Props {
  sceneType: SceneType
  mood: string
  onDebugToggle?: () => void // triple-tap to toggle the landmark debug overlay
}

export function SceneTag({ sceneType, mood, onDebugToggle }: Props) {
  const tapCount = useRef(0)
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleTap = () => {
    if (!onDebugToggle) return
    tapCount.current += 1
    if (tapTimer.current) clearTimeout(tapTimer.current)

    if (tapCount.current >= 3) {
      tapCount.current = 0
      onDebugToggle()
    } else {
      tapTimer.current = setTimeout(() => {
        tapCount.current = 0
      }, 600)
    }
  }

  return (
    <Pressable style={styles.container} onPress={handleTap}>
      <Text style={styles.text}>
        {SCENE_EMOJI[sceneType]} {sceneType.charAt(0).toUpperCase() + sceneType.slice(1)} · {mood}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(8,8,16,0.72)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.borderLit,
    alignSelf: 'center',
  },
  text: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
})
