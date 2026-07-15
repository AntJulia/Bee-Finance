import Svg, { Polygon } from 'react-native-svg'
import { StyleSheet, Text, View } from 'react-native'
import { hexPoints } from './hexMath'

type Props = {
  icon: string
  size?: number
  fg: string
  bg: string
}

// A small wax-cell hexagon that frames a category emoji. Used anywhere a
// "type" needs a quick visual tag: metrics, transactions, list rows.
export default function HexBadge({ icon, size = 40, fg, bg }: Props) {
  const r = size / 2
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={StyleSheet.absoluteFill}>
        <Polygon points={hexPoints(r, r, r - 1.5)} fill={bg} stroke={fg} strokeWidth={1.5} strokeOpacity={0.55} />
      </Svg>
      <Text style={[styles.icon, { fontSize: size * 0.46, color: fg }]}>{icon}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    textAlign: 'center',
    fontWeight: '800',
  },
})
