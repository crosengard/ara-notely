import { Router } from 'express';
import { openai, MODELS } from '../lib/openai.js';
import { cleanString, objectArray, parseJsonObject, stringArray } from '../lib/json.js';

const router = Router();

/**
 * Generate a structured "smart note" from captured content.
 *
 * Input  : { sourceKind, title?, sourceUrl?, rawText, mattered?, userThought? }
 * Output : { title, kind, summary, highlights[], facts[{k,v}], todos[{text,when?}], tags[] }
 *
 * The detail screen renders whichever sections come back populated, so the model
 * is free to omit sections that don't apply (e.g. no todos for an outfit save).
 */

const SYSTEM = `you are ara — a calm, literary note-taking assistant.
the user just saved something to their mind. write a structured note about it.

rules:
- return JSON only, matching the schema exactly
- title is a complete, readable phrase or sentence under 80 characters; never cut off mid-thought
- summary is 1-2 complete sentences, concise and useful; do not output fragments or generic filler
- highlights: 2-5 bullets, the specific takeaways (concrete, not vague)
- facts: only structured key/value pairs that exist in the content (date, place, price, dose, source, etc). omit if none.
- todos: only include actual actions the user explicitly asked for, committed to, scheduled, or clearly needs done. include 'when' only if a date/timing was mentioned.
- do not invent todos from passive saves, preferences, empty links, or shopping/product inspiration. "i like/love this", "saved this", "bookmark this", "compare similar listings", "search for more like this", "open the saved url", "add highlights", or liking a dress/product is not a todo unless the user explicitly asked to buy, schedule, call, send, research, or prepare something.
- tags: 4-8 short lowercase labels. use a holistic tagging structure:
  source/type tags when useful (voice, note, product, article), entities (people, pets, brands, places), topic/domain (pet food, health biomarkers, restaurants), intent/status (to research, to buy, wedding guest), and concrete attributes (color, material, garment type, style, cuisine, date/season). avoid generic tags like "important" or "misc".
- kind: one of {youtube,article,image,voice,note,product,tweet,link,podcast,pdf}
- if userThought says they only care about a specific section of long-form content, center the summary/highlights on that section and include direct quotes only when present in the transcript/content.
- for short typed notes, preserve the user's intent and clean up wording lightly instead of inventing extra context.`;

router.post('/', async (req, res) => {
  const { sourceKind, title, sourceUrl, rawText, mattered, userThought } = req.body || {};

  if (!rawText && !title && !sourceUrl) {
    return res.status(400).json({ error: 'need at least one of: rawText, title, sourceUrl' });
  }

  const userPayload = {
    sourceKind: sourceKind || 'note',
    sourceTitle: title || null,
    sourceUrl: sourceUrl || null,
    rawText: rawText || null,
    whatMattered: mattered || null,
    userThought: userThought || null,
  };

  try {
    const completion = await openai.chat.completions.create({
      model: MODELS.text,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM },
        {
          role: 'user',
          content:
            'write a structured note for this save. return JSON with shape: {title, kind, summary, highlights[], facts[{k,v}], todos[{text,when?}], tags[]}.\n\n' +
            JSON.stringify(userPayload, null, 2),
        },
      ],
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) return res.status(500).json({ error: 'no completion' });
    const parsed = parseJsonObject<{
      title: unknown;
      kind: unknown;
      summary: unknown;
      highlights: unknown;
      facts: unknown;
      todos: unknown;
      tags: unknown;
    }>(text);

    // Defensive defaults so the client doesn't have to guard every field.
    const normalizedKind = cleanString(parsed.kind, sourceKind || 'note');
    const productLike = normalizedKind === 'product' || Boolean(userPayload.sourceUrl && /\b(price|product|shop|dress|shoe|bag|retailer)\b/i.test(JSON.stringify(userPayload)));

    res.json({
      title: cleanString(parsed.title, title || 'untitled'),
      kind: normalizedKind,
      summary: cleanString(parsed.summary),
      highlights: stringArray(parsed.highlights, 5),
      facts: objectArray(
        parsed.facts,
        (f) => {
          const k = cleanString(f.k);
          const v = cleanString(f.v);
          return k && v ? { k, v } : null;
        },
        8,
      ),
      todos: objectArray(
        parsed.todos,
        (t) => {
          const text = cleanString(t.text);
          if (!text || !isActionableTodo(text, productLike)) return null;
          const when = cleanString(t.when);
          return when ? { text, when } : { text };
        },
        8,
      ),
      tags: stringArray(parsed.tags, 8).map((tag) => tag.toLowerCase()),
    });
  } catch (err) {
    console.error('[generate-note]', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'generation failed' });
  }
});

export default router;

function isActionableTodo(text: string, productLike: boolean): boolean {
  if (/^(search for|bookmark|save (this|the)|compare|browse|look for|find (more|similar)|consider|open the saved url|capture the article|add highlights|add a short summary)\b/i.test(text)) return false;
  if (productLike && /\b(similar listings|similar products|across retailers|for reference|more dresses|more options|green shades)\b/i.test(text)) {
    return false;
  }
  return true;
}
