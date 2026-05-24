import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, FONTS } from '../theme/tokens';
import { useItems } from '../storage/ItemsContext';
import { Icon } from '../components/Icon';
import { Placeholder } from '../components/Placeholder';
import { SpaceCover } from '../components/SpaceCover';
import type { Item, Todo } from '../types';
import type { SpaceSummary } from '../utils/spaces';
import { actionableTodos } from '../utils/todos';
import { useSpaceImages } from '../hooks/useSpaceImages';
import { useAiSpaces } from '../hooks/useAiSpaces';

interface Props {
  onBack: () => void;
  onItem: (item: Item) => void;
  onSpace: (spaceKey: string) => void;
  initialTab?: Tab;
}

type Tab = 'spaces' | 'loops';

interface LoopSummary {
  item: Item;
  todo: Todo;
  index: number;
}

export function OrganizeScreen({ onBack, onItem, onSpace, initialTab = 'spaces' }: Props) {
  const insets = useSafeAreaInsets();
  const { p, theme } = useTheme();
  const { items, upsertItem } = useItems();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [editingDue, setEditingDue] = useState<LoopSummary | null>(null);
  const spaces = useAiSpaces(items);
  const spaceImages = useSpaceImages(spaces, 8);
  const loops = useMemo(() => buildLoops(items), [items]);
  const openLoops = loops.filter((loop) => !loop.todo.done);
  const dueGroups = useMemo(() => groupLoopsByDue(openLoops), [openLoops]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const updateLoop = async (loop: LoopSummary, patch: Partial<Todo>) => {
    if (!loop.item.smart) return;
    const todos = loop.item.smart.todos.map((todo, i) => (i === loop.index ? { ...todo, ...patch } : todo));
    await upsertItem({
      ...loop.item,
      smart: { ...loop.item.smart, todos },
      updatedAt: new Date().toISOString(),
    });
  };

  const markDone = async (loop: LoopSummary) => updateLoop(loop, { done: true });

  const setDue = async (loop: LoopSummary, when?: string) => {
    await updateLoop(loop, when ? { when, done: false } : { when: undefined, done: false });
    setEditingDue(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 18, marginBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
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
            organize
          </Text>
          <View style={{ width: 32, height: 32 }} />
        </View>

        <View style={{ paddingHorizontal: 18, marginBottom: 18 }}>
          <View
            style={{
              padding: 4,
              borderRadius: 999,
              flexDirection: 'row',
              backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
              borderWidth: 0.5,
              borderColor: p.border,
            }}
          >
            <Segment label="spaces" count={spaces.length} active={tab === 'spaces'} onPress={() => setTab('spaces')} />
            <Segment label="open loops" count={openLoops.length} active={tab === 'loops'} onPress={() => setTab('loops')} />
          </View>
        </View>

        {tab === 'spaces' ? (
          <>
            <View style={{ paddingHorizontal: 22, paddingBottom: 14, flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: FONTS.serif, fontSize: 26, color: p.text, lineHeight: 27, letterSpacing: -0.7 }}>
                  your spaces.
                </Text>
                <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: p.textDim, lineHeight: 18, marginTop: 6, letterSpacing: -0.05 }}>
                  ara groups related saves automatically. you can also create your own, or tell ara when a grouping doesn't fit.
                </Text>
              </View>
              <View style={{ paddingVertical: 7, paddingHorizontal: 11, borderRadius: 999, backgroundColor: ACCENT, flexDirection: 'row', gap: 5 }}>
                <Icon name="plus" size={12} color="#fff" stroke={2.4} />
                <Text style={{ fontFamily: FONTS.sansSemibold, fontSize: 11.5, color: '#fff' }}>new</Text>
              </View>
            </View>
            <View style={{ paddingHorizontal: 22, flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1, gap: 10 }}>
                {spaces.filter((_, i) => i % 2 === 0).map((space) => (
                  <SpaceCard key={space.key} space={space} image={spaceImages[space.key]?.image} onPress={() => onSpace(space.key)} />
                ))}
              </View>
              <View style={{ flex: 1, gap: 10 }}>
                {spaces.filter((_, i) => i % 2 === 1).map((space) => (
                  <SpaceCard key={space.key} space={space} image={spaceImages[space.key]?.image} onPress={() => onSpace(space.key)} />
                ))}
              </View>
            </View>
            {spaces.length === 0 ? <EmptyCopy text="ara will form spaces after you save a few related things." /> : null}
          </>
        ) : (
          <>
            <View style={{ paddingHorizontal: 22, paddingBottom: 14 }}>
              <Text style={{ fontFamily: FONTS.serif, fontSize: 26, color: p.text, lineHeight: 27, letterSpacing: -0.7 }}>
                open loops.
              </Text>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: p.textDim, lineHeight: 18, marginTop: 6, letterSpacing: -0.05 }}>
                things you saved that turn into something to do. ara pulls them out of your notes; you decide if and when.
              </Text>
            </View>
            <View style={{ paddingHorizontal: 18, gap: 14 }}>
              {dueGroups.map((group) => (
                <View key={group.key}>
                  <View style={{ paddingHorizontal: 4, marginBottom: 7, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                      {group.label} · {group.loops.length}
                    </Text>
                    {group.note ? (
                      <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 11, color: p.muted, letterSpacing: -0.05 }}>
                        {group.note}
                      </Text>
                    ) : null}
                  </View>
                  <View style={{ gap: 8 }}>
                    {group.loops.map((loop) => (
                      <LoopRow
                        key={`${loop.item.id}-${loop.index}`}
                        loop={loop}
                        onPress={() => onItem(loop.item)}
                        onDue={() => setEditingDue(loop)}
                        onDone={() => markDone(loop)}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
            {openLoops.length === 0 ? <EmptyCopy text="no open loops yet. todos extracted from notes will collect here." /> : null}
          </>
        )}
      </ScrollView>
      <DueSheet loop={editingDue} onClose={() => setEditingDue(null)} onPick={setDue} />
    </View>
  );
}

function Segment({ label, count, active, onPress }: { label: string; count: number; active: boolean; onPress: () => void }) {
  const { p, theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        paddingVertical: 9,
        paddingHorizontal: 14,
        borderRadius: 999,
        backgroundColor: active ? (theme === 'dark' ? 'rgba(255,255,255,0.10)' : '#fff') : 'transparent',
        shadowColor: '#000',
        shadowOpacity: active ? 0.08 : 0,
        shadowRadius: 3,
      }}
    >
      <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: active ? p.text : p.muted, letterSpacing: -0.05 }}>{label}</Text>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>{count}</Text>
    </Pressable>
  );
}

function SpaceCard({ space, image, onPress }: { space: SpaceSummary; image?: string; onPress: () => void }) {
  const { p, theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: p.surface,
        borderWidth: 0.5,
        borderColor: p.border,
      }}
    >
      <View style={{ backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
        <SpaceCover image={image} items={space.items} height={110} spaceKey={space.key} />
      </View>
      <View style={{ padding: 12 }}>
        <Text numberOfLines={2} style={{ fontFamily: FONTS.sansMedium, fontSize: 12.5, color: p.text, lineHeight: 16, letterSpacing: -0.1 }}>
          {space.name}
        </Text>
        <Text numberOfLines={2} style={{ fontFamily: FONTS.sans, fontSize: 10.5, color: p.textDim, lineHeight: 14, marginTop: 5, letterSpacing: -0.05 }}>
          {space.oneLine}
        </Text>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: p.muted, letterSpacing: 0.3, marginTop: 5 }}>
          {space.age} · {space.count} items
        </Text>
      </View>
    </Pressable>
  );
}

function LoopRow({
  loop,
  onPress,
  onDue,
  onDone,
}: {
  loop: LoopSummary;
  onPress: () => void;
  onDue: () => void;
  onDone: () => void;
}) {
  const { p, theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        borderRadius: 13,
        backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.70)',
        borderWidth: 0.5,
        borderColor: p.border,
        opacity: loop.todo.done ? 0.56 : 1,
      }}
    >
      <LoopThumb loop={loop} />
      <View style={{ flex: 1 }}>
        <Text
          numberOfLines={2}
          style={{
            fontFamily: FONTS.sansMedium,
            fontSize: 13.5,
            color: p.text,
            lineHeight: 18,
            letterSpacing: -0.1,
            textDecorationLine: loop.todo.done ? 'line-through' : 'none',
          }}
        >
          {loop.todo.text}
        </Text>
        <Text numberOfLines={1} style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3, marginTop: 3 }}>
          from · {loop.item.title}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 7 }}>
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onDue();
          }}
          hitSlop={8}
        >
          <View
            style={{
              paddingVertical: 4,
              paddingHorizontal: 9,
              borderRadius: 999,
              borderWidth: 0.5,
              borderColor: ACCENT + '80',
              backgroundColor: 'transparent',
            }}
          >
            <Text style={{ fontFamily: FONTS.monoMedium, fontSize: 9, color: ACCENT, letterSpacing: 0.3, textTransform: 'uppercase' }}>
              {loop.todo.when || 'set date'}
            </Text>
          </View>
        </Pressable>
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onDone();
          }}
          hitSlop={8}
        >
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 999,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
              borderWidth: 0.5,
              borderColor: p.border,
            }}
          >
            <Icon name="check" size={13} color={p.textDim} stroke={2} />
          </View>
        </Pressable>
      </View>
    </Pressable>
  );
}

function DueSheet({
  loop,
  onClose,
  onPick,
}: {
  loop: LoopSummary | null;
  onClose: () => void;
  onPick: (loop: LoopSummary, when?: string) => void;
}) {
  const { p, theme } = useTheme();
  if (!loop) return null;
  const options: Array<{ label: string; value?: string; helper: string }> = [
    { label: 'today', value: 'today', helper: 'keep this in today' },
    { label: 'tomorrow', value: 'tomorrow', helper: 'move it out one day' },
    { label: 'this week', value: 'this week', helper: 'soon, but not urgent' },
    { label: 'for dinner', value: 'for dinner', helper: 'tied to dinner prep' },
    { label: 'no date', value: undefined, helper: 'keep it unscheduled' },
  ];

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(20,20,20,0.28)', justifyContent: 'flex-end' }}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={{
            margin: 14,
            padding: 18,
            borderRadius: 24,
            backgroundColor: p.surface,
            borderWidth: 0.5,
            borderColor: p.border,
            shadowColor: '#000',
            shadowOpacity: 0.18,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 10 },
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 5 }}>
                set due date
              </Text>
              <Text numberOfLines={2} style={{ fontFamily: FONTS.sansMedium, fontSize: 15, color: p.text, lineHeight: 20, letterSpacing: -0.1 }}>
                {loop.todo.text}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Icon name="close" size={18} color={p.textDim} stroke={1.8} />
            </Pressable>
          </View>
          <View style={{ gap: 8 }}>
            {options.map((option) => {
              const active = (loop.todo.when || '') === (option.value || '');
              return (
                <Pressable
                  key={option.label}
                  onPress={() => onPick(loop, option.value)}
                  style={{
                    padding: 13,
                    borderRadius: 14,
                    borderWidth: 0.5,
                    borderColor: active ? ACCENT + '90' : p.border,
                    backgroundColor: active
                      ? ACCENT + '18'
                      : theme === 'dark'
                        ? 'rgba(255,255,255,0.03)'
                        : 'rgba(0,0,0,0.025)',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 999,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: active ? ACCENT : 'rgba(109,129,150,0.14)',
                    }}
                  >
                    <Icon name={option.value ? 'cal' : 'close'} size={14} color={active ? '#fff' : ACCENT} stroke={1.8} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 14, color: p.text, letterSpacing: -0.1 }}>{option.label}</Text>
                    <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: p.textDim, lineHeight: 17, marginTop: 2 }}>{option.helper}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function LoopThumb({ loop }: { loop: LoopSummary }) {
  const { p } = useTheme();
  const visual = loopVisual(loop);
  return (
    <View
      style={{
        width: 42,
        height: 42,
        borderRadius: 10,
        overflow: 'hidden',
        backgroundColor: visual.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {loop.item.image ? (
        <Placeholder caption="" height={42} imageUrl={loop.item.image} hue={visual.hue} resizeMode="cover" />
      ) : (
        <>
          <View
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0.9,
            }}
          >
            <Placeholder caption="" height={42} hue={visual.hue} />
          </View>
          <View
            style={{
              width: 25,
              height: 25,
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.72)',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 0.5,
              borderColor: p.border,
            }}
          >
            <Icon name={visual.icon} size={14} color={ACCENT} stroke={1.9} />
          </View>
        </>
      )}
    </View>
  );
}

function loopVisual(loop: LoopSummary): { icon: Parameters<typeof Icon>[0]['name']; hue: number; bg: string } {
  const text = `${loop.todo.text} ${loop.item.title} ${loop.item.tags?.join(' ') || ''}`.toLowerCase();
  if (/\b(calendar|schedule|date|time|appointment|reservation|dinner|today|tomorrow|week)\b/.test(text)) {
    return { icon: 'cal', hue: 208, bg: '#DDE8F2' };
  }
  if (/\b(recipe|cook|meal|menu|ingredient|shopping|taco|dinner|prep)\b/.test(text)) {
    return { icon: 'check', hue: 128, bg: '#DDEBDA' };
  }
  if (/\b(send|message|email|text|draft|call|reply)\b/.test(text)) {
    return { icon: 'edit', hue: 22, bg: '#F1E0D6' };
  }
  if (/\b(buy|purchase|order|dress|jacket|shoe|bag|product|retailer)\b/.test(text)) {
    return { icon: 'bookmark', hue: 278, bg: '#E8DFF0' };
  }
  if (/\b(read|book|article|watch|listen|podcast|video)\b/.test(text)) {
    return { icon: 'book', hue: 44, bg: '#EEE6CE' };
  }
  return { icon: 'check', hue: (loop.item.id.length * 31) % 360, bg: '#E4E8E0' };
}

function groupLoopsByDue(loops: LoopSummary[]): Array<{ key: string; label: string; note: string; loops: LoopSummary[] }> {
  const groups = [
    { key: 'today', label: 'today', note: 'needs attention', loops: [] as LoopSummary[] },
    { key: 'dinner', label: 'for dinner', note: 'meal timing', loops: [] as LoopSummary[] },
    { key: 'week', label: 'this week', note: 'soon', loops: [] as LoopSummary[] },
    { key: 'later', label: 'later', note: 'scheduled', loops: [] as LoopSummary[] },
    { key: 'no-date', label: 'no date', note: 'decide when', loops: [] as LoopSummary[] },
  ];
  const byKey = new Map(groups.map((group) => [group.key, group]));

  for (const loop of loops) {
    const bucket = dueBucket(loop.todo.when);
    byKey.get(bucket)?.loops.push(loop);
  }

  return groups.filter((group) => group.loops.length > 0);
}

function dueBucket(when?: string): string {
  const value = (when || '').toLowerCase();
  if (!value) return 'no-date';
  if (/\btoday\b/.test(value)) return 'today';
  if (/\bdinner|tonight|evening\b/.test(value)) return 'dinner';
  if (/\bweek|tomorrow|soon\b/.test(value)) return 'week';
  return 'later';
}

function EmptyCopy({ text }: { text: string }) {
  const { p } = useTheme();
  return (
    <View style={{ paddingHorizontal: 34, paddingTop: 40 }}>
      <Text style={{ fontFamily: FONTS.serif, fontSize: 22, color: p.text, lineHeight: 27, letterSpacing: -0.4, textAlign: 'center' }}>
        {text}
      </Text>
    </View>
  );
}

function buildLoops(items: Item[]): LoopSummary[] {
  return items.flatMap((item) =>
    actionableTodos(item.smart?.todos || [], item).map((todo) => ({
      item,
      todo,
      index: todo.originalIndex,
    })),
  );
}
