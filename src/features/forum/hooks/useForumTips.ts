import { useCallback, useEffect, useState } from 'react';
import {
  adjustTipLikes,
  createExamTip,
  fetchCommentsCounts,
  fetchExamTips,
  getLikedTipIds,
  setLikedTipIds,
  type ExamTip,
} from '../api';
import { likeDelta } from '../api/normalize';
import { toggleId } from '../utils';

export function useForumTips() {
  const [tips, setTips] = useState<ExamTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<string[]>(() => getLikedTipIds());
  const [likingId, setLikingId] = useState<string | null>(null);
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    // A hung request must not leave the page spinning forever.
    const timeout = setTimeout(() => {
      if (cancelled) return;
      cancelled = true;
      setError('Serwer nie odpowiada');
      setLoading(false);
    }, 10_000);
    fetchExamTips()
      .then((res) => {
        if (cancelled) return;
        setTips(res.tips);
        setError(res.error ?? null);
      })
      .catch((err) => !cancelled && setError(err?.message || 'Błąd ładowania porad'))
      .finally(() => {
        if (cancelled) return;
        clearTimeout(timeout);
        setLoading(false);
      });
    fetchCommentsCounts()
      .then((counts) => !cancelled && setCommentCounts(counts))
      .catch(() => undefined);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const setTipLikes = (tipId: string, likes: number) =>
    setTips((prev) => prev.map((t) => (t.id === tipId ? { ...t, likes } : t)));

  const toggleLike = useCallback(
    async (tip: ExamTip) => {
      if (likingId) return;
      setLikingId(tip.id);

      const delta = likeDelta(likedIds.includes(tip.id));
      const nextLiked = toggleId(likedIds, tip.id);
      setLikedIds(nextLiked);
      setLikedTipIds(nextLiked);
      setTipLikes(tip.id, Math.max(0, tip.likes + delta));

      const serverLikes = await adjustTipLikes(tip.id, delta);
      if (serverLikes !== null) setTipLikes(tip.id, serverLikes);
      setLikingId(null);
    },
    [likingId, likedIds]
  );

  const addTip = useCallback(async (input: { title: string; author: string; content: string }) => {
    const result = await createExamTip(input);
    setTips((prev) => [result.tip, ...prev.filter((t) => t.id !== result.tip.id)]);
    return result;
  }, []);

  const setCommentCount = useCallback((tipId: string, count: number) => {
    setCommentCounts((prev) => (prev[tipId] === count ? prev : { ...prev, [tipId]: count }));
  }, []);

  return {
    tips,
    loading,
    error,
    reload,
    likedIds,
    likingId,
    toggleLike,
    addTip,
    commentCounts,
    setCommentCount,
  };
}
