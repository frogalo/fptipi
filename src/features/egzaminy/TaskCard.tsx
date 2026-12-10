import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Tip } from '@/components/MathBlocks';
import { renderContent } from './examRenderContent';
import LazyImage from '@/components/LazyImage';
import { typesetMathJax } from '@/utils/mathjax';

export interface RelatedLink {
  label: string;
  route: string;
}

export interface Chart {
  image: string;
  alt: string;
  caption: string;
  maxWidth?: string;
}

export interface TaskTipObject {
  title?: string;
  badge?: string;
  text: string;
}

export type TaskTip = string | TaskTipObject;

export interface Task {
  number: number | string;
  question: string;
  solution: string;
  tip?: string;
  tips?: TaskTip[];
  relatedLinks?: RelatedLink[];
  charts?: Chart[];
}

interface TaskCardProps {
  task: Task;
  assetModules: Record<string, string>;
  isSolutionVisible?: boolean;
  onToggleSolution?: () => void;
}

export default function TaskCard({
  task,
  assetModules,
  isSolutionVisible,
  onToggleSolution,
}: TaskCardProps) {
  const [showSolution, setShowSolution] = useState<boolean>(true);
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isSolutionVisible !== undefined) {
      setShowSolution(isSolutionVisible);
    }
  }, [isSolutionVisible]);

  const handleToggle = () => {
    const next = !showSolution;
    setShowSolution(next);
    if (onToggleSolution) {
      onToggleSolution();
    }
    if (next) {
      setTimeout(() => {
        typesetMathJax(cardRef.current);
      }, 50);
    }
  };

  const relatedLinks = task.relatedLinks || [];
  const charts = task.charts || [];

  const normalizedTips: TaskTipObject[] = useMemo(() => {
    if (task.tips && task.tips.length > 0) {
      return task.tips.map((t, idx) => {
        if (typeof t === 'string') {
          return {
            title: task.tips!.length > 1 ? `Wskazówka egzaminacyjna #${idx + 1}` : 'Wskazówka egzaminacyjna',
            text: t,
          };
        }
        return {
          title: t.title || (task.tips!.length > 1 ? `Wskazówka egzaminacyjna #${idx + 1}` : 'Wskazówka egzaminacyjna'),
          badge: t.badge,
          text: t.text,
        };
      });
    }
    if (task.tip) {
      return [
        {
          title: 'Wskazówka egzaminacyjna',
          text: task.tip,
        },
      ];
    }
    return [];
  }, [task.tip, task.tips]);

  return (
    <section
      ref={cardRef}
      id={`task-${task.number}`}
      className="border border-line bg-panel rounded-2xl px-5 sm:px-[26px] py-6 mb-2 scroll-mt-24"
    >
      {/* Task Header */}
      <h2 className="font-mono text-[15px] font-bold uppercase tracking-[0.14em] text-amber mb-3">
        Zadanie {task.number}
      </h2>

      {/* Task Question text */}
      <div className="mb-5 text-[18px] leading-relaxed text-txt whitespace-pre-wrap">
        {task.question}
      </div>

      {/* Related theory links */}
      {relatedLinks.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-4 font-mono text-[15px]">
          <span className="text-muted">Powiązana teoria:</span>
          {relatedLinks.map((link, idx) => (
            <Link
              key={idx}
              to={link.route}
              className="text-txt underline decoration-line underline-offset-4 hover:text-amber hover:decoration-amber transition-colors py-2.5"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}

      {/* Tips Component(s) */}
      {normalizedTips.length > 0 && (
        <div className="space-y-1 my-3">
          {normalizedTips.map((t, idx) => (
            <Tip key={idx} title={t.title} badge={t.badge}>
              {t.text}
            </Tip>
          ))}
        </div>
      )}

      {/* Solution Section */}
      <div className="mt-5 pt-4 border-t border-line/60">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-serif text-[19px] font-semibold text-txt">
              Wzorcowe rozwiązanie
            </h3>

          </div>

          <button
            type="button"
            onClick={handleToggle}
            className={`font-mono text-[15px] px-3.5 py-2 rounded-lg border transition-colors flex items-center gap-2 cursor-pointer select-none ${
              showSolution
                ? 'border-line hover:border-amber/60 text-txt hover:text-amber bg-ink2/50'
                : 'border-amber bg-amber text-on-accent font-bold hover:brightness-110'
            }`}
            aria-expanded={showSolution}
          >
            {showSolution ? (
              <>
                <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
                Ukryj odpowiedź
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                Pokaż odpowiedź
              </>
            )}
          </button>
        </div>

        {showSolution ? (
          <div className="animate-fadeIn">
            <div className="solution-content font-sans text-txt leading-relaxed">
              {renderContent(task.solution)}
            </div>

            {/* Rysunki pomocnicze */}
            {charts.length > 0 && (
              <div className="mt-5 pt-4 border-t border-line/40">
                <h4 className="text-[14px] font-mono text-muted uppercase tracking-[0.12em] mb-3">
                  Rysunki pomocnicze
                </h4>
                <div className={`grid grid-cols-1 ${charts.length > 1 ? 'md:grid-cols-2' : ''} gap-4 my-4`}>
                  {charts.map((chart, idx) => {
                    const imageSrc = assetModules[`/src/assets/${chart.image}`];
                    return (
                      <figure
                        key={idx}
                        className="text-center bg-white rounded-[10px] p-[14px] border border-line mx-auto w-full"
                        style={chart.maxWidth ? { maxWidth: `min(${chart.maxWidth}, 100%)` } : undefined}
                      >
                        <LazyImage
                          src={imageSrc}
                          alt={chart.alt}
                          className="mx-auto max-h-[300px] object-contain"
                          wrapperClassName="w-full min-h-[100px]"
                        />
                        <figcaption
                          className="font-mono text-[14px] text-[#4b5563] mt-2 text-left"
                          dangerouslySetInnerHTML={{
                            __html: chart.caption.replace(/U<sub>(.+?)<\/sub>/g, 'U<sub>$1</sub>'),
                          }}
                        />
                      </figure>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-[17px] text-muted m-0 animate-fadeIn">
            Rozwiąż zadanie na kartce (na egzaminie nie ma kalkulatora), a potem sprawdź wynik.
          </p>
        )}
      </div>
    </section>
  );
}
