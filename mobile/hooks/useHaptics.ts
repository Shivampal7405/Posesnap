import * as Haptics from 'expo-haptics'

export function useHaptics() {
  const light = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  const medium = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  const heavy = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
  const success = () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

  return { light, medium, heavy, success }
}
