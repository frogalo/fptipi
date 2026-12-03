import { useCallback, useEffect, useState } from 'react';
import {
  adjustCommentLikes,
  createExamComment,
  fetchCommentsForTip,
  getLikedCommentIds,
  setLikedCommentIds,
  type ExamComment,
} from '../api';
import { likeDelta } from '../api/normalize';
import { toggleId } from '../utils';

/** Stan komentarzy jednego posta. Pobiera je przy pierwszym montowaniu. */
export function useTipComments(tipId: string, onCountChange: (tipId: string, count: number) => void) {
  const [comments, setComments] = useState<ExamComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>(() => getLikedCommentIds());
  const [likingId, setLikingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchCommentsForTip(tipId)
      .then((res) => {
        if (cancelled) return;
        setComments(res.comments);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [tipId]);

  // Synchronizacja licznika w nagłówku posta
  useEffect(() => {
    if (!loading) onCountChange(tipId, comments.length);
  }, [loading, comments.length, tipId, onCountChange]);

  const addComment = useCallback(
    async (input: { author: string; content: string }) => {
      if (!input.content.trim()) return false;
      setSubmitting(true);
      try {
        const { comment } = await createExamComment(tipId, input);
        setComments((prev) => [...prev, comment]);
        return true;
      } catch (err) {
        console.error('Błąd dodawania komentarza:', err);
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [tipId]
  );

  const setLikes = (commentId: string, likes: number) =>
    setComments((prev) => prev.map((c) => (c.id === commentId ? { ...c, likes } : c)));

  const toggleLike = useCallback(
    async (comment: ExamComment) => {
      if (likingId) return;
      setLikingId(comment.id);

      // Czytamy świeżą listę – inne sekcje komentarzy mogły ją zmienić
      const current = getLikedCommentIds();
      const delta = likeDelta(current.includes(comment.id));
      const next = toggleId(current, comment.id);
      setLikedIds(next);
      setLikedCommentIds(next);

      const optimistic = Math.max(0, (comment.likes || 0) + delta);
      setLikes(comment.id, optimistic);
      const serverLikes = await adjustCommentLikes(tipId, comment.id, delta, optimistic);
      if (serverLikes !== null) setLikes(comment.id, serverLikes);
      setLikingId(null);
    },
    [likingId, tipId]
  );

  return { comments, loading, submitting, likedIds, likingId, addComment, toggleLike };
}
