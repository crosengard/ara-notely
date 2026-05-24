import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Item } from '../types';

const KEY = '@ara/items';

// AsyncStorage is a single string blob — for a personal library this is fine up
// to thousands of items. If it ever becomes a bottleneck we move to expo-sqlite.

export async function loadItems(): Promise<Item[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveItems(items: Item[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(items));
}

export async function upsertItem(item: Item): Promise<Item[]> {
  const items = await loadItems();
  const idx = items.findIndex((i) => i.id === item.id);
  if (idx >= 0) items[idx] = { ...item, updatedAt: new Date().toISOString() };
  else items.unshift(item);
  await saveItems(items);
  return items;
}

export async function deleteItem(id: string): Promise<Item[]> {
  const items = (await loadItems()).filter((i) => i.id !== id);
  await saveItems(items);
  return items;
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
