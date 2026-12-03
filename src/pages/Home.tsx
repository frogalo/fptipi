import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

import { COMPUTATIONAL_TASKS, HUB_LINKS, THEORY_MODULES, examsByYear, sortedYears } from './home/data';

export default function Home() {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    cz1: true,
    cz2: true,
    cz3: true,
    cz4: true,
    cz5: true,
  });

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
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        <h1 className="page-title">Materiały do egzaminu</h1>
        <p className="page-lede">
          Fizyczne Podstawy Technologii i&nbsp;Teleinformatyki. Opracowanie według podręcznika A.&nbsp;Szymańskiej: 28&nbsp;pytań teoretycznych, zadania obliczeniowe
          i&nbsp;arkusze z&nbsp;lat 2017–2026 z&nbsp;rozwiązaniami.
        </p>
        <nav aria-label="Na tej stronie" className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 font-mono text-[15px]">
          <span className="text-muted">Na tej stronie:</span>
          <a href="#baza-egzaminow" onClick={handleNavClick('archiwum', 'baza-egzaminow')} className="text-txt underline decoration-line underline-offset-4 hover:text-amber hover:decoration-amber transition-colors">Arkusze</a>
          <a href="#teoria" onClick={handleNavClick('teoria', 'teoria')} className="text-txt underline decoration-line underline-offset-4 hover:text-amber hover:decoration-amber transition-colors">Pytania teoretyczne</a>
          <a href="#zadania" onClick={handleNavClick('zadania', 'zadania')} className="text-txt underline decoration-line underline-offset-4 hover:text-amber hover:decoration-amber transition-colors">Zadania obliczeniowe</a>
        </nav>
      </header>

      {/* 2. WEJŚCIA — jedno główne (fiszki), reszta jako ciche odnośniki */}
      <section aria-label="Przygotowanie do egzaminu" className="grid grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-6 md:gap-10 mb-14 items-start">
        {HUB_LINKS.filter((card) => card.primary).map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="group rounded-2xl p-6 sm:p-7 flex flex-col gap-2.5 bg-panel border border-amber/50 hover:border-amber transition-colors duration-200 no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber"
          >
            <h2 className="text-[24px] sm:text-[26px] font-semibold leading-snug text-txt m-0">{card.title}</h2>
            <p className="text-[18px] leading-relaxed text-muted m-0">{card.desc}</p>
            <span className="mt-3 font-mono text-[16px] font-bold inline-flex items-center gap-1.5 self-start bg-amber text-ink rounded-lg px-4 py-2.5">
              {card.action}
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">&rarr;</span>
            </span>
          </Link>
        ))}

        <ul className="list-none m-0 p-0 flex flex-col">
          {HUB_LINKS.filter((card) => !card.primary).map((card) => (
            <li key={card.to} className="border-b border-line last:border-b-0">
              <Link
                to={card.to}
                id={card.anchor}
                className={`group flex flex-col gap-1 py-4 first:pt-1 no-underline scroll-mt-10 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber ${
                  card.anchor && highlightedSection === card.anchor ? highlightRing : ''
                }`}
              >
                <h2 className="text-[19px] font-semibold leading-snug text-txt m-0 group-hover:text-amber transition-colors">
                  {card.title} <span aria-hidden="true" className="font-mono text-[17px] text-muted group-hover:text-amber">&rarr;</span>
                </h2>
                <p className="text-[18px] leading-relaxed text-muted m-0">{card.desc}</p>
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
          <span className="section-aside">Rozdziały 3, 4 i 5</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COMPUTATIONAL_TASKS.map((task) => (
            <Link
              key={task.id}
              to={task.route}
              className="group border border-line bg-panel rounded-2xl p-5 sm:p-6 flex flex-col gap-2 no-underline text-txt hover:border-amber/70 transition-colors"
            >
              <div className="font-mono text-[14px] text-muted">{task.range}</div>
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
        Spis treści · Centrum przygotowań do egzaminu FPTiTI (28 pytań, zadania)
      </Footer>
    </div>
  );
}
