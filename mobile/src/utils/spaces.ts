import type { Item } from '../types';

export interface SpaceSummary {
  key: string;
  name: string;
  oneLine: string;
  count: number;
  age: string;
  items: Item[];
}

export function buildSpaces(items: Item[]): SpaceSummary[] {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const candidates = [...(item.tags || []), item.brand || '', item.kind === 'product' ? 'products' : ''].filter(Boolean);
    for (const tag of candidates.slice(0, 4)) {
      const key = tag.trim().toLowerCase();
      if (!key || key.length < 3) continue;
      groups.set(key, [...(groups.get(key) || []), item]);
    }
  }

  const tagSpaces = Array.from(groups.entries())
    .map(([key, grouped]) => makeSpace(key, titleCase(key), grouped))
    .filter((space) => space.count >= 2)
    .sort((a, b) => b.count - a.count);

  if (tagSpaces.length >= 3 || items.length === 0) return tagSpaces.slice(0, 8);

  const fallback = [
    makeSpace('recent', 'Recent saves', items.slice(0, 8)),
    makeSpace('notes', 'Notes', items.filter((item) => item.kind === 'note' || item.kind === 'voice')),
    makeSpace('links', 'Links', items.filter((item) => item.sourceUrl)),
    makeSpace('products', 'Products', items.filter((item) => item.kind === 'product' || Boolean(item.price))),
  ].filter((space) => space.count > 0);

  const seen = new Set(tagSpaces.map((space) => space.key));
  return [...tagSpaces, ...fallback.filter((space) => !seen.has(space.key))].slice(0, 8);
}

function makeSpace(key: string, name: string, grouped: Item[]): SpaceSummary {
  return {
    key,
    name,
    oneLine: summarizeSpace(name, grouped),
    count: grouped.length,
    age: relativeAge(grouped),
    items: grouped,
  };
}

function summarizeSpace(name: string, items: Item[]): string {
  const kinds = Array.from(new Set(items.map((item) => item.kind))).slice(0, 3).join(', ');
  if (name.toLowerCase() === 'recent saves') return `${items.length} things you saved most recently.`;
  return `${items.length} related ${items.length === 1 ? 'save' : 'saves'} across ${kinds || 'your library'}.`;
}

function titleCase(value: string): string {
  return value
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function relativeAge(items: Item[]): string {
  if (items.length === 0) return 'new';
  const latest = Math.max(...items.map((item) => new Date(item.createdAt).getTime()));
  const delta = (Date.now() - latest) / 1000;
  if (delta < 86400) return 'today';
  if (delta < 7 * 86400) return `${Math.floor(delta / 86400)}d`;
  if (delta < 30 * 86400) return `${Math.floor(delta / (7 * 86400))}w`;
  return `${Math.floor(delta / (30 * 86400))}mo`;
}
