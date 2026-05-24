import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import os from 'os';

import { MODELS } from './lib/openai.js';
import transcribeRouter from './routes/transcribe.js';
import generateNoteRouter from './routes/generateNote.js';
import labelRouter from './routes/label.js';
import searchRouter from './routes/search.js';
import fetchUrlRouter from './routes/fetchUrl.js';
import spaceImageRouter from './routes/spaceImage.js';
import organizeSpacesRouter from './routes/organizeSpaces.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors()); // Expo Go fetches from LAN — wide open in dev is fine, this is a personal backend.
app.use(express.json({ limit: '5mb' }));

app.get('/health', (_, res) =>
  res.json({
    ok: true,
    app: 'ara-backend',
    version: '0.2',
    models: MODELS,
  }),
);

app.use('/api/transcribe', transcribeRouter);
app.use('/api/generate-note', generateNoteRouter);
app.use('/api/label', labelRouter);
app.use('/api/search', searchRouter);
app.use('/api/fetch-url', fetchUrlRouter);
app.use('/api/space-image', spaceImageRouter);
app.use('/api/organize-spaces', organizeSpacesRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[unhandled]', err);
  res.status(500).json({ error: err.message || 'internal error' });
});

app.listen(PORT, '0.0.0.0', () => {
  // Surface the LAN IP so the user knows what to point Expo Go at.
  const nets = os.networkInterfaces();
  const lan: string[] = [];
  for (const ifaces of Object.values(nets)) {
    for (const iface of ifaces || []) {
      if (iface.family === 'IPv4' && !iface.internal) lan.push(iface.address);
    }
  }
  console.log(`[ara] listening on :${PORT}`);
  console.log(`[ara] local:    http://localhost:${PORT}`);
  for (const ip of lan) console.log(`[ara] LAN:      http://${ip}:${PORT}`);
  if (!process.env.OPENAI_API_KEY) {
    console.log('[ara] ⚠  OPENAI_API_KEY missing — copy .env.example to .env and add your key');
  }
});
