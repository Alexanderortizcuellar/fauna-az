export type ActiveLanguageCode = 'en' | 'es' | 'fr' | 'de' | 'ru' | 'el';
export type LanguageCode = ActiveLanguageCode;

export type CollectionId = 'animals' | 'produce';

export type AnimalCategory =
  | 'mammal'
  | 'bird'
  | 'reptile'
  | 'amphibian'
  | 'fish'
  | 'invertebrate';

export type ProduceCategory =
  | 'fruit'
  | 'berry'
  | 'vegetable'
  | 'root'
  | 'legume'
  | 'herb';

export type EntryCategory = AnimalCategory | ProduceCategory;

export interface AnimalTranslation {
  /** Canonical common name in this language (no species/color qualifiers) */
  name: string;
  /** Accepted everyday synonyms, regional variants, or short forms */
  aliases?: string[];
}

export interface AnimalEntry {
  /** Stable English-derived slug ID */
  id: string;
  category: EntryCategory;
  translations: Record<ActiveLanguageCode, AnimalTranslation>;
}

export interface LanguageConfig {
  code: LanguageCode;
  name: string;
  nativeName: string;
  shortLabel: string;
  script: 'latin' | 'cyrillic' | 'greek';
  alphabet: string[];
  available: boolean;
  /** Letters with diacritics that remain their own distinct alphabet letter (e.g. Ñ in Spanish, Ё in Russian) */
  distinctDiacriticLetters?: string[];
  uiNote?: string;
}

export interface CollectionConfig {
  id: CollectionId;
  name: string;
  shortName: string;
  dataFile: string;
  defaultCount: number;
  categories: EntryCategory[];
  itemSingular: string;
  itemPlural: string;
  heroTitle: (firstLetter: string, lastLetter: string) => string;
  heroSubtitlePrefix: string;
  heroExamples: [string, string];
  heroSubtitleSuffix: string;
  noMatchHint: string;
  placeholders: Record<ActiveLanguageCode, (letter: string | null) => string>;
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
