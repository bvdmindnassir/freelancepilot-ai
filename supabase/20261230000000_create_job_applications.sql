-- FreelancePilot AI
-- Phase 5: Job Applications

create extension if not exists pgcrypto;

create table if not exists public.job_applications (

    id uuid primary key default gen_random_uuid(),

    user_id uuid not null
        references auth.users(id)
        on delete cascade,

    job_title text not null,

    client_name text not null,

    company text,

    platform text not null,

    job_url text,

    job_description text,

    budget numeric(12,2) default 0,

    currency text not null default 'USD',

    budget_type text not null default 'Fixed'
        check (budget_type in ('Fixed', 'Hourly')),

    status text not null default 'Saved'
        check (
            status in (
                'Saved',
                'Applied',
                'Interviewing',
                'Accepted',
                'Rejected'
            )
        ),

    notes text,

    application_deadline date,

    applied_date date,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now()
);

-- Index for user-specific applications
create index if not exists idx_job_applications_user_id
on public.job_applications(user_id);

-- Enable Row Level Security
alter table public.job_applications
enable row level security;

-- Remove anonymous access
revoke all on public.job_applications from anon;

-- Grant authenticated users CRUD permissions
grant select, insert, update, delete
on public.job_applications to authenticated;

-- SELECT policy
create policy "Users can view own applications"
on public.job_applications
for select
to authenticated
using ((select auth.uid()) = user_id);

-- INSERT policy
create policy "Users can create own applications"
on public.job_applications
for insert
to authenticated
with check ((select auth.uid()) = user_id);

-- UPDATE policy
create policy "Users can update own applications"
on public.job_applications
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- DELETE policy
create policy "Users can delete own applications"
on public.job_applications
for delete
to authenticated
using ((select auth.uid()) = user_id);