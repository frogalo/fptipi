-- Zabezpieczenie forum. Idempotentne – można uruchomić wielokrotnie.
--
-- Wcześniej polityki "for update using (true)" pozwalały KAŻDEMU (publiczny klucz
-- jest w bundlu) zmienić tytuł, treść, autora, przypięcie i licznik polubień
-- dowolnego wpisu przez REST API. Teraz:
--   * anon może tylko czytać i dodawać wpisy (z limitami długości, likes = 0, bez przypięcia),
--   * polubienia zmieniają się wyłącznie o ±1 przez funkcje RPC,
--   * liczba komentarzy jest liczona w bazie (widok), a nie po stronie klienta.

-- 1. Usuń stare, zbyt szerokie polityki
drop policy if exists "Anon update likes" on public.exam_tips;
drop policy if exists "Anon update comment likes" on public.exam_tip_comments;
drop policy if exists "Anon insert tips" on public.exam_tips;
drop policy if exists "Anon insert comments" on public.exam_tip_comments;
drop policy if exists "Anon select tips" on public.exam_tips;
drop policy if exists "Anon select comments" on public.exam_tip_comments;

-- 2. Odbierz bezpośrednie UPDATE/DELETE (obrona w głąb, niezależnie od RLS)
revoke update, delete, truncate on public.exam_tips from anon, authenticated;
revoke update, delete, truncate on public.exam_tip_comments from anon, authenticated;

-- 3. Ograniczenia długości (NOT VALID = nie sprawdza istniejących wierszy)
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'exam_tips_lengths') then
    alter table public.exam_tips add constraint exam_tips_lengths check (
      char_length(title) between 1 and 200
      and char_length(content) between 1 and 10000
      and char_length(author) between 1 and 60
      and char_length(category) <= 60
      and likes >= 0
    ) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'exam_tip_comments_lengths') then
    alter table public.exam_tip_comments add constraint exam_tip_comments_lengths check (
      char_length(content) between 1 and 3000
      and char_length(author) between 1 and 60
      and likes >= 0
    ) not valid;
  end if;
end $$;

alter table public.exam_tip_comments alter column tip_id set not null;
create index if not exists exam_tip_comments_tip_id_idx on public.exam_tip_comments (tip_id);

-- 4. Nowe polityki
create policy "Anon select tips" on public.exam_tips
  for select using (true);

create policy "Anon insert tips" on public.exam_tips
  for insert with check (likes = 0 and is_pinned = false);

create policy "Anon select comments" on public.exam_tip_comments
  for select using (true);

create policy "Anon insert comments" on public.exam_tip_comments
  for insert with check (likes = 0);

-- 5. Polubienia: zmiana wyłącznie o ±1, atomowo po stronie bazy
create or replace function public.adjust_tip_likes(p_tip_id uuid, p_delta integer)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.exam_tips
     set likes = greatest(0, likes + sign(p_delta)::integer)
   where id = p_tip_id
  returning likes;
$$;

create or replace function public.adjust_comment_likes(p_comment_id uuid, p_delta integer)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.exam_tip_comments
     set likes = greatest(0, likes + sign(p_delta)::integer)
   where id = p_comment_id
  returning likes;
$$;

revoke all on function public.adjust_tip_likes(uuid, integer) from public;
revoke all on function public.adjust_comment_likes(uuid, integer) from public;
grant execute on function public.adjust_tip_likes(uuid, integer) to anon, authenticated;
grant execute on function public.adjust_comment_likes(uuid, integer) to anon, authenticated;

-- 6. Liczba komentarzy liczona w bazie
create or replace view public.exam_tip_comment_counts
with (security_invoker = true) as
  select tip_id, count(*)::integer as comment_count
    from public.exam_tip_comments
   group by tip_id;

grant select on public.exam_tip_comment_counts to anon, authenticated;
