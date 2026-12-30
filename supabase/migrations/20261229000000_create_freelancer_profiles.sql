-- FreelancePilot AI
-- Freelancer Profiles Database Migration
-- Creates the freelancer_profiles table with RLS.

-- 1. Enable UUID generation support
create extension if not exists pgcrypto;

-- 2. Create freelancer profiles table
create table if not exists public.freelancer_profiles (
    id uuid primary key default gen_random_uuid(),

    user_id uuid not null unique
        references auth.users (id)
        on delete cascade,

    full_name text not null,

    professional_title text not null,

    biography text not null default '',

    skills text[] not null default '{}',

    years_of_experience integer not null default 0
        check (
            years_of_experience >= 0
            and years_of_experience <= 70
        ),

    portfolio_url text,

    hourly_rate numeric(10, 2) not null default 0
        check (
            hourly_rate >= 0
            and hourly_rate <= 100000
        ),

    country text not null,

    preferred_currency text not null default 'USD'
        check (
            preferred_currency in (
                'USD', 'EUR', 'GBP', 'CAD',
                'AUD', 'AED', 'SAR', 'EGP',
                'KES', 'INR', 'JPY', 'SGD'
            )
        ),

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now(),

    constraint portfolio_url_http_check
        check (
            portfolio_url is null
            or portfolio_url = ''
            or portfolio_url ~* '^https?://'
        )
);

-- 3. Automatically update the updated_at column
create or replace function
    public.handle_freelancer_profile_updated_at()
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

-- 4. Create the update trigger if missing
do $$
begin
    if not exists (
        select 1
        from pg_trigger
        where tgname = 'trg_freelancer_profiles_updated_at'
        and tgrelid = 'public.freelancer_profiles'::regclass
    ) then

        create trigger trg_freelancer_profiles_updated_at
        before update on public.freelancer_profiles
        for each row
        execute function
            public.handle_freelancer_profile_updated_at();

    end if;
end;
$$;

-- 5. Enable Row Level Security
alter table public.freelancer_profiles
enable row level security;

-- 6. Restrict database privileges
revoke all on table public.freelancer_profiles
from anon;

grant select, insert, update, delete
on table public.freelancer_profiles
to authenticated;

-- 7. Create user-specific RLS policies
do $$
begin

    -- SELECT: Users can view their own profiles
    if not exists (
        select 1
        from pg_policies
        where schemaname = 'public'
        and tablename = 'freelancer_profiles'
        and policyname =
            'Users can view their own freelancer profile'
    ) then

        create policy
            "Users can view their own freelancer profile"
        on public.freelancer_profiles
        for select
        to authenticated
        using (
            (select auth.uid()) = user_id
        );

    end if;

    -- INSERT: Users can create their own profiles
    if not exists (
        select 1
        from pg_policies
        where schemaname = 'public'
        and tablename = 'freelancer_profiles'
        and policyname =
            'Users can create their own freelancer profile'
    ) then

        create policy
            "Users can create their own freelancer profile"
        on public.freelancer_profiles
        for insert
        to authenticated
        with check (
            (select auth.uid()) = user_id
        );

    end if;

    -- UPDATE: Users can update their own profiles
    if not exists (
        select 1
        from pg_policies
        where schemaname = 'public'
        and tablename = 'freelancer_profiles'
        and policyname =
            'Users can update their own freelancer profile'
    ) then

        create policy
            "Users can update their own freelancer profile"
        on public.freelancer_profiles
        for update
        to authenticated
        using (
            (select auth.uid()) = user_id
        )
        with check (
            (select auth.uid()) = user_id
        );

    end if;

    -- DELETE: Users can delete their own profiles
    if not exists (
        select 1
        from pg_policies
        where schemaname = 'public'
        and tablename = 'freelancer_profiles'
        and policyname =
            'Users can delete their own freelancer profile'
    ) then

        create policy
            "Users can delete their own freelancer profile"
        on public.freelancer_profiles
        for delete
        to authenticated
        using (
            (select auth.uid()) = user_id
        );

    end if;

end;
$$;