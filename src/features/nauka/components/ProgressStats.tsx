import { useEffect, useState } from 'react';
import { percent } from '../progress';

interface ProgressStatsProps {
  masteredCount: number;
  reviewCount: number;
  totalQuestions: number;
  streak: number;
  bestStreak: number;
  score: { correct: number; total: number };
  onReset: () => void;
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-2 whitespace-nowrap">
      <span className="text-muted text-[14px] font-mono uppercase tracking-[0.1em]">{label}</span>
      <span className="num font-mono text-[18px] font-bold text-txt">{children}</span>
    </div>
  );
}

export default function ProgressStats({
  masteredCount,
  reviewCount,
  totalQuestions,
  streak,
  bestStreak,
  score,
  onReset,
}: ProgressStatsProps) {
  const masteredPct = percent(masteredCount, totalQuestions);
  const [confirming, setConfirming] = useState(false);
  // Potwierdzenie samo wygasa, żeby nie zostało „uzbrojone” na później
  useEffect(() => {
    if (!confirming) return;
    const t = window.setTimeout(() => setConfirming(false), 8000);
    return () => window.clearTimeout(t);
  }, [confirming]);
  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5">
        <Stat label="Opanowane">
          <span className="text-green">{masteredCount}</span>
          <span className="text-muted text-[15px] font-normal"> / {totalQuestions}</span>
        </Stat>
        <Stat label="Do powtórki">
          <span className={reviewCount > 0 ? 'text-red' : undefined}>{reviewCount}</span>
        </Stat>
        <Stat label="Seria">
          {streak}
          <span className="text-muted text-[15px] font-normal"> (rekord {bestStreak})</span>
        </Stat>
        <Stat label="Skuteczność">
          {score.total > 0 ? (
            <>
              {percent(score.correct, score.total)}%
              <span className="text-muted text-[15px] font-normal"> ({score.correct}/{score.total})</span>
            </>
          ) : (
            <span className="text-muted text-[15px] font-normal">brak odpowiedzi</span>
          )}
        </Stat>
        <div className="ml-auto flex items-center gap-2" aria-live="polite">
          {confirming ? (
            <>
              <span className="text-[15px] font-mono text-txt">Usunąć cały postęp nauki?</span>
              <button
                onClick={() => {
                  setConfirming(false);
                  onReset();
                }}
                className="min-h-11 px-3 rounded-lg text-[15px] font-mono font-bold text-red border border-red/40 hover:bg-red/10 transition-colors cursor-pointer"
              >
                Tak, usuń
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="min-h-11 px-3 rounded-lg text-[15px] font-mono text-muted border border-line hover:text-txt transition-colors cursor-pointer"
              >
                Anuluj
              </button>
            </>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="min-h-11 text-[15px] font-mono text-muted hover:text-red transition-colors cursor-pointer"
            >
              Resetuj postęp
            </button>
          )}
        </div>
      </div>
      <div
        className="w-full bg-line/60 h-1 rounded-full mt-3 overflow-hidden"
        role="progressbar"
        aria-label="Opanowane pytania"
        aria-valuenow={masteredPct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="bg-green h-full rounded-full transition-all duration-500" style={{ width: `${masteredPct}%` }} />
      </div>
    </div>
  );
}
