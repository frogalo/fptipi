import { isSupabaseConfigured, supabase } from '@/lib/supabaseClient';
import { errorMessage, isMissingSchemaError } from './errors';
import { localId, normalizeAuthor, normalizeText } from './normalize';
import { getCachedTips, prependCachedTip, saveCachedTips } from './storage';
import { LIMITS, type ExamTip, type FetchTipsResult } from './types';

export async function fetchExamTips(): Promise<FetchTipsResult> {
  if (!isSupabaseConfigured) {
    return { tips: getCachedTips(), isRemote: false, needsSqlSetup: false, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('exam_tips')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('likes', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      return {
        tips: getCachedTips(),
        isRemote: false,
        needsSqlSetup: isMissingSchemaError(error),
        error: error.message,
      };
    }

    const tips = (data ?? []) as ExamTip[];
    saveCachedTips(tips);
    return { tips, isRemote: true, needsSqlSetup: false, error: null };
  } catch (err) {
    return { tips: getCachedTips(), isRemote: false, error: errorMessage(err) };
  }
}

export async function createExamTip(input: {
  title: string;
  author: string;
  content: string;
  category?: string;
}): Promise<{ tip: ExamTip; isRemote: boolean; error?: string | null }> {
  const fields = {
    title: normalizeText(input.title, LIMITS.title),
    author: normalizeAuthor(input.author),
    category: input.category || 'Ogólne',
    content: normalizeText(input.content, LIMITS.tipContent),
  };

  const localTip: ExamTip = {
    id: localId('local'),
    created_at: new Date().toISOString(),
    likes: 0,
    is_pinned: false,
    ...fields,
  };

  const saveLocally = (error?: string | null) => {
    prependCachedTip(localTip);
    return { tip: localTip, isRemote: false, error };
  };

  if (!isSupabaseConfigured) return saveLocally(null);

  try {
    // likes / is_pinned ustawia baza (wartości domyślne); polityka RLS odrzuca inne wartości
    const { data, error } = await supabase.from('exam_tips').insert(fields).select().single();
    if (error) return saveLocally(error.message);

    const created = data as ExamTip;
    prependCachedTip(created);
    return { tip: created, isRemote: true };
  } catch (err) {
    return saveLocally(errorMessage(err));
  }
}

/**
 * Zmienia licznik polubień o ±1 po stronie bazy (funkcja RPC adjust_tip_likes).
 * Zwraca nową wartość z bazy lub null, gdy operacja była tylko lokalna.
 */
export async function adjustTipLikes(tipId: string, delta: 1 | -1): Promise<number | null> {
  if (!isSupabaseConfigured || tipId.startsWith('local-')) return null;
  try {
    const { data, error } = await supabase.rpc('adjust_tip_likes', {
      p_tip_id: tipId,
      p_delta: delta,
    });
    if (error || typeof data !== 'number') return null;
    return data;
  } catch {
    return null;
  }
}
