// capture.jsx — The share-sheet capture flow.
// 4 screens: iOS native share sheet → ara preview (see what you saved) →
// "what mattered most?" chip picker → save confirmation.

const _CT = () => window.araTokens;
const _CP = (t) => window.araPalette(t);

// ─────────────────────────────────────────────────────────────
// SCREEN 1 — native iOS share sheet with ara highlighted
// Renders the host app (Safari with a YouTube page) dim behind a glassy sheet.
// ─────────────────────────────────────────────────────────────
function CaptureSheet({ theme = 'dark' }) {
  const p = _CP(theme);
  // Backdrop: a Safari-ish view of the YouTube link being shared.
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: '#000',
    }}>
      {/* host app behind — youtube watch page (placeholder) */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.45 }}>
        <Placeholder caption="youtube · mark hyman" height="100%" hue={18} theme="dark" />
      </div>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 50%, rgba(0,0,0,0.1) 100%)',
      }} />

      {/* sheet */}
      <div style={{
        position: 'absolute', left: 8, right: 8, bottom: 8,
        borderRadius: 28, overflow: 'hidden',
        background: 'rgba(28,28,30,0.86)',
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
        border: '0.5px solid rgba(255,255,255,0.1)',
        paddingBottom: 40,
      }}>
        {/* preview header */}
        <div style={{ padding: '20px 18px 16px', borderBottom: '0.5px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, overflow: 'hidden' }}>
              <Placeholder caption="" height={44} hue={18} theme="dark" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontFamily: '-apple-system', fontSize: 15, fontWeight: 600,
                color: '#fff', lineHeight: 1.2,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>Mark Hyman: Prediabetes biomarkers</div>
              <div style={{
                fontFamily: '-apple-system', fontSize: 12, color: 'rgba(255,255,255,0.5)',
                marginTop: 2,
              }}>youtube.com</div>
            </div>
            <div style={{
              width: 30, height: 30, borderRadius: 999, background: 'rgba(255,255,255,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.5)',
            }}>
              <Icon name="close" size={14} stroke={2.2} />
            </div>
          </div>
        </div>

        {/* app row */}
        <div style={{ padding: '14px 0 12px' }}>
          <div style={{ display: 'flex', gap: 14, padding: '0 18px', overflowX: 'hidden' }}>
            {[
              { name: 'ara', accent: true },
              { name: 'Messages', hue: 200 },
              { name: 'Mail', hue: 220 },
              { name: 'Notes', hue: 50 },
              { name: 'Slack', hue: 280 },
            ].map((a) => (
              <div key={a.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0, width: 64 }}>
                {a.accent ? (
                  <AraAppIcon size={60} theme={theme} />
                ) : (
                  <div style={{
                    width: 60, height: 60, borderRadius: 14, overflow: 'hidden',
                    background: `oklch(0.55 0.12 ${a.hue || 0})`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(255,255,255,0.2)' }} />
                  </div>
                )}
                <div style={{
                  fontFamily: '-apple-system', fontSize: 10.5, color: 'rgba(255,255,255,0.85)',
                  textAlign: 'center', lineHeight: 1.2,
                  fontWeight: a.accent ? 600 : 400,
                }}>{a.name}</div>
              </div>
            ))}
          </div>
        </div>

        {/* action list */}
        <div style={{ margin: '0 12px', background: 'rgba(58,58,60,0.6)', borderRadius: 14, overflow: 'hidden' }}>
          {[
            { label: 'Copy', icon: 'cards' },
            { label: 'Add to Reading List', icon: 'book' },
            { label: 'Save to Photos', icon: 'image' },
          ].map((row, i, a) => (
            <div key={row.label} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '13px 16px', borderBottom: i < a.length - 1 ? '0.5px solid rgba(255,255,255,0.08)' : 'none',
            }}>
              <span style={{ fontFamily: '-apple-system', fontSize: 16, color: '#fff' }}>{row.label}</span>
              <div style={{ width: 22, height: 22, color: 'rgba(255,255,255,0.55)' }}>
                <Icon name={row.icon} size={20} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* finger indicator pointing at ara */}
      <div style={{
        position: 'absolute', left: 36, bottom: 220,
        width: 80, height: 80, borderRadius: 999,
        background: 'radial-gradient(circle, rgba(255,122,61,0.45) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 2 — ara mini share sheet: see-the-image-then-add-context
// THE key UX insight: media is shown LARGE at top, context field below.
// ─────────────────────────────────────────────────────────────
function CapturePreview({ theme = 'dark' }) {
  const p = _CP(theme);
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: p.bg,
    }}>
      {/* sheet handle */}
      <div style={{
        position: 'absolute', top: 60, left: 0, right: 0,
        display: 'flex', justifyContent: 'center',
      }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: p.borderStrong }} />
      </div>

      {/* header */}
      <div style={{
        position: 'absolute', top: 76, left: 0, right: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 18px',
      }}>
        <span style={{
          fontFamily: _CT().mono, fontSize: 10, color: p.muted,
          letterSpacing: 0.5, textTransform: 'uppercase',
        }}>saving to</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <AraWordmark size={18} theme={theme} />
        </div>
        <span style={{
          fontFamily: _CT().sans, fontSize: 13.5, fontWeight: 500, color: p.textDim,
        }}>cancel</span>
      </div>

      {/* THE SOURCE — front and center, so you never forget what you're saving */}
      <div style={{
        position: 'absolute', top: 116, left: 18, right: 18,
        borderRadius: 18, overflow: 'hidden',
        background: p.surface, border: `0.5px solid ${p.border}`,
      }}>
        <div style={{ position: 'relative' }}>
          <Placeholder caption="mark hyman · prediabetes biomarkers" height={240} hue={18} theme={theme} />
          <div style={{ position: 'absolute', top: 12, left: 12 }}>
            <SourceBadge kind="youtube" theme={theme} />
          </div>
          <div style={{
            position: 'absolute', bottom: 12, right: 12,
            fontFamily: _CT().mono, fontSize: 10, color: '#fff',
            background: 'rgba(0,0,0,0.6)', padding: '3px 7px', borderRadius: 4,
          }}>2:14:03</div>
          <div style={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
            width: 48, height: 48, borderRadius: '50%',
            background: 'rgba(255,255,255,0.92)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><Icon name="play" size={18} color="#111" /></div>
        </div>
        <div style={{ padding: '14px 14px 16px' }}>
          <div style={{
            fontFamily: _CT().sans, fontSize: 15, fontWeight: 500,
            color: p.text, lineHeight: 1.3, marginBottom: 4, letterSpacing: -0.2,
          }}>Prediabetes biomarkers your doctor isn't testing</div>
          <div style={{
            fontFamily: _CT().mono, fontSize: 10, color: p.muted,
            letterSpacing: 0.3, textTransform: 'lowercase',
          }}>doctor's farmacy · 2h 14m · just shared</div>
        </div>
      </div>

      {/* context field directly below the preview */}
      <div style={{
        position: 'absolute', bottom: 200, left: 18, right: 18,
      }}>
        <div style={{
          fontFamily: _CT().mono, fontSize: 10, color: p.muted,
          letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8,
        }}>add a thought · optional</div>
        <div style={{
          background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
          border: `0.5px solid ${p.border}`,
          borderRadius: 14, padding: '14px 14px 12px', minHeight: 80,
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        }}>
          <div style={{
            fontFamily: _CT().serif, fontSize: 16, fontStyle: 'italic',
            color: p.placeholder, lineHeight: 1.3,
          }}>"what do you want to remember about this?"</div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{
              width: 28, height: 28, borderRadius: 999,
              background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.textDim,
            }}><Icon name="mic" size={13} /></div>
            <AraPulse label="ara will summarize" theme={theme} />
          </div>
        </div>
      </div>

      {/* CTA — save + next step preview */}
      <div style={{
        position: 'absolute', bottom: 50, left: 18, right: 18,
        display: 'flex', gap: 10,
      }}>
        <div style={{
          flex: 1, height: 52, borderRadius: 26,
          background: _CT().gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          color: '#fff',
          boxShadow: `0 8px 24px ${_CT().orange}55, inset 0 1px 0 rgba(255,255,255,0.25)`,
          fontFamily: _CT().sans, fontSize: 15, fontWeight: 600, letterSpacing: -0.1,
        }}>
          save & tell ara what mattered
          <Icon name="arrow" size={17} stroke={2.2} />
        </div>
      </div>

      {/* skip option */}
      <div style={{
        position: 'absolute', bottom: 20, left: 0, right: 0,
        display: 'flex', justifyContent: 'center',
      }}>
        <span style={{
          fontFamily: _CT().sans, fontSize: 12.5, color: p.muted,
        }}>just save it · skip the question</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 3 — "what mattered most?" chip picker
// ara has analyzed the source and surfaces topic chips.
// User can multi-select, add free text, or record voice.
// ─────────────────────────────────────────────────────────────
function CaptureWhatMattered({ theme = 'dark' }) {
  const p = _CP(theme);
  const chips = [
    { label: 'biomarkers', selected: true },
    { label: 'insulin resistance' },
    { label: 'heart disease' },
    { label: 'diet recommendations' },
    { label: 'walking after meals', selected: true },
    { label: 'alcohol & metabolism' },
    { label: 'quest panels' },
    { label: 'cgm data' },
    { label: 'fasting' },
    { label: 'other' },
  ];
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: p.bg,
    }}>
      {/* small preview thumb pinned at top — so you don't lose what you're tagging */}
      <div style={{
        position: 'absolute', top: 60, left: 18, right: 18,
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '8px 10px 8px 8px', borderRadius: 12,
        background: p.surface, border: `0.5px solid ${p.border}`,
      }}>
        <div style={{ width: 38, height: 38, borderRadius: 7, overflow: 'hidden', flexShrink: 0 }}>
          <Placeholder caption="" height={38} hue={18} theme={theme} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: _CT().sans, fontSize: 12, fontWeight: 500,
            color: p.text, lineHeight: 1.2,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>Prediabetes biomarkers · Mark Hyman</div>
          <div style={{ fontFamily: _CT().mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>2h 14m · podcast</div>
        </div>
        <SourceBadge kind="youtube" theme={theme} dim />
      </div>

      {/* prompt */}
      <div style={{
        position: 'absolute', top: 132, left: 22, right: 22,
      }}>
        <AraPulse label="ara analyzed 12 topics" theme={theme} />
        <div style={{
          fontFamily: _CT().serif, fontSize: 30, lineHeight: 1.05, fontWeight: 400,
          color: p.text, letterSpacing: -0.8, marginTop: 14,
        }}>what part<br/>mattered most?</div>
        <div style={{
          fontFamily: _CT().sans, fontSize: 13.5, color: p.textDim,
          lineHeight: 1.45, marginTop: 10, letterSpacing: -0.05,
        }}>tap one or more — i'll write the note around it. or skip and i'll do my best.</div>
      </div>

      {/* chip pool */}
      <div style={{
        position: 'absolute', top: 308, left: 18, right: 18, bottom: 170,
        display: 'flex', flexWrap: 'wrap', gap: 7, alignContent: 'flex-start',
      }}>
        {chips.map(c => (
          <Chip key={c.label} selected={c.selected} theme={theme}>{c.label}</Chip>
        ))}
      </div>

      {/* alt-input row above CTA */}
      <div style={{
        position: 'absolute', bottom: 116, left: 18, right: 18,
        display: 'flex', gap: 8,
      }}>
        <div style={{
          flex: 1, height: 44, borderRadius: 22,
          background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
          border: `0.5px solid ${p.border}`,
          display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px',
          color: p.placeholder,
          fontFamily: _CT().sans, fontSize: 13.5,
        }}>
          <Icon name="edit" size={14} />
          <span style={{ fontStyle: 'italic' }}>or type your own…</span>
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: 22,
          background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
          border: `0.5px solid ${p.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: p.textDim,
        }}><Icon name="mic" size={17} /></div>
      </div>

      {/* CTA */}
      <div style={{
        position: 'absolute', bottom: 50, left: 18, right: 18,
      }}>
        <div style={{
          height: 52, borderRadius: 26,
          background: _CT().gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          color: '#fff',
          boxShadow: `0 8px 24px ${_CT().orange}55, inset 0 1px 0 rgba(255,255,255,0.25)`,
          fontFamily: _CT().sans, fontSize: 15, fontWeight: 600,
        }}>
          write my note · 2 selected
          <Icon name="sparkle" size={16} />
        </div>
      </div>

      {/* skip */}
      <div style={{
        position: 'absolute', bottom: 20, left: 0, right: 0,
        display: 'flex', justifyContent: 'center',
      }}>
        <span style={{
          fontFamily: _CT().sans, fontSize: 12.5, color: p.muted,
        }}>skip · just save the raw clip</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 4 — save confirmation. brief, warm, gets out of the way.
// ─────────────────────────────────────────────────────────────
function CaptureConfirmation({ theme = 'dark' }) {
  const p = _CP(theme);
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: theme === 'dark' ? '#0c0b10' : '#f4efe7',
    }}>
      {/* warm gradient bloom */}
      <div style={{
        position: 'absolute', inset: 0,
        background: theme === 'dark'
          ? 'radial-gradient(ellipse at 50% 30%, rgba(255,122,61,0.35) 0%, rgba(139,93,255,0.18) 35%, transparent 70%)'
          : 'radial-gradient(ellipse at 50% 30%, rgba(255,122,61,0.30) 0%, rgba(139,93,255,0.15) 35%, transparent 70%)',
      }} />

      {/* centered moment */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '0 32px',
      }}>
        {/* gradient dot */}
        <div style={{
          width: 14, height: 14, borderRadius: '50%',
          background: _CT().gradient,
          boxShadow: `0 0 40px ${_CT().orange}AA`,
          marginBottom: 32,
        }} />

        <div style={{
          fontFamily: _CT().serif, fontSize: 42, lineHeight: 1, fontWeight: 400,
          color: p.text, textAlign: 'center', letterSpacing: -1.2, marginBottom: 14,
        }}>kept.</div>
        <div style={{
          fontFamily: _CT().sans, fontSize: 15, color: p.textDim,
          textAlign: 'center', lineHeight: 1.45, maxWidth: 280,
        }}>your note is being written. i'll learn it back to you when you need it.</div>

        {/* spacer */}
        <div style={{ height: 36 }} />

        {/* preview chip */}
        <div style={{
          padding: '10px 14px 10px 10px', borderRadius: 999,
          background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
          border: `0.5px solid ${p.border}`,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, overflow: 'hidden' }}>
            <Placeholder caption="" height={28} hue={18} theme={theme} />
          </div>
          <div style={{
            fontFamily: _CT().sans, fontSize: 12.5, color: p.text,
            maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>biomarkers · hyman</div>
          <SourceBadge kind="youtube" theme={theme} dim />
        </div>
      </div>

      {/* bottom actions */}
      <div style={{
        position: 'absolute', bottom: 36, left: 18, right: 18,
        display: 'flex', gap: 8,
      }}>
        <div style={{
          flex: 1, height: 48, borderRadius: 24,
          background: theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)',
          backdropFilter: 'blur(20px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          color: p.text,
          fontFamily: _CT().sans, fontSize: 13.5, fontWeight: 500,
        }}>view note</div>
        <div style={{
          flex: 1, height: 48, borderRadius: 24,
          background: theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          color: p.text,
          fontFamily: _CT().sans, fontSize: 13.5, fontWeight: 500,
        }}>done</div>
      </div>
    </div>
  );
}

Object.assign(window, {
  CaptureSheet, CapturePreview, CaptureWhatMattered, CaptureConfirmation,
});
