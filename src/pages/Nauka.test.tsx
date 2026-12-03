import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QUIZ_QUESTIONS } from '@/data/quizQuestions';
import Nauka from './Nauka';

vi.mock('@/utils/mathjax', () => ({ typesetMathJax: vi.fn(() => Promise.resolve()), hasLatex: () => false }));

const renderPage = () =>
  render(
    <MemoryRouter>
      <Nauka />
    </MemoryRouter>
  );

describe('Nauka page', () => {
  beforeEach(() => localStorage.clear());

  it('answers a quiz question and records progress', () => {
    renderPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Test ABCD' }));

    const first = QUIZ_QUESTIONS[0];
    const wrong = (first.correctIndex + 1) % 4;
    fireEvent.click(screen.getAllByRole('button', { pressed: false }).find((b) => b.textContent?.startsWith('ABCD'[wrong]))!);
    fireEvent.click(screen.getByRole('button', { name: 'Sprawdź odpowiedź' }));

    expect(screen.getByText('Błędna odpowiedź')).toBeInTheDocument();
    expect(screen.getByText(/Wyjaśnienie merytoryczne/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Do powtórki \(1\)/ })).toBeInTheDocument();

    const saved = JSON.parse(localStorage.getItem('fptiti_learning_progress')!);
    expect(saved.reviewIds).toEqual([first.id]);
    expect(saved.history[first.id]).toEqual({ correct: 0, incorrect: 1 });
  });

  it('50:50 removes exactly two wrong answers', () => {
    renderPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Test ABCD' }));
    fireEvent.click(screen.getByRole('button', { name: /Koło 50:50/ }));
    const options = screen.getAllByRole('button').filter((b) => /^[ABCD]/.test(b.textContent ?? '') && b.className.includes('rounded-xl border'));
    expect(options.filter((b) => (b as HTMLButtonElement).disabled)).toHaveLength(2);
  });

  it('flashcards navigate with the keyboard', () => {
    renderPage();
    expect(screen.getByText(/Fiszka/).textContent).toMatch(/1\s*z/);
    fireEvent.keyDown(window, { code: 'ArrowRight' });
    expect(screen.getByText(/Fiszka/).textContent).toMatch(/2\s*z/);
    fireEvent.keyDown(window, { code: 'ArrowLeft' });
    fireEvent.keyDown(window, { code: 'ArrowLeft' });
    expect(screen.getByText(/Fiszka/).textContent).toMatch(new RegExp(`${QUIZ_QUESTIONS.length}\\s*z`));
  });

  it('browse mode searches questions', () => {
    renderPage();
    fireEvent.click(screen.getByRole('tab', { name: /Baza Pytań/ }));
    fireEvent.change(screen.getByLabelText('Szukaj w bazie pytań'), { target: { value: 'zzzz-brak' } });
    const counter = screen.getByText(/Znaleziono:/);
    expect(within(counter).getByText('0')).toBeInTheDocument();
  });
});
