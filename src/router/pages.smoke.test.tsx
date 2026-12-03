import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/utils/mathjax', () => ({ typesetMathJax: vi.fn(() => Promise.resolve()), hasLatex: () => false }));
vi.mock('@/lib/supabaseClient', () => ({ isSupabaseConfigured: false, supabase: {} }));

// Każda strona musi się wyrenderować bez wyjątku (np. brakujący import obrazka → ReferenceError)
const pages = import.meta.glob<{ default: ComponentType }>([
  '/src/pages/**/*.tsx',
  '!/src/pages/**/*.test.tsx',
  '!/src/pages/**/ui.tsx',
]);

describe('page smoke tests', () => {
  it.each(Object.keys(pages))('%s renders', async (path) => {
    const { default: Page } = await pages[path]();
    const { container } = render(
      <MemoryRouter>
        <Page />
      </MemoryRouter>
    );
    expect(container.innerHTML.length).toBeGreaterThan(0);
  });
});
