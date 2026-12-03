import { beforeEach, describe, expect, it } from 'vitest';
import {
  getCachedCommentsForTip,
  getCachedTips,
  getLikedTipIds,
  prependCachedTip,
  setLikedTipIds,
  updateCachedCommentLikes,
  upsertCachedComment,
} from './storage';
import type { ExamComment, ExamTip } from './types';

const tip = (id: string): ExamTip => ({
  id,
  created_at: '2026-01-01T00:00:00Z',
  author: 'a',
  category: 'c',
  title: 't',
  content: 'x',
  likes: 0,
});

const comment = (id: string, likes = 0): ExamComment => ({
  id,
  tip_id: 't1',
  created_at: '2026-01-01T00:00:00Z',
  author: 'a',
  content: 'x',
  likes,
});

describe('forum localStorage cache', () => {
  beforeEach(() => localStorage.clear());

  it('survives corrupted JSON', () => {
    localStorage.setItem('fptiti_user_liked_tips', '{not json');
    localStorage.setItem('fptiti_exam_tips_cache_v7', '{"a":1}');
    expect(getLikedTipIds()).toEqual([]);
    expect(getCachedTips()).toEqual([]);
  });

  it('stores liked ids', () => {
    setLikedTipIds(['a', 'b']);
    expect(getLikedTipIds()).toEqual(['a', 'b']);
  });

  it('prepends tips without duplicates', () => {
    prependCachedTip(tip('1'));
    prependCachedTip(tip('2'));
    prependCachedTip(tip('1'));
    expect(getCachedTips().map((t) => t.id)).toEqual(['1', '2']);
  });

  it('upserts comments and updates likes', () => {
    upsertCachedComment('t1', comment('c1'));
    upsertCachedComment('t1', comment('c2'));
    upsertCachedComment('t1', comment('c1', 5));
    expect(getCachedCommentsForTip('t1').map((c) => [c.id, c.likes])).toEqual([
      ['c2', 0],
      ['c1', 5],
    ]);
    updateCachedCommentLikes('t1', 'c2', 3);
    expect(getCachedCommentsForTip('t1').find((c) => c.id === 'c2')?.likes).toBe(3);
  });
});
