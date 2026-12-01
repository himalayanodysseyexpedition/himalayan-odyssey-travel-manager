-- Review candidate. Do NOT execute in production without verified backup,
-- isolated restore and explicit migration/Edge Function/cron approval.
-- Apply in a transaction; the scheduler is deliberately not enabled here.
begin;
-- Preserve all existing push event kinds and add a distinct reminder kind.
alter table private.calling_push_events
  drop constraint calling_push_events_kind_check,
  add constraint calling_push_events_kind_check
  check (kind in ('init','new','updated','assigned','released','removed','test','followup'));

-- A ledger of queued (not confirmed delivered) reminders. No guest contact data.
create table private.calling_followup_push_ledger (
  device_id uuid not null,
  log_id uuid not null,
  event_id uuid not null,
  queued_at timestamptz not null default now(),
  primary key (device_id, log_id)
);
alter table private.calling_followup_push_ledger enable row level security;
revoke all on private.calling_followup_push_ledger from public, anon, authenticated;

-- Private invoker-only scheduler: run as the trusted cron/database owner.
create function private.calling_followup_push_tick()
returns integer
language plpgsql
security invoker
set search_path = ''
as $fn$
declare
  target record;
  eid uuid;
  queued integer := 0;
begin
  -- Quiet hours, global emergency pause and concurrent-run guard.
  if extract(hour from now() at time zone 'Asia/Kolkata') not between 9 and 18
     or not exists (select 1 from public.hoe_automation_control c where c.id=1 and c.paused is false)
     or not pg_catalog.pg_try_advisory_xact_lock(5361201, 3) then
    return 0;
  end if;

  for target in
    with latest as (
      select distinct on (g.lead_id) g.id, g.lead_id, g.outcome, g.follow_up_at
      from public.calling_logs g
      where g.outcome <> 'Dial opened'
      order by g.lead_id,g.created_at desc,g.id desc
    ), eligible as (
      select d.id device_id,d.user_id,x.id log_id,x.follow_up_at
      from latest x
      join public.calling_leads l on l.id=x.lead_id
      join private.calling_push_devices d
        on (d.user_id=l.assigned_staff_id or d.user_id='79482db3-a3f7-4773-bb8d-5a79c9d10237'::uuid)
      where l.archived_at is null
        and x.follow_up_at <= now()
        and x.outcome not in ('Booked','Not interested','Wrong number','Confirmed','Lost')
        and coalesce(l.lead_status,'') not in ('Booked','Not interested','Wrong number','Confirmed','Lost')
        and private.calling_push_authorized(d.user_id)
        and private.calling_push_endpoint_valid(d.endpoint)
        and not exists (
          select 1 from private.calling_followup_push_ledger h
          where h.device_id=d.id and h.log_id=x.id
        )
    )
    select e.device_id,e.user_id,array_agg(e.log_id order by e.log_id) log_ids
    from eligible e
    group by e.device_id,e.user_id
    order by min(e.follow_up_at),e.device_id
    limit 20
  loop
    -- Target one authorized device, so the existing sender will not add
    -- the admin implicitly to a staff-only event. Admin has its own batch.
    eid := private.calling_push_enqueue('followup',false,array[target.user_id],target.device_id);
    if eid is not null then
      insert into private.calling_followup_push_ledger(device_id,log_id,event_id)
      select target.device_id,u.log_id,eid from unnest(target.log_ids) as u(log_id)
      on conflict (device_id,log_id) do nothing;
      queued := queued+1;
    end if;
  end loop;
  return queued;
end
$fn$;
revoke all on function private.calling_followup_push_tick() from public, anon, authenticated;
commit;
-- Activation is a separate approved action; see CALLING_FOLLOWUP_PUSH_RUNBOOK.md.
