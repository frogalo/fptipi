export interface ExamTip {
  id: string;
  created_at: string;
  author: string;
  category: string;
  title: string;
  content: string;
  likes: number;
  is_pinned?: boolean;
}

export interface ExamComment {
  id: string;
  tip_id: string;
  created_at: string;
  author: string;
  content: string;
  likes: number;
}

export interface FetchTipsResult {
  tips: ExamTip[];
  isRemote: boolean;
  needsSqlSetup?: boolean;
  error?: string | null;
}

/** Limity zgodne z ograniczeniami CHECK w bazie (supabase/migrations). */
export const LIMITS = {
  author: 60,
  title: 200,
  tipContent: 10_000,
  commentContent: 3_000,
} as const;

export const DEFAULT_AUTHOR = 'Anonimowy Student';
