import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/tokens';

export function Divider({ label }: { label?: string }) {
  const { p } = useTheme();
  if (!label) {
    return <View style={{ height: 0.5, backgroundColor: p.border, width: '100%' }} />;
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ height: 0.5, backgroundColor: p.border, flex: 1 }} />
      <Text
        style={{
          fontFamily: FONTS.mono,
          fontSize: 9.5,
          letterSpacing: 0.6,
          textTransform: 'uppercase',
          color: p.muted,
        }}
      >
        {label}
      </Text>
      <View style={{ height: 0.5, backgroundColor: p.border, flex: 1 }} />
    </View>
  );
}
