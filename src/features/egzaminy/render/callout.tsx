import type { ReactNode } from 'react';
import { isDisplayFormula, isTableRow, parseTableRow, renderInline } from './inline';
import { renderTable } from './table';

function parseTitle(lines: string[]): { title: ReactNode; content: string[] } {
  const firstLine = lines[0].trim();
  const isTitle =
    firstLine.startsWith('💡') ||
    (firstLine.startsWith('**') && firstLine.endsWith('**')) ||
    /^(\*\*|💡).*?:?\s*$/.test(firstLine);

  if (!isTitle || lines.length <= 1) return { title: 'Ważne / Do zapamiętania', content: lines };

  const rawTitle = firstLine
    .replace(/^💡\s*/, '')
    .replace(/^\*\*/, '')
    .replace(/\*\*:?$/, '')
    .replace(/:$/, '')
    .trim();

  return {
    title: (
      <span className="flex items-center gap-1.5">
        <span className="text-amber text-[15px]">💡</span>
        <span>{rawTitle}</span>
      </span>
    ),
    content: lines.slice(1),
  };
}

/** Renderuje ramkę "> ..." (wyróżnienie) z akapitami, tabelami, wzorami i myślnikami. */
export function renderCallout(lines: string[], key: string): ReactNode {
  const { title, content } = parseTitle(lines);
  const children: ReactNode[] = [];
  let tableRows: string[][] = [];
  let paragraph: string[] = [];

  const flushParagraph = (k: string) => {
    const text = paragraph.join(' ').trim();
    if (text) {
      children.push(
        <p key={k} className="text-[16px] leading-relaxed">
          {renderInline(text)}
        </p>
      );
    }
    paragraph = [];
  };

  const flushTable = (k: string) => {
    if (tableRows.length > 0) {
      children.push(renderTable(tableRows, k, true));
      tableRows = [];
    }
  };

  content.forEach((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph(`${key}-p-${i}`);
      flushTable(`${key}-t-${i}`);
      return;
    }

    if (isTableRow(trimmed)) {
      flushParagraph(`${key}-p-${i}`);
      tableRows.push(parseTableRow(trimmed));
      return;
    }
    flushTable(`${key}-t-${i}`);

    if (isDisplayFormula(trimmed)) {
      flushParagraph(`${key}-p-${i}`);
      children.push(
        <div key={`${key}-math-${i}`} className="my-2.5 text-center overflow-x-auto text-[17px]">
          {renderInline(trimmed)}
        </div>
      );
      return;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      flushParagraph(`${key}-p-${i}`);
      children.push(
        <div key={`${key}-li-${i}`} className="flex items-start gap-2 text-[16px]">
          <span className="text-amber-soft font-mono font-bold select-none shrink-0 mt-0.5">–</span>
          <div className="flex-1 text-txt/95 leading-relaxed">{renderInline(trimmed.slice(2))}</div>
        </div>
      );
      return;
    }

    paragraph.push(trimmed);
  });

  flushParagraph(`${key}-p-end`);
  flushTable(`${key}-t-end`);

  return (
    <div key={key} className="my-4 rounded-xl border border-amber/35 bg-amber/5 px-4 py-3.5 text-[16px] leading-relaxed">
      <div className="text-[13px] font-mono uppercase tracking-wider text-amber font-semibold mb-2.5 pb-1 border-b border-amber/20">
        {title}
      </div>
      <div className="space-y-2 text-txt font-sans">{children}</div>
    </div>
  );
}
