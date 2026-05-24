import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ACCENT, WARM, FONTS } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

// The brand mark — two stacked arcs ("humps"). Outer = primary, inner = secondary.
export function AraIcon({
  size = 32,
  color1 = ACCENT,
  color2 = WARM,
  sw = 10,
}: { size?: number; color1?: string; color2?: string; sw?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path
        d="M20 60 C35 30, 65 30, 80 60"
        stroke={color1}
        strokeWidth={sw}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M35 75 C45 60, 55 60, 65 75"
        stroke={color2}
        strokeWidth={sw}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

// Squircle tile with the AraIcon centered — the "installed app" look.
export function AraAppIcon({
  size = 60,
  variant = 'slate',
}: { size?: number; variant?: 'slate' | 'cream' }) {
  const tileBg = variant === 'cream' ? WARM : ACCENT;
  const c1 = variant === 'cream' ? ACCENT : WARM;
  const c2 = variant === 'cream' ? ACCENT + '99' : '#FFFFFF';
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.225,
        backgroundColor: tileBg,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        shadowColor: variant === 'cream' ? '#000' : ACCENT,
        shadowOpacity: variant === 'cream' ? 0.1 : 0.33,
        shadowOffset: { width: 0, height: size * 0.06 },
        shadowRadius: size * 0.22,
      }}
    >
      <AraIcon size={size * 0.7} color1={c1} color2={c2} />
    </View>
  );
}

// Lowercase "ara" wordmark in Newsreader serif.
export function AraWordmark({ size = 22 }: { size?: number }) {
  const { p } = useTheme();
  return (
    <Text
      style={{
        fontFamily: FONTS.serif,
        fontSize: size,
        letterSpacing: -0.04 * size,
        lineHeight: size * 1.05,
        color: p.text,
      }}
    >
      ara
    </Text>
  );
}
