import { Pressable, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT } from '../theme/tokens';
import { Icon, type IconName } from './Icon';

interface Props {
  active: 'home' | 'organize';
  onNav: (k: 'home' | 'organize') => void;
  onAdd: () => void;
}

// Floating pill dock at the bottom of the screen — the design's compass for the app.
// Center button is the primary "add a save" action; the surrounding buttons are nav.
export function BottomDock({ active, onNav, onAdd }: Props) {
  const { p, theme } = useTheme();
  const inactive = p.muted;
  const tab = (key: Props['active'], name: IconName) => (
    <Pressable
      key={key}
      onPress={() => onNav(key)}
      style={{
        width: 36,
        height: 36,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      hitSlop={6}
    >
      <Icon name={name} size={18} color={active === key ? p.text : inactive} />
    </Pressable>
  );
  return (
    <View
      style={{
        position: 'absolute',
        bottom: 26,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 30,
      }}
      pointerEvents="box-none"
    >
      <BlurView
        intensity={70}
        tint={theme === 'dark' ? 'dark' : 'light'}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          padding: 5,
          borderRadius: 999,
          borderWidth: 0.5,
          borderColor: p.border,
          overflow: 'hidden',
          shadowColor: '#000',
          shadowOpacity: 0.25,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
        }}
      >
        {tab('home', 'home')}
        <Pressable
          onPress={onAdd}
          style={{
            width: 44,
            height: 44,
            borderRadius: 999,
            backgroundColor: ACCENT,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: ACCENT,
            shadowOpacity: 0.4,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
          }}
          hitSlop={6}
        >
          <Icon name="plus" size={20} color="#fff" stroke={2.2} />
        </Pressable>
        {tab('organize', 'cards')}
      </BlurView>
    </View>
  );
}
