import { useState } from 'react';
import { NavigationContainer, useNavigation, type NavigationProp } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { HomeScreen } from '../screens/HomeScreen';
import { CaptureScreen } from '../screens/CaptureScreen';
import { VoiceScreen } from '../screens/VoiceScreen';
import { DetailScreen } from '../screens/DetailScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { OrganizeScreen } from '../screens/OrganizeScreen';
import { SpaceDetailScreen } from '../screens/SpaceDetailScreen';
import { BottomDock } from '../components/BottomDock';
import type { Item } from '../types';

type Routes = {
  Main: undefined;
  Capture: undefined;
  Voice: undefined;
  Detail: { item: Item };
  SpaceDetail: { spaceKey: string };
  Settings: undefined;
  Organize: { initialTab?: 'spaces' | 'loops' } | undefined;
};

const Stack = createNativeStackNavigator<Routes>();

function MainWithDock() {
  const nav = useNavigation<NavigationProp<Routes>>();
  const [active, setActive] = useState<'home' | 'organize'>('home');
  const [organizeInitialTab, setOrganizeInitialTab] = useState<'spaces' | 'loops'>('spaces');

  const showOrganize = (initialTab: 'spaces' | 'loops' = 'spaces') => {
    setOrganizeInitialTab(initialTab);
    setActive('organize');
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, display: active === 'home' ? 'flex' : 'none' }}>
        <HomeScreen
          onItem={(it) => nav.navigate('Detail', { item: it })}
          onSpace={(spaceKey) => nav.navigate('SpaceDetail', { spaceKey })}
          onOpenSpaces={() => showOrganize('spaces')}
          onAdd={() => nav.navigate('Capture')}
          onSettings={() => nav.navigate('Settings')}
        />
      </View>
      <View style={{ flex: 1, display: active === 'organize' ? 'flex' : 'none' }}>
        <OrganizeScreen
          onBack={() => setActive('home')}
          onItem={(it) => nav.navigate('Detail', { item: it })}
          onSpace={(spaceKey) => nav.navigate('SpaceDetail', { spaceKey })}
          initialTab={organizeInitialTab}
        />
      </View>
      <BottomDock active={active} onNav={setActive} onAdd={() => nav.navigate('Capture')} />
    </View>
  );
}

function CaptureRoute() {
  const nav = useNavigation<NavigationProp<Routes>>();
  return <CaptureScreen onClose={() => nav.goBack()} />;
}

function VoiceRoute() {
  const nav = useNavigation<NavigationProp<Routes>>();
  return (
    <VoiceScreen
      onClose={() => nav.goBack()}
      onSaved={(it) => {
        nav.goBack();
        nav.navigate('Detail', { item: it });
      }}
    />
  );
}

function DetailRoute({ route }: { route: { params: { item: Item } } }) {
  const nav = useNavigation<NavigationProp<Routes>>();
  return <DetailScreen item={route.params.item} onBack={() => nav.goBack()} />;
}

function SpaceDetailRoute({ route }: { route: { params: { spaceKey: string } } }) {
  const nav = useNavigation<NavigationProp<Routes>>();
  return (
    <SpaceDetailScreen
      spaceKey={route.params.spaceKey}
      onBack={() => nav.goBack()}
      onItem={(it) => nav.navigate('Detail', { item: it })}
    />
  );
}

function SettingsRoute() {
  const nav = useNavigation<NavigationProp<Routes>>();
  return <SettingsScreen onBack={() => nav.goBack()} />;
}

export function Root() {
  const { p, theme } = useTheme();
  return (
    <NavigationContainer
      theme={{
        dark: theme === 'dark',
        colors: {
          primary: '#6D8196',
          background: p.bg,
          card: p.surface,
          text: p.text,
          border: p.border,
          notification: p.text,
        },
        // Required by recent @react-navigation versions
        fonts: {
          regular: { fontFamily: 'System', fontWeight: '400' },
          medium: { fontFamily: 'System', fontWeight: '500' },
          bold: { fontFamily: 'System', fontWeight: '700' },
          heavy: { fontFamily: 'System', fontWeight: '800' },
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: p.bg } }}>
        <Stack.Screen name="Main" component={MainWithDock} />
        <Stack.Screen name="Capture" component={CaptureRoute} options={{ presentation: 'modal' }} />
        <Stack.Screen name="Voice" component={VoiceRoute} options={{ presentation: 'modal' }} />
        <Stack.Screen name="Detail" component={DetailRoute} />
        <Stack.Screen name="SpaceDetail" component={SpaceDetailRoute} />
        <Stack.Screen name="Settings" component={SettingsRoute} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
