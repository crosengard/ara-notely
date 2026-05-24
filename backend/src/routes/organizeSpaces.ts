import { Router } from 'express';
import { openai, MODELS } from '../lib/openai.js';
import { cleanString, objectArray, parseJsonObject, stringArray } from '../lib/json.js';

const router = Router();

interface InputItem {
  id: string;
  title: string;
  kind: string;
  summary: string;
  tags: string[];
  brand: string;
  siteName: string;
}

const SYSTEM = `you are ara, organizing a personal memory library into useful spaces.

return JSON only:
{
  "spaces": [
    {
      "key": "short-stable-slug",
      "name": "short display name",
      "oneLine": "specific description of what this space contains",
      "itemIds": ["..."]
    }
  ]
}

rules:
- create 3-8 spaces when possible; fewer is ok for a tiny library
- every item should appear in at least one useful space
- categories must be semantic and useful, not source-kind buckets
- never use generic names like "Note", "Personal", "Link", "Product", "Misc", or "Saved items"
- name spaces around the user's actual interests/intents: fashion finds, dinner planning, pet care, book club, health tests, birthday gifts, restaurants, etc.
- oneLine should be a natural subheader under 120 characters, e.g. "dresses and other saved pieces from retailers like revolve"
- itemIds must come only from the input ids
- use lowercase kebab-case keys, stable from the name`;

router.post('/', async (req, res) => {
  const items = objectArray(
    req.body?.items,
    (item) => {
      const id = cleanString(item.id);
      if (!id) return null;
      return {
        id,
        title: cleanString(item.title).slice(0, 100),
        kind: cleanString(item.kind).slice(0, 24),
        summary: cleanString(item.summary).slice(0, 180),
        tags: stringArray(item.tags, 10),
        brand: cleanString(item.brand).slice(0, 60),
        siteName: cleanString(item.siteName).slice(0, 60),
      };
    },
    80,
  ) as InputItem[];

  if (items.length === 0) return res.status(400).json({ error: 'need items' });

  try {
    const completion = await openai.chat.completions.create({
      model: MODELS.text,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM },
        {
          role: 'user',
          content:
            'organize these saves into semantic spaces. be specific, concise, and useful.\n\n' +
            JSON.stringify({ items }, null, 2),
        },
      ],
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) return res.status(500).json({ error: 'no completion' });

    const parsed = parseJsonObject<{ spaces: unknown }>(text);
    const inputIds = new Set(items.map((item) => item.id));
    const seenKeys = new Set<string>();

    const spaces = objectArray(
      parsed.spaces,
      (space) => {
        const name = cleanString(space.name).slice(0, 50);
        const oneLine = cleanString(space.oneLine).slice(0, 140);
        const ids = stringArray(space.itemIds, 80).filter((id) => inputIds.has(id));
        if (!name || !oneLine || ids.length === 0) return null;
        const rawKey = cleanString(space.key, name);
        const key = uniqueKey(slugify(rawKey || name), seenKeys);
        return { key, name, oneLine, itemIds: ids };
      },
      8,
    );

    if (spaces.length === 0) return res.status(500).json({ error: 'no usable spaces' });
    res.json({ spaces });
  } catch (err) {
    console.error('[organize-spaces]', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'space organization failed' });
  }
});

export default router;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'space';
}

function uniqueKey(base: string, seen: Set<string>): string {
  let key = base;
  let n = 2;
  while (seen.has(key)) {
    key = `${base}-${n}`;
    n += 1;
  }
  seen.add(key);
  return key;
}
