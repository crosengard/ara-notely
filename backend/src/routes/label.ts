import { Router } from 'express';
import { openai, MODELS } from '../lib/openai.js';
import { parseJsonObject, stringArray } from '../lib/json.js';

const router = Router();

/**
 * Suggest topic chips for the "what mattered most?" step.
 * Returns 8-12 short lowercase chip labels that exist in or are clearly implied by the content.
 */
router.post('/', async (req, res) => {
  const { rawText, title, sourceKind } = req.body || {};
  if (!rawText && !title) {
    return res.status(400).json({ error: 'need rawText or title' });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: MODELS.text,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'you suggest short topic chips for a save the user just made. return JSON: {"chips": ["…", "…"]}. ' +
            '8-12 chips. lowercase. 1-3 words each. concrete topics, not generic ("biomarkers" yes, "health" no). ' +
            'order by how central the topic is to the content.',
        },
        {
          role: 'user',
          content: JSON.stringify({ sourceKind, title, rawText }),
        },
      ],
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) return res.status(500).json({ error: 'no completion' });
    const parsed = parseJsonObject<{ chips: unknown }>(text);
    res.json({ chips: stringArray(parsed.chips, 12).map((chip) => chip.toLowerCase()) });
  } catch (err) {
    console.error('[label]', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'labeling failed' });
  }
});

export default router;
