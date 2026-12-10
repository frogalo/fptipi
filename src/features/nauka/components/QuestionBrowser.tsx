import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Latex } from '@/components/Latex';
import type { QuizQuestion } from '@/data/quizQuestions';
import { searchQuestions, type UserProgress } from '../progress';
import { New2027Tag } from '@/components/New2027';

interface QuestionBrowserProps {
  questions: QuizQuestion[];
  progress: UserProgress;
}

function QuestionItem({ q, index, mastered, review }: { q: QuizQuestion; index: number; mastered: boolean; review: boolean }) {
  return (
    <details className="group border border-line bg-panel rounded-xl overflow-hidden transition-colors hover:border-line/90">
      <summary className="p-4 md:p-5 flex items-start justify-between gap-3 cursor-pointer list-none select-none">
        <div className="flex items-start gap-3">
          <span className="font-mono text-[14px] font-bold text-muted bg-ink2 px-2 py-0.5 rounded border border-line mt-0.5 shrink-0">
            {index + 1}
          </span>
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-[13px] bg-amber/20 text-amber px-2 py-0.2 rounded uppercase font-bold tracking-wider">
                {q.categoryLabel}
              </span>
              {q.tier === 'tier1' && (
                <span className="font-mono text-[13px] bg-green/10 text-green border border-green/40 px-1.5 py-0.5 rounded font-bold">Pewniak</span>
              )}
              {q.isNew2027 && <New2027Tag />}
              {mastered && <span className="font-mono text-[13px] text-green font-bold">Opanowane</span>}
              {review && <span className="font-mono text-[13px] text-red font-bold">Do powtórki</span>}
            </div>
            <Latex
              content={q.question}
              as="h3"
              className="text-[17px] font-medium text-txt leading-snug group-hover:text-amber transition-colors"
            />
          </div>
        </div>
        <span className="text-muted group-open:rotate-180 transition-transform font-mono text-sm shrink-0 mt-1">▼</span>
      </summary>

      <div className="px-5 pb-5 pt-1 border-t border-line/40 bg-ink2/40 space-y-3 text-[16px]">
        <div className="p-3 rounded-lg bg-green/10 border border-green/30 text-txt">
          <strong className="font-mono text-[13px] text-green uppercase tracking-wider block mb-1">Prawidłowa odpowiedź:</strong>
          <Latex content={q.options[q.correctIndex]} className="text-txt" />
        </div>

        <div className="text-muted leading-relaxed">
          <strong className="font-mono text-[13px] text-amber uppercase tracking-wider block mb-1">Wyjaśnienie:</strong>
          <Latex content={q.explanation} className="text-muted leading-relaxed" />
        </div>

        {q.tips && (
          <div className="p-3 rounded-lg bg-panel border border-line space-y-2">
            <strong className="font-mono text-[13px] text-amber uppercase tracking-wider block">
              Wskazówki pomocnicze (od koncepcji do rozstrzygnięcia):
            </strong>
            {q.tips.map((t, i) => (
              <div key={i} className="flex items-start gap-2 text-[15px]">
                <span className="font-mono text-[13px] text-amber bg-ink2 px-1.5 py-0.5 rounded border border-line shrink-0 font-bold">
                  Krok {i + 1}
                </span>
                <Latex content={t} className="text-muted leading-relaxed" />
              </div>
            ))}
          </div>
        )}

        {q.relatedRoute && (
          <div className="pt-1">
            <Link to={q.relatedRoute} className="font-mono text-[14px] text-amber hover:underline inline-flex items-center gap-1">
              Zobacz rozdział w serwisie ↗
            </Link>
          </div>
        )}
      </div>
    </details>
  );
}

export default function QuestionBrowser({ questions, progress }: QuestionBrowserProps) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchQuestions(questions, query), [questions, query]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <input
          type="search"
          aria-label="Szukaj w bazie pytań"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Szukaj pojęcia, wzoru, zjawiska (np. Maxwell, DCF, FWM, BJT, MOSFET, GMR, BER)…"
          className="w-full bg-panel border border-line rounded-xl px-4 py-3 pl-10 text-[16px] text-txt placeholder:text-muted focus:border-amber transition-colors font-sans shadow-sm"
        />
        <svg
          className="absolute left-3.5 top-3.5 text-muted pointer-events-none"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          stroke="currentColor"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3.5 top-3 text-muted hover:text-txt text-sm font-mono bg-ink2 px-1.5 py-0.5 rounded border border-line"
          >
            Wyczyść
          </button>
        )}
      </div>

      <div className="text-sm font-mono text-muted px-1">
        Znaleziono: <b className="text-amber">{results.length}</b> zagadnień
      </div>

      <div className="space-y-3">
        {results.map((q, i) => (
          <QuestionItem
            key={q.id}
            q={q}
            index={i}
            mastered={progress.masteredIds.includes(q.id)}
            review={progress.reviewIds.includes(q.id)}
          />
        ))}
      </div>
    </div>
  );
}
