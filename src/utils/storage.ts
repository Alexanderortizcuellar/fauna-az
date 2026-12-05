import type { ActiveLanguageCode, BestScoreRecord, CollectionId } from '../types/animal';

function getStorageKey(collectionId: CollectionId): string {
  // Preserve existing personal bests for Animals under the original key
  return collectionId === 'animals'
    ? 'fauna-az-best-scores-v1'
    : `fauna-az-best-scores-${collectionId}-v1`;
}

type ScoreMap = Partial<Record<ActiveLanguageCode, BestScoreRecord>>;

export function loadBestScores(collectionId: CollectionId): ScoreMap {
  try {
    const raw = localStorage.getItem(getStorageKey(collectionId));
    if (!raw) return {};
    return JSON.parse(raw) as ScoreMap;
  } catch {
    return {};
  }
}

export function saveRunScore(
  collectionId: CollectionId,
  lang: ActiveLanguageCode,
  itemsFound: number,
  lettersCompleted: number,
  totalPlayableLetters: number,
  elapsedSeconds: number
): { updated: BestScoreRecord; isNewBestAnimals: boolean; isNewBestLetters: boolean } {
  const currentMap = loadBestScores(collectionId);
  const prev: BestScoreRecord = currentMap[lang] ?? {
    mostAnimals: 0,
    mostLetters: 0,
    fastestFullAlphabetSeconds: null,
  };

  const isNewBestAnimals = itemsFound > prev.mostAnimals;
  const isNewBestLetters = lettersCompleted > prev.mostLetters;

  let fastestFull = prev.fastestFullAlphabetSeconds;
  if (totalPlayableLetters > 0 && lettersCompleted >= totalPlayableLetters && elapsedSeconds > 0) {
    if (fastestFull === null || elapsedSeconds < fastestFull) {
      fastestFull = elapsedSeconds;
    }
  }

  const updated: BestScoreRecord = {
    mostAnimals: Math.max(prev.mostAnimals, itemsFound),
    mostLetters: Math.max(prev.mostLetters, lettersCompleted),
    fastestFullAlphabetSeconds: fastestFull,
  };

  try {
    localStorage.setItem(
      getStorageKey(collectionId),
      JSON.stringify({
        ...currentMap,
        [lang]: updated,
      })
    );
  } catch {
    // Ignore storage quota / privacy errors
  }

  return { updated, isNewBestAnimals, isNewBestLetters };
}
