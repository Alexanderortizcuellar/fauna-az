import type { ActiveLanguageCode, LanguageCode, LanguageConfig } from '../types/animal';

const LATIN_AZ = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
];

const SPANISH_ALPHABET = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'Ñ', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
];

// 29 playable Russian starting letters (excludes Ъ, Ы, Ь, and Й which do not start base animal names)
const RUSSIAN_ALPHABET = [
  'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ё', 'Ж', 'З', 'И', 'К', 'Л', 'М',
  'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ф', 'Х', 'Ц', 'Ч', 'Ш', 'Щ', 'Э', 'Ю', 'Я',
];

const GREEK_ALPHABET = [
  'Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ζ', 'Η', 'Θ', 'Ι', 'Κ', 'Λ', 'Μ',
  'Ν', 'Ξ', 'Ο', 'Π', 'Ρ', 'Σ', 'Τ', 'Υ', 'Φ', 'Χ', 'Ψ', 'Ω',
];

export const LANGUAGES: LanguageConfig[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    shortLabel: 'EN',
    script: 'latin',
    alphabet: LATIN_AZ,
    available: true,
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    shortLabel: 'ES',
    script: 'latin',
    alphabet: SPANISH_ALPHABET,
    distinctDiacriticLetters: ['Ñ'],
    available: true,
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    shortLabel: 'FR',
    script: 'latin',
    alphabet: LATIN_AZ,
    available: true,
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    shortLabel: 'DE',
    script: 'latin',
    alphabet: LATIN_AZ,
    available: true,
  },
  {
    code: 'ru',
    name: 'Russian',
    nativeName: 'Русский',
    shortLabel: 'RU',
    script: 'cyrillic',
    alphabet: RUSSIAN_ALPHABET,
    distinctDiacriticLetters: ['Ё'],
    available: true,
  },
  {
    code: 'el',
    name: 'Greek',
    nativeName: 'Ελληνικά',
    shortLabel: 'EL',
    script: 'greek',
    alphabet: GREEK_ALPHABET,
    available: true,
  },
];

export const ACTIVE_LANGUAGES = LANGUAGES.filter(
  (lang): lang is LanguageConfig & { code: ActiveLanguageCode } => lang.available
);

export const LANGUAGE_MAP: Record<LanguageCode, LanguageConfig> = LANGUAGES.reduce(
  (acc, lang) => {
    acc[lang.code] = lang;
    return acc;
  },
  {} as Record<LanguageCode, LanguageConfig>
);

export const CATEGORY_LABELS: Record<
  ActiveLanguageCode,
  Record<'all' | 'mammal' | 'bird' | 'reptile' | 'amphibian' | 'fish' | 'invertebrate', string>
> = {
  en: {
    all: 'All',
    mammal: 'Mammal',
    bird: 'Bird',
    reptile: 'Reptile',
    amphibian: 'Amphibian',
    fish: 'Fish',
    invertebrate: 'Invertebrate',
  },
  es: {
    all: 'Todos',
    mammal: 'Mamífero',
    bird: 'Ave',
    reptile: 'Reptil',
    amphibian: 'Anfibio',
    fish: 'Pez',
    invertebrate: 'Invertebrado',
  },
  fr: {
    all: 'Tous',
    mammal: 'Mammifère',
    bird: 'Oiseau',
    reptile: 'Reptile',
    amphibian: 'Amphibien',
    fish: 'Poisson',
    invertebrate: 'Invertébré',
  },
  de: {
    all: 'Alle',
    mammal: 'Säugetier',
    bird: 'Vogel',
    reptile: 'Reptil',
    amphibian: 'Amphibie',
    fish: 'Fisch',
    invertebrate: 'Wirbelloses',
  },
  ru: {
    all: 'Все',
    mammal: 'Млекопитающее',
    bird: 'Птица',
    reptile: 'Рептилия',
    amphibian: 'Амфибия',
    fish: 'Рыба',
    invertebrate: 'Беспозвоночное',
  },
  el: {
    all: 'Όλα',
    mammal: 'Θηλαστικό',
    bird: 'Πτηνό',
    reptile: 'Ερπετό',
    amphibian: 'Αμφίβιο',
    fish: 'Ψάρι',
    invertebrate: 'Ασπόνδυλο',
  },
};
