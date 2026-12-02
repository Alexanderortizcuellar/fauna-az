import { LANGUAGE_MAP } from '../data/languages';
import type { ActiveLanguageCode, AnimalEntry, LanguageCode } from '../types/animal';

/**
 * Normalizes user input or animal names for tolerant multilingual matching.
 * Handles diacritics, ligatures (œ, æ, ß), Russian ё->е, Greek tonos & final sigma (ς->σ), hyphens, and apostrophes.
 */
export function normalizeTerm(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’'`]/g, "'")
    .replace(/ß/g, 'ss')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/ё/g, 'е')
    .replace(/ς/g, 'σ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Generates alternate normalized keys for German umlaut digraphs (ä->ae, ö->oe, ü->ue)
 * and space-collapsed variants (e.g. "sea horse" <-> "seahorse").
 */
function generateLookupKeys(raw: string, lang: ActiveLanguageCode): string[] {
  const keys = new Set<string>();
  const base = normalizeTerm(raw);
  if (!base) return [];
  keys.add(base);

  // Also allow collapsed hyphen/space/apostrophe form (e.g. "ayeaye", "seahorse", "cochon dinde")
  const compact = base.replace(/['\s]/g, '');
  if (compact && compact !== base) {
    keys.add(compact);
  }

  // German umlaut digraph support: allow "baer" for "Bär", "loewe" for "Löwe", "kroete" for "Kröte"
  if (lang === 'de') {
    const umlautExpanded = raw
      .trim()
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (umlautExpanded) {
      keys.add(umlautExpanded);
      keys.add(umlautExpanded.replace(/['\s]/g, ''));
    }
  }

  return Array.from(keys);
}

/**
 * Returns the canonical alphabet bucket letter for a given animal name in a language.
 * Preserves Ñ in Spanish and Ё in Russian; strips accent marks (Á -> A, É -> E, Ä -> A, Ά -> Α, Ύ -> Υ).
 */
export function getStartingLetter(name: string, lang: LanguageCode): string {
  const trimmed = name.trim();
  if (!trimmed) return '';
  const first = trimmed[0].toLocaleUpperCase(lang);
  const config = LANGUAGE_MAP[lang];

  if (config.distinctDiacriticLetters?.includes(first)) {
    return first;
  }

  if (config.script === 'cyrillic') {
    return first;
  }

  return first.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export interface LookupCandidate {
  animal: AnimalEntry;
  matchedTerm: string;
  letter: string;
  isAlias: boolean;
}

export interface LanguageIndex {
  language: ActiveLanguageCode;
  alphabet: string[];
  byLetter: Record<string, AnimalEntry[]>;
  byId: Map<string, AnimalEntry>;
  lookup: Map<string, LookupCandidate[]>;
  totalAnimals: number;
}

export function buildLanguageIndex(
  animals: AnimalEntry[],
  lang: ActiveLanguageCode
): LanguageIndex {
  const config = LANGUAGE_MAP[lang];
  const collator = new Intl.Collator(lang, { sensitivity: 'base' });
  const byLetter: Record<string, AnimalEntry[]> = {};
  const byId = new Map<string, AnimalEntry>();
  const lookup = new Map<string, LookupCandidate[]>();

  for (const letter of config.alphabet) {
    byLetter[letter] = [];
  }

  const addCandidate = (term: string, animal: AnimalEntry, isAlias: boolean) => {
    const letter = getStartingLetter(term, lang);
    const candidate: LookupCandidate = {
      animal,
      matchedTerm: term,
      letter,
      isAlias,
    };

    for (const key of generateLookupKeys(term, lang)) {
      const existing = lookup.get(key);
      if (existing) {
        // Avoid duplicating the exact same animal+letter candidate
        if (!existing.some((c) => c.animal.id === animal.id && c.letter === letter)) {
          existing.push(candidate);
        }
      } else {
        lookup.set(key, [candidate]);
      }
    }
  };

  for (const animal of animals) {
    const trans = animal.translations[lang];
    if (!trans) continue;

    byId.set(animal.id, animal);
    const canonicalLetter = getStartingLetter(trans.name, lang);
    if (byLetter[canonicalLetter]) {
      byLetter[canonicalLetter].push(animal);
    }

    addCandidate(trans.name, animal, false);
    if (trans.aliases) {
      for (const alias of trans.aliases) {
        addCandidate(alias, animal, true);
      }
    }
  }

  for (const letter of config.alphabet) {
    byLetter[letter].sort((a, b) =>
      collator.compare(a.translations[lang].name, b.translations[lang].name)
    );
  }

  return {
    language: lang,
    alphabet: config.alphabet,
    byLetter,
    byId,
    lookup,
    totalAnimals: animals.length,
  };
}

export type MatchResult =
  | { status: 'empty' }
  | {
      status: 'matched';
      animal: AnimalEntry;
      letter: string;
      matchedTerm: string;
      canonicalName: string;
      usedAlias: boolean;
    }
  | { status: 'already-found'; canonicalName: string }
  | { status: 'wrong-letter'; canonicalName: string; actualLetter: string }
  | { status: 'not-found' };

export function matchAnimalInput(
  rawInput: string,
  index: LanguageIndex,
  requiredLetter: string | null,
  alreadyFoundIds: Set<string>
): MatchResult {
  const normalized = normalizeTerm(rawInput);
  if (!normalized) return { status: 'empty' };

  const candidates =
    index.lookup.get(normalized) ?? index.lookup.get(normalized.replace(/['\s]/g, ''));

  if (!candidates || candidates.length === 0) {
    return { status: 'not-found' };
  }

  // Prefer canonical (non-alias) matches first
  const sorted = [...candidates].sort((a, b) => Number(a.isAlias) - Number(b.isAlias));

  if (requiredLetter) {
    const letterMatches = sorted.filter((c) => c.letter === requiredLetter);

    // Check if an undiscovered match exists for the required letter
    const freshMatch = letterMatches.find((c) => !alreadyFoundIds.has(c.animal.id));
    if (freshMatch) {
      return {
        status: 'matched',
        animal: freshMatch.animal,
        letter: freshMatch.letter,
        matchedTerm: freshMatch.matchedTerm,
        canonicalName: freshMatch.animal.translations[index.language].name,
        usedAlias: freshMatch.isAlias,
      };
    }

    // If all matches for this letter were already found
    if (letterMatches.length > 0) {
      return {
        status: 'already-found',
        canonicalName: letterMatches[0].animal.translations[index.language].name,
      };
    }

    // Valid animal, but starts with a different letter
    const first = sorted[0];
    return {
      status: 'wrong-letter',
      canonicalName: first.animal.translations[index.language].name,
      actualLetter: first.letter,
    };
  }

  // Open mode: any letter allowed
  const freshMatch = sorted.find((c) => !alreadyFoundIds.has(c.animal.id));
  if (freshMatch) {
    return {
      status: 'matched',
      animal: freshMatch.animal,
      letter: freshMatch.letter,
      matchedTerm: freshMatch.matchedTerm,
      canonicalName: freshMatch.animal.translations[index.language].name,
      usedAlias: freshMatch.isAlias,
    };
  }

  return {
    status: 'already-found',
    canonicalName: sorted[0].animal.translations[index.language].name,
  };
}

export interface AnimalHint {
  animalId: string;
  category: AnimalEntry['category'];
  letterCount: number;
  masked: string;
}

export function createHint(animal: AnimalEntry, lang: ActiveLanguageCode): AnimalHint {
  const name = animal.translations[lang].name;
  const chars = Array.from(name);
  const visibleCount = chars.length >= 6 ? 2 : 1;

  let seenLetters = 0;
  const masked = chars
    .map((ch) => {
      if (ch === ' ' || ch === '-' || ch === "'") return ch;
      seenLetters += 1;
      return seenLetters <= visibleCount ? ch : '•';
    })
    .join('');

  const letterCount = chars.filter((ch) => ch !== ' ' && ch !== '-' && ch !== "'").length;

  return {
    animalId: animal.id,
    category: animal.category,
    letterCount,
    masked,
  };
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
