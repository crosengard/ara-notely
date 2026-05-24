import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  console.warn('[ara] OPENAI_API_KEY is not set — AI endpoints will fail until you add it to .env');
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const MODELS = {
  // Override these in .env if your account/project needs a different model.
  transcribe: process.env.OPENAI_TRANSCRIBE_MODEL || 'gpt-4o-mini-transcribe',
  text: process.env.OPENAI_TEXT_MODEL || 'gpt-5-mini',
  image: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1',
} as const;
