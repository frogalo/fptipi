import { useCallback, useState } from 'react';
import {
  EMPTY_PROGRESS,
  loadProgress,
  markMastered,
  markReview,
  recordAnswer,
  saveProgress,
  type UserProgress,
} from './progress';

/** Trwały postęp nauki (localStorage) + statystyki bieżącej sesji quizu. */
export function useLearningProgress() {
  const [progress, setProgress] = useState<UserProgress>(loadProgress);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const update = useCallback((fn: (p: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = fn(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  const mastered = useCallback((id: string) => update((p) => markMastered(p, id)), [update]);
  const review = useCallback((id: string) => update((p) => markReview(p, id)), [update]);

  const answer = useCallback(
    (id: string, correct: boolean) => {
      update((p) => recordAnswer(p, id, correct));
      setScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
      setStreak((s) => {
        const next = correct ? s + 1 : 0;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    },
    [update]
  );

  const resetScore = useCallback(() => setScore({ correct: 0, total: 0 }), []);

  const resetAll = useCallback(() => {
    update(() => EMPTY_PROGRESS);
    setStreak(0);
    setBestStreak(0);
    resetScore();
  }, [update, resetScore]);

  return { progress, streak, bestStreak, score, mastered, review, answer, resetScore, resetAll };
}
