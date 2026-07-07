import type { VibeId } from '../poses/types'
import { COLORS } from '../constants'

export interface VibeDefinition {
  id: VibeId
  name: string
  emoji: string
  color: string
  descriptors: [string, string, string]
}

export const VIBES: VibeDefinition[] = [
  {
    id: 'cinematic',
    name: 'Cinematic',
    emoji: '🎬',
    color: COLORS.blue,
    descriptors: ['Dramatic', 'Moody', 'Film-like'],
  },
  {
    id: 'candid',
    name: 'Candid',
    emoji: '📸',
    color: COLORS.green,
    descriptors: ['Natural', 'Effortless', 'Real'],
  },
  {
    id: 'luxury',
    name: 'Luxury',
    emoji: '✨',
    color: COLORS.gold,
    descriptors: ['Elegant', 'Polished', 'High-end'],
  },
  {
    id: 'editorial',
    name: 'Editorial',
    emoji: '🖤',
    color: COLORS.purple,
    descriptors: ['Bold', 'Fashion', 'Artistic'],
  },
  {
    id: 'adventure',
    name: 'Adventure',
    emoji: '🏔',
    color: COLORS.coral,
    descriptors: ['Free', 'Wild', 'Fearless'],
  },
]

export function getVibeById(id: VibeId): VibeDefinition {
  return VIBES.find((v) => v.id === id) ?? VIBES[0]
}
