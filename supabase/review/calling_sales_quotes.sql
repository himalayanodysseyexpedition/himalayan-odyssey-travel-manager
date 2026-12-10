-- Additive, owner-only quotation and manually recorded booking ledger.
create table public.calling_sales_quotes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.calling_leads(id) on delete restrict,
  created_at timestamptz not null default now(),
  total numeric(12,2) not null check (total > 0),
  advance_received numeric(12,2) not null default 0 check (advance_received >= 0 and advance_received <= total),
  booking_status text not null default 'draft' check (booking_status in ('draft','sent','awaiting_advance','confirmed','cancelled')),
  payment_note text not null default '' check (char_length(payment_note) <= 500),
  quote_payload jsonb not null check (jsonb_typeof(quote_payload) = 'object' and octet_length(quote_payload::text) <= 100000),
  constraint calling_sales_confirmed_payment check (booking_status <> 'confirmed' or (advance_received > 0 and char_length(btrim(payment_note)) > 0))
);
create index calling_sales_quotes_lead_idx on public.calling_sales_quotes(lead_id);
create unique index calling_sales_one_confirmed_per_lead on public.calling_sales_quotes(lead_id) where booking_status = 'confirmed';
alter table public.calling_sales_quotes enable row level security;
revoke all on public.calling_sales_quotes from public, anon, authenticated;
grant select on public.calling_sales_quotes to authenticated;
grant insert (lead_id,total,quote_payload) on public.calling_sales_quotes to authenticated;
grant update (booking_status,advance_received,payment_note) on public.calling_sales_quotes to authenticated;
create policy calling_sales_owner_read on public.calling_sales_quotes for select to authenticated using ((select auth.uid()) = '79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid);
create policy calling_sales_owner_insert on public.calling_sales_quotes for insert to authenticated with check ((select auth.uid()) = '79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid and exists (select 1 from public.calling_leads l where l.id = lead_id and l.archived_at is null));
create policy calling_sales_owner_update on public.calling_sales_quotes for update to authenticated using ((select auth.uid()) = '79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid) with check ((select auth.uid()) = '79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid);
