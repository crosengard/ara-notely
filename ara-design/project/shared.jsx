// shared.jsx — small atoms used across every screen.
// All accept `theme` ('dark'|'light') so an artboard can render either.

const T = () => window.araTokens;
const P = (theme) => window.araPalette(theme);

// ─────────────────────────────────────────────────────────────
// Source badge — tiny mono pill in card corner.
// Icons are inline SVGs (uniform 10x10 box) so alignment is consistent.
// ─────────────────────────────────────────────────────────────
const _BADGE_SVG = {
  youtube: <svg width="9" height="9" viewBox="0 0 10 10"><path d="M2.2 1.2L8.2 5L2.2 8.8Z" fill="currentColor"/></svg>,
  article: <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M1.5 2.2H8.5M1.5 5H8.5M1.5 7.8H6"/></svg>,
  image:   <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1"><rect x="1.2" y="1.5" width="7.6" height="7" rx="0.5"/><circle cx="3.5" cy="4" r="0.7" fill="currentColor"/><path d="M1.5 7L4 5L8.5 8"/></svg>,
  voice:   <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><rect x="3.6" y="1.2" width="2.8" height="4.6" rx="1.4" fill="currentColor" stroke="none"/><path d="M2 5C2 6.5 3.4 7.6 5 7.6S8 6.5 8 5M5 7.6V9"/></svg>,
  note:    <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"><path d="M1.5 8.5L2.2 6.4L6.6 2L8 3.4L3.6 7.8L1.5 8.5Z"/></svg>,
  product: <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round"><path d="M2 3.2H8L7.5 8.6H2.5L2 3.2Z"/><path d="M3.6 3.2V2.4A1.4 1.4 0 016.4 2.4V3.2" strokeLinecap="round"/></svg>,
  tweet:   <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round"><path d="M1.5 4C1.5 2.4 2.4 1.5 4 1.5H6C7.6 1.5 8.5 2.4 8.5 4V4.8C8.5 6.4 7.6 7.4 6 7.4H4.4L2.4 8.8V7.2C1.8 6.8 1.5 6.2 1.5 5V4Z"/></svg>,
  link:    <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7L7 3M7 3H4M7 3V6"/></svg>,
  podcast: <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.1"><circle cx="5" cy="5" r="3.8"/><circle cx="5" cy="5" r="1.4" fill="currentColor"/></svg>,
  pdf:     <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.1"><rect x="2.2" y="1.2" width="5.6" height="7.6" rx="0.4"/><path d="M3.6 3.6H6.4M3.6 5.2H6.4M3.6 6.8H5.4" strokeLinecap="round"/></svg>,
};
function SourceBadge({ kind = 'link', theme = 'dark', dim = false }) {
  const p = P(theme);
  const labels = {
    youtube: 'youtube', article: 'article', image: 'image', voice: 'voice',
    note: 'note', product: 'product', tweet: 'post', link: 'link',
    podcast: 'podcast', pdf: 'pdf',
  };
  const label = labels[kind] || kind;
  const fg = dim ? p.muted : p.textDim;
  const bg = theme === 'dark' ? 'rgba(12,11,16,0.55)' : 'rgba(255,255,255,0.7)';
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 9px 3px 7px', borderRadius: 999,
      background: bg,
      backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
      border: `0.5px solid ${p.border}`,
      fontFamily: T().mono, fontSize: 9.5, color: fg,
      letterSpacing: 0.4, textTransform: 'uppercase',
      lineHeight: 1,
    }}>
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 10, height: 10, color: fg, opacity: 0.85,
      }}>{_BADGE_SVG[kind] || _BADGE_SVG.link}</span>
      <span>{label}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Chip — for tags & "what mattered" picks
// ─────────────────────────────────────────────────────────────
function Chip({ children, selected = false, theme = 'dark', size = 'md', leadingDot = false, add = false }) {
  const p = P(theme);
  const padY = size === 'sm' ? 5 : 7;
  const padX = size === 'sm' ? 10 : 12;
  const fs = size === 'sm' ? 11.5 : 13;
  const sel = selected ? {
    background: T().gradient,
    color: '#fff',
    border: 'none',
  } : {
    background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
    color: p.textDim,
    border: `0.5px solid ${p.border}`,
  };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: `${padY}px ${padX}px`, borderRadius: 999,
      fontFamily: T().sans, fontSize: fs, fontWeight: 450,
      letterSpacing: -0.1, lineHeight: 1, whiteSpace: 'nowrap',
      ...sel,
    }}>
      {add && <span style={{ fontSize: 13, fontWeight: 500, opacity: 0.9 }}>+</span>}
      {leadingDot && <span style={{ width: 5, height: 5, borderRadius: '50%', background: selected ? '#fff' : p.muted }} />}
      {children}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// AraIcon — the brand mark: two stacked arcs ("humps").
// Outer arc = primary, inner arc = secondary. Colors default to the
// active palette's accent + warm so it adapts to ink wash / stormy / harbor.
// Pass color1/color2 to override (e.g. for an app-icon tile or dark hero).
// ─────────────────────────────────────────────────────────────
function AraIcon({ size = 32, color1, color2, sw = 10 }) {
  const t = T();
  const c1 = color1 || t.accent;
  const c2 = color2 || t.warm;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* outer hump */}
      <path d="M20 60 C35 30, 65 30, 80 60"
        stroke={c1} strokeWidth={sw} strokeLinecap="round" />
      {/* inner hump */}
      <path d="M35 75 C45 60, 55 60, 65 75"
        stroke={c2} strokeWidth={sw} strokeLinecap="round" />
    </svg>
  );
}

// AraAppIcon — squircle tile with the AraIcon centered. Used in iOS share
// sheets, system page, anywhere we need the "installed app" look.
function AraAppIcon({ size = 60, theme = 'dark', variant = 'slate' }) {
  const t = T();
  // Variant determines tile bg + arc colors so the icon reads on any background.
  let tileBg, c1, c2, shadow;
  if (variant === 'cream') {
    tileBg = t.warm;
    c1 = t.accent;
    c2 = t.accent + '99';   // softer slate for the inner arc
    shadow = `0 ${size*0.06}px ${size*0.18}px rgba(0,0,0,0.10)`;
  } else {
    // slate (default): slate tile, cream arcs
    tileBg = t.accent;
    c1 = t.warm;
    c2 = '#FFFFFF';
    shadow = `0 ${size*0.06}px ${size*0.22}px ${t.accent}55`;
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.225,
      background: tileBg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: shadow,
      position: 'relative', overflow: 'hidden',
    }}>
      <AraIcon size={size * 0.7} color1={c1} color2={c2} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Wordmark — lowercase "ara" in serif. Optional `icon` prepends the AraIcon.
// ─────────────────────────────────────────────────────────────
function AraWordmark({ size = 22, theme = 'dark', gradient = false, weight = 400 }) {
  const p = P(theme);
  const style = gradient ? {
    background: T().accent,
    WebkitBackgroundClip: 'text', backgroundClip: 'text',
    color: 'transparent',
  } : { color: p.text };
  return (
    <span style={{
      fontFamily: T().serif, fontSize: size, fontWeight: weight,
      letterSpacing: -0.04 * size, lineHeight: 1,
      fontStyle: 'normal',
      ...style,
    }}>ara</span>
  );
}

// ─────────────────────────────────────────────────────────────
// Placeholder media — striped gradient + mono caption.
// Caption is on a small dark pill so it stays readable even when
// the host card draws a heavy gradient overlay on top.
// ─────────────────────────────────────────────────────────────
function Placeholder({ caption = 'image', height = 200, hue = 24, theme = 'dark' }) {
  const c1 = `oklch(0.48 0.10 ${hue})`;
  const c2 = `oklch(0.34 0.08 ${hue + 30})`;
  return (
    <div style={{
      height, width: '100%',
      background: `linear-gradient(135deg, ${c1}, ${c2})`,
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `repeating-linear-gradient(135deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 14px)`,
      }} />
      {caption && (
        <div style={{
          position: 'absolute', bottom: 10, left: 10,
          padding: '3px 7px', borderRadius: 4,
          background: 'rgba(0,0,0,0.42)',
          backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
          fontFamily: T().mono, fontSize: 9, letterSpacing: 0.5,
          color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase',
          whiteSpace: 'nowrap', maxWidth: 'calc(100% - 20px)',
          overflow: 'hidden', textOverflow: 'ellipsis',
          zIndex: 2,
        }}>{caption}</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Icon — small inline SVG icons used in the UI.
// ─────────────────────────────────────────────────────────────
function Icon({ name, size = 18, color = 'currentColor', stroke = 1.6 }) {
  const props = {
    width: size, height: size, viewBox: '0 0 24 24',
    fill: 'none', stroke: color, strokeWidth: stroke,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  };
  const paths = {
    search:  <><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></>,
    plus:    <><path d="M12 5v14M5 12h14"/></>,
    mic:     <><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></>,
    share:   <><path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 002 2h10a2 2 0 002-2v-5"/></>,
    arrow:   <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    arrowUp: <><path d="M12 19V5M6 11l6-6 6 6"/></>,
    bookmark:<><path d="M6 3h12v18l-6-4-6 4z"/></>,
    sparkle: <><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></>,
    close:   <><path d="M6 6l12 12M18 6L6 18"/></>,
    chevron: <><path d="M9 6l6 6-6 6"/></>,
    chevronD:<><path d="M6 9l6 6 6-6"/></>,
    play:    <><path d="M7 4l13 8-13 8z" fill={color} stroke="none"/></>,
    pause:   <><rect x="6" y="4" width="4" height="16" fill={color} stroke="none"/><rect x="14" y="4" width="4" height="16" fill={color} stroke="none"/></>,
    grid:    <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    list:    <><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></>,
    settings:<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></>,
    bell:    <><path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 003.4 0"/></>,
    cal:     <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></>,
    check:   <><path d="M4 12l5 5 11-11"/></>,
    trash:   <><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M5 6l1 14a2 2 0 002 2h8a2 2 0 002-2l1-14"/></>,
    edit:    <><path d="M12 20h9M16.5 3.5a2.12 2.12 0 113 3L7 19l-4 1 1-4z"/></>,
    quote:   <><path d="M7 7h4v4H7zM7 11s0 4 4 4M13 7h4v4h-4zM13 11s0 4 4 4"/></>,
    waveform:<><path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 12h2"/></>,
    folder:  <><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></>,
    book:    <><path d="M4 4a2 2 0 012-2h13v20H6a2 2 0 01-2-2zM4 18a2 2 0 012-2h13"/></>,
    home:    <><path d="M3 11l9-8 9 8M5 10v10h14V10"/></>,
    cards:   <><rect x="3" y="6" width="13" height="14" rx="2"/><path d="M8 3h12v14"/></>,
  };
  return <svg {...props} style={{ display: 'block' }}>{paths[name] || paths.plus}</svg>;
}

// ─────────────────────────────────────────────────────────────
// "ara is thinking" — gradient pulse used during AI moments
// ─────────────────────────────────────────────────────────────
function AraPulse({ label = 'ara is thinking', theme = 'dark' }) {
  const p = P(theme);
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      padding: '5px 10px', borderRadius: 999,
      background: T().gradientSoft,
      border: `0.5px solid ${T().orange}40`,
      fontFamily: T().mono, fontSize: 10.5, color: p.textDim,
      letterSpacing: 0.3, textTransform: 'uppercase',
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%',
        background: T().gradient,
        boxShadow: `0 0 10px ${T().orange}`,
      }} />
      {label}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Waveform — static SVG bars used for voice cards
// ─────────────────────────────────────────────────────────────
function Waveform({ width = 240, height = 32, color = '#FF7A3D', bars = 48, played = 0.4, theme = 'dark' }) {
  const p = P(theme);
  // Deterministic pseudo-random heights so it looks natural but stable
  const heights = Array.from({ length: bars }, (_, i) => {
    const x = Math.sin(i * 1.7) * 0.5 + Math.sin(i * 0.4) * 0.4 + Math.cos(i * 0.9) * 0.3;
    return 0.18 + Math.abs(x) * 0.82;
  });
  const gap = 2;
  const barW = (width - gap * (bars - 1)) / bars;
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {heights.map((h, i) => {
        const bh = h * height * 0.92;
        const y = (height - bh) / 2;
        const x = i * (barW + gap);
        const isPlayed = i / bars < played;
        return <rect key={i} x={x} y={y} width={barW} height={bh} rx={barW / 2}
          fill={isPlayed ? color : p.subtle} />;
      })}
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────
// Section divider — thin warm line with optional label
// ─────────────────────────────────────────────────────────────
function Divider({ label, theme = 'dark' }) {
  const p = P(theme);
  if (!label) return <div style={{ height: 0.5, background: p.border, width: '100%' }} />;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: p.muted }}>
      <div style={{ height: 0.5, background: p.border, flex: 1 }} />
      <span style={{
        fontFamily: T().mono, fontSize: 9.5, letterSpacing: 0.6,
        textTransform: 'uppercase', color: p.muted,
      }}>{label}</span>
      <div style={{ height: 0.5, background: p.border, flex: 1 }} />
    </div>
  );
}

Object.assign(window, {
  SourceBadge, Chip, AraWordmark, AraIcon, AraAppIcon, Placeholder, Icon, AraPulse, Waveform, Divider, T_ara: T, P_ara: P,
});
