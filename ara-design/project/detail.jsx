// detail.jsx — Opening a saved card.
// Two views: the rich detail (with media) and the AI-generated smart note (the payoff).

const _DT = () => window.araTokens;
const _DP = (t) => window.araPalette(t);

// ─────────────────────────────────────────────────────────────
// Smart note — a clean, generic format that works for any source
// (podcast, article, video, conversation). Simple bullet list,
// pull-quote, tags, smart reminder. The content swaps; the shape stays.
// ─────────────────────────────────────────────────────────────
function SmartNote({ theme = 'dark' }) {
  const p = _DP(theme);
  // Bullet items use a tight "name — detail" pattern but only when needed.
  // Detail is optional so the same format works for video takeaways too.
  const bullets = [
    { name: 'triglycerides', detail: 'fasting · on standard panel' },
    { name: 'ldl particle count', detail: 'request specifically — not on default' },
    { name: 'fasting insulin', detail: 'the most important early signal' },
    { name: 'hba1c', detail: '3-month glucose average' },
  ];
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: p.bg,
    }}>
      {/* nav */}
      <div style={{
        position: 'absolute', top: 60, left: 0, right: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 18px', zIndex: 10,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 999,
          background: theme === 'dark' ? 'rgba(20,18,26,0.7)' : 'rgba(255,255,255,0.7)',
          backdropFilter: 'blur(20px)',
          border: `0.5px solid ${p.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.textDim,
          transform: 'scaleX(-1)',
        }}><Icon name="chevron" size={16} /></div>
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 999,
            background: theme === 'dark' ? 'rgba(20,18,26,0.7)' : 'rgba(255,255,255,0.7)',
            backdropFilter: 'blur(20px)',
            border: `0.5px solid ${p.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.textDim,
          }}><Icon name="share" size={14} /></div>
          <div style={{
            width: 32, height: 32, borderRadius: 999,
            background: theme === 'dark' ? 'rgba(20,18,26,0.7)' : 'rgba(255,255,255,0.7)',
            backdropFilter: 'blur(20px)',
            border: `0.5px solid ${p.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.textDim,
          }}><Icon name="bell" size={14} /></div>
        </div>
      </div>

      {/* compact source preview — small thumb instead of full hero, so the note is the focus */}
      <div style={{ position: 'absolute', top: 108, left: 22, right: 22 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 11,
          padding: '8px 10px 8px 8px', borderRadius: 12,
          background: p.surface, border: `0.5px solid ${p.border}`,
        }}>
          <div style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
            <Placeholder caption="" height={44} hue={18} theme={theme} />
            <div style={{
              position: 'absolute', inset: 0, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon name="play" size={14} color="#fff" />
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: _DT().sans, fontSize: 12, fontWeight: 500, color: p.text,
              lineHeight: 1.2,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>Mark Hyman · biomarkers podcast</div>
            <div style={{ fontFamily: _DT().mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>2h 14m · youtube · jump to clip</div>
          </div>
          <SourceBadge kind="youtube" theme={theme} dim />
        </div>
      </div>

      {/* note body */}
      <div style={{
        position: 'absolute', top: 184, left: 0, right: 0, bottom: 0,
        padding: '0 22px 30px', overflow: 'hidden',
      }}>
        {/* what you flagged */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '5px 11px', borderRadius: 999,
          background: _DT().gradientSoft,
          border: `0.5px solid ${_DT().accent}30`,
          fontFamily: _DT().mono, fontSize: 9.5, color: p.text,
          letterSpacing: 0.3, textTransform: 'uppercase', marginBottom: 12,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: _DT().accent }} />
          you flagged · biomarkers + walking
        </div>

        {/* title */}
        <div style={{
          fontFamily: _DT().serif, fontSize: 26, lineHeight: 1.08, fontWeight: 400,
          color: p.text, letterSpacing: -0.6, marginBottom: 14,
        }}>prediabetes biomarkers<br/>to ask your doctor for.</div>

        {/* ara's read — the short intro paragraph, in serif italic */}
        <div style={{
          fontFamily: _DT().serif, fontSize: 14.5, lineHeight: 1.45, fontWeight: 400,
          fontStyle: 'italic', color: p.textDim, letterSpacing: -0.1,
          marginBottom: 20,
        }}>a short list of tests beyond the standard panel — and one quiet, free intervention to ask about.</div>

        {/* SECTION 1 — simple bulleted list (the new standard format) */}
        <div style={{
          fontFamily: _DT().mono, fontSize: 9.5, color: p.muted,
          letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10,
        }}>tests to ask for</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 22, paddingLeft: 4 }}>
          {bullets.map((b) => (
            <div key={b.name} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{
                width: 5, height: 5, borderRadius: '50%',
                background: _DT().accent, marginTop: 8, flexShrink: 0,
              }} />
              <span style={{
                fontFamily: _DT().sans, fontSize: 14, color: p.text,
                lineHeight: 1.45, letterSpacing: -0.05,
              }}>
                {b.name}
                {b.detail && (
                  <span style={{ color: p.muted }}>{' — '}{b.detail}</span>
                )}
              </span>
            </div>
          ))}
        </div>

        {/* SECTION 2 — pull-quote (kept) */}
        <div style={{
          fontFamily: _DT().mono, fontSize: 9.5, color: p.muted,
          letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10,
        }}>worth remembering</div>
        <div style={{
          padding: '14px 16px', borderRadius: 12, marginBottom: 22,
          background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)',
          borderLeft: `2px solid ${_DT().accent}`,
        }}>
          <div style={{
            fontFamily: _DT().serif, fontSize: 16, lineHeight: 1.35, fontStyle: 'italic',
            color: p.text, letterSpacing: -0.1, fontWeight: 400,
          }}>a 10-minute walk after a meal blunts the glucose spike more than any supplement on the market.</div>
          <div style={{
            fontFamily: _DT().mono, fontSize: 9.5, color: p.muted,
            letterSpacing: 0.4, marginTop: 8,
          }}>00:47:12 — jump to clip</div>
        </div>

        {/* SECTION 3 — smart suggestion (minimal, no big icon block) */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16,
          padding: '11px 14px', borderRadius: 12,
          background: _DT().dawnSoft,
          border: `0.5px solid ${_DT().accent}30`,
        }}>
          <Icon name="bell" size={15} color={_DT().accent} />
          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: _DT().sans, fontSize: 13, color: p.text, fontWeight: 500,
              lineHeight: 1.3, letterSpacing: -0.05,
            }}>schedule a blood panel follow-up?</div>
            <div style={{
              fontFamily: _DT().sans, fontSize: 11, color: p.muted, marginTop: 1,
            }}>ara suggests · next monday</div>
          </div>
          <span style={{
            padding: '5px 11px', borderRadius: 999,
            background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.85)',
            fontFamily: _DT().sans, fontSize: 12, fontWeight: 500, color: p.text,
          }}>add</span>
        </div>

        {/* tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <Chip size="sm" theme={theme} leadingDot>heart health</Chip>
          <Chip size="sm" theme={theme} leadingDot>bloodwork</Chip>
          <Chip size="sm" theme={theme} leadingDot>aging well</Chip>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// EventSmartNote — Phoebe Bridgers concert from Eventbrite/Dice.
// "what mattered": going with riley · doors time
// ─────────────────────────────────────────────────────────────
function EventSmartNote({ theme = 'dark' }) {
  const p = _DP(theme);
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: p.bg,
    }}>
      {/* nav */}
      <div style={{
        position: 'absolute', top: 60, left: 0, right: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 18px', zIndex: 10,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 999,
          background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(20px)',
          border: `0.5px solid ${p.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
          transform: 'scaleX(-1)',
        }}><Icon name="chevron" size={16} /></div>
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 999,
            background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(20px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
          }}><Icon name="share" size={14} /></div>
        </div>
      </div>

      {/* hero — concert image */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 280, overflow: 'hidden' }}>
        <Placeholder caption="phoebe bridgers · brooklyn steel" height={280} hue={260} theme={theme} />
        <div style={{
          position: 'absolute', inset: 0,
          background: theme === 'dark'
            ? 'linear-gradient(to bottom, rgba(12,11,16,0.4) 0%, transparent 35%, rgba(12,11,16,0.6) 80%, rgba(12,11,16,1) 100%)'
            : 'linear-gradient(to bottom, rgba(244,239,231,0.25) 0%, transparent 35%, rgba(244,239,231,0.6) 80%, rgba(244,239,231,1) 100%)',
        }} />
        {/* date tile */}
        <div style={{
          position: 'absolute', top: 110, left: 22,
          width: 58, height: 66, borderRadius: 12,
          background: 'rgba(255,255,255,0.96)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          padding: '4px 0',
        }}>
          <span style={{ fontFamily: _DT().mono, fontSize: 10, color: '#c92e3a', textTransform: 'uppercase', letterSpacing: 0.7, fontWeight: 600 }}>nov</span>
          <span style={{ fontFamily: _DT().serif, fontSize: 30, color: '#111', lineHeight: 1, fontWeight: 500, marginTop: 2 }}>14</span>
        </div>
        <div style={{
          position: 'absolute', bottom: 28, left: 22,
        }}>
          <SourceBadge kind="link" theme="dark" />
        </div>
      </div>

      {/* content */}
      <div style={{
        position: 'absolute', top: 256, left: 0, right: 0, bottom: 0,
        padding: '0 22px 30px', overflow: 'hidden',
      }}>
        {/* what you flagged */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 12px', borderRadius: 999,
          background: _DT().gradientSoft,
          border: `0.5px solid ${_DT().orange}40`,
          fontFamily: _DT().mono, fontSize: 10, color: p.text,
          letterSpacing: 0.3, textTransform: 'uppercase', marginBottom: 14,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: _DT().gradient }} />
          you flagged · going with riley
        </div>

        {/* title */}
        <div style={{
          fontFamily: _DT().serif, fontSize: 28, lineHeight: 1.05, fontWeight: 400,
          color: p.text, letterSpacing: -0.7, marginBottom: 4,
        }}>phoebe bridgers,<br/><span style={{ fontStyle: 'italic', color: p.muted }}>live in brooklyn.</span></div>
        <div style={{
          fontFamily: _DT().mono, fontSize: 10, color: p.muted,
          letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 22,
        }}>brooklyn steel · 8:00 pm · dice.fm</div>

        {/* the essentials */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 20 }}>
          {[
            { k: 'doors', v: '7:00 pm' },
            { k: 'openers', v: 'christian lee hutson (45 min)' },
            { k: 'venue', v: '319 frost st, williamsburg' },
            { k: 'getting there', v: 'L to bedford · 12 min walk' },
            { k: 'with', v: 'riley (ticket in your wallet)' },
          ].map((row) => (
            <div key={row.k} style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <span style={{
                fontFamily: _DT().mono, fontSize: 9.5, color: p.muted,
                letterSpacing: 0.4, textTransform: 'uppercase',
                width: 86, flexShrink: 0,
              }}>{row.k}</span>
              <span style={{
                fontFamily: _DT().sans, fontSize: 13.5, color: p.text,
                lineHeight: 1.35, letterSpacing: -0.05,
              }}>{row.v}</span>
            </div>
          ))}
        </div>

        {/* reminder + ticket actions */}
        <div style={{
          padding: '12px 14px', borderRadius: 12, marginBottom: 14,
          background: _DT().gradientSoft,
          border: `0.5px solid ${_DT().orange}40`,
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 999,
            background: _DT().gradient,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
            flexShrink: 0,
          }}><Icon name="bell" size={15} /></div>
          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: _DT().sans, fontSize: 13, color: p.text, fontWeight: 500,
              lineHeight: 1.3, letterSpacing: -0.1,
            }}>nudge me 2 hours before</div>
            <div style={{
              fontFamily: _DT().sans, fontSize: 11, color: p.muted, marginTop: 2,
            }}>nov 14 · 6:00 pm</div>
          </div>
          <div style={{
            padding: '6px 12px', borderRadius: 999,
            background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.7)',
            fontFamily: _DT().sans, fontSize: 12, fontWeight: 500, color: p.text,
          }}>add</div>
        </div>

        {/* footer chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <Chip size="sm" theme={theme} leadingDot>concerts · 2026</Chip>
          <Chip size="sm" theme={theme} leadingDot>w/ riley</Chip>
          <Chip size="sm" theme={theme} leadingDot>brooklyn nights</Chip>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// OutfitSmartNote — saved from Revolve / TikTok / Instagram.
// "what mattered": vacation outfit · size up
// ─────────────────────────────────────────────────────────────
function OutfitSmartNote({ theme = 'dark' }) {
  const p = _DP(theme);
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: p.bg,
    }}>
      {/* big product image */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 380 }}>
        <Placeholder caption="faithfull · mira midi dress" height={380} hue={35} theme={theme} />
        <div style={{
          position: 'absolute', inset: 0,
          background: theme === 'dark'
            ? 'linear-gradient(to bottom, rgba(12,11,16,0.3) 0%, transparent 25%, transparent 55%, rgba(12,11,16,0.95) 100%)'
            : 'linear-gradient(to bottom, rgba(244,239,231,0.25) 0%, transparent 25%, transparent 55%, rgba(244,239,231,0.95) 100%)',
        }} />
      </div>

      {/* top nav */}
      <div style={{
        position: 'absolute', top: 60, left: 18, right: 18,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 999,
          background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(20px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', transform: 'scaleX(-1)',
        }}><Icon name="chevron" size={16} /></div>
        <SourceBadge kind="product" theme="dark" />
        <div style={{
          width: 36, height: 36, borderRadius: 999,
          background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(20px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff',
        }}><Icon name="share" size={15} /></div>
      </div>

      {/* price */}
      <div style={{
        position: 'absolute', top: 320, right: 24,
        padding: '8px 14px', borderRadius: 999,
        background: '#fff',
        fontFamily: _DT().mono, fontSize: 13, fontWeight: 600, color: '#111',
        letterSpacing: 0.3,
        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
      }}>$248</div>

      {/* sheet */}
      <div style={{
        position: 'absolute', top: 358, left: 0, right: 0, bottom: 0,
        padding: '0 22px 30px',
      }}>
        {/* flagged */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '5px 11px', borderRadius: 999,
          background: _DT().gradientSoft,
          border: `0.5px solid ${_DT().orange}40`,
          fontFamily: _DT().mono, fontSize: 9.5, color: p.text,
          letterSpacing: 0.3, textTransform: 'uppercase', marginBottom: 12,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: _DT().gradient }} />
          you flagged · greece trip
        </div>

        {/* title */}
        <div style={{
          fontFamily: _DT().serif, fontSize: 26, lineHeight: 1.05, fontWeight: 400,
          color: p.text, letterSpacing: -0.6, marginBottom: 4,
        }}>faithfull mira<br/><span style={{ fontStyle: 'italic', color: p.muted }}>linen wrap midi.</span></div>
        <div style={{
          fontFamily: _DT().mono, fontSize: 10, color: p.muted,
          letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 18,
        }}>revolve · in stock · ships free</div>

        {/* notes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 14 }}>
          {[
            { k: 'fit', v: 'runs small per reviews — size up' },
            { k: 'shade', v: 'natural · pairs w/ tan sandals' },
            { k: 'why', v: 'good for the corfu dinner photos' },
          ].map((row) => (
            <div key={row.k} style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <span style={{
                fontFamily: _DT().mono, fontSize: 9.5, color: p.muted,
                letterSpacing: 0.4, textTransform: 'uppercase',
                width: 50, flexShrink: 0,
              }}>{row.k}</span>
              <span style={{
                fontFamily: _DT().sans, fontSize: 13, color: p.text,
                lineHeight: 1.35, letterSpacing: -0.05,
              }}>{row.v}</span>
            </div>
          ))}
        </div>

        {/* divider */}
        <div style={{ height: 0.5, background: p.border, margin: '4px 0 12px' }} />

        {/* related you saved */}
        <div style={{
          fontFamily: _DT().mono, fontSize: 9.5, color: p.muted,
          letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8,
        }}>also saved for this trip</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[
            { hue: 30, label: 'st. agni sandals' },
            { hue: 60, label: 'raffia tote' },
            { hue: 200, label: 'sunscreen list' },
          ].map((it) => (
            <div key={it.label} style={{ flex: 1, borderRadius: 10, overflow: 'hidden', border: `0.5px solid ${p.border}` }}>
              <Placeholder caption="" height={68} hue={it.hue} theme={theme} />
              <div style={{
                padding: '6px 8px',
                fontFamily: _DT().sans, fontSize: 10.5, color: p.text,
                lineHeight: 1.2, background: p.surface,
              }}>{it.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


function ItemDetail({ theme = 'dark' }) {
  const p = _DP(theme);
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: p.bg,
    }}>
      {/* big media */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 460 }}>
        <Placeholder caption="la marzocco linea mini · espresso" height={460} hue={50} theme={theme} />
        {/* gradient fade */}
        <div style={{
          position: 'absolute', inset: 0,
          background: theme === 'dark'
            ? 'linear-gradient(to bottom, rgba(12,11,16,0.3) 0%, transparent 25%, transparent 60%, rgba(12,11,16,1) 100%)'
            : 'linear-gradient(to bottom, rgba(244,239,231,0.25) 0%, transparent 25%, transparent 60%, rgba(244,239,231,1) 100%)',
        }} />
      </div>

      {/* top nav */}
      <div style={{
        position: 'absolute', top: 60, left: 18, right: 18,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 999,
          background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(20px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', transform: 'scaleX(-1)',
        }}><Icon name="chevron" size={16} /></div>
        <SourceBadge kind="product" theme="dark" />
        <div style={{
          width: 36, height: 36, borderRadius: 999,
          background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(20px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff',
        }}><Icon name="share" size={15} /></div>
      </div>

      {/* price tag */}
      <div style={{
        position: 'absolute', top: 380, right: 24,
        padding: '8px 14px', borderRadius: 999,
        background: '#fff',
        fontFamily: _DT().mono, fontSize: 13, fontWeight: 600, color: '#111',
        letterSpacing: 0.3,
        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
      }}>$1,890</div>

      {/* sheet */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: '0 22px 30px',
      }}>
        {/* what you flagged */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '5px 11px', borderRadius: 999,
          background: _DT().gradientSoft,
          border: `0.5px solid ${_DT().orange}40`,
          fontFamily: _DT().mono, fontSize: 9.5, color: p.text,
          letterSpacing: 0.3, textTransform: 'uppercase', marginBottom: 12,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: _DT().gradient }} />
          you flagged · upgrade in spring
        </div>

        {/* title */}
        <div style={{
          fontFamily: _DT().serif, fontSize: 26, lineHeight: 1.05, fontWeight: 400,
          color: p.text, letterSpacing: -0.6, marginBottom: 8,
        }}>la marzocco<br/><span style={{ fontStyle: 'italic', color: p.muted }}>linea mini</span></div>
        <div style={{
          fontFamily: _DT().sans, fontSize: 13, color: p.textDim,
          lineHeight: 1.4, marginBottom: 18,
        }}>commercial-grade dual boiler. the upgrade you've circled for two years. seattle coffee gear has it in stock.</div>

        {/* tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
          <Chip size="sm" theme={theme}>kitchen</Chip>
          <Chip size="sm" theme={theme}>coffee</Chip>
          <Chip size="sm" theme={theme}>wishlist · home</Chip>
          <Chip size="sm" theme={theme}>spring 2026</Chip>
        </div>

        {/* divider */}
        <div style={{ height: 0.5, background: p.border, marginBottom: 14 }} />

        {/* footer toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 14 }}>
            <Icon name="edit" size={20} color={p.textDim} />
            <Icon name="bell" size={20} color={p.textDim} />
            <Icon name="folder" size={20} color={p.textDim} />
          </div>
          <div style={{
            padding: '9px 16px', borderRadius: 999,
            background: theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
            display: 'flex', alignItems: 'center', gap: 6,
            color: p.text,
            fontFamily: _DT().sans, fontSize: 13, fontWeight: 500,
          }}>open link <Icon name="arrow" size={13} stroke={2.2} /></div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { SmartNote, EventSmartNote, OutfitSmartNote, ItemDetail });
