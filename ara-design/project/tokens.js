// Design tokens for ara.
// Three palettes (ink wash · stormy morning · harbor haze), each with light + dark modes.
// One palette is "active" at a time — applyPalette() rewrites araTokens.light/.dark.

const PALETTE_DEFS = {
  // ─── INK WASH (default) ─────────────────────────────────────
  // Warm paper + slate blue + oat linen highlight. Calm, contained.
  inkwash: {
    name: 'ink wash',
    accent: '#6D8196',    // slate blue — primary action / focus
    accentDark: '#8FA3B8',// brighter slate for dark mode
    warm: '#DCD6C8',      // oat linen — neutral warm that pairs with slate
    light: {
      bg:        '#F4F2EB',  // warm paper
      bgWarm:    '#E8E3D5',
      surface:   '#FFFFFF',  // cards pop slightly brighter than paper
      surface2:  '#EBE7DC',
      surface3:  '#D8D3C5',
      border:    'rgba(42,42,42,0.07)',
      borderStrong: 'rgba(42,42,42,0.14)',
      text:      '#2A2A2A',
      textDim:   'rgba(42,42,42,0.74)',
      muted:     '#8A8884',
      subtle:    '#C8C5BC',
      placeholder: 'rgba(42,42,42,0.36)',
    },
    dark: {
      bg:        '#1B1B19',
      bgWarm:    '#23221E',
      surface:   '#252522',
      surface2:  '#2E2E2A',
      surface3:  '#393934',
      border:    'rgba(255,255,255,0.06)',
      borderStrong: 'rgba(255,255,255,0.12)',
      text:      '#F0EDE2',
      textDim:   'rgba(240,237,226,0.72)',
      muted:     '#8E8B81',
      subtle:    '#5C5A53',
      placeholder: 'rgba(240,237,226,0.34)',
    },
  },

  // ─── STORMY MORNING ─────────────────────────────────────────
  stormy: {
    name: 'stormy morning',
    accent: '#6A89A7',
    accentDark: '#88BDF2',
    warm: '#BDDDFC',
    light: {
      bg:        '#F4F7FB',
      bgWarm:    '#E8F1FA',
      surface:   '#FFFFFF',
      surface2:  '#E6ECF3',
      surface3:  '#D2DBE5',
      border:    'rgba(56,73,89,0.08)',
      borderStrong: 'rgba(56,73,89,0.16)',
      text:      '#384959',
      textDim:   'rgba(56,73,89,0.74)',
      muted:     '#7A8B9D',
      subtle:    '#B7C2CD',
      placeholder: 'rgba(56,73,89,0.36)',
    },
    dark: {
      bg:        '#1A2230',
      bgWarm:    '#212B3C',
      surface:   '#22304A',
      surface2:  '#293A55',
      surface3:  '#334767',
      border:    'rgba(189,221,252,0.08)',
      borderStrong: 'rgba(189,221,252,0.16)',
      text:      '#E8EFF7',
      textDim:   'rgba(232,239,247,0.74)',
      muted:     '#8A9CB1',
      subtle:    '#54657C',
      placeholder: 'rgba(232,239,247,0.34)',
    },
  },

  // ─── HARBOR HAZE ────────────────────────────────────────────
  harbor: {
    name: 'harbor haze',
    accent: '#5C8DC5',
    accentDark: '#90A8C2',
    warm: '#AD9E90',
    light: {
      bg:        '#F4F1ED',
      bgWarm:    '#EDE6DC',
      surface:   '#FAF8F4',
      surface2:  '#E8E3D9',
      surface3:  '#D2CBBC',
      border:    'rgba(58,56,51,0.08)',
      borderStrong: 'rgba(58,56,51,0.16)',
      text:      '#3A3833',
      textDim:   'rgba(58,56,51,0.74)',
      muted:     '#85807A',
      subtle:    '#C2BCB1',
      placeholder: 'rgba(58,56,51,0.36)',
    },
    dark: {
      bg:        '#21201D',
      bgWarm:    '#2B2925',
      surface:   '#2A2825',
      surface2:  '#33312D',
      surface3:  '#403D38',
      border:    'rgba(237,233,226,0.07)',
      borderStrong: 'rgba(237,233,226,0.14)',
      text:      '#EDE9E2',
      textDim:   'rgba(237,233,226,0.74)',
      muted:     '#8A8478',
      subtle:    '#56524B',
      placeholder: 'rgba(237,233,226,0.34)',
    },
  },
};

window.araTokens = {
  // Will be set by applyPalette below
  palette: 'inkwash',
  accent: '#6D8196',
  warm: '#DCD6C8',
  // Legacy aliases — earlier code uses .gradient, .gradientSoft, .orange.
  // We redirect them to the (calmer) solid accent so the visual language updates everywhere.
  gradient: '#6D8196',
  gradientSoft: 'rgba(109,129,150,0.13)',
  orange: '#6D8196',
  pink: '#6D8196',
  purple: '#6D8196',
  // Real soft gradient kept for a few hero moments
  dawn: 'linear-gradient(135deg, #6D8196 0%, #DCD6C8 100%)',
  dawnSoft: 'linear-gradient(135deg, rgba(109,129,150,0.18) 0%, rgba(220,214,200,0.6) 100%)',

  light: PALETTE_DEFS.inkwash.light,
  dark:  PALETTE_DEFS.inkwash.dark,

  // Type — Onest is a soft humanist grotesk (calmer than Geist).
  // Newsreader serif kept for the brand wordmark + editorial moments.
  serif: '"Newsreader", "Source Serif Pro", Georgia, serif',
  sans:  '"Onest", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
  mono:  '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace',

  // Radii
  r: { sm: 8, md: 14, lg: 20, xl: 28, pill: 9999 },
};

// Switch active palette (rewrites .light/.dark + accent + gradient aliases).
window.applyPalette = function(name) {
  const def = PALETTE_DEFS[name] || PALETTE_DEFS.inkwash;
  const t = window.araTokens;
  t.palette = name;
  t.light = def.light;
  t.dark  = def.dark;
  t.accent = def.accent;
  t.warm = def.warm;
  // Hex 8-digit alpha lookups like `${t.orange}55` still produce a valid colour.
  t.gradient = def.accent;
  t.gradientSoft = def.accent + '20';
  t.orange = def.accent;
  t.pink = def.accent;
  t.purple = def.accent;
  t.dawn = `linear-gradient(135deg, ${def.accent} 0%, ${def.warm} 100%)`;
  t.dawnSoft = `linear-gradient(135deg, ${def.accent}25 0%, ${def.warm}55 100%)`;
};

// Helper: pick palette by theme name
window.araPalette = function(theme){ return window.araTokens[theme === 'light' ? 'light' : 'dark']; };

// Initialize defaults
window.applyPalette('inkwash');

window.PALETTE_DEFS = PALETTE_DEFS;
