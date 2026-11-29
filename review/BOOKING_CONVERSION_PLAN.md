# Atomic booking conversion — review candidate

Status: draft for isolated verification, NOT applied or wired into the website. SQL lives under review/, outside automatic migrations.

## Design
Use one security-invoker RPC, existing owner-scoped RLS and a unique (owner_id, source_lead_id) constraint. Derive the lead, owner and attribution from the database, not from client-supplied notes. Serialize competing calls per owner and lead, return the previously created booking on retry, and commit the insert and lead cleanup together. The existing Calling Desk cascade is preserved. An exception during cleanup rolls back the booking. Historical partial conversions with an existing marker require manual reconciliation; never automatically delete or merge historic rows. Existing direct bookings retain a null source_lead_id.

## Before production approval
- Verify all production writers, grants, triggers, schema and RLS, including anonymous sign-in configuration and Calling Desk assignment effects. Review with actual owner authorization and validate a dedicated staging copy. Verify API schema exposure and RPC grants; never grant service-role credentials to the browser.
- Check historical duplicate markers and surviving leads privately using aggregates; reconcile any conflicts with the owner. No automatic backfill. The legacy frontend must not coexist with the new writer during cutover; otherwise it can bypass the source key. Review locking and any needed compatibility safeguards.
- Take an approved restorable backup and record the exact schema/previous frontend version; test recovery in staging. Obtain separate explicit approval for migration and production deployment. Use the Supabase migration workflow for the reviewed migration, not this review file directly.
- A separately reviewed frontend change must replace both legacy writes with the single RPC, handle errors without claiming success, and reload only after confirmation. A retry returns the original booking without changing its amounts. A physically deleted booking is outside this retry guarantee; review deletion policy before activation.
- Verify authorized owner and unrelated real sessions, concurrent requests, failed cleanup, financial totals, and a legitimate conversion. Do not create synthetic production bookings.

## Rollback
Before any real cutover, test a rollback on a restorable copy. Disable the new writer, restore the previously approved client only after checking compatibility and reconciling in-flight conversions. Prefer retaining the nullable source key and unique constraint to preserve audit/idempotency history; do not blindly drop columns, delete bookings, restore over live records or reinstate a risky legacy writer. Remove the RPC only after confirming no clients use it and obtaining approval. Restore from backup only under a separately approved recovery plan, accounting for concurrent records.

## Test boundary
The CI rehearsal uses an isolated local PostgreSQL database with synthetic rows and representative owner policies, not Supabase production or real JWTs. The proposal must not be treated as a deployed fix.

## Backup and recovery evidence gate
Before the production migration, the authorized owner must generate a private logical backup (Supabase CLI database dump, or approved backup mechanism) and verify restoration into an isolated matching environment. Follow https://supabase.com/docs/guides/platform/backups and https://supabase.com/docs/guides/local-development/restoring-downloaded-backup. Record timestamp, PostgreSQL version, covered schemas, archive checksum, restore outcome, row counts and RLS/constraints checks without private contents. Include required roles, Auth and application dependencies; Storage objects and project settings require separate coverage. Keep production archives encrypted outside this repository and CI; never commit credentials or customer data. A synthetic backup/restore rehearsal is not a production backup. The new fixture test uses two disposable local databases to verify archive integrity, exact restored synthetic data, RLS isolation, conversion after restore, retry behavior and preservation of the original source. If a current production backup cannot be verified, do not activate the migration.
