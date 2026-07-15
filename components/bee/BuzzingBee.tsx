import { useEffect, useRef } from 'react'
import { Animated, Easing } from 'react-native'
import BeeMascot from './BeeMascot'

type Props = {
  size?: number
  style?: any
}

// A small bee that bobs and tilts gently in place — just enough motion to
// feel alive without being distracting. Uses the RN Animated API only.
export default function BuzzingBee({ size = 26, style }: Props) {
  const bob = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [bob])

  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -6] })
  const rotate = bob.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '6deg'] })

  return (
    <Animated.View style={[style, { transform: [{ translateY }, { rotate }] }]}>
      <BeeMascot size={size} />
    </Animated.View>
  )
}
