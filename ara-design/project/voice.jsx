// voice.jsx — Voice capture flow.
// 3 screens: live recording with transcript → "what should i do with this?" picker → generated note.

const _VT = () => window.araTokens;
const _VP = (t) => window.araPalette(t);

// ─────────────────────────────────────────────────────────────
// SCREEN 1 — live recording with running transcript
// ─────────────────────────────────────────────────────────────
function VoiceRecording({ theme = 'dark' }) {
  const p = _VP(theme);
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: p.bg,
    }}>
      {/* ambient gradient bloom from the mic */}
      <div style={{
        position: 'absolute', inset: 0,
        background: theme === 'dark'
          ? 'radial-gradient(ellipse 80% 50% at 50% 100%, rgba(255,122,61,0.25) 0%, transparent 70%)'
          : 'radial-gradient(ellipse 80% 50% at 50% 100%, rgba(255,122,61,0.22) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* top: cancel & timer */}
      <div style={{
        position: 'absolute', top: 60, left: 0, right: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 22px',
      }}>
        <span style={{
          fontFamily: _VT().sans, fontSize: 14, color: p.muted, fontWeight: 500,
        }}>cancel</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%',
            background: '#FF5247',
            boxShadow: '0 0 12px #FF5247',
          }} />
          <span style={{
            fontFamily: _VT().mono, fontSize: 14, color: p.text, fontWeight: 500,
            letterSpacing: 0.5, fontVariantNumeric: 'tabular-nums',
          }}>0:42</span>
        </div>
        <span style={{
          fontFamily: _VT().sans, fontSize: 14, color: p.textDim, fontWeight: 500,
        }}>done</span>
      </div>

      {/* big "ara is listening" */}
      <div style={{
        position: 'absolute', top: 116, left: 22, right: 22,
      }}>
        <AraPulse label="ara is listening · transcribing" theme={theme} />
        <div style={{
          fontFamily: _VT().serif, fontSize: 30, lineHeight: 1.05, fontWeight: 400,
          color: p.text, letterSpacing: -0.8, marginTop: 14,
        }}>say what's on<br/>your mind.</div>
      </div>

      {/* live transcript */}
      <div style={{
        position: 'absolute', top: 248, left: 22, right: 22, bottom: 320,
        overflow: 'hidden',
      }}>
        <div style={{
          fontFamily: _VT().mono, fontSize: 9.5, color: p.muted,
          letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 12,
        }}>transcript</div>
        <div style={{
          fontFamily: _VT().serif, fontSize: 19, lineHeight: 1.4, fontWeight: 400,
          color: p.text, letterSpacing: -0.2,
        }}>
          okay so for cara's birthday — the main thing is{' '}
          <span style={{
            background: _VT().gradientSoft,
            padding: '1px 4px', borderRadius: 4,
          }}>east fork mug set in eggshell</span>
          . riley said she loved them at sasha's.{' '}
          <span style={{ color: p.muted }}>also book cervo's for saturday, the…</span>
        </div>
      </div>

      {/* waveform */}
      <div style={{
        position: 'absolute', bottom: 188, left: 22, right: 22,
      }}>
        <Waveform width={328} height={48} color={_VT().orange} played={0.65} theme={theme} />
      </div>

      {/* control dock */}
      <div style={{
        position: 'absolute', bottom: 50, left: 0, right: 0,
        display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22,
      }}>
        {/* delete */}
        <div style={{
          width: 52, height: 52, borderRadius: 26,
          background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: p.textDim,
        }}><Icon name="trash" size={20} /></div>

        {/* big stop */}
        <div style={{
          width: 88, height: 88, borderRadius: 44,
          background: _VT().gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 14px 36px ${_VT().orange}77, inset 0 1.5px 0 rgba(255,255,255,0.3)`,
          position: 'relative',
        }}>
          <div style={{
            position: 'absolute', inset: -8, borderRadius: '50%',
            border: `1.5px solid ${_VT().orange}55`,
            animation: 'pulse 2s infinite',
          }} />
          <div style={{ width: 28, height: 28, borderRadius: 6, background: '#fff' }} />
        </div>

        {/* keyboard switch */}
        <div style={{
          width: 52, height: 52, borderRadius: 26,
          background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: p.textDim,
        }}><Icon name="edit" size={19} /></div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 2 — "what should i do with this?" action picker
// ara has summarized the voice memo, now asks how to treat it.
// ─────────────────────────────────────────────────────────────
function VoiceWhatShouldI({ theme = 'dark' }) {
  const p = _VP(theme);
  const actions = [
    { icon: 'cards',    title: 'save as note',            sub: 'just keep it as-is in my mind', accent: true },
    { icon: 'bell',     title: 'turn into a reminder',    sub: 'remind me to order them friday' },
    { icon: 'cal',      title: 'add to my calendar',      sub: 'cara’s birthday · sat 7pm' },
    { icon: 'check',    title: 'make a checklist',        sub: '2 to-dos detected' },
    { icon: 'folder',   title: 'add to a space',          sub: 'gifts · cara' },
    { icon: 'edit',     title: 'draft a message',         sub: 'text to riley — ask sizing' },
  ];
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: p.bg,
    }}>
      {/* top voice summary card */}
      <div style={{
        position: 'absolute', top: 60, left: 18, right: 18,
        padding: 14, borderRadius: 16,
        background: p.surface, border: `0.5px solid ${p.border}`,
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 10,
        }}>
          <SourceBadge kind="voice" theme={theme} />
          <span style={{
            fontFamily: _VT().mono, fontSize: 9.5, color: p.muted,
            letterSpacing: 0.3,
          }}>1:24 · transcribed</span>
        </div>
        <Waveform width={310} height={22} color={_VT().muted} played={0} theme={theme} />
        <div style={{
          fontFamily: _VT().sans, fontSize: 13, color: p.textDim,
          lineHeight: 1.4, marginTop: 10, letterSpacing: -0.05,
        }}>
          <span style={{ color: p.muted, fontFamily: _VT().mono, fontSize: 9.5, letterSpacing: 0.4, textTransform: 'uppercase' }}>summary · </span>
          gift idea for cara's birthday — east fork mug set in eggshell. dinner saturday at cervo's. check her availability.
        </div>
      </div>

      {/* prompt */}
      <div style={{
        position: 'absolute', top: 250, left: 22, right: 22,
      }}>
        <div style={{
          fontFamily: _VT().serif, fontSize: 28, lineHeight: 1.05, fontWeight: 400,
          color: p.text, letterSpacing: -0.7, marginBottom: 6,
        }}>what should i<br/>do with this?</div>
        <div style={{
          fontFamily: _VT().mono, fontSize: 10, color: p.muted,
          letterSpacing: 0.4, textTransform: 'uppercase',
        }}>pick one · or several</div>
      </div>

      {/* action list */}
      <div style={{
        position: 'absolute', top: 374, left: 18, right: 18, bottom: 30,
        display: 'flex', flexDirection: 'column', gap: 7,
      }}>
        {actions.map((a) => (
          <div key={a.title} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '13px 14px', borderRadius: 14,
            background: a.accent
              ? _VT().gradientSoft
              : (theme === 'dark' ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)'),
            border: `0.5px solid ${a.accent ? _VT().orange + '40' : p.border}`,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 9,
              background: a.accent ? _VT().gradient : (theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: a.accent ? '#fff' : p.textDim,
              flexShrink: 0,
            }}><Icon name={a.icon} size={17} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontFamily: _VT().sans, fontSize: 14, fontWeight: 500, color: p.text,
                letterSpacing: -0.1, lineHeight: 1.2,
              }}>{a.title}</div>
              <div style={{
                fontFamily: _VT().sans, fontSize: 11.5, color: p.muted,
                marginTop: 2, lineHeight: 1.3,
              }}>{a.sub}</div>
            </div>
            {a.accent && (
              <div style={{
                width: 22, height: 22, borderRadius: 999,
                background: _VT().gradient,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff',
              }}><Icon name="check" size={12} stroke={2.5} /></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 3 — generated voice note
// ─────────────────────────────────────────────────────────────
function VoiceGeneratedNote({ theme = 'dark' }) {
  const p = _VP(theme);
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: p.bg,
    }}>
      {/* nav */}
      <div style={{
        position: 'absolute', top: 60, left: 0, right: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 18px',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 999,
          background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.textDim,
          transform: 'scaleX(-1)',
        }}><Icon name="chevron" size={16} /></div>
        <SourceBadge kind="voice" theme={theme} />
        <div style={{
          width: 32, height: 32, borderRadius: 999,
          background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.textDim,
        }}><Icon name="share" size={15} /></div>
      </div>

      <div style={{
        position: 'absolute', top: 116, left: 22, right: 22, bottom: 24,
        overflow: 'hidden',
      }}>
        {/* tiny waveform on top */}
        <div style={{
          padding: '10px 14px', borderRadius: 14,
          background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
          border: `0.5px solid ${p.border}`,
          display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 999, background: _VT().gradient,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
          }}><Icon name="play" size={13} /></div>
          <Waveform width={170} height={20} color={_VT().orange} played={0} theme={theme} />
          <span style={{ fontFamily: _VT().mono, fontSize: 10, color: p.muted, marginLeft: 'auto' }}>1:24</span>
        </div>

        {/* title */}
        <div style={{
          fontFamily: _VT().serif, fontSize: 26, lineHeight: 1.1, fontWeight: 400,
          color: p.text, letterSpacing: -0.6, marginBottom: 4,
        }}>cara's birthday:<br/>mugs + cervo's.</div>
        <div style={{
          fontFamily: _VT().mono, fontSize: 9.5, color: p.muted,
          letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 18,
        }}>voice memo · sat, 11:14 pm</div>

        {/* key points */}
        <div style={{
          fontFamily: _VT().mono, fontSize: 9.5, color: p.muted,
          letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8,
        }}>the idea</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 18 }}>
          {[
            'east fork mug set in eggshell — riley said she loved them',
            'dinner at cervo’s on saturday (her favorite)',
            'check her availability before you book',
          ].map((pt, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{
                width: 5, height: 5, borderRadius: 999, marginTop: 7,
                background: _VT().gradient, flexShrink: 0,
              }} />
              <span style={{
                fontFamily: _VT().sans, fontSize: 13.5, color: p.text,
                lineHeight: 1.4, letterSpacing: -0.05,
              }}>{pt}</span>
            </div>
          ))}
        </div>

        {/* action items */}
        <div style={{
          fontFamily: _VT().mono, fontSize: 9.5, color: p.muted,
          letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8,
        }}>to do · 2</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 18 }}>
          {[
            { text: 'order east fork mug set', when: 'by friday' },
            { text: 'book cervo’s · saturday 7:30', when: 'today' },
          ].map((a, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 10,
              background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
              border: `0.5px solid ${p.border}`,
            }}>
              <div style={{
                width: 16, height: 16, borderRadius: 4,
                border: `1.5px solid ${p.borderStrong}`,
                flexShrink: 0,
              }} />
              <span style={{
                flex: 1, fontFamily: _VT().sans, fontSize: 13, color: p.text,
                lineHeight: 1.3,
              }}>{a.text}</span>
              <span style={{
                fontFamily: _VT().mono, fontSize: 9.5, color: _VT().orange,
                letterSpacing: 0.3, textTransform: 'uppercase',
              }}>{a.when}</span>
            </div>
          ))}
        </div>

        {/* tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <Chip size="sm" theme={theme}>gifts</Chip>
          <Chip size="sm" theme={theme}>cara</Chip>
          <Chip size="sm" theme={theme}>birthday</Chip>
          <Chip size="sm" theme={theme}>cervo’s</Chip>
          <Chip size="sm" theme={theme} add>add tag</Chip>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { VoiceRecording, VoiceWhatShouldI, VoiceGeneratedNote });
