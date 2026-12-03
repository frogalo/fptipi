import { Latex } from '@/components/Latex';

const LEVELS = [
  {
    title: 'Wskazówka 1 · Koncepcja i naprowadzenie',
    badge: 'bg-amber/20 text-amber border-amber/40',
    border: 'border-amber/30 bg-amber/5',
  },
  {
    title: 'Wskazówka 2 · Zależność fizyczna i klucz',
    badge: 'bg-blue/20 text-blue border-blue/40',
    border: 'border-blue/30 bg-blue/5',
  },
  {
    title: 'Wskazówka 3 · Bezpośrednie rozstrzygnięcie',
    badge: 'bg-green/20 text-green border-green/40',
    border: 'border-green/30 bg-green/5',
  },
];

export default function QuizHints({ tips, level }: { tips: string[]; level: number }) {
  if (level <= 0 || !tips?.length) return null;
  return (
    <div className="space-y-2.5 animate-fadeIn">
      {tips.slice(0, level).map((text, i) => {
        const meta = LEVELS[i] ?? LEVELS[0];
        return (
          <div
            key={i}
            className={`p-4 rounded-xl border ${meta.border} text-[15px] shadow-sm animate-fadeIn flex flex-col gap-1.5`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`font-mono text-[13px] uppercase tracking-wider px-2.5 py-0.5 rounded border font-bold ${meta.badge}`}>
                {meta.title}
              </span>
              <span className="font-mono text-[13px] text-muted">Poziom {i + 1} z 3</span>
            </div>
            <Latex content={text} className="text-txt text-[16px] leading-relaxed block mt-0.5" />
          </div>
        );
      })}
    </div>
  );
}
