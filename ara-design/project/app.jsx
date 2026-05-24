// app.jsx — composes ara screens into the design canvas.

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "palette": "inkwash"
}/*EDITMODE-END*/;

const PALETTE_SWATCHES = {
  inkwash:  ['#6D8196', '#FFFFE3', '#F6F4ED'],
  stormy:   ['#6A89A7', '#BDDDFC', '#F4F7FB'],
  harbor:   ['#5C8DC5', '#AD9E90', '#F4F1ED'],
};

// Phone wrapper — IOSDevice with consistent dims.
function Phone({ children, dark = true, time = '9:41' }) {
  return (
    <IOSDevice width={390} height={844} dark={dark}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
          <IOSStatusBar dark={dark} time={time} />
        </div>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
          {children}
        </div>
      </div>
    </IOSDevice>
  );
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  // Apply palette before children render so all `_T().*` reads see updated tokens.
  window.applyPalette(t.palette);
  const theme = t.theme; // 'dark' | 'light'
  const dark = theme === 'dark';

  return (
    <>
      <DesignCanvas>
        {/* — SECTION 1 — */}
        <DCSection
          id="library"
          title="the library"
          subtitle="masonry first. your saves laid out like a calm wall of paper."
        >
          <DCArtboard id="masonry" label="masonry · primary view" width={390} height={844}>
            <Phone dark={dark}><HomeMasonry theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="stream" label="stream + hero · alt" width={390} height={844}>
            <Phone dark={dark}><HomeStream theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="uniform" label="uniform grid · alt" width={390} height={844}>
            <Phone dark={dark}><HomeUniform theme={theme} /></Phone>
          </DCArtboard>
        </DCSection>

        {/* — SECTION 2 — NEW: LLM search — */}
        <DCSection
          id="ask"
          title="ask your mind"
          subtitle="natural-language search across everything you've saved — by what it's about, not what it's called."
        >
          <DCArtboard id="empty" label="01 · prompt suggestions" width={390} height={844}>
            <Phone dark={dark}><SearchEmpty theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="typing" label="02 · ara is searching" width={390} height={844}>
            <Phone dark={dark}><SearchTyping theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="results" label="03 · curated results" width={390} height={844}>
            <Phone dark={dark}><SearchResults theme={theme} /></Phone>
          </DCArtboard>
        </DCSection>

        {/* — SECTION 3 — */}
        <DCSection
          id="capture"
          title="capturing a moment"
          subtitle="your signature: see what you saved first, then say what mattered."
        >
          <DCArtboard id="share-sheet" label="01 · share sheet" width={390} height={844}>
            <Phone dark={dark}><CaptureSheet theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="preview" label="02 · preview + context" width={390} height={844}>
            <Phone dark={dark}><CapturePreview theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="what-mattered" label="03 · what mattered most?" width={390} height={844}>
            <Phone dark={dark}><CaptureWhatMattered theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="kept" label="04 · kept" width={390} height={844}>
            <Phone dark={dark}><CaptureConfirmation theme={theme} /></Phone>
          </DCArtboard>
        </DCSection>

        {/* — SECTION 4 — */}
        <DCSection
          id="voice"
          title="voice mode"
          subtitle="tap to record. ara transcribes, summarizes, and asks what to do with it."
        >
          <DCArtboard id="recording" label="01 · live recording" width={390} height={844}>
            <Phone dark={dark}><VoiceRecording theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="what-do-i-do" label="02 · what should i do?" width={390} height={844}>
            <Phone dark={dark}><VoiceWhatShouldI theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="voice-note" label="03 · generated note" width={390} height={844}>
            <Phone dark={dark}><VoiceGeneratedNote theme={theme} /></Phone>
          </DCArtboard>
        </DCSection>

        {/* — SECTION 5 — */}
        <DCSection
          id="opening"
          title="opening a card"
          subtitle="ara's note isn't a transcript. it's the part you flagged, structured."
        >
          <DCArtboard id="event-note" label="01 · event · phoebe bridgers" width={390} height={844}>
            <Phone dark={dark}><EventSmartNote theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="outfit-note" label="02 · outfit · faithfull dress" width={390} height={844}>
            <Phone dark={dark}><OutfitSmartNote theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="smart-note" label="03 · health · biomarkers" width={390} height={844}>
            <Phone dark={dark}><SmartNote theme={theme} /></Phone>
          </DCArtboard>
          <DCArtboard id="item-detail" label="04 · media-led detail" width={390} height={844}>
            <Phone dark={dark}><ItemDetail theme={theme} /></Phone>
          </DCArtboard>
        </DCSection>

        {/* — SECTION 6 — */}
        <DCSection
          id="system"
          title="design system"
          subtitle="tokens, type, components, voice."
        >
          <DCArtboard id="system-page" label="ara · v0.2" width={1160} height={1380}>
            <System theme={theme} />
          </DCArtboard>
        </DCSection>
      </DesignCanvas>

      {/* — TWEAKS — */}
      <TweaksPanel>
        <TweakSection label="Mode" />
        <TweakRadio
          label="Light / Dark"
          value={t.theme}
          options={['light', 'dark']}
          onChange={(v) => setTweak('theme', v)}
        />

        <TweakSection label="Palette" />
        <TweakColor
          label="Mood"
          value={PALETTE_SWATCHES[t.palette]}
          options={[
            PALETTE_SWATCHES.inkwash,
            PALETTE_SWATCHES.stormy,
            PALETTE_SWATCHES.harbor,
          ]}
          onChange={(v) => {
            const map = {
              [PALETTE_SWATCHES.inkwash[0]]: 'inkwash',
              [PALETTE_SWATCHES.stormy[0]]:  'stormy',
              [PALETTE_SWATCHES.harbor[0]]:  'harbor',
            };
            const first = Array.isArray(v) ? v[0] : v;
            setTweak('palette', map[first] || 'inkwash');
          }}
        />
        <div style={{ fontSize: 10, color: 'rgba(41,38,27,0.55)', marginTop: -4 }}>
          ink wash · stormy morning · harbor haze
        </div>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
