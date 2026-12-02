import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AtlasView } from './components/AtlasView';
import { ChallengeView } from './components/ChallengeView';
import { Header } from './components/Header';
import { getCachedLanguageIndex, useAnimals } from './hooks/useAnimals';
import type { ActiveLanguageCode } from './types/animal';

export function App() {
  const [activeTab, setActiveTab] = useState<'challenge' | 'atlas'>('challenge');
  const [language, setLanguage] = useState<ActiveLanguageCode>('en');
  const [quizRunning, setQuizRunning] = useState(false);

  const { animals, loading, error, retry } = useAnimals();

  const languageIndex = useMemo(() => {
    if (!animals) return null;
    return getCachedLanguageIndex(animals, language);
  }, [animals, language]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        language={language}
        onLanguageChange={setLanguage}
        totalAnimals={languageIndex?.totalAnimals ?? 605}
        quizRunning={quizRunning}
      />

      <main className="flex-1">
        {loading && (
          <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-8 text-center shadow-2xs">
              <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#E6DFD3] border-t-[#2B5B44]" />
              <p className="font-serif-display text-lg font-medium text-[#1D2A23]">
                Loading animal collection…
              </p>
              <p className="mt-1 text-xs text-[#7D8A82]">
                Fetching curated multilingual entries from data/animals.json
              </p>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-8 text-center shadow-2xs">
              <p className="font-serif-display text-xl font-semibold text-[#1D2A23]">
                Could not load animal dataset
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
                index={languageIndex}
                language={language}
                onOpenAtlas={() => setActiveTab('atlas')}
                onRunningChange={setQuizRunning}
                externalPause={activeTab !== 'challenge'}
              />
            </div>

            {activeTab === 'atlas' && (
              <AtlasView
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
            Fauna A–Z · Curated base animal names across English, Spanish, French &amp; German
          </span>
          <span className="font-mono-num text-[11px] text-[#9AA59E]">
            {languageIndex?.totalAnimals ?? 605} entries · EN / ES / FR / DE · RU &amp; EL ready
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
