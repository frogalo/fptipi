import { createClient } from '@supabase/supabase-js';

const RAW_SUPABASE_URL = 
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL;

const RAW_SUPABASE_KEY = 
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  RAW_SUPABASE_URL && 
  RAW_SUPABASE_KEY && 
  RAW_SUPABASE_URL.startsWith('http')
);

// Użyj atrapy tylko, aby createClient nie rzucił błędu przy braku skonfigurowanych zmiennych
const SUPABASE_URL = RAW_SUPABASE_URL || 'https://offline-placeholder.supabase.co';
const SUPABASE_ANON_KEY = RAW_SUPABASE_KEY || 'offline-placeholder-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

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

export const TIP_CATEGORIES = [
  'Wszystkie',
  'Egzamin & Strategia',
  'Zadania obliczeniowe',
  'Część 1: Fale EM',
  'Część 2: Światłowody',
  'Część 3: Modulacje',
  'Część 4: Półprzewodniki',
  'Część 5: Pamięci i Nośniki',
] as const;

export type TipCategory = typeof TIP_CATEGORIES[number];

export const DEFAULT_INITIAL_TIPS: ExamTip[] = [];

const LOCAL_STORAGE_KEY = 'fptiti_exam_tips_cache_v7';
const LIKED_TIPS_KEY = 'fptiti_user_liked_tips';

export function getLocalLikedTipIds(): string[] {
  try {
    const raw = localStorage.getItem(LIKED_TIPS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function setLocalLikedTipIds(ids: string[]): void {
  try {
    localStorage.setItem(LIKED_TIPS_KEY, JSON.stringify(ids));
  } catch (e) {
    console.error('Błąd zapisu polubień w localStorage:', e);
  }
}

export function getCachedTips(): ExamTip[] {
  try {
    // Usunięcie starych wersji cache zawierających zhardkodowane wpisy
    for (let i = 1; i <= 6; i++) {
      localStorage.removeItem(`fptiti_exam_tips_cache_v${i}`);
    }
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCachedTips(tips: ExamTip[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tips));
  } catch (e) {
    console.error('Błąd zapisu cache porad:', e);
  }
}

export interface FetchTipsResult {
  tips: ExamTip[];
  isRemote: boolean;
  needsSqlSetup?: boolean;
  error?: string | null;
}

// Pobieranie wpisów z Supabase z inteligentnym fallbackiem
export async function fetchExamTips(): Promise<FetchTipsResult> {
  if (!isSupabaseConfigured) {
    return {
      tips: getCachedTips(),
      isRemote: false,
      needsSqlSetup: false,
      error: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from('exam_tips')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('likes', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      // Jeśli tabela nie istnieje w Supabase (np. kod błędu 42P01 lub schema cache)
      const needsSetup = error.code === '42P01' || error.message?.includes('schema cache') || error.message?.includes('relation "public.exam_tips" does not exist');
      const cached = getCachedTips();
      return {
        tips: cached,
        isRemote: false,
        needsSqlSetup: needsSetup,
        error: error.message,
      };
    }

    if (data && data.length > 0) {
      saveCachedTips(data);
      return {
        tips: data as ExamTip[],
        isRemote: true,
        needsSqlSetup: false,
        error: null,
      };
    }

    // Tabela istnieje, ale jest pusta
    return {
      tips: [],
      isRemote: true,
      needsSqlSetup: false,
      error: null,
    };
  } catch (err: any) {
    return {
      tips: getCachedTips(),
      isRemote: false,
      error: err?.message || 'Błąd połączenia z bazą',
    };
  }
}

// Dodawanie nowego posta
export async function createExamTip(newTip: {
  title: string;
  author: string;
  category: string;
  content: string;
}): Promise<{ tip: ExamTip; isRemote: boolean; error?: string | null }> {
  const localTip: ExamTip = {
    id: 'local-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
    created_at: new Date().toISOString(),
    author: newTip.author.trim() || 'Anonimowy Student',
    category: newTip.category || 'Ogólne',
    title: newTip.title.trim(),
    content: newTip.content.trim(),
    likes: 0,
    is_pinned: false,
  };

  if (!isSupabaseConfigured) {
    const cached = getCachedTips();
    const updated = [localTip, ...cached];
    saveCachedTips(updated);
    return { tip: localTip, isRemote: false };
  }

  try {
    const { data, error } = await supabase
      .from('exam_tips')
      .insert([
        {
          title: localTip.title,
          author: localTip.author,
          category: localTip.category,
          content: localTip.content,
          likes: 0,
          is_pinned: false,
        },
      ])
      .select()
      .single();

    if (error) {
      // Fallback lokalny
      const cached = getCachedTips();
      const updated = [localTip, ...cached];
      saveCachedTips(updated);
      return { tip: localTip, isRemote: false, error: error.message };
    }

    // Sukces Supabase
    const created = data as ExamTip;
    const cached = getCachedTips();
    saveCachedTips([created, ...cached.filter((t) => t.id !== created.id)]);
    return { tip: created, isRemote: true };
  } catch (err: any) {
    const cached = getCachedTips();
    const updated = [localTip, ...cached];
    saveCachedTips(updated);
    return { tip: localTip, isRemote: false, error: err?.message };
  }
}

// Polubienie / odpolubienie posta
export async function toggleTipLike(
  tipId: string,
  newLikesCount: number
): Promise<{ success: boolean; isRemote: boolean }> {
  if (!isSupabaseConfigured) {
    return { success: true, isRemote: false };
  }

  try {
    const { error } = await supabase
      .from('exam_tips')
      .update({ likes: Math.max(0, newLikesCount) })
      .eq('id', tipId);

    if (error) {
      return { success: true, isRemote: false };
    }
    return { success: true, isRemote: true };
  } catch {
    return { success: true, isRemote: false };
  }
}

// --- SEKCJA KOMENTARZY DO POSTÓW ---
const LOCAL_COMMENTS_KEY = 'fptiti_exam_comments_cache_v1';
const LIKED_COMMENTS_KEY = 'fptiti_user_liked_comments';

export function getLocalLikedCommentIds(): string[] {
  try {
    const raw = localStorage.getItem(LIKED_COMMENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function setLocalLikedCommentIds(ids: string[]): void {
  try {
    localStorage.setItem(LIKED_COMMENTS_KEY, JSON.stringify(ids));
  } catch (e) {
    console.error('Błąd zapisu polubień komentarzy w localStorage:', e);
  }
}

export function getCachedComments(): Record<string, ExamComment[]> {
  try {
    const raw = localStorage.getItem(LOCAL_COMMENTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveCachedComment(tipId: string, comment: ExamComment): void {
  try {
    const all = getCachedComments();
    const forTip = all[tipId] || [];
    all[tipId] = [...forTip.filter((c) => c.id !== comment.id), comment];
    localStorage.setItem(LOCAL_COMMENTS_KEY, JSON.stringify(all));
  } catch (e) {
    console.error('Błąd zapisu komentarza w cache:', e);
  }
}

export function saveAllCachedComments(tipId: string, comments: ExamComment[]): void {
  try {
    const all = getCachedComments();
    all[tipId] = comments;
    localStorage.setItem(LOCAL_COMMENTS_KEY, JSON.stringify(all));
  } catch (e) {
    console.error('Błąd zapisu komentarzy w cache:', e);
  }
}

// Pobieranie komentarzy dla danego posta
export async function fetchCommentsForTip(tipId: string): Promise<{
  comments: ExamComment[];
  isRemote: boolean;
  error?: string | null;
}> {
  if (!isSupabaseConfigured) {
    const cached = getCachedComments()[tipId] || [];
    return { comments: cached, isRemote: false, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('exam_tip_comments')
      .select('*')
      .eq('tip_id', tipId)
      .order('created_at', { ascending: true });

    if (error) {
      const cached = getCachedComments()[tipId] || [];
      return { comments: cached, isRemote: false, error: error.message };
    }

    const comments = ((data as any[]) || []).map((c) => ({
      ...c,
      likes: typeof c.likes === 'number' ? c.likes : 0,
    })) as ExamComment[];
    saveAllCachedComments(tipId, comments);
    return { comments, isRemote: true, error: null };
  } catch (err: any) {
    const cached = getCachedComments()[tipId] || [];
    return { comments: cached, isRemote: false, error: err?.message };
  }
}

// Pobieranie sumarycznej liczby komentarzy dla każdego posta
export async function fetchCommentsCounts(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};

  // Najpierw wartości z pamięci lokalnej
  const cached = getCachedComments();
  Object.keys(cached).forEach((tId) => {
    counts[tId] = cached[tId]?.length || 0;
  });

  if (!isSupabaseConfigured) {
    return counts;
  }

  try {
    const { data, error } = await supabase
      .from('exam_tip_comments')
      .select('id, tip_id');

    if (!error && data) {
      const remoteCounts: Record<string, number> = {};
      data.forEach((row: { id: string; tip_id: string }) => {
        if (row.tip_id) {
          remoteCounts[row.tip_id] = (remoteCounts[row.tip_id] || 0) + 1;
        }
      });
      return { ...counts, ...remoteCounts };
    }
  } catch {
    // Ignoruj błąd i zwróć counts z cache
  }

  return counts;
}

// Dodawanie komentarza
export async function createExamComment(
  tipId: string,
  newComment: { author: string; content: string }
): Promise<{ comment: ExamComment; isRemote: boolean; error?: string | null; needsSqlSetup?: boolean }> {
  const localComment: ExamComment = {
    id: 'local-c-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
    tip_id: tipId,
    created_at: new Date().toISOString(),
    author: newComment.author.trim() || 'Anonimowy Student',
    content: newComment.content.trim(),
    likes: 0,
  };

  if (!isSupabaseConfigured) {
    saveCachedComment(tipId, localComment);
    return { comment: localComment, isRemote: false };
  }

  try {
    const { data, error } = await supabase
      .from('exam_tip_comments')
      .insert([
        {
          tip_id: tipId,
          author: localComment.author,
          content: localComment.content,
          likes: 0,
        },
      ])
      .select()
      .single();

    if (error) {
      console.warn('Błąd zapisu komentarza w Supabase:', error);
      saveCachedComment(tipId, localComment);
      const needsSetup = error.code === '42P01' || error.code === 'PGRST205' || error.message?.includes('schema cache');
      return { comment: localComment, isRemote: false, error: error.message, needsSqlSetup: needsSetup };
    }

    const created = data as ExamComment;
    saveCachedComment(tipId, created);
    return { comment: created, isRemote: true };
  } catch (err: any) {
    saveCachedComment(tipId, localComment);
    return { comment: localComment, isRemote: false, error: err?.message };
  }
}

// Skrypt SQL dla samych komentarzy
export const SUPABASE_COMMENTS_SQL = `-- Tworzenie tabeli komentarzy w Supabase SQL Editor
create table if not exists public.exam_tip_comments (
  id uuid default gen_random_uuid() primary key,
  tip_id uuid references public.exam_tips(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  author text not null default 'Anonimowy Student',
  content text not null,
  likes integer not null default 0
);

-- Włączenie Row Level Security (RLS)
alter table public.exam_tip_comments enable row level security;

-- Zezwolenie na odczyt komentarzy
create policy "Anon select comments" on public.exam_tip_comments
  for select using (true);

-- Zezwolenie na dodawanie komentarzy
create policy "Anon insert comments" on public.exam_tip_comments
  for insert with check (true);

-- Zezwolenie na polubienia komentarzy
create policy "Anon update comment likes" on public.exam_tip_comments
  for update using (true) with check (true);
`;

// Polubienie / odpolubienie komentarza
export async function toggleCommentLike(
  tipId: string,
  commentId: string,
  newLikesCount: number
): Promise<{ success: boolean; isRemote: boolean }> {
  // Aktualizacja w lokalnym cache
  try {
    const all = getCachedComments();
    if (all[tipId]) {
      all[tipId] = all[tipId].map((c) =>
        c.id === commentId ? { ...c, likes: Math.max(0, newLikesCount) } : c
      );
      saveAllCachedComments(tipId, all[tipId]);
    }
  } catch (e) {
    console.error('Błąd zapisu polubienia komentarza w cache:', e);
  }

  if (!isSupabaseConfigured) {
    return { success: true, isRemote: false };
  }

  try {
    const { error } = await supabase
      .from('exam_tip_comments')
      .update({ likes: Math.max(0, newLikesCount) })
      .eq('id', commentId);

    if (error) {
      return { success: true, isRemote: false };
    }
    return { success: true, isRemote: true };
  } catch {
    return { success: true, isRemote: false };
  }
}

// Skrypt SQL do uruchomienia w Supabase SQL Editor
export const SUPABASE_SETUP_SQL = `-- 1. Tworzenie tabeli dla forum porad egzaminacyjnych
create table if not exists public.exam_tips (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  author text not null default 'Anonimowy Student',
  category text not null default 'Ogólne',
  title text not null,
  content text not null,
  likes integer not null default 0,
  is_pinned boolean not null default false
);

-- 2. Włączenie Row Level Security (RLS) dla postów
alter table public.exam_tips enable row level security;

-- 3. Zezwolenie na odczyt postów
create policy "Anon select tips" on public.exam_tips
  for select using (true);

-- 4. Zezwolenie na dodawanie porad
create policy "Anon insert tips" on public.exam_tips
  for insert with check (true);

-- 5. Zezwolenie na polubienia (aktualizacja licznika likes)
create policy "Anon update likes" on public.exam_tips
  for update using (true) with check (true);

-- 6. Tworzenie tabeli komentarzy
create table if not exists public.exam_tip_comments (
  id uuid default gen_random_uuid() primary key,
  tip_id uuid references public.exam_tips(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  author text not null default 'Anonimowy Student',
  content text not null,
  likes integer not null default 0
);

-- 7. RLS i polityki dla komentarzy
alter table public.exam_tip_comments enable row level security;

create policy "Anon select comments" on public.exam_tip_comments
  for select using (true);

create policy "Anon insert comments" on public.exam_tip_comments
  for insert with check (true);

create policy "Anon update comment likes" on public.exam_tip_comments
  for update using (true) with check (true);
`;
