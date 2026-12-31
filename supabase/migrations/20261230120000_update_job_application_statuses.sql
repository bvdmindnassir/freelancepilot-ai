begin;

alter table public.job_applications
  drop constraint if exists job_applications_status_check;

update public.job_applications set status = 'Applied' where status = 'Saved';
update public.job_applications set status = 'Declined' where status = 'Rejected';

alter table public.job_applications
  alter column status set default 'Applied';

alter table public.job_applications
  add constraint job_applications_status_check
  check (status in ('Applied', 'Proposal Sent', 'Interviewing', 'Accepted', 'Declined'));

commit;
