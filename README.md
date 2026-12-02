# Fauna A–Z

A multilingual alphabetical animal challenge and curated naturalist reference atlas built with React, TypeScript, Vite, and Tailwind CSS.

**Live App:** [alexanderortizcuellar.github.io/fauna-az](https://alexanderortizcuellar.github.io/fauna-az/)  
**Open JSON Dataset:** [data/animals.json](https://alexanderortizcuellar.github.io/fauna-az/data/animals.json)

## Features

- **605 Curated Base Animals** — Common animal names only (e.g., *anaconda* instead of *green anaconda*, *gorilla* instead of *black gorilla*, *bear* instead of *brown/polar bear*), spanning mammals, birds, reptiles, amphibians, fish, and invertebrates.
- **4 Active Languages (+ 2 Ready to Expand)** — Full A–Z coverage in **English**, **Spanish** (including **Ñ**), **French**, and **German**, with dynamic letter re-indexing per language (e.g., *ant* under **A** in English, *hormiga* under **H** in Spanish, *fourmi* under **F** in French, *Ameise* under **A** in German). Alphabet tables and script handling are already configured for **Russian (`ru`)** and **Greek (`el`)**.
- **Tolerant Multilingual Matching** — Accent-insensitive, case-insensitive, handles ligatures (`œ`, `ß`), German umlaut digraphs (`ae`/`oe`/`ue`), and regional/common synonyms (e.g., `hippo` → *Hippopotamus*, `alacran` → *Escorpión*, `aguila` → *Águila*).
- **Three Challenge Modes + Timer**
  - **A → Z Alphabet Run** — Move alphabetically through every letter naming as many animals as you can (with an optional auto-advance toggle for 1-per-letter speedruns).
  - **Single Letter Blitz** — Pick any letter (or Random) and name as many animals for that letter as possible before time runs out.
  - **Open Alphabet** — Name any animal in any order and watch your A–Z board fill up automatically.
- **Multilingual Animal Atlas** — Search across all four languages at once, filter by taxonomic category or letter, and browse progressively loaded cards.

## Dataset Organization

All animal entries live in a single accessible JSON file at [`public/data/animals.json`](public/data/animals.json), loaded asynchronously on demand to keep initial JavaScript bundle size small and startup fast.

Each entry follows this schema:

```json
{
  "id": "hedgehog",
  "category": "mammal",
  "translations": {
    "en": { "name": "Hedgehog" },
    "es": { "name": "Erizo" },
    "fr": { "name": "Hérisson" },
    "de": { "name": "Igel" }
  }
}
```

Optional `aliases` arrays per language accept everyday short forms or regional synonyms.

### Adding Russian (`ru`) or Greek (`el`)

1. Add `"ru"` or `"el"` translation objects (`{ "name": "...", "aliases": [...] }`) to entries in `public/data/animals.json`.
2. Flip `available: true` for `ru` or `el` in [`src/data/languages.ts`](src/data/languages.ts) and add `ru`/`el` to `ActiveLanguageCode` in [`src/types/animal.ts`](src/types/animal.ts).
3. Run `npm run validate:data` to verify full alphabet coverage and zero duplicates.

## Development

```bash
npm install
npm run dev
```

### Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Type-check and build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run validate:data` — Validate `public/data/animals.json` (duplicates, missing letters, naming policy)

## Deployment

Pushes to `main` automatically validate the dataset, build the site with the repository base path, and deploy to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
