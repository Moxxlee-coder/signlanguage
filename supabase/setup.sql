-- Run once in the SQL Editor of the group's project, then run seed.sql.
begin;
create table if not exists public.signly_vocabulary (
  en text primary key check (length(trim(en)) between 1 and 60),
  th text not null check (length(trim(th)) between 1 and 120),
  language text not null default 'ASL' check (language = 'ASL'),
  published boolean not null default true
);
alter table public.signly_vocabulary enable row level security;
revoke all on public.signly_vocabulary from public, anon, authenticated;
grant select on public.signly_vocabulary to anon, authenticated;
drop policy if exists "Read published vocabulary" on public.signly_vocabulary;
create policy "Read published vocabulary" on public.signly_vocabulary
  for select to anon, authenticated using (published);
commit;
