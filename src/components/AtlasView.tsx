import { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Globe2, Search, X } from 'lucide-react';
import { ACTIVE_LANGUAGES, CATEGORY_LABELS, LANGUAGE_MAP } from '../data/languages';
import type {
  ActiveLanguageCode,
  AnimalEntry,
  CollectionConfig,
  EntryCategory,
} from '../types/animal';
import { normalizeTerm, type LanguageIndex } from '../utils/animalMatcher';
import { CATEGORY_STYLE, CategoryIcon } from './CategoryIcon';

interface AtlasViewProps {
  collection: CollectionConfig;
  index: LanguageIndex;
  language: ActiveLanguageCode;
  quizPausedBanner: boolean;
  onReturnToQuiz: () => void;
}

const INITIAL_BATCH_SIZE = 60;
const BATCH_INCREMENT = 60;

export function AtlasView({
  collection,
  index,
  language,
  quizPausedBanner,
  onReturnToQuiz,
}: AtlasViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | EntryCategory>('all');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [visibleLimit, setVisibleLimit] = useState<number>(INITIAL_BATCH_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const langConfig = LANGUAGE_MAP[language];
  const datasetUrl = `${import.meta.env.BASE_URL}${collection.dataFile}`;
  const datasetFileName = collection.dataFile.split('/').pop() ?? collection.dataFile;
  const categoryOptions: ('all' | EntryCategory)[] = ['all', ...collection.categories];

  const normalizedQuery = useMemo(() => normalizeTerm(query), [query]);

  // Reset filters when switching collections
  useEffect(() => {
    setSelectedCategory('all');
    setSelectedLetter('ALL');
    setVisibleLimit(INITIAL_BATCH_SIZE);
  }, [collection.id]);

  // Reset progressive slice when filters or language change
  useEffect(() => {
    setVisibleLimit(INITIAL_BATCH_SIZE);
  }, [language, selectedCategory, selectedLetter, normalizedQuery]);

  const filteredByLetter = useMemo(() => {
    const groups: { letter: string; entries: AnimalEntry[] }[] = [];

    const matchesSearch = (entry: AnimalEntry): boolean => {
      if (!normalizedQuery) return true;
      for (const lang of ACTIVE_LANGUAGES) {
        const trans = entry.translations[lang.code];
        if (!trans) continue;
        if (normalizeTerm(trans.name).includes(normalizedQuery)) return true;
        if (trans.aliases?.some((a) => normalizeTerm(a).includes(normalizedQuery))) {
          return true;
        }
      }
      return false;
    };

    for (const letter of index.alphabet) {
      if (selectedLetter !== 'ALL' && letter !== selectedLetter) continue;
      const list = (index.byLetter[letter] ?? []).filter((entry) => {
        if (selectedCategory !== 'all' && entry.category !== selectedCategory) return false;
        return matchesSearch(entry);
      });
      if (list.length > 0) {
        groups.push({ letter, entries: list });
      }
    }

    return groups;
  }, [index, selectedCategory, selectedLetter, normalizedQuery]);

  const totalMatching = useMemo(
    () => filteredByLetter.reduce((sum, g) => sum + g.entries.length, 0),
    [filteredByLetter]
  );

  const shouldSlice = selectedLetter === 'ALL' && !normalizedQuery && totalMatching > visibleLimit;

  const visibleGroups = useMemo(() => {
    if (!shouldSlice) {
      return filteredByLetter.map((g) => ({
        letter: g.letter,
        entries: g.entries,
        totalInLetter: g.entries.length,
      }));
    }

    const sliced: { letter: string; entries: AnimalEntry[]; totalInLetter: number }[] = [];
    let remaining = visibleLimit;

    for (const group of filteredByLetter) {
      if (remaining <= 0) break;
      const take = group.entries.slice(0, remaining);
      sliced.push({
        letter: group.letter,
        entries: take,
        totalInLetter: group.entries.length,
      });
      remaining -= take.length;
    }
    return sliced;
  }, [filteredByLetter, shouldSlice, visibleLimit]);

  useEffect(() => {
    if (!shouldSlice || !sentinelRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleLimit((prev) => prev + BATCH_INCREMENT);
        }
      },
      { rootMargin: '280px' }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [shouldSlice, visibleLimit]);

  const letterAvailability = useMemo(() => {
    const map: Record<string, number> = {};
    for (const letter of index.alphabet) {
      const count = (index.byLetter[letter] ?? []).filter((entry) => {
        if (selectedCategory !== 'all' && entry.category !== selectedCategory) return false;
        if (!normalizedQuery) return true;
        for (const lang of ACTIVE_LANGUAGES) {
          const trans = entry.translations[lang.code];
          if (normalizeTerm(trans.name).includes(normalizedQuery)) return true;
          if (trans.aliases?.some((a) => normalizeTerm(a).includes(normalizedQuery))) return true;
        }
        return false;
      }).length;
      map[letter] = count;
    }
    return map;
  }, [index, selectedCategory, normalizedQuery]);

  return (
    <div className="animate-fade-up mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {quizPausedBanner && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D7B4] bg-[#FBF6EA] px-4 py-3 text-sm text-[#7D5714]">
          <span>Your active challenge timer is paused while you browse the Atlas.</span>
          <button
            type="button"
            onClick={onReturnToQuiz}
            className="rounded-xl bg-[#2B5B44] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#214735]"
          >
            Return to Challenge
          </button>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold tracking-wider text-[#828E86] uppercase">
            Curated Multilingual Compendium
          </span>
          <h1 className="font-serif-display mt-1 text-3xl font-semibold tracking-tight text-[#1D2A23]">
            {collection.name} Atlas · {langConfig.nativeName}
          </h1>
          <p className="mt-1 text-sm text-[#56635B]">
            Sorted alphabetically by {langConfig.name} name. Search across English, Spanish, French,
            German, Russian, or Greek at any time.
          </p>
        </div>
        <div className="font-mono-num rounded-full border border-[#E6DFD3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#4A574F]">
          Showing <strong className="text-[#1D2A23]">{totalMatching}</strong> of{' '}
          {index.totalAnimals}
        </div>
      </div>

      {/* Controls Card */}
      <div className="mb-7 rounded-3xl border border-[#E6DFD3] bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C9890]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${collection.itemPlural} in EN, ES, FR, DE, RU, or EL…`}
              className="w-full rounded-2xl border border-[#E2DACB] bg-[#FAF7F2]/65 py-2.5 pr-9 pl-10 text-sm text-[#1D2A23] placeholder-[#95A099] transition-all focus:border-[#2B5B44] focus:bg-white focus:ring-2 focus:ring-[#2B5B44]/12 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-[#828E86] hover:bg-[#EFEAE0] hover:text-[#1D2A23]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categoryOptions.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'border-[#2B5B44] bg-[#2B5B44] text-white'
                      : 'border-[#E6DFD3] bg-[#FAF7F2] text-[#4C5951] hover:border-[#CFC5B4] hover:bg-white'
                  }`}
                >
                  {cat !== 'all' && <CategoryIcon category={cat} className="h-3 w-3" />}
                  <span>{CATEGORY_LABELS[language][cat]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Alphabet Filter Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-[#EFEAE0] pt-4">
          <button
            type="button"
            onClick={() => setSelectedLetter('ALL')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              selectedLetter === 'ALL'
                ? 'bg-[#2B5B44] text-white'
                : 'bg-[#FAF7F2] text-[#56635B] hover:bg-[#EFEAE0]'
            }`}
          >
            All
          </button>
          {index.alphabet.map((letter) => {
            const count = letterAvailability[letter] ?? 0;
            const active = selectedLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                disabled={count === 0}
                onClick={() => setSelectedLetter(active ? 'ALL' : letter)}
                title={`${letter}: ${count} entries`}
                className={`font-serif-display h-7 min-w-7 rounded-lg px-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#2B5B44] text-white'
                    : count === 0
                      ? 'cursor-not-allowed text-[#C6CCC8]'
                      : 'text-[#3C4A42] hover:bg-[#EBF3EE] hover:text-[#2B5B44]'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sections */}
      {visibleGroups.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#DFD7C8] bg-white/60 py-14 text-center">
          <p className="font-serif-display text-lg text-[#3D4B43]">No matching entries found</p>
          <p className="mt-1 text-xs text-[#7D8A82]">
            Try clearing your search or switching category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('all');
              setSelectedLetter('ALL');
            }}
            className="mt-4 rounded-xl border border-[#DDD5C7] bg-white px-4 py-2 text-xs font-semibold text-[#2B5B44] hover:border-[#2B5B44]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-8">
            {visibleGroups.map((group) => (
              <section key={group.letter} id={`letter-${group.letter}`}>
                <div className="mb-3 flex items-baseline gap-3 border-b border-[#E6DFD3] pb-2">
                  <h2 className="font-serif-display text-2xl font-semibold text-[#2B5B44]">
                    {group.letter}
                  </h2>
                  <span className="font-mono-num text-xs text-[#828E86]">
                    {group.totalInLetter} {group.totalInLetter === 1 ? 'entry' : 'entries'}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {group.entries.map((entry) => {
                    const primary = entry.translations[language];
                    const catStyle = CATEGORY_STYLE[entry.category];
                    return (
                      <article
                        key={entry.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#E6DFD3] bg-white p-4 transition-all hover:border-[#CBBFA9] hover:shadow-xs"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif-display text-lg leading-snug font-semibold text-[#1D2A23]">
                              {primary.name}
                            </h3>
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${catStyle.badgeBg} ${catStyle.badgeText}`}
                            >
                              <CategoryIcon category={entry.category} className="h-3 w-3" />
                              <span>{CATEGORY_LABELS[language][entry.category]}</span>
                            </span>
                          </div>

                          {primary.aliases && primary.aliases.length > 0 && (
                            <p className="mt-1 text-[11px] text-[#7E8B83]">
                              Also: {primary.aliases.join(', ')}
                            </p>
                          )}
                        </div>

                        {/* Translations Strip */}
                        <div className="mt-3.5 space-y-1 border-t border-[#F0EBE1] pt-2.5 text-xs text-[#4C5951]">
                          {ACTIVE_LANGUAGES.filter((l) => l.code !== language).map((other) => (
                            <div key={other.code} className="flex items-baseline gap-2">
                              <span className="font-mono-num w-5 shrink-0 text-[10px] font-semibold text-[#8A968E]">
                                {other.shortLabel}
                              </span>
                              <span className="truncate">
                                {entry.translations[other.code].name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {shouldSlice && (
            <div ref={sentinelRef} className="mt-8 flex flex-col items-center gap-2 py-4">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + BATCH_INCREMENT)}
                className="rounded-2xl border border-[#DDD5C7] bg-white px-5 py-2.5 text-xs font-semibold text-[#2B5B44] shadow-2xs transition-colors hover:border-[#2B5B44] hover:bg-[#EBF3EE]/40"
              >
                Load more entries ({totalMatching - visibleLimit} remaining)
              </button>
            </div>
          )}
        </>
      )}

      {/* Open Dataset Card */}
      <div className="mt-10 rounded-3xl border border-[#E6DFD3] bg-[#F3EEE5]/70 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-2xl items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-[#2B5B44] shadow-2xs">
              <Globe2 className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div>
              <h3 className="font-serif-display text-base font-semibold text-[#1D2A23]">
                Open Multilingual Dataset
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#56635B]">
                All {index.totalAnimals} base {collection.itemPlural} are stored in a single
                accessible JSON file covering Latin, Cyrillic, and Greek alphabets across{' '}
                <strong className="text-[#1D2A23]">
                  English, Español, Français, Deutsch, Русский, and Ελληνικά
                </strong>
                .
              </p>
            </div>
          </div>

          <a
            href={datasetUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#DDD5C7] bg-white px-3.5 py-2 text-xs font-semibold text-[#2B5B44] transition-colors hover:border-[#2B5B44]"
          >
            <span>View {datasetFileName}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
