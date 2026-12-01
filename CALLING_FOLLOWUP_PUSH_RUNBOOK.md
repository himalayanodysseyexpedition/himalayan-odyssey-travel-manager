# Calling Desk scheduled follow-up push — review / activation runbook

Status: candidate only. No database migration, cron activation or Edge deployment has been performed.
Existing registered Calling Desk device subscriptions are reused. No guest messaging, guest name, phone, itinerary or other guest data is sent in notification payloads. Staff receive reminders for assigned leads; admin receives an overview alert on registered devices. No new paid vendor is required, subject to existing Supabase plan quotas.

## Activation gates
1. Confirm explicit approval for this database migration and production Edge Function deployment. Securely back up the production database and verify recovery in an isolated environment. Save the original deployed calling-desk-push source privately for rollback. Never export secrets or contact data to the repository.
2. Test the review SQL on the restored database: apply `supabase/calling-followup-push-review.sql` in a transaction; verify RLS and privileges (no anon/authenticated access), all original event kinds, latest-log selection, archived/closed lead exclusion, current owner, and the ledger unique key. Cron must not be active during this step.
3. Deploy the reviewed Edge candidate at `supabase/review/calling-desk-push/index.ts` to the existing calling-desk-push function using its existing verify_jwt=false setting and one-time event-token authentication. Verify with a dedicated test device only. Do not send real customer or staff notifications during tests without consent.
4. After approval, apply the SQL to production, verify schema/advisors, then activate the separate cron job with a trusted database owner:
   `select cron.schedule('hoe-calling-followup-push-v1','*/5 * * * *','select private.calling_followup_push_tick()');`
   Verify exactly one such job exists and cron executions complete. The first real run may include previously overdue follow-ups. Confirm this is wanted before activation.
5. Check aggregate ledger/dispatch statistics, cron history and device test. An enqueued event or successful push-provider request is not proof a human read the notification. Failed events are not retried automatically to avoid repeated alerts; investigate failures separately. Existing session-based alerts can still appear while the dashboard is open.

## Safe pause / rollback
- Emergency pause: use the existing Automation Centre global pause; the scheduler will return without queuing when paused.
- Stop only this job: `select cron.unschedule('hoe-calling-followup-push-v1');` Confirm it is stopped. Other jobs must remain untouched.
- Leave the ledger and expanded event constraint intact to avoid re-queuing already processed reminders. Restore the previous Edge source only after existing follow-up events are finished or expired; the previous handler uses a generic fallback for unknown event kinds.
- If full schema rollback is explicitly approved, wait until no followup events remain (existing sender prunes old events after 7 days), then restore the original kind constraint and remove the new function/table only after a backup. Do not delete historical records merely to force the original constraint.
- Never reset the ledger while the scheduler is active.
- Notifications are limited to 09:00–18:59 IST and up to 20 registered devices per run. Each due call-log ID is queued once per device; new follow-up records can generate new reminders. Current assignment is checked when enqueued; the notification contains no private customer data.
- Browser/OS push permission, supported PWA installation where required, and a working subscription are still necessary. No guarantee of instantaneous device delivery.
