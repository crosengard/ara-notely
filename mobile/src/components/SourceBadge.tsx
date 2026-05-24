import { View, Text } from 'react-native';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/tokens';
import type { ItemKind } from '../types';

const LABELS: Record<ItemKind, string> = {
  youtube: 'youtube',
  article: 'article',
  image: 'image',
  voice: 'voice',
  note: 'note',
  product: 'product',
  tweet: 'post',
  link: 'link',
  podcast: 'podcast',
  pdf: 'pdf',
};

function KindGlyph({ kind, color }: { kind: ItemKind; color: string }) {
  switch (kind) {
    case 'youtube':
      return (
        <Svg width={9} height={9} viewBox="0 0 10 10">
          <Path d="M2.2 1.2L8.2 5L2.2 8.8Z" fill={color} />
        </Svg>
      );
    case 'article':
      return (
        <Svg width={9} height={9} viewBox="0 0 10 10">
          <Path d="M1.5 2.2H8.5M1.5 5H8.5M1.5 7.8H6" stroke={color} strokeWidth={1.2} strokeLinecap="round" fill="none" />
        </Svg>
      );
    case 'image':
      return (
        <Svg width={9} height={9} viewBox="0 0 10 10">
          <Rect x="1.2" y="1.5" width="7.6" height="7" rx="0.5" stroke={color} strokeWidth={1} fill="none" />
          <Circle cx="3.5" cy="4" r="0.7" fill={color} />
          <Path d="M1.5 7L4 5L8.5 8" stroke={color} strokeWidth={1} fill="none" />
        </Svg>
      );
    case 'voice':
      return (
        <Svg width={9} height={9} viewBox="0 0 10 10">
          <Rect x="3.6" y="1.2" width="2.8" height="4.6" rx="1.4" fill={color} />
          <Path d="M2 5C2 6.5 3.4 7.6 5 7.6S8 6.5 8 5M5 7.6V9" stroke={color} strokeWidth={1.2} strokeLinecap="round" fill="none" />
        </Svg>
      );
    case 'note':
      return (
        <Svg width={9} height={9} viewBox="0 0 10 10">
          <Path d="M1.5 8.5L2.2 6.4L6.6 2L8 3.4L3.6 7.8L1.5 8.5Z" stroke={color} strokeWidth={1.2} strokeLinejoin="round" fill="none" />
        </Svg>
      );
    case 'product':
      return (
        <Svg width={9} height={9} viewBox="0 0 10 10">
          <Path d="M2 3.2H8L7.5 8.6H2.5L2 3.2Z" stroke={color} strokeWidth={1.1} strokeLinejoin="round" fill="none" />
          <Path d="M3.6 3.2V2.4A1.4 1.4 0 016.4 2.4V3.2" stroke={color} strokeWidth={1.1} strokeLinecap="round" fill="none" />
        </Svg>
      );
    case 'tweet':
      return (
        <Svg width={9} height={9} viewBox="0 0 10 10">
          <Path d="M1.5 4C1.5 2.4 2.4 1.5 4 1.5H6C7.6 1.5 8.5 2.4 8.5 4V4.8C8.5 6.4 7.6 7.4 6 7.4H4.4L2.4 8.8V7.2C1.8 6.8 1.5 6.2 1.5 5V4Z" stroke={color} strokeWidth={1.1} strokeLinejoin="round" fill="none" />
        </Svg>
      );
    case 'link':
      return (
        <Svg width={9} height={9} viewBox="0 0 10 10">
          <Path d="M3 7L7 3M7 3H4M7 3V6" stroke={color} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      );
    case 'podcast':
      return (
        <Svg width={9} height={9} viewBox="0 0 10 10">
          <Circle cx="5" cy="5" r="3.8" stroke={color} strokeWidth={1.1} fill="none" />
          <Circle cx="5" cy="5" r="1.4" fill={color} />
        </Svg>
      );
    case 'pdf':
      return (
        <Svg width={9} height={9} viewBox="0 0 10 10">
          <Rect x="2.2" y="1.2" width="5.6" height="7.6" rx="0.4" stroke={color} strokeWidth={1.1} fill="none" />
          <Path d="M3.6 3.6H6.4M3.6 5.2H6.4M3.6 6.8H5.4" stroke={color} strokeWidth={1.1} strokeLinecap="round" fill="none" />
        </Svg>
      );
  }
}

export function SourceBadge({
  kind = 'link',
  dim = false,
}: { kind?: ItemKind; dim?: boolean }) {
  const { p, theme } = useTheme();
  const label = LABELS[kind] || kind;
  const fg = dim ? p.muted : p.textDim;
  const bg = theme === 'dark' ? 'rgba(12,11,16,0.55)' : 'rgba(255,255,255,0.7)';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingVertical: 3,
        paddingHorizontal: 9,
        paddingLeft: 7,
        borderRadius: 999,
        backgroundColor: bg,
        borderWidth: 0.5,
        borderColor: p.border,
        alignSelf: 'flex-start',
      }}
    >
      <View style={{ width: 10, height: 10, alignItems: 'center', justifyContent: 'center', opacity: 0.85 }}>
        <KindGlyph kind={kind} color={fg} />
      </View>
      <Text
        style={{
          fontFamily: FONTS.mono,
          fontSize: 9.5,
          color: fg,
          letterSpacing: 0.4,
          textTransform: 'uppercase',
          lineHeight: 11,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
