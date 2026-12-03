import { isSupabaseConfigured, supabase } from '@/lib/supabaseClient';
import { errorMessage, isMissingSchemaError } from './errors';
import { localId, normalizeAuthor, normalizeText } from './normalize';
import {
  getCachedComments,
  getCachedCommentsForTip,
  saveCachedCommentsForTip,
  updateCachedCommentLikes,
  upsertCachedComment,
} from './storage';
import { LIMITS, type ExamComment } from './types';

export async function fetchCommentsForTip(
  tipId: string
): Promise<{ comments: ExamComment[]; isRemote: boolean; error?: string | null }> {
  if (!isSupabaseConfigured || tipId.startsWith('local-')) {
    return { comments: getCachedCommentsForTip(tipId), isRemote: false, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('exam_tip_comments')
      .select('*')
      .eq('tip_id', tipId)
      .order('created_at', { ascending: true });

    if (error) {
      return { comments: getCachedCommentsForTip(tipId), isRemote: false, error: error.message };
    }

    const comments = (data ?? []).map((c) => ({
      ...c,
      likes: typeof c.likes === 'number' ? c.likes : 0,
    })) as ExamComment[];
    saveCachedCommentsForTip(tipId, comments);
    return { comments, isRemote: true, error: null };
  } catch (err) {
    return { comments: getCachedCommentsForTip(tipId), isRemote: false, error: errorMessage(err) };
  }
}

/** Liczba komentarzy dla każdego posta (widok exam_tip_comment_counts w bazie). */
export async function fetchCommentsCounts(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const [tipId, list] of Object.entries(getCachedComments())) {
    counts[tipId] = list?.length || 0;
  }

  if (!isSupabaseConfigured) return counts;

  try {
    const { data, error } = await supabase
      .from('exam_tip_comment_counts')
      .select('tip_id, comment_count');

    if (!error && data) {
      for (const row of data as { tip_id: string; comment_count: number }[]) {
        if (row.tip_id) counts[row.tip_id] = row.comment_count;
      }
    }
  } catch {
    // brak widoku lub sieci – zostają wartości z cache
  }
  return counts;
}

export async function createExamComment(
  tipId: string,
  input: { author: string; content: string }
): Promise<{ comment: ExamComment; isRemote: boolean; error?: string | null; needsSqlSetup?: boolean }> {
  const fields = {
    tip_id: tipId,
    author: normalizeAuthor(input.author),
    content: normalizeText(input.content, LIMITS.commentContent),
  };

  const localComment: ExamComment = {
    id: localId('local-c'),
    created_at: new Date().toISOString(),
    likes: 0,
    ...fields,
  };

  const saveLocally = (error?: string | null, needsSqlSetup = false) => {
    upsertCachedComment(tipId, localComment);
    return { comment: localComment, isRemote: false, error, needsSqlSetup };
  };

  if (!isSupabaseConfigured || tipId.startsWith('local-')) return saveLocally(null);

  try {
    const { data, error } = await supabase
      .from('exam_tip_comments')
      .insert(fields)
      .select()
      .single();

    if (error) {
      console.warn('Błąd zapisu komentarza w Supabase:', error);
      return saveLocally(error.message, isMissingSchemaError(error));
    }

    const created = data as ExamComment;
    upsertCachedComment(tipId, created);
    return { comment: created, isRemote: true };
  } catch (err) {
    return saveLocally(errorMessage(err));
  }
}

/** Zmienia licznik polubień komentarza o ±1 (RPC adjust_comment_likes). */
export async function adjustCommentLikes(
  tipId: string,
  commentId: string,
  delta: 1 | -1,
  optimisticLikes: number
): Promise<number | null> {
  updateCachedCommentLikes(tipId, commentId, optimisticLikes);
  if (!isSupabaseConfigured || commentId.startsWith('local-')) return null;

  try {
    const { data, error } = await supabase.rpc('adjust_comment_likes', {
      p_comment_id: commentId,
      p_delta: delta,
    });
    if (error || typeof data !== 'number') return null;
    updateCachedCommentLikes(tipId, commentId, data);
    return data;
  } catch {
    return null;
  }
}
