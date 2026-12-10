import React, { createContext, useContext, useEffect, useId, useState } from 'react';

/**
 * Tryb ćwiczeń dla stron z zadaniami: treść zadania i dane są widoczne od razu,
 * wzory, obliczenia i odpowiedź dopiero po „Pokaż rozwiązanie”.
 * Ukryta treść zostaje w DOM (atrybut hidden), więc MathJax składa ją od razu
 * i wyszukiwarka/kotwice nadal działają.
 */

interface SolutionsState {
  /** Licznik zmian globalnego przełącznika + jego kierunek. */
  signal: { open: boolean; n: number };
  setAll: (open: boolean) => void;
}

const SolutionsContext = createContext<SolutionsState | null>(null);

export function SolutionsProvider({ children }: { children: React.ReactNode }) {
  const [signal, setSignal] = useState({ open: false, n: 0 });
  const setAll = (open: boolean) => setSignal((s) => ({ open, n: s.n + 1 }));
  return <SolutionsContext.Provider value={{ signal, setAll }}>{children}</SolutionsContext.Provider>;
}

/** Pasek nad zadaniami: odsłania lub chowa wszystkie rozwiązania naraz. */
export function SolutionsToolbar() {
  const ctx = useContext(SolutionsContext);
  if (!ctx) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-6 font-mono text-[15px]">
      <span className="text-muted">Najpierw spróbuj rozwiązać samodzielnie — rozwiązania są schowane.</span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => ctx.setAll(true)}
          className="min-h-11 px-3 rounded-lg border border-line bg-panel text-txt hover:border-amber hover:text-amber transition-colors cursor-pointer"
        >
          Pokaż wszystkie
        </button>
        <button
          type="button"
          onClick={() => ctx.setAll(false)}
          className="min-h-11 px-3 rounded-lg border border-line bg-panel text-txt hover:border-amber hover:text-amber transition-colors cursor-pointer"
        >
          Ukryj wszystkie
        </button>
      </div>
    </div>
  );
}

export function Solution({ children }: { children: React.ReactNode }) {
  const ctx = useContext(SolutionsContext);
  const [open, setOpen] = useState(false);
  const id = useId();

  useEffect(() => {
    if (ctx && ctx.signal.n > 0) setOpen(ctx.signal.open);
  }, [ctx?.signal]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        className="mt-4 min-h-11 px-4 rounded-lg border border-amber/40 text-amber font-mono text-[15px] font-bold hover:border-amber hover:bg-amber/10 transition-colors cursor-pointer"
      >
        {open ? 'Ukryj rozwiązanie ▴' : 'Pokaż rozwiązanie ▾'}
      </button>
      <div id={id} hidden={!open}>
        {children}
      </div>
    </>
  );
}
