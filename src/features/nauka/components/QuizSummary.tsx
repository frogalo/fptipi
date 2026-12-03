import { percent } from '../progress';

interface QuizSummaryProps {
  score: { correct: number; total: number };
  bestStreak: number;
  reviewCount: number;
  onRestart: () => void;
  onReviewOnly: () => void;
  onFlashcards: () => void;
}

export default function QuizSummary({ score, bestStreak, reviewCount, onRestart, onReviewOnly, onFlashcards }: QuizSummaryProps) {
  return (
    <div className="border border-line bg-panel rounded-2xl p-8 md:p-12 text-center my-6 shadow-xl">
      <h2 className="text-2xl md:text-3xl font-bold text-txt">Koniec sesji testowej</h2>
      <p className="text-muted text-base mt-1 max-w-md mx-auto">Oto Twoje podsumowanie w tej serii pytań:</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-lg mx-auto my-6 text-left font-mono">
        <div className="p-4 rounded-xl bg-ink2 border border-line">
          <div className="text-muted text-sm">Twój wynik</div>
          <div className="text-2xl font-bold text-amber mt-1">
            {score.correct} / {score.total}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-ink2 border border-line">
          <div className="text-muted text-sm">Skuteczność</div>
          <div className="text-2xl font-bold text-green mt-1">{percent(score.correct, score.total)}%</div>
        </div>
        <div className="p-4 rounded-xl bg-ink2 border border-line col-span-2 sm:col-span-1">
          <div className="text-muted text-sm">Najdłuższa seria</div>
          <div className="text-2xl font-bold text-blue mt-1">{bestStreak}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onRestart}
          className="px-6 py-2.5 rounded-xl bg-amber text-ink font-mono text-sm font-bold hover:brightness-110 transition-all cursor-pointer"
        >
          Rozpocznij ten test od nowa
        </button>
        {reviewCount > 0 && (
          <button
            onClick={onReviewOnly}
            className="px-6 py-2.5 rounded-xl bg-red/20 text-red border border-red/40 font-mono text-sm font-bold hover:bg-red/30 transition-all cursor-pointer"
          >
            Powtórz tylko błędne ({reviewCount})
          </button>
        )}
        <button
          onClick={onFlashcards}
          className="px-5 py-2.5 rounded-xl border border-line bg-panel2 text-txt font-mono text-sm font-semibold hover:border-amber/40 transition-all cursor-pointer"
        >
          Przejdź do trybu fiszek
        </button>
      </div>
    </div>
  );
}
