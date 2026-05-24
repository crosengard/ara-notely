import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AudioModule, RecordingPresets, setAudioModeAsync, setIsAudioActiveAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, FONTS } from '../theme/tokens';
import { useItems } from '../storage/ItemsContext';
import { AraWordmark } from '../components/AraMark';
import { AraPulse } from '../components/AraPulse';
import { Icon } from '../components/Icon';
import { Waveform } from '../components/Waveform';
import { newId } from '../storage/items';
import { fetchUrlMeta, generateNote, transcribeAudio, type UrlMeta } from '../api/client';
import type { Item, ItemKind } from '../types';

interface Props {
  onClose: () => void;
}

type Mode = 'write' | 'upload';

const RECORDING_OPTIONS = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};

export function CaptureScreen({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { p, theme } = useTheme();
  const { upsertItem } = useItems();
  const recorder = useAudioRecorder(RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, 250);

  const [mode, setMode] = useState<Mode>('write');
  const [noteText, setNoteText] = useState('');
  const [linkValue, setLinkValue] = useState('');
  const [linkThought, setLinkThought] = useState('');
  const [saving, setSaving] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const micLevel = normalizeMetering(recorderState.metering);
  const canSave = mode === 'write' ? noteText.trim().length > 0 || recording : linkValue.trim().length > 0;

  useEffect(() => {
    Clipboard.getStringAsync().then((s) => {
      if (s && (s.startsWith('http://') || s.startsWith('https://'))) {
        setLinkValue(s);
      }
    });
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
      recorder.stop().catch(() => {});
      setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, (event) => setKeyboardHeight(event.endCoordinates.height));
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const startDictation = async () => {
    try {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        Alert.alert('ara needs mic access', 'enable microphone permission, then try again.');
        return;
      }
      if (tickRef.current) clearInterval(tickRef.current);
      setElapsed(0);
      setTranscribing(false);
      await setIsAudioActiveAsync(true);
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecording(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      tickRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } catch (err) {
      Alert.alert('recording failed', err instanceof Error ? err.message : String(err));
    }
  };

  const stopDictation = async (): Promise<string> => {
    if (tickRef.current) clearInterval(tickRef.current);
    setRecording(false);
    setTranscribing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await recorder.stop();
      const stoppedStatus = recorder.getStatus();
      await new Promise((resolve) => setTimeout(resolve, 450));
      const finalStatus = recorder.getStatus();
      await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      const uri = finalStatus.url || stoppedStatus.url || recorder.uri || recorderState.url;
      if (!uri) throw new Error('no recording was captured');
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists || (fileInfo.size ?? 0) < 1024) throw new Error('the recording was empty');
      const result = await transcribeAudio(uri);
      const transcript = result.text.trim();
      if (transcript) {
        setNoteText((current) => appendTranscript(current, transcript));
      }
      return transcript;
    } catch (err) {
      Alert.alert('transcription failed', err instanceof Error ? err.message : String(err));
      return '';
    } finally {
      setTranscribing(false);
      setElapsed(0);
    }
  };

  const save = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      if (mode === 'write') {
        const transcript = recording ? await stopDictation() : '';
        const rawText = appendTranscript(noteText, transcript).trim();
        if (!rawText) {
          setSaving(false);
          return;
        }
        await saveItem(makeTextItem(rawText, transcript ? 'voice' : 'note'));
        onClose();
        return;
      }

      const url = normalizeUrl(linkValue.trim());
      const meta = await getUrlMeta(url);
      await saveItem(makeLinkItem(meta, linkThought.trim()));
      onClose();
    } catch (err) {
      Alert.alert('save failed', err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const saveItem = async (item: Item) => {
    await upsertItem(item);
    generateNote({
      sourceKind: item.kind,
      title: item.title,
      sourceUrl: item.sourceUrl,
      rawText: item.rawText,
      userThought: item.userThought,
    })
      .then(async (smart) => {
        const updated: Item = {
          ...item,
          smart,
          tags: mergeTags(item.tags, smart.tags),
          title: smart.title || item.title,
          updatedAt: new Date().toISOString(),
        };
        await upsertItem(updated);
      })
      .catch(() => {});
  };

  const pasteClipboard = async () => {
    const text = await Clipboard.getStringAsync();
    if (!text) return;
    if (text.startsWith('http://') || text.startsWith('https://')) setLinkValue(text);
    else setNoteText((current) => appendTranscript(current, text));
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: p.bg, paddingTop: insets.top }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: insets.bottom + 112 + keyboardHeight }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 38 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            new note
          </Text>
          <AraWordmark size={18} />
          <Pressable onPress={onClose} hitSlop={8}>
            <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13.5, color: p.textDim }}>cancel</Text>
          </Pressable>
        </View>

        <Text style={{ fontFamily: FONTS.serif, fontSize: 30, color: p.text, letterSpacing: -0.8, lineHeight: 33, marginBottom: 8 }}>
          what do you want{'\n'}to remember?
        </Text>
        <Text style={{ fontFamily: FONTS.sans, fontSize: 13.5, color: p.textDim, lineHeight: 19, marginBottom: 22, letterSpacing: -0.05 }}>
          type a thought, speak it, or drop in a link. ara takes it from there.
        </Text>

        <View style={{ flexDirection: 'row', gap: 7, marginBottom: 16 }}>
          <ModeTab active={mode === 'write'} icon="edit" label="write" onPress={() => setMode('write')} />
          <ModeTab active={mode === 'upload'} icon="arrowUp" label="upload" onPress={() => setMode('upload')} />
        </View>

        {mode === 'write' ? (
          <View
            style={{
              minHeight: 300,
              borderRadius: 14,
              backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#fff',
              borderWidth: 0.5,
              borderColor: recording ? ACCENT + '77' : p.border,
              shadowColor: ACCENT,
              shadowOpacity: recording ? 0.18 : 0,
              shadowRadius: 18,
              padding: 16,
              paddingBottom: 76,
            }}
          >
            {recording ? (
              <View style={{ position: 'absolute', top: 14, right: 14, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: '#FF5247' }} />
                <Text style={{ fontFamily: FONTS.monoMedium, fontSize: 10, color: p.textDim }}>{formatTime(elapsed)}</Text>
              </View>
            ) : null}

            <TextInput
              value={noteText}
              onChangeText={setNoteText}
              placeholder="idea for cara's birthday..."
              placeholderTextColor={p.placeholder}
              multiline
              autoFocus
              style={{
                minHeight: 210,
                padding: 0,
                paddingRight: recording ? 56 : 0,
                margin: 0,
                textAlignVertical: 'top',
                fontFamily: FONTS.serif,
                fontSize: 17,
                lineHeight: 25,
                color: p.text,
                letterSpacing: -0.1,
              }}
            />

            {recording ? (
              <View style={{ position: 'absolute', bottom: 18, left: 16, right: 70 }}>
                <Waveform width={240} height={24} color={ACCENT} level={micLevel} />
              </View>
            ) : null}

            <View style={{ position: 'absolute', bottom: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {!recording && !transcribing ? (
                <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>or speak</Text>
              ) : null}
              {transcribing ? (
                <ActivityIndicator color={ACCENT} />
              ) : (
                <Pressable
                  onPress={recording ? stopDictation : startDictation}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    backgroundColor: recording ? ACCENT : theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)',
                    borderWidth: 0.5,
                    borderColor: recording ? 'transparent' : p.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: ACCENT,
                    shadowOpacity: recording ? 0.35 : 0,
                    shadowRadius: 14,
                  }}
                >
                  {recording ? (
                    <View style={{ width: 13, height: 13, borderRadius: 3, backgroundColor: '#fff' }} />
                  ) : (
                    <Icon name="mic" size={16} color={p.textDim} />
                  )}
                </Pressable>
              )}
            </View>
          </View>
        ) : (
          <View>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
              paste a link
            </Text>
            <View
              style={{
                borderRadius: 14,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#fff',
                borderWidth: 0.5,
                borderColor: p.border,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                paddingHorizontal: 12,
                minHeight: 56,
              }}
            >
              <Icon name="share" size={15} color={p.textDim} />
              <TextInput
                value={linkValue}
                onChangeText={setLinkValue}
                placeholder="https://"
                placeholderTextColor={p.placeholder}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                style={{ flex: 1, fontFamily: FONTS.mono, fontSize: 13, color: p.text, paddingVertical: 14 }}
              />
            </View>

            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 14, marginBottom: 8 }}>
              notes · optional
            </Text>
            <View
              style={{
                borderRadius: 14,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#fff',
                borderWidth: 0.5,
                borderColor: p.border,
                padding: 14,
                minHeight: 124,
              }}
            >
              <TextInput
                value={linkThought}
                onChangeText={setLinkThought}
                placeholder="what should ara pay attention to? for long videos or articles, name the part you care about."
                placeholderTextColor={p.placeholder}
                multiline
                style={{
                  minHeight: 92,
                  padding: 0,
                  margin: 0,
                  textAlignVertical: 'top',
                  fontFamily: FONTS.serif,
                  fontSize: 16,
                  lineHeight: 23,
                  color: p.text,
                  letterSpacing: -0.1,
                }}
              />
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24, marginBottom: 12 }}>
              <View style={{ flex: 1, height: 0.5, backgroundColor: p.border }} />
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                or pick a source
              </Text>
              <View style={{ flex: 1, height: 0.5, backgroundColor: p.border }} />
            </View>

            <SourceRow icon="cards" title="photo or screenshot" subtitle="from your library" onPress={() => Alert.alert('coming next', 'photo import needs the next Expo media picker pass.')} />
            <SourceRow icon="folder" title="file" subtitle="pdf · doc · audio" onPress={() => Alert.alert('coming next', 'file import needs the next Expo document picker pass.')} />
            <SourceRow icon="edit" title="paste from clipboard" subtitle="i see a link there" onPress={pasteClipboard} />
          </View>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 }}>
          <AraPulse label={recording ? 'dictating into your note' : transcribing ? 'adding your words' : 'ara will tag & file it'} />
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>
            {mode === 'write' ? noteText.length : linkThought.length} chars
          </Text>
        </View>
      </ScrollView>

      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: 18,
          right: 18,
          bottom: keyboardHeight ? keyboardHeight + 12 : insets.bottom + 16,
        }}
      >
        <Pressable
          onPress={save}
          disabled={!canSave || saving || transcribing}
          style={{
            height: 52,
            borderRadius: 26,
            backgroundColor: ACCENT,
            opacity: canSave && !saving && !transcribing ? 1 : 0.45,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 8,
            shadowColor: ACCENT,
            shadowOpacity: 0.33,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 8 },
          }}
        >
          {saving ? <ActivityIndicator color="#fff" /> : null}
          <Text style={{ fontFamily: FONTS.sansSemibold, fontSize: 15, color: '#fff', letterSpacing: -0.1 }}>save</Text>
          {!saving ? <Icon name="arrow" size={17} color="#fff" stroke={2.2} /> : null}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function ModeTab({ active, icon, label, onPress }: { active: boolean; icon: 'edit' | 'arrowUp'; label: string; onPress: () => void }) {
  const { p, theme } = useTheme();
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 999,
        backgroundColor: active ? ACCENT : theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
        borderWidth: 0.5,
        borderColor: active ? 'transparent' : p.border,
      }}
    >
      <Icon name={icon} size={13} color={active ? '#fff' : p.textDim} />
      <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 12.5, color: active ? '#fff' : p.textDim }}>{label}</Text>
    </Pressable>
  );
}

function SourceRow({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: 'cards' | 'folder' | 'edit';
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  const { p, theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        padding: 14,
        borderRadius: 14,
        backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)',
        borderWidth: 0.5,
        borderColor: p.border,
        marginBottom: 8,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 9,
          backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={16} color={p.textDim} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 14, color: p.text, letterSpacing: -0.1 }}>{title}</Text>
        <Text style={{ fontFamily: FONTS.sans, fontSize: 11.5, color: p.muted, marginTop: 2 }}>{subtitle}</Text>
      </View>
      <Icon name="chevron" size={14} color={p.muted} />
    </Pressable>
  );
}

async function getUrlMeta(url: string): Promise<UrlMeta> {
  try {
    return await fetchUrlMeta(url);
  } catch {
    return {
      url,
      title: url.replace(/^https?:\/\//, '').slice(0, 80),
      description: '',
      image: '',
      siteName: url.replace(/^https?:\/\//, '').split('/')[0],
      kind: 'link',
    };
  }
}

function makeTextItem(rawText: string, kind: 'note' | 'voice'): Item {
  const now = new Date().toISOString();
  return {
    id: newId(),
    kind,
    title: draftTitle(rawText),
    rawText,
    tags: [],
    createdAt: now,
    updatedAt: now,
  };
}

function makeLinkItem(meta: UrlMeta, userThought?: string): Item {
  const now = new Date().toISOString();
  return {
    id: newId(),
    kind: (meta.kind || 'link') as ItemKind,
    title: meta.title || draftTitle(meta.url),
    sourceUrl: meta.url,
    image: meta.image || undefined,
    siteName: meta.siteName || undefined,
    price: meta.price,
    brand: meta.brand,
    rawText: meta.description || undefined,
    userThought: userThought || undefined,
    tags: meta.tags?.length ? meta.tags.slice(0, 8) : meta.brand ? [meta.brand] : [],
    createdAt: now,
    updatedAt: now,
  };
}

function appendTranscript(current: string, incoming: string): string {
  const cleaned = incoming.trim();
  if (!cleaned) return current.trim();
  const existing = current.trim();
  return existing ? `${existing} ${cleaned}` : cleaned;
}

function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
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

function draftTitle(text: string): string {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  const sentence = cleaned.match(/^(.{12,90}?[.!?])(\s|$)/)?.[1];
  const base = sentence || cleaned.split(' ').slice(0, 12).join(' ');
  return base.replace(/[,.]$/, '').slice(0, 90) || 'untitled note';
}

function normalizeMetering(metering?: number): number {
  if (typeof metering !== 'number') return 0;
  return Math.max(0, Math.min(1, (metering + 60) / 60));
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
