import Svg, { Polygon } from 'react-native-svg'
import { StyleSheet, View } from 'react-native'
import { hexGrid, hexPoints } from './hexMath'

type Props = {
  width: number
  height: number
  cellRadius?: number
  color?: string
  opacity?: number
  strokeWidth?: number
}

// A tiled grid of flat-top honeycomb cells, used as a quiet watermark behind
// the hero header and a few section surfaces. Absolutely positioned, never
// intercepts touches.
export default function HoneycombPattern({
  width,
  height,
  cellRadius = 26,
  color = '#C9873A',
  opacity = 0.16,
  strokeWidth = 1.4,
}: Props) {
  if (width <= 0 || height <= 0) return null
  const cells = hexGrid(width, height, cellRadius)

  return (
    <View style={[StyleSheet.absoluteFill, styles.wrap]} pointerEvents="none">
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {cells.map((cell, index) => (
          <Polygon
            key={index}
            points={hexPoints(cell.cx, cell.cy, cellRadius)}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeOpacity={opacity}
          />
        ))}
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
  },
})
