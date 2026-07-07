import React from 'react'
import { Pressable, PressableProps } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

interface Props extends PressableProps {
  children: React.ReactNode
  scale?: number
}

export function AnimatedPress({ children, scale = 0.94, ...rest }: Props) {
  const pressed = useSharedValue(1)

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: pressed.value }],
  }))

  return (
    <AnimatedPressable
      style={style}
      onPressIn={() => { pressed.value = withSpring(scale) }}
      onPressOut={() => { pressed.value = withSpring(1) }}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  )
}
