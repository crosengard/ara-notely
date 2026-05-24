// search.jsx — "ask your mind" — semantic LLM search across your saves.
// Three screens: prompt suggestions → typing/answering → curated results.

const _SHT = () => window.araTokens;
const _SHP = (t) => window.araPalette(t);

// ─────────────────────────────────────────────────────────────
// SCREEN 1 — empty state with prompt suggestions
// ─────────────────────────────────────────────────────────────
function SearchEmpty({ theme = 'dark' }) {
  const p = _SHP(theme);
  const groups = [
    {
      label: 'this week',
      queries: [
        'all the medical tests i wanted to get this week',
        'restaurants i saved for date night',
        'gift ideas for cara\u2019s birthday',
      ],
    },
    {
      label: 'getting ready',
      queries: [
        'outfit options for the bachelorette',
        'sandals i was considering for greece',
        'haircuts i pinned for fall',
      ],
    },
    {
      label: 'when you have time',
      queries: [
        'novels for book club',
        'long reads i saved this month',
        'kurzgesagt videos i haven\u2019t watched',
      ],
    },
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
        padding: '0 18px',
      }}>
        <span style={{ fontFamily: _SHT().sans, fontSize: 14, color: p.muted, fontWeight: 500 }}>cancel</span>
        <span style={{ fontFamily: _SHT().mono, fontSize: 10, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase' }}>ask your mind</span>
        <span style={{ width: 40 }} />
      </div>

      {/* big input — empty, blinking caret */}
      <div style={{
        position: 'absolute', top: 110, left: 18, right: 18,
        padding: '18px 18px',
        background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#fff',
        border: `0.5px solid ${_SHT().accent}`,
        borderRadius: 18,
        boxShadow: `0 0 0 3px ${_SHT().accent}20, 0 4px 18px rgba(0,0,0,0.06)`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 10 }}>
          <div style={{
            width: 26, height: 26, borderRadius: 999,
            background: _SHT().accent,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', flexShrink: 0,
          }}><Icon name="sparkle" size={13} stroke={2} /></div>
          <div style={{
            fontFamily: _SHT().serif, fontSize: 18, color: p.placeholder,
            fontStyle: 'italic', lineHeight: 1.2,
            display: 'flex', alignItems: 'center',
          }}>
            ask anything…
            <span style={{
              display: 'inline-block', width: 2, height: 22,
              background: _SHT().accent, marginLeft: 4, opacity: 0.7,
              animation: 'pulse 1.4s ease-in-out infinite',
            }} />
          </div>
        </div>
        <div style={{
          fontFamily: _SHT().sans, fontSize: 11, color: p.muted,
          paddingTop: 10, borderTop: `0.5px solid ${p.border}`,
        }}>i can find things by what they're about — not just keywords.</div>
      </div>

      {/* prompt suggestions grouped */}
      <div style={{
        position: 'absolute', top: 268, left: 18, right: 18, bottom: 30,
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column', gap: 18,
      }}>
        {groups.map((g) => (
          <div key={g.label}>
            <div style={{
              fontFamily: _SHT().mono, fontSize: 9.5, color: p.muted,
              letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 9,
            }}>{g.label}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {g.queries.map((q) => (
                <div key={q} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px', borderRadius: 11,
                  background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)',
                  border: `0.5px solid ${p.border}`,
                }}>
                  <span style={{ color: _SHT().accent, fontSize: 13 }}>↗</span>
                  <span style={{
                    flex: 1, fontFamily: _SHT().serif, fontSize: 14.5,
                    color: p.text, fontStyle: 'italic', fontWeight: 400,
                    lineHeight: 1.3, letterSpacing: -0.1,
                  }}>{q}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 2 — query typed, ara thinking
// ─────────────────────────────────────────────────────────────
function SearchTyping({ theme = 'dark' }) {
  const p = _SHP(theme);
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
        <span style={{ fontFamily: _SHT().sans, fontSize: 14, color: p.muted, fontWeight: 500 }}>cancel</span>
        <span style={{ fontFamily: _SHT().mono, fontSize: 10, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase' }}>ask your mind</span>
        <span style={{ width: 40 }} />
      </div>

      {/* typed query */}
      <div style={{
        position: 'absolute', top: 110, left: 18, right: 18,
        padding: '18px 18px',
        background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#fff',
        border: `0.5px solid ${_SHT().accent}`,
        borderRadius: 18,
        boxShadow: `0 0 0 3px ${_SHT().accent}20, 0 4px 18px rgba(0,0,0,0.06)`,
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 11 }}>
          <div style={{
            width: 26, height: 26, borderRadius: 999,
            background: _SHT().accent,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', flexShrink: 0, marginTop: 1,
          }}><Icon name="sparkle" size={13} stroke={2} /></div>
          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: _SHT().serif, fontSize: 18, lineHeight: 1.3, fontWeight: 400,
              color: p.text, fontStyle: 'italic', letterSpacing: -0.2,
            }}>
              novels i&apos;ve been meaning to read for book club<span style={{
                display: 'inline-block', width: 2, height: 18,
                background: _SHT().accent, marginLeft: 2, opacity: 0.7, verticalAlign: 'middle',
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* thinking state */}
      <div style={{
        position: 'absolute', top: 232, left: 22, right: 22,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <AraPulse label="ara is searching your mind" theme={theme} />
        <span style={{ fontFamily: _SHT().mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>scanning 142 saves</span>
      </div>

      {/* skeleton preview of results */}
      <div style={{
        position: 'absolute', top: 280, left: 18, right: 18, bottom: 100,
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column', gap: 10,
      }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={{
            display: 'flex', gap: 12,
            padding: 12, borderRadius: 14,
            background: theme === 'dark' ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0.5)',
            border: `0.5px solid ${p.border}`,
            opacity: 0.5 + (i * 0.08),
          }}>
            <div style={{
              width: 52, height: 52, borderRadius: 8,
              background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
              flexShrink: 0,
            }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
              <div style={{
                height: 12, borderRadius: 4, width: `${65 + i * 6}%`,
                background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
              }} />
              <div style={{
                height: 8, borderRadius: 4, width: `${40 + i * 4}%`,
                background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* tiny keyboard ridge at bottom (hint) */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 60,
        background: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
        borderTop: `0.5px solid ${p.border}`,
      }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 3 — results: curated list across content types
// "novels for book club" → 6 things, mixed sources, with ara's read.
// ─────────────────────────────────────────────────────────────
function SearchResults({ theme = 'dark' }) {
  const p = _SHP(theme);
  const results = [
    { kind: 'product', title: 'James — Percival Everett', sub: 'amazon · in your cart', hue: 30, badge: 'wishlist' },
    { kind: 'article', title: 'Tomorrow, and Tomorrow, and Tomorrow', sub: 'ny times review · saved jul 3', hue: 200, badge: 'review' },
    { kind: 'tweet',   title: '"All Fours by Miranda July — read this in one sitting."', sub: '@hels · saved aug 11', hue: 320 },
    { kind: 'voice',   title: 'voice note · "book club june — pachinko"', sub: '0:34 · saved may 22', hue: 0 },
    { kind: 'image',   title: 'photo · bookstore display', sub: 'mcnally jackson · october', hue: 80 },
    { kind: 'youtube', title: 'Why Demon Copperhead won the pulitzer', sub: 'youtube · 14:02', hue: 150 },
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
        padding: '0 18px',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 999,
          background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.textDim,
          transform: 'scaleX(-1)',
        }}><Icon name="chevron" size={16} /></div>
        <span style={{ fontFamily: _SHT().mono, fontSize: 10, color: p.muted, letterSpacing: 0.5, textTransform: 'uppercase' }}>ask your mind</span>
        <div style={{
          width: 32, height: 32, borderRadius: 999,
          background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.textDim,
        }}><Icon name="folder" size={14} /></div>
      </div>

      {/* compact query bar */}
      <div style={{
        position: 'absolute', top: 108, left: 18, right: 18,
        padding: '10px 12px',
        background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#fff',
        border: `0.5px solid ${p.border}`,
        borderRadius: 14,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 22, height: 22, borderRadius: 999,
          background: _SHT().accent,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', flexShrink: 0,
        }}><Icon name="sparkle" size={11} stroke={2} /></div>
        <span style={{
          flex: 1, fontFamily: _SHT().serif, fontSize: 14, color: p.text,
          fontStyle: 'italic', lineHeight: 1.2,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>novels for book club</span>
        <Icon name="close" size={13} color={p.muted} />
      </div>

      {/* ara's read */}
      <div style={{
        position: 'absolute', top: 162, left: 18, right: 18,
        padding: '14px 16px',
        background: _SHT().dawnSoft,
        border: `0.5px solid ${_SHT().accent}30`,
        borderRadius: 14,
      }}>
        <div style={{
          fontFamily: _SHT().mono, fontSize: 9.5, color: p.muted,
          letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6,
        }}>ara's read</div>
        <div style={{
          fontFamily: _SHT().serif, fontSize: 15, lineHeight: 1.4, fontWeight: 400,
          color: p.text, letterSpacing: -0.1,
        }}>i found <span style={{ fontWeight: 500 }}>6 things</span> across articles, voice notes & products — looks like you've been circling <span style={{ fontStyle: 'italic' }}>literary fiction this year</span>. James is in your amazon cart.</div>
      </div>

      {/* results list */}
      <div style={{
        position: 'absolute', top: 286, left: 18, right: 18, bottom: 20,
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column', gap: 7,
      }}>
        <div style={{
          fontFamily: _SHT().mono, fontSize: 9.5, color: p.muted,
          letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 2,
        }}>6 saves · sorted by relevance</div>
        {results.map((r, i) => (
          <div key={i} style={{
            display: 'flex', gap: 11, padding: 10, borderRadius: 12,
            background: p.surface,
            border: `0.5px solid ${p.border}`,
          }}>
            <div style={{ width: 54, height: 54, borderRadius: 8, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
              <Placeholder caption="" height={54} hue={r.hue} theme={theme} />
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{
                fontFamily: _SHT().sans, fontSize: 12.5, fontWeight: 500, color: p.text,
                lineHeight: 1.25, letterSpacing: -0.1, marginBottom: 4,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>{r.title}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <SourceBadge kind={r.kind} theme={theme} dim />
                <span style={{
                  fontFamily: _SHT().mono, fontSize: 9, color: p.muted,
                  letterSpacing: 0.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>{r.sub}</span>
              </div>
            </div>
            {r.badge && (
              <div style={{
                alignSelf: 'center', padding: '3px 8px', borderRadius: 999,
                background: _SHT().accent + '18',
                fontFamily: _SHT().mono, fontSize: 9, color: _SHT().accent,
                letterSpacing: 0.4, textTransform: 'uppercase', fontWeight: 500,
              }}>{r.badge}</div>
            )}
          </div>
        ))}

        {/* save as space */}
        <div style={{
          marginTop: 'auto',
          padding: '10px 14px', borderRadius: 12,
          background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.7)',
          border: `1px dashed ${p.borderStrong}`,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <Icon name="folder" size={15} color={p.textDim} />
          <span style={{
            flex: 1, fontFamily: _SHT().sans, fontSize: 12, color: p.text, fontWeight: 500,
          }}>save this as a space · "book club"</span>
          <Icon name="plus" size={13} color={p.muted} />
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { SearchEmpty, SearchTyping, SearchResults });
