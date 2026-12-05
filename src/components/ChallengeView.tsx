import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock,
  Flag,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { ACTIVE_LANGUAGES, CATEGORY_LABELS, LANGUAGE_MAP } from '../data/languages';
import type {
  ActiveLanguageCode,
  BestScoreRecord,
  CollectionConfig,
  DiscoveredAnimal,
  QuizMode,
  TimerOption,
} from '../types/animal';
import {
  createHint,
  formatDuration,
  matchAnimalInput,
  type AnimalHint,
  type LanguageIndex,
} from '../utils/animalMatcher';
import { loadBestScores, saveRunScore } from '../utils/storage';
import { AlphabetBoard } from './AlphabetBoard';
import { CATEGORY_STYLE, CategoryIcon } from './CategoryIcon';

interface ChallengeViewProps {
  collection: CollectionConfig;
  index: LanguageIndex;
  language: ActiveLanguageCode;
  onOpenAtlas: () => void;
  onRunningChange: (running: boolean) => void;
  externalPause: boolean;
}

type Phase = 'setup' | 'playing' | 'summary';

const TIMER_OPTIONS: { value: TimerOption; label: string }[] = [
  { value: 60, label: '1 min' },
  { value: 180, label: '3 min' },
  { value: 300, label: '5 min' },
  { value: 600, label: '10 min' },
  { value: 0, label: 'Untimed' },
];

interface FeedbackState {
  tone: 'success' | 'warning' | 'error';
  message: string;
  key: number;
}

export function ChallengeView({
  collection,
  index,
  language,
  onOpenAtlas,
  onRunningChange,
  externalPause,
}: ChallengeViewProps) {
  const totalsByLetter = useMemo(() => {
    const map: Record<string, number> = {};
    for (const letter of index.alphabet) {
      map[letter] = index.byLetter[letter]?.length ?? 0;
    }
    return map;
  }, [index]);

  const playableAlphabet = useMemo(
    () => index.alphabet.filter((l) => (totalsByLetter[l] ?? 0) > 0),
    [index.alphabet, totalsByLetter]
  );

  const firstPlayableLetter = playableAlphabet[0] ?? index.alphabet[0] ?? 'A';

  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<QuizMode>('sprint');
  const [timerOption, setTimerOption] = useState<TimerOption>(180);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [blitzLetter, setBlitzLetter] = useState<string>(firstPlayableLetter);

  // Active quiz state
  const [activeLetter, setActiveLetter] = useState<string>(firstPlayableLetter);
  const [openFilterLetter, setOpenFilterLetter] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [discovered, setDiscovered] = useState<DiscoveredAnimal[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [activeHint, setActiveHint] = useState<AnimalHint | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);

  // Summary state
  const [reviewLetter, setReviewLetter] = useState<string>(firstPlayableLetter);
  const [bestRecord, setBestRecord] = useState<BestScoreRecord | null>(
    () => loadBestScores(collection.id)[language] ?? null
  );
  const [newBestFlags, setNewBestFlags] = useState({ animals: false, letters: false });

  const inputRef = useRef<HTMLInputElement>(null);
  const langConfig = LANGUAGE_MAP[language];

  // Reset cleanly when language or collection changes
  useEffect(() => {
    setPhase('setup');
    setDiscovered([]);
    setElapsedSeconds(0);
    setIsPaused(false);
    setFeedback(null);
    setActiveHint(null);
    setHintsUsed(0);
    setInputValue('');
    setActiveLetter(firstPlayableLetter);
    setBlitzLetter(firstPlayableLetter);
    setReviewLetter(firstPlayableLetter);
    setOpenFilterLetter(null);
    setBestRecord(loadBestScores(collection.id)[language] ?? null);
  }, [collection.id, language, firstPlayableLetter]);

  // Notify parent whether a round is in progress
  useEffect(() => {
    onRunningChange(phase === 'playing');
  }, [phase, onRunningChange]);

  // Pause automatically if user switches to Atlas mid-quiz
  useEffect(() => {
    if (externalPause && phase === 'playing') {
      setIsPaused(true);
    }
  }, [externalPause, phase]);

  // Computed maps
  const foundIdSet = useMemo(() => new Set(discovered.map((d) => d.animalId)), [discovered]);

  const countsByLetter = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of discovered) {
      map[item.letter] = (map[item.letter] ?? 0) + 1;
    }
    return map;
  }, [discovered]);

  const lettersCompleted = useMemo(
    () => playableAlphabet.filter((l) => (countsByLetter[l] ?? 0) > 0).length,
    [playableAlphabet, countsByLetter]
  );

  // Finish round helper
  const finishRound = (finalDiscovered = discovered, finalElapsed = elapsedSeconds) => {
    const uniqueLetters = new Set(finalDiscovered.map((d) => d.letter)).size;
    const { updated, isNewBestAnimals, isNewBestLetters } = saveRunScore(
      collection.id,
      language,
      finalDiscovered.length,
      uniqueLetters,
      playableAlphabet.length,
      finalElapsed
    );
    setBestRecord(updated);
    setNewBestFlags({
      animals: isNewBestAnimals && finalDiscovered.length > 0,
      letters: isNewBestLetters && uniqueLetters > 0,
    });
    setReviewLetter(mode === 'blitz' ? blitzLetter : firstPlayableLetter);
    setPhase('summary');
    setIsPaused(false);
  };

  // Timer tick
  useEffect(() => {
    if (phase !== 'playing' || isPaused) return;

    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (timerOption > 0 && next >= timerOption) {
          window.clearInterval(interval);
          window.setTimeout(() => {
            finishRound(discovered, timerOption);
          }, 0);
          return timerOption;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, isPaused, timerOption, discovered, mode, blitzLetter, language, collection.id]);

  // Keep input focused while playing
  useEffect(() => {
    if (phase === 'playing' && !isPaused) {
      inputRef.current?.focus();
    }
  }, [phase, isPaused, activeLetter]);

  const startChallenge = () => {
    const initialLetter =
      mode === 'blitz' && (totalsByLetter[blitzLetter] ?? 0) > 0
        ? blitzLetter
        : firstPlayableLetter;
    setActiveLetter(initialLetter);
    setOpenFilterLetter(null);
    setDiscovered([]);
    setElapsedSeconds(0);
    setIsPaused(false);
    setFeedback(null);
    setActiveHint(null);
    setHintsUsed(0);
    setInputValue('');
    setPhase('playing');
  };

  const pickRandomBlitzLetter = () => {
    const rich = playableAlphabet.filter((l) => (totalsByLetter[l] ?? 0) >= 3);
    const pool = rich.length > 0 ? rich : playableAlphabet;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) setBlitzLetter(chosen);
  };

  const stepLetter = (delta: number) => {
    if (playableAlphabet.length === 0) return;
    const currentIdx = playableAlphabet.indexOf(activeLetter);
    const safeIdx = currentIdx === -1 ? 0 : currentIdx;
    const nextIdx = (safeIdx + delta + playableAlphabet.length) % playableAlphabet.length;
    setActiveLetter(playableAlphabet[nextIdx]);
    setActiveHint(null);
    setFeedback(null);
  };

  const requestHint = () => {
    const targetLetter =
      mode === 'open'
        ? openFilterLetter ??
          playableAlphabet.find((l) => (countsByLetter[l] ?? 0) === 0) ??
          firstPlayableLetter
        : activeLetter;

    const remaining = (index.byLetter[targetLetter] ?? []).filter((a) => !foundIdSet.has(a.id));
    if (remaining.length === 0) {
      setFeedback({
        tone: 'success',
        message: `You already found every ${collection.itemSingular} starting with ${targetLetter}!`,
        key: Date.now(),
      });
      return;
    }

    const pool =
      remaining.length > 1 && activeHint
        ? remaining.filter((a) => a.id !== activeHint.animalId)
        : remaining;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setActiveHint(createHint(pick, language));
    setHintsUsed((h) => h + 1);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPaused) return;

    const requiredLetter = mode === 'open' ? null : activeLetter;
    const result = matchAnimalInput(inputValue, index, requiredLetter, foundIdSet);

    if (result.status === 'empty') return;

    if (result.status === 'matched') {
      const entry: DiscoveredAnimal = {
        animalId: result.animal.id,
        letter: result.letter,
        matchedTerm: result.matchedTerm,
        canonicalName: result.canonicalName,
        usedAlias: result.usedAlias,
        timestamp: Date.now(),
      };
      const nextDiscovered = [entry, ...discovered];
      setDiscovered(nextDiscovered);
      setInputValue('');

      if (activeHint?.animalId === result.animal.id) {
        setActiveHint(null);
      }

      const viaNote =
        result.usedAlias &&
        result.matchedTerm.toLowerCase() !== result.canonicalName.toLowerCase()
          ? ` (matched "${result.matchedTerm}")`
          : '';

      setFeedback({
        tone: 'success',
        message: `${result.canonicalName}${viaNote}`,
        key: Date.now(),
      });

      if (mode === 'sprint' && autoAdvance) {
        const currentIdx = playableAlphabet.indexOf(activeLetter);
        const nextEmpty = playableAlphabet.find(
          (l, idx) => idx > currentIdx && (countsByLetter[l] ?? 0) === 0
        );
        if (nextEmpty) {
          setActiveLetter(nextEmpty);
          setActiveHint(null);
        } else {
          const anyEmpty = playableAlphabet.find(
            (l) => l !== activeLetter && (countsByLetter[l] ?? 0) === 0
          );
          if (anyEmpty) {
            setActiveLetter(anyEmpty);
            setActiveHint(null);
          } else {
            window.setTimeout(() => finishRound(nextDiscovered, elapsedSeconds), 280);
          }
        }
      }
      return;
    }

    setShakeTrigger((n) => n + 1);

    if (result.status === 'already-found') {
      setFeedback({
        tone: 'warning',
        message: `You already named ${result.canonicalName}.`,
        key: Date.now(),
      });
      setInputValue('');
      return;
    }

    if (result.status === 'wrong-letter') {
      setFeedback({
        tone: 'warning',
        message: `${result.canonicalName} starts with ${result.actualLetter}, not ${activeLetter}.`,
        key: Date.now(),
      });
      return;
    }

    setFeedback({
      tone: 'error',
      message: collection.noMatchHint,
      key: Date.now(),
    });
  };

  const remainingSeconds = timerOption > 0 ? Math.max(0, timerOption - elapsedSeconds) : elapsedSeconds;
  const isTimerWarning = timerOption > 0 && remainingSeconds <= 30 && remainingSeconds > 10;
  const isTimerUrgent = timerOption > 0 && remainingSeconds <= 10;

  // ===================== PHASE 1: SETUP =====================
  if (phase === 'setup') {
    return (
      <div className="animate-fade-up mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Hero */}
        <div className="mb-7 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E6DFD3] bg-white px-3.5 py-1 text-xs font-medium text-[#56635B] shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#C46A3B]" />
            <span>
              {index.totalAnimals} curated {collection.itemPlural} in {langConfig.nativeName} ·{' '}
              {playableAlphabet.length} active letters
            </span>
          </div>
          <h1 className="font-serif-display text-3xl font-semibold tracking-tight text-[#1D2A23] sm:text-4xl">
            {collection.heroTitle(
              index.alphabet[0] ?? 'A',
              index.alphabet[index.alphabet.length - 1] ?? 'Z'
            )}
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[#56635B] sm:text-base">
            {collection.heroSubtitlePrefix}{' '}
            <span className="font-medium text-[#1D2A23]">{collection.heroExamples[0]}</span> or{' '}
            <span className="font-medium text-[#1D2A23]">{collection.heroExamples[1]}</span>
            {collection.heroSubtitleSuffix}
          </p>
        </div>

        {/* Main Setup Card */}
        <div className="rounded-3xl border border-[#E6DFD3] bg-white p-5 shadow-sm shadow-[#1D2A23]/4 sm:p-7">
          <div>
            <label className="mb-3 block text-xs font-semibold tracking-wider text-[#828E86] uppercase">
              Choose Challenge Mode
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              {(
                [
                  {
                    id: 'sprint' as QuizMode,
                    title: 'Alphabet Run',
                    desc: `Move letter by letter through the alphabet, naming as many ${collection.itemPlural} as you know on each letter.`,
                    icon: Target,
                  },
                  {
                    id: 'blitz' as QuizMode,
                    title: 'Single Letter Blitz',
                    desc: `Focus on one letter and uncover as many ${collection.itemPlural} starting with it as you can.`,
                    icon: Zap,
                  },
                  {
                    id: 'open' as QuizMode,
                    title: 'Open Alphabet',
                    desc: `Type any ${collection.itemSingular} in any order and watch your alphabet board light up automatically.`,
                    icon: Sparkles,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const selected = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={`group flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? 'border-[#2B5B44] bg-[#EBF3EE]/60 ring-1 ring-[#2B5B44]/20'
                        : 'border-[#E6DFD3] bg-[#FAF7F2]/55 hover:border-[#CFC5B4] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div
                      className={`mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                        selected
                          ? 'bg-[#2B5B44] text-white'
                          : 'bg-white text-[#56635B] shadow-2xs group-hover:text-[#1D2A23]'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" strokeWidth={1.9} />
                    </div>
                    <div className="font-serif-display text-base font-semibold text-[#1D2A23]">
                      {item.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#56635B]">{item.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode-Specific Option */}
          {mode === 'sprint' && (
            <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-[#ECE6DA] bg-[#FAF7F2]/75 px-4 py-3">
              <div>
                <div className="text-sm font-medium text-[#1D2A23]">
                  Auto-advance after 1 match per letter
                </div>
                <div className="text-xs text-[#6A776F]">
                  Leave off to name as many {collection.itemPlural} as possible on each letter before
                  stepping ahead.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoAdvance}
                onClick={() => setAutoAdvance((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  autoAdvance ? 'bg-[#2B5B44]' : 'bg-[#D5CEC0]'
                }`}
              >
                <span
                  className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                    autoAdvance ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          )}

          {mode === 'blitz' && (
            <div className="mt-5 rounded-2xl border border-[#ECE6DA] bg-[#FAF7F2]/75 p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold tracking-wider text-[#828E86] uppercase">
                    Select Target Letter
                  </span>
                  <span className="ml-2 text-xs text-[#56635B]">
                    ({totalsByLetter[blitzLetter] ?? 0} entries for{' '}
                    <strong className="text-[#1D2A23]">{blitzLetter}</strong>)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={pickRandomBlitzLetter}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD5C7] bg-white px-3 py-1 text-xs font-medium text-[#37463D] transition-colors hover:border-[#2B5B44] hover:text-[#2B5B44]"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Random
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-14">
                {index.alphabet.map((letter) => {
                  const total = totalsByLetter[letter] ?? 0;
                  const disabled = total === 0;
                  const selected = blitzLetter === letter && !disabled;
                  return (
                    <button
                      key={letter}
                      type="button"
                      disabled={disabled}
                      onClick={() => !disabled && setBlitzLetter(letter)}
                      className={`flex h-10 flex-col items-center justify-center rounded-xl border text-xs transition-all ${
                        disabled
                          ? 'cursor-not-allowed border-[#EFEAE0] bg-[#FAF7F2]/60 text-[#C4CBC6]'
                          : selected
                            ? 'border-[#2B5B44] bg-[#2B5B44] font-semibold text-white shadow-xs'
                            : 'border-[#E6DFD3] bg-white text-[#3E4C44] hover:border-[#BDB3A0]'
                      }`}
                    >
                      <span className="font-serif-display text-sm leading-none">{letter}</span>
                      <span
                        className={`font-mono-num mt-0.5 text-[9px] leading-none ${
                          disabled
                            ? 'text-[#D0D5D1]'
                            : selected
                              ? 'text-white/80'
                              : 'text-[#96A19A]'
                        }`}
                      >
                        {disabled ? '—' : total}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Timer Selector */}
          <div className="mt-6 flex flex-col gap-5 border-t border-[#EFEAE0] pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <label className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#828E86] uppercase">
                <Clock className="h-3.5 w-3.5" />
                <span>Timer</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {TIMER_OPTIONS.map((opt) => {
                  const selected = timerOption === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTimerOption(opt.value)}
                      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all ${
                        selected
                          ? 'border-[#2B5B44] bg-[#2B5B44] text-white shadow-2xs'
                          : 'border-[#E6DFD3] bg-[#FAF7F2] text-[#4B5850] hover:border-[#CFC5B4] hover:bg-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={startChallenge}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2B5B44] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#214735] active:scale-[0.99]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Start Challenge</span>
            </button>
          </div>
        </div>

        {/* Personal Best Strip */}
        {bestRecord && bestRecord.mostAnimals > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DFD3] bg-white/80 px-5 py-3.5 text-sm">
            <div className="flex items-center gap-2 font-medium text-[#1D2A23]">
              <Award className="h-4.5 w-4.5 text-[#B57F24]" />
              <span>
                Personal Best ({collection.shortName} · {langConfig.nativeName})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs text-[#56635B]">
              <span>
                Most named:{' '}
                <strong className="font-mono-num text-sm text-[#1D2A23]">
                  {bestRecord.mostAnimals}
                </strong>
              </span>
              <span>
                Letters covered:{' '}
                <strong className="font-mono-num text-sm text-[#1D2A23]">
                  {bestRecord.mostLetters}/{playableAlphabet.length}
                </strong>
              </span>
              {bestRecord.fastestFullAlphabetSeconds !== null && (
                <span>
                  Full alphabet record:{' '}
                  <strong className="font-mono-num text-sm text-[#2B5B44]">
                    {formatDuration(bestRecord.fastestFullAlphabetSeconds)}
                  </strong>
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===================== PHASE 2: PLAYING =====================
  if (phase === 'playing') {
    const visibleDiscovered =
      mode === 'open'
        ? openFilterLetter
          ? discovered.filter((d) => d.letter === openFilterLetter)
          : discovered
        : discovered.filter((d) => d.letter === activeLetter);

    const activeLetterTotal = totalsByLetter[activeLetter] ?? 0;
    const activeLetterFound = countsByLetter[activeLetter] ?? 0;

    return (
      <div className="animate-fade-up mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-7">
        {/* Top Live Status Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DFD3] bg-white px-4 py-3 shadow-2xs sm:px-5">
          <div className="flex items-center gap-3">
            <div
              className={`font-mono-num flex items-center gap-2 rounded-xl border px-3 py-1.5 text-base font-semibold transition-colors ${
                isTimerUrgent
                  ? 'border-[#C46A3B]/40 bg-[#FBF1EB] text-[#B84E1D]'
                  : isTimerWarning
                    ? 'border-[#D9A74A]/40 bg-[#FBF5E8] text-[#9A6914]'
                    : 'border-[#E6DFD3] bg-[#FAF7F2] text-[#1D2A23]'
              }`}
            >
              <Clock className="h-4 w-4 opacity-75" />
              <span>{formatDuration(remainingSeconds)}</span>
              {timerOption === 0 && (
                <span className="font-sans text-[10px] font-medium tracking-wide text-[#828E86] uppercase">
                  elapsed
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD3] bg-white px-3 py-1.5 text-xs font-medium text-[#4A574F] transition-colors hover:border-[#CFC5B4] hover:bg-[#FAF7F2]"
            >
              {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{isPaused ? 'Resume' : 'Pause'}</span>
            </button>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono-num text-lg font-semibold text-[#2B5B44]">
                {discovered.length}
              </span>
              <span className="text-xs text-[#6C7A71]">
                {mode === 'blitz' ? `/ ${activeLetterTotal} found` : 'found'}
              </span>
            </div>

            {mode !== 'blitz' && (
              <div className="hidden items-baseline gap-1.5 border-l border-[#EAE3D7] pl-4 sm:flex">
                <span className="font-mono-num text-lg font-semibold text-[#1D2A23]">
                  {lettersCompleted}
                </span>
                <span className="text-xs text-[#6C7A71]">/ {playableAlphabet.length} letters</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => finishRound()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-semibold text-[#3C4A42] transition-colors hover:border-[#C46A3B]/50 hover:bg-[#FBF1EB] hover:text-[#A84F24]"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>Finish</span>
            </button>
          </div>
        </div>

        {/* Alphabet Progress Strip */}
        {mode !== 'blitz' && (
          <div className="mb-5">
            <AlphabetBoard
              alphabet={index.alphabet}
              activeLetter={mode === 'sprint' ? activeLetter : openFilterLetter}
              countsByLetter={countsByLetter}
              totalsByLetter={totalsByLetter}
              onSelectLetter={(letter) => {
                if (mode === 'sprint') {
                  setActiveLetter(letter);
                  setActiveHint(null);
                  setFeedback(null);
                } else {
                  setOpenFilterLetter((prev) => (prev === letter ? null : letter));
                }
              }}
              compact
            />
          </div>
        )}

        {/* Main Active Challenge Card */}
        <div className="relative overflow-hidden rounded-3xl border border-[#E6DFD3] bg-white p-5 shadow-sm shadow-[#1D2A23]/4 sm:p-8">
          {isPaused ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3EEE5] text-[#2B5B44]">
                <Pause className="h-5 w-5" />
              </div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#1D2A23]">
                Challenge Paused
              </h2>
              <p className="mt-1.5 text-sm text-[#6C7A71]">
                Take a breather — your timer and progress are safely held.
              </p>
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#2B5B44] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#214735]"
              >
                <Play className="h-4 w-4 fill-current" />
                Resume Challenge
              </button>
            </div>
          ) : (
            <>
              {/* Stage Header */}
              {mode !== 'open' ? (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-18 w-18 items-center justify-center rounded-2xl border border-[#2B5B44]/15 bg-[#EBF3EE] text-[#2B5B44]">
                      <span className="font-serif-display text-4xl font-semibold">
                        {activeLetter}
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-semibold tracking-wider text-[#828E86] uppercase">
                        {mode === 'blitz' ? 'Single Letter Blitz' : 'Current Letter'} ·{' '}
                        {collection.shortName} · {langConfig.nativeName}
                      </div>
                      <h2 className="font-serif-display mt-0.5 text-2xl font-semibold text-[#1D2A23]">
                        {collection.name} starting with “{activeLetter}”
                      </h2>
                      <div className="mt-1 flex items-center gap-2 text-xs text-[#56635B]">
                        <span className="font-mono-num font-semibold text-[#2B5B44]">
                          {activeLetterFound} / {activeLetterTotal}
                        </span>
                        <span>in our curated collection</span>
                      </div>
                    </div>
                  </div>

                  {/* Letter Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={requestHint}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#56635B] transition-colors hover:border-[#D9A74A] hover:bg-[#FBF5E8] hover:text-[#8F6112]"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>Hint</span>
                    </button>

                    {mode === 'sprint' && (
                      <div className="flex items-center rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] p-0.5">
                        <button
                          type="button"
                          onClick={() => stepLetter(-1)}
                          aria-label="Previous letter"
                          className="rounded-lg p-1.5 text-[#56635B] transition-colors hover:bg-white hover:text-[#1D2A23]"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepLetter(1)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#1D2A23] transition-colors hover:bg-white"
                        >
                          <span>Next</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold tracking-wider text-[#828E86] uppercase">
                      Open Alphabet · {collection.shortName} · {langConfig.nativeName}
                    </div>
                    <h2 className="font-serif-display mt-0.5 text-2xl font-semibold text-[#1D2A23]">
                      Name any {collection.itemSingular} in any order
                    </h2>
                    <p className="mt-1 text-xs text-[#6C7A71]">
                      Every valid match automatically files itself under its starting letter above.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={requestHint}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#56635B] transition-colors hover:border-[#D9A74A] hover:bg-[#FBF5E8] hover:text-[#8F6112]"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>Hint</span>
                  </button>
                </div>
              )}

              {/* Optional Hint Banner */}
              {activeHint && (
                <div className="animate-pop-in mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[#E8D7B4] bg-[#FBF6EA] px-4 py-2.5 text-sm text-[#7D5714]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Lightbulb className="h-4 w-4 shrink-0 text-[#B57F24]" />
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-[#5C4415]">
                      <CategoryIcon category={activeHint.category} className="h-3 w-3" />
                      {CATEGORY_LABELS[language][activeHint.category]}
                    </span>
                    <span className="font-mono-num text-sm font-semibold tracking-wider text-[#5C4415]">
                      {activeHint.masked}
                    </span>
                    <span className="text-xs opacity-80">({activeHint.letterCount} letters)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveHint(null)}
                    className="text-xs font-medium underline decoration-[#B57F24]/50 underline-offset-2 hover:text-[#4F3507]"
                  >
                    Hide
                  </button>
                </div>
              )}

              {/* Answer Input Form */}
              <form
                onSubmit={handleSubmit}
                key={shakeTrigger}
                className={shakeTrigger > 0 && feedback?.tone !== 'success' ? 'animate-shake' : ''}
              >
                <div className="flex gap-2.5">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (
                        mode === 'sprint' &&
                        e.key === 'Tab' &&
                        !e.shiftKey &&
                        inputValue.trim() === ''
                      ) {
                        e.preventDefault();
                        stepLetter(1);
                      }
                    }}
                    placeholder={collection.placeholders[language](
                      mode === 'open' ? null : activeLetter
                    )}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className="w-full rounded-2xl border border-[#DDD5C7] bg-[#FAF7F2]/60 px-4 py-3.5 text-base text-[#1D2A23] placeholder-[#95A099] transition-all focus:border-[#2B5B44] focus:bg-white focus:ring-3 focus:ring-[#2B5B44]/12 focus:outline-none sm:text-lg"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-2xl bg-[#2B5B44] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#214735] active:scale-[0.99] sm:px-6"
                  >
                    Submit
                  </button>
                </div>

                {/* Inline Feedback */}
                <div className="mt-2.5 flex min-h-[24px] items-center justify-between text-xs">
                  {feedback ? (
                    <span
                      key={feedback.key}
                      className={`animate-pop-in inline-flex items-center gap-1.5 font-medium ${
                        feedback.tone === 'success'
                          ? 'text-[#2B5B44]'
                          : feedback.tone === 'warning'
                            ? 'text-[#A66B14]'
                            : 'text-[#B84E1D]'
                      }`}
                    >
                      {feedback.tone === 'success' && <Check className="h-3.5 w-3.5" />}
                      {feedback.message}
                    </span>
                  ) : (
                    <span className="text-[#8E9A92]">
                      {mode === 'sprint'
                        ? 'Press Enter to submit · Press Tab on empty input for next letter'
                        : 'Accents & capitalization are flexible · Press Enter to submit'}
                    </span>
                  )}
                </div>
              </form>

              {/* Discovered Tray */}
              <div className="mt-6 border-t border-[#EFEAE0] pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-xs font-semibold tracking-wider text-[#828E86] uppercase">
                    {mode === 'open'
                      ? openFilterLetter
                        ? `Discovered under "${openFilterLetter}" (${visibleDiscovered.length})`
                        : `Discovered (${visibleDiscovered.length})`
                      : `Discovered for "${activeLetter}" (${visibleDiscovered.length})`}
                  </div>
                  {mode === 'open' && openFilterLetter && (
                    <button
                      type="button"
                      onClick={() => setOpenFilterLetter(null)}
                      className="text-xs font-medium text-[#2B5B44] hover:underline"
                    >
                      Show all letters
                    </button>
                  )}
                </div>

                {visibleDiscovered.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#E2DACB] bg-[#FAF7F2]/50 py-8 text-center text-sm text-[#8B978F]">
                    {mode === 'open'
                      ? `Start typing any ${collection.itemSingular} to fill your field journal.`
                      : `No “${activeLetter}” entries named yet — type one above to begin.`}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {visibleDiscovered.map((item) => {
                      const entry = index.byId.get(item.animalId);
                      const category = entry?.category ?? collection.categories[0];
                      const otherTranslations = entry
                        ? ACTIVE_LANGUAGES.filter((l) => l.code !== language)
                            .map((l) => `${l.shortLabel}: ${entry.translations[l.code].name}`)
                            .join(' · ')
                        : '';
                      return (
                        <span
                          key={`${item.animalId}-${item.letter}`}
                          title={otherTranslations}
                          className="animate-pop-in inline-flex items-center gap-2 rounded-full border border-[#CBE0D3] bg-[#EBF3EE] px-3.5 py-1.5 text-sm font-medium text-[#1C3C2B]"
                        >
                          <CategoryIcon category={category} className="h-3.5 w-3.5 opacity-75" />
                          <span>{item.canonicalName}</span>
                          {mode === 'open' && (
                            <span className="font-mono-num rounded-full bg-white/75 px-1.5 py-0.5 text-[10px] font-semibold text-[#2B5B44]">
                              {item.letter}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ===================== PHASE 3: SUMMARY =====================
  const reviewItems = index.byLetter[reviewLetter] ?? [];
  const reviewFound = reviewItems.filter((a) => foundIdSet.has(a.id));
  const reviewMissed = reviewItems.filter((a) => !foundIdSet.has(a.id));

  return (
    <div className="animate-fade-up mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-9">
      {/* Scorecard */}
      <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 shadow-sm shadow-[#1D2A23]/4 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#EBF3EE] px-3 py-1 text-xs font-semibold text-[#2B5B44]">
                Challenge Complete · {collection.shortName} · {langConfig.nativeName}
              </span>
              {(newBestFlags.animals || newBestFlags.letters) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF5E8] px-3 py-1 text-xs font-semibold text-[#9E6A11]">
                  <Award className="h-3.5 w-3.5" />
                  New Personal Best
                </span>
              )}
            </div>
            <h1 className="font-serif-display text-3xl font-semibold text-[#1D2A23]">
              {discovered.length === 0
                ? 'Ready for another try?'
                : discovered.length >= 40
                  ? 'Remarkable naturalist recall!'
                  : discovered.length >= 20
                    ? 'Strong alphabetical run!'
                    : 'Nice field journal session!'}
            </h1>
            <p className="mt-1 text-sm text-[#56635B]">
              Inspect any letter below to see what you found alongside new entries to learn.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={startChallenge}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#2B5B44] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#214735]"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#E6DFD3] bg-[#FAF7F2] px-4 py-2.5 text-sm font-medium text-[#37463D] transition-colors hover:bg-white"
            >
              Change Mode
            </button>
          </div>
        </div>

        {/* Stat Tiles */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF7F2]/70 p-4">
            <div className="text-xs font-medium text-[#7B887F]">Total Named</div>
            <div className="font-mono-num mt-1 text-2xl font-semibold text-[#2B5B44]">
              {discovered.length}
            </div>
          </div>
          <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF7F2]/70 p-4">
            <div className="text-xs font-medium text-[#7B887F]">
              {mode === 'blitz' ? `Letter "${blitzLetter}" Coverage` : 'Letters Covered'}
            </div>
            <div className="font-mono-num mt-1 text-2xl font-semibold text-[#1D2A23]">
              {mode === 'blitz'
                ? `${countsByLetter[blitzLetter] ?? 0}/${totalsByLetter[blitzLetter] ?? 0}`
                : `${lettersCompleted}/${playableAlphabet.length}`}
            </div>
          </div>
          <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF7F2]/70 p-4">
            <div className="text-xs font-medium text-[#7B887F]">Time Spent</div>
            <div className="font-mono-num mt-1 text-2xl font-semibold text-[#1D2A23]">
              {formatDuration(elapsedSeconds)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF7F2]/70 p-4">
            <div className="text-xs font-medium text-[#7B887F]">Hints Used</div>
            <div className="font-mono-num mt-1 text-2xl font-semibold text-[#1D2A23]">
              {hintsUsed}
            </div>
          </div>
        </div>
      </div>

      {/* Letter-by-Letter Review */}
      <div className="mt-6 rounded-3xl border border-[#E6DFD3] bg-white p-6 shadow-sm shadow-[#1D2A23]/4 sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[#1D2A23]">
              Review &amp; Discover by Letter
            </h2>
            <p className="text-xs text-[#6C7A71]">
              Select any letter to see what you recalled and explore the rest of the collection.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAtlas}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B5B44] hover:underline"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Open Full Multilingual Atlas
          </button>
        </div>

        <AlphabetBoard
          alphabet={index.alphabet}
          activeLetter={reviewLetter}
          countsByLetter={countsByLetter}
          totalsByLetter={totalsByLetter}
          onSelectLetter={setReviewLetter}
          compact
        />

        <div className="mt-6 border-t border-[#EFEAE0] pt-5">
          <div className="mb-3 flex items-baseline justify-between">
            <h3 className="font-serif-display text-lg font-semibold text-[#1D2A23]">
              Letter {reviewLetter}
            </h3>
            <span className="font-mono-num text-xs text-[#6C7A71]">
              {reviewFound.length} named · {reviewMissed.length} to discover
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {[...reviewFound, ...reviewMissed].map((entry) => {
              const wasFound = foundIdSet.has(entry.id);
              const catStyle = CATEGORY_STYLE[entry.category];
              return (
                <div
                  key={entry.id}
                  className={`rounded-2xl border p-3.5 transition-colors ${
                    wasFound
                      ? 'border-[#B9D6C5] bg-[#EBF3EE]/60'
                      : 'border-[#ECE6DA] bg-[#FAF7F2]/55'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {wasFound && (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2B5B44] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                      <span className="font-serif-display text-base font-semibold text-[#1D2A23]">
                        {entry.translations[language].name}
                      </span>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${catStyle.badgeBg} ${catStyle.badgeText}`}
                    >
                      <CategoryIcon category={entry.category} className="h-2.5 w-2.5" />
                      {CATEGORY_LABELS[language][entry.category]}
                    </span>
                  </div>

                  {/* Multilingual comparison */}
                  <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-[#E6DFD3]/70 pt-2 text-[11px] text-[#5E6B63]">
                    {ACTIVE_LANGUAGES.filter((l) => l.code !== language).map((otherLang) => (
                      <span key={otherLang.code}>
                        <span className="font-mono-num mr-1 text-[10px] font-semibold text-[#8A968E]">
                          {otherLang.shortLabel}
                        </span>
                        {entry.translations[otherLang.code].name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
