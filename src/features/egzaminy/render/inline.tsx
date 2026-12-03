import type { ReactNode } from 'react';

/** Wyciąga schemat toru w postaci `[ A ] ---> [ B ]` z linii tekstu. */
export function extractPipeline(str: string): { pipeline: string; title?: string } | null {
  const match = str.match(/(?:`?)((\[[^\]]+\]\s*(?:--->|-->|->)\s*)+\[[^\]]+\])(?:`?)/);
  if (!match) return null;
  const before = str.substring(0, match.index).trim();
  return { pipeline: match[1], title: before || undefined };
}

/** Renderuje **pogrubienia** i `kod` w zwykłym tekście. */
export function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*.*?\*\*|`.*?`)/g).map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="text-txt font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="font-mono text-[15px] bg-ink px-1.5 py-0.5 rounded text-amber-soft border border-line">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

/** Czy linia jest wierszem tabeli Markdown (| a | b |). */
export function isTableRow(trimmed: string): boolean {
  return trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('|', 1);
}

export function parseTableRow(trimmed: string): string[] {
  return trimmed
    .slice(1, -1)
    .split('|')
    .map((c) => c.trim());
}

export function isDisplayFormula(trimmed: string): boolean {
  return trimmed.startsWith('\\[') && trimmed.endsWith('\\]');
}
