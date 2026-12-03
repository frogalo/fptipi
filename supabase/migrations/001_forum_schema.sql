-- Schemat forum porad egzaminacyjnych (stan początkowy).
-- Uruchom w Supabase → SQL Editor, a następnie 002_forum_security.sql.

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

create table if not exists public.exam_tip_comments (
  id uuid default gen_random_uuid() primary key,
  tip_id uuid references public.exam_tips(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  author text not null default 'Anonimowy Student',
  content text not null,
  likes integer not null default 0
);

alter table public.exam_tips enable row level security;
alter table public.exam_tip_comments enable row level security;
