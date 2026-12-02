import fs from 'node:fs';
import path from 'node:path';

const DATA_PATH = path.resolve(process.cwd(), 'public', 'data', 'animals.json');
const ACTIVE_LANGS = ['en', 'es', 'fr', 'de', 'ru', 'el'];
const VALID_CATEGORIES = new Set([
  'mammal',
  'bird',
  'reptile',
  'amphibian',
  'fish',
  'invertebrate',
]);

const ALPHABETS = {
  en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  es: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split(''),
  fr: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  de: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  ru: 'АБВГДЕЁЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ'.split(''),
  el: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'.split(''),
};

const FORBIDDEN_EN_PREFIXES = [
  'green ', 'black ', 'white ', 'red ', 'blue ', 'yellow ', 'brown ',
  'grey ', 'gray ', 'african ', 'asian ', 'american ', 'european ',
  'indian ', 'arctic ', 'polar ', 'giant ', 'dwarf ', 'pygmy ',
  'common ', 'greater ', 'lesser ', 'king ', 'emperor ', 'snow ',
  'tree ', 'mountain ',
];

function getStartingLetter(name, lang) {
  const ch = name.trim()[0].toLocaleUpperCase(lang);
  if (lang === 'es' && ch === 'Ñ') return 'Ñ';
  if (lang === 'ru') return ch;
  return ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const raw = fs.readFileSync(DATA_PATH, 'utf8');
const parsed = JSON.parse(raw);
const animals = parsed.animals;

if (!Array.isArray(animals) || animals.length === 0) {
  console.error('Error: animals array is missing or empty.');
  process.exit(1);
}

let errors = 0;
const seenIds = new Set();

for (const animal of animals) {
  if (!animal.id || typeof animal.id !== 'string') {
    console.error('Missing or invalid id:', animal);
    errors++;
  } else if (seenIds.has(animal.id)) {
    console.error('Duplicate id:', animal.id);
    errors++;
  }
  seenIds.add(animal.id);

  if (!VALID_CATEGORIES.has(animal.category)) {
    console.error(`Invalid category "${animal.category}" for ${animal.id}`);
    errors++;
  }

  for (const lang of ACTIVE_LANGS) {
    const trans = animal.translations?.[lang];
    if (!trans || typeof trans.name !== 'string' || !trans.name.trim()) {
      console.error(`Missing ${lang} translation for ${animal.id}`);
      errors++;
      continue;
    }

    if ((lang === 'ru' || lang === 'el') && /[A-Za-z]/.test(trans.name)) {
      console.error(`Unexpected Latin characters in ${lang.toUpperCase()} name for ${animal.id}: "${trans.name}"`);
      errors++;
    }
  }

  const enLower = animal.translations?.en?.name?.toLowerCase() ?? '';
  if (FORBIDDEN_EN_PREFIXES.some((p) => enLower.startsWith(p))) {
    console.error(`Forbidden species/color prefix in English name: "${animal.translations.en.name}"`);
    errors++;
  }
}

for (const lang of ACTIVE_LANGS) {
  const seenNames = new Map();
  const counts = {};
  const alphabet = ALPHABETS[lang];

  for (const animal of animals) {
    const name = animal.translations[lang].name;
    const key = name.toLowerCase();
    if (seenNames.has(key)) {
      console.error(
        `Duplicate ${lang.toUpperCase()} canonical name "${name}": ${seenNames.get(key)} & ${animal.id}`
      );
      errors++;
    }
    seenNames.set(key, animal.id);

    const letter = getStartingLetter(name, lang);
    counts[letter] = (counts[letter] || 0) + 1;
  }

  const missing = alphabet.filter((l) => !counts[l]);
  if (missing.length > 0) {
    console.error(`Missing letters in ${lang.toUpperCase()}: ${missing.join(', ')}`);
    errors++;
  }
}

if (parsed.meta && parsed.meta.count !== animals.length) {
  console.error(`meta.count (${parsed.meta.count}) does not match animals.length (${animals.length})`);
  errors++;
}

if (errors > 0) {
  console.error(`\nValidation failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(
  `✓ Validated ${animals.length} animals across ${ACTIVE_LANGS.join(', ').toUpperCase()} with 0 errors.`
);
