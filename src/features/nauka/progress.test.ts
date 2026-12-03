import { beforeEach, describe, expect, it } from 'vitest';
import { QUIZ_QUESTIONS, QUIZ_CATEGORIES } from '@/data/quizQuestions';
import {
  EMPTY_PROGRESS,
  filterQuestions,
  loadProgress,
  markMastered,
  markReview,
  percent,
  pickFiftyFifty,
  recordAnswer,
  saveProgress,
  searchQuestions,
  shuffleArray,
} from './progress';

const baseFilters = { category: 'all', onlyTier1: false, onlyReview: false, reviewIds: [], shuffleSeed: 0 };

describe('progress transitions', () => {
  it('markMastered / markReview are mutually exclusive and idempotent', () => {
    let p = markReview(EMPTY_PROGRESS, 'a');
    expect(p.reviewIds).toEqual(['a']);
    p = markMastered(p, 'a');
    p = markMastered(p, 'a');
    expect(p).toMatchObject({ masteredIds: ['a'], reviewIds: [] });
  });

  it('recordAnswer updates history and lists', () => {
    let p = recordAnswer(EMPTY_PROGRESS, 'q', false);
    expect(p.reviewIds).toContain('q');
    p = recordAnswer(p, 'q', true);
    expect(p.masteredIds).toContain('q');
    expect(p.reviewIds).not.toContain('q');
    expect(p.history.q).toEqual({ correct: 1, incorrect: 1 });
  });

  it('does not mutate input', () => {
    const before = JSON.stringify(EMPTY_PROGRESS);
    recordAnswer(EMPTY_PROGRESS, 'x', true);
    expect(JSON.stringify(EMPTY_PROGRESS)).toBe(before);
  });
});

describe('persistence', () => {
  beforeEach(() => localStorage.clear());

  it('round-trips through localStorage', () => {
    const p = recordAnswer(EMPTY_PROGRESS, 'q', true);
    saveProgress(p);
    expect(loadProgress()).toEqual(p);
  });

  it('recovers from corrupted data', () => {
    localStorage.setItem('fptiti_learning_progress', '{"masteredIds":"oops"}');
    expect(loadProgress()).toEqual(EMPTY_PROGRESS);
    localStorage.setItem('fptiti_learning_progress', 'not json');
    expect(loadProgress()).toEqual(EMPTY_PROGRESS);
  });
});

describe('shuffleArray', () => {
  const arr = Array.from({ length: 20 }, (_, i) => i);

  it('is deterministic for a seed and keeps all elements', () => {
    const a = shuffleArray(arr, 42);
    expect(shuffleArray(arr, 42)).toEqual(a);
    expect([...a].sort((x, y) => x - y)).toEqual(arr);
    expect(a).not.toEqual(arr);
  });

  it('returns the input unchanged for seed 0', () => {
    expect(shuffleArray(arr, 0)).toBe(arr);
  });
});

describe('filterQuestions / searchQuestions', () => {
  it('filters by category, tier and review list', () => {
    const cat = QUIZ_QUESTIONS[0].category;
    expect(filterQuestions(QUIZ_QUESTIONS, { ...baseFilters, category: cat }).every((q) => q.category === cat)).toBe(true);
    expect(filterQuestions(QUIZ_QUESTIONS, { ...baseFilters, onlyTier1: true }).every((q) => q.tier === 'tier1')).toBe(true);
    const ids = [QUIZ_QUESTIONS[1].id, QUIZ_QUESTIONS[3].id];
    expect(filterQuestions(QUIZ_QUESTIONS, { ...baseFilters, onlyReview: true, reviewIds: ids }).map((q) => q.id)).toEqual(ids);
  });

  it('search is case-insensitive', () => {
    const results = searchQuestions(QUIZ_QUESTIONS, 'MAXWELL');
    expect(results.length).toBeGreaterThan(0);
    expect(searchQuestions(QUIZ_QUESTIONS, '   ')).toBe(QUIZ_QUESTIONS);
  });
});

describe('pickFiftyFifty', () => {
  it('never removes the correct answer', () => {
    for (let correct = 0; correct < 4; correct++) {
      for (let i = 0; i < 20; i++) {
        const removed = pickFiftyFifty(correct);
        expect(removed).toHaveLength(2);
        expect(removed).not.toContain(correct);
        expect(new Set(removed).size).toBe(2);
      }
    }
  });
});

it('percent handles zero total', () => {
  expect(percent(1, 0)).toBe(0);
  expect(percent(1, 3)).toBe(33);
});

describe('quiz data integrity', () => {
  const categoryIds = new Set<string>(QUIZ_CATEGORIES.map((c) => c.id));

  it('has unique ids', () => {
    const ids = QUIZ_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('distributes correctIndex across all four options A-D', () => {
    const counts = [0, 0, 0, 0];
    for (const q of QUIZ_QUESTIONS) counts[q.correctIndex]++;
    for (const c of counts) expect(c).toBeGreaterThanOrEqual(4);
  });

  it.each(QUIZ_QUESTIONS.map((q) => [q.id, q] as const))('%s is well-formed', (_, q) => {
    expect(q.options).toHaveLength(4);
    expect(q.correctIndex).toBeGreaterThanOrEqual(0);
    expect(q.correctIndex).toBeLessThan(4);
    expect(categoryIds.has(q.category)).toBe(true);
    expect(q.question.trim()).not.toBe('');
    expect(q.flashcardBack.length).toBeGreaterThan(0);
    expect(q.tips).toHaveLength(3);
  });
});
