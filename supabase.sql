create table if not exists public.logins (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  username   text not null check (char_length(username) between 3 and 30),
  created_at timestamptz not null default now()
);

alter table public.logins enable row level security;

revoke all on public.logins from anon, authenticated;
grant insert (username) on public.logins to authenticated;

drop policy if exists "insert own login" on public.logins;
create policy "insert own login"
  on public.logins for insert
  to authenticated
  with check ((select auth.uid()) = user_id);
