// home.jsx — Library / home screen variations.
// Three layouts: masonry (default), uniform grid, stream.

const _T = () => window.araTokens;
const _P = (t) => window.araPalette(t);

// ─────────────────────────────────────────────────────────────
// Shared chrome at the top of the home screen — wordmark + LLM search
// ─────────────────────────────────────────────────────────────
function HomeHeader({ theme = 'dark', filter = 'everything', searchPlaceholder = 'what are all the medical tests i need this week?', searchActive = false }) {
  const p = _P(theme);
  const filters = ['everything', 'spaces', 'today'];
  return (
    <div style={{ padding: '0 18px', marginTop: 8 }}>
      {/* wordmark row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <AraIcon size={26} />
          <AraWordmark size={22} theme={theme} />
          <span style={{
            fontFamily: _T().mono, fontSize: 10, color: p.muted,
            letterSpacing: 0.4, textTransform: 'uppercase', marginLeft: 6,
          }}>142</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 999,
            background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: p.textDim,
          }}><Icon name="grid" size={15} /></div>
          <div style={{
            width: 32, height: 32, borderRadius: 999,
            background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: p.textDim,
          }}><Icon name="settings" size={15} /></div>
        </div>
      </div>

      {/* LLM search bar — the front door */}
      <div style={{
        background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#fff',
        border: `0.5px solid ${searchActive ? _T().accent : p.border}`,
        borderRadius: 18,
        padding: '14px 14px',
        boxShadow: searchActive
          ? `0 0 0 3px ${_T().accent}25, 0 4px 18px rgba(0,0,0,0.06)`
          : '0 1px 2px rgba(0,0,0,0.03), 0 4px 14px rgba(0,0,0,0.04)',
        marginBottom: 12,
        display: 'flex', alignItems: 'flex-start', gap: 11,
      }}>
        <div style={{
          width: 26, height: 26, borderRadius: 999,
          background: _T().accent,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', flexShrink: 0, marginTop: 1,
        }}><Icon name="sparkle" size={13} stroke={2} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: _T().mono, fontSize: 9.5, color: p.muted,
            letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 4,
          }}>ask your mind</div>
          <div style={{
            fontFamily: _T().serif, fontSize: 16, lineHeight: 1.3, fontWeight: 400,
            fontStyle: 'italic',
            color: searchActive ? p.text : p.placeholder,
            letterSpacing: -0.2,
          }}>{searchPlaceholder}</div>
        </div>
        <div style={{
          width: 26, height: 26, borderRadius: 999,
          background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: p.textDim, flexShrink: 0,
        }}><Icon name="mic" size={13} /></div>
      </div>

      {/* example queries row — horizontal scroll */}
      {!searchActive && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 14, overflowX: 'hidden' }}>
          {['outfits for the bachelorette', 'novels for book club', 'wine bars i saved'].map((q, i) => (
            <div key={i} style={{
              padding: '5px 10px', borderRadius: 999,
              background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
              border: `0.5px solid ${p.border}`,
              fontFamily: _T().sans, fontSize: 11, color: p.textDim,
              letterSpacing: -0.05, whiteSpace: 'nowrap', flexShrink: 0,
              display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <span style={{ color: _T().accent, fontSize: 10 }}>↗</span>
              {q}
            </div>
          ))}
        </div>
      )}

      {/* filter tabs */}
      <div style={{ display: 'flex', gap: 2, marginBottom: 16, alignItems: 'center' }}>
        {filters.map(f => (
          <div key={f} style={{
            padding: '6px 12px', borderRadius: 999,
            fontFamily: _T().sans, fontSize: 12, fontWeight: 500,
            color: f === filter ? p.text : p.muted,
            background: f === filter
              ? (theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)')
              : 'transparent',
            letterSpacing: -0.05,
          }}>{f}</div>
        ))}
        <div style={{ flex: 1 }} />
        <span style={{
          fontFamily: _T().mono, fontSize: 9.5, color: p.muted,
          letterSpacing: 0.4, textTransform: 'uppercase',
        }}>6 added today</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Card content blocks — each saved item type
// ─────────────────────────────────────────────────────────────

function YouTubeCard({ theme = 'dark', tall = false }) {
  const p = _P(theme);
  return (
    <div style={{
      background: p.surface, borderRadius: 18, overflow: 'hidden',
      border: `0.5px solid ${p.border}`,
    }}>
      <div style={{ position: 'relative' }}>
        <Placeholder caption="emma chamberlain · paris vlog" height={tall ? 200 : 140} hue={340} theme={theme} />
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <SourceBadge kind="youtube" theme={theme} />
        </div>
        <div style={{
          position: 'absolute', bottom: 10, right: 10,
          fontFamily: _T().mono, fontSize: 10, color: '#fff',
          background: 'rgba(0,0,0,0.55)', padding: '3px 6px', borderRadius: 4,
          letterSpacing: 0.3,
        }}>23:14</div>
        {/* play affordance */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%,-50%)',
          width: 40, height: 40, borderRadius: '50%',
          background: 'rgba(255,255,255,0.92)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}><Icon name="play" size={16} color="#111" /></div>
      </div>
      <div style={{ padding: '11px 13px 13px' }}>
        <div style={{
          fontFamily: _T().sans, fontSize: 13.5, fontWeight: 500,
          color: p.text, lineHeight: 1.3, marginBottom: 6,
        }}>everything i ate in paris (cafe rec list)</div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <Chip size="sm" theme={theme}>paris</Chip>
          <Chip size="sm" theme={theme}>cafes</Chip>
        </div>
      </div>
    </div>
  );
}

function ArticleCard({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      background: p.surface, borderRadius: 18, overflow: 'hidden',
      border: `0.5px solid ${p.border}`, padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <SourceBadge kind="article" theme={theme} />
        <span style={{ fontFamily: _T().mono, fontSize: 9.5, color: p.muted }}>5 min</span>
      </div>
      <div style={{
        fontFamily: _T().serif, fontSize: 17, lineHeight: 1.2, fontWeight: 400,
        color: p.text, letterSpacing: -0.3, marginBottom: 10,
      }}>The 36 hours: brooklyn.</div>
      <div style={{
        fontFamily: _T().sans, fontSize: 11.5, color: p.textDim,
        lineHeight: 1.45, marginBottom: 14,
      }}>An itinerary for a long weekend — natural wine on Grand St, the new sauna in Williamsburg, and a Sunday market worth setting an alarm for.</div>
      <div style={{
        fontFamily: _T().mono, fontSize: 9.5, color: p.muted,
        letterSpacing: 0.4, textTransform: 'uppercase',
      }}>nytimes.com · 3d</div>
    </div>
  );
}

function VoiceCard({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      background: p.surface, borderRadius: 18, overflow: 'hidden',
      border: `0.5px solid ${p.border}`, padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <SourceBadge kind="voice" theme={theme} />
        <span style={{ fontFamily: _T().mono, fontSize: 9.5, color: p.muted }}>0:47</span>
      </div>
      <Waveform width={210} height={28} color={_T().orange} played={0} theme={theme} />
      <div style={{
        fontFamily: _T().sans, fontSize: 12.5, color: p.textDim,
        lineHeight: 1.45, marginTop: 12, fontStyle: 'italic',
      }}>"gift idea for cara — the east fork mug set in eggshell..."</div>
    </div>
  );
}

function ProductCard({ theme = 'dark', kind = 'outfit' }) {
  const p = _P(theme);
  const data = kind === 'outfit'
    ? { caption: 'linen wrap dress · faithfull', hue: 35, price: '$248', title: 'Faithfull · Mira midi dress', source: 'revolve.com' }
    : { caption: 'kindle paperwhite · amazon', hue: 200, price: '$139', title: 'Kindle Paperwhite (16gb)', source: 'amazon.com' };
  return (
    <div style={{
      background: p.surface, borderRadius: 18, overflow: 'hidden',
      border: `0.5px solid ${p.border}`,
    }}>
      <div style={{ position: 'relative' }}>
        <Placeholder caption={data.caption} height={180} hue={data.hue} theme={theme} />
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <SourceBadge kind="product" theme={theme} />
        </div>
        <div style={{
          position: 'absolute', bottom: 10, right: 10,
          fontFamily: _T().mono, fontSize: 11, color: '#fff', fontWeight: 500,
          background: 'rgba(0,0,0,0.65)', padding: '4px 8px', borderRadius: 999,
        }}>{data.price}</div>
      </div>
      <div style={{ padding: '11px 13px 13px' }}>
        <div style={{
          fontFamily: _T().sans, fontSize: 13, fontWeight: 500,
          color: p.text, lineHeight: 1.25, marginBottom: 3,
        }}>{data.title}</div>
        <div style={{ fontFamily: _T().mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>{data.source}</div>
      </div>
    </div>
  );
}

// Event from Eventbrite / Resy / Dice
function EventCard({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      background: p.surface, borderRadius: 18, overflow: 'hidden',
      border: `0.5px solid ${p.border}`,
    }}>
      <div style={{ position: 'relative' }}>
        <Placeholder caption="phoebe bridgers · brooklyn steel" height={160} hue={260} theme={theme} />
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <SourceBadge kind="link" theme={theme} />
        </div>
        {/* date tile */}
        <div style={{
          position: 'absolute', bottom: 12, left: 12,
          width: 44, height: 50, borderRadius: 8,
          background: 'rgba(255,255,255,0.96)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: '4px 0',
        }}>
          <span style={{ fontFamily: _T().mono, fontSize: 8.5, color: '#c92e3a', textTransform: 'uppercase', letterSpacing: 0.6, fontWeight: 600 }}>nov</span>
          <span style={{ fontFamily: _T().serif, fontSize: 22, color: '#111', lineHeight: 1, fontWeight: 500, marginTop: 1 }}>14</span>
        </div>
      </div>
      <div style={{ padding: '11px 13px 13px' }}>
        <div style={{
          fontFamily: _T().sans, fontSize: 13.5, fontWeight: 500,
          color: p.text, lineHeight: 1.25, marginBottom: 3,
        }}>Phoebe Bridgers · live</div>
        <div style={{ fontFamily: _T().mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3, marginBottom: 8 }}>brooklyn steel · 8pm · dice.fm</div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <Chip size="sm" theme={theme}>concert</Chip>
          <Chip size="sm" theme={theme}>w/ riley</Chip>
        </div>
      </div>
    </div>
  );
}

// Recipe from NYT Cooking / Half Baked Harvest / Instagram reel
function RecipeCard({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      background: p.surface, borderRadius: 18, overflow: 'hidden',
      border: `0.5px solid ${p.border}`,
    }}>
      <div style={{ position: 'relative' }}>
        <Placeholder caption="lemon ricotta pasta · half baked harvest" height={150} hue={75} theme={theme} />
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <SourceBadge kind="article" theme={theme} />
        </div>
        <div style={{
          position: 'absolute', bottom: 10, right: 10,
          fontFamily: _T().mono, fontSize: 9.5, color: '#fff',
          background: 'rgba(0,0,0,0.6)', padding: '3px 7px', borderRadius: 999,
        }}>25 min</div>
      </div>
      <div style={{ padding: '11px 13px 13px' }}>
        <div style={{
          fontFamily: _T().sans, fontSize: 13, fontWeight: 500,
          color: p.text, lineHeight: 1.25, marginBottom: 3,
        }}>One-pot lemon ricotta pasta</div>
        <div style={{ fontFamily: _T().mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>cooking.nytimes · sunday dinner</div>
      </div>
    </div>
  );
}

// Restaurant or place
function PlaceCard({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      background: p.surface, borderRadius: 18, overflow: 'hidden',
      border: `0.5px solid ${p.border}`, padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <SourceBadge kind="link" theme={theme} />
        <span style={{ fontFamily: _T().mono, fontSize: 9.5, color: p.muted }}>L.E.S · 8 min</span>
      </div>
      <div style={{
        fontFamily: _T().serif, fontSize: 18, lineHeight: 1.15, fontWeight: 400,
        color: p.text, letterSpacing: -0.3, marginBottom: 6,
      }}>Cervo's<span style={{ fontStyle: 'italic', color: p.muted, fontSize: 14 }}> · resy</span></div>
      <div style={{
        fontFamily: _T().sans, fontSize: 11.5, color: p.textDim,
        lineHeight: 1.45, marginBottom: 10,
      }}>portuguese seafood. natural wine list. low-lit and worth the wait. priya said it's her favorite.</div>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        <Chip size="sm" theme={theme}>dinner</Chip>
        <Chip size="sm" theme={theme}>special occasion</Chip>
      </div>
    </div>
  );
}

function ImageCard({ theme = 'dark', tall = true, hue = 280, caption = 'sunset · brooklyn' }) {
  return (
    <div style={{
      borderRadius: 18, overflow: 'hidden',
      position: 'relative', border: `0.5px solid ${_P(theme).border}`,
    }}>
      <Placeholder caption={caption} height={tall ? 280 : 180} hue={hue} theme={theme} />
      <div style={{ position: 'absolute', top: 10, left: 10 }}>
        <SourceBadge kind="image" theme={theme} />
      </div>
    </div>
  );
}

function TweetCard({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      background: p.surface, borderRadius: 18, overflow: 'hidden',
      border: `0.5px solid ${p.border}`, padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <SourceBadge kind="tweet" theme={theme} />
        <span style={{ fontFamily: _T().mono, fontSize: 9.5, color: p.muted }}>@arielle.tiktok</span>
      </div>
      <div style={{
        fontFamily: _T().serif, fontSize: 15, lineHeight: 1.35, fontWeight: 400,
        color: p.text, letterSpacing: -0.2, marginBottom: 10,
      }}>"hot take: the best fall outfit is a worn-in cashmere crew, denim, and the loafer your mom would borrow."</div>
      <div style={{
        fontFamily: _T().mono, fontSize: 9.5, color: p.muted,
        letterSpacing: 0.3,
      }}>tiktok · saved 2d ago</div>
    </div>
  );
}

function NoteCard({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      background: _T().gradientSoft,
      borderRadius: 18, overflow: 'hidden',
      border: `0.5px solid ${_T().orange}40`, padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <SourceBadge kind="note" theme={theme} />
        <span style={{ fontFamily: _T().mono, fontSize: 9.5, color: p.muted }}>just now</span>
      </div>
      <div style={{
        fontFamily: _T().sans, fontSize: 13, lineHeight: 1.5,
        color: p.text,
      }}>idea: for cara's birthday — east fork mug set in eggshell, and dinner at cervo's on saturday.</div>
    </div>
  );
}

function QuickAddCard({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      background: theme === 'dark' ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.02)',
      borderRadius: 18,
      border: `1px dashed ${p.borderStrong}`,
      padding: 16, minHeight: 130,
      display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    }}>
      <div style={{
        fontFamily: _T().mono, fontSize: 9.5, color: p.muted,
        letterSpacing: 0.4, textTransform: 'uppercase',
      }}>new quick note</div>
      <div style={{
        fontFamily: _T().serif, fontSize: 18, color: p.placeholder,
        fontStyle: 'italic', lineHeight: 1.3,
      }}>jot a thought…</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <span style={{
          width: 28, height: 28, borderRadius: 999,
          background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.textDim,
        }}><Icon name="mic" size={14} /></span>
        <span style={{
          width: 28, height: 28, borderRadius: 999,
          background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.textDim,
        }}><Icon name="plus" size={14} /></span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Bottom dock — compose button + tabs
// ─────────────────────────────────────────────────────────────
function BottomDock({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      position: 'absolute', bottom: 26, left: 0, right: 0,
      display: 'flex', justifyContent: 'center', zIndex: 30,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 4,
        padding: 5, borderRadius: 999,
        background: theme === 'dark' ? 'rgba(20,18,26,0.78)' : 'rgba(255,255,255,0.78)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        border: `0.5px solid ${p.border}`,
        boxShadow: '0 8px 32px rgba(0,0,0,0.25), 0 2px 8px rgba(0,0,0,0.12)',
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: p.text,
        }}><Icon name="home" size={18} /></div>
        <div style={{
          width: 36, height: 36, borderRadius: 999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: p.muted,
        }}><Icon name="search" size={18} /></div>
        <div style={{
          width: 44, height: 44, borderRadius: 999,
          background: _T().gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff',
          boxShadow: `0 4px 16px ${_T().orange}66, inset 0 1px 0 rgba(255,255,255,0.3)`,
        }}><Icon name="plus" size={20} stroke={2.2} /></div>
        <div style={{
          width: 36, height: 36, borderRadius: 999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: p.muted,
        }}><Icon name="mic" size={18} /></div>
        <div style={{
          width: 36, height: 36, borderRadius: 999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: p.muted,
        }}><Icon name="sparkle" size={18} /></div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// LAYOUT 1 — Masonry (default, two-column lifestyle mix)
// ─────────────────────────────────────────────────────────────
function HomeMasonry({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      width: '100%', height: '100%', background: p.bg, overflow: 'hidden',
      paddingTop: 54, position: 'relative',
    }}>
      <HomeHeader theme={theme} />
      <div style={{ padding: '4px 18px 100px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {/* left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <QuickAddCard theme={theme} />
          <ProductCard theme={theme} kind="outfit" />
          <ImageCard theme={theme} tall={true} hue={20} caption="live · dinner @ home" />
          <RecipeCard theme={theme} />
          <TweetCard theme={theme} />
        </div>
        {/* right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <EventCard theme={theme} />
          <VoiceCard theme={theme} />
          <PlaceCard theme={theme} />
          <YouTubeCard theme={theme} />
          <ProductCard theme={theme} kind="amazon" />
          <NoteCard theme={theme} />
        </div>
      </div>
      <BottomDock theme={theme} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// LAYOUT 2 — Uniform grid (square cards, very ordered)
// ─────────────────────────────────────────────────────────────
function HomeUniform({ theme = 'dark' }) {
  const p = _P(theme);
  const tile = (kind, hue, caption, label) => (
    <div style={{
      aspectRatio: '1/1', borderRadius: 16, overflow: 'hidden',
      position: 'relative', background: p.surface, border: `0.5px solid ${p.border}`,
    }}>
      <Placeholder caption={caption} height="100%" hue={hue} theme={theme} />
      <div style={{ position: 'absolute', top: 8, left: 8 }}>
        <SourceBadge kind={kind} theme={theme} />
      </div>
      {label && (
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: '24px 10px 10px',
          background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
          fontFamily: _T().sans, fontSize: 11.5, fontWeight: 500,
          color: '#fff', lineHeight: 1.25,
        }}>{label}</div>
      )}
    </div>
  );
  const textTile = (kind, content, sub) => (
    <div style={{
      aspectRatio: '1/1', borderRadius: 16,
      background: p.surface, border: `0.5px solid ${p.border}`,
      padding: 12, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    }}>
      <SourceBadge kind={kind} theme={theme} />
      <div style={{
        fontFamily: _T().serif, fontSize: 13.5, lineHeight: 1.3,
        color: p.text, letterSpacing: -0.2,
      }}>{content}</div>
      <div style={{ fontFamily: _T().mono, fontSize: 9, color: p.muted, letterSpacing: 0.3 }}>{sub}</div>
    </div>
  );
  return (
    <div style={{
      width: '100%', height: '100%', background: p.bg, overflow: 'hidden',
      paddingTop: 54, position: 'relative',
    }}>
      <HomeHeader theme={theme} />
      <div style={{ padding: '4px 18px 100px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        {tile('product', 35, 'linen dress', '$248 · revolve')}
        {tile('link', 260, 'phoebe · nov 14', 'concert · w/ riley')}
        {tile('image', 20, 'live photo · cara', null)}
        {textTile('voice', '"east fork mugs for cara\'s birthday"', '0:47 · 2h')}
        {tile('youtube', 340, 'paris vlog', 'cafes to try')}
        {tile('image', 75, 'pasta night', null)}
        {tile('product', 200, 'kindle', '$139')}
        {textTile('link', 'cervo\'s · l.e.s', 'natural wine · resy')}
        {tile('image', 280, 'sunset · brooklyn', null)}
      </div>
      <BottomDock theme={theme} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// LAYOUT 3 — Stream (full-width feed, one card per row)
// ─────────────────────────────────────────────────────────────
function HomeStream({ theme = 'dark' }) {
  const p = _P(theme);
  return (
    <div style={{
      width: '100%', height: '100%', background: p.bg, overflow: 'hidden',
      paddingTop: 54, position: 'relative',
    }}>
      <HomeHeader theme={theme} />
      <div style={{ padding: '4px 18px 100px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* hero event card */}
        <div style={{ borderRadius: 22, overflow: 'hidden', position: 'relative' }}>
          <Placeholder caption="phoebe bridgers · brooklyn steel" height={220} hue={260} theme={theme} />
          <div style={{ position: 'absolute', top: 14, left: 14 }}>
            <SourceBadge kind="link" theme={theme} />
          </div>
          {/* date tile */}
          <div style={{
            position: 'absolute', top: 14, right: 14,
            width: 48, height: 54, borderRadius: 10,
            background: 'rgba(255,255,255,0.96)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            padding: '4px 0',
          }}>
            <span style={{ fontFamily: _T().mono, fontSize: 9, color: '#c92e3a', textTransform: 'uppercase', letterSpacing: 0.7, fontWeight: 600 }}>nov</span>
            <span style={{ fontFamily: _T().serif, fontSize: 24, color: '#111', lineHeight: 1, fontWeight: 500, marginTop: 2 }}>14</span>
          </div>
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            padding: '40px 16px 16px',
            background: 'linear-gradient(transparent, rgba(0,0,0,0.85))',
          }}>
            <div style={{
              display: 'inline-flex', padding: '3px 8px', borderRadius: 999,
              background: 'rgba(255,255,255,0.18)',
              fontFamily: _T().mono, fontSize: 9.5, color: '#fff',
              letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 8,
            }}>you flagged · w/ riley</div>
            <div style={{
              fontFamily: _T().sans, fontSize: 17, fontWeight: 500,
              color: '#fff', lineHeight: 1.25, letterSpacing: -0.3,
            }}>Phoebe Bridgers · brooklyn steel · 8pm</div>
          </div>
        </div>

        {/* horizontal scroll of "today's saves" */}
        <div>
          <div style={{
            display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
            marginBottom: 10,
          }}>
            <div style={{
              fontFamily: _T().serif, fontSize: 18, color: p.text,
              letterSpacing: -0.3,
            }}>today</div>
            <span style={{ fontFamily: _T().mono, fontSize: 9.5, color: p.muted, letterSpacing: 0.3 }}>6 saved</span>
          </div>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '0 -18px', padding: '0 18px' }}>
            <div style={{ flexShrink: 0, width: 130 }}>
              <ImageCard theme={theme} tall={false} hue={20} caption="live · dinner" />
            </div>
            <div style={{ flexShrink: 0, width: 130 }}>
              <ImageCard theme={theme} tall={false} hue={75} caption="pasta · sunday" />
            </div>
            <div style={{ flexShrink: 0, width: 130 }}>
              <ImageCard theme={theme} tall={false} hue={340} caption="outfit ref" />
            </div>
            <div style={{ flexShrink: 0, width: 130 }}>
              <ImageCard theme={theme} tall={false} hue={200} caption="kindle" />
            </div>
          </div>
        </div>

        <ProductCard theme={theme} kind="outfit" />
        <RecipeCard theme={theme} />
        <VoiceCard theme={theme} />
      </div>
      <BottomDock theme={theme} />
    </div>
  );
}

Object.assign(window, {
  HomeMasonry, HomeUniform, HomeStream,
  YouTubeCard, ArticleCard, VoiceCard, ProductCard, ImageCard, TweetCard, NoteCard, QuickAddCard,
  EventCard, RecipeCard, PlaceCard,
  HomeHeader, BottomDock,
});
