-- Review-only change. Apply after explicit production database approval.
-- Website enquiry Edge Function uses service_role and source='Website'.
-- Manual CRM entries can also select Website, so the source label alone is insufficient.
-- No lead records, subscriptions, permissions, or live sync triggers change.
BEGIN;
CREATE OR REPLACE FUNCTION private.calling_push_lead_event()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
BEGIN
 IF TG_OP <> 'INSERT' THEN RETURN NULL; END IF;
 IF NEW.archived_at IS NOT NULL OR NEW.source IS DISTINCT FROM 'Website' THEN RETURN NULL; END IF;
 IF coalesce(auth.jwt()->>'role','') <> 'service_role'
    AND coalesce(current_setting('role',true),'') <> 'service_role' THEN RETURN NULL; END IF;
 PERFORM private.calling_push_enqueue('new',true,ARRAY[]::uuid[],NULL);
 RETURN NULL;
EXCEPTION WHEN OTHERS THEN
 RAISE WARNING 'Calling Desk push enqueue failed; lead change preserved';
 RETURN NULL;
END $function$;
COMMIT;

-- Rollback: execute the exact previous definition below in a transaction.
-- Before applying, compare pg_get_functiondef to this saved baseline.
-- CREATE OR REPLACE FUNCTION private.calling_push_lead_event()
--  RETURNS trigger
--  LANGUAGE plpgsql
--  SECURITY DEFINER
--  SET search_path TO ''
-- AS $function$
-- declare a uuid; b uuid; kind text; was_visible boolean:=false; is_visible boolean:=false;
-- begin
--  if tg_op<>'INSERT' then a:=old.assigned_staff_id;was_visible:=old.archived_at is null;end if;
--  if tg_op<>'DELETE' then b:=new.assigned_staff_id;is_visible:=new.archived_at is null;end if;
--  if not was_visible and not is_visible then return null;end if;
--  if tg_op='UPDATE' and old is not distinct from new then return null;end if;
--  kind:=case when tg_op='INSERT' then 'new' when not is_visible then 'removed' when not was_visible or (a is not null and b is null) then 'released' when a is distinct from b then 'assigned' else 'updated' end;
--  perform private.calling_push_enqueue(kind,(was_visible and a is null) or (is_visible and b is null),array_remove(array[a,b],null),null);
--  return null;
-- exception when others then
--  raise warning 'Calling Desk push enqueue failed; lead change preserved';
--  return null;
-- end $function$
-- 
