import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import FloatingNav from '@/components/FloatingNav';
import LazyImage from '@/components/LazyImage';
import AppRoutes from '@/router/routes';
import Flashcards from '@/features/nauka/components/Flashcards';
import MagneticRecording from '@/features/wizualizacje/nosniki/MagneticRecording';
import BjtCharacteristicsVisualizer from '@/features/egzaminy/visuals/BjtCharacteristicsVisualizer';
import MosfetVisualizer from '@/features/egzaminy/visuals/MosfetVisualizer';
import { QUIZ_QUESTIONS } from '@/data/quizQuestions';

vi.mock('@/utils/mathjax', () => ({ typesetMathJax: vi.fn(() => Promise.resolve()), hasLatex: () => false }));

describe('Accessibility, routing, and hardening regressions', () => {
  it('renders the Polish 404 page on unknown routes', async () => {
    render(
      <MemoryRouter initialEntries={['/nieistniejaca-sciezka']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { level: 1, name: /Nie znaleziono strony/i })).toBeInTheDocument();
    expect(screen.getByText('/nieistniejaca-sciezka')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Wróć na stronę główną/i })).toHaveAttribute('href', '/');
  });

  it('FloatingNav aligns bottom-bar labels, uses inert + aria-controls, and returns focus on Esc', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <FloatingNav />
        </MemoryRouter>
      </ThemeProvider>,
    );

    const startLink = screen.getByRole('link', { name: /^Start/i });
    expect(startLink).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Motyw/i })).toBeInTheDocument();

    const menuToggle = screen.getByRole('button', { name: /^Menu/i });
    expect(menuToggle).toHaveAttribute('aria-controls', 'floating-nav-menu');
    expect(menuToggle).toHaveAttribute('aria-expanded', 'false');

    const menuNav = document.getElementById('floating-nav-menu')!;
    expect(menuNav).toHaveAttribute('inert');

    fireEvent.click(menuToggle);
    expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
    expect(menuNav).not.toHaveAttribute('inert');

    const firstLink = menuNav.querySelector('a') as HTMLAnchorElement;
    firstLink.focus();
    expect(document.activeElement).toBe(firstLink);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
    expect(menuNav).toHaveAttribute('inert');
    expect(document.activeElement).toBe(menuToggle);
  });

  it('Flashcards marks the hidden face as inert', () => {
    const { container } = render(
      <MemoryRouter>
        <Flashcards questions={QUIZ_QUESTIONS.slice(0, 2)} onMastered={vi.fn()} onReview={vi.fn()} />
      </MemoryRouter>,
    );

    const faces = container.querySelectorAll('.backface-hidden');
    expect(faces).toHaveLength(2);
    expect(faces[0]).not.toHaveAttribute('inert');
    expect(faces[1]).toHaveAttribute('inert');

    fireEvent.click(screen.getByRole('button', { name: /Obróć i sprawdź/i }));
    expect(faces[0]).toHaveAttribute('inert');
    expect(faces[1]).not.toHaveAttribute('inert');
  });

  it('MagneticRecording bits can be toggled via keyboard Enter/Space', () => {
    render(<MagneticRecording />);
    const bit1 = screen.getByRole('button', { name: /Bit 1 = 0/i });
    expect(bit1).toHaveAttribute('aria-pressed', 'false');

    fireEvent.keyDown(bit1, { key: 'Enter' });
    expect(screen.getByRole('button', { name: /Bit 1 = 1/i })).toHaveAttribute('aria-pressed', 'true');
  });

  it('BJT and MOSFET exam visualizers expose ARIA tabs and support ArrowRight switching', () => {
    render(
      <>
        <BjtCharacteristicsVisualizer />
        <MosfetVisualizer />
      </>,
    );

    const bjtTab1 = screen.getByRole('tab', { name: /Rys\. 7\.3: Charakterystyka I-V/i });
    const bjtTab2 = screen.getByRole('tab', { name: /Rys\. 7\.2: Wanna potencjału/i });
    expect(bjtTab1).toHaveAttribute('aria-selected', 'true');
    expect(bjtTab2).toHaveAttribute('aria-selected', 'false');

    fireEvent.keyDown(bjtTab1.parentElement!, { key: 'ArrowRight' });
    expect(bjtTab2).toHaveAttribute('aria-selected', 'true');

    const mosTab1 = screen.getByRole('tab', { name: /Rys\. 7\.4–7\.7/i });
    const mosTab2 = screen.getByRole('tab', { name: /Rys\. 7\.8/i });
    expect(mosTab1).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(mosTab2);
    expect(mosTab2).toHaveAttribute('aria-selected', 'true');
  });

  it('LazyImage does not emit an English live status region while loading', () => {
    const { container } = render(<LazyImage src="/test.png" alt="Przykładowy rysunek" />);
    expect(container.querySelector('[role="status"]')).toBeNull();
    expect(container.querySelector('[aria-label="Loading"]')).toBeNull();
  });
});
