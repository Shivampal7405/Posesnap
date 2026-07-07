export const COLORS = {
  bg: '#080810',
  surface: '#0F0F1A',
  card: '#141420',
  border: '#FFFFFF0D',
  borderLit: '#FFFFFF1A',
  gold: '#F2C94C',
  goldDim: 'rgba(242,201,76,0.2)',
  goldGlow: 'rgba(242,201,76,0.08)',
  green: '#22C55E',
  greenGlow: 'rgba(34,197,94,0.3)',
  cyan: '#2DD4BF',
  purple: '#A855F7',
  coral: '#FF6B6B',
  blue: '#60A5FA',
  pink: '#F472B6',
  text: '#EDE9DC',
  muted: '#6B7280',
  dim: '#2A2A3A',
} as const

export const TIMING = {
  sceneInterval: 3000,        // 3s between scene API calls (was 800ms — too aggressive)
  sceneInitialDelay: 1500,    // 1.5s before first detection
  matchGlowThreshold: 0.85,
  autoCaptureThreshold: 0.95,
} as const

export const API = {
  baseUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000',
} as const

export const STORAGE_KEYS = {
  gender: '@posesnap_gender',
  vibe: '@posesnap_vibe',
  deviceId: '@posesnap_device_id',
  onboardingDone: '@posesnap_onboarding_done',
  poseCache: '@posesnap_pose_cache',
} as const
