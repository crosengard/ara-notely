import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AudioModule, RecordingPresets, setAudioModeAsync, setIsAudioActiveAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, ACCENT_SOFT, FONTS } from '../theme/tokens';
import { useItems } from '../storage/ItemsContext';
import { AraPulse } from '../components/AraPulse';
import { Waveform } from '../components/Waveform';
import { Icon } from '../components/Icon';
import { SourceBadge } from '../components/SourceBadge';
import { Chip } from '../components/Chip';
import { transcribeAudio, generateNote, getBackendUrl, getInferredBackendUrl } from '../api/client';
import { newId } from '../storage/items';
import { actionableTodos } from '../utils/todos';
import type { Item } from '../types';

interface Props {
  onClose: () => void;
  onSaved: (item: Item) => void;
}

type Step = 'idle' | 'recording' | 'transcribing' | 'review' | 'note' | 'permission';

const RECORDING_OPTIONS = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};

export function VoiceScreen({ onClose, onSaved }: Props) {
  const insets = useSafeAreaInsets();
  const { p, theme } = useTheme();
  const { upsertItem } = useItems();

  const recorder = useAudioRecorder(RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, 250);
  const [step, setStep] = useState<Step>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [savedItem, setSavedItem] = useState<Item | null>(null);
  const savedTodos = actionableTodos(savedItem?.smart?.todos || [], savedItem || undefined);

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const micLevel = normalizeMetering(recorderState.metering);

  // Mic permission is requested up front, but recording starts only when the user taps.
  useEffect(() => {
    let mounted = true;
    (async () => {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!mounted) return;
      if (!status.granted) {
        setStep('permission');
        return;
      }
      await setIsAudioActiveAsync(true);
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      setStep('idle');
    })();
    return () => {
      mounted = false;
      if (tickRef.current) clearInterval(tickRef.current);
      recorder.stop().catch(() => {});
      setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pulsing ring around the stop button while recording.
  useEffect(() => {
    if (step !== 'recording') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.25, duration: 1000, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [step, pulseAnim]);

  const startRecording = async () => {
    try {
      if (tickRef.current) clearInterval(tickRef.current);
      setElapsed(0);
      setTranscript('');
      await setIsAudioActiveAsync(true);
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setStep('recording');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      tickRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } catch (err) {
      Alert.alert('recording failed', err instanceof Error ? err.message : String(err));
    }
  };

  const stopAndTranscribe = async () => {
    const actualElapsed = Math.max(elapsed, Math.floor((recorderState.durationMillis || 0) / 1000));
    if ((recorderState.durationMillis || actualElapsed * 1000) < 1200) {
      const liveStatus = recorder.getStatus();
      if ((liveStatus.durationMillis || actualElapsed * 1000) < 1200) {
        Alert.alert('keep talking a moment', 'record for at least one second, then tap stop.');
        return;
      }
    }
    if (tickRef.current) clearInterval(tickRef.current);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setStep('transcribing');
    try {
      await recorder.stop();
      const stoppedStatus = recorder.getStatus();
      await new Promise((resolve) => setTimeout(resolve, 500));
      const finalStatus = recorder.getStatus();
      await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      const uri = finalStatus.url || stoppedStatus.url || recorder.uri || recorderState.url;
      if (!uri) {
        Alert.alert('no audio', 'recording failed — try again');
        onClose();
        return;
      }
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists || (fileInfo.size ?? 0) < 1024) {
        Alert.alert(
          'recording was empty',
          `ara could not capture audio from the mic. size: ${fileInfo.exists ? fileInfo.size ?? 0 : 0} bytes`,
        );
        setElapsed(0);
        setStep('idle');
        return;
      }
      console.log('[voice] uploading recording', { uri, bytes: fileInfo.size, durationMillis: finalStatus.durationMillis || stoppedStatus.durationMillis });
      const r = await transcribeAudio(uri);
      setTranscript(r.text);
      setElapsed(Math.max(actualElapsed, Math.round(r.durationSec || actualElapsed)));
      setStep('review');
    } catch (err) {
      const configured = await getBackendUrl().catch(() => '');
      const inferred = getInferredBackendUrl();
      Alert.alert(
        'transcription failed',
        `${err instanceof Error ? err.message : String(err)}\n\nbackend: ${configured || inferred || 'not detected'}`,
      );
      setElapsed(0);
      setStep('idle');
    }
  };

  const cancel = async () => {
    if (tickRef.current) clearInterval(tickRef.current);
    await recorder.stop().catch(() => {});
    await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    onClose();
  };

  const saveVoiceNote = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const now = new Date().toISOString();
    const item: Item = {
      id: newId(),
      kind: 'voice',
      title: transcript.slice(0, 60),
      rawText: transcript,
      durationSec: Math.max(elapsed, Math.round(recorderState.durationMillis / 1000)),
      voiceActions: ['note'],
      tags: [],
      createdAt: now,
      updatedAt: now,
    };
    setSavedItem(item);
    await upsertItem(item);
    setStep('note');

    // Background: generate structured smart note from the transcript.
    generateNote({
      sourceKind: 'voice',
      rawText: transcript,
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
        setSavedItem(updated);
      })
      .catch(() => {});
  };

  const recordAgain = async () => {
    setTranscript('');
    setElapsed(0);
    setStep('idle');
  };

  const toggleSavedTodo = async (index: number) => {
    if (!savedItem?.smart) return;
    Haptics.selectionAsync();
    const todos = savedItem.smart.todos.map((todo, i) => (i === index ? { ...todo, done: !todo.done } : todo));
    const updated: Item = {
      ...savedItem,
      smart: { ...savedItem.smart, todos },
      updatedAt: new Date().toISOString(),
    };
    setSavedItem(updated);
    await upsertItem(updated);
  };

  if (step === 'permission') {
    return (
      <View style={{ flex: 1, backgroundColor: p.bg, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <Text style={{ fontFamily: FONTS.serif, fontSize: 24, color: p.text, marginBottom: 12, textAlign: 'center' }}>
          ara needs mic access.
        </Text>
        <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: p.textDim, textAlign: 'center', lineHeight: 20, marginBottom: 24 }}>
          enable microphone in iOS settings, then come back.
        </Text>
        <Pressable
          onPress={onClose}
          style={{ paddingVertical: 12, paddingHorizontal: 22, borderRadius: 999, backgroundColor: ACCENT }}
        >
          <Text style={{ fontFamily: FONTS.sansSemibold, fontSize: 14, color: '#fff' }}>okay</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingTop: insets.top }}>
      {/* ambient bloom */}
      <LinearGradient
        colors={[ACCENT + '00', ACCENT + '25']}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 360 }}
      />

      {(step === 'idle' || step === 'recording') && (
        <View style={{ flex: 1 }}>
          {/* top */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 22,
              paddingTop: 8,
            }}
          >
            <Pressable onPress={cancel} hitSlop={8}>
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 14, color: p.muted }}>cancel</Text>
            </Pressable>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: step === 'recording' ? '#FF5247' : p.borderStrong,
                  shadowColor: '#FF5247',
                  shadowOpacity: step === 'recording' ? 1 : 0,
                  shadowRadius: 6,
                }}
              />
              <Text style={{ fontFamily: FONTS.monoMedium, fontSize: 14, color: p.text, letterSpacing: 0.5 }}>
                {formatTime(elapsed)}
              </Text>
            </View>
            <Pressable onPress={step === 'recording' ? stopAndTranscribe : startRecording} hitSlop={8}>
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 14, color: p.textDim }}>
                {step === 'recording' ? 'done' : 'start'}
              </Text>
            </Pressable>
          </View>

          <View style={{ paddingHorizontal: 22, paddingTop: 56 }}>
            <AraPulse label={step === 'recording' ? 'ara is listening' : 'ready to listen'} />
            <Text style={{ fontFamily: FONTS.serif, fontSize: 30, color: p.text, letterSpacing: -0.8, lineHeight: 32, marginTop: 14 }}>
              {step === 'recording' ? "say what's on\nyour mind." : 'tap start,\nthen speak.'}
            </Text>
          </View>

          <View style={{ flex: 1, paddingHorizontal: 22, paddingTop: 32 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 12 }}>
              {step === 'recording' ? 'recording' : 'not recording'}
            </Text>
            <Text style={{ fontFamily: FONTS.serif, fontSize: 19, color: p.text, lineHeight: 27, letterSpacing: -0.2 }}>
              {step === 'recording'
                ? 'ara is hearing you. the waveform moves with your voice.'
                : 'tap start. speak normally; ara will show the mic level live.'}
            </Text>
            {step === 'recording' ? (
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.4, textTransform: 'uppercase', marginTop: 16 }}>
                mic level · {Math.round(micLevel * 100)}%
              </Text>
            ) : null}
          </View>

          {/* waveform */}
          <View style={{ paddingHorizontal: 22, marginBottom: 32 }}>
            <Waveform width={330} height={48} played={Math.min(1, elapsed / 60)} level={step === 'recording' ? micLevel : undefined} />
          </View>

          {/* controls */}
          <View
            style={{
              paddingBottom: insets.bottom + 36,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 22,
            }}
          >
            <Pressable
              onPress={cancel}
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="trash" size={20} color={p.textDim} />
            </Pressable>

            <Pressable onPress={step === 'recording' ? stopAndTranscribe : startRecording}>
              <View
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: 44,
                  backgroundColor: ACCENT,
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: ACCENT,
                  shadowOpacity: 0.46,
                  shadowRadius: 24,
                  shadowOffset: { width: 0, height: 14 },
                }}
                >
                {step === 'recording' ? (
                  <Animated.View
                    style={{
                      position: 'absolute',
                      top: -8,
                      bottom: -8,
                      left: -8,
                      right: -8,
                      borderRadius: 999,
                      borderWidth: 1.5,
                      borderColor: ACCENT + '55',
                      transform: [{ scale: pulseAnim }],
                    }}
                  />
                ) : null}
                {step === 'recording' ? (
                  <View style={{ width: 28, height: 28, borderRadius: 6, backgroundColor: '#fff' }} />
                ) : (
                  <Icon name="mic" size={34} color="#fff" stroke={2.2} />
                )}
              </View>
            </Pressable>

            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="waveform" size={19} color={p.textDim} />
            </View>
          </View>
        </View>
      )}

      {step === 'transcribing' && (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <AraPulse label="ara is transcribing" />
          <Text style={{ fontFamily: FONTS.serif, fontSize: 26, color: p.text, marginTop: 24, textAlign: 'center', letterSpacing: -0.6 }}>
            listening back to what{'\n'}you just said…
          </Text>
        </View>
      )}

      {step === 'review' && (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 80 }}>
          {/* summary card */}
          <View
            style={{
              padding: 14,
              borderRadius: 16,
              backgroundColor: p.surface,
              borderWidth: 0.5,
              borderColor: p.border,
              marginBottom: 22,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <SourceBadge kind="voice" />
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>
                {formatTime(elapsed)} · transcribed
              </Text>
            </View>
            <Waveform width={310} height={22} color={p.muted} played={0} />
            <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: p.textDim, lineHeight: 18, marginTop: 10, letterSpacing: -0.05 }}>
              <Text style={{ color: p.muted, fontFamily: FONTS.mono, fontSize: 9.5, letterSpacing: 0.4, textTransform: 'uppercase' }}>transcript · </Text>
              {transcript}
            </Text>
          </View>

          <Text style={{ fontFamily: FONTS.serif, fontSize: 28, color: p.text, letterSpacing: -0.7, lineHeight: 30, marginBottom: 6 }}>
            save this{'\n'}voice note?
          </Text>
          <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: p.textDim, lineHeight: 19, marginBottom: 18 }}>
            Ara will keep the transcript, write a concise summary, add tags, and put any to-dos inside the note where you can check them off.
          </Text>

          <Pressable
            onPress={saveVoiceNote}
            style={{
              marginTop: 24,
              height: 52,
              borderRadius: 26,
              backgroundColor: ACCENT,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              shadowColor: ACCENT,
              shadowOpacity: 0.33,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: 8 },
            }}
          >
            <Text style={{ fontFamily: FONTS.sansSemibold, fontSize: 15, color: '#fff' }}>
              write the note
            </Text>
            <Icon name="sparkle" size={16} color="#fff" />
          </Pressable>
          <Pressable onPress={recordAgain} style={{ alignItems: 'center', paddingVertical: 18 }}>
            <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: p.textDim }}>record again</Text>
          </Pressable>
        </ScrollView>
      )}

      {step === 'note' && savedItem && (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 80, paddingTop: 8 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 18,
            }}
          >
            <Pressable onPress={() => onSaved(savedItem)} hitSlop={8}>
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
            <SourceBadge kind="voice" />
            <View style={{ width: 32 }} />
          </View>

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
              marginBottom: 18,
            }}
          >
            <View style={{ width: 32, height: 32, borderRadius: 999, backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="play" size={13} color="#fff" />
            </View>
            <Waveform width={170} height={20} played={0} />
            <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: p.muted, marginLeft: 'auto' }}>{formatTime(elapsed)}</Text>
          </View>

          <Text style={{ fontFamily: FONTS.serif, fontSize: 26, color: p.text, letterSpacing: -0.6, lineHeight: 29, marginBottom: 4 }}>
            {savedItem.smart?.title || savedItem.title || 'voice note'}
          </Text>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 18 }}>
            voice memo · {new Date(savedItem.createdAt).toLocaleString()}
          </Text>

          {savedItem.smart?.highlights?.length ? (
            <>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
                the idea
              </Text>
              <View style={{ gap: 7, marginBottom: 18 }}>
                {savedItem.smart.highlights.map((h, i) => (
                  <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                    <View style={{ width: 5, height: 5, borderRadius: 999, marginTop: 8, backgroundColor: ACCENT }} />
                    <Text style={{ fontFamily: FONTS.sans, fontSize: 13.5, color: p.text, lineHeight: 19, flex: 1, letterSpacing: -0.05 }}>
                      {h}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <AraPulse label="ara is writing the note" />
          )}

          {savedTodos.length ? (
            <>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 12, marginBottom: 8 }}>
                to do · {savedTodos.length}
              </Text>
              <View style={{ gap: 6, marginBottom: 18 }}>
                {savedTodos.map((t) => (
                  <Pressable
                    key={t.originalIndex}
                    onPress={() => toggleSavedTodo(t.originalIndex)}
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
                        lineHeight: 17,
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
            </>
          ) : null}

          {savedItem.smart?.tags?.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {savedItem.smart.tags.map((t) => (
                <Chip key={t} size="sm">{t}</Chip>
              ))}
            </View>
          ) : null}

          <Pressable
            onPress={() => onSaved(savedItem)}
            style={{
              marginTop: 32,
              height: 48,
              borderRadius: 24,
              backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 14, color: p.text }}>back to library</Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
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

function normalizeMetering(metering?: number): number {
  if (typeof metering !== 'number' || !Number.isFinite(metering)) return 0;
  // iOS metering is usually decibels, with silence near -160 and loud input near 0.
  if (metering <= 0) return Math.max(0, Math.min(1, (metering + 60) / 60));
  return Math.max(0, Math.min(1, metering));
}
