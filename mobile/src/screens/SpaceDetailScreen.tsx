import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useItems } from '../storage/ItemsContext';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, FONTS } from '../theme/tokens';
import { Icon } from '../components/Icon';
import { ItemCard } from '../components/ItemCard';
import { AraPulse } from '../components/AraPulse';
import { SpaceCover } from '../components/SpaceCover';
import { useSpaceImages } from '../hooks/useSpaceImages';
import { useAiSpaces } from '../hooks/useAiSpaces';
import type { Item } from '../types';

interface Props {
  spaceKey: string;
  onBack: () => void;
  onItem: (item: Item) => void;
}

export function SpaceDetailScreen({ spaceKey, onBack, onItem }: Props) {
  const insets = useSafeAreaInsets();
  const { p, theme } = useTheme();
  const { items } = useItems();
  const spaces = useAiSpaces(items);
  const spaceImages = useSpaceImages(spaces, 8);
  const space = spaces.find((candidate) => candidate.key === spaceKey);
  const left: Item[] = [];
  const right: Item[] = [];
  (space?.items || []).forEach((item, index) => (index % 2 === 0 ? left : right).push(item));

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View
          style={{
            paddingHorizontal: 18,
            marginBottom: 10,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Pressable onPress={onBack} hitSlop={8}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 999,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                alignItems: 'center',
                justifyContent: 'center',
                transform: [{ scaleX: -1 }],
              }}
            >
              <Icon name="chevron" size={15} color={p.textDim} />
            </View>
          </Pressable>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            space
          </Text>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 999,
              backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="share" size={13} color={p.textDim} />
          </View>
        </View>

        {space ? (
          <>
            <View style={{ paddingHorizontal: 22, paddingTop: 8, paddingBottom: 16 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10 }}>
                {space.count} items · {space.age}
              </Text>
              <Text style={{ fontFamily: FONTS.serif, fontSize: 30, color: p.text, lineHeight: 32, letterSpacing: -0.8 }}>
                {space.name}.
              </Text>
              <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 15.5, color: p.textDim, lineHeight: 22, letterSpacing: -0.1, marginTop: 12 }}>
                &ldquo;{space.oneLine}&rdquo;
              </Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 10 }}>
                — ara · formed from overlap
              </Text>
            </View>

            <View
              style={{
                marginHorizontal: 22,
                marginBottom: 18,
                height: 150,
                borderRadius: 18,
                overflow: 'hidden',
                borderWidth: 0.5,
                borderColor: p.border,
              }}
            >
              <SpaceCover image={spaceImages[space.key]?.image} items={space.items} height={150} spaceKey={space.key} />
            </View>

            <View style={{ paddingHorizontal: 18, flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1, gap: 10 }}>
                {left.map((item) => (
                  <ItemCard key={item.id} item={item} onPress={() => onItem(item)} />
                ))}
              </View>
              <View style={{ flex: 1, gap: 10 }}>
                {right.map((item) => (
                  <ItemCard key={item.id} item={item} onPress={() => onItem(item)} />
                ))}
              </View>
            </View>
          </>
        ) : (
          <View style={{ paddingHorizontal: 34, paddingTop: 80, alignItems: 'center' }}>
            <AraPulse label="space not found" />
            <Text style={{ fontFamily: FONTS.serif, fontSize: 24, color: p.text, lineHeight: 29, letterSpacing: -0.4, textAlign: 'center', marginTop: 18 }}>
              ara could not find that space anymore.
            </Text>
            <Pressable
              onPress={onBack}
              style={{ marginTop: 24, paddingVertical: 11, paddingHorizontal: 18, borderRadius: 999, backgroundColor: ACCENT }}
            >
              <Text style={{ fontFamily: FONTS.sansSemibold, fontSize: 13, color: '#fff' }}>back</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
