import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, ACCENT_SOFT, FONTS } from '../theme/tokens';
import { useItems } from '../storage/ItemsContext';
import { Icon } from '../components/Icon';
import { SourceBadge } from '../components/SourceBadge';
import { Chip } from '../components/Chip';
import { Waveform } from '../components/Waveform';
import { AraPulse } from '../components/AraPulse';
import { LinkPreview } from '../components/LinkPreview';
import { fetchUrlMeta, generateNote } from '../api/client';
import { actionableTodos } from '../utils/todos';
import type { Item } from '../types';

interface Props {
  item: Item;
  onBack: () => void;
}

// One screen, many shapes. Whichever sections the AI populated get rendered;
// the rest are silently omitted. This replaces the 4 hardcoded templates in
// the design (event / outfit / biomarkers / generic media) with a single
// adaptive renderer.

export function DetailScreen({ item, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { p, theme } = useTheme();
  const { deleteItem, items, upsertItem } = useItems();
  const retryRef = useRef(false);
  const metaRef = useRef(false);
  const mountedRef = useRef(true);
  const [aiStatus, setAiStatus] = useState<'idle' | 'writing' | 'failed'>('idle');
  const [userNoteDraft, setUserNoteDraft] = useState(item.userThought || '');
  const [savingUserNote, setSavingUserNote] = useState(false);

  // Always read the freshest copy of the item — the AI smart-note may have
  // landed asynchronously after the user already navigated here.
  const live = items.find((i) => i.id === item.id) || item;
  const smart = live.smart;
  const todos = actionableTodos(smart?.todos || [], live);
  const isMediaLed = ['youtube', 'image', 'product', 'link'].includes(live.kind);
  const cleanUserNote = userNoteDraft.trim();
  const savedUserNote = (live.userThought || '').trim();
  const userNoteChanged = cleanUserNote !== savedUserNote;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setUserNoteDraft(live.userThought || '');
  }, [live.id, live.userThought]);

  useEffect(() => {
    if (live.smart || retryRef.current) return;
    retryRef.current = true;
    setAiStatus('writing');
    generateNote({
      sourceKind: live.kind,
      title: live.title,
      sourceUrl: live.sourceUrl,
      rawText: live.rawText,
      userThought: live.userThought,
    })
      .then(async (smart) => {
        await upsertItem({
          ...live,
          smart,
          title: smart.title || live.title,
          tags: mergeTags(live.tags, smart.tags),
          updatedAt: new Date().toISOString(),
        });
        setAiStatus('idle');
      })
      .catch(() => {
        retryRef.current = false;
        setAiStatus('failed');
      });
  }, [live, upsertItem]);

  useEffect(() => {
    if (!live.sourceUrl || metaRef.current || (live.image && live.price)) return;
    metaRef.current = true;
    fetchUrlMeta(live.sourceUrl)
      .then((meta) =>
        upsertItem({
          ...live,
          kind: meta.kind,
          title: meta.title || live.title,
          image: meta.image || live.image,
          siteName: meta.siteName || live.siteName,
          rawText: live.rawText || meta.description,
          price: meta.price || live.price,
          brand: meta.brand || live.brand,
          tags: mergeTags(live.tags, meta.tags || (meta.brand ? [meta.brand] : [])),
          updatedAt: new Date().toISOString(),
        }),
      )
      .catch(() => {
        metaRef.current = false;
      });
  }, [live, upsertItem]);

  const openSource = async () => {
    if (!live.sourceUrl) return;
    try {
      await Linking.openURL(live.sourceUrl);
    } catch {
      Alert.alert("couldn't open", live.sourceUrl);
    }
  };

  const confirmDelete = () => {
    Alert.alert('forget this?', 'this save will be removed from your mind.', [
      { text: 'cancel', style: 'cancel' },
      {
        text: 'forget',
        style: 'destructive',
        onPress: async () => {
          await deleteItem(live.id);
          onBack();
        },
      },
    ]);
  };

  const toggleTodo = async (index: number) => {
    if (!live.smart) return;
    const todos = live.smart.todos.map((todo, i) => (i === index ? { ...todo, done: !todo.done } : todo));
    await upsertItem({
      ...live,
      smart: { ...live.smart, todos },
      updatedAt: new Date().toISOString(),
    });
  };

  const saveUserNote = async () => {
    if (!userNoteChanged || savingUserNote) return;
    setSavingUserNote(true);
    const now = new Date().toISOString();
    const withUserNote: Item = {
      ...live,
      userThought: cleanUserNote || undefined,
      updatedAt: now,
    };
    try {
      await upsertItem(withUserNote);
      setSavingUserNote(false);
      setAiStatus('writing');
      generateNote({
        sourceKind: withUserNote.kind,
        title: withUserNote.title,
        sourceUrl: withUserNote.sourceUrl,
        rawText: withUserNote.rawText,
        userThought: withUserNote.userThought,
      })
        .then(async (smart) => {
          await upsertItem({
            ...withUserNote,
            smart,
            title: smart.title || withUserNote.title,
            tags: mergeTags(withUserNote.tags, smart.tags),
            updatedAt: new Date().toISOString(),
          });
          if (mountedRef.current) setAiStatus('idle');
        })
        .catch(() => {
          if (mountedRef.current) setAiStatus('failed');
        });
    } catch {
      setSavingUserNote(false);
      setAiStatus('failed');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* top bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 18,
            marginBottom: 14,
          }}
        >
          <Pressable onPress={onBack} hitSlop={8}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 999,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                alignItems: 'center',
                justifyContent: 'center',
                transform: [{ scaleX: -1 }],
              }}
            >
              <Icon name="chevron" size={16} color={p.textDim} />
            </View>
          </Pressable>
          <SourceBadge kind={live.kind} />
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {live.sourceUrl ? (
              <Pressable onPress={openSource} hitSlop={6}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 999,
                    backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="share" size={15} color={p.textDim} />
                </View>
              </Pressable>
            ) : null}
            <Pressable onPress={confirmDelete} hitSlop={6}>
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 999,
                  backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="trash" size={15} color={p.textDim} />
              </View>
            </Pressable>
          </View>
        </View>

        {/* hero media for media-led items */}
        {isMediaLed && (
          <View style={{ paddingHorizontal: 18, marginBottom: 18 }}>
            <LinkPreview
              title={live.title}
              kind={live.kind}
              url={live.sourceUrl}
              image={live.image}
              siteName={live.siteName}
              description={smart?.summary || live.rawText}
              brand={live.brand}
              price={live.price}
            />
          </View>
        )}

        {live.kind === 'voice' && (
          <View style={{ paddingHorizontal: 18, marginBottom: 18 }}>
            <View
              style={{
                padding: 14,
                borderRadius: 14,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
                borderWidth: 0.5,
                borderColor: p.border,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 999,
                  backgroundColor: ACCENT,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="play" size={13} color="#fff" />
              </View>
              <Waveform width={200} height={22} played={0} />
              {live.durationSec ? (
                <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: p.muted, marginLeft: 'auto' }}>
                  {formatDur(live.durationSec)}
                </Text>
              ) : null}
            </View>
          </View>
        )}

        {/* title */}
        <View style={{ paddingHorizontal: 22, marginBottom: 6 }}>
          <Text style={{ fontFamily: FONTS.serif, fontSize: 26, color: p.text, letterSpacing: -0.6, lineHeight: 30 }}>
            {smart?.title || live.title}
          </Text>
          {live.brand || live.price ? (
            <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: ACCENT, letterSpacing: 0.35, textTransform: 'uppercase', marginTop: 6 }}>
              {[live.brand, live.price].filter(Boolean).join(' · ')}
            </Text>
          ) : null}
          {live.siteName ? (
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.4, textTransform: 'uppercase', marginTop: 6 }}>
              {live.siteName}
            </Text>
          ) : null}
        </View>

        {/* ara's summary */}
        {smart?.summary ? (
          <View style={{ paddingHorizontal: 22, marginTop: 18 }}>
            <View
              style={{
                padding: 14,
                backgroundColor: ACCENT_SOFT,
                borderWidth: 0.5,
                borderColor: ACCENT + '30',
                borderRadius: 14,
              }}
            >
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 }}>
                ara&apos;s read
              </Text>
              <Text style={{ fontFamily: FONTS.serif, fontSize: 15, color: p.text, lineHeight: 22, letterSpacing: -0.1 }}>
                {smart.summary}
              </Text>
            </View>
          </View>
        ) : (
          <View style={{ paddingHorizontal: 22, marginTop: 18 }}>
            {aiStatus === 'failed' ? (
              <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: p.textDim, lineHeight: 18 }}>
                ara could not reach the AI backend for this note yet.
              </Text>
            ) : (
              <AraPulse label="ara is writing your note" />
            )}
          </View>
        )}

        {/* highlights */}
        {smart?.highlights?.length ? (
          <View style={{ paddingHorizontal: 22, marginTop: 22 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
              highlights
            </Text>
            <View style={{ gap: 7 }}>
              {smart.highlights.map((h, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                  <View style={{ width: 5, height: 5, borderRadius: 999, marginTop: 8, backgroundColor: ACCENT }} />
                  <Text style={{ fontFamily: FONTS.sans, fontSize: 13.5, color: p.text, lineHeight: 19, flex: 1, letterSpacing: -0.05 }}>
                    {h}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* facts */}
        {smart?.facts?.length ? (
          <View style={{ paddingHorizontal: 22, marginTop: 22 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10 }}>
              key facts
            </Text>
            <View
              style={{
                backgroundColor: p.surface,
                borderWidth: 0.5,
                borderColor: p.border,
                borderRadius: 14,
                overflow: 'hidden',
              }}
            >
              {smart.facts.map((f, i) => (
                <View
                  key={i}
                  style={{
                    flexDirection: 'row',
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    borderTopWidth: i === 0 ? 0 : 0.5,
                    borderTopColor: p.border,
                  }}
                >
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 10.5, color: p.muted, letterSpacing: 0.4, textTransform: 'uppercase', width: 110 }}>
                    {f.k}
                  </Text>
                  <Text style={{ flex: 1, fontFamily: FONTS.sans, fontSize: 13, color: p.text, lineHeight: 18 }}>
                    {f.v}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* todos */}
        {todos.length ? (
          <View style={{ paddingHorizontal: 22, marginTop: 22 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
              to do · {todos.length}
            </Text>
            <View style={{ gap: 6 }}>
              {todos.map((t) => (
                <Pressable
                  key={t.originalIndex}
                  onPress={() => toggleTodo(t.originalIndex)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    borderRadius: 10,
                    backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                    borderWidth: 0.5,
                    borderColor: p.border,
                  }}
                >
                  <View
                    style={{
                      width: 17,
                      height: 17,
                      borderRadius: 5,
                      borderWidth: 1.5,
                      borderColor: t.done ? ACCENT : p.borderStrong,
                      backgroundColor: t.done ? ACCENT : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {t.done ? <Icon name="check" size={11} color="#fff" stroke={2.5} /> : null}
                  </View>
                  <Text
                    style={{
                      flex: 1,
                      fontFamily: FONTS.sans,
                      fontSize: 13,
                      color: t.done ? p.muted : p.text,
                      lineHeight: 18,
                      textDecorationLine: t.done ? 'line-through' : 'none',
                    }}
                  >
                    {t.text}
                  </Text>
                  {t.when ? (
                    <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: ACCENT, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                      {t.when}
                    </Text>
                  ) : null}
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* user's own notes */}
        <View style={{ paddingHorizontal: 22, marginTop: 22 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
            your notes
          </Text>
          <View
            style={{
              backgroundColor: p.surface,
              borderWidth: 0.5,
              borderColor: p.border,
              borderRadius: 14,
              padding: 12,
            }}
          >
            <TextInput
              value={userNoteDraft}
              onChangeText={setUserNoteDraft}
              placeholder="add anything ara should remember about this..."
              placeholderTextColor={p.placeholder}
              multiline
              style={{
                minHeight: 86,
                padding: 0,
                margin: 0,
                textAlignVertical: 'top',
                fontFamily: FONTS.sans,
                fontSize: 13.5,
                color: p.text,
                lineHeight: 19,
              }}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, gap: 10 }}>
              <Text style={{ flex: 1, fontFamily: FONTS.mono, fontSize: 9, color: p.muted, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                included in ara&apos;s read
              </Text>
              <Pressable
                onPress={saveUserNote}
                disabled={!userNoteChanged || savingUserNote}
                style={{
                  minWidth: 98,
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 999,
                  backgroundColor: ACCENT,
                  opacity: userNoteChanged && !savingUserNote ? 1 : 0.42,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 7,
                }}
              >
                {savingUserNote ? <ActivityIndicator color="#fff" size="small" /> : null}
                <Text style={{ fontFamily: FONTS.sansSemibold, fontSize: 12.5, color: '#fff' }}>
                  {savingUserNote ? 'updating' : 'save note'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* full transcript for voice notes */}
        {live.kind === 'voice' && live.rawText ? (
          <View style={{ paddingHorizontal: 22, marginTop: 22 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
              full transcript
            </Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: p.textDim, lineHeight: 20 }}>
              {live.rawText}
            </Text>
          </View>
        ) : null}

        {/* original typed note */}
        {live.kind === 'note' && live.rawText ? (
          <View style={{ paddingHorizontal: 22, marginTop: 22 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
              original note
            </Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: p.textDim, lineHeight: 20 }}>
              {live.rawText}
            </Text>
          </View>
        ) : null}

        {/* tags */}
        {(smart?.tags?.length || live.tags.length) ? (
          <View style={{ paddingHorizontal: 22, marginTop: 22 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
              tags
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {(smart?.tags || live.tags).map((t) => (
                <Chip key={t} size="sm">
                  {t}
                </Chip>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function mergeTags(existing: string[], incoming: string[] = []): string[] {
  const seen = new Set<string>();
  return [...existing, ...incoming]
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 8);
}

function formatDur(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
