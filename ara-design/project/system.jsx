// system.jsx — ara design system specimen.
// One wide artboard (not phone-shaped) showing tokens + components.

const _ST = () => window.araTokens;
const _SP = (t) => window.araPalette(t);

function System({ theme = 'dark' }) {
  const p = _SP(theme);
  const Section = ({ title, kicker, children, style }) =>
  <div style={{
    padding: 28, borderRadius: 20,
    background: p.surface, border: `0.5px solid ${p.border}`,
    ...style
  }}>
      <div style={{ ...{
        fontFamily: _ST().mono, fontSize: 10, color: p.muted,
        letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 4
      }, fontFamily: "\"Geist Mono\"" }}>{kicker}</div>
      <div style={{
      fontFamily: _ST().serif, fontSize: 22, color: p.text,
      letterSpacing: -0.4, marginBottom: 22, fontWeight: 400
    }}>{title}</div>
      {children}
    </div>;


  const Swatch = ({ name, value, label, contrastText }) =>
  <div style={{
    borderRadius: 12, overflow: 'hidden',
    border: `0.5px solid ${p.border}`
  }}>
      <div style={{ background: value, height: 70 }} />
      <div style={{
      padding: '8px 10px',
      background: theme === 'dark' ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.025)'
    }}>
        <div style={{ fontFamily: _ST().sans, fontSize: 12, color: p.text, fontWeight: 500 }}>{name}</div>
        <div style={{ fontFamily: _ST().mono, fontSize: 9.5, color: p.muted, marginTop: 2 }}>{label || value}</div>
      </div>
    </div>;


  return (
    <div style={{
      width: '100%', height: '100%', background: p.bg,
      padding: 40, overflow: 'auto', fontFamily: _ST().sans
    }}>
      {/* HEADER */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 8 }}>
          <AraWordmark size={64} theme={theme} weight={400} />
          <div style={{
            padding: '6px 12px', borderRadius: 999,
            background: _ST().gradientSoft,
            border: `0.5px solid ${_ST().orange}40`,
            fontFamily: _ST().mono, fontSize: 10, color: p.text,
            letterSpacing: 0.6, textTransform: 'uppercase'
          }}>design system · v0.1</div>
        </div>
        <div style={{
          fontFamily: _ST().serif, fontSize: 24, color: p.textDim,
          letterSpacing: -0.4, fontStyle: 'italic', fontWeight: 400,
          maxWidth: 600, lineHeight: 1.3
        }}>a quiet companion for everything you wanted to remember.</div>
      </div>

      {/* GRID */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18
      }}>

        {/* — COLOR — */}
        <Section kicker="01 · color" title="paper, ink, slate, cream.">
          <div style={{ marginBottom: 14 }}>
            <div style={{
              fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
              letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8
            }}>signature · slate + warm cream</div>
            <div style={{
              height: 76, borderRadius: 12, marginBottom: 8,
              background: _ST().dawn,
              border: `0.5px solid ${p.border}`
            }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
              <div style={{ height: 32, borderRadius: 6, background: _ST().accent, position: 'relative', border: `0.5px solid ${p.border}` }}>
                <div style={{ position: 'absolute', bottom: 4, left: 6, fontFamily: _ST().mono, fontSize: 9, color: '#fff', letterSpacing: 0.3 }}>{_ST().accent}</div>
              </div>
              <div style={{ height: 32, borderRadius: 6, background: _ST().warm, position: 'relative', border: `0.5px solid ${p.border}` }}>
                <div style={{ position: 'absolute', bottom: 4, left: 6, fontFamily: _ST().mono, fontSize: 9, color: 'rgba(0,0,0,0.6)', letterSpacing: 0.3 }}>{_ST().warm}</div>
              </div>
            </div>
          </div>

          <div style={{
            fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
            letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8
          }}>surfaces · {theme} · {_ST().palette}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            <Swatch name="bg" value={p.bg} label={p.bg} />
            <Swatch name="surface" value={p.surface} label={p.surface} />
            <Swatch name="surface 2" value={p.surface2} label={p.surface2} />
            <Swatch name="text" value={p.text} label={p.text} />
          </div>
        </Section>

        {/* — TYPE — */}
        <Section kicker="02 · type" title="newsreader serif · dm sans · jetbrains mono.">
          {/* serif specimen */}
          <div style={{
            fontFamily: _ST().serif, fontSize: 56, color: p.text,
            letterSpacing: -1.4, lineHeight: 0.95, fontWeight: 400, marginBottom: 6
          }}>ara</div>
          <div style={{
            fontFamily: _ST().serif, fontSize: 26, color: p.text, fontStyle: 'italic',
            letterSpacing: -0.6, marginBottom: 4, fontWeight: 400
          }}>kept. just for you.</div>
          <div style={{
            fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
            letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 18
          }}>newsreader · 400 / italic · headlines & brand moments only</div>

          {/* sans specimen */}
          <div style={{ marginBottom: 14, padding: '14px 0', borderTop: `0.5px solid ${p.border}`, borderBottom: `0.5px solid ${p.border}` }}>
            <div style={{
              fontFamily: _ST().sans, fontSize: 22, color: p.text,
              fontWeight: 500, letterSpacing: -0.4, marginBottom: 3
            }}>what part mattered most?</div>
            <div style={{
              fontFamily: _ST().sans, fontSize: 15, color: p.text, fontWeight: 500,
              letterSpacing: -0.1, marginBottom: 3
            }}>tap one or more — i'll write the note around it.</div>
            <div style={{
              fontFamily: _ST().sans, fontSize: 12.5, color: p.textDim,
              letterSpacing: -0.05
            }}>body copy reads at 13px. comfortable line-height. neutral, warm.</div>
            <div style={{
              fontFamily: _ST().sans, fontSize: 10.5, color: p.muted,
              marginTop: 6
            }}>caption · 11px · for cards and metadata</div>
          </div>

          {/* mono specimen */}
          <div style={{
            fontFamily: _ST().mono, fontSize: 11, color: p.muted,
            letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 3
          }}>02:14:03 · podcast · just now</div>
          <div style={{
            fontFamily: _ST().mono, fontSize: 10, color: p.muted,
            letterSpacing: 0.4
          }}>onest · for everything else. quiet, humanist, calm.</div>
          <div style={{
            fontFamily: _ST().mono, fontSize: 10, color: p.muted,
            letterSpacing: 0.4,
          }}>geist mono · structural anchors only</div>
        </Section>

        {/* — SOURCE BADGES — */}
        <Section kicker="03 · source badges" title="every saved thing knows what it is.">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
            {['youtube', 'article', 'image', 'voice', 'note', 'product', 'tweet', 'podcast', 'pdf', 'link'].map((k) =>
            <SourceBadge key={k} kind={k} theme={theme} />
            )}
          </div>
          <div style={{
            fontFamily: _ST().sans, fontSize: 12, color: p.textDim,
            lineHeight: 1.5, marginBottom: 12
          }}>tiny, monochromatic, mono-typed. always corner-pinned. never the loudest thing on the card.</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.025)' }}>
            <SourceBadge kind="youtube" theme={theme} />
            <span style={{ fontFamily: _ST().mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>→</span>
            <span style={{ fontFamily: _ST().sans, fontSize: 12, color: p.textDim }}>defines the icon, action, and parsing pipeline.</span>
          </div>
        </Section>

        {/* — CHIPS — */}
        <Section kicker="04 · chips" title="how ara holds your context.">
          <div style={{ marginBottom: 18 }}>
            <div style={{
              fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
              letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8
            }}>topic chips · unselected → selected</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <Chip theme={theme}>biomarkers</Chip>
              <Chip theme={theme}>walking after meals</Chip>
              <Chip theme={theme} selected>insulin resistance</Chip>
              <Chip theme={theme} selected>heart disease</Chip>
              <Chip theme={theme} add>add tag</Chip>
            </div>
          </div>

          <div>
            <div style={{
              fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
              letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8
            }}>linked concepts · with dot</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <Chip theme={theme} leadingDot>heart health</Chip>
              <Chip theme={theme} leadingDot>exercise</Chip>
              <Chip theme={theme} leadingDot>bloodwork</Chip>
              <Chip theme={theme} leadingDot>aging well</Chip>
            </div>
          </div>
        </Section>

        {/* — BUTTONS & DOCK — */}
        <Section kicker="05 · controls" title="primary, secondary, dock.">
          <div style={{
            height: 52, borderRadius: 26,
            background: _ST().gradient,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            color: '#fff',
            boxShadow: `0 8px 24px ${_ST().orange}55, inset 0 1px 0 rgba(255,255,255,0.25)`,
            fontFamily: _ST().sans, fontSize: 15, fontWeight: 600, letterSpacing: -0.1,
            marginBottom: 10
          }}>
            save & tell ara what mattered
            <Icon name="arrow" size={17} stroke={2.2} color="#fff" />
          </div>
          <div style={{
            height: 48, borderRadius: 24,
            background: theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: p.text,
            fontFamily: _ST().sans, fontSize: 14, fontWeight: 500,
            marginBottom: 16
          }}>secondary action</div>

          <div style={{
            fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
            letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8
          }}>bottom dock — floating glass</div>
          <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 4,
              padding: 5, borderRadius: 999,
              background: theme === 'dark' ? 'rgba(20,18,26,0.78)' : 'rgba(255,255,255,0.78)',
              backdropFilter: 'blur(20px) saturate(180%)',
              border: `0.5px solid ${p.border}`,
              boxShadow: '0 8px 32px rgba(0,0,0,0.25)'
            }}>
              <div style={{ width: 32, height: 32, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.text }}><Icon name="home" size={16} /></div>
              <div style={{ width: 32, height: 32, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.muted }}><Icon name="search" size={16} /></div>
              <div style={{ width: 40, height: 40, borderRadius: 999, background: _ST().gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: `0 4px 14px ${_ST().orange}66` }}><Icon name="plus" size={18} stroke={2.2} /></div>
              <div style={{ width: 32, height: 32, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.muted }}><Icon name="mic" size={16} /></div>
              <div style={{ width: 32, height: 32, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.muted }}><Icon name="sparkle" size={16} /></div>
            </div>
          </div>
        </Section>

        {/* — VOICE & THINKING — */}
        <Section kicker="06 · ara presence" title="how ara shows up.">
          <div style={{ marginBottom: 14 }}>
            <div style={{
              fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
              letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8
            }}>waveform · idle & active</div>
            <div style={{ padding: '10px 14px', borderRadius: 12, background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)', marginBottom: 6, border: `0.5px solid ${p.border}` }}>
              <Waveform width={290} height={26} color={_ST().orange} played={0.45} theme={theme} />
            </div>
            <div style={{ padding: '10px 14px', borderRadius: 12, background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)', border: `0.5px solid ${p.border}` }}>
              <Waveform width={290} height={26} color={p.muted} played={0} theme={theme} />
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div style={{
              fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
              letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8
            }}>thinking states</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <AraPulse label="ara is listening" theme={theme} />
              <AraPulse label="ara is thinking" theme={theme} />
              <AraPulse label="ara analyzed 12 topics" theme={theme} />
            </div>
          </div>

          <div>
            <div style={{
              fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
              letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8
            }}>app icon · two arcs</div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
              <AraAppIcon size={34} theme={theme} />
              <AraAppIcon size={44} theme={theme} />
              <AraAppIcon size={60} theme={theme} />
              <AraAppIcon size={60} theme={theme} variant="cream" />
            </div>
          </div>
        </Section>

        {/* — VOICE & TONE — */}
        <Section kicker="07 · voice" title="how ara talks." style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
            <div>
              <div style={{
                fontFamily: _ST().mono, fontSize: 9.5, color: _ST().orange,
                letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6
              }}>does</div>
              <div style={{ fontFamily: _ST().serif, fontSize: 17, color: p.text, fontStyle: 'italic', lineHeight: 1.3, marginBottom: 8, fontWeight: 400 }}>"what part mattered most?"</div>
              <div style={{ fontFamily: _ST().serif, fontSize: 17, color: p.text, fontStyle: 'italic', lineHeight: 1.3, marginBottom: 8, fontWeight: 400 }}>"kept. just for you."</div>
              <div style={{ fontFamily: _ST().serif, fontSize: 17, color: p.text, fontStyle: 'italic', lineHeight: 1.3, fontWeight: 400 }}>"say what's on your mind."</div>
            </div>
            <div>
              <div style={{
                fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
                letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6
              }}>never</div>
              <div style={{ fontFamily: _ST().sans, fontSize: 14, color: p.textDim, lineHeight: 1.4, marginBottom: 8, textDecoration: 'line-through' }}>"successfully saved item to library!"</div>
              <div style={{ fontFamily: _ST().sans, fontSize: 14, color: p.textDim, lineHeight: 1.4, marginBottom: 8, textDecoration: 'line-through' }}>"+ create a new note"</div>
              <div style={{ fontFamily: _ST().sans, fontSize: 14, color: p.textDim, lineHeight: 1.4, textDecoration: 'line-through' }}>"AI-powered transcription engine"</div>
            </div>
            <div>
              <div style={{
                fontFamily: _ST().mono, fontSize: 9.5, color: p.muted,
                letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6
              }}>principles</div>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {['lowercase, almost always.', 'says "i" — not "the app".', 'asks before it assumes.', 'a librarian, not a feed.'].map((line) =>
                <li key={line} style={{
                  fontFamily: _ST().sans, fontSize: 12.5, color: p.text,
                  lineHeight: 1.4, paddingLeft: 12, position: 'relative'
                }}>
                    <span style={{ position: 'absolute', left: 0, top: 6, width: 4, height: 4, borderRadius: '50%', background: _ST().gradient }} />
                    {line}
                  </li>
                )}
              </ul>
            </div>
          </div>
        </Section>

      </div>
    </div>);

}

Object.assign(window, { System });