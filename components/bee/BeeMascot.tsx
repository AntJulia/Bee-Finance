import Svg, { Ellipse, Circle, Path, G } from 'react-native-svg'

type Props = {
  size?: number
  style?: any
}

// A friendly, rounded bee — the "one bold thing" of this app's visual
// identity. Kept simple enough to read at 24px, detailed enough to anchor
// the header at 56px.
export default function BeeMascot({ size = 48, style }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      {/* back wings */}
      <G opacity={0.9}>
        <Ellipse cx="30" cy="46" rx="16" ry="22" fill="#FDF7E8" stroke="#EAD6A0" strokeWidth="1.5" transform="rotate(-24 30 46)" />
        <Ellipse cx="70" cy="46" rx="16" ry="22" fill="#FDF7E8" stroke="#EAD6A0" strokeWidth="1.5" transform="rotate(24 70 46)" />
      </G>

      {/* body */}
      <Ellipse cx="50" cy="58" rx="26" ry="30" fill="#4A3520" />
      <Path d="M 24 48 A 26 30 0 0 0 24 68 Q 50 78 76 68 A 26 30 0 0 0 76 48 Q 50 38 24 48 Z" fill="#4A3520" />

      {/* honey stripes */}
      <Path d="M 24.6 51 Q 50 61 75.4 51 A 26 30 0 0 1 76.6 58 Q 50 68.5 23.4 58 A 26 30 0 0 1 24.6 51 Z" fill="#E8A63B" />
      <Path d="M 23.2 63 Q 50 73.5 76.8 63 A 26 30 0 0 1 74 74.6 Q 50 82.5 26 74.6 A 26 30 0 0 1 23.2 63 Z" fill="#E8A63B" />

      {/* head */}
      <Circle cx="50" cy="28" r="16" fill="#4A3520" />
      <Circle cx="44.5" cy="26" r="3.1" fill="#FDF7E8" />
      <Circle cx="55.5" cy="26" r="3.1" fill="#FDF7E8" />
      <Circle cx="44.5" cy="26" r="1.5" fill="#2C2013" />
      <Circle cx="55.5" cy="26" r="1.5" fill="#2C2013" />
      <Path d="M 45 34 Q 50 37.5 55 34" stroke="#2C2013" strokeWidth="1.6" fill="none" strokeLinecap="round" />

      {/* antennae */}
      <Path d="M 44 15 Q 38 4 32 -1" stroke="#4A3520" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <Path d="M 56 15 Q 62 4 68 -1" stroke="#4A3520" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <Circle cx="32" cy="-1" r="2.6" fill="#4A3520" />
      <Circle cx="68" cy="-1" r="2.6" fill="#4A3520" />

      {/* legs */}
      <Path d="M 30 78 Q 24 84 20 92" stroke="#2C2013" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Path d="M 50 84 Q 50 90 50 96" stroke="#2C2013" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Path d="M 70 78 Q 76 84 80 92" stroke="#2C2013" strokeWidth="3" fill="none" strokeLinecap="round" />
    </Svg>
  )
}
