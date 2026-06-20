create table if not exists public.saved_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_name text not null,
  status text not null,
  fit text not null,
  buying_signal integer not null,
  content_impact integer not null,
  ai_visibility integer not null,
  sales_readiness integer not null,
  next_action text not null,
  proof_text text not null,
  report_text text not null,
  created_at timestamptz not null default now()
);

alter table public.saved_reports enable row level security;

create policy "Users can read their own reports"
on public.saved_reports
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can create their own reports"
on public.saved_reports
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can delete their own reports"
on public.saved_reports
for delete
to authenticated
using (auth.uid() = user_id);

create or replace function public.set_saved_report_user_id()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.user_id = auth.uid();
  return new;
end;
$$;

drop trigger if exists saved_reports_set_user_id on public.saved_reports;

create trigger saved_reports_set_user_id
before insert on public.saved_reports
for each row
execute function public.set_saved_report_user_id();
