import { Router } from 'express';
import * as cheerio from 'cheerio';

const router = Router();

/**
 * Fetch metadata for a URL so the capture preview can show what's being saved.
 * Returns { title, description, image, siteName, kind }.
 * `kind` is inferred from URL host so the UI can render the right SourceBadge.
 */
function inferKind(url: string): string {
  const u = url.toLowerCase();
  if (/youtube\.com|youtu\.be/.test(u)) return 'youtube';
  if (/twitter\.com|x\.com/.test(u)) return 'tweet';
  if (/instagram\.com/.test(u)) return 'image';
  if (/tiktok\.com/.test(u)) return 'tweet';
  if (/amazon\.|\.shop|revolve\.com|ssense\.com|nordstrom\.com/.test(u)) return 'product';
  if (/eventbrite\.|dice\.fm|resy\.com|opentable\.com/.test(u)) return 'link';
  if (/spotify\.com\/episode|apple\.com\/podcast|podcasts\./.test(u)) return 'podcast';
  if (/\.pdf(\?|$)/.test(u)) return 'pdf';
  return 'article';
}

router.post('/', async (req, res) => {
  const { url } = req.body || {};
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'url required' });
  }
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return res.status(400).json({ error: 'invalid url' });
  }

  try {
    const r = await fetch(url, {
      headers: {
        // Some sites return desktop-friendly OG data only when the UA looks like a browser.
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(8000),
    });
    const html = await r.text();
    const $ = cheerio.load(html);
    const og = (name: string) =>
      $(`meta[property="og:${name}"]`).attr('content') ||
      $(`meta[name="og:${name}"]`).attr('content') ||
      $(`meta[name="twitter:${name}"]`).attr('content');

    const product = extractProduct($);
    const title = product.title || og('title') || $('title').first().text() || parsedUrl.hostname;
    const description = product.description || og('description') || $('meta[name="description"]').attr('content') || '';
    const image = product.image || og('image') || '';
    const siteName = og('site_name') || parsedUrl.hostname;
    const kind = inferKind(url);
    const transcript = kind === 'youtube' ? await fetchYouTubeTranscript(url).catch(() => '') : '';

    res.json({
      url,
      title: cleanProductTitle(title).trim(),
      description: withTranscript(description.trim(), transcript),
      siteName: siteName.trim(),
      kind,
      image: image.trim(),
      price: product.price,
      brand: product.brand,
      tags: buildTags({
        kind,
        title: cleanProductTitle(title).trim(),
        description,
        brand: product.brand,
        url,
      }),
    });
  } catch (err) {
    // Failure to fetch isn't fatal — user can still save with just the URL.
    console.warn('[fetch-url] failed:', err instanceof Error ? err.message : err);
    res.json({
      url,
      title: parsedUrl.hostname,
      description: '',
      image: '',
      siteName: parsedUrl.hostname,
      kind: inferKind(url),
      tags: buildTags({ kind: inferKind(url), title: parsedUrl.hostname, url }),
    });
  }
});

export default router;

function extractProduct($: cheerio.CheerioAPI): { title?: string; description?: string; image?: string; price?: string; brand?: string } {
  for (const el of $('script[type="application/ld+json"]').toArray()) {
    const raw = $(el).contents().text();
    const parsed = safeJson(raw);
    const product = findProduct(parsed);
    if (product) return product;
  }

  const price =
    $('meta[property="product:price:amount"]').attr('content') ||
    $('[data-price-formatted]').first().attr('data-price-formatted') ||
    $('.price__retail').first().text();
  const brand =
    $('[itemprop="brand"]').first().text() ||
    $('.product-brand').first().text() ||
    $('meta[property="product:brand"]').attr('content');
  const image =
    $('[data-images-retina]').first().attr('data-images-retina') ||
    $('[data-images]').first().attr('data-images') ||
    $('link[rel="preload"][as="image"]').first().attr('href');

  return {
    image: firstImage(image),
    price: formatPrice(price),
    brand: clean(brand),
  };
}

function findProduct(value: unknown): { title?: string; description?: string; image?: string; price?: string; brand?: string } | null {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findProduct(item);
      if (found) return found;
    }
    return null;
  }
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const graph = record['@graph'];
  if (graph) return findProduct(graph);
  if (record['@type'] !== 'Product') return null;

  const offers = Array.isArray(record.offers) ? record.offers[0] : record.offers;
  const offer = offers && typeof offers === 'object' ? (offers as Record<string, unknown>) : {};
  const brand = record.brand && typeof record.brand === 'object' ? (record.brand as Record<string, unknown>).name : record.brand;

  return {
    title: clean(record.name),
    description: clean(record.description),
    image: firstImage(record.image),
    price: formatPrice(offer.price, clean(offer.priceCurrency, 'USD')),
    brand: clean(brand),
  };
}

function safeJson(raw: string): unknown {
  try {
    return JSON.parse(raw.trim());
  } catch {
    return null;
  }
}

function clean(value: unknown, fallback = ''): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : fallback;
}

function formatPrice(value: unknown, currency = 'USD'): string | undefined {
  const cleaned = clean(value).replace(/\s+/g, ' ');
  if (!cleaned) return undefined;
  if (cleaned.startsWith('$')) return cleaned;
  const number = Number(cleaned.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(number)) return cleaned;
  return currency === 'USD' ? `$${number.toFixed(number % 1 ? 2 : 0)}` : `${number} ${currency}`;
}

function firstImage(value: unknown): string | undefined {
  if (Array.isArray(value)) return clean(value[0]) || undefined;
  const cleaned = clean(value);
  if (!cleaned) return undefined;
  if (cleaned.startsWith('[')) {
    const parsed = safeJson(cleaned);
    if (Array.isArray(parsed)) return clean(parsed[0]) || undefined;
  }
  return cleaned;
}

function cleanProductTitle(title: string): string {
  return title
    .replace(/\s*\|\s*REVOLVE.*$/i, '')
    .replace(/\s*-\s*REVOLVE.*$/i, '')
    .replace(/\s+/g, ' ');
}

async function fetchYouTubeTranscript(url: string): Promise<string> {
  const videoId = youtubeId(url);
  if (!videoId) return '';
  const listUrl = `https://www.youtube.com/api/timedtext?type=list&v=${encodeURIComponent(videoId)}`;
  const list = await fetch(listUrl, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
    },
    signal: AbortSignal.timeout(6000),
  });
  const listXml = await list.text();
  const $ = cheerio.load(listXml, { xmlMode: true });
  const track = $('track')
    .toArray()
    .map((el) => ({
      lang: $(el).attr('lang_code') || '',
      name: $(el).attr('name') || '',
    }))
    .find((candidate) => candidate.lang.startsWith('en')) || {
    lang: $('track').first().attr('lang_code') || '',
    name: $('track').first().attr('name') || '',
  };
  if (!track.lang) return '';

  const captionUrl = new URL('https://www.youtube.com/api/timedtext');
  captionUrl.searchParams.set('v', videoId);
  captionUrl.searchParams.set('lang', track.lang);
  if (track.name) captionUrl.searchParams.set('name', track.name);
  captionUrl.searchParams.set('fmt', 'srv3');
  const captions = await fetch(captionUrl, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
    },
    signal: AbortSignal.timeout(8000),
  });
  const xml = await captions.text();
  const parsed = cheerio.load(xml, { xmlMode: true });
  return parsed('text')
    .toArray()
    .map((el) => parsed(el).text().replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' ')
    .slice(0, 12000);
}

function youtubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) return parsed.pathname.split('/').filter(Boolean)[0] || null;
    return parsed.searchParams.get('v');
  } catch {
    return null;
  }
}

function withTranscript(description: string, transcript: string): string {
  if (!transcript) return description;
  return `${description ? `${description}\n\n` : ''}Transcript:\n${transcript}`;
}

function buildTags(input: { kind: string; title?: string; description?: string; brand?: string; url?: string }): string[] {
  const text = [input.title, input.description, input.url].filter(Boolean).join(' ').toLowerCase();
  const tags = new Set<string>();

  if (input.kind === 'product') tags.add('product');
  if (input.brand) tags.add(input.brand.toLowerCase());

  const colors = [
    'black',
    'white',
    'ivory',
    'cream',
    'beige',
    'brown',
    'tan',
    'gray',
    'grey',
    'navy',
    'blue',
    'green',
    'red',
    'pink',
    'purple',
    'yellow',
    'gold',
    'silver',
    'orange',
  ];
  for (const color of colors) if (wordMatch(text, color)) tags.add(color === 'grey' ? 'gray' : color);

  const productTerms: Array<[RegExp, string]> = [
    [/\bmidi dress\b/, 'midi dress'],
    [/\bmini dress\b/, 'mini dress'],
    [/\bmaxi dress\b/, 'maxi dress'],
    [/\bdress(es)?\b/, 'dress'],
    [/\bgown(s)?\b/, 'gown'],
    [/\bskirt(s)?\b/, 'skirt'],
    [/\btop(s)?\b/, 'top'],
    [/\bblouse(s)?\b/, 'blouse'],
    [/\bjean(s)?\b/, 'jeans'],
    [/\bpant(s)?\b|\btrouser(s)?\b/, 'pants'],
    [/\bshort(s)?\b/, 'shorts'],
    [/\bsweater(s)?\b|\bcardigan(s)?\b/, 'knitwear'],
    [/\bjacket(s)?\b|\bcoat(s)?\b/, 'outerwear'],
    [/\bshoe(s)?\b|\bsandal(s)?\b|\bheel(s)?\b|\bboot(s)?\b/, 'shoes'],
    [/\bbag(s)?\b|\btote(s)?\b|\bclutch(es)?\b/, 'bag'],
    [/\bhat(s)?\b|\bbucket hat(s)?\b/, 'hat'],
    [/\bjewelry\b|\bearring(s)?\b|\bnecklace(s)?\b|\bbracelet(s)?\b/, 'jewelry'],
  ];
  for (const [pattern, tag] of productTerms) if (pattern.test(text)) tags.add(tag);

  const styleTerms: Array<[RegExp, string]> = [
    [/\blace\b/, 'lace'],
    [/\bsilk\b/, 'silk'],
    [/\blinen\b/, 'linen'],
    [/\bcotton\b/, 'cotton'],
    [/\bdenim\b/, 'denim'],
    [/\bleather\b/, 'leather'],
    [/\bfloral\b|\bflower\b/, 'floral'],
    [/\bstripe(d|s)?\b/, 'striped'],
    [/\bstrapless\b/, 'strapless'],
    [/\bsleeveless\b/, 'sleeveless'],
    [/\blong sleeve\b|\blong-sleeve\b/, 'long sleeve'],
    [/\bshort sleeve\b|\bshort-sleeve\b/, 'short sleeve'],
    [/\bwedding\b|\bbridesmaid\b|\bbridal\b/, 'wedding'],
    [/\bvacation\b|\bresort\b|\bbeach\b/, 'vacation'],
    [/\bwork\b|\boffice\b/, 'workwear'],
  ];
  for (const [pattern, tag] of styleTerms) if (pattern.test(text)) tags.add(tag);

  return Array.from(tags).slice(0, 8);
}

function wordMatch(text: string, word: string): boolean {
  return new RegExp(`\\b${word}\\b`, 'i').test(text);
}
