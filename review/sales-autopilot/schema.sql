-- Review candidate only. Not an automatic migration. Test on isolated staging with synthetic records.
begin;
create table public.hoe_sales_agent_settings (
 singleton boolean primary key default true check(singleton), enabled boolean not null default false,
 updated_at timestamptz not null default now()
);
insert into public.hoe_sales_agent_settings(singleton,enabled) values(true,false);
create table public.hoe_sales_agent_state (
 lead_id uuid primary key references public.calling_leads(id) on delete restrict,
 consent_at timestamptz, consent_source text, opted_out_at timestamptz,
 last_inbound_at timestamptz, next_followup_at timestamptz,
 followup_count integer not null default 0 check(followup_count between 0 and 2),
 stage text not null default 'needs_review' check(stage in ('needs_review','qualify','match','offer','agreed','held','awaiting_payment','paid_review','booked','stopped')),
 quote_id uuid references public.calling_sales_quotes(id) on delete restrict,
 updated_at timestamptz not null default now(),
 check(consent_at is null or nullif(btrim(consent_source),'') is not null)
);
create table public.hoe_sales_agent_inbox (
 provider text not null check(provider in ('whatsapp','razorpay')),
 event_id text not null check(length(event_id) between 1 and 250),
 payload jsonb not null, received_at timestamptz not null default now(),
 processed_at timestamptz, primary key(provider,event_id)
);
create table public.hoe_sales_agent_outbox (
 id uuid primary key default gen_random_uuid(), lead_id uuid not null references public.hoe_sales_agent_state(lead_id),
 dedupe_key text unique not null, payload jsonb not null, status text not null default 'pending_review' check(status in ('pending_review','sending','sent','uncertain','cancelled')),
 created_at timestamptz not null default now(), provider_message_id text unique
);
alter table public.hoe_sales_agent_settings enable row level security;
alter table public.hoe_sales_agent_state enable row level security;
alter table public.hoe_sales_agent_inbox enable row level security;
alter table public.hoe_sales_agent_outbox enable row level security;
revoke all on public.hoe_sales_agent_settings,public.hoe_sales_agent_state,public.hoe_sales_agent_inbox,public.hoe_sales_agent_outbox from public,anon,authenticated;
grant select,insert,update on public.hoe_sales_agent_settings,public.hoe_sales_agent_state,public.hoe_sales_agent_inbox,public.hoe_sales_agent_outbox to service_role;
commit;
-- No client access, no scheduling, no production activation. Separate owner-authenticated API required.
