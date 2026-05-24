import Svg, { Path, Circle, Rect } from 'react-native-svg';

// Inline-SVG icon set — paths taken verbatim from the design's shared.jsx.
// `name` selects which path(s) to render. Stroke width and color are uniform
// across the icon set so they read as one family.

export type IconName =
  | 'search' | 'plus' | 'mic' | 'share' | 'arrow' | 'arrowUp' | 'bookmark'
  | 'sparkle' | 'close' | 'chevron' | 'chevronD' | 'play' | 'pause' | 'grid'
  | 'list' | 'settings' | 'bell' | 'cal' | 'check' | 'trash' | 'edit'
  | 'quote' | 'waveform' | 'folder' | 'book' | 'home' | 'cards';

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  stroke?: number;
}

export function Icon({ name, size = 18, color = '#000', stroke = 1.6 }: Props) {
  const common = {
    fill: 'none' as const,
    stroke: color,
    strokeWidth: stroke,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {renderPaths(name, color, common)}
    </Svg>
  );
}

function renderPaths(name: IconName, color: string, common: object) {
  switch (name) {
    case 'search':
      return <>
        <Circle cx="11" cy="11" r="7" {...common} />
        <Path d="M20 20l-3.5-3.5" {...common} />
      </>;
    case 'plus':
      return <Path d="M12 5v14M5 12h14" {...common} />;
    case 'mic':
      return <>
        <Rect x="9" y="3" width="6" height="12" rx="3" {...common} />
        <Path d="M5 11a7 7 0 0014 0M12 18v3" {...common} />
      </>;
    case 'share':
      return <Path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 002 2h10a2 2 0 002-2v-5" {...common} />;
    case 'arrow':
      return <Path d="M5 12h14M13 6l6 6-6 6" {...common} />;
    case 'arrowUp':
      return <Path d="M12 19V5M6 11l6-6 6 6" {...common} />;
    case 'bookmark':
      return <Path d="M6 3h12v18l-6-4-6 4z" {...common} />;
    case 'sparkle':
      return <Path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" {...common} />;
    case 'close':
      return <Path d="M6 6l12 12M18 6L6 18" {...common} />;
    case 'chevron':
      return <Path d="M9 6l6 6-6 6" {...common} />;
    case 'chevronD':
      return <Path d="M6 9l6 6 6-6" {...common} />;
    case 'play':
      return <Path d="M7 4l13 8-13 8z" fill={color} />;
    case 'pause':
      return <>
        <Rect x="6" y="4" width="4" height="16" fill={color} />
        <Rect x="14" y="4" width="4" height="16" fill={color} />
      </>;
    case 'grid':
      return <>
        <Rect x="3" y="3" width="7" height="7" rx="1" {...common} />
        <Rect x="14" y="3" width="7" height="7" rx="1" {...common} />
        <Rect x="3" y="14" width="7" height="7" rx="1" {...common} />
        <Rect x="14" y="14" width="7" height="7" rx="1" {...common} />
      </>;
    case 'list':
      return <Path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" {...common} />;
    case 'settings':
      return <>
        <Circle cx="12" cy="12" r="3" {...common} />
        <Path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" {...common} />
      </>;
    case 'bell':
      return <Path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 003.4 0" {...common} />;
    case 'cal':
      return <>
        <Rect x="3" y="5" width="18" height="16" rx="2" {...common} />
        <Path d="M16 3v4M8 3v4M3 11h18" {...common} />
      </>;
    case 'check':
      return <Path d="M4 12l5 5 11-11" {...common} />;
    case 'trash':
      return <Path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M5 6l1 14a2 2 0 002 2h8a2 2 0 002-2l1-14" {...common} />;
    case 'edit':
      return <Path d="M12 20h9M16.5 3.5a2.12 2.12 0 113 3L7 19l-4 1 1-4z" {...common} />;
    case 'quote':
      return <Path d="M7 7h4v4H7zM7 11s0 4 4 4M13 7h4v4h-4zM13 11s0 4 4 4" {...common} />;
    case 'waveform':
      return <Path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 12h2" {...common} />;
    case 'folder':
      return <Path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z" {...common} />;
    case 'book':
      return <Path d="M4 4a2 2 0 012-2h13v20H6a2 2 0 01-2-2zM4 18a2 2 0 012-2h13" {...common} />;
    case 'home':
      return <Path d="M3 11l9-8 9 8M5 10v10h14V10" {...common} />;
    case 'cards':
      return <>
        <Rect x="3" y="6" width="13" height="14" rx="2" {...common} />
        <Path d="M8 3h12v14" {...common} />
      </>;
    default:
      return null;
  }
}
