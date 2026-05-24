import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT, ACCENT_SOFT, FONTS } from '../theme/tokens';
import { AraIcon } from './AraMark';

interface Props {
  label?: string;
}

// "ara is thinking" — pill with a pulsing dot. Used during any AI moment.
export function AraPulse({ label = 'ara is thinking' }: Props) {
  const { p } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.85)).current;
  const lift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.14, duration: 900, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 900, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.55, duration: 900, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.85, duration: 900, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(lift, { toValue: -2, duration: 900, useNativeDriver: true }),
          Animated.timing(lift, { toValue: 0, duration: 900, useNativeDriver: true }),
        ]),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [scale, opacity, lift]);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 999,
        backgroundColor: ACCENT_SOFT,
        borderWidth: 0.5,
        borderColor: ACCENT + '40',
        alignSelf: 'flex-start',
      }}
    >
      <Animated.View
        style={{
          transform: [{ scale }, { translateY: lift }],
          opacity,
        }}
      >
        <AraIcon size={18} sw={9} color1={ACCENT} color2={p.textDim} />
      </Animated.View>
      <Text
        style={{
          fontFamily: FONTS.mono,
          fontSize: 10.5,
          color: p.textDim,
          letterSpacing: 0.3,
          textTransform: 'uppercase',
          lineHeight: 12,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
