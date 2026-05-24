import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@ara/spaceImages';
const MAX_CACHED = 10;

export interface SpaceImageEntry {
  key: string;
  signature: string;
  image: string;
  updatedAt: string;
}

type SpaceImageMap = Record<string, SpaceImageEntry>;

export async function loadSpaceImages(): Promise<SpaceImageMap> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export async function saveSpaceImage(entry: SpaceImageEntry): Promise<SpaceImageMap> {
  const map = await loadSpaceImages();
  map[entry.key] = entry;
  const trimmed = trimMap(map);
  await AsyncStorage.setItem(KEY, JSON.stringify(trimmed));
  return trimmed;
}

function trimMap(map: SpaceImageMap): SpaceImageMap {
  return Object.fromEntries(
    Object.entries(map)
      .sort((a, b) => new Date(b[1].updatedAt).getTime() - new Date(a[1].updatedAt).getTime())
      .slice(0, MAX_CACHED),
  );
}
