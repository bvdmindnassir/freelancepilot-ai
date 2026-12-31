-- FreelancePilot AI
-- Phase 7: Secure Invoices and Payments
-- Intended for initial setup of new invoices/payments tables.

begin;

-- =====================================================
-- 1. CLIENT OWNERSHIP CONSTRAINT
-- =====================================================

-- Required for composite foreign keys.
-- Existing client records are preserved.

alter table public.clients
add constraint clients_id_user_id_unique
unique (id, user_id);

-- =====================================================
-- 2. INVOICES TABLE
-- =====================================================

create table public.invoices (

    id uuid primary key default gen_random_uuid(),

    user_id uuid not null
        references auth.users(id)
        on delete cascade,

    client_id uuid not null,

    invoice_number text not null,

    project_name text not null,

    amount numeric(12,2) not null
        check (amount >= 0),

    currency text not null default 'USD'
        check (currency in ('USD', 'KES')),

    status text not null default 'Pending'
        check (
            status in (
                'Pending',
                'Paid',
                'Overdue'
            )
        ),

    issued_date date not null default current_date,

    due_date date not null,

    notes text,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now(),

    constraint invoices_user_number_unique
        unique (user_id, invoice_number),

    constraint invoices_id_user_unique
        unique (id, user_id),

    constraint invoices_client_owner_fk
        foreign key (client_id, user_id)
        references public.clients(id, user_id)
);

-- =====================================================
-- 3. PAYMENTS TABLE
-- =====================================================

create table public.payments (

    id uuid primary key default gen_random_uuid(),

    user_id uuid not null
        references auth.users(id)
        on delete cascade,

    invoice_id uuid not null,

    amount numeric(12,2) not null
        check (amount > 0),

    currency text not null
        check (currency in ('USD', 'KES')),

    payment_date date not null default current_date,

    payment_method text,

    notes text,

    created_at timestamptz not null default now(),

    constraint payments_invoice_owner_fk
        foreign key (invoice_id, user_id)
        references public.invoices(id, user_id)
        on delete cascade
);

-- =====================================================
-- 4. INDEXES
-- =====================================================

create index idx_invoices_user_id
on public.invoices(user_id);

create index idx_invoices_client_id
on public.invoices(client_id);

create index idx_payments_user_id
on public.payments(user_id);

create index idx_payments_invoice_id
on public.payments(invoice_id);

-- =====================================================
-- 5. ENABLE ROW LEVEL SECURITY
-- =====================================================

alter table public.invoices
enable row level security;

alter table public.payments
enable row level security;

-- =====================================================
-- 6. DATABASE PRIVILEGES
-- =====================================================

revoke all on public.invoices from anon;
revoke all on public.payments from anon;

grant select, insert, update, delete
on public.invoices to authenticated;

grant select, insert, update, delete
on public.payments to authenticated;

-- =====================================================
-- 7. INVOICE RLS POLICIES
-- =====================================================

create policy "Users view own invoices"
on public.invoices
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users create own invoices"
on public.invoices
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users update own invoices"
on public.invoices
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users delete own invoices"
on public.invoices
for delete
to authenticated
using ((select auth.uid()) = user_id);

-- =====================================================
-- 8. PAYMENT RLS POLICIES
-- =====================================================

create policy "Users view own payments"
on public.payments
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users create own payments"
on public.payments
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users update own payments"
on public.payments
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users delete own payments"
on public.payments
for delete
to authenticated
using ((select auth.uid()) = user_id);

commit;