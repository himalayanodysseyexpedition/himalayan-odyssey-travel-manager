# Plugin release verification and rollback

## Release gate
1. Read current main and scope the change in a branch. Record the previously verified revision and the exact affected files. Keep public and private access separated.
2. Require successful static-site quality CI, including AI Control Centre, private summary API and room management fixture tests. Review the exact PR diff and confirm no conflicts before merge.
3. After deployment, run `python3 tests/verify_plugin_release.py` from the intended released main revision. It compares the public admin login shell, versioned AI/room script references and normalized SHA-256 digests. A network failure is BLOCKED, not a pass. MISMATCH may mean stale CDN, pending deployment or another newer release; investigate before reverting. Run from a trusted network. A diagnostic on a PR is advisory only, not proof its unmerged code is deployed.
4. Confirm owner login, summary, health checks and logout on mobile and desktop; use legitimate authorized sessions. For hotel integration, verify owner-supplied room inventory and guest popup without a fake booking. Keep any customer information out of logs.
5. Check actual API/MCP version and smoke tests independently. A matching web asset is not proof of backend or full release health.

## Recovery
- On required CI failure, do not merge. Repair and retest the branch.
- If production has a confirmed regression, identify the affected release, impact, dependency compatibility and last verified good revision. Check concurrent changes. Do not roll back due solely to a timeout or stale asset.
- For source-only regression, prepare a narrowly scoped revert PR, review it and run the full quality checks. Merge only under existing authorization. Verify deployed assets and affected functionality again. Do not force-push or revert unrelated user changes.
- Worker and database releases are separate: record the verified prior Worker version and compatibility before considering a rollback. Do not apply a production rollback, change DNS, alter access policies, restore database data, or change deployment settings without the appropriate explicit authorization and backup/recovery plan.
- Record UTC timestamp, commit, test evidence, failure reason, recovery outcome and remaining blockers. Do not store secrets or private metrics in the repository.

This is a supervised recovery procedure, not an unattended production rollback service. No deployment, infrastructure or database setting is changed by these checks.

## Isolated recovery rehearsal
Run `python3 -m unittest discover -s tests -p test_plugin_recovery.py -v` in the repository. The tests create disposable Git repositories with no remotes. They exercise a scoped revert, conflict detection and abort, failed validation without changing main, and preserved commit history. These tests do not roll back the production website, Worker, Supabase, or any real release. A failed test blocks the normal quality gate; it does not trigger an automatic production revert.
