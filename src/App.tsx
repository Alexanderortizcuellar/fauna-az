import { useMemo, useState } from 'react';
import { Apple, PawPrint, RefreshCw } from 'lucide-react';
import { AtlasView } from './components/AtlasView';
import { ChallengeView } from './components/ChallengeView';
import { Header } from './components/Header';
import { COLLECTIONS, COLLECTION_MAP } from './data/collections';
import { getCachedLanguageIndex, useCollectionData } from './hooks/useAnimals';
import type { ActiveLanguageCode, CollectionId } from './types/animal';

export function App() {
  const [collectionId, setCollectionId] = useState<CollectionId>('animals');
  const [activeTab, setActiveTab] = useState<'challenge' | 'atlas'>('challenge');
  const [language, setLanguage] = useState<ActiveLanguageCode>('en');
  const [quizRunning, setQuizRunning] = useState(false);

  const collection = COLLECTION_MAP[collectionId];
  const { items, loading, error, retry } = useCollectionData(collectionId);

  const languageIndex = useMemo(() => {
    if (!items) return null;
    return getCachedLanguageIndex(collectionId, items, language);
  }, [collectionId, items, language]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        language={language}
        onLanguageChange={setLanguage}
        totalItems={languageIndex?.totalAnimals ?? collection.defaultCount}
        collectionShortName={collection.shortName}
        quizRunning={quizRunning}
      />

      {/* Collection Switcher Bar */}
      <div className="border-b border-[#EFEAE0] bg-[#FAF7F2]/75">
        <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-2.5 sm:px-6">
          <div
            role="tablist"
            aria-label="Collection"
            className="inline-flex items-center gap-1 rounded-2xl border border-[#E6DFD3] bg-white p-1 shadow-2xs"
          >
            {COLLECTIONS.map((col) => {
              const selected = col.id === collectionId;
              const Icon = col.id === 'animals' ? PawPrint : Apple;
              return (
                <button
                  key={col.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCollectionId(col.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-1.5 text-sm font-medium transition-all ${
                    selected
                      ? 'bg-[#2B5B44] text-white shadow-2xs'
                      : 'text-[#56635B] hover:bg-[#FAF7F2] hover:text-[#1D2A23]'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.9} />
                  <span>{col.name}</span>
                  <span
                    className={`font-mono-num rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      selected ? 'bg-white/20 text-white' : 'bg-[#F3EEE5] text-[#6C7A71]'
                    }`}
                  >
                    {col.id === collectionId && languageIndex
                      ? languageIndex.totalAnimals
                      : col.defaultCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="flex-1">
        {loading && (
          <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-8 text-center shadow-2xs">
              <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#E6DFD3] border-t-[#2B5B44]" />
              <p className="font-serif-display text-lg font-medium text-[#1D2A23]">
                Loading {collection.name.toLowerCase()} collection…
              </p>
              <p className="mt-1 text-xs text-[#7D8A82]">
                Fetching curated multilingual entries from {collection.dataFile}
              </p>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-8 text-center shadow-2xs">
              <p className="font-serif-display text-xl font-semibold text-[#1D2A23]">
                Could not load {collection.name.toLowerCase()} dataset
              </p>
              <p className="mt-1.5 text-sm text-[#6C7A71]">{error}</p>
              <button
                type="button"
                onClick={retry}
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#2B5B44] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#214735]"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            </div>
          </div>
        )}

        {languageIndex && (
          <>
            <div className={activeTab === 'challenge' ? 'block' : 'hidden'}>
              <ChallengeView
                collection={collection}
                index={languageIndex}
                language={language}
                onOpenAtlas={() => setActiveTab('atlas')}
                onRunningChange={setQuizRunning}
                externalPause={activeTab !== 'challenge'}
              />
            </div>

            {activeTab === 'atlas' && (
              <AtlasView
                collection={collection}
                index={languageIndex}
                language={language}
                quizPausedBanner={quizRunning}
                onReturnToQuiz={() => setActiveTab('challenge')}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-[#EAE3D7] bg-[#FAF7F2]/80 py-5 text-center text-xs text-[#828E86]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <span>
            Fauna &amp; Flora A–Z · Curated base names across 6 languages &amp; 3 scripts
          </span>
          <span className="font-mono-num text-[11px] text-[#9AA59E]">
            605 animals · 270 fruits &amp; veg · EN / ES / FR / DE / RU / EL
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
