import { useCallback, useEffect, useState } from 'react';
import { COLLECTION_MAP } from '../data/collections';
import type { ActiveLanguageCode, AnimalEntry, CollectionId } from '../types/animal';
import { buildLanguageIndex, type LanguageIndex } from '../utils/animalMatcher';

interface DatasetPayload {
  meta?: {
    count?: number;
    version?: string;
  };
  animals?: AnimalEntry[];
  items?: AnimalEntry[];
}

// Module-level caches per collection so switching topics and languages is instant
const cachedDatasets = new Map<CollectionId, AnimalEntry[]>();
const inflightRequests = new Map<CollectionId, Promise<AnimalEntry[]>>();
const indexCache = new Map<string, LanguageIndex>();

async function fetchCollectionDataset(collectionId: CollectionId): Promise<AnimalEntry[]> {
  const existing = cachedDatasets.get(collectionId);
  if (existing) return existing;

  const inflight = inflightRequests.get(collectionId);
  if (inflight) return inflight;

  const config = COLLECTION_MAP[collectionId];
  const url = `${import.meta.env.BASE_URL}${config.dataFile}`;

  const promise = fetch(url)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Failed to load ${config.name.toLowerCase()} dataset (${res.status})`);
      }
      const data = (await res.json()) as DatasetPayload | AnimalEntry[];
      const list = Array.isArray(data) ? data : (data.items ?? data.animals);
      if (!Array.isArray(list) || list.length === 0) {
        throw new Error(`${config.name} dataset is empty or malformed`);
      }
      cachedDatasets.set(collectionId, list);
      return list;
    })
    .finally(() => {
      inflightRequests.delete(collectionId);
    });

  inflightRequests.set(collectionId, promise);
  return promise;
}

export function getCachedLanguageIndex(
  collectionId: CollectionId,
  entries: AnimalEntry[],
  language: ActiveLanguageCode
): LanguageIndex {
  const key = `${collectionId}:${language}`;
  const existing = indexCache.get(key);
  if (existing && existing.totalAnimals === entries.length) {
    return existing;
  }
  const built = buildLanguageIndex(entries, language);
  indexCache.set(key, built);
  return built;
}

export function useCollectionData(collectionId: CollectionId) {
  const [items, setItems] = useState<AnimalEntry[] | null>(
    () => cachedDatasets.get(collectionId) ?? null
  );
  const [loading, setLoading] = useState(!cachedDatasets.has(collectionId));
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    (targetId: CollectionId) => {
      const cached = cachedDatasets.get(targetId);
      if (cached) {
        setItems(cached);
        setLoading(false);
        setError(null);
        return;
      }

      setItems(null);
      setLoading(true);
      setError(null);

      let cancelled = false;
      fetchCollectionDataset(targetId)
        .then((list) => {
          if (cancelled) return;
          setItems(list);
          setLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          setError(err instanceof Error ? err.message : 'Unable to load dataset');
          setLoading(false);
        });

      return () => {
        cancelled = true;
      };
    },
    []
  );

  useEffect(() => {
    return load(collectionId);
  }, [collectionId, load]);

  return {
    items,
    loading,
    error,
    retry: () => {
      load(collectionId);
    },
  };
}
