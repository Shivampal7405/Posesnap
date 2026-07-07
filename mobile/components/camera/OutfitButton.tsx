import React from 'react'
import { TouchableOpacity, Text, StyleSheet } from 'react-native'
import { router, type Href } from 'expo-router'
import { COLORS } from '../../lib/constants'

// Cast: typed-routes regenerates '/outfit' once Metro runs; Href bridges until then.
const OUTFIT_ROUTE = '/outfit' as Href

export const OutfitButton: React.FC = () => (
  <TouchableOpacity style={styles.btn} onPress={() => router.push(OUTFIT_ROUTE)} activeOpacity={0.8}>
    <Text style={styles.icon}>👗</Text>
    <Text style={styles.label}>Outfit</Text>
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  btn: { alignItems: 'center', gap: 3, padding: 8, width: 52 },
  icon: { fontSize: 22 },
  label: {
    fontFamily: 'DMSans_300Light',
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 0.5,
  },
})
