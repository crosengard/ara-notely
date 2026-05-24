import { useFonts as useOnest, Onest_400Regular, Onest_500Medium, Onest_600SemiBold } from '@expo-google-fonts/onest';
import {
  Newsreader_400Regular,
  Newsreader_400Regular_Italic,
  Newsreader_500Medium,
} from '@expo-google-fonts/newsreader';
import { GeistMono_400Regular, GeistMono_500Medium } from '@expo-google-fonts/geist-mono';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, Text } from 'react-native';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { ItemsProvider } from './src/storage/ItemsContext';
import { Root } from './src/navigation/Root';

function Shell() {
  const { theme } = useTheme();
  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Root />
    </>
  );
}

export default function App() {
  const [loaded] = useOnest({
    Onest_400Regular,
    Onest_500Medium,
    Onest_600SemiBold,
    Newsreader_400Regular,
    Newsreader_400Regular_Italic,
    Newsreader_500Medium,
    GeistMono_400Regular,
    GeistMono_500Medium,
  });

  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F4F2EB' }}>
        <Text style={{ fontSize: 24, color: 'rgba(42,42,42,0.5)' }}>ara</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ItemsProvider>
            <Shell />
          </ItemsProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
