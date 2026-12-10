import React from 'react';

/**
 * Oznaczenia treści dodanych na semestr 2027 — pochodzą z modułów uzupełniających
 * dr inż. A. Szymańskiej: „Łącza światłowodowe – tłumienie i dyspersja” (Moduł 1)
 * oraz „Łącza światłowodowe – budżet mocy” (Moduł 2). Podręcznik (luty 2026) się nie zmienił.
 */

export const NEW_2027_TITLE =
  'Nowe od semestru 2027 — z modułów uzupełniających (Moduł 1: tłumienie i dyspersja, Moduł 2: budżet mocy)';

/** Mały znacznik „od 2027” do wstawienia obok tytułu, w linku lub w karcie. */
export function New2027Tag({ className = '' }: { className?: string }) {
  return (
    <span
      title={NEW_2027_TITLE}
      aria-label={NEW_2027_TITLE}
      role="img"
      className={`inline-flex items-center align-middle font-mono text-[13px] font-bold leading-none text-violet border border-violet/50 bg-violet/10 rounded-full px-2 py-[4px] whitespace-nowrap ${className}`}
    >
      Nowe w 2027
    </span>
  );
}

interface New2027BoxProps {
  /** Np. „Moduł 2, rozdz. 4.1”. */
  source: string;
  title: React.ReactNode;
  children: React.ReactNode;
}

/** Ramka z treścią dodaną z modułów uzupełniających. */
export function New2027Box({ source, title, children }: New2027BoxProps) {
  return (
    <div className="rounded-[10px] px-4 py-[14px] my-[18px] border border-violet/40 bg-violet/[0.07]">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <New2027Tag />
        <span className="text-[17px] text-violet font-semibold">{title}</span>
        <span className="font-mono text-[13px] text-muted ml-auto">{source}</span>
      </div>
      <p className="font-mono text-[13px] text-muted mt-0 mb-2">
        Dodane z modułów uzupełniających (M1, M2) – podręcznik bez zmian.
      </p>
      {children}
    </div>
  );
}
