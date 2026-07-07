import { Redirect } from 'expo-router'
import { useUser } from '../store/UserContext'
import { View, ActivityIndicator } from 'react-native'
import { COLORS } from '../lib/constants'

export default function Index() {
  const { onboardingDone, isLoading } = useUser()

  // Wait for AsyncStorage to finish loading before navigating.
  // Without this guard, the Redirect fires before onboardingDone is
  // resolved, crashing the ContextNavigator on first render.
  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={COLORS.gold} size="large" />
      </View>
    )
  }

  if (!onboardingDone) {
    return <Redirect href="/onboarding/vibe" />
  }
  return <Redirect href="/camera" />
}
