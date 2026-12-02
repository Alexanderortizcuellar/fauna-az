# Fauna A–Z

A multilingual alphabetical animal challenge and curated naturalist reference atlas built with React, TypeScript, Vite, and Tailwind CSS.

**Live App:** [alexanderortizcuellar.github.io/fauna-az](https://alexanderortizcuellar.github.io/fauna-az/)  
**Open JSON Dataset:** [data/animals.json](https://alexanderortizcuellar.github.io/fauna-az/data/animals.json)

## Features

- **605 Curated Base Animals** — Common animal names only (e.g., *anaconda* instead of *green anaconda*, *gorilla* instead of *black gorilla*, *bear* instead of *brown/polar bear*), spanning mammals, birds, reptiles, amphibians, fish, and invertebrates.
- **6 Active Languages Across 3 Scripts** — Complete alphabet coverage in **English** (A–Z), **Spanish** (A–Z + Ñ), **French** (A–Z), **German** (A–Z), **Russian** (А–Я, 29 playable starting letters including Ё), and **Greek** (Α–Ω, all 24 letters), with dynamic letter re-indexing per language.
- **Tolerant Multilingual Matching** — Accent- and tonos-insensitive, case-insensitive, handles ligatures (`œ`, `ß`), German umlaut digraphs (`ae`/`oe`/`ue`), Russian `ё`/`е` equivalence, Greek final sigma (`ς`/`σ`), and regional/common synonyms (e.g., `hippo` → *Hippopotamus*, `alacran` → *Escorpión*, `еж` → *Ёж*, `αρκουδα` → *Αρκούδα*).
- **Three Challenge Modes + Timer**
  - **Alphabet Run** — Move alphabetically through every letter naming as many animals as you can (with an optional auto-advance toggle for 1-per-letter speedruns).
  - **Single Letter Blitz** — Pick any letter (or Random) and name as many animals for that letter as possible before time runs out.
  - **Open Alphabet** — Name any animal in any order and watch your alphabet board fill up automatically.
- **Multilingual Animal Atlas** — Search across all six languages at once, filter by taxonomic category or letter, and browse progressively loaded cards.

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
    "de": { "name": "Igel" },
    "ru": { "name": "Ёж", "aliases": ["Ёжик"] },
    "el": { "name": "Σκαντζόχοιρος" }
  }
}
```

Optional `aliases` arrays per language accept everyday short forms or regional synonyms.

## Development

```bash
npm install
npm run dev
```

### Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Type-check and build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run validate:data` — Validate `public/data/animals.json` across all 6 languages (duplicates, missing letters, script purity, naming policy)

## Deployment

Pushes to `main` automatically validate the dataset, build the site with the repository base path, and deploy to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
