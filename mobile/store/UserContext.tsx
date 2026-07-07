import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { STORAGE_KEYS } from '../lib/constants'
import type { Gender, VibeId } from '../lib/poses/types'
import * as Crypto from 'expo-crypto'

interface UserState {
  deviceId: string
  gender: Gender | null
  vibe: VibeId | null
  detectedGender: Gender
  genderConfidence: number
  onboardingDone: boolean
  isLoading: boolean
  setGender: (g: Gender) => void
  setVibe: (v: VibeId) => void
  updateDetectedGender: (gender: string, confidence: number) => void
  completeOnboarding: () => void
}

const UserContext = createContext<UserState | null>(null)

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [deviceId, setDeviceId] = useState('')
  const [gender, setGenderState] = useState<Gender | null>(null)
  const [vibe, setVibeState] = useState<VibeId | null>(null)
  const [detectedGender, setDetectedGender] = useState<Gender>('neutral')
  const [genderConfidence, setGenderConfidence] = useState(0)
  const [onboardingDone, setOnboardingDone] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        let id = await AsyncStorage.getItem(STORAGE_KEYS.deviceId)
        if (!id) {
          id = Crypto.randomUUID()
          await AsyncStorage.setItem(STORAGE_KEYS.deviceId, id)
        }
        setDeviceId(id)

        const g = await AsyncStorage.getItem(STORAGE_KEYS.gender)
        const v = await AsyncStorage.getItem(STORAGE_KEYS.vibe)
        const done = await AsyncStorage.getItem(STORAGE_KEYS.onboardingDone)

        if (g) setGenderState(g as Gender)
        if (v) setVibeState(v as VibeId)
        if (done === 'true') setOnboardingDone(true)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const setGender = async (g: Gender) => {
    setGenderState(g)
    await AsyncStorage.setItem(STORAGE_KEYS.gender, g)
  }

  const setVibe = async (v: VibeId) => {
    setVibeState(v)
    await AsyncStorage.setItem(STORAGE_KEYS.vibe, v)
  }

  const updateDetectedGender = useCallback((gender: string, confidence: number) => {
    setDetectedGender(gender as Gender)
    setGenderConfidence(confidence)
  }, [])

  const completeOnboarding = async () => {
    setOnboardingDone(true)
    await AsyncStorage.setItem(STORAGE_KEYS.onboardingDone, 'true')
  }

  return (
    <UserContext.Provider
      value={{
        deviceId,
        gender,
        vibe,
        detectedGender,
        genderConfidence,
        onboardingDone,
        isLoading,
        setGender,
        setVibe,
        updateDetectedGender,
        completeOnboarding,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUser(): UserState {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser must be used within UserProvider')
  return ctx
}
