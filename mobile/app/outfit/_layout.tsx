import { Stack } from 'expo-router'
import { COLORS } from '../../lib/constants'

export default function OutfitLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: COLORS.bg },
        headerTintColor: COLORS.text,
        headerTitleStyle: { fontFamily: 'Syne_700Bold' },
        title: 'Outfit Ideas',
      }}
    />
  )
}
