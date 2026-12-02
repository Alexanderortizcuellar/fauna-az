interface AlphabetBoardProps {
  alphabet: string[];
  activeLetter: string | null;
  countsByLetter: Record<string, number>;
  totalsByLetter: Record<string, number>;
  onSelectLetter: (letter: string) => void;
  interactive?: boolean;
  compact?: boolean;
}

export function AlphabetBoard({
  alphabet,
  activeLetter,
  countsByLetter,
  totalsByLetter,
  onSelectLetter,
  interactive = true,
  compact = false,
}: AlphabetBoardProps) {
  return (
    <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-9 md:grid-cols-14">
      {alphabet.map((letter) => {
        const found = countsByLetter[letter] ?? 0;
        const total = totalsByLetter[letter] ?? 0;
        const isActive = activeLetter === letter;
        const isComplete = total > 0 && found >= total;
        const hasAny = found > 0;

        return (
          <button
            key={letter}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onSelectLetter(letter)}
            title={`${letter}: ${found} of ${total} found`}
            className={`group relative flex flex-col items-center justify-center rounded-xl border transition-all duration-150 ${
              compact ? 'h-11' : 'h-13'
            } ${
              isActive
                ? 'border-[#2B5B44] bg-[#2B5B44] text-white shadow-sm ring-2 ring-[#2B5B44]/20'
                : isComplete
                  ? 'border-[#2B5B44]/40 bg-[#D9ECE1] text-[#1C4230]'
                  : hasAny
                    ? 'border-[#B9D6C5] bg-[#EBF3EE] text-[#1D3B2B] hover:border-[#2B5B44]/60'
                    : 'border-[#E6DFD3] bg-white text-[#4A574F] hover:border-[#C9BFA9] hover:bg-[#FDFBF7]'
            } ${interactive ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <span className="font-serif-display text-base leading-none font-semibold">
              {letter}
            </span>
            <span
              className={`font-mono-num mt-1 text-[10px] leading-none ${
                isActive
                  ? 'text-white/85'
                  : hasAny
                    ? 'font-semibold text-[#2B5B44]'
                    : 'text-[#9AA59E]'
              }`}
            >
              {found > 0 ? found : `/${total}`}
            </span>
          </button>
        );
      })}
    </div>
  );
}
