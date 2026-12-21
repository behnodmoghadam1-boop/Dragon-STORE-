create table if not exists public.wishlists(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,product_id uuid not null references public.products(id) on delete cascade,created_at timestamptz not null default now(),unique(user_id,product_id));
create index if not exists wishlists_user_created_idx on public.wishlists(user_id,created_at desc);
alter table public.wishlists enable row level security;
create policy wishlists_select_own on public.wishlists for select to authenticated using(user_id=(select auth.uid()));
create policy wishlists_insert_own on public.wishlists for insert to authenticated with check(user_id=(select auth.uid()));
create policy wishlists_delete_own on public.wishlists for delete to authenticated using(user_id=(select auth.uid()));
grant select,insert,delete on public.wishlists to authenticated;revoke update on public.wishlists from anon,authenticated;