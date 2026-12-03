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
      <span className="font-mono text-[18px] font-bold text-txt">{children}</span>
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
  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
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
          {score.total > 0 ? `${percent(score.correct, score.total)}%` : '—'}
          <span className="text-muted text-[15px] font-normal"> ({score.correct}/{score.total})</span>
        </Stat>
        <button
          onClick={onReset}
          className="ml-auto text-[15px] font-mono text-muted hover:text-red transition-colors py-1 cursor-pointer"
          title="Wyczyść zapisane postępy"
        >
          Resetuj postęp
        </button>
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
