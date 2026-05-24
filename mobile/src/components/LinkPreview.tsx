import { Linking, Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, FONTS } from '../theme/tokens';
import type { ItemKind } from '../types';
import { Icon } from './Icon';
import { Placeholder } from './Placeholder';
import { SourceBadge } from './SourceBadge';

interface Props {
  title: string;
  kind: ItemKind;
  url?: string;
  image?: string;
  siteName?: string;
  description?: string;
  brand?: string;
  price?: string;
  compact?: boolean;
}

export function LinkPreview({ title, kind, url, image, siteName, description, brand, price, compact = false }: Props) {
  const { p, theme } = useTheme();
  const host = siteName || hostFromUrl(url);
  const isProduct = kind === 'product' || Boolean(price);
  const imageHeight = isProduct ? (compact ? 230 : 380) : compact ? 170 : 260;

  const open = async () => {
    if (url) await Linking.openURL(url).catch(() => {});
  };

  return (
    <View
      style={{
        borderRadius: compact ? 18 : 22,
        backgroundColor: p.surface,
        borderWidth: 0.5,
        borderColor: p.border,
        overflow: 'hidden',
      }}
    >
      <View style={{ position: 'relative', backgroundColor: theme === 'dark' ? p.surface2 : p.bgWarm }}>
        <Placeholder
          imageUrl={image}
          caption={!image ? title.toLowerCase().slice(0, 42) : undefined}
          height={imageHeight}
          hue={isProduct ? 32 : 205}
          resizeMode="cover"
          imageScale={isProduct ? 1.18 : 1}
        />
        <View style={{ position: 'absolute', top: 12, left: 12 }}>
          <SourceBadge kind={kind} />
        </View>
        {price ? (
          <View
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              paddingVertical: 6,
              paddingHorizontal: 10,
              borderRadius: 8,
              backgroundColor: 'rgba(20,20,20,0.78)',
            }}
          >
            <Text style={{ fontFamily: FONTS.monoMedium, fontSize: 11.5, color: '#fff' }}>{price}</Text>
          </View>
        ) : null}
      </View>

      <View style={{ padding: compact ? 13 : 16 }}>
        {brand ? (
          <Text
            numberOfLines={1}
            style={{
              fontFamily: FONTS.mono,
              fontSize: 9.5,
              color: ACCENT,
              letterSpacing: 0.45,
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            {brand}
          </Text>
        ) : null}
        <Text
          numberOfLines={compact ? 2 : 3}
          style={{
            fontFamily: compact ? FONTS.sansMedium : FONTS.serif,
            fontSize: compact ? 14 : 24,
            color: p.text,
            lineHeight: compact ? 19 : 28,
            letterSpacing: compact ? -0.1 : -0.55,
          }}
        >
          {title}
        </Text>
        {description ? (
          <Text
            numberOfLines={compact ? 2 : 3}
            style={{
              fontFamily: FONTS.sans,
              fontSize: compact ? 11.5 : 13,
              color: p.textDim,
              lineHeight: compact ? 16 : 19,
              marginTop: 7,
            }}
          >
            {description}
          </Text>
        ) : null}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
          {host ? (
            <Text
              numberOfLines={1}
              style={{
                flex: 1,
                fontFamily: FONTS.mono,
                fontSize: 9.5,
                color: p.muted,
                letterSpacing: 0.3,
                textTransform: 'uppercase',
              }}
            >
              {host.replace(/^www\./, '')}
            </Text>
          ) : (
            <View style={{ flex: 1 }} />
          )}
          {url ? (
            <Pressable
              onPress={open}
              hitSlop={8}
              style={{
                paddingVertical: 7,
                paddingHorizontal: 10,
                borderRadius: 999,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.045)',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 12, color: p.text }}>open</Text>
              <Icon name="arrowUp" size={12} color={p.textDim} stroke={1.9} />
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

function hostFromUrl(url?: string): string {
  if (!url) return '';
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}
