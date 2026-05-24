import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, FONTS } from '../theme/tokens';

interface Props {
  children: string;
  selected?: boolean;
  size?: 'sm' | 'md';
  leadingDot?: boolean;
  add?: boolean;
  onPress?: () => void;
}

export function Chip({ children, selected = false, size = 'md', leadingDot, add, onPress }: Props) {
  const { p, theme } = useTheme();
  const padY = size === 'sm' ? 5 : 7;
  const padX = size === 'sm' ? 10 : 12;
  const fs = size === 'sm' ? 11.5 : 13;

  const bg = selected
    ? ACCENT
    : theme === 'dark'
      ? 'rgba(255,255,255,0.04)'
      : 'rgba(0,0,0,0.03)';
  const color = selected ? '#fff' : p.textDim;
  const borderColor = selected ? 'transparent' : p.border;

  const content = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: padY,
        paddingHorizontal: padX,
        borderRadius: 999,
        borderWidth: 0.5,
        borderColor,
        backgroundColor: bg,
        alignSelf: 'flex-start',
      }}
    >
      {add && (
        <Text style={{ fontSize: 13, color, fontWeight: '500', opacity: 0.9 }}>+</Text>
      )}
      {leadingDot && (
        <View
          style={{
            width: 5,
            height: 5,
            borderRadius: 999,
            backgroundColor: selected ? '#fff' : p.muted,
          }}
        />
      )}
      <Text
        style={{
          fontFamily: FONTS.sans,
          fontSize: fs,
          color,
          letterSpacing: -0.1,
          lineHeight: fs + 2,
        }}
      >
        {children}
      </Text>
    </View>
  );

  if (!onPress) return content;
  return <Pressable onPress={onPress}>{content}</Pressable>;
}
