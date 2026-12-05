import type { CollectionConfig, CollectionId } from '../types/animal';

export const COLLECTIONS: CollectionConfig[] = [
  {
    id: 'animals',
    name: 'Animals',
    shortName: 'Animals',
    dataFile: 'data/animals.json',
    defaultCount: 605,
    categories: ['mammal', 'bird', 'reptile', 'amphibian', 'fish', 'invertebrate'],
    itemSingular: 'animal',
    itemPlural: 'animals',
    heroTitle: (first, last) => `How many animals can you name from ${first} to ${last}?`,
    heroSubtitlePrefix: 'Name authentic common animals alphabetically — base names only like',
    heroExamples: ['anaconda', 'gorilla'],
    heroSubtitleSuffix: ', never color-prefixed species variants.',
    noMatchHint:
      'Not recognized — try the base animal name without color or species adjectives (e.g. "anaconda").',
    placeholders: {
      en: (l) => (l ? `Type an animal starting with ${l}…` : 'Type any animal in English…'),
      es: (l) => (l ? `Escribe un animal con ${l}…` : 'Escribe cualquier animal en español…'),
      fr: (l) =>
        l ? `Saisissez un animal commençant par ${l}…` : 'Saisissez un animal en français…',
      de: (l) => (l ? `Gib ein Tier mit ${l} ein…` : 'Gib ein Tier auf Deutsch ein…'),
      ru: (l) => (l ? `Введите животное на букву «${l}»…` : 'Введите любое животное на русском…'),
      el: (l) => (l ? `Γράψτε ένα ζώο από «${l}»…` : 'Γράψτε οποιοδήποτε ζώο στα ελληνικά…'),
    },
  },
  {
    id: 'produce',
    name: 'Fruits & Vegetables',
    shortName: 'Fruits & Veg',
    dataFile: 'data/produce.json',
    defaultCount: 270,
    categories: ['fruit', 'berry', 'vegetable', 'root', 'legume', 'herb'],
    itemSingular: 'fruit or vegetable',
    itemPlural: 'fruits & vegetables',
    heroTitle: (first, last) =>
      `How many fruits & vegetables can you name from ${first} to ${last}?`,
    heroSubtitlePrefix: 'Name fruits, berries, vegetables, roots, legumes, and herbs — base names like',
    heroExamples: ['avocado', 'artichoke'],
    heroSubtitleSuffix: ', without color or cultivar prefixes.',
    noMatchHint:
      'Not recognized — try the base produce name without color or variety prefixes (e.g. "apple", "pepper").',
    placeholders: {
      en: (l) =>
        l ? `Type a fruit or vegetable starting with ${l}…` : 'Type any fruit or vegetable in English…',
      es: (l) =>
        l
          ? `Escribe una fruta o verdura con ${l}…`
          : 'Escribe cualquier fruta o verdura en español…',
      fr: (l) =>
        l
          ? `Saisissez un fruit ou légume commençant par ${l}…`
          : 'Saisissez un fruit ou légume en français…',
      de: (l) =>
        l ? `Gib ein Obst oder Gemüse mit ${l} ein…` : 'Gib ein Obst oder Gemüse auf Deutsch ein…',
      ru: (l) =>
        l
          ? `Введите фрукт или овощ на букву «${l}»…`
          : 'Введите любой фрукт или овощ на русском…',
      el: (l) =>
        l
          ? `Γράψτε ένα φρούτο ή λαχανικό από «${l}»…`
          : 'Γράψτε οποιοδήποτε φρούτο ή λαχανικό στα ελληνικά…',
    },
  },
];

export const COLLECTION_MAP: Record<CollectionId, CollectionConfig> = COLLECTIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CollectionId, CollectionConfig>
);
