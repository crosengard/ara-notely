import { Router } from 'express';
import { openai, MODELS } from '../lib/openai.js';
import { cleanString, objectArray, parseJsonObject } from '../lib/json.js';

const router = Router();

/**
 * Semantic search across saved items.
 * Input  : { query, items: [{id, title, kind, summary, tags, highlights}, ...] }
 * Output : { aras_read: string, matches: [{ id, reason }] }  // ordered, best first
 *
 * For v1 this is a single GPT call ranking the items in-memory. For >200 items we'd
 * move to embeddings — but with local-first storage and a personal library, this scales fine.
 */
router.post('/', async (req, res) => {
  const { query, items } = req.body || {};
  if (!query || !Array.isArray(items)) {
    return res.status(400).json({ error: 'need query and items[]' });
  }
  if (items.length === 0) {
    return res.json({ aras_read: "your mind is empty — save something first.", matches: [] });
  }

  const minified = items.map((it: { id: string; title?: string; kind?: string; summary?: string; tags?: string[]; highlights?: string[] }) => ({
    id: it.id,
    title: it.title,
    kind: it.kind,
    summary: it.summary,
    tags: it.tags,
    highlights: it.highlights,
  }));

  try {
    const completion = await openai.chat.completions.create({
      model: MODELS.text,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'you are ara, helping the user find things in their saved library by MEANING, not keyword. ' +
            'rank items by relevance to the query. include only items that genuinely match. ' +
            'write a short "ara_s_read" — a 1-2 sentence reflection on what you found, in a calm literary tone. ' +
            'return JSON: {"aras_read": "...", "matches": [{"id": "...", "reason": "short why"}, ...]}',
        },
        {
          role: 'user',
          content: `query: ${query}\n\nlibrary:\n${JSON.stringify(minified, null, 2)}`,
        },
      ],
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) return res.status(500).json({ error: 'no completion' });
    const parsed = parseJsonObject<{ aras_read: unknown; matches: unknown }>(text);
    res.json({
      aras_read: cleanString(parsed.aras_read),
      matches: objectArray(
        parsed.matches,
        (m) => {
          const id = cleanString(m.id);
          const reason = cleanString(m.reason);
          return id && reason ? { id, reason } : null;
        },
        12,
      ),
    });
  } catch (err) {
    console.error('[search]', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'search failed' });
  }
});

export default router;
