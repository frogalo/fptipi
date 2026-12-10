import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ForumSection from './ForumSection';

// Bez zmiennych VITE_SUPABASE_* forum działa w trybie offline (localStorage)
vi.mock('@/lib/supabaseClient', () => ({ isSupabaseConfigured: false, supabase: {} }));
vi.mock('@/utils/mathjax', () => ({ typesetMathJax: vi.fn(), hasLatex: () => false }));

describe('ForumSection (offline mode)', () => {
  beforeEach(() => localStorage.clear());

  it('shows empty state, adds a tip and likes it', async () => {
    render(<ForumSection />);
    expect(await screen.findByText('Nie ma jeszcze porad')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Dodaj poradę' }));
    fireEvent.change(screen.getByPlaceholderText(/Skrót myślowy/), { target: { value: 'Moja porada' } });
    fireEvent.change(screen.getByLabelText(/Treść/), {
      target: { value: '**Ważne** <img src=x onerror=alert(1)>' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Opublikuj poradę' }));

    const title = await screen.findByRole('heading', { name: 'Moja porada' });
    const card = title.closest('article')!;
    expect(card.querySelector('strong')?.textContent).toBe('Ważne');
    expect(card.innerHTML).not.toMatch(/onerror/i);

    const like = screen.getByRole('button', { name: /^0$/ });
    fireEvent.click(like);
    await waitFor(() => expect(like).toHaveAttribute('aria-pressed', 'true'));
    expect(like).toHaveTextContent('1');
    expect(JSON.parse(localStorage.getItem('fptiti_user_liked_tips')!)).toHaveLength(1);
  });

  it('adds a comment to a tip', async () => {
    render(<ForumSection />);
    await screen.findByText('Nie ma jeszcze porad');
    fireEvent.click(screen.getByRole('button', { name: 'Dodaj poradę' }));
    fireEvent.change(screen.getByPlaceholderText(/Skrót myślowy/), { target: { value: 'Post' } });
    fireEvent.change(screen.getByLabelText(/Treść/), { target: { value: 'treść' } });
    fireEvent.click(screen.getByRole('button', { name: 'Opublikuj poradę' }));
    await screen.findByRole('heading', { name: 'Post' });

    fireEvent.click(screen.getByRole('button', { name: /Komentarze/ }));
    fireEvent.change(await screen.findByLabelText('Treść komentarza'), { target: { value: 'Super!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Opublikuj komentarz' }));

    expect(await screen.findByText('Super!')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /Komentarze \(1\)/ })).toBeInTheDocument();
  });
});
