import type { Mode } from '../progress';

interface ModeTabsProps {
  mode: Mode;
  onChange: (mode: Mode) => void;
  totalQuestions: number;
}

export default function ModeTabs({ mode, onChange, totalQuestions }: ModeTabsProps) {
  const tabs: { id: Mode; label: string }[] = [
    { id: 'flashcards', label: 'Tryb Fiszek' },
    { id: 'quiz', label: 'Test ABCD' },
    { id: 'browse', label: `Baza Pytań (${totalQuestions})` },
  ];

  return (
    <div role="tablist" className="flex bg-panel border border-line rounded-xl p-1.5 gap-1.5 overflow-x-auto">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={mode === t.id}
          onClick={() => onChange(t.id)}
          className={`flex-1 min-w-0 py-2.5 px-2 sm:px-4 rounded-lg font-mono text-[14px] sm:text-[15px] leading-tight text-center font-bold transition-colors flex items-center justify-center ${
            mode === t.id ? 'bg-line text-amber font-bold' : 'text-muted hover:text-txt hover:bg-ink2/60'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
