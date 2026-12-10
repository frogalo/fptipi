import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { typesetMathJax } from './mathjax';

describe('typesetMathJax', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    delete (window as any).MathJax;
  });

  afterEach(() => {
    delete (window as any).MathJax;
  });

  it('scopes typesetting to the passed root element and is idempotent once rendered', async () => {
    const root = document.createElement('div');
    root.textContent = 'Wzór \\(E = mc^2\\)';
    document.body.appendChild(root);

    const typesetClear = vi.fn();
    const typesetPromise = vi.fn(async (els: HTMLElement[]) => {
      for (const el of els) {
        const mjx = document.createElement('mjx-container');
        mjx.textContent = 'E = mc²';
        el.innerHTML = '';
        el.appendChild(mjx);
      }
    });

    (window as any).MathJax = {
      typesetClear,
      typesetPromise,
      startup: { promise: Promise.resolve() },
    };

    // Concurrent calls (like React StrictMode double-mount) coalesce into a single pass
    await Promise.all([typesetMathJax(root), typesetMathJax(root)]);
    expect(typesetPromise).toHaveBeenCalledTimes(1);
    expect(typesetPromise).toHaveBeenCalledWith([root]);

    // Subsequent call after MathJax already replaced raw TeX is a no-op
    await typesetMathJax(root);
    expect(typesetPromise).toHaveBeenCalledTimes(1);
  });

  it('defaults to <main id="main"> when no element is passed', async () => {
    const main = document.createElement('main');
    main.id = 'main';
    main.textContent = 'Wzór \\[a^2 + b^2 = c^2\\]';
    document.body.appendChild(main);

    const typesetPromise = vi.fn(async () => {});
    (window as any).MathJax = {
      typesetPromise,
      startup: { promise: Promise.resolve() },
    };

    await typesetMathJax();
    expect(typesetPromise).toHaveBeenCalledTimes(1);
    expect(typesetPromise).toHaveBeenCalledWith([main]);
  });
});
