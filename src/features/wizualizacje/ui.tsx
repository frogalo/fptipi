import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { New2027Tag } from '@/components/New2027';

/**
 * Wspólny zestaw UI dla wszystkich stron /wizualizacje/*.
 * Każda wizualizacja = <VizCard> z: tytułem, źródłem w podręczniku, krótkim wstępem,
 * suwakami <VizSlider> w <VizControls>, wykresem SVG (kolory serii: VIZ_COLORS),
 * legendą <VizLegend> i (opcjonalnie) tabelą odczytu <VizReadout> + przypisem <VizNote>.
 */

/** Kolory serii (zweryfikowana paleta kategoryczna; wartości light/dark w globals.css → .viz-root). */
export const VIZ_COLORS = ['var(--viz-1)', 'var(--viz-2)', 'var(--viz-3)', 'var(--viz-4)', 'var(--viz-5)', 'var(--viz-6)'] as const;

/** Kolory „osi i tekstu” wykresu SVG — zawsze tokeny tekstu, nigdy kolor serii. */
export const VIZ_AXIS = {
  grid: 'var(--color-line)',
  text: 'var(--color-muted)',
  strong: 'var(--color-txt)',
  surface: 'var(--color-panel)',
} as const;

export const VIZ_PAGES: { to: string; label: string; chapter: string }[] = [
  { to: '/wizualizacje/fale_em', label: 'Fale EM i propagacja', chapter: 'rozdz. 2–3' },
  { to: '/wizualizacje/technika_swiatlowodowa', label: 'Technika światłowodowa', chapter: 'rozdz. 4–5' },
  { to: '/wizualizacje/elementy_polprzewodnikowe', label: 'Półprzewodniki i tranzystory', chapter: 'rozdz. 6–7' },
  { to: '/wizualizacje/nosniki_danych', label: 'Nośniki danych', chapter: 'rozdz. 8–9' },
];

/** Nagłówek strony wizualizacji + przełącznik między stronami. */
export function VizPageHeader({ title, lede }: { title: string; lede: React.ReactNode }) {
  const { pathname } = useLocation();
  return (
    <header className="page-header">
      <h1 className="page-title">{title}</h1>
      <p className="page-lede">{lede}</p>
      <nav aria-label="Wizualizacje" className="toc-chips mt-5">
        {VIZ_PAGES.map((p) => {
          const active = p.to === pathname;
          return (
            <Link
              key={p.to}
              to={p.to}
              aria-current={active ? 'page' : undefined}
              className={`font-mono text-[14px] no-underline border px-3 py-1.5 rounded-full transition-colors ${
                active ? 'border-amber text-amber' : 'border-line text-muted hover:border-amber/60 hover:text-txt'
              }`}
            >
              {p.label} <span className="text-muted">· {p.chapter}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

/** Spis wizualizacji na stronie (kotwice do kart). */
export function VizToc({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav className="toc-chips my-[18px] mb-[26px]" aria-label="Na tej stronie">
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} className="font-mono text-[15px] text-txt no-underline border border-line bg-panel px-3 py-2 rounded-full hover:border-amber hover:text-amber transition-colors">
          {i.label}
        </a>
      ))}
    </nav>
  );
}

interface VizCardProps {
  id: string;
  title: string;
  /** Np. „Podręcznik, rozdz. 4.3, rys. 4.6” — skąd pochodzi model. */
  source: string;
  intro?: React.ReactNode;
  isNew2027?: boolean;
  children: React.ReactNode;
}

export function VizCard({ id, title, source, intro, isNew2027, children }: VizCardProps) {
  return (
    <section id={id} className="viz-root border border-line bg-panel rounded-2xl px-4 sm:px-6 py-5 mb-8 scroll-mt-8">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-1">
        <h2 className="text-[21px] font-semibold m-0 leading-snug">{title}</h2>
        {isNew2027 && <New2027Tag />}
        <span className="font-mono text-[13px] text-muted ml-auto">{source}</span>
      </div>
      {intro && <div className="text-[16px] text-muted mb-4 leading-relaxed">{intro}</div>}
      {children}
    </section>
  );
}

export function VizControls({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-3 mb-4 text-[15px]">{children}</div>;
}

interface VizSliderProps {
  label: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  /** Sformatowana wartość wyświetlana obok etykiety (domyślnie liczba w formacie pl-PL). */
  display?: React.ReactNode;
}

export function VizSlider({ label, value, min, max, step, onChange, display }: VizSliderProps) {
  return (
    <label className="flex flex-col gap-1">
      <span>
        {label}: <b className="font-mono">{display ?? value.toLocaleString('pl-PL')}</b>
      </span>
      <input
        type="range"
        className="viz-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

/** Przełącznik kilku opcji (np. profil skokowy / gradientowy). */
export function VizToggle<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`font-mono text-[14px] px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
            value === o.value ? 'border-amber text-amber bg-amber/10' : 'border-line text-muted hover:text-txt'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function VizLegend({ items }: { items: { name: React.ReactNode; color: string; dashed?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 mb-2 text-[14px] list-none p-0" aria-label="Legenda">
      {items.map((s, i) => (
        <li key={i} className="flex items-center gap-2">
          <span
            className="inline-block w-5 h-0 rounded"
            style={{ borderTop: `3px ${s.dashed ? 'dashed' : 'solid'} ${s.color}` }}
          />
          {s.name}
        </li>
      ))}
    </ul>
  );
}

/** Ramka na wykres SVG: pełna szerokość, przewijanie w poziomie na wąskich ekranach. */
export function VizFigure({ children, caption }: { children: React.ReactNode; caption?: React.ReactNode }) {
  return (
    <figure className="m-0">
      <div className="w-full overflow-x-auto rounded-lg bg-ink2/50 border border-line/60 p-2">{children}</div>
      <div className="md:hidden font-mono text-[12px] text-muted mt-1 text-right select-none" aria-hidden="true">
        ↔ Przesuń wykres w bok
      </div>
      {caption && <figcaption className="font-mono text-[13px] text-muted mt-2">{caption}</figcaption>}
    </figure>
  );
}

export function VizReadout({ head, rows }: { head: React.ReactNode[]; rows: React.ReactNode[][] }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full border-collapse text-[15px]">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} className="border border-line px-2.5 py-1.5 text-left font-mono text-[13px] text-amber-soft bg-ink2">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className="border border-line px-2.5 py-1.5">{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function VizNote({ children }: { children: React.ReactNode }) {
  return <p className="text-[14px] text-muted mt-3 mb-0">{children}</p>;
}

/**
 * Obsługa klawiatury dla wykresów z kursorem odczytu:
 * strzałki ←/→ (lub ↑/↓ dla osi pionowej) przesuwają punkt o 1/50 zakresu (Shift ×5), Home/End na krańce.
 */
export function makeChartKeyHandler(
  min: number,
  max: number,
  current: number,
  onChange: (next: number) => void,
  opts?: { step?: number; vertical?: boolean; round?: (v: number) => number },
) {
  return (e: React.KeyboardEvent<SVGElement>) => {
    const prevKey = opts?.vertical ? 'ArrowDown' : 'ArrowLeft';
    const nextKey = opts?.vertical ? 'ArrowUp' : 'ArrowRight';
    if (e.key !== prevKey && e.key !== nextKey && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const round = opts?.round ?? ((v: number) => v);
    if (e.key === 'Home') {
      onChange(round(min));
      return;
    }
    if (e.key === 'End') {
      onChange(round(max));
      return;
    }
    const dir = e.key === nextKey ? 1 : -1;
    const baseStep = opts?.step ?? (max - min) / 50;
    const next = Math.min(max, Math.max(min, current + dir * baseStep * (e.shiftKey ? 5 : 1)));
    onChange(round(next));
  };
}
