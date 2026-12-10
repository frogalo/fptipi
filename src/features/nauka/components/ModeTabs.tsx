import { useRef } from 'react';
import type { Mode } from '../progress';

interface ModeTabsProps {
  mode: Mode;
  onChange: (mode: Mode) => void;
  totalQuestions: number;
}

export const NAUKA_PANEL_ID = 'nauka-panel';

export default function ModeTabs({ mode, onChange, totalQuestions }: ModeTabsProps) {
  const tabs: { id: Mode; label: string }[] = [
    { id: 'flashcards', label: 'Fiszki' },
    { id: 'quiz', label: 'Test ABCD' },
    { id: 'browse', label: `Baza pytań (${totalQuestions})` },
  ];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  // Wzorzec ARIA tabs: strzałki przenoszą fokus i wybierają zakładkę, Home/End skaczą na skraj
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const current = tabs.findIndex((t) => t.id === mode);
    let next = -1;
    if (e.key === 'ArrowRight') next = (current + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Tryb nauki"
      onKeyDown={onKeyDown}
      className="flex bg-panel border border-line rounded-xl p-1.5 gap-1.5 overflow-x-auto"
    >
      {tabs.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          id={`nauka-tab-${t.id}`}
          role="tab"
          aria-selected={mode === t.id}
          aria-controls={NAUKA_PANEL_ID}
          tabIndex={mode === t.id ? 0 : -1}
          onClick={() => onChange(t.id)}
          className={`flex-1 min-w-0 min-h-11 py-2.5 px-2 sm:px-4 rounded-lg font-mono text-[14px] sm:text-[15px] leading-tight text-center font-bold transition-colors flex items-center justify-center ${
            mode === t.id ? 'bg-line text-amber font-bold' : 'text-muted hover:text-txt hover:bg-ink2/60'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
