import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { loadItems, saveItems, upsertItem as upsert, deleteItem as del } from './items';
import { fetchUrlMeta, generateNote } from '../api/client';
import type { Item } from '../types';

interface Ctx {
  items: Item[];
  loading: boolean;
  upsertItem: (it: Item) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  reload: () => Promise<void>;
}

const ItemsContext = createContext<Ctx | null>(null);

export function ItemsProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const hydratedRef = useRef(false);

  const reload = useCallback(async () => {
    const list = await loadItems();
    setItems(list);
  }, []);

  useEffect(() => {
    reload().finally(() => setLoading(false));
  }, [reload]);

  useEffect(() => {
    if (loading || hydratedRef.current) return;
    const staleLinks = items.filter(
      (it) =>
        it.sourceUrl &&
        (it.title.startsWith('http') ||
          it.title.includes('www.') ||
          !it.siteName ||
          (it.kind === 'product' && (!it.image || !it.price))),
    );
    const staleSmartNotes = items.filter((it) => !it.smart && (it.rawText || it.sourceUrl || it.title));
    if (staleLinks.length === 0 && staleSmartNotes.length === 0) return;
    hydratedRef.current = true;
    (async () => {
      let next = items;
      for (const item of staleLinks.slice(0, 8)) {
        try {
          const meta = await fetchUrlMeta(item.sourceUrl!);
          const updated: Item = {
            ...item,
            kind: meta.kind,
            title: meta.title || item.title,
            rawText: item.rawText || meta.description,
            image: meta.image || item.image,
            siteName: meta.siteName || item.siteName,
            brand: meta.brand || item.brand,
            price: meta.price || item.price,
            tags: mergeTags(item.tags, meta.tags || (meta.brand ? [meta.brand] : [])),
            updatedAt: new Date().toISOString(),
          };
          next = await upsert(updated);
        } catch {
          // Metadata refresh is best-effort; saved data should stay usable offline.
        }
      }
      for (const item of staleSmartNotes.slice(0, 8)) {
        try {
          const current = next.find((it) => it.id === item.id) || item;
          if (current.smart) continue;
          const smart = await generateNote({
            sourceKind: current.kind,
            title: current.title,
            sourceUrl: current.sourceUrl,
            rawText: current.rawText,
            userThought: current.userThought,
          });
          next = await upsert({
            ...current,
            smart,
            title: smart.title || current.title,
            tags: mergeTags(current.tags, smart.tags),
            updatedAt: new Date().toISOString(),
          });
        } catch {
          // Smart-note hydration is best-effort and can wait for the next launch.
        }
      }
      setItems(next);
    })();
  }, [items, loading]);

  const upsertItem = async (it: Item) => {
    const next = await upsert(it);
    setItems(next);
  };
  const deleteItem = async (id: string) => {
    const next = await del(id);
    setItems(next);
  };

  return (
    <ItemsContext.Provider value={{ items, loading, upsertItem, deleteItem, reload }}>
      {children}
    </ItemsContext.Provider>
  );
}

export function useItems() {
  const ctx = useContext(ItemsContext);
  if (!ctx) throw new Error('useItems must be inside ItemsProvider');
  return ctx;
}

// Re-export saveItems for power-user flows (bulk import / clear).
export { saveItems };

function mergeTags(existing: string[], incoming: string[] = []): string[] {
  const seen = new Set<string>();
  return [...existing, ...incoming]
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 8);
}
