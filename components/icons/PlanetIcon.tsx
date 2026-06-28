import Svg, { Circle } from 'react-native-svg';

export function PlanetIcon({ color = '#A5B4FC', size = 28 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth={2} />
      <Circle cx="12" cy="12" r="4" stroke={color} strokeWidth={2} opacity={0.5} />
    </Svg>
  );
}
