import type { QuizQuestion } from '@/data/quizQuestions';

export type Mode = 'flashcards' | 'quiz' | 'browse';

export interface UserProgress {
  masteredIds: string[];
  reviewIds: string[];
  history: Record<string, { correct: number; incorrect: number }>;
}

export interface QuestionFilters {
  category: string;
  onlyTier1: boolean;
  onlyReview: boolean;
  reviewIds: string[];
  shuffleSeed: number;
}

export const EMPTY_PROGRESS: UserProgress = { masteredIds: [], reviewIds: [], history: {} };
const STORAGE_KEY = 'fptiti_learning_progress';

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const p = JSON.parse(raw);
    return {
      masteredIds: Array.isArray(p?.masteredIds) ? p.masteredIds : [],
      reviewIds: Array.isArray(p?.reviewIds) ? p.reviewIds : [],
      history: p?.history && typeof p.history === 'object' ? p.history : {},
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error('Błąd zapisu postępu:', e);
  }
}

const addUnique = (ids: string[], id: string) => (ids.includes(id) ? ids : [...ids, id]);
const remove = (ids: string[], id: string) => ids.filter((x) => x !== id);

export function markMastered(p: UserProgress, id: string): UserProgress {
  return { ...p, masteredIds: addUnique(p.masteredIds, id), reviewIds: remove(p.reviewIds, id) };
}

export function markReview(p: UserProgress, id: string): UserProgress {
  return { ...p, reviewIds: addUnique(p.reviewIds, id), masteredIds: remove(p.masteredIds, id) };
}

/** Poprawna odpowiedź → opanowane, błędna → do powtórki; aktualizuje historię. */
export function recordAnswer(p: UserProgress, id: string, correct: boolean): UserProgress {
  const prev = p.history[id] || { correct: 0, incorrect: 0 };
  const base = correct ? markMastered(p, id) : markReview(p, id);
  return {
    ...base,
    history: {
      ...p.history,
      [id]: correct ? { ...prev, correct: prev.correct + 1 } : { ...prev, incorrect: prev.incorrect + 1 },
    },
  };
}

/** Deterministyczne tasowanie (Mulberry32 + Fisher-Yates) – kolejność stabilna między renderami. */
export function shuffleArray<T>(array: T[], seed: number): T[] {
  if (!seed) return array;
  const result = [...array];
  let s = seed;
  const random = () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function filterQuestions(questions: QuizQuestion[], f: QuestionFilters): QuizQuestion[] {
  let list = questions;
  if (f.category !== 'all') list = list.filter((q) => q.category === f.category);
  if (f.onlyTier1) list = list.filter((q) => q.tier === 'tier1');
  if (f.onlyReview) list = list.filter((q) => f.reviewIds.includes(q.id));
  return shuffleArray(list, f.shuffleSeed);
}

export function searchQuestions(questions: QuizQuestion[], query: string): QuizQuestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return questions;
  return questions.filter(
    (item) =>
      item.question.toLowerCase().includes(q) ||
      item.explanation.toLowerCase().includes(q) ||
      item.flashcardFront.toLowerCase().includes(q) ||
      item.options.some((opt) => opt.toLowerCase().includes(q))
  );
}

/** Indeksy dwóch losowych błędnych odpowiedzi do usunięcia (koło 50:50). */
export function pickFiftyFifty(correctIndex: number, optionCount = 4, random = Math.random): number[] {
  const wrong = Array.from({ length: optionCount }, (_, i) => i).filter((i) => i !== correctIndex);
  return shuffleArray(wrong, Math.floor(random() * 1e6) + 1).slice(0, 2);
}

export const percent = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : 0);
