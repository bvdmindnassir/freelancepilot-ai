begin;

alter table public.invoices
  add constraint invoices_amount_positive check (amount > 0);

create or replace function public.check_payment() returns trigger
language plpgsql set search_path = '' as $$
declare
  inv public.invoices%rowtype;
  paid numeric;
begin
  -- Lock the invoice so two payments cannot both pass the balance check.
  select * into inv from public.invoices where id = new.invoice_id for update;
  if new.currency <> inv.currency then
    raise exception 'Payment currency must match the invoice';
  end if;
  select coalesce(sum(amount), 0) into paid from public.payments
    where invoice_id = new.invoice_id and id <> new.id;
  if paid + new.amount > inv.amount then
    raise exception 'Payment exceeds the invoice balance';
  end if;
  return new;
end $$;

create or replace function public.sync_invoice_status() returns trigger
language plpgsql set search_path = '' as $$
begin
  update public.invoices i set
    status = case
      when (select coalesce(sum(p.amount), 0) from public.payments p where p.invoice_id = i.id) >= i.amount then 'Paid'
      when i.due_date < current_date then 'Overdue'
      else 'Pending'
    end,
    updated_at = now()
  where i.id in (old.invoice_id, new.invoice_id);
  return null;
end $$;

create trigger payments_check before insert or update on public.payments
  for each row execute function public.check_payment();
create trigger payments_sync after insert or update or delete on public.payments
  for each row execute function public.sync_invoice_status();

commit;
