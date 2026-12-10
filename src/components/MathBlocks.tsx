import React, { useRef, useState } from 'react';
import { typesetMathJax } from '@/utils/mathjax';

interface FormulaProps {
  tex: string;
  tag?: string;
}

export function Formula({ tex, tag }: FormulaProps) {
  return (
    <div className="formula block bg-ink2 rounded-lg px-4 py-2.5 my-3 text-[17px] overflow-x-auto overflow-y-hidden font-sans relative">
      {tag && <span className="tag absolute top-2 right-3 text-sm text-muted font-mono">{tag}</span>}
      {`\\[${tex}\\]`}
    </div>
  );
}

interface ExplanationProps {
  children: React.ReactNode;
}

export function Explanation({ children }: ExplanationProps) {
  return (
    <div className="block rounded-lg bg-ink2/60 px-4 py-2.5 my-3 text-[17px] text-muted-more font-sans">
      {children}
    </div>
  );
}

interface SymbolProps {
  symbol: string;
  desc: React.ReactNode;
}

export function Symbol({ symbol, desc }: SymbolProps) {
  return (
    <div className="flex gap-2 items-baseline ml-4 my-1 text-[17px] font-sans">
      <span className="font-semibold text-green whitespace-nowrap">{`\\(${symbol}\\)`}</span>
      <span className="text-muted-more">— {desc}</span>
    </div>
  );
}

interface ConceptProps {
  title?: React.ReactNode;
  children: React.ReactNode;
}

export function Concept({ title, children }: ConceptProps) {
  return (
    <div className="concept block border-t border-line pt-4 mt-4 first:border-t-0 first:pt-1 first:mt-2">
      {title && (
        <div className="font-mono text-[14px] font-bold text-violet tracking-wider uppercase mb-2 px-0.5">
          {title}
        </div>
      )}
      <div className="flex flex-col gap-1">
        {children}
      </div>
    </div>
  );
}

interface ConclusionProps {
  title?: string;
  children: React.ReactNode;
}

export function Conclusion({ title = "Wnioski", children }: ConclusionProps) {
  return (
 <div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-green-dim/10 border-green-dim">
      <span className="font-mono text-[14px] font-bold block mb-2">{title}</span>
      <div className="text-[17px]">{children}</div>
    </div>
  );
}

interface BookAdditionProps {
  title: string;
  children: React.ReactNode;
}

export function BookAddition({ title, children }: BookAdditionProps) {
  return (
 <div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-blue/10 border-[#34465f]">
      <span className="font-mono text-[14px] font-bold block mb-2">{title}</span>
      <div className="text-[17px]">{children}</div>
    </div>
  );
}

interface TipProps {
  title?: React.ReactNode;
  badge?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function Tip({
  title = "Wskazówka egzaminacyjna",
  badge,
  defaultOpen = false,
  children,
}: TipProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const tipRef = useRef<HTMLDivElement>(null);

  const handleToggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      setTimeout(() => {
        typesetMathJax(tipRef.current);
      }, 50);
    }
  };

  return (
    <div ref={tipRef} className="rounded-[10px] my-2 border border-amber/30 bg-amber/10 overflow-hidden transition-all">
      <button
        type="button"
        onClick={handleToggle}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-amber/15 transition-colors cursor-pointer select-none"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-amber text-sm shrink-0">💡</span>
          <span className="font-mono text-[14px] text-amber font-bold truncate">
            {title}
          </span>
          {badge && (
            <span className="font-mono text-[13px] uppercase px-1.5 py-0.5 rounded bg-amber/20 text-amber-soft border border-amber/30 shrink-0">
              {badge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="font-mono text-[13px] text-amber-soft hover:text-amber font-medium">
            {isOpen ? 'Ukryj wskazówkę' : 'Pokaż wskazówkę'}
          </span>
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
            className={`text-amber transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </button>

      {isOpen && (
        <div className="px-4 pb-3.5 pt-1 text-[16px] text-txt/90 leading-relaxed border-t border-amber/20 animate-fadeIn">
          {children}
        </div>
      )}
    </div>
  );
}

