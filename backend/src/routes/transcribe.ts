import { Router } from 'express';
import multer from 'multer';
import { openai, MODELS } from '../lib/openai.js';
import { toFile } from 'openai/uploads';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // Whisper's hard cap
});

router.get('/health', (_req, res) => {
  res.json({ ok: true, route: 'transcribe', model: MODELS.transcribe });
});

router.post('/', upload.single('audio'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'audio file required (multipart field: audio)' });
  }
  if (req.file.size < 1024) {
    console.warn('[transcribe] rejected tiny upload', {
      name: req.file.originalname,
      type: req.file.mimetype,
      bytes: req.file.size,
    });
    return res.status(400).json({ error: 'recording was too short or empty. record for at least one second and try again.' });
  }
  try {
    const started = Date.now();
    console.log('[transcribe] received', {
      name: req.file.originalname,
      type: req.file.mimetype,
      bytes: req.file.size,
      model: MODELS.transcribe,
    });
    const models = transcriptionModels();
    let result: { text?: string; duration?: number; language?: string } | null = null;
    let lastError: unknown = null;
    for (const model of models) {
      try {
        const audio = await toFile(req.file.buffer, normalizeAudioName(req.file.originalname), {
          type: normalizeAudioType(req.file.mimetype),
        });
        result = await openai.audio.transcriptions.create(
          {
            file: audio,
            model,
            response_format: 'json',
          },
          { timeout: 30000 },
        );
        console.log('[transcribe] complete', {
          model,
          ms: Date.now() - started,
          chars: result.text?.length || 0,
        });
        break;
      } catch (err) {
        lastError = err;
        console.error('[transcribe] model failed', {
          model,
          ms: Date.now() - started,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
    if (!result?.text) {
      throw lastError instanceof Error ? lastError : new Error('transcription failed');
    }
    res.json({
      text: result.text,
      durationSec: result.duration,
      language: result.language,
    });
  } catch (err) {
    console.error('[transcribe]', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'transcription failed' });
  }
});

export default router;

function normalizeAudioType(mimeType?: string): string {
  if (!mimeType || mimeType === 'audio/x-m4a') return 'audio/mp4';
  return mimeType;
}

function normalizeAudioName(name?: string): string {
  const fallback = 'recording.m4a';
  if (!name) return fallback;
  return /\.[a-z0-9]+$/i.test(name) ? name : `${name}.m4a`;
}

function transcriptionModels(): string[] {
  return Array.from(new Set([MODELS.transcribe, 'gpt-4o-transcribe', 'whisper-1'].filter(Boolean)));
}
