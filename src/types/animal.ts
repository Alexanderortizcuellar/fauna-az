export type ActiveLanguageCode = 'en' | 'es' | 'fr' | 'de';
export type PlannedLanguageCode = 'ru' | 'el';
export type LanguageCode = ActiveLanguageCode | PlannedLanguageCode;

export type AnimalCategory =
  | 'mammal'
  | 'bird'
  | 'reptile'
  | 'amphibian'
  | 'fish'
  | 'invertebrate';

export interface AnimalTranslation {
  /** Canonical common name in this language (no species/color qualifiers) */
  name: string;
  /** Accepted everyday synonyms, regional variants, or short forms */
  aliases?: string[];
}

export interface AnimalEntry {
  /** Stable English-derived slug ID */
  id: string;
  category: AnimalCategory;
  translations: Record<ActiveLanguageCode, AnimalTranslation> &
    Partial<Record<PlannedLanguageCode, AnimalTranslation>>;
}

export interface LanguageConfig {
  code: LanguageCode;
  name: string;
  nativeName: string;
  shortLabel: string;
  script: 'latin' | 'cyrillic' | 'greek';
  alphabet: string[];
  available: boolean;
  /** Letters with diacritics that remain their own distinct alphabet letter (e.g. Ñ in Spanish) */
  distinctDiacriticLetters?: string[];
  uiNote?: string;
}

export type QuizMode = 'sprint' | 'blitz' | 'open';

export type TimerOption = 60 | 180 | 300 | 600 | 0; // 0 = untimed

export interface DiscoveredAnimal {
  animalId: string;
  letter: string;
  matchedTerm: string;
  canonicalName: string;
  usedAlias: boolean;
  timestamp: number;
}

export interface BestScoreRecord {
  mostAnimals: number;
  mostLetters: number;
  fastestFullAlphabetSeconds: number | null;
}
