import { useEffect, useMemo, useRef, useState } from 'react';
import { generateSpaceImage } from '../api/client';
import { loadSpaceImages, saveSpaceImage, type SpaceImageEntry } from '../storage/spaceImages';
import type { SpaceSummary } from '../utils/spaces';

export type SpaceImageMap = Record<string, SpaceImageEntry>;

export function useSpaceImages(spaces: SpaceSummary[], limit = 8): SpaceImageMap {
  const [images, setImages] = useState<SpaceImageMap>({});
  const runningRef = useRef(false);
  const attemptedRef = useRef(new Set<string>());
  const targets = useMemo(() => spaces.slice(0, limit), [limit, spaces]);

  useEffect(() => {
    loadSpaceImages().then(setImages).catch(() => {});
  }, []);

  useEffect(() => {
    if (runningRef.current || targets.length === 0) return;

    const missing = targets.filter((space) => {
      const cached = images[space.key];
      const signature = spaceSignature(space);
      return cached?.signature !== signature && !attemptedRef.current.has(signature);
    });
    if (missing.length === 0) return;

    runningRef.current = true;
    let cancelled = false;

    (async () => {
      let next = images;
      for (const space of missing.slice(0, 4)) {
        const signature = spaceSignature(space);
        attemptedRef.current.add(signature);
        try {
          const result = await generateSpaceImage(space);
          const entry: SpaceImageEntry = {
            key: space.key,
            signature,
            image: result.image,
            updatedAt: new Date().toISOString(),
          };
          next = await saveSpaceImage(entry);
          if (!cancelled) setImages(next);
        } catch {
          // Space covers are decorative and cached opportunistically.
        }
      }
      runningRef.current = false;
    })();

    return () => {
      cancelled = true;
      runningRef.current = false;
    };
  }, [images, targets]);

  return images;
}

export function spaceSignature(space: SpaceSummary): string {
  return `${space.key}:${space.items.slice(0, 6).map((item) => item.id).join(',')}:${space.count}`;
}
