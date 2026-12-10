import React from 'react';

/*
 * Wspólne klocki ściągi — jeden styl dla wszystkich bloków.
 * Zasady typografii:
 *  - cały tekst merytoryczny ma ten sam kolor (text-txt) i rozmiar (17px),
 *  - pogrubiony jest TYLKO termin na początku punktu (prop `term`),
 *  - przygaszony (muted) jest TYLKO opis pomocniczy: legenda symboli we wzorach i podpisy kafelków,
 *  - jedna wyróżniona ramka <Key> na rzeczy „zapamiętaj / uwaga”.
 */

export function BlockHeader({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-10 mb-3 border-b border-line pb-2 font-serif text-[22px] sm:text-[24px] font-semibold leading-snug text-txt">
      {typeof children === 'string' && children.includes(' · ') ? (
        <>
          <span className="font-mono text-[0.8em] font-bold text-amber">{children.split(' · ')[0]}</span>
          <span aria-hidden="true" className="text-muted"> · </span>
          {children.split(' · ').slice(1).join(' · ')}
        </>
      ) : (
        children
      )}
    </h2>
  );
}

interface CardProps {
  /** Numer pytania lub krótki znak (★, SI, Σ…) */
  id: React.ReactNode;
  title: React.ReactNode;
  /** true = TIER 1 (zielony znacznik), w przeciwnym razie żółty */
  tier1?: boolean;
  children: React.ReactNode;
}

export function Card({ id, title, tier1, children }: CardProps) {
  return (
    <section className="border border-line bg-panel rounded-xl px-5 py-4">
      <h3 className="flex items-baseline gap-2.5 mb-3">
        <span
          className={`font-mono font-bold text-on-accent rounded-md px-[7px] py-px text-[15px] whitespace-nowrap ${tier1 ? 'bg-green' : 'bg-amber'}`}
        >
          {id}
        </span>
        <span className="font-semibold text-[20px] leading-snug text-txt">{title}</span>
      </h3>
      <div className="text-[17px] leading-relaxed text-txt">{children}</div>
    </section>
  );
}

/** Lista punktów — jedyny sposób zapisu tekstu opisowego. */
export function Notes({ children }: { children: React.ReactNode }) {
  return <ul className="sciaga-notes space-y-2 my-2 text-[17px] leading-relaxed text-txt">{children}</ul>;
}

/** Pojedynczy punkt. `term` (opcjonalny) to jedyny pogrubiony fragment. */
export function Note({ term, children }: { term?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <li>
      {term && <span className="font-semibold">{term}</span>}
      {term && children ? ': ' : null}
      {children}
    </li>
  );
}

/** Jedna, wspólna ramka „zapamiętaj” (kluczowy fakt, pułapka, ostrzeżenie). */
export function Key({ children, label = 'Zapamiętaj' }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="my-3 rounded-lg border border-amber/35 bg-amber/10 px-3.5 py-2 text-[17px] leading-relaxed text-txt">
      <span className="block font-mono text-[13px] font-bold text-amber mb-0.5">{label}</span>
      {children}
    </div>
  );
}

/** Tabela o jednolitym stylu. */
export function Table({ head, rows }: { head: React.ReactNode[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto my-3">
      <table className="w-full border-collapse text-[16px] leading-snug">
        <thead>
          <tr className="bg-ink2">
            {head.map((h, i) => (
              <th key={i} className="border border-line px-2.5 py-1.5 text-left font-mono text-[13px] font-semibold tracking-wider text-amber">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td
                  key={j}
                  colSpan={r.length < head.length && j === r.length - 1 ? head.length - r.length + 1 : undefined}
                  className={`border border-line px-2.5 py-1.5 align-top ${j === 0 ? 'font-semibold' : ''}`}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Wzór w linii tekstu: m`E_g` → \(E_g\) (renderowany przez MathJax). */
export function m(strings: TemplateStringsArray, ...values: unknown[]) {
  return '\\(' + String.raw(strings, ...values) + '\\)';
}
