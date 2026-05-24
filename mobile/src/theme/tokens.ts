// Design tokens — port of ara-design/project/tokens.js, ink wash palette only.
// Light + dark variants. The token set names match the source so component
// styling reads identically to the prototype.

export type ThemeName = 'light' | 'dark';

export interface Palette {
  bg: string;
  bgWarm: string;
  surface: string;
  surface2: string;
  surface3: string;
  border: string;
  borderStrong: string;
  text: string;
  textDim: string;
  muted: string;
  subtle: string;
  placeholder: string;
}

export const PALETTES: Record<ThemeName, Palette> = {
  light: {
    bg: '#F4F2EB',
    bgWarm: '#E8E3D5',
    surface: '#FFFFFF',
    surface2: '#EBE7DC',
    surface3: '#D8D3C5',
    border: 'rgba(42,42,42,0.07)',
    borderStrong: 'rgba(42,42,42,0.14)',
    text: '#2A2A2A',
    textDim: 'rgba(42,42,42,0.74)',
    muted: '#8A8884',
    subtle: '#C8C5BC',
    placeholder: 'rgba(42,42,42,0.36)',
  },
  dark: {
    bg: '#1B1B19',
    bgWarm: '#23221E',
    surface: '#252522',
    surface2: '#2E2E2A',
    surface3: '#393934',
    border: 'rgba(255,255,255,0.06)',
    borderStrong: 'rgba(255,255,255,0.12)',
    text: '#F0EDE2',
    textDim: 'rgba(240,237,226,0.72)',
    muted: '#8E8B81',
    subtle: '#5C5A53',
    placeholder: 'rgba(240,237,226,0.34)',
  },
};

// Brand colors that don't change with theme. Slate blue + oat linen.
export const ACCENT = '#6D8196';
export const WARM = '#DCD6C8';
// 8-digit hex suffixes (e.g. `${ACCENT}55`) work everywhere in RN style.
export const ACCENT_SOFT = '#6D819620'; // 12.5% alpha
export const ACCENT_GLOW = '#6D8196AA'; // for shadow / glow

export const RADII = { sm: 8, md: 14, lg: 20, xl: 28, pill: 9999 } as const;

// Font family aliases. These names are registered in App.tsx via expo-font;
// keeping a single constant per role means screens never hardcode font names.
export const FONTS = {
  serif: 'Newsreader_400Regular',
  serifItalic: 'Newsreader_400Regular_Italic',
  serifMedium: 'Newsreader_500Medium',
  sans: 'Onest_400Regular',
  sansMedium: 'Onest_500Medium',
  sansSemibold: 'Onest_600SemiBold',
  mono: 'GeistMono_400Regular',
  monoMedium: 'GeistMono_500Medium',
} as const;
