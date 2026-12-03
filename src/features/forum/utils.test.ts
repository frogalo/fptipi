import { describe, expect, it } from 'vitest';
import type { ExamTip } from './api/types';
import { likeDelta, normalizeAuthor, normalizeText } from './api/normalize';
import { isMissingSchemaError } from './api/errors';
import { wrapSelection } from './components/MarkdownToolbar';
import { filterAndSortTips, formatDate, toggleId } from './utils';

const tip = (over: Partial<ExamTip>): ExamTip => ({
  id: 'x',
  created_at: '2026-01-01T00:00:00Z',
  author: 'Anon',
  category: 'Ogólne',
  title: 'Tytuł',
  content: 'Treść',
  likes: 0,
  is_pinned: false,
  ...over,
});

describe('filterAndSortTips', () => {
  const tips = [
    tip({ id: 'old-popular', likes: 10, created_at: '2026-01-01T00:00:00Z' }),
    tip({ id: 'new', likes: 1, created_at: '2026-06-01T00:00:00Z', title: 'Reguła Carsona' }),
    tip({ id: 'pinned', likes: 0, is_pinned: true, created_at: '2025-01-01T00:00:00Z' }),
    tip({ id: 'tie-newer', likes: 10, created_at: '2026-02-01T00:00:00Z', author: 'Kuba' }),
  ];

  it('puts pinned first, then by likes, ties by date', () => {
    expect(filterAndSortTips(tips, '', 'likes').map((t) => t.id)).toEqual([
      'pinned',
      'tie-newer',
      'old-popular',
      'new',
    ]);
  });

  it('sorts by recency when requested', () => {
    expect(filterAndSortTips(tips, '', 'recent').map((t) => t.id)).toEqual([
      'pinned',
      'new',
      'tie-newer',
      'old-popular',
    ]);
  });

  it('filters case-insensitively by title, content and author', () => {
    expect(filterAndSortTips(tips, 'carsona', 'likes').map((t) => t.id)).toEqual(['new']);
    expect(filterAndSortTips(tips, 'KUBA', 'likes').map((t) => t.id)).toEqual(['tie-newer']);
  });

  it('does not mutate the input array', () => {
    const copy = [...tips];
    filterAndSortTips(tips, '', 'likes');
    expect(tips).toEqual(copy);
  });
});

describe('helpers', () => {
  it('toggleId adds and removes', () => {
    expect(toggleId(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleId(['a', 'b'], 'a')).toEqual(['b']);
  });

  it('likeDelta', () => {
    expect(likeDelta(false)).toBe(1);
    expect(likeDelta(true)).toBe(-1);
  });

  it('normalizeAuthor trims, limits and falls back to default', () => {
    expect(normalizeAuthor('  ')).toBe('Anonimowy Student');
    expect(normalizeAuthor(' Ala ')).toBe('Ala');
    expect(normalizeAuthor('x'.repeat(100))).toHaveLength(60);
  });

  it('normalizeText trims and limits', () => {
    expect(normalizeText('  abc  ', 2)).toBe('ab');
  });

  it('formatDate returns input for invalid dates', () => {
    expect(formatDate('nie-data')).toBe('nie-data');
    expect(formatDate('2026-03-15T12:00:00Z')).toMatch(/2026/);
  });

  it('isMissingSchemaError detects missing tables', () => {
    expect(isMissingSchemaError({ code: '42P01' })).toBe(true);
    expect(isMissingSchemaError({ code: 'PGRST205' })).toBe(true);
    expect(isMissingSchemaError({ code: '23514', message: 'check violation' })).toBe(false);
    expect(isMissingSchemaError(null)).toBe(false);
  });

  it('wrapSelection wraps selected text or inserts placeholder', () => {
    expect(wrapSelection('ab cd', 3, 5, '**', '**', 'x')).toEqual({
      value: 'ab **cd**',
      selectionStart: 5,
      selectionEnd: 7,
    });
    expect(wrapSelection('', 0, 0, '- ', '', 'item').value).toBe('- item');
  });
});
