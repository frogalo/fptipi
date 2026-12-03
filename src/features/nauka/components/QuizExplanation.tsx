import { Link } from 'react-router-dom';
import { Latex } from '@/components/Latex';
import type { QuizQuestion } from '@/data/quizQuestions';

export default function QuizExplanation({ question }: { question: QuizQuestion }) {
  return (
    <div className="border border-line bg-panel rounded-2xl p-6 shadow-md animate-fadeIn">
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-line/50">
        <div className="font-mono text-sm font-bold uppercase tracking-wider text-amber">
          Wyjaśnienie merytoryczne i analiza:
        </div>
        {question.relatedRoute && (
          <Link to={question.relatedRoute} className="font-mono text-sm text-amber hover:underline flex items-center gap-1">
            Zobacz pełne opracowanie tematu ↗
          </Link>
        )}
      </div>

      <Latex content={question.explanation} as="p" className="text-[16px] md:text-[17px] leading-relaxed text-txt font-sans" />

      {question.tips && (
        <div className="mt-5 pt-4 border-t border-line/60">
          <strong className="font-mono text-[13px] uppercase tracking-wider block text-amber mb-2.5">
            Podsumowanie 3 poziomów wskazówek:
          </strong>
          <div className="space-y-2">
            {question.tips.map((t, i) => (
              <div key={i} className="p-3 rounded-lg bg-ink2/90 border border-line/80 flex items-start gap-2.5 text-[15px]">
                <span className="font-mono text-[13px] font-bold text-amber bg-panel px-1.5 py-0.5 rounded border border-line shrink-0">
                  {i + 1}/3
                </span>
                <Latex content={t} className="text-txt leading-relaxed" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
