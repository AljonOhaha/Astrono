import Svg, { Path, Circle } from 'react-native-svg';

export function TelescopeIcon({ color = '#a8c8ff', size = 24 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2 12l5-5 13 13-5 5-13-13z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="7" cy="7" r="3" stroke={color} strokeWidth={2} />
      <Path
        d="M17 17l5 5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
