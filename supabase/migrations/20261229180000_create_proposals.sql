-- FreelancePilot AI — AI Proposal History Migration
-- Strictly non-destructive and idempotent.
-- Apply in Supabase Dashboard → SQL Editor → New Query → Run.

create extension if not exists pgcrypto;

-- 1. Create proposals table linked to auth.users
create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  job_title text not null check (char_length(job_title) between 1 and 150),
  job_description text not null check (char_length(job_description) between 1 and 6000),
  proposal_content text not null check (char_length(proposal_content) between 1 and 8000),
  writing_style text not null default 'Professional' check (
    writing_style in ('Professional', 'Friendly', 'Confident', 'Concise')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for fast per-user history ordered newest-first
create index if not exists idx_proposals_user_created_at
  on public.proposals (user_id, created_at desc);

-- 2. Keep updated_at current on every update
create or replace function public.handle_proposals_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'trg_proposals_updated_at'
      and tgrelid = 'public.proposals'::regclass
  ) then
    create trigger trg_proposals_updated_at
      before update on public.proposals
      for each row
      execute function public.handle_proposals_updated_at();
  end if;
end;
$$;

-- 3. Enable Row Level Security (RLS) so each user accesses ONLY their own proposals
alter table public.proposals enable row level security;

revoke all on table public.proposals from anon;
grant select, insert, update, delete on table public.proposals to authenticated;

-- 4. Non-destructive, idempotent RLS policies scoped to (select auth.uid())
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'proposals'
      and policyname = 'Users can view their own proposals'
  ) then
    create policy "Users can view their own proposals"
      on public.proposals
      for select
      to authenticated
      using ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'proposals'
      and policyname = 'Users can create their own proposals'
  ) then
    create policy "Users can create their own proposals"
      on public.proposals
      for insert
      to authenticated
      with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'proposals'
      and policyname = 'Users can update their own proposals'
  ) then
    create policy "Users can update their own proposals"
      on public.proposals
      for update
      to authenticated
      using ((select auth.uid()) = user_id)
      with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'proposals'
      and policyname = 'Users can delete their own proposals'
  ) then
    create policy "Users can delete their own proposals"
      on public.proposals
      for delete
      to authenticated
      using ((select auth.uid()) = user_id);
  end if;
end;
$$;
