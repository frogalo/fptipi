import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { extractPipeline, renderContent } from './examRenderContent';

const html = (text: string) => render(<>{renderContent(text)}</>).container;

describe('renderContent', () => {
  it('returns null for empty input', () => {
    expect(renderContent('')).toBeNull();
  });

  it('renders paragraphs with inline bold and code', () => {
    const c = html('Zwykły **ważny** tekst z `kodem`');
    expect(c.querySelector('p strong')?.textContent).toBe('ważny');
    expect(c.querySelector('p code')?.textContent).toBe('kodem');
  });

  it('renders headings', () => {
    const c = html('## Rozdział\n### Podrozdział\nKrótki podtytuł:');
    expect(c.querySelector('h3')?.textContent).toBe('Rozdział');
    expect(c.querySelector('h4')?.textContent).toBe('Podrozdział');
    expect(c.querySelector('h5')?.textContent).toBe('Krótki podtytuł:');
  });

  it('builds bullet lists with sub-items and attached formulas', () => {
    const c = html('- pierwszy\n  - pod\n\\[x^2\\]\n- drugi\ncontinued');
    const items = c.querySelectorAll('ul.space-y-3 > li');
    expect(items).toHaveLength(2);
    expect(items[0].querySelector('ul li')?.textContent).toContain('pod');
    expect(items[0].querySelector('ul li')?.textContent).toContain('\\[x^2\\]');
    expect(items[1].textContent).toContain('drugi continued');
  });

  it('numbers ordered lists from the given start', () => {
    const c = html('3. trzy\n4. cztery');
    expect(c.querySelector('ol')?.textContent).toMatch(/3\..*trzy.*4\..*cztery/);
  });

  it('switches list type between ul and ol', () => {
    const c = html('- a\n1. b');
    expect(c.querySelectorAll('ul.space-y-3')).toHaveLength(1);
    expect(c.querySelectorAll('ol')).toHaveLength(1);
  });

  it('renders markdown tables and skips the separator row', () => {
    const c = html('| A | B |\n|---|---|\n| 1 | 2 |');
    expect(c.querySelectorAll('th')).toHaveLength(2);
    expect(c.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('renders callouts with a custom title', () => {
    const c = html('> **Uwaga:**\n> treść ramki\n> - punkt');
    expect(c.textContent).toContain('Uwaga');
    expect(c.textContent).toContain('treść ramki');
    expect(c.textContent).toContain('punkt');
  });

  it('uses the default callout title for single-line callouts', () => {
    expect(html('> tylko jedna linia').textContent).toContain('Ważne / Do zapamiętania');
  });

  it('renders display formulas outside lists', () => {
    const c = html('\\[E = mc^2\\]');
    expect(c.textContent).toContain('\\[E = mc^2\\]');
  });

  it('renders a horizontal rule', () => {
    expect(html('a\n---\nb').querySelector('hr')).not.toBeNull();
  });

  it('ignores unknown viz directives', () => {
    expect(html(':::viz-unknown:::').textContent).toBe('');
  });
});

describe('extractPipeline', () => {
  it('extracts pipeline and title', () => {
    expect(extractPipeline('Tor: [Laser] --> [Włókno] -> [Detektor]')).toEqual({
      pipeline: '[Laser] --> [Włókno] -> [Detektor]',
      title: 'Tor:',
    });
    expect(extractPipeline('brak schematu')).toBeNull();
  });
});

describe('exam data', () => {
  const exams = import.meta.glob<Record<string, unknown>>('/src/data/exams/*.json', { eager: true, import: 'default' });
  const assets = new Set(Object.keys(import.meta.glob('/src/assets/*')).map((p) => p.split('/').pop()));
  const files = Object.entries(exams).filter(([p]) => !p.endsWith('template.json'));

  it.each(files)('%s renders without throwing', (_, data) => {
    const walk = (v: unknown): void => {
      if (typeof v === 'string') render(<>{renderContent(v)}</>);
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    expect(() => walk(data)).not.toThrow();
  });

  it.each(files)('%s chart images exist in assets', (_, data) => {
    // Tylko wykresy w zadaniach; skany arkuszy (pole "image" na górze pliku) są opcjonalne
    const charts = [...JSON.stringify(data.tasks ?? []).matchAll(/"image":\s*"([^"]+)"/g)].map((m) => m[1]);
    expect(charts.filter((img) => !assets.has(img))).toEqual([]);
  });
});
