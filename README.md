# ara

A calm, AI-assisted save-it-for-later app. Native Expo iOS + Express backend for OpenAI calls.

```
notely-ara/
├── ara-design/   ← claude design handoff (source of truth for the UI)
├── backend/      ← Express + OpenAI (Whisper, GPT-4o-mini)
└── mobile/       ← Expo + TypeScript app (loaded by Expo Go)
```

## Run it locally

You need **two terminals**:

### 1 · Backend

```bash
cd backend
cp .env.example .env       # then paste your OPENAI_API_KEY
npm run dev
```

Watch the startup log — it prints the LAN URL (e.g. `http://10.0.0.79:4000`). Copy it.

### 2 · Mobile (Expo)

```bash
cd mobile
npm start
```

Scan the QR code with the **Camera app** on your iPhone (Expo Go opens it). On first launch:

1. Tap the gear icon → **Settings** → **ai backend**
2. Paste the LAN URL from step 1 → **save & test**
3. You should see `✓ backend reachable`. If not, make sure your Mac and phone are on the same Wi-Fi.

That's it. Save links, record voice notes, ask your mind.

## What's wired up

| Feature | Where | How |
|---|---|---|
| Save a link | Capture → paste URL | Backend fetches OG metadata + auto-suggests topic chips + generates a structured smart-note |
| Save a thought | Capture → type a note | Same flow, no fetch step |
| Voice memo | Mic button | `expo-audio` records → `/api/transcribe` (Whisper) → `/api/generate-note` (GPT-4o-mini) |
| Ask your mind | Search | `/api/search` ranks your saved items by meaning and writes "ara's read" |
| Auto-labels | After save | `/api/label` returns topic chips for "what mattered most?" |

## Production-ish notes

* AI keys live only in `backend/.env`. The phone never sees them.
* All saves live in `AsyncStorage` on-device.
* This is **Expo Go-compatible** — no native modules requiring an EAS dev build.
