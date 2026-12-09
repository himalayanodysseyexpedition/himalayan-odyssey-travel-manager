-- Isolated admin-only B2B prospect register; no access to guest records.
begin;
create table public.sellbird_b2b_prospects (
 id uuid primary key default gen_random_uuid(),
 email text not null unique check (length(email) between 3 and 254 and email=lower(trim(email))),
 company_name text not null check (length(company_name) between 1 and 250),
 website text not null default '' check (length(website)<=1000),
 contact_name text not null default '' check (length(contact_name)<=200),
 source text not null default 'Sellbird CSV' check (length(source)<=200),
 status text not null default 'review' check (status in ('review','qualified','contacted','replied','partner','do_not_contact')),
 created_at timestamptz not null default now()
);
alter table public.sellbird_b2b_prospects enable row level security;
revoke all on public.sellbird_b2b_prospects from public, anon, authenticated;
grant select, insert on public.sellbird_b2b_prospects to authenticated;
grant update(status) on public.sellbird_b2b_prospects to authenticated;
create policy sellbird_admin_read on public.sellbird_b2b_prospects for select to authenticated using ((select auth.uid())='79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid);
create policy sellbird_admin_insert on public.sellbird_b2b_prospects for insert to authenticated with check ((select auth.uid())='79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid and status='review');
create policy sellbird_admin_update on public.sellbird_b2b_prospects for update to authenticated using ((select auth.uid())='79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid and status<>'do_not_contact') with check ((select auth.uid())='79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid);
commit;
