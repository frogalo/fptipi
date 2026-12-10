import { createElement, type ReactNode } from 'react';
import { renderCallout } from './render/callout';
import { extractPipeline, isDisplayFormula, isTableRow, parseTableRow, renderInline } from './render/inline';
import { renderList, type ListItem, type ListRootItem, type ListState } from './render/list';
import { renderTable } from './render/table';
import { parseDirective, renderDirective, renderStandalonePipeline } from './render/visualizers';

export { extractPipeline, renderInline } from './render/inline';
export { renderTable } from './render/table';

const indentOf = (line: string) => line.match(/^\s*/)?.[0].length || 0;

/**
 * Zamienia tekst rozwiązania (uproszczony Markdown) na drzewo Reacta.
 * Parser liniowy: akapity, listy (z podpunktami), tabele, ramki "> ...",
 * nagłówki ##/###, wzory \[...\], schematy toru [A] -> [B] oraz dyrektywy :::viz-...:::.
 */
export function renderContent(text: string): ReactNode {
  if (!text) return null;

  const elements: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: ListState | null = null;
  let callout: string[] = [];
  let table: string[][] = [];

  const flushParagraph = (key: string) => {
    const pText = paragraph.join(' ').trim();
    if (pText) {
      elements.push(
        <p key={key} className="mb-3 text-[17px] leading-relaxed text-txt font-sans">
          {renderInline(pText)}
        </p>
      );
    }
    paragraph = [];
  };

  const flushTable = (key: string) => {
    if (table.length > 0) {
      elements.push(renderTable(table, key, false));
      table = [];
    }
  };

  const flushList = (key: string) => {
    if (list) {
      elements.push(renderList(list, key));
      list = null;
    }
  };

  const flushCallout = (key: string) => {
    if (callout.length > 0) {
      elements.push(renderCallout(callout, key));
      callout = [];
    }
  };

  const flushAll = (key: string) => {
    flushParagraph(`${key}-p`);
    flushList(`${key}-l`);
    flushTable(`${key}-t`);
    flushCallout(`${key}-c`);
  };

  const lastItem = (): ListRootItem | undefined => list?.items[list.items.length - 1];
  const lastSubItem = (): ListItem | undefined => {
    const subs = lastItem()?.subItems;
    return subs && subs.length > 0 ? subs[subs.length - 1] : undefined;
  };

  /** Dodaje pozycję do listy danego typu (zamyka listę innego typu). */
  const pushListItem = (type: 'ul' | 'ol', item: ListRootItem, key: string, start?: number) => {
    if (list && list.type !== type) flushList(key);
    if (!list) list = type === 'ol' ? { type, start, items: [item] } : { type, items: [item] };
    else list.items.push(item);
  };

  // Podtytuł „…:” jest o poziom niżej niż ostatni nagłówek (domyślnie h4 pod h3 karty zadania)
  let subLevel: 4 | 5 = 4;
  text.split('\n').forEach((line, lineIdx) => {
    const trimmed = line.trim();
    const k = `line-${lineIdx}`;

    if (!trimmed) {
      flushAll(k);
      return;
    }

    // Dyrektywy wizualizacji (:::viz-...)
    if (trimmed.startsWith(':::')) {
      flushAll(k);
      const viz = renderDirective(parseDirective(trimmed), lineIdx);
      if (viz) elements.push(viz);
      return;
    }

    // Samodzielny schemat toru
    const standalonePipe = extractPipeline(trimmed);
    if (
      standalonePipe &&
      (trimmed.startsWith('`[') || trimmed.startsWith('[') || trimmed.includes('--->') || trimmed.includes('-->'))
    ) {
      flushAll(k);
      elements.push(renderStandalonePipeline(standalonePipe, lineIdx));
      return;
    }

    // Ramka (> ...)
    if (trimmed.startsWith('>')) {
      flushParagraph(`${k}-p`);
      flushList(`${k}-l`);
      flushTable(`${k}-t`);
      callout.push(trimmed.replace(/^>\s?/, ''));
      return;
    }
    flushCallout(`${k}-c`);

    if (trimmed === '---') {
      flushAll(k);
      elements.push(<hr key={`hr-${lineIdx}`} className="border-t border-line my-5" />);
      return;
    }

    // Wiersz tabeli
    if (isTableRow(trimmed)) {
      flushParagraph(`${k}-p`);
      flushList(`${k}-l`);
      flushCallout(`${k}-c`);
      table.push(parseTableRow(trimmed));
      return;
    }
    flushTable(`${k}-t`);

    if (trimmed.startsWith('## ')) {
      flushAll(k);
      subLevel = 4;
      elements.push(
        <div key={`h2-${lineIdx}`} className="mt-7 mb-3.5 pt-1">
          <div className="bg-ink2/60 px-3.5 py-2 rounded-lg">
            <h3 className="text-[18px] sm:text-[18px] font-bold text-txt font-sans tracking-tight">
              {renderInline(trimmed.replace(/^##\s+/, ''))}
            </h3>
          </div>
        </div>
      );
      return;
    }

    if (trimmed.startsWith('### ')) {
      flushAll(k);
      subLevel = 5;
      elements.push(
        <h4
          key={`h3-${lineIdx}`}
          className="text-[17px] text-amber-soft font-semibold mt-5 mb-2 font-sans tracking-wide pb-1 border-b border-line/50"
        >
          {renderInline(trimmed.replace(/^###\s+/, ''))}
        </h4>
      );
      return;
    }

    // Wzór blokowy \[...\] – w liście dołączany do ostatniej pozycji
    if (isDisplayFormula(trimmed)) {
      const target = lastSubItem() ?? lastItem();
      if (target) {
        target.formula = trimmed;
      } else {
        flushAll(k);
        elements.push(
          <div
            key={`formula-${lineIdx}`}
            className="my-3 py-2.5 px-4 bg-ink2/80 rounded-xl border border-line text-center overflow-x-auto shadow-inner text-[17px]"
          >
            {renderInline(trimmed)}
          </div>
        );
      }
      return;
    }

    // Krótki podtytuł zakończony dwukropkiem
    if (
      trimmed.endsWith(':') &&
      trimmed.length < 80 &&
      !trimmed.startsWith('-') &&
      !trimmed.startsWith('•') &&
      !trimmed.startsWith('*') &&
      !/^\d+\./.test(trimmed)
    ) {
      flushAll(k);
      elements.push(
        createElement(
          `h${subLevel}`,
          { key: `subh-${lineIdx}`, className: 'text-[16px] font-semibold text-txt mt-3.5 mb-1.5 font-sans' },
          renderInline(trimmed)
        )
      );
      return;
    }

    // Punktor (-, •, *)
    if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
      flushParagraph(`${k}-p`);
      flushTable(`${k}-t`);
      const cleaned = trimmed.replace(/^[-•*]\s+/, '');
      const pipe = extractPipeline(cleaned);
      const item: ListItem = { content: pipe?.title || cleaned, pipeline: pipe?.pipeline, pipelineTitle: pipe?.title };

      const parent = lastItem();
      if (indentOf(line) >= 2 && parent) {
        (parent.subItems ??= []).push(item);
        return;
      }
      pushListItem('ul', item, `${k}-l`);
      return;
    }

    // Pozycja numerowana (1. / 1))
    const numMatch = trimmed.match(/^(\d+)[.)]\s+(.*)/);
    if (numMatch && !trimmed.startsWith('##')) {
      flushParagraph(`${k}-p`);
      flushTable(`${k}-t`);
      const content = numMatch[2];

      const parent = lastItem();
      if (indentOf(line) >= 2 && parent) {
        (parent.subItems ??= []).push({ content });
        return;
      }
      pushListItem('ol', { content }, `${k}-l`, parseInt(numMatch[1], 10));
      return;
    }

    // Kontynuacja poprzedniej pozycji listy
    const item = lastItem();
    if (item) {
      const sub = indentOf(line) >= 2 ? lastSubItem() : undefined;
      const target = sub ?? item;
      const contPipe = extractPipeline(trimmed);
      if (contPipe) {
        target.pipeline = contPipe.pipeline;
        target.pipelineTitle = target.content;
      } else {
        target.content += ' ' + trimmed;
      }
      return;
    }

    paragraph.push(trimmed);
  });

  flushAll('final');

  return <div className="space-y-1 font-sans">{elements}</div>;
}
