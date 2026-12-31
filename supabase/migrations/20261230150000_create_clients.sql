begin;

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  company text not null,
  email text,
  location text,
  industry text,
  recent_project text,
  status text not null default 'Prospect'
    check (status in ('Active', 'Retainer', 'Prospect', 'Completed')),
  created_at timestamptz not null default now()
);

create index idx_clients_user_id on public.clients(user_id);
alter table public.clients enable row level security;
revoke all on public.clients from anon;
grant select, insert, update, delete on public.clients to authenticated;

create policy "Users manage own clients" on public.clients
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;
