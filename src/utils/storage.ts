import type { ActiveLanguageCode, BestScoreRecord } from '../types/animal';

const STORAGE_KEY = 'fauna-az-best-scores-v1';

type ScoreMap = Partial<Record<ActiveLanguageCode, BestScoreRecord>>;

export function loadBestScores(): ScoreMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as ScoreMap;
  } catch {
    return {};
  }
}

export function saveRunScore(
  lang: ActiveLanguageCode,
  animalsFound: number,
  lettersCompleted: number,
  totalAlphabetLetters: number,
  elapsedSeconds: number
): { updated: BestScoreRecord; isNewBestAnimals: boolean; isNewBestLetters: boolean } {
  const currentMap = loadBestScores();
  const prev: BestScoreRecord = currentMap[lang] ?? {
    mostAnimals: 0,
    mostLetters: 0,
    fastestFullAlphabetSeconds: null,
  };

  const isNewBestAnimals = animalsFound > prev.mostAnimals;
  const isNewBestLetters = lettersCompleted > prev.mostLetters;

  let fastestFull = prev.fastestFullAlphabetSeconds;
  if (lettersCompleted >= totalAlphabetLetters && elapsedSeconds > 0) {
    if (fastestFull === null || elapsedSeconds < fastestFull) {
      fastestFull = elapsedSeconds;
    }
  }

  const updated: BestScoreRecord = {
    mostAnimals: Math.max(prev.mostAnimals, animalsFound),
    mostLetters: Math.max(prev.mostLetters, lettersCompleted),
    fastestFullAlphabetSeconds: fastestFull,
  };

  try {
    localStorage.setItem(
      STORAGE_KEY,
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
