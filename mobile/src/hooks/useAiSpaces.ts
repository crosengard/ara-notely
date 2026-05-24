import { useEffect, useMemo, useRef, useState } from 'react';
import { organizeSpaces, type OrganizedSpace } from '../api/client';
import { loadAiSpaces, saveAiSpaces } from '../storage/aiSpaces';
import type { Item } from '../types';
import { buildSpaces, type SpaceSummary } from '../utils/spaces';

export function useAiSpaces(items: Item[]): SpaceSummary[] {
  const fallback = useMemo(() => buildSpaces(items), [items]);
  const [organized, setOrganized] = useState<OrganizedSpace[] | null>(null);
  const runningRef = useRef(false);
  const attemptedRef = useRef<string | null>(null);
  const signature = useMemo(() => librarySignature(items), [items]);

  useEffect(() => {
    let cancelled = false;
    loadAiSpaces()
      .then((cache) => {
        if (!cancelled && cache?.signature === signature) setOrganized(cache.spaces);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [signature]);

  useEffect(() => {
    if (items.length === 0 || runningRef.current || attemptedRef.current === signature) return;
    runningRef.current = true;
    attemptedRef.current = signature;
    let cancelled = false;

    (async () => {
      try {
        const result = await organizeSpaces(items);
        if (result.spaces.length > 0) {
          await saveAiSpaces({ signature, spaces: result.spaces, updatedAt: new Date().toISOString() });
          if (!cancelled) setOrganized(result.spaces);
        }
      } catch {
        // The local grouping keeps spaces usable if the backend is offline.
      } finally {
        runningRef.current = false;
      }
    })();

    return () => {
      cancelled = true;
      runningRef.current = false;
    };
  }, [items, signature]);

  return useMemo(() => {
    if (!organized) return fallback;
    const fromAi = materializeSpaces(organized, items);
    return fromAi.length ? fromAi : fallback;
  }, [fallback, items, organized]);
}

function materializeSpaces(spaces: OrganizedSpace[], items: Item[]): SpaceSummary[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  return spaces
    .map((space) => {
      const grouped = space.itemIds.map((id) => byId.get(id)).filter((item): item is Item => Boolean(item));
      if (grouped.length === 0) return null;
      return {
        key: space.key,
        name: space.name,
        oneLine: space.oneLine,
        count: grouped.length,
        age: relativeAge(grouped),
        items: grouped,
      };
    })
    .filter((space): space is SpaceSummary => space !== null);
}

function librarySignature(items: Item[]): string {
  return items
    .map((item) => `${item.id}:${item.updatedAt}:${item.smart?.title || item.title}:${item.tags?.join(',')}`)
    .sort()
    .join('|');
}

function relativeAge(items: Item[]): string {
  const latest = Math.max(...items.map((item) => new Date(item.createdAt).getTime()));
  const delta = (Date.now() - latest) / 1000;
  if (delta < 86400) return 'today';
  if (delta < 7 * 86400) return `${Math.floor(delta / 86400)}d`;
  if (delta < 30 * 86400) return `${Math.floor(delta / (7 * 86400))}w`;
  return `${Math.floor(delta / (30 * 86400))}mo`;
}
