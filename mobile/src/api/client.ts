import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';
import type { Item, ItemKind, SmartNote } from '../types';
import type { SpaceSummary } from '../utils/spaces';

// Backend base URL. Expo Go on a real phone CANNOT reach `localhost` — it must
// reach your machine over the LAN. The user sets this once in Settings; default
// is read from app.json extra.backendUrl if present.

const STORAGE_KEY = '@ara/backendUrl';
let cachedUrl: string | null = null;

export async function getBackendUrl(): Promise<string> {
  const inferred = inferExpoBackendUrl();
  if (cachedUrl && !isBadDeviceUrl(cachedUrl)) return cachedUrl;
  if (cachedUrl && isBadDeviceUrl(cachedUrl) && inferred) {
    cachedUrl = inferred;
    await AsyncStorage.setItem(STORAGE_KEY, inferred).catch(() => {});
    return inferred;
  }

  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (stored && !isLocalhostUrl(stored)) {
    cachedUrl = stored;
    return stored;
  }
  if (inferred) {
    cachedUrl = inferred;
    if (!stored || isBadDeviceUrl(stored)) {
      await AsyncStorage.setItem(STORAGE_KEY, inferred).catch(() => {});
    }
    return inferred;
  }
  return stored || 'http://localhost:4000';
}

export async function setBackendUrl(url: string): Promise<void> {
  const trimmed = url.trim();
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  let cleaned = withScheme.replace(/\/$/, '');
  const inferred = inferExpoBackendUrl();
  if (isBadDeviceUrl(cleaned) && inferred) cleaned = inferred;
  cachedUrl = cleaned;
  await AsyncStorage.setItem(STORAGE_KEY, cleaned);
}

export async function resetBackendUrlToDetected(): Promise<string> {
  const inferred = inferExpoBackendUrl();
  if (!inferred) throw new Error('could not detect Expo host');
  cachedUrl = inferred;
  await AsyncStorage.setItem(STORAGE_KEY, inferred);
  return inferred;
}

async function jsonFetch<T>(path: string, body: unknown): Promise<T> {
  const base = await getBackendUrl();
  const r = await fetchWithBackendFallback(base, path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const text = await r.text().catch(() => '');
    throw new Error(`${path} ${r.status}: ${text || r.statusText}`);
  }
  return r.json();
}

export interface UrlMeta {
  url: string;
  title: string;
  description: string;
  image: string;
  siteName: string;
  kind: ItemKind;
  price?: string;
  brand?: string;
  tags?: string[];
}
export const fetchUrlMeta = (url: string) => jsonFetch<UrlMeta>('/api/fetch-url', { url });

export interface LabelResult { chips: string[] }
export const fetchLabels = (input: { rawText?: string; title?: string; sourceKind?: ItemKind }) =>
  jsonFetch<LabelResult>('/api/label', input);

export const generateNote = (input: {
  sourceKind: ItemKind;
  title?: string;
  sourceUrl?: string;
  rawText?: string;
  mattered?: string[];
  userThought?: string;
}) => jsonFetch<SmartNote>('/api/generate-note', input);

export interface SearchResult {
  aras_read: string;
  matches: { id: string; reason: string }[];
}
export const askYourMind = (query: string, items: Item[]) =>
  items.length === 0
    ? Promise.resolve({ aras_read: 'your mind is empty - save something first.', matches: [] })
    : jsonFetch<SearchResult>('/api/search', {
        query,
        items: items.map((i) => ({
          id: i.id,
          title: i.title,
          kind: i.kind,
          summary: i.smart?.summary || '',
          tags: i.tags,
          highlights: i.smart?.highlights || [],
        })),
      });

export async function generateSpaceImage(space: SpaceSummary): Promise<{ image: string }> {
  return jsonFetch<{ image: string }>('/api/space-image', {
    name: space.name,
    oneLine: space.oneLine,
    count: space.count,
    items: space.items.slice(0, 6).map((item) => ({
      title: item.smart?.title || item.title,
      kind: item.kind,
      tags: item.tags || [],
      summary: item.smart?.summary || item.rawText || '',
      brand: item.brand || '',
    })),
  });
}

export interface OrganizedSpace {
  key: string;
  name: string;
  oneLine: string;
  itemIds: string[];
}

export async function organizeSpaces(items: Item[]): Promise<{ spaces: OrganizedSpace[] }> {
  return jsonFetch<{ spaces: OrganizedSpace[] }>('/api/organize-spaces', {
    items: items.slice(0, 80).map((item) => ({
      id: item.id,
      title: item.smart?.title || item.title,
      kind: item.kind,
      summary: item.smart?.summary || item.rawText || item.userThought || '',
      tags: item.tags || [],
      brand: item.brand || '',
      siteName: item.siteName || '',
    })),
  });
}

export async function transcribeAudio(uri: string): Promise<{ text: string; durationSec?: number }> {
  const base = await getBackendUrl();
  const r = await fetchUploadWithBackendFallback(base, '/api/transcribe', () => {
    const form = new FormData();
    form.append('audio', {
      uri,
      name: fileNameFromUri(uri),
      type: mimeTypeFromUri(uri),
    } as unknown as Blob);
    return form;
  });
  if (!r.ok) {
    const text = await r.text().catch(() => '');
    throw new Error(`/api/transcribe ${r.status}: ${text || r.statusText}`);
  }
  return r.json();
}

export async function ping(): Promise<boolean> {
  try {
    const base = await getBackendUrl();
    const r = await fetchWithBackendFallback(base, '/health', { method: 'GET' });
    return r.ok;
  } catch {
    return false;
  }
}

export function getInferredBackendUrl(): string | null {
  return inferExpoBackendUrl();
}

function inferExpoBackendUrl(): string | null {
  if (Platform.OS === 'web') return null;
  const candidates = [
    Constants.expoConfig?.hostUri,
    Constants.manifest2?.extra?.expoClient?.hostUri,
    Constants.linkingUri,
    NativeModules.SourceCode?.scriptURL,
  ].filter((value): value is string => typeof value === 'string' && value.length > 0);

  for (const candidate of candidates) {
    const host = hostFromExpoString(candidate);
    if (host && host !== 'localhost' && host !== '127.0.0.1') return `http://${host}:4000`;
  }
  return null;
}

function hostFromExpoString(value: string): string | null {
  const cleaned = value.replace(/^exp:\/\/|^http:\/\/|^https:\/\//i, '');
  const host = cleaned.split('/')[0]?.split(':')[0];
  if (!host || host === 'localhost' || host === '127.0.0.1') return null;
  return host;
}

function isLocalhostUrl(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(url.trim());
}

function isBadDeviceUrl(url: string): boolean {
  return Platform.OS !== 'web' && isLocalhostUrl(url);
}

async function fetchWithBackendFallback(base: string, path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${base}${path}`, init);
  } catch (err) {
    const inferred = inferExpoBackendUrl();
    if (!inferred || inferred === base) throw err;
    const retry = await fetch(`${inferred}${path}`, init);
    cachedUrl = inferred;
    await AsyncStorage.setItem(STORAGE_KEY, inferred).catch(() => {});
    return retry;
  }
}

async function fetchUploadWithBackendFallback(base: string, path: string, makeBody: () => FormData): Promise<Response> {
  try {
    return await fetch(`${base}${path}`, { method: 'POST', body: makeBody() });
  } catch (err) {
    const inferred = inferExpoBackendUrl();
    if (!inferred || inferred === base) throw err;
    const retry = await fetch(`${inferred}${path}`, { method: 'POST', body: makeBody() });
    cachedUrl = inferred;
    await AsyncStorage.setItem(STORAGE_KEY, inferred).catch(() => {});
    return retry;
  }
}

function fileNameFromUri(uri: string): string {
  if (uri.startsWith('blob:')) return 'recording.webm';
  const last = uri.split('/').pop() || 'recording.m4a';
  return last.includes('.') ? last : `${last}.m4a`;
}

function mimeTypeFromUri(uri: string): string {
  if (uri.startsWith('blob:')) return 'audio/webm';
  const lower = uri.toLowerCase();
  if (lower.endsWith('.webm')) return 'audio/webm';
  if (lower.endsWith('.caf')) return 'audio/x-caf';
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  if (lower.endsWith('.mp4')) return 'audio/mp4';
  return 'audio/m4a';
}
