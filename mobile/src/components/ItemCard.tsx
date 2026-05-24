import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Linking, Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, FONTS } from '../theme/tokens';
import type { Item } from '../types';
import { AraIcon } from './AraMark';
import { Icon } from './Icon';
import { Placeholder } from './Placeholder';
import { SourceBadge } from './SourceBadge';
import { Waveform } from './Waveform';

interface Props {
  item: Item;
  onPress?: () => void;
}

const CARD_PAD = 14;
const META_SIZE = 9;
const CARD_TITLE_SIZE = 13.5;
const CARD_TITLE_LINE = 18;
const CARD_BODY_SIZE = 12.25;
const CARD_BODY_LINE = 17;
const CARD_NOTE_SIZE = 13.5;
const CARD_NOTE_LINE = 19;

export function ItemCard({ item, onPress }: Props) {
  const isProduct = item.kind === 'product' || Boolean(item.price);
  const isVoice = item.kind === 'voice';
  const isNote = item.kind === 'note';
  const hasHeroImage = Boolean(item.image);

  if (isProduct) return <ProductCard item={item} onPress={onPress} />;
  if (isVoice) return <VoiceCard item={item} onPress={onPress} />;
  if (isNote) return <NoteCard item={item} onPress={onPress} />;
  if (hasHeroImage) return <MediaCard item={item} onPress={onPress} />;
  return <TextCard item={item} onPress={onPress} />;
}

function ProductCard({ item, onPress }: Props) {
  const { p, theme } = useTheme();
  const summary = displaySummary(item);
  const title = cleanProductTitle(item.smart?.title || item.title);
  const [cardWidth, setCardWidth] = useState(0);
  const imageAspect = useRemoteImageAspect(item.image);
  const mediaHeight = productMediaHeight(item, cardWidth, imageAspect);
  return (
    <Pressable
      onPress={onPress}
      onLayout={(event) => setCardWidth(event.nativeEvent.layout.width)}
      style={{
        backgroundColor: p.surface,
        borderRadius: 18,
        borderWidth: 0.5,
        borderColor: p.border,
        overflow: 'hidden',
      }}
    >
      <View style={{ backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#ECE7DA' }}>
        <Placeholder imageUrl={item.image} height={mediaHeight} hue={24} resizeMode="cover" imageScale={productImageScale(item)} />
        <View style={{ position: 'absolute', top: 14, left: 14 }}>
          <SourceBadge kind="product" />
        </View>
        {item.price ? (
          <View
            style={{
              position: 'absolute',
              top: 14,
              right: 14,
              paddingVertical: 8,
              paddingHorizontal: 10,
              borderRadius: 9,
              backgroundColor: 'rgba(24,24,24,0.82)',
            }}
          >
            <Text style={{ fontFamily: FONTS.sansSemibold, fontSize: 13, color: '#fff' }}>{item.price}</Text>
          </View>
        ) : null}
      </View>

      <View style={{ padding: CARD_PAD, paddingTop: 12 }}>
        {item.brand ? (
          <Text
            numberOfLines={1}
            style={{
              fontFamily: FONTS.mono,
              fontSize: META_SIZE,
              color: ACCENT,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              marginBottom: 8,
            }}
          >
            {item.brand}
          </Text>
        ) : null}
        <Text
          numberOfLines={2}
          style={{ fontFamily: FONTS.sansMedium, fontSize: CARD_TITLE_SIZE, color: p.text, lineHeight: CARD_TITLE_LINE, letterSpacing: -0.12 }}
        >
          {title}
        </Text>
        {summary ? (
          <Text
            numberOfLines={3}
            style={{ fontFamily: FONTS.sans, fontSize: CARD_BODY_SIZE, color: p.textDim, lineHeight: CARD_BODY_LINE, marginTop: 7 }}
          >
            {summary}
          </Text>
        ) : null}
        <CardFooter item={item} />
        {!item.smart ? <WritingState seed={item.id} /> : null}
      </View>
    </Pressable>
  );
}

function VoiceCard({ item, onPress }: Props) {
  const { p } = useTheme();
  const text = displaySummary(item);
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: p.surface,
        borderRadius: 18,
        borderWidth: 0.5,
        borderColor: p.border,
        overflow: 'hidden',
        padding: CARD_PAD,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 }}>
        <SourceBadge kind="voice" />
        {item.durationSec ? (
          <Text style={{ fontFamily: FONTS.mono, fontSize: META_SIZE, color: p.muted }}>{formatDur(item.durationSec)}</Text>
        ) : null}
      </View>
      <Waveform width={190} height={32} played={0} />
      {text ? (
        <Text
          numberOfLines={3}
          style={{
            fontFamily: FONTS.serifItalic,
            fontSize: 13.5,
            color: p.textDim,
            lineHeight: 20,
            marginTop: 12,
            letterSpacing: -0.08,
          }}
        >
          &ldquo;{text}&rdquo;
        </Text>
      ) : null}
      {!item.smart ? <WritingState seed={item.id} /> : null}
    </Pressable>
  );
}

function NoteCard({ item, onPress }: Props) {
  const { p } = useTheme();
  const text = item.smart?.summary || item.rawText || item.title;
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: '#6D819620',
        borderRadius: 18,
        borderWidth: 0.5,
        borderColor: '#6D819640',
        overflow: 'hidden',
        padding: CARD_PAD,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 }}>
        <SourceBadge kind="note" />
        <Text style={{ fontFamily: FONTS.mono, fontSize: META_SIZE, color: p.muted }}>{relativeTime(item.createdAt)}</Text>
      </View>
      <Text numberOfLines={5} style={{ fontFamily: FONTS.sans, fontSize: CARD_NOTE_SIZE, color: p.text, lineHeight: CARD_NOTE_LINE, letterSpacing: -0.08 }}>
        {text}
      </Text>
      {!item.smart ? <WritingState seed={item.id} /> : null}
    </Pressable>
  );
}

function MediaCard({ item, onPress }: Props) {
  const { p } = useTheme();
  const summary = displaySummary(item);
  const mediaHeight = item.kind === 'image' ? 245 : 190;
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: p.surface,
        borderRadius: 18,
        borderWidth: 0.5,
        borderColor: p.border,
        overflow: 'hidden',
      }}
    >
      <Placeholder
        caption={item.siteName || hostFromUrl(item.sourceUrl)}
        imageUrl={item.image}
        height={mediaHeight}
        hue={item.kind === 'youtube' ? 8 : 190}
        resizeMode="cover"
      />
      <View style={{ position: 'absolute', top: 14, left: 14 }}>
        <SourceBadge kind={item.kind} />
      </View>
      <View style={{ padding: CARD_PAD, paddingTop: 12 }}>
        <Text numberOfLines={2} style={{ fontFamily: FONTS.sansMedium, fontSize: CARD_TITLE_SIZE, color: p.text, lineHeight: CARD_TITLE_LINE, letterSpacing: -0.12 }}>
          {item.smart?.title || item.title}
        </Text>
        {summary ? (
          <Text numberOfLines={2} style={{ fontFamily: FONTS.sans, fontSize: CARD_BODY_SIZE, color: p.textDim, lineHeight: CARD_BODY_LINE, marginTop: 7 }}>
            {summary}
          </Text>
        ) : null}
        <CardFooter item={item} />
        {!item.smart ? <WritingState seed={item.id} /> : null}
      </View>
    </Pressable>
  );
}

function TextCard({ item, onPress }: Props) {
  const { p } = useTheme();
  const summary = displaySummary(item);
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: p.surface,
        borderRadius: 18,
        borderWidth: 0.5,
        borderColor: p.border,
        overflow: 'hidden',
        padding: CARD_PAD,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 }}>
        <SourceBadge kind={item.kind} />
        <Text numberOfLines={1} style={{ maxWidth: 86, fontFamily: FONTS.mono, fontSize: META_SIZE, color: p.muted }}>
          {item.siteName || hostFromUrl(item.sourceUrl)}
        </Text>
      </View>
      <Text
        numberOfLines={3}
        style={{ fontFamily: FONTS.serif, fontSize: 15.5, color: p.text, lineHeight: 20, letterSpacing: -0.18, marginBottom: 7 }}
      >
        {item.smart?.title || item.title}
      </Text>
      {summary ? (
        <Text numberOfLines={3} style={{ fontFamily: FONTS.sans, fontSize: CARD_BODY_SIZE, color: p.textDim, lineHeight: CARD_BODY_LINE }}>
          {summary}
        </Text>
      ) : null}
      <CardFooter item={item} />
      {!item.smart ? <WritingState seed={item.id} /> : null}
    </Pressable>
  );
}

function CardFooter({ item }: { item: Item }) {
  const { p, theme } = useTheme();
  const host = item.siteName || hostFromUrl(item.sourceUrl);
  if (!host && !item.sourceUrl) return null;
  return (
    <View style={{ marginTop: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <Text
        numberOfLines={1}
        style={{
          flex: 1,
          fontFamily: FONTS.mono,
          fontSize: META_SIZE,
          color: p.muted,
          letterSpacing: 0.8,
          textTransform: 'uppercase',
        }}
      >
        {host}
      </Text>
      {item.sourceUrl ? (
        <Pressable
          onPress={(event) => {
            event.stopPropagation?.();
            void Linking.openURL(item.sourceUrl || '');
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 7,
            paddingHorizontal: 12,
            borderRadius: 999,
            backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
          }}
        >
          <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 11.5, color: p.text }}>open</Text>
          <Icon name="arrowUp" size={13} color={p.textDim} stroke={1.8} />
        </Pressable>
      ) : null}
    </View>
  );
}

function WritingState({ seed }: { seed: string }) {
  const { p } = useTheme();
  const wave = useRef(new Animated.Value(0)).current;
  const phrase = useMemo(() => WRITING_PHRASES[hashSeed(seed) % WRITING_PHRASES.length], [seed]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wave, { toValue: 1, duration: 760, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(wave, { toValue: 0, duration: 760, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [wave]);

  return (
    <View
      style={{
        marginTop: 10,
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        opacity: 0.76,
      }}
    >
      <Animated.View
        style={{
          transform: [
            { translateY: wave.interpolate({ inputRange: [0, 1], outputRange: [1, -1.5] }) },
            { scale: wave.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] }) },
          ],
        }}
      >
        <AraIcon size={16} sw={9} color1={ACCENT} color2={p.textDim} />
      </Animated.View>
      <Text
        style={{
          fontFamily: FONTS.mono,
          fontSize: 9,
          color: p.textDim,
          letterSpacing: 0.25,
          textTransform: 'uppercase',
        }}
      >
        {phrase}
      </Text>
    </View>
  );
}

const WRITING_PHRASES = ['contemplating', 'marinading', 'sauteing', 'analyzing', 'sifting'];

function hashSeed(seed: string): number {
  return seed.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function useRemoteImageAspect(imageUrl?: string): number | null {
  const [aspect, setAspect] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setAspect(null);
    if (!imageUrl) return;
    Image.getSize(
      imageUrl,
      (width, height) => {
        if (!cancelled && width > 0 && height > 0) setAspect(width / height);
      },
      () => {
        if (!cancelled) setAspect(null);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return aspect;
}

function productMediaHeight(item: Item, cardWidth: number, aspect: number | null): number {
  const text = productText(item);
  const width = cardWidth || 210;
  if (!item.image) return 260;

  if (aspect && aspect > 1.15) return clamp(width / aspect, 170, 260);
  if (aspect && aspect > 0.88) return clamp(width / aspect, 240, 330);

  if (/\b(maxi|midi|mini|dress|gown|skirt)\b/i.test(text)) return clamp(aspect ? width / aspect : width * 1.62, width < 260 ? 320 : 380, width < 260 ? 430 : 520);
  if (/\b(jacket|coat|blazer|sweater|cardigan|top|blouse|shirt)\b/i.test(text)) return clamp(aspect ? width / aspect : width * 1.36, width < 260 ? 280 : 330, width < 260 ? 390 : 450);
  return clamp(aspect ? width / aspect : width * 1.25, 250, width < 260 ? 370 : 430);
}

function productImageScale(item: Item): number {
  const text = productText(item);
  if (/\b(maxi|midi|mini|dress|gown|skirt)\b/i.test(text)) return 1.08;
  if (/\b(jacket|coat|blazer|sweater|cardigan|top|blouse|shirt)\b/i.test(text)) return 1.12;
  return 1.06;
}

function productText(item: Item): string {
  return [item.title, item.smart?.title, item.rawText, item.brand, ...(item.tags || [])].filter(Boolean).join(' ');
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function displaySummary(item: Item): string {
  const text = item.smart?.summary || item.rawText || item.userThought || '';
  return text.trim();
}

function cleanProductTitle(title: string): string {
  return title.replace(/^saved product:\s*/i, '').trim();
}

function hostFromUrl(url?: string): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url.replace(/^https?:\/\//, '').split('/')[0]?.replace(/^www\./, '') || '';
  }
}

function formatDur(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const delta = (now - then) / 1000;
  if (delta < 60) return 'just now';
  if (delta < 3600) return `${Math.floor(delta / 60)}m ago`;
  if (delta < 86400) return `${Math.floor(delta / 3600)}h ago`;
  return `${Math.floor(delta / 86400)}d ago`;
}
