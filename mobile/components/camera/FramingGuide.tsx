import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { COLORS } from '../../lib/constants'

interface Props {
  framingAdvice: string
  lensAdvice: string
}

export function FramingGuide({ framingAdvice, lensAdvice }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.main}>{framingAdvice}</Text>
      <Text style={styles.lens}>{lensAdvice}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(8,8,16,0.65)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.goldDim,
    alignSelf: 'center',
    alignItems: 'center',
    gap: 2,
  },
  main: {
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  lens: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: 'center',
  },
})
