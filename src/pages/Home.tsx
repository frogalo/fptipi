import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import { New2027Tag } from '../components/New2027';

import { COMPUTATIONAL_TASKS, HUB_LINKS, THEORY_MODULES, examsByYear, sortedYears } from './home/data';
import { loadProgress } from '../features/nauka/progress';

const MODULES_KEY = 'home_expanded_modules';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function Home() {
  // Domyślnie zwinięte (krótsza strona na telefonie); wybór użytkownika zapamiętujemy
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(MODULES_KEY) || '{}') as Record<string, boolean>;
    } catch {
      return {};
    }
  });
  React.useEffect(() => {
    try {
      localStorage.setItem(MODULES_KEY, JSON.stringify(expandedModules));
    } catch {
      /* brak dostępu do storage – stan tylko w pamięci */
    }
  }, [expandedModules]);

  const [learning] = useState(loadProgress);
  const hasProgress = learning.masteredIds.length + learning.reviewIds.length > 0;

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  const setAllModules = (expand: boolean) => {
    const nextState: Record<string, boolean> = {};
    THEORY_MODULES.forEach(m => {
      nextState[m.id] = expand;
    });
    setExpandedModules(nextState);
  };

  const [highlightedSection, setHighlightedSection] = useState<string | null>(null);
  const highlightTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleNavClick = (sectionKey: string, elementId: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setHighlightedSection(sectionKey);

    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }

    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
    highlightTimeoutRef.current = setTimeout(() => {
      setHighlightedSection(null);
    }, 2800);
  };

  React.useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      if (['baza-egzaminow', 'archiwum', 'sciaga', 'teoria', 'zadania'].includes(hash)) {
        setHighlightedSection(hash === 'baza-egzaminow' ? 'archiwum' : hash);
        const timer = setTimeout(() => setHighlightedSection(null), 3000);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const highlightRing = 'ring-2 ring-amber/70 ring-offset-4 ring-offset-ink';

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 text-txt">

      {/* 1. NAGŁÓWEK — krótki, treść zaczyna się zaraz pod nim */}
      <header className="page-header">
        <h1 className="page-title">FPTiTI — materiały do nauki</h1>
        <nav aria-label="Na tej stronie" className="flex flex-nowrap sm:flex-wrap items-center gap-x-5 mt-4 font-mono text-[15px] overflow-x-auto [scrollbar-width:none] -mx-4 px-4 sm:mx-0 sm:px-0 whitespace-nowrap">
          <span className="text-muted py-2.5">Na tej stronie:</span>
          <a href="#baza-egzaminow" onClick={handleNavClick('archiwum', 'baza-egzaminow')} className="py-2.5 text-txt underline decoration-line underline-offset-4 hover:text-amber hover:decoration-amber transition-colors">Arkusze</a>
          <a href="#teoria" onClick={handleNavClick('teoria', 'teoria')} className="py-2.5 text-txt underline decoration-line underline-offset-4 hover:text-amber hover:decoration-amber transition-colors">Pytania teoretyczne</a>
          <a href="#zadania" onClick={handleNavClick('zadania', 'zadania')} className="py-2.5 text-txt underline decoration-line underline-offset-4 hover:text-amber hover:decoration-amber transition-colors">Zadania obliczeniowe</a>
        </nav>
      </header>

      {/* 2. WEJŚCIA — jedno główne (fiszki), reszta jako zwięzłe odnośniki */}
      <section aria-labelledby="start-heading" className="grid grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-6 md:gap-10 mb-14 items-center">
        <h2 id="start-heading" className="sr-only">Materiały i narzędzia do nauki</h2>
        {HUB_LINKS.filter((card) => card.primary).map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="group rounded-2xl p-6 sm:p-7 flex flex-col gap-2.5 bg-panel border border-line hover:border-amber/60 transition-colors duration-200 no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber"
          >
            <h3 className="text-[22px] font-semibold leading-snug text-txt m-0">{card.title}</h3>
            {hasProgress && (
              <p className="num font-mono text-[15px] text-txt m-0">
                Twój postęp: <span className="text-green font-bold">{learning.masteredIds.length}</span> opanowanych
                {learning.reviewIds.length > 0 && (
                  <> · <span className="text-red font-bold">{learning.reviewIds.length}</span> do powtórki</>
                )}
              </p>
            )}
            <span className="mt-2 font-mono text-[16px] font-bold inline-flex items-center gap-1.5 self-start text-amber border border-amber/40 group-hover:border-amber rounded-lg px-4 py-2 transition-colors">
              {hasProgress ? 'Kontynuuj powtórkę' : card.action}
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">&rarr;</span>
            </span>
          </Link>
        ))}

        <ul className="list-none m-0 p-0 flex flex-col gap-1">
          {HUB_LINKS.filter((card) => !card.primary).map((card) => (
            <li key={card.to} className={card.isNew ? '' : 'border-b border-line last:border-b-0'}>
              <Link
                to={card.to}
                id={card.anchor}
                className={`group flex items-center justify-between gap-3 no-underline scroll-mt-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber transition-colors ${
                  card.isNew
                    ? 'my-1 px-3.5 py-3 rounded-xl bg-amber/[0.08] border border-amber/35 hover:border-amber/75'
                    : 'py-3.5 rounded-lg'
                } ${card.anchor && highlightedSection === card.anchor ? highlightRing : ''}`}
              >
                <span className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <h3 className="text-[18px] font-semibold leading-snug text-txt m-0 group-hover:text-amber transition-colors">
                    {card.title}
                  </h3>
                  {card.isNew && (
                    <span className="font-mono text-[12px] font-bold leading-none text-amber border border-amber/50 bg-amber/15 rounded-full px-2 py-1 whitespace-nowrap">
                      Nowość!
                    </span>
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className={`font-mono text-[17px] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                    card.isNew ? 'text-amber' : 'text-muted group-hover:text-amber'
                  }`}
                >
                  &rarr;
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. SZYBKI WYBÓR ARKUSZA */}
      <section
        id="baza-egzaminow"
        className={`mb-14 scroll-mt-6 rounded-2xl transition-shadow ${highlightedSection === 'archiwum' ? highlightRing : ''}`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-2 border-b border-line">
          <h2 id="archiwum" className="section-title scroll-mt-10">Arkusze egzaminacyjne</h2>
          <Link to="/egzaminy" className="section-aside hover:text-amber no-underline">Całe archiwum &rarr;</Link>
        </div>

        <div className="flex flex-col">
          {sortedYears.map((year) => (
            <div key={year} className="grid grid-cols-[4rem_1fr] sm:grid-cols-[5rem_1fr] items-start gap-3 py-3 border-b border-line/50 last:border-b-0">
              <span className="font-mono font-bold text-txt text-[17px] pt-1.5">{year}</span>
              <div className="flex flex-wrap gap-2">
                {examsByYear[year].map((exam) => (
                  <Link
                    key={`${exam.term}-${exam.group}`}
                    to={`/egzaminy?year=${exam.year}&term=${exam.term}&group=${exam.group}`}
                    className="text-[17px] no-underline bg-panel border border-line text-txt px-3 py-1.5 rounded-lg hover:border-amber hover:text-amber transition-colors"
                  >
                    {exam.termName} <span className="text-muted">· gr.&nbsp;{exam.group}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. PYTANIA TEORETYCZNE (5 CZĘŚCI) */}
      <section
        id="teoria"
        className={`mb-14 scroll-mt-8 rounded-2xl ${highlightedSection === 'teoria' ? highlightRing : ''}`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-3 mb-5 border-b border-line">
          <h2 className="section-title">Pytania teoretyczne</h2>
          <div className="flex items-center gap-3 section-aside">
            <button onClick={() => setAllModules(true)} className="hover:text-amber transition-colors cursor-pointer py-2.5">
              Rozwiń wszystkie
            </button>
            <span aria-hidden="true">/</span>
            <button onClick={() => setAllModules(false)} className="hover:text-amber transition-colors cursor-pointer py-2.5">
              Zwiń wszystkie
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          {THEORY_MODULES.map((part) => {
            const isExpanded = !!expandedModules[part.id];
            return (
              <article key={part.id} className="border border-line bg-panel rounded-2xl overflow-hidden">
                <div className="p-5 sm:p-6 flex flex-col gap-2.5">
                  <div className="font-mono text-[14px] text-muted">
                    {part.partNum} · {part.range}
                  </div>
                  <h3 className="text-[20px] sm:text-[22px] font-semibold text-txt m-0 leading-snug">
                    <Link to={part.route} className="no-underline text-txt hover:text-amber transition-colors">
                      {part.title}
                    </Link>
                  </h3>
                  <p className="text-[18px] text-muted m-0 leading-relaxed max-w-[75ch]">{part.desc}</p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 font-mono text-[15px]">
                    <Link to={part.route} className="font-bold text-amber no-underline hover:underline underline-offset-4">
                      Pełny rozdział &rarr;
                    </Link>
                    {part.connectedTask && (
                      <Link to={part.connectedTask.route} className="text-txt no-underline hover:text-amber transition-colors">
                        {part.connectedTask.label}
                      </Link>
                    )}
                    {part.connectedViz && (
                      <Link to={part.connectedViz.route} className="text-txt no-underline hover:text-amber transition-colors">
                        {part.connectedViz.label}
                      </Link>
                    )}
                    <button
                      onClick={() => toggleModule(part.id)}
                      aria-expanded={isExpanded}
                      className="ml-auto text-muted hover:text-amber transition-colors py-2.5 cursor-pointer"
                    >
                      {isExpanded ? 'Zwiń pytania ▴' : `Pokaż pytania (${part.questions.length}) ▾`}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <ol className="list-none m-0 px-2 sm:px-3 py-2 border-t border-line">
                    {part.questions.map((q) => (
                      <li key={q.id}>
                        <Link
                          to={`${part.route}#${q.id}`}
                          className="group grid grid-cols-[2rem_1fr] gap-3 px-3 py-2.5 rounded-lg hover:bg-ink2 text-[18px] text-txt no-underline transition-colors"
                        >
                          <span className="font-mono text-[15px] font-bold text-muted group-hover:text-amber text-right pt-[3px]">
                            {q.num}
                          </span>
                          <span className="group-hover:text-amber leading-relaxed">{q.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. ZADANIA OBLICZENIOWE */}
      <section
        id="zadania"
        className={`mb-12 scroll-mt-8 rounded-2xl ${highlightedSection === 'zadania' ? highlightRing : ''}`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-5 border-b border-line">
          <h2 className="section-title">Zadania obliczeniowe</h2>
          <span className="section-aside">Rozdziały 3, 4 i 5 · moduły 1–2</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COMPUTATIONAL_TASKS.map((task) => (
            <Link
              key={task.id}
              to={task.route}
              className="group border border-line bg-panel rounded-2xl p-5 sm:p-6 flex flex-col gap-2 no-underline text-txt hover:border-amber/70 transition-colors"
            >
              <div className="font-mono text-[14px] text-muted flex items-center gap-2">
                {task.range}
                {'isNew' in task && task.isNew && <New2027Tag />}
              </div>
              <h3 className="text-[19px] font-semibold text-txt m-0 leading-snug group-hover:text-amber transition-colors">
                {task.title}
              </h3>
              <p className="text-[17px] text-muted leading-relaxed m-0 flex-1">{task.desc}</p>
              <span className="mt-3 font-mono text-[15px] font-bold text-amber">
                Pełne rozwiązania <span aria-hidden="true">&rarr;</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <Footer>
        Strona główna · materiały FPTiTI (egzamin, projekt, 28 pytań, zadania obliczeniowe)
      </Footer>
    </div>
  );
}
