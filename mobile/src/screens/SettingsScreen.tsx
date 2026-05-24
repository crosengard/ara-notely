import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, FONTS } from '../theme/tokens';
import { useItems } from '../storage/ItemsContext';
import { Icon } from '../components/Icon';
import { AraIcon } from '../components/AraMark';
import { getBackendUrl, getInferredBackendUrl, resetBackendUrlToDetected, setBackendUrl, ping } from '../api/client';

interface Props {
  onBack: () => void;
}

// Settings — theme toggle, backend URL, library size, reset.
// The backend URL field is the critical one: Expo Go can't reach localhost,
// so the user enters their machine's LAN IP here once.

export function SettingsScreen({ onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { p, theme, toggle } = useTheme();
  const { items, reload } = useItems();
  const [url, setUrl] = useState('');
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);
  const inferredUrl = getInferredBackendUrl();

  useEffect(() => {
    getBackendUrl().then(setUrl);
  }, []);

  const checkHealth = async (overrideUrl?: string) => {
    const nextUrl = overrideUrl || url;
    if (nextUrl.trim()) await setBackendUrl(nextUrl);
    setChecking(true);
    setHealthy(null);
    const ok = await ping();
    setHealthy(ok);
    setChecking(false);
  };

  const saveUrl = async () => {
    await setBackendUrl(url);
    await checkHealth(url);
  };

  const pasteUrl = async () => {
    const text = await Clipboard.getStringAsync();
    if (text.trim()) setUrl(text.trim());
  };

  const useDetected = async () => {
    const detected = await resetBackendUrlToDetected();
    setUrl(detected);
    await checkHealth(detected);
  };

  const wipeAll = () => {
    Alert.alert('clear your mind?', 'this deletes every save. it cannot be undone.', [
      { text: 'cancel', style: 'cancel' },
      {
        text: 'clear',
        style: 'destructive',
        onPress: async () => {
          const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
          await AsyncStorage.removeItem('@ara/items');
          await reload();
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 120 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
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
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            settings
          </Text>
          <View style={{ width: 32 }} />
        </View>

        <View style={{ alignItems: 'center', marginVertical: 12 }}>
          <AraIcon size={48} />
          <Text style={{ fontFamily: FONTS.serif, fontSize: 24, color: p.text, marginTop: 12, letterSpacing: -0.4 }}>
            ara · v0.1
          </Text>
          <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: p.muted, marginTop: 4 }}>
            {items.length} saves in your mind
          </Text>
        </View>

        <Section title="appearance">
          <Row label="theme">
            <Pressable
              onPress={toggle}
              style={{
                paddingVertical: 7,
                paddingHorizontal: 14,
                borderRadius: 999,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
              }}
            >
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 12.5, color: p.text }}>
                {theme === 'dark' ? 'dark · tap to switch' : 'light · tap to switch'}
              </Text>
            </Pressable>
          </Row>
        </Section>

        <Section title="ai backend">
          <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: p.muted, marginBottom: 10, lineHeight: 18 }}>
            Expo Go on your phone can&apos;t reach localhost. Use your Mac&apos;s LAN IP — shown in the backend startup log (e.g. http://192.168.1.42:4000).
          </Text>
          <View
            style={{
              padding: 12,
              borderRadius: 12,
              backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)',
              borderWidth: 0.5,
              borderColor: p.border,
              marginBottom: 10,
            }}
          >
            <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: p.muted, letterSpacing: 0.3, textTransform: 'uppercase', marginBottom: 5 }}>
              when preview is running
            </Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: p.textDim, lineHeight: 18 }}>
              Copy the LAN URL printed by the backend, paste it here, then tap save & test. Include the port :4000.
            </Text>
          </View>
          <TextInput
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="http://192.168.1.x:4000"
            placeholderTextColor={p.placeholder}
            style={{
              padding: 12,
              borderRadius: 12,
              backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#fff',
              borderWidth: 0.5,
              borderColor: p.border,
              fontFamily: FONTS.mono,
              fontSize: 13,
              color: p.text,
            }}
          />
          {inferredUrl ? (
            <Pressable
              onPress={useDetected}
              style={{
                marginTop: 8,
                padding: 10,
                borderRadius: 10,
                backgroundColor: theme === 'dark' ? 'rgba(109,129,150,0.16)' : 'rgba(109,129,150,0.12)',
                borderWidth: 0.5,
                borderColor: 'rgba(109,129,150,0.28)',
              }}
            >
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10.5, color: ACCENT }}>
                use detected backend: {inferredUrl}
              </Text>
            </Pressable>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Pressable
              onPress={saveUrl}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 22,
                backgroundColor: ACCENT,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontFamily: FONTS.sansSemibold, fontSize: 13, color: '#fff' }}>save & test</Text>
            </Pressable>
            <Pressable
              onPress={() => checkHealth()}
              style={{
                paddingHorizontal: 16,
                height: 44,
                borderRadius: 22,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: p.text }}>ping</Text>
            </Pressable>
            <Pressable
              onPress={pasteUrl}
              style={{
                paddingHorizontal: 16,
                height: 44,
                borderRadius: 22,
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: p.text }}>paste</Text>
            </Pressable>
          </View>
          {checking ? (
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: p.muted, marginTop: 10 }}>checking…</Text>
          ) : healthy === true ? (
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: '#5fa86e', marginTop: 10 }}>
              ✓ backend reachable
            </Text>
          ) : healthy === false ? (
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: '#c25a55', marginTop: 10 }}>
              × can&apos;t reach backend — check IP + that npm run dev is running
            </Text>
          ) : null}
        </Section>

        <Section title="danger zone">
          <Pressable
            onPress={wipeAll}
            style={{
              padding: 14,
              borderRadius: 12,
              backgroundColor: theme === 'dark' ? 'rgba(194,90,85,0.1)' : 'rgba(194,90,85,0.08)',
              borderWidth: 0.5,
              borderColor: 'rgba(194,90,85,0.3)',
            }}
          >
            <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: '#c25a55' }}>clear all saves</Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 11, color: p.muted, marginTop: 2 }}>
              removes everything from local storage.
            </Text>
          </Pressable>
        </Section>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { p } = useTheme();
  return (
    <View style={{ marginBottom: 28 }}>
      <Text
        style={{
          fontFamily: FONTS.mono,
          fontSize: 9.5,
          color: p.muted,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
          marginBottom: 10,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  const { p } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 14,
        borderRadius: 12,
        backgroundColor: 'transparent',
        borderWidth: 0.5,
        borderColor: p.border,
        marginBottom: 8,
      }}
    >
      <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13.5, color: p.text }}>{label}</Text>
      {children}
    </View>
  );
}
