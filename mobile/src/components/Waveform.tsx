import { useMemo } from 'react';
import Svg, { Rect } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT } from '../theme/tokens';

interface Props {
  width?: number;
  height?: number;
  bars?: number;
  color?: string;
  played?: number; // 0..1
  level?: number; // 0..1 live mic level
}

// Deterministic pseudo-random heights so the waveform looks natural but stable.
function generateHeights(bars: number) {
  return Array.from({ length: bars }, (_, i) => {
    const x = Math.sin(i * 1.7) * 0.5 + Math.sin(i * 0.4) * 0.4 + Math.cos(i * 0.9) * 0.3;
    return 0.18 + Math.abs(x) * 0.82;
  });
}

export function Waveform({
  width = 240,
  height = 32,
  bars = 48,
  color = ACCENT,
  played = 0.4,
  level,
}: Props) {
  const { p } = useTheme();
  const heights = useMemo(() => generateHeights(bars), [bars]);
  const activeBars = typeof level === 'number' ? Math.max(1, Math.round(level * bars)) : 0;
  const gap = 2;
  const barW = (width - gap * (bars - 1)) / bars;
  return (
    <Svg width={width} height={height}>
      {heights.map((h, i) => {
        const liveBoost = typeof level === 'number' && i < activeBars ? 0.35 + level * 0.65 : 1;
        const bh = Math.min(1, h * liveBoost) * height * 0.92;
        const y = (height - bh) / 2;
        const x = i * (barW + gap);
        const isPlayed = typeof level === 'number' ? i < activeBars : i / bars < played;
        return (
          <Rect
            key={i}
            x={x}
            y={y}
            width={barW}
            height={bh}
            rx={barW / 2}
            fill={isPlayed ? color : p.subtle}
          />
        );
      })}
    </Svg>
  );
}
