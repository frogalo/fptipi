import { describe, expect, it } from 'vitest';
import { renderMarkdownToSafeHtml } from './markdown';

describe('renderMarkdownToSafeHtml', () => {
  it('renders basic markdown', () => {
    const html = renderMarkdownToSafeHtml('**bold** and *italic*\n\n- item');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>italic</em>');
    expect(html).toContain('<li>item</li>');
  });

  it('returns empty string for empty input', () => {
    expect(renderMarkdownToSafeHtml('')).toBe('');
  });

  describe('XSS protection', () => {
    it.each([
      ['<img src=x onerror="alert(1)">', 'onerror'],
      ['<script>alert(1)</script>', '<script'],
      ['[click](javascript:alert(1))', 'javascript:'],
      ['<a href="javascript:alert(1)">x</a>', 'javascript:'],
      ['<iframe src="https://evil.example"></iframe>', '<iframe'],
      ['<div style="position:fixed">x</div>', 'style='],
      ['<svg><script>alert(1)</script></svg>', '<script'],
    ])('strips dangerous markup: %s', (input, forbidden) => {
      expect(renderMarkdownToSafeHtml(input).toLowerCase()).not.toContain(forbidden);
    });

    it('does not let HTML hide inside math delimiters', () => {
      const html = renderMarkdownToSafeHtml('$<img src=x onerror=alert(1)>$');
      expect(html).not.toMatch(/<img/i);
      expect(html).toContain('&lt;img');
    });

    it('opens links in a new tab without opener access', () => {
      const html = renderMarkdownToSafeHtml('[docs](https://example.com)');
      expect(html).toContain('href="https://example.com"');
      expect(html).toContain('target="_blank"');
      expect(html).toContain('rel="noopener noreferrer nofollow"');
    });
  });

  describe('LaTeX preservation', () => {
    it('keeps underscores inside inline math (no <em>)', () => {
      const html = renderMarkdownToSafeHtml('Wzór $a_1 + b_1$ oraz $c_2$');
      expect(html).toContain('$a_1 + b_1$');
      expect(html).not.toContain('<em>');
    });

    it('keeps display math intact', () => {
      const html = renderMarkdownToSafeHtml('$$\\frac{a}{b} * c * d$$');
      expect(html).toContain('$$\\frac{a}{b} * c * d$$');
    });

    it('keeps \\( \\) and \\[ \\] delimiters', () => {
      const html = renderMarkdownToSafeHtml('\\(x_1\\) i \\[y_2\\]');
      expect(html).toContain('\\(x_1\\)');
      expect(html).toContain('\\[y_2\\]');
    });

    it('escapes comparison operators inside math as text', () => {
      const html = renderMarkdownToSafeHtml('$a < b > c$');
      const div = document.createElement('div');
      div.innerHTML = html;
      expect(div.textContent).toContain('$a < b > c$');
    });
  });
});
