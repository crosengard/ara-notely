import { Router } from 'express';
import { openai, MODELS } from '../lib/openai.js';
import { cleanString, objectArray, stringArray } from '../lib/json.js';

const router = Router();

interface SpaceItem {
  title: string;
  kind: string;
  tags: string[];
  summary: string;
  brand: string;
}

router.post('/', async (req, res) => {
  const name = cleanString(req.body?.name).slice(0, 80);
  const oneLine = cleanString(req.body?.oneLine).slice(0, 220);
  const items = objectArray(
    req.body?.items,
    (item) => ({
      title: cleanString(item.title).slice(0, 90),
      kind: cleanString(item.kind).slice(0, 24),
      tags: stringArray(item.tags, 8).slice(0, 6),
      summary: cleanString(item.summary).slice(0, 140),
      brand: cleanString(item.brand).slice(0, 50),
    }),
    6,
  ) as SpaceItem[];

  if (!name || items.length === 0) {
    return res.status(400).json({ error: 'need a space name and at least one item' });
  }

  const prompt = buildPrompt({ name, oneLine, items });

  try {
    const result = await openai.images.generate({
      model: MODELS.image,
      prompt,
      size: '1024x1024',
      quality: 'low',
      n: 1,
    } as any);

    const first = result.data?.[0] as { b64_json?: string; url?: string } | undefined;
    if (first?.b64_json) return res.json({ image: `data:image/png;base64,${first.b64_json}` });
    if (first?.url) return res.json({ image: first.url });
    return res.status(500).json({ error: 'image generation returned no image' });
  } catch (err) {
    console.error('[space-image]', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'space image generation failed' });
  }
});

export default router;

function buildPrompt({ name, oneLine, items }: { name: string; oneLine: string; items: SpaceItem[] }): string {
  const itemLines = items
    .map((item) => {
      const details = [item.kind, item.brand, item.tags.join(', '), item.summary].filter(Boolean).join(' · ');
      return `- ${item.title}${details ? ` — ${details}` : ''}`;
    })
    .join('\n');

  return `Create one square editorial image for an Ara app space.

Ara brand direction:
- calm, literary, tactile, warm paper, memory-library feeling
- elegant but not precious; modern archival mood
- soft natural light, quiet depth, restrained color
- no UI, no words, no letters, no logos, no screenshots, no phone mockups
- should work as a small card cover behind rounded corners

Space:
${name}
${oneLine}

Representative saves:
${itemLines}

Make the image feel specific to the space while staying abstract enough to represent a collection.`;
}
