-- Disposable PostgreSQL CI database ONLY.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to authenticated,anon;
create table public.leads(id uuid primary key,owner_id uuid not null,customer_id uuid,destination text,travel_date date,travellers integer,source text,source_details text,notes text);
create table public.bookings(id uuid primary key default gen_random_uuid(),owner_id uuid not null,customer_id uuid,destination text,start_date date,travellers integer,package_quantity integer not null check(package_quantity>=1),total_amount numeric,supplier_cost_per_package numeric,supplier_details text,amount_paid numeric,notes text);
create table public.calling_leads(id uuid primary key references public.leads(id) on delete cascade);
alter table public.leads enable row level security;
alter table public.bookings enable row level security;
create policy own_leads on public.leads for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy own_bookings on public.bookings for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
grant select,insert,update,delete on public.leads,public.bookings to authenticated;
create function public.fixture_fail_cleanup() returns trigger language plpgsql as $$begin if old.destination='fail-cleanup' then raise exception 'fixture cleanup failure'; end if; return old; end;$$;
create trigger fixture_fail_cleanup before delete on public.leads for each row execute function public.fixture_fail_cleanup();
