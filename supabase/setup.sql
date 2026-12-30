-- The whole database behind the accounts. Paste this into Supabase's SQL Editor and press Run.
-- Safe to run again: it never deletes anyone's progress.

-- one row per player and puzzle. record is what the page also keeps on the device (SAVED_FIELDS in state.js)
create table if not exists public.progress (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  puzzle     text not null check (puzzle ~ '^daily-\d{4}-\d{2}-\d{2}-\d+x\d+$'),   -- "daily-2026-12-30-3x3"
  record     jsonb not null check (length(record::text) < 10000),   -- a normal one is about 500 characters
  updated_at timestamptz not null default now(),
  primary key (user_id, puzzle)
);

-- the database sets the time itself, so a phone with a wrong clock can't mix things up
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists progress_updated_at on public.progress;
create trigger progress_updated_at before insert or update on public.progress
  for each row execute function public.set_updated_at();

-- Who may do what. The page's key is public, so these rules are what keeps everyone out of each other's rows:
-- signed out you get nothing, signed in only your own.
alter table public.progress enable row level security;
revoke all on public.progress from anon, authenticated;
grant select, insert, update on public.progress to authenticated;

drop policy if exists "read your own" on public.progress;
create policy "read your own" on public.progress for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "add your own" on public.progress;
create policy "add your own" on public.progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "change your own" on public.progress;
create policy "change your own" on public.progress for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- "Delete account": removes the account of whoever calls it, and their progress goes with it (on delete cascade).
-- It takes no input, so nobody can point it at someone else.
create or replace function public.delete_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;


-- Who has paid for the older puzzles: one row per payment, a refund removes its row.
-- Players can only read their own. Only the polar-webhook function adds and removes them, with the secret key.
create table if not exists public.orders (
  order_id   text primary key,   -- Polar's id for the payment
  user_id    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists orders_user on public.orders (user_id);

alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select on public.orders to authenticated;
grant select, insert, update, delete on public.orders to service_role;

drop policy if exists "read your own" on public.orders;
create policy "read your own" on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);
