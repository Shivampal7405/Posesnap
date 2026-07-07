import React from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { UserProvider } from '../store/UserContext'
import { CameraProvider } from '../store/CameraContext'
import { useFonts } from 'expo-font'
import { Syne_800ExtraBold, Syne_700Bold } from '@expo-google-fonts/syne'
import { DMSans_300Light, DMSans_400Regular } from '@expo-google-fonts/dm-sans'
import { View } from 'react-native'
import { COLORS } from '../lib/constants'

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Syne_800ExtraBold,
    Syne_700Bold,
    DMSans_300Light,
    DMSans_400Regular,
  })

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: COLORS.bg }} />
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <UserProvider>
          <CameraProvider>
            <StatusBar style="light" hidden />
            <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
          </CameraProvider>
        </UserProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
