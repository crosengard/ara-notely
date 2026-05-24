import { View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Placeholder } from './Placeholder';
import type { Item } from '../types';

interface Props {
  image?: string;
  items: Item[];
  height: number;
  spaceKey: string;
}

export function SpaceCover({ image, items, height, spaceKey }: Props) {
  const { p, theme } = useTheme();

  if (image) {
    return <Placeholder caption="" height={height} imageUrl={image} hue={hueFor(spaceKey)} resizeMode="cover" />;
  }

  return (
    <View style={{ height, backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
      {items.slice(0, 3).map((item, index) => (
        <View
          key={`${spaceKey}-${item.id}-${index}`}
          style={{
            position: 'absolute',
            top: 12 + index * 4,
            left: 12 + index * 8,
            right: 12 - index * 8,
            bottom: 12 - index * 4,
            borderRadius: 8,
            overflow: 'hidden',
            borderWidth: 0.5,
            borderColor: p.border,
            transform: [{ rotate: `${(index - 1) * 1.5}deg` }],
          }}
        >
          <Placeholder caption="" height={height} imageUrl={item.image} hue={(item.id.length * 37 + index * 28) % 360} />
        </View>
      ))}
    </View>
  );
}

function hueFor(value: string): number {
  return value.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
}
