import { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown, Compass, Globe, Lock } from 'lucide-react';
import { LANGUAGES, LANGUAGE_MAP } from '../data/languages';
import type { ActiveLanguageCode } from '../types/animal';

interface HeaderProps {
  activeTab: 'challenge' | 'atlas';
  onTabChange: (tab: 'challenge' | 'atlas') => void;
  language: ActiveLanguageCode;
  onLanguageChange: (lang: ActiveLanguageCode) => void;
  totalItems: number;
  collectionShortName: string;
  quizRunning: boolean;
}

export function Header({
  activeTab,
  onTabChange,
  language,
  onLanguageChange,
  totalItems,
  collectionShortName,
  quizRunning,
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const currentLang = LANGUAGE_MAP[language];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6DFD3] bg-[#FAF7F2]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('challenge')}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2B5B44] text-[#FAF7F2] shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
            <span className="font-serif-display text-lg font-semibold tracking-tight">F</span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif-display text-lg font-semibold tracking-tight text-[#1D2A23]">
                Fauna &amp; Flora A–Z
              </span>
              <span className="hidden text-xs font-medium text-[#828E86] sm:inline">
                {totalItems} {collectionShortName.toLowerCase()}
              </span>
            </div>
            <p className="hidden text-[11px] leading-none text-[#6C7A71] sm:block">
              Multilingual Naturalist Challenge
            </p>
          </div>
        </button>

        {/* Segmented Navigation */}
        <nav
          aria-label="Primary"
          className="flex items-center rounded-full border border-[#E6DFD3] bg-[#F3EEE5] p-1"
        >
          <button
            type="button"
            onClick={() => onTabChange('challenge')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
              activeTab === 'challenge'
                ? 'bg-white text-[#1D2A23] shadow-xs'
                : 'text-[#56635B] hover:text-[#1D2A23]'
            }`}
          >
            <Compass className="h-4 w-4" strokeWidth={1.9} />
            <span>Challenge</span>
            {quizRunning && activeTab !== 'challenge' && (
              <span className="ml-0.5 h-2 w-2 rounded-full bg-[#C46A3B]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onTabChange('atlas')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
              activeTab === 'atlas'
                ? 'bg-white text-[#1D2A23] shadow-xs'
                : 'text-[#56635B] hover:text-[#1D2A23]'
            }`}
          >
            <BookOpen className="h-4 w-4" strokeWidth={1.9} />
            <span>Atlas</span>
          </button>
        </nav>

        {/* Language Picker */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((open) => !open)}
            className="flex items-center gap-2 rounded-full border border-[#E6DFD3] bg-white px-3.5 py-2 text-sm font-medium text-[#1D2A23] shadow-2xs transition-colors hover:border-[#CFC5B4] hover:bg-[#FDFBF8]"
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
          >
            <Globe className="h-4 w-4 text-[#2B5B44]" strokeWidth={1.8} />
            <span className="font-mono-num text-xs font-semibold tracking-wide text-[#2B5B44]">
              {currentLang.shortLabel}
            </span>
            <span className="hidden sm:inline">{currentLang.nativeName}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#828E86] transition-transform duration-150 ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {dropdownOpen && (
            <div
              role="listbox"
              className="animate-pop-in absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white p-1.5 shadow-lg shadow-[#1D2A23]/8"
            >
              <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#828E86] uppercase">
                Active Languages
              </div>
              {LANGUAGES.filter((l) => l.available).map((lang) => {
                const isSelected = lang.code === language;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onLanguageChange(lang.code as ActiveLanguageCode);
                      setDropdownOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      isSelected
                        ? 'bg-[#EBF3EE] font-semibold text-[#1D2A23]'
                        : 'text-[#37463D] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-num w-6 text-xs font-semibold text-[#2B5B44]">
                        {lang.shortLabel}
                      </span>
                      <div>
                        <div>{lang.nativeName}</div>
                        <div className="text-[11px] font-normal text-[#7B887F]">
                          {lang.name} · {lang.alphabet.length} letters
                        </div>
                      </div>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-[#2B5B44]" />}
                  </button>
                );
              })}

              {LANGUAGES.some((l) => !l.available) && (
                <>
                  <div className="my-1.5 border-t border-[#EFEAE0]" />
                  <div className="px-3 py-1 text-[11px] font-semibold tracking-wider text-[#828E86] uppercase">
                    Planned Alphabets
                  </div>
                  {LANGUAGES.filter((l) => !l.available).map((lang) => (
                    <div
                      key={lang.code}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-[#95A099]"
                      title={lang.uiNote}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-num w-6 text-xs font-medium text-[#A4AEA8]">
                          {lang.shortLabel}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span>{lang.nativeName}</span>
                            <span className="rounded-full bg-[#F3EEE5] px-1.5 py-0.5 text-[10px] font-medium text-[#7C867F]">
                              Soon
                            </span>
                          </div>
                          <div className="text-[11px] text-[#A2ACA6]">
                            {lang.name} · {lang.alphabet.length} letters ready
                          </div>
                        </div>
                      </div>
                      <Lock className="h-3.5 w-3.5 text-[#C1C8C3]" />
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
