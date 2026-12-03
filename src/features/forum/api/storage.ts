import type { ExamComment, ExamTip } from './types';

const TIPS_KEY = 'fptiti_exam_tips_cache_v7';
const LIKED_TIPS_KEY = 'fptiti_user_liked_tips';
const COMMENTS_KEY = 'fptiti_exam_comments_cache_v1';
const LIKED_COMMENTS_KEY = 'fptiti_user_liked_comments';

function readJson<T>(key: string, fallback: T, validate: (v: unknown) => boolean): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Błąd zapisu "${key}" w localStorage:`, e);
  }
}

const isArray = (v: unknown) => Array.isArray(v);
const isRecord = (v: unknown) => typeof v === 'object' && v !== null && !Array.isArray(v);

// --- Polubienia (pamiętane lokalnie, by nie dało się polubić dwa razy z tej samej przeglądarki) ---
export const getLikedTipIds = () => readJson<string[]>(LIKED_TIPS_KEY, [], isArray);
export const setLikedTipIds = (ids: string[]) => writeJson(LIKED_TIPS_KEY, ids);
export const getLikedCommentIds = () => readJson<string[]>(LIKED_COMMENTS_KEY, [], isArray);
export const setLikedCommentIds = (ids: string[]) => writeJson(LIKED_COMMENTS_KEY, ids);

// --- Cache porad ---
export function getCachedTips(): ExamTip[] {
  return readJson<ExamTip[]>(TIPS_KEY, [], isArray);
}

export function saveCachedTips(tips: ExamTip[]): void {
  writeJson(TIPS_KEY, tips);
}

export function prependCachedTip(tip: ExamTip): void {
  saveCachedTips([tip, ...getCachedTips().filter((t) => t.id !== tip.id)]);
}

// --- Cache komentarzy ---
export function getCachedComments(): Record<string, ExamComment[]> {
  return readJson<Record<string, ExamComment[]>>(COMMENTS_KEY, {}, isRecord);
}

export function getCachedCommentsForTip(tipId: string): ExamComment[] {
  return getCachedComments()[tipId] || [];
}

export function saveCachedCommentsForTip(tipId: string, comments: ExamComment[]): void {
  const all = getCachedComments();
  all[tipId] = comments;
  writeJson(COMMENTS_KEY, all);
}

export function upsertCachedComment(tipId: string, comment: ExamComment): void {
  const forTip = getCachedCommentsForTip(tipId).filter((c) => c.id !== comment.id);
  saveCachedCommentsForTip(tipId, [...forTip, comment]);
}

export function updateCachedCommentLikes(tipId: string, commentId: string, likes: number): void {
  const forTip = getCachedCommentsForTip(tipId);
  if (!forTip.length) return;
  saveCachedCommentsForTip(
    tipId,
    forTip.map((c) => (c.id === commentId ? { ...c, likes } : c))
  );
}
