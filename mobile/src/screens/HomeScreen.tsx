import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, type ScrollView as ScrollViewRef, type TextInput as TextInputRef } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, FONTS } from '../theme/tokens';
import { useItems } from '../storage/ItemsContext';
import { AraIcon, AraWordmark } from '../components/AraMark';
import { Icon } from '../components/Icon';
import { ItemCard } from '../components/ItemCard';
import { Placeholder } from '../components/Placeholder';
import { AraPulse } from '../components/AraPulse';
import { SourceBadge } from '../components/SourceBadge';
import { SpaceCover } from '../components/SpaceCover';
import { askYourMind } from '../api/client';
import type { Item } from '../types';
import type { SpaceSummary } from '../utils/spaces';
import { useSpaceImages } from '../hooks/useSpaceImages';
import { useAiSpaces } from '../hooks/useAiSpaces';

interface Props {
  onItem: (item: Item) => void;
  onSpace: (spaceKey: string) => void;
  onOpenSpaces: () => void;
  onAdd: () => void;
  onSettings: () => void;
}

// Revised home: search at top, weekly framing, emergent spaces row, then stream.
// Voice capture moved out of Home; the single "+" entry handles new notes.

type SearchState = 'idle' | 'searching' | 'results' | 'error';

interface TagSummary {
  tag: string;
  count: number;
  itemIds: string[];
}

const SUGGESTIONS: Array<{ label: string; queries: string[] }> = [
  { label: 'this week', queries: ['all the medical tests i wanted to get this week', 'restaurants i saved for date night', "gift ideas for cara's birthday"] },
  { label: 'getting ready', queries: ['outfit options for the bachelorette', 'sandals i was considering for greece', 'haircuts i pinned for fall'] },
  { label: 'when you have time', queries: ['novels for book club', 'long reads i saved this month', "videos i haven't watched"] },
];

export function HomeScreen({ onItem, onSpace, onOpenSpaces, onAdd, onSettings }: Props) {
  const insets = useSafeAreaInsets();
  const { p, theme } = useTheme();
  const { items } = useItems();
  const scrollRef = useRef<ScrollViewRef | null>(null);
  const inputRef = useRef<TextInputRef | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchState, setSearchState] = useState<SearchState>('idle');
  const [arasRead, setArasRead] = useState('');
  const [matches, setMatches] = useState<{ id: string; reason: string }[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const topTags = useMemo(() => buildTopTags(items), [items]);
  const visibleItems = useMemo(
    () => (selectedTag ? items.filter((item) => itemHasTag(item, selectedTag)) : items),
    [items, selectedTag],
  );
  const addedToday = visibleItems.filter(isToday).length;
  const spaces = useAiSpaces(items);
  const recentSpaces = useMemo(() => rankSpacesByLatestContribution(spaces), [spaces]);
  const spaceImages = useSpaceImages(recentSpaces, 5);
  const matchedItems: Array<Item & { reason: string }> = matches
    .map((match) => {
      const item = items.find((it) => it.id === match.id);
      return item ? { ...item, reason: match.reason } : null;
    })
    .filter((item): item is Item & { reason: string } => item !== null);

  const openSearch = (initial = '') => {
    setSearchOpen(true);
    if (initial) setQuery(initial);
    requestAnimationFrame(() => inputRef.current?.focus());
    if (initial) runSearch(initial);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery('');
    setSearchState('idle');
    setArasRead('');
    setMatches([]);
    setErrorMsg('');
  };

  const goHome = () => {
    closeSearch();
    setSelectedTag(null);
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: 0, animated: true }));
  };

  const runSearch = async (q = query) => {
    const cleaned = q.trim();
    if (!cleaned) return;
    setQuery(cleaned);
    setSearchState('searching');
    try {
      const result = await askYourMind(cleaned, items);
      setArasRead(result.aras_read);
      setMatches(result.matches);
      setSearchState('results');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'search failed');
      setSearchState('error');
    }
  };

  // Split into two masonry columns by estimated card height so visual saves,
  // voice notes, and text notes keep the dynamic wall-of-paper rhythm.
  const left: Item[] = [];
  const right: Item[] = [];
  let leftWeight = 0;
  let rightWeight = 0;
  visibleItems.forEach((it) => {
    const weight = estimatedCardWeight(it);
    if (leftWeight <= rightWeight) {
      left.push(it);
      leftWeight += weight;
    } else {
      right.push(it);
      rightWeight += weight;
    }
  });

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* wordmark row */}
        <View
          style={{
            paddingHorizontal: 18,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18,
          }}
        >
          <Pressable
            onPress={goHome}
            hitSlop={10}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
          >
            <AraIcon size={26} />
            <AraWordmark size={22} />
            <Text
              style={{
                fontFamily: FONTS.mono,
                fontSize: 10,
                color: p.muted,
                letterSpacing: 0.4,
                textTransform: 'uppercase',
                marginLeft: 6,
              }}
            >
              {items.length}
            </Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Pressable onPress={onSettings} hitSlop={8}>
              <Pill icon="settings" />
            </Pressable>
          </View>
        </View>

        {/* Search — expands in place on Home. */}
        <Pressable onPress={() => openSearch()} style={{ paddingHorizontal: 18, marginBottom: searchOpen ? 14 : 18 }}>
          <View
            style={{
              backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#fff',
              borderWidth: 0.5,
              borderColor: searchOpen ? ACCENT : p.border,
              borderRadius: 14,
              paddingVertical: 12,
              paddingHorizontal: 14,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              shadowColor: '#000',
              shadowOpacity: 0.03,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            <Icon name="search" size={15} color={p.textDim} stroke={1.9} />
            {searchOpen ? (
              <TextInput
                ref={inputRef}
                value={query}
                onChangeText={setQuery}
                placeholder="search your mind..."
                placeholderTextColor={p.placeholder}
                returnKeyType="search"
                enablesReturnKeyAutomatically
                onSubmitEditing={() => runSearch()}
                style={{
                  flex: 1,
                  fontFamily: FONTS.sans,
                  fontSize: 13.5,
                  color: p.text,
                  letterSpacing: -0.05,
                  padding: 0,
                }}
              />
            ) : (
              <Text
                numberOfLines={1}
                style={{
                  flex: 1,
                  fontFamily: FONTS.sans,
                  fontSize: 13.5,
                  color: p.placeholder,
                  fontStyle: 'italic',
                  letterSpacing: -0.05,
                }}
              >
                “find novels for book club”
              </Text>
            )}
            {searchOpen ? (
              <Pressable
                onPress={(event) => {
                  event.stopPropagation();
                  query.trim() ? runSearch() : closeSearch();
                }}
                hitSlop={8}
              >
                <Icon name={query.trim() ? 'arrow' : 'close'} size={15} color={p.textDim} stroke={1.9} />
              </Pressable>
            ) : null}
          </View>
        </Pressable>

        {searchOpen ? (
          <HomeSearchResults
            state={searchState}
            itemsCount={items.length}
            arasRead={arasRead}
            matchedItems={matchedItems}
            errorMsg={errorMsg}
            onSuggestion={runSearch}
            onItem={onItem}
          />
        ) : (
          <>

        <View style={{ paddingHorizontal: 22, marginBottom: 16 }}>
          <Text style={{ fontFamily: FONTS.serif, fontSize: 26, color: p.text, lineHeight: 27, letterSpacing: -0.7 }}>
            your mind,{'\n'}this week.
          </Text>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 9.5,
              color: p.muted,
              letterSpacing: 0.4,
              textTransform: 'uppercase',
              marginTop: 10,
            }}
          >
            {selectedTag ? `${visibleItems.length} tagged · ${addedToday} today` : `${items.length} things · ${addedToday} today`}
          </Text>
        </View>

        {topTags.length ? (
          <TagFilterRail
            tags={topTags}
            selectedTag={selectedTag}
            selectedCount={visibleItems.length}
            onSelect={(tag) => setSelectedTag((current) => (current === tag ? null : tag))}
            onClear={() => setSelectedTag(null)}
          />
        ) : null}

        {recentSpaces.length ? (
          <SpacesRow
            spaces={recentSpaces.slice(0, 5)}
            spaceImages={spaceImages}
            onSpace={(space) => onSpace(space.key)}
            onOpenSpaces={onOpenSpaces}
          />
        ) : null}

        {/* masonry feed OR empty state */}
        {items.length === 0 ? (
          <EmptyState onAdd={onAdd} />
        ) : visibleItems.length === 0 ? (
          <FilteredEmptyState tag={selectedTag} onClear={() => setSelectedTag(null)} />
        ) : (
          <View
            style={{
              paddingHorizontal: 18,
              flexDirection: 'row',
              gap: 10,
            }}
          >
            <View style={{ flex: 1, gap: 10 }}>
              {left.map((it) => (
                <ItemCard key={it.id} item={it} onPress={() => onItem(it)} />
              ))}
            </View>
            <View style={{ flex: 1, gap: 10 }}>
              {right.map((it) => (
                <ItemCard key={it.id} item={it} onPress={() => onItem(it)} />
              ))}
            </View>
          </View>
        )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function HomeSearchResults({
  state,
  itemsCount,
  arasRead,
  matchedItems,
  errorMsg,
  onSuggestion,
  onItem,
}: {
  state: SearchState;
  itemsCount: number;
  arasRead: string;
  matchedItems: Array<Item & { reason: string }>;
  errorMsg: string;
  onSuggestion: (query: string) => void;
  onItem: (item: Item) => void;
}) {
  const { p, theme } = useTheme();
  if (state === 'searching') {
    return (
      <View style={{ paddingHorizontal: 22, paddingTop: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <AraPulse label="ara is searching your mind" />
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted }}>scanning {itemsCount} saves</Text>
        </View>
      </View>
    );
  }
  if (state === 'results' || state === 'error') {
    return (
      <View style={{ paddingHorizontal: 18, paddingTop: 8, gap: 10 }}>
        {state === 'error' ? (
          <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: p.textDim, lineHeight: 19 }}>
            ara could not search right now. {errorMsg}
          </Text>
        ) : arasRead ? (
          <View style={{ padding: 16, backgroundColor: ACCENT + '20', borderWidth: 0.5, borderColor: ACCENT + '30', borderRadius: 14 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 }}>
              ara's read
            </Text>
            <Text style={{ fontFamily: FONTS.serif, fontSize: 15, color: p.text, lineHeight: 22, letterSpacing: -0.1 }}>{arasRead}</Text>
          </View>
        ) : null}
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 4 }}>
          {matchedItems.length} saves · sorted by relevance
        </Text>
        {matchedItems.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => onItem(item)}
            style={{
              flexDirection: 'row',
              gap: 11,
              padding: 10,
              borderRadius: 12,
              backgroundColor: p.surface,
              borderWidth: 0.5,
              borderColor: p.border,
            }}
          >
            <View style={{ width: 54, height: 54, borderRadius: 8, overflow: 'hidden' }}>
              <Placeholder caption="" imageUrl={item.image} height={54} hue={(item.id.length * 37) % 360} />
            </View>
            <View style={{ flex: 1, gap: 4, justifyContent: 'center' }}>
              <Text numberOfLines={1} style={{ fontFamily: FONTS.sansMedium, fontSize: 12.5, color: p.text, letterSpacing: -0.1 }}>
                {item.title}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <SourceBadge kind={item.kind} dim />
                <Text numberOfLines={1} style={{ fontFamily: FONTS.mono, fontSize: 9, color: p.muted, flex: 1 }}>
                  {item.reason}
                </Text>
              </View>
            </View>
          </Pressable>
        ))}
      </View>
    );
  }
  return (
    <View style={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 24, gap: 18 }}>
      {SUGGESTIONS.map((group) => (
        <View key={group.label}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 9 }}>
            {group.label}
          </Text>
          <View style={{ gap: 5 }}>
            {group.queries.map((query) => (
              <Pressable
                key={query}
                onPress={() => onSuggestion(query)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  padding: 12,
                  borderRadius: 11,
                  backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)',
                  borderWidth: 0.5,
                  borderColor: p.border,
                }}
              >
                <Text style={{ color: ACCENT, fontSize: 13, lineHeight: 18 }}>↗</Text>
                <Text style={{ flex: 1, fontFamily: FONTS.serifItalic, fontSize: 14.5, color: p.text, lineHeight: 20, letterSpacing: -0.1 }}>
                  {query}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

function isToday(item: Item): boolean {
  return Date.now() - new Date(item.createdAt).getTime() < 24 * 3600 * 1000;
}

function estimatedCardWeight(item: Item): number {
  if (item.kind === 'product' || item.price) return item.image ? 3.35 : 2.1;
  if (item.kind === 'image') return item.image ? 2.75 : 1.8;
  if (item.kind === 'youtube') return item.image ? 2.35 : 1.8;
  if (item.kind === 'voice') return 1.45;
  if (item.kind === 'note') return 1.75;
  if (item.image) return 2.3;
  return 1.9;
}

function rankSpacesByLatestContribution(spaces: SpaceSummary[]): SpaceSummary[] {
  return [...spaces].sort((a, b) => latestContributionTime(b) - latestContributionTime(a));
}

function latestContributionTime(space: SpaceSummary): number {
  return Math.max(
    0,
    ...space.items.map((item) => Math.max(new Date(item.createdAt).getTime(), new Date(item.updatedAt).getTime())),
  );
}

const LOW_VALUE_TAGS = new Set([
  'article',
  'image',
  'link',
  'links',
  'note',
  'notes',
  'pdf',
  'podcast',
  'product',
  'products',
  'tweet',
  'voice',
  'voices',
  'youtube',
]);

function buildTopTags(items: Item[]): TagSummary[] {
  const counts = new Map<string, { label: string; itemIds: Set<string>; lowValue: boolean }>();
  items.forEach((item) => {
    const tagsForItem = new Map<string, string>();
    getItemTags(item).forEach((tag) => {
      const key = normalizeTag(tag);
      if (!key) return;
      if (!tagsForItem.has(key)) tagsForItem.set(key, tag);
    });
    tagsForItem.forEach((tag, key) => {
      const existing = counts.get(key);
      if (existing) {
        existing.itemIds.add(item.id);
        return;
      }
      counts.set(key, { label: tag.trim(), itemIds: new Set([item.id]), lowValue: LOW_VALUE_TAGS.has(key) });
    });
  });

  const sorted = [...counts.values()].sort((a, b) => {
    if (a.lowValue !== b.lowValue) return a.lowValue ? 1 : -1;
    if (b.itemIds.size !== a.itemIds.size) return b.itemIds.size - a.itemIds.size;
    return a.label.localeCompare(b.label);
  });

  return sorted.slice(0, 7).map(({ label, itemIds }) => ({ tag: label, count: itemIds.size, itemIds: [...itemIds] }));
}

function itemHasTag(item: Item, tag: string): boolean {
  const target = normalizeTag(tag);
  return getItemTags(item).some((candidate) => normalizeTag(candidate) === target);
}

function getItemTags(item: Item): string[] {
  return [...(item.tags || []), ...(item.smart?.tags || [])]
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function normalizeTag(tag: string): string {
  return tag.trim().replace(/^#/, '').toLowerCase();
}

function TagFilterRail({
  tags,
  selectedTag,
  selectedCount,
  onSelect,
  onClear,
}: {
  tags: TagSummary[];
  selectedTag: string | null;
  selectedCount: number;
  onSelect: (tag: string) => void;
  onClear: () => void;
}) {
  const { p, theme } = useTheme();
  return (
    <View style={{ marginBottom: 16 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 22, gap: 7 }}
      >
        <Pressable
          onPress={onClear}
          style={{
            paddingVertical: 6,
            paddingHorizontal: 12,
            borderRadius: 999,
            borderWidth: 0.5,
            borderColor: selectedTag ? p.border : 'transparent',
            backgroundColor: selectedTag
              ? theme === 'dark'
                ? 'rgba(255,255,255,0.04)'
                : 'rgba(0,0,0,0.035)'
              : ACCENT,
          }}
        >
          <Text
            style={{
              fontFamily: FONTS.monoMedium,
              fontSize: 9.5,
              color: selectedTag ? p.textDim : '#fff',
              letterSpacing: 0.35,
              textTransform: 'uppercase',
            }}
          >
            all
          </Text>
        </Pressable>
        {tags.map((tag) => {
          const selected = selectedTag === tag.tag;
          return (
            <Pressable
              key={tag.tag}
              onPress={() => onSelect(tag.tag)}
              style={{
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 999,
                borderWidth: 0.5,
                borderColor: selected ? ACCENT : p.border,
                backgroundColor: selected
                  ? ACCENT + '22'
                  : theme === 'dark'
                    ? 'rgba(255,255,255,0.04)'
                    : 'rgba(0,0,0,0.035)',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  maxWidth: 124,
                  fontFamily: FONTS.sansMedium,
                  fontSize: 12,
                  color: selected ? ACCENT : p.text,
                  letterSpacing: -0.05,
                }}
              >
                {tag.tag}
              </Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: selected ? ACCENT : p.muted }}>
                {selected ? selectedCount : tag.count}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function SpacesRow({
  spaces,
  spaceImages,
  onSpace,
  onOpenSpaces,
}: {
  spaces: SpaceSummary[];
  spaceImages: Record<string, { image: string }>;
  onSpace: (space: SpaceSummary) => void;
  onOpenSpaces: () => void;
}) {
  const { p, theme } = useTheme();
  return (
    <View style={{ marginBottom: 22 }}>
      <View style={{ paddingHorizontal: 22, marginBottom: 10 }}>
        <Pressable
          onPress={onOpenSpaces}
          style={{
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            paddingVertical: 6,
            paddingHorizontal: 12,
            borderRadius: 999,
            backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
            borderWidth: 0.5,
            borderColor: p.border,
          }}
        >
          <Text style={{ fontFamily: FONTS.monoMedium, fontSize: 10, color: p.text, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            your spaces
          </Text>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.4 }}>{spaces.length}</Text>
          <Icon name="chevron" size={11} color={p.textDim} />
        </Pressable>
      </View>
      <Text
        style={{
          paddingHorizontal: 22,
          marginBottom: 12,
          fontFamily: FONTS.sans,
          fontSize: 11,
          color: p.muted,
          fontStyle: 'italic',
          lineHeight: 16,
          letterSpacing: -0.05,
        }}
      >
        latest groups you added to. tap to see all spaces.
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 22, gap: 10 }}>
        {spaces.map((space) => (
          <Pressable
            key={space.key}
            onPress={() => onSpace(space)}
            style={{
              width: 156,
              flexShrink: 0,
              borderRadius: 16,
              overflow: 'hidden',
              backgroundColor: p.surface,
              borderWidth: 0.5,
              borderColor: p.border,
            }}
          >
            <View>
              <SpaceCover image={spaceImages[space.key]?.image} items={space.items} height={96} spaceKey={space.key} />
              <View
                style={{
                  position: 'absolute',
                  bottom: 8,
                  right: 8,
                  paddingVertical: 3,
                  paddingHorizontal: 7,
                  borderRadius: 999,
                  backgroundColor: 'rgba(0,0,0,0.65)',
                }}
              >
                <Text style={{ fontFamily: FONTS.monoMedium, fontSize: 9, color: '#fff', letterSpacing: 0.3 }}>{space.count}</Text>
              </View>
            </View>
            <View style={{ padding: 12, paddingTop: 10 }}>
              <Text numberOfLines={1} style={{ fontFamily: FONTS.sansMedium, fontSize: 12.5, color: p.text, lineHeight: 16, letterSpacing: -0.1 }}>
                {space.name}
              </Text>
              <Text numberOfLines={2} style={{ fontFamily: FONTS.sans, fontSize: 10.5, color: p.textDim, lineHeight: 14, marginTop: 4, letterSpacing: -0.05 }}>
                {space.oneLine}
              </Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: p.muted, letterSpacing: 0.3, marginTop: 3 }}>
                {space.age} · {space.count} items
              </Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function Pill({ icon }: { icon: Parameters<typeof Icon>[0]['name'] }) {
  const { p, theme } = useTheme();
  return (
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
      <Icon name={icon} size={15} color={p.textDim} />
    </View>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  const { p } = useTheme();
  return (
    <View style={{ paddingHorizontal: 34, paddingTop: 60, alignItems: 'center' }}>
      <AraIcon size={48} />
      <Text
        style={{
          fontFamily: FONTS.serif,
          fontSize: 28,
          color: p.text,
          letterSpacing: -0.6,
          marginTop: 20,
          textAlign: 'center',
        }}
      >
        your mind is empty.
      </Text>
      <Text
        style={{
          fontFamily: FONTS.sans,
          fontSize: 14,
          color: p.textDim,
          lineHeight: 21,
          textAlign: 'center',
          marginTop: 10,
        }}
      >
        save a link, snap a thought, or record what's on your mind. ara will sort it out.
      </Text>
      <Pressable
        onPress={onAdd}
        style={{
          marginTop: 28,
          paddingVertical: 12,
          paddingHorizontal: 22,
          borderRadius: 999,
          backgroundColor: ACCENT,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Icon name="plus" size={16} color="#fff" stroke={2.2} />
        <Text style={{ fontFamily: FONTS.sansSemibold, fontSize: 14, color: '#fff' }}>save your first thing</Text>
      </Pressable>
    </View>
  );
}

function FilteredEmptyState({ tag, onClear }: { tag: string | null; onClear: () => void }) {
  const { p } = useTheme();
  return (
    <View style={{ paddingHorizontal: 34, paddingTop: 42, alignItems: 'center' }}>
      <AraIcon size={38} />
      <Text
        style={{
          fontFamily: FONTS.serif,
          fontSize: 24,
          color: p.text,
          letterSpacing: -0.5,
          marginTop: 16,
          textAlign: 'center',
        }}
      >
        nothing under {tag ? `#${tag}` : 'that tag'}.
      </Text>
      <Pressable
        onPress={onClear}
        style={{
          marginTop: 18,
          paddingVertical: 9,
          paddingHorizontal: 16,
          borderRadius: 999,
          backgroundColor: ACCENT,
        }}
      >
        <Text style={{ fontFamily: FONTS.sansSemibold, fontSize: 13, color: '#fff' }}>show everything</Text>
      </Pressable>
    </View>
  );
}
