import { View, Text, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONTS } from '../theme/tokens';

interface Props {
  caption?: string;
  height?: number;
  hue?: number;
  imageUrl?: string;
  resizeMode?: 'cover' | 'contain';
  imageScale?: number;
}

// Striped gradient image stand-in — derived from the design's <Placeholder>.
// When `imageUrl` is provided we render that instead, with the same caption pill.
// oklch isn't supported by RN, so we approximate the design's hue-based colors
// in HSL — close enough that the warm "stormy paper" feel translates.
export function Placeholder({ caption, height = 200, hue = 24, imageUrl, resizeMode = 'cover', imageScale = 1 }: Props) {
  const c1 = `hsl(${hue}, 30%, 50%)`;
  const c2 = `hsl(${(hue + 30) % 360}, 30%, 30%)`;
  return (
    <View style={{ width: '100%', height, overflow: 'hidden', position: 'relative' }}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={{ width: '100%', height, transform: [{ scale: imageScale }] }}
          resizeMode={resizeMode}
        />
      ) : (
        <LinearGradient
          colors={[c1, c2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: '100%', height }}
        />
      )}
      {caption ? (
        <View
          style={{
            position: 'absolute',
            bottom: 10,
            left: 10,
            paddingVertical: 3,
            paddingHorizontal: 7,
            borderRadius: 4,
            backgroundColor: 'rgba(0,0,0,0.42)',
            maxWidth: '90%',
          }}
        >
          <Text
            numberOfLines={1}
            style={{
              fontFamily: FONTS.mono,
              fontSize: 9,
              letterSpacing: 0.5,
              color: 'rgba(255,255,255,0.85)',
              textTransform: 'uppercase',
            }}
          >
            {caption}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
