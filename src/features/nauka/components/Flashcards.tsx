import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Latex } from '@/components/Latex';
import type { QuizQuestion } from '@/data/quizQuestions';
import { ProgressBar, Tier1Badge } from './Badges';
import { New2027Tag } from '@/components/New2027';

interface FlashcardsProps {
  questions: QuizQuestion[];
  onMastered: (id: string) => void;
  onReview: (id: string) => void;
}

const KBD = 'bg-ink2 px-1.5 py-0.5 rounded border border-line';

function FlashcardHints({ card }: { card: QuizQuestion }) {
  const [level, setLevel] = useState(0);
  const total = card.tips?.length ?? 0;
  if (!total) return null;

  const label =
    level === 0
      ? `Podpowiedź (1/${total})`
      : level < total
        ? `Kolejna podpowiedź (${level + 1}/${total})`
        : `Zwiń podpowiedzi (${level}/${total})`;

  return (
    <div className="mt-5" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setLevel((l) => (l < total ? l + 1 : 0))}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-amber/30 bg-amber/10 hover:bg-amber/20 text-amber text-sm font-mono font-bold transition-all cursor-pointer"
        >
          <span>💡</span>
          <span>{label}</span>
        </button>
        {level > 0 && (
          <button
            type="button"
            onClick={() => setLevel(0)}
            className="text-[13px] font-mono text-muted hover:text-txt px-2 py-1.5 rounded border border-line hover:border-muted/40 cursor-pointer transition-colors"
          >
            Zwiń
          </button>
        )}
      </div>

      {level > 0 && (
        <div className="mt-3 space-y-2">
          {card.tips.slice(0, level).map((tip, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-ink2/90 border border-amber/25 text-[15px] text-txt flex items-start gap-2.5 shadow-sm animate-fadeIn"
            >
              <span className="font-mono text-[13px] text-amber font-bold shrink-0 bg-panel border border-amber/30 px-1.5 py-0.5 rounded mt-0.5">
                {idx + 1}/{total}
              </span>
              <Latex content={tip} className="text-txt text-sm md:text-base leading-relaxed" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Tryb fiszek z obrotem 3D i skrótami klawiszowymi (spacja, ←, →). */
export default function Flashcards({ questions, onMastered, onReview }: FlashcardsProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const count = questions.length;
  const card = questions[Math.min(index, count - 1)];

  const go = useCallback(
    (step: 1 | -1) => {
      if (!count) return;
      setFlipped(false);
      setIndex((i) => (i + step + count) % count);
    },
    [count]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Pola, listy i zakładki obsługują klawisze same; na przyciskach i linkach spacja
      // ma je aktywować, więc przejmujemy tylko strzałki.
      const t = e.target instanceof Element ? e.target : null;
      if (t && t.closest('input, textarea, select, [role="tab"], [role="tablist"], [contenteditable="true"]')) return;
      if (e.code === 'Space' && t && t.closest('button, a')) return;
      if (e.code === 'Space') setFlipped((f) => !f);
      else if (e.code === 'ArrowRight') go(1);
      else if (e.code === 'ArrowLeft') go(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  if (!card) return null;

  const rate = (fn: (id: string) => void) => {
    fn(card.id);
    go(1);
  };

  const face = 'col-start-1 row-start-1 w-full h-full rounded-2xl bg-panel p-6 md:p-8 flex flex-col justify-between shadow-lg backface-hidden transition-all duration-300';
  const visible = 'pointer-events-auto opacity-100 delay-150';
  const hidden = 'pointer-events-none opacity-0 delay-0';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm font-mono text-muted px-1">
        <span>
          Fiszka <b className="text-amber">{index + 1}</b> z {count}
        </span>
        <span className="hidden sm:inline">
          Skróty: <kbd className={KBD}>Spacja</kbd> obrót · <kbd className={KBD}>←</kbd> <kbd className={KBD}>→</kbd> nawigacja
        </span>
      </div>

      <ProgressBar value={index + 1} total={count} />

      <div
        className="relative w-full min-h-72 md:min-h-80 cursor-pointer select-none perspective-1000"
        onClick={() => setFlipped((f) => !f)}
      >
        <p className="sr-only" aria-live="polite">
          {flipped ? 'Pokazano odpowiedź.' : `Karta ${index + 1} z ${count}: pytanie.`}
        </p>
        <div
          className={`w-full h-full min-h-72 md:min-h-80 transition-transform duration-500 motion-reduce:transition-none transform-style-3d relative grid grid-cols-1 grid-rows-1 rounded-2xl ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* PRZÓD */}
          <div className={`${face} border border-line ${flipped ? hidden : visible}`} inert={flipped}>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="font-mono text-[13px] bg-amber/10 text-amber border border-amber/30 px-2 py-0.5 rounded font-bold">
                  {card.categoryLabel}
                </span>
                {card.tier === 'tier1' && <Tier1Badge />}
                {card.isNew2027 && <New2027Tag />}
              </div>
              <Latex
                content={card.flashcardFront}
                as="h2"
                className="text-[20px] md:text-[25px] font-serif font-medium leading-relaxed text-txt mt-2"
              />
              <FlashcardHints key={card.id} card={card} />
            </div>
            <div className="mt-8 pt-4 border-t border-line/60 text-muted text-sm font-mono">
              <span className="text-amber-soft">Kliknij kartę lub wciśnij spację, aby odsłonić odpowiedź</span>
            </div>
          </div>

          {/* TYŁ */}
          <div
            className={`${face} border border-amber/40 shadow-amber/10 rotate-y-180 ${flipped ? visible : hidden}`}
            inert={!flipped}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-line/50">
                <span className="font-mono text-[13px] text-green font-bold">Odpowiedź i kluczowe punkty:</span>
                {card.relatedRoute && (
                  <Link
                    to={card.relatedRoute}
                    onClick={(e) => e.stopPropagation()}
                    className="font-mono text-[13px] text-amber hover:underline flex items-center gap-1"
                  >
                    Pełna teoria ↗
                  </Link>
                )}
              </div>
              <ul className="space-y-2.5 my-3 text-[16px] md:text-[17px] leading-relaxed text-txt font-sans">
                {card.flashcardBack.map((point, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber font-mono text-[15px] mt-1">•</span>
                    <Latex content={point} className="text-[16px] md:text-[17px] leading-relaxed text-txt font-sans" />
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="mt-6 pt-4 border-t border-line/60 flex flex-wrap items-center justify-between gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-[15px] font-mono text-muted">Jak oceniasz swoją znajomość?</div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => rate(onReview)}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-red/10 hover:bg-red/20 text-red border border-red/40 font-mono text-sm font-bold transition-all flex items-center justify-center cursor-pointer"
                >
                  Jeszcze powtórzę
                </button>
                <button
                  onClick={() => rate(onMastered)}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-green/10 hover:bg-green/20 text-green border border-green/40 font-mono text-sm font-bold transition-all flex items-center justify-center cursor-pointer"
                >
                  Opanowane
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-3 pt-2">
        <button
          onClick={() => go(-1)}
          aria-label="Poprzednia fiszka"
          className="min-h-11 min-w-11 px-3 sm:px-4 py-2.5 rounded-xl border border-line bg-panel hover:bg-ink2 text-txt font-mono text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <span aria-hidden="true">←</span> <span className="hidden sm:inline">Poprzednia</span>
        </button>
        <button
          onClick={() => setFlipped((f) => !f)}
          className="justify-self-center min-h-11 px-5 py-2.5 rounded-xl border border-line bg-panel2 hover:border-amber/60 text-amber font-mono text-sm font-bold transition-colors flex items-center justify-center cursor-pointer"
        >
          {flipped ? 'Pokaż pytanie' : 'Obróć i sprawdź'}
        </button>
        <button
          onClick={() => go(1)}
          aria-label="Następna fiszka"
          className="min-h-11 min-w-11 px-3 sm:px-4 py-2.5 rounded-xl border border-line bg-panel hover:bg-ink2 text-txt font-mono text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <span className="hidden sm:inline">Następna</span> <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
