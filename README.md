# Fauna & Flora A–Z

A multilingual alphabetical challenge and curated naturalist reference atlas for **Animals** and **Fruits & Vegetables**, built with React, TypeScript, Vite, and Tailwind CSS.

**Live App:** [alexanderortizcuellar.github.io/fauna-az](https://alexanderortizcuellar.github.io/fauna-az/)  
**Open JSON Datasets:**
- [data/animals.json](https://alexanderortizcuellar.github.io/fauna-az/data/animals.json) — 605 curated base animals
- [data/produce.json](https://alexanderortizcuellar.github.io/fauna-az/data/produce.json) — 270 curated fruits, berries, vegetables, roots, legumes & herbs

## Features

- **Two Switchable Collections (875 Total Curated Entries)**
  - **Animals (605)** — Mammals, birds, reptiles, amphibians, fish, and invertebrates.
  - **Fruits & Vegetables (270)** — Fruits, berries, vegetables, roots & bulbs, legumes, and culinary herbs.
  - **Base Names Only** — Excludes color, geographic, cultivar, and subspecies prefixes (e.g., *anaconda* instead of *green anaconda*, *apple* instead of *green apple*, *pepper* instead of *red pepper*).
- **6 Active Languages Across 3 Scripts** — Full support for **English** (A–Z), **Spanish** (A–Z + Ñ), **French** (A–Z), **German** (A–Z), **Russian** (А–Я, including Ё & Й), and **Greek** (Α–Ω), with dynamic letter re-indexing per language and graceful skipping of naturally empty letters.
- **Tolerant Multilingual Matching** — Accent- and tonos-insensitive, case-insensitive, handles ligatures (`œ`, `ß`), German umlaut digraphs (`ae`/`oe`/`ue`), Russian `ё`/`е` equivalence, Greek final sigma (`ς`/`σ`), and regional/common synonyms (e.g., `hippo` → *Hippopotamus*, `palta` → *Aguacate*, `courgette` → *Zucchini*, `еж` → *Ёж*, `αρκουδα` → *Αρκούδα*).
- **Three Challenge Modes + Timer**
  - **Alphabet Run** — Move alphabetically through every active letter naming as many entries as you can (with an optional auto-advance toggle for 1-per-letter speedruns).
  - **Single Letter Blitz** — Pick any letter (or Random) and name as many entries for that letter as possible before time runs out.
  - **Open Alphabet** — Name any entry in any order and watch your alphabet board fill up automatically.
- **Multilingual Atlas** — Search across all six languages at once, filter by category or letter, and browse progressively loaded cards.

## Dataset Organization

Each collection lives in its own accessible JSON file under `public/data/`, loaded asynchronously on demand and cached in memory:

- [`public/data/animals.json`](public/data/animals.json)
- [`public/data/produce.json`](public/data/produce.json)

## Development

```bash
npm install
npm run dev
```

### Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Type-check and build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run validate:data` — Validate both `animals.json` and `produce.json` across all 6 languages

## Deployment

Pushes to `main` automatically validate both datasets, build the site with the repository base path, and deploy to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
