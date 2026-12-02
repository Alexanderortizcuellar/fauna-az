import { useCallback, useEffect, useState } from 'react';
import type { ActiveLanguageCode, AnimalEntry } from '../types/animal';
import { buildLanguageIndex, type LanguageIndex } from '../utils/animalMatcher';

interface AnimalsDatasetPayload {
  meta?: {
    count?: number;
    version?: string;
  };
  animals: AnimalEntry[];
}

// Module-level cache so data is fetched once per session and indexes are never rebuilt unnecessarily
let cachedAnimals: AnimalEntry[] | null = null;
let inflightPromise: Promise<AnimalEntry[]> | null = null;
const indexCache = new Map<ActiveLanguageCode, LanguageIndex>();

async function fetchAnimalsDataset(): Promise<AnimalEntry[]> {
  if (cachedAnimals) return cachedAnimals;
  if (inflightPromise) return inflightPromise;

  const url = `${import.meta.env.BASE_URL}data/animals.json`;
  inflightPromise = fetch(url)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Failed to load animal dataset (${res.status})`);
      }
      const data = (await res.json()) as AnimalsDatasetPayload | AnimalEntry[];
      const list = Array.isArray(data) ? data : data.animals;
      if (!Array.isArray(list) || list.length === 0) {
        throw new Error('Animal dataset is empty or malformed');
      }
      cachedAnimals = list;
      return list;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

export function getCachedLanguageIndex(
  animals: AnimalEntry[],
  language: ActiveLanguageCode
): LanguageIndex {
  const existing = indexCache.get(language);
  if (existing && existing.totalAnimals === animals.length) {
    return existing;
  }
  const built = buildLanguageIndex(animals, language);
  indexCache.set(language, built);
  return built;
}

export function useAnimals() {
  const [animals, setAnimals] = useState<AnimalEntry[] | null>(cachedAnimals);
  const [loading, setLoading] = useState(!cachedAnimals);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchAnimalsDataset()
      .then((list) => {
        setAnimals(list);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load animals');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!cachedAnimals) {
      load();
    }
  }, [load]);

  return { animals, loading, error, retry: load };
}
