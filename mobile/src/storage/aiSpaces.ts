import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OrganizedSpace } from '../api/client';

const KEY = '@ara/aiSpaces';

export interface AiSpacesCache {
  signature: string;
  spaces: OrganizedSpace[];
  updatedAt: string;
}

export async function loadAiSpaces(): Promise<AiSpacesCache | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.spaces)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveAiSpaces(cache: AiSpacesCache): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(cache));
}
