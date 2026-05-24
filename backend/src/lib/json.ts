export function parseJsonObject<T extends Record<string, unknown>>(text: string): Partial<T> {
  try {
    const parsed = JSON.parse(text);
    return isRecord(parsed) ? (parsed as Partial<T>) : {};
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return {};
    try {
      const parsed = JSON.parse(match[0]);
      return isRecord(parsed) ? (parsed as Partial<T>) : {};
    } catch {
      return {};
    }
  }
}

export function stringArray(value: unknown, max = 12): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((x): x is string => typeof x === 'string')
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, max);
}

export function objectArray<T extends Record<string, unknown>>(
  value: unknown,
  map: (row: Record<string, unknown>) => T | null,
  max = 12,
): T[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map(map)
    .filter((x): x is T => x !== null)
    .slice(0, max);
}

export function cleanString(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
