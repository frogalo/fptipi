import type { ReactNode } from 'react';
import { renderInline } from './inline';

/** Renderuje tabelę Markdown (pierwszy wiersz = nagłówek, opcjonalny separator |---|). */
export function renderTable(tableRows: string[][], key: string, isInsideCallout = false): ReactNode {
  if (tableRows.length === 0) return null;
  const headerRow = tableRows[0];
  let bodyRows = tableRows.slice(1);
  if (bodyRows.length > 0 && bodyRows[0].every((cell) => /^[:\s-]+$/.test(cell))) {
    bodyRows = bodyRows.slice(1);
  }

  const containerClasses = isInsideCallout
    ? 'my-3.5 overflow-x-auto rounded-xl border border-amber/30 bg-ink2/95 shadow-sm'
    : 'my-5 overflow-x-auto rounded-xl border border-line bg-panel2/50 shadow-sm';

  return (
    <div key={key} className={containerClasses}>
      <table className="w-full text-left border-collapse text-[15px] sm:text-[16px]">
        <thead>
          <tr className="border-b border-line bg-ink/90">
            {headerRow.map((cell, cIdx) => (
              <th
                key={cIdx}
                className="py-2.5 px-3.5 font-mono text-[14px] font-bold uppercase tracking-wider text-amber border-r border-line/40 last:border-r-0"
              >
                {renderInline(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line/40 font-sans">
          {bodyRows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-amber/5 transition-colors">
              {row.map((cell, cIdx) => (
                <td key={cIdx} className="py-2.5 px-3.5 text-txt leading-relaxed border-r border-line/30 last:border-r-0">
                  {renderInline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
