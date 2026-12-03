import type { ExamTip } from './api/types';

export type TipSort = 'likes' | 'recent';

const time = (iso: string) => new Date(iso).getTime() || 0;

/** Filtruje po frazie (tytuł / treść / autor) i sortuje: przypięte → wg wybranego kryterium. */
export function filterAndSortTips(tips: ExamTip[], query: string, sortBy: TipSort): ExamTip[] {
  const q = query.trim().toLowerCase();
  const matches = (t: ExamTip) =>
    !q ||
    t.title.toLowerCase().includes(q) ||
    t.content.toLowerCase().includes(q) ||
    t.author.toLowerCase().includes(q);

  return tips.filter(matches).sort((a, b) => {
    const pinned = Number(Boolean(b.is_pinned)) - Number(Boolean(a.is_pinned));
    if (pinned !== 0) return pinned;
    if (sortBy === 'likes' && b.likes !== a.likes) return b.likes - a.likes;
    return time(b.created_at) - time(a.created_at);
  });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Dodaje lub usuwa id z listy (polubione wpisy). */
export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}
