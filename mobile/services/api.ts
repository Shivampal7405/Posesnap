import { API } from '../lib/constants'
import type { SceneAnalysis } from '../lib/poses/types'

export interface OutfitRecommendation {
  colors: string[]
  style: string
  items: string[]
  avoid: string[]
  vibe_match: string
  color_reasoning: string
}

interface ApiResponse<T> {
  data: T | null
  error: string | null
}

async function post<T>(path: string, body: object): Promise<ApiResponse<T>> {
  try {
    console.log(`[API] POST to ${API.baseUrl}${path}`);
    const res = await fetch(`${API.baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      console.log(`[API ERROR] HTTP ${res.status}`);
      return { data: null, error: `HTTP ${res.status}` }
    }
    return { data: await res.json(), error: null }
  } catch (err: any) {
    console.log(`[API NETWORK ERROR]`, err.message);
    return { data: null, error: 'Network error' }
  }
}

async function get<T>(path: string): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API.baseUrl}${path}`)
    if (!res.ok) return { data: null, error: `HTTP ${res.status}` }
    return { data: await res.json(), error: null }
  } catch {
    return { data: null, error: 'Network error' }
  }
}

export const api = {
  analyzeScene: (payload: {
    frame_base64: string
    vibe: string
    gender: string
    camera_facing: 'back' | 'front'
    device_id: string
    location_lat?: number
    location_lng?: number
  }): Promise<ApiResponse<SceneAnalysis>> =>
    post<SceneAnalysis>('/api/scene/analyze', payload),

  getPoses: (params: { scene?: string; gender?: string; vibe?: string }) => {
    const q = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined),
      ) as Record<string, string>,
    ).toString()
    return get(`/api/poses/?${q}`)
  },

  saveProfile: (payload: { device_id: string; vibe: string }) =>
    post('/api/users/profile', payload),

  getProfile: (deviceId: string) => get(`/api/users/profile/${deviceId}`),

  logSession: (payload: {
    device_id: string
    scene_type: string
    vibe: string
    detected_gender?: string
    gender_confidence?: number
    pose_id: string
    match_score?: number
    location_lat?: number
    location_lng?: number
    gemini_confidence?: number
  }) => post('/api/sessions/', payload),

  getOutfitRecommendation: (payload: {
    location: string
    vibe: string
    gender: string
    season?: string
  }): Promise<ApiResponse<OutfitRecommendation>> =>
    post<OutfitRecommendation>('/api/outfit/recommend', payload),
}
