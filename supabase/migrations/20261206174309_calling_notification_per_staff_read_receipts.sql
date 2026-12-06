create table public.calling_notification_reads (
 user_id uuid not null references auth.users(id) on delete cascade,
 lead_id uuid not null references public.calling_leads(id) on delete cascade,
 read_at timestamptz not null default now(),
 primary key(user_id,lead_id)
);
alter table public.calling_notification_reads enable row level security;
revoke all on public.calling_notification_reads from public, anon, authenticated;
grant select, insert on public.calling_notification_reads to authenticated;
create policy calling_notification_reads_own_select on public.calling_notification_reads for select to authenticated using (
 user_id=(select auth.uid()) and ((select auth.uid())='79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid or exists (select 1 from public.calling_staff s where s.user_id=(select auth.uid())))
);
create policy calling_notification_reads_own_insert on public.calling_notification_reads for insert to authenticated with check (
 user_id=(select auth.uid()) and ((select auth.uid())='79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid or exists (select 1 from public.calling_staff s where s.user_id=(select auth.uid())))
);
create index calling_notification_reads_lead_idx on public.calling_notification_reads(lead_id);
