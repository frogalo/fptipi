import { DEFAULT_AUTHOR, LIMITS } from './types';

/** Przycina i ogranicza długość pól wpisu zgodnie z ograniczeniami w bazie. */
export function normalizeAuthor(author: string | undefined): string {
  return (author ?? '').trim().slice(0, LIMITS.author) || DEFAULT_AUTHOR;
}

export function normalizeText(text: string, max: number): string {
  return text.trim().slice(0, max);
}

export function localId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Krok zmiany licznika polubień: +1 przy polubieniu, -1 przy cofnięciu. */
export function likeDelta(alreadyLiked: boolean): 1 | -1 {
  return alreadyLiked ? -1 : 1;
}
