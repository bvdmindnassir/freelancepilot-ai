begin;

create or replace function public.check_invoice_edit() returns trigger
language plpgsql set search_path = '' as $$
declare
  paid numeric;
begin
  select coalesce(sum(amount), 0) into paid from public.payments where invoice_id = new.id;
  if new.amount < paid then
    raise exception 'Amount cannot be less than what has already been paid';
  end if;
  new.status := case
    when paid >= new.amount then 'Paid'
    when new.due_date < current_date then 'Overdue'
    else 'Pending'
  end;
  new.updated_at := now();
  return new;
end $$;

create trigger invoices_check_edit before update of amount, due_date on public.invoices
  for each row execute function public.check_invoice_edit();

commit;
