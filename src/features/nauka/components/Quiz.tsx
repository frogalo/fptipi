import { useState } from 'react';
import { Latex } from '@/components/Latex';
import type { QuizQuestion } from '@/data/quizQuestions';
import { pickFiftyFifty } from '../progress';
import { ProgressBar, Tier1Badge } from './Badges';
import QuizExplanation from './QuizExplanation';
import QuizHints from './QuizHints';
import QuizOptions from './QuizOptions';
import { New2027Tag } from '@/components/New2027';

interface QuizProps {
  questions: QuizQuestion[];
  onAnswer: (question: QuizQuestion, correct: boolean) => void;
  onFinish: () => void;
}

const MAX_HINTS = 3;

/** Jedna sesja testu ABCD. Rodzic resetuje ją przez zmianę `key`. */
export default function Quiz({ questions, onAnswer, onFinish }: QuizProps) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [hintLevel, setHintLevel] = useState(0);

  const q = questions[index];
  if (!q) return null;

  const used5050 = eliminated.length > 0;

  const submit = () => {
    if (selected === null || submitted) return;
    setSubmitted(true);
    onAnswer(q, selected === q.correctIndex);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      onFinish();
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setSubmitted(false);
    setEliminated([]);
    setHintLevel(0);
  };

  const status = !submitted
    ? selected !== null
      ? 'Wybrano wariant. Kliknij Sprawdź, aby zatwierdzić.'
      : 'Zaznacz odpowiedź A, B, C lub D'
    : selected === q.correctIndex
      ? 'Odpowiedź poprawna'
      : 'Błędna odpowiedź';

  const chip = (disabled: boolean) =>
    `px-2.5 py-1 rounded border text-[13px] font-mono transition-all flex items-center gap-1.5 ${
      disabled
        ? 'opacity-40 border-line cursor-not-allowed text-muted'
        : 'bg-amber/15 border-amber/40 text-amber hover:bg-amber/25 cursor-pointer font-bold'
    }`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-mono text-muted bg-panel border border-line rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span>
            Pytanie <b className="text-amber">{index + 1}</b> z {questions.length}
          </span>
          <span className="text-line">•</span>
          <span className="text-txt font-semibold">{q.categoryLabel}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setEliminated(pickFiftyFifty(q.correctIndex, q.options.length))}
            disabled={used5050 || submitted}
            className={chip(used5050 || submitted)}
            title="Eliminuje 2 błędne odpowiedzi"
          >
            Koło 50:50 {used5050 && '(użyte)'}
          </button>

          <button
            onClick={() => setHintLevel((l) => Math.min(MAX_HINTS, l + 1))}
            disabled={hintLevel >= MAX_HINTS}
            className={chip(hintLevel >= MAX_HINTS)}
            title={
              hintLevel >= MAX_HINTS
                ? 'Wszystkie 3 wskazówki zostały odkryte'
                : `Kliknij, aby odkryć wskazówkę ${hintLevel + 1} z 3`
            }
          >
            <span>{hintLevel >= MAX_HINTS ? 'Wskazówki odkryte (3/3)' : `Wskazówka ${hintLevel + 1}`}</span>
            {hintLevel < MAX_HINTS && <span className="text-[13px] font-normal">({hintLevel}/3)</span>}
          </button>

          {hintLevel > 0 && (
            <button
              onClick={() => setHintLevel(0)}
              className="px-2 py-1 rounded border border-line text-[13px] font-mono text-muted hover:text-txt cursor-pointer"
              title="Zwiń wskazówki"
            >
              Zwiń
            </button>
          )}
        </div>
      </div>

      <ProgressBar value={index + 1} total={questions.length} thin />

      <QuizHints tips={q.tips} level={hintLevel} />

      <div key={q.id} className="bg-panel border border-line rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <span className="font-mono text-[13px] bg-ink2 border border-line px-2 py-0.5 rounded text-muted font-bold">
            Nr {index + 1}
          </span>
          {q.tier === 'tier1' && <Tier1Badge />}
          {q.isNew2027 && <New2027Tag />}
        </div>

        <Latex content={q.question} as="h2" className="text-[19px] md:text-[23px] font-serif font-medium leading-snug text-txt mb-6" />

        <QuizOptions
          questionId={q.id}
          options={q.options}
          correctIndex={q.correctIndex}
          selected={selected}
          submitted={submitted}
          eliminated={eliminated}
          onSelect={(i) => !submitted && !eliminated.includes(i) && setSelected(i)}
        />

        <div className="mt-6 pt-4 border-t border-line/60 flex items-center justify-between gap-3">
          <div className="text-sm font-mono text-muted" aria-live="polite">
            {status}
          </div>
          {!submitted ? (
            <button
              onClick={submit}
              disabled={selected === null}
              className={`px-6 py-2.5 rounded-xl font-mono text-sm font-bold transition-all ${
                selected !== null
                  ? 'bg-amber text-on-accent hover:brightness-110 shadow-md cursor-pointer'
                  : 'bg-panel border border-line text-muted cursor-not-allowed opacity-50'
              }`}
            >
              Sprawdź odpowiedź
            </button>
          ) : (
            <button
              onClick={next}
              className="px-6 py-2.5 rounded-xl font-mono text-sm font-bold bg-green text-on-accent hover:brightness-110 shadow-md cursor-pointer flex items-center gap-2"
            >
              Następne pytanie <span>→</span>
            </button>
          )}
        </div>
      </div>

      {submitted && <QuizExplanation question={q} />}
    </div>
  );
}
