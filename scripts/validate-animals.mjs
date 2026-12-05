import fs from 'node:fs';
import path from 'node:path';

const ACTIVE_LANGS = ['en', 'es', 'fr', 'de', 'ru', 'el'];

const ALPHABETS = {
  en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  es: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split(''),
  fr: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  de: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  ru: 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ'.split(''),
  el: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'.split(''),
};

const FORBIDDEN_EN_PREFIXES = [
  'green ', 'black ', 'white ', 'red ', 'blue ', 'yellow ', 'brown ',
  'grey ', 'gray ', 'african ', 'asian ', 'american ', 'european ',
  'indian ', 'arctic ', 'polar ', 'giant ', 'dwarf ', 'pygmy ',
  'common ', 'greater ', 'lesser ', 'king ', 'emperor ', 'snow ',
  'tree ', 'mountain ',
];

const DATASETS = [
  {
    name: 'Animals',
    file: path.resolve(process.cwd(), 'public', 'data', 'animals.json'),
    listKey: 'animals',
    validCategories: new Set(['mammal', 'bird', 'reptile', 'amphibian', 'fish', 'invertebrate']),
    // Only Russian Й is naturally empty for Animals; every other letter across all 6 alphabets must have >= 1 animal
    allowedEmptyLetters: { ru: new Set(['Й']) },
  },
  {
    name: 'Fruits & Vegetables',
    file: path.resolve(process.cwd(), 'public', 'data', 'produce.json'),
    listKey: 'items',
    validCategories: new Set(['fruit', 'berry', 'vegetable', 'root', 'legume', 'herb']),
    // Naturally sparse letters in Russian & Greek produce
    allowedEmptyLetters: { ru: new Set(['Ё']), el: new Set(['Η', 'Ψ', 'Ω']) },
  },
];

function getStartingLetter(name, lang) {
  const ch = name.trim()[0].toLocaleUpperCase(lang);
  if (lang === 'es' && ch === 'Ñ') return 'Ñ';
  if (lang === 'ru') return ch;
  return ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

let totalErrors = 0;

for (const dataset of DATASETS) {
  const raw = fs.readFileSync(dataset.file, 'utf8');
  const parsed = JSON.parse(raw);
  const items = parsed[dataset.listKey];

  if (!Array.isArray(items) || items.length === 0) {
    console.error(`[${dataset.name}] Error: ${dataset.listKey} array is missing or empty.`);
    totalErrors++;
    continue;
  }

  let errors = 0;
  const seenIds = new Set();

  for (const entry of items) {
    if (!entry.id || typeof entry.id !== 'string') {
      console.error(`[${dataset.name}] Missing or invalid id:`, entry);
      errors++;
    } else if (seenIds.has(entry.id)) {
      console.error(`[${dataset.name}] Duplicate id: ${entry.id}`);
      errors++;
    }
    seenIds.add(entry.id);

    if (!dataset.validCategories.has(entry.category)) {
      console.error(`[${dataset.name}] Invalid category "${entry.category}" for ${entry.id}`);
      errors++;
    }

    for (const lang of ACTIVE_LANGS) {
      const trans = entry.translations?.[lang];
      if (!trans || typeof trans.name !== 'string' || !trans.name.trim()) {
        console.error(`[${dataset.name}] Missing ${lang} translation for ${entry.id}`);
        errors++;
        continue;
      }

      if ((lang === 'ru' || lang === 'el') && /[A-Za-z]/.test(trans.name)) {
        console.error(
          `[${dataset.name}] Unexpected Latin characters in ${lang.toUpperCase()} name for ${entry.id}: "${trans.name}"`
        );
        errors++;
      }
    }

    const enLower = entry.translations?.en?.name?.toLowerCase() ?? '';
    if (FORBIDDEN_EN_PREFIXES.some((p) => enLower.startsWith(p))) {
      console.error(
        `[${dataset.name}] Forbidden species/color prefix in English name: "${entry.translations.en.name}"`
      );
      errors++;
    }
  }

  for (const lang of ACTIVE_LANGS) {
    const seenNames = new Map();
    const counts = {};
    const alphabet = ALPHABETS[lang];
    const alphaSet = new Set(alphabet);
    const allowedEmpty = dataset.allowedEmptyLetters?.[lang] ?? new Set();

    for (const entry of items) {
      const name = entry.translations[lang].name;
      const key = name.toLowerCase();
      if (seenNames.has(key)) {
        console.error(
          `[${dataset.name}] Duplicate ${lang.toUpperCase()} canonical name "${name}": ${seenNames.get(key)} & ${entry.id}`
        );
        errors++;
      }
      seenNames.set(key, entry.id);

      const letter = getStartingLetter(name, lang);
      if (!alphaSet.has(letter)) {
        console.error(
          `[${dataset.name}] Starting letter "${letter}" of "${name}" (${entry.id}) is not in ${lang.toUpperCase()} alphabet`
        );
        errors++;
      }
      counts[letter] = (counts[letter] || 0) + 1;
    }

    const missing = alphabet.filter((l) => !counts[l] && !allowedEmpty.has(l));
    if (missing.length > 0) {
      console.error(`[${dataset.name}] Missing letters in ${lang.toUpperCase()}: ${missing.join(', ')}`);
      errors++;
    }
  }

  if (parsed.meta && parsed.meta.count !== items.length) {
    console.error(
      `[${dataset.name}] meta.count (${parsed.meta.count}) does not match length (${items.length})`
    );
    errors++;
  }

  if (errors === 0) {
    console.log(
      `✓ [${dataset.name}] Validated ${items.length} entries across ${ACTIVE_LANGS.join(', ').toUpperCase()} with 0 errors.`
    );
  }
  totalErrors += errors;
}

if (totalErrors > 0) {
  console.error(`\nValidation failed with ${totalErrors} error(s).`);
  process.exit(1);
}
