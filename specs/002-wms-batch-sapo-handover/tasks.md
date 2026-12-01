# Tasks: WMS batch receiving and Sapo handover

Task status distinguishes local implementation evidence from production acceptance. Keep `/kho/` sandbox writes isolated from `wms_500kg.json`.

## Local code and regressions

- [x] `WMS-001` Allow version control for reviewed `/kho/` application source while keeping data, backups, uploads, and runtime configuration ignored.
- [x] `WMS-002` Keep a fully counted batch in `IN_INSPECTION` until all handover verification gates pass.
- [x] `WMS-003` Hide customs taxable value from WAREHOUSE responses while preserving it for ACCOUNTANT.
- [x] `WMS-004` Add synthetic helper coverage for sandbox path resolution, cost projection, lifecycle, CSV formula defense, source-row parsing, audit append, and idempotency persistence.
- [x] `WMS-005` Add isolated HTTP tests for preview/create, duplicate source documents, allocation discrepancies, and request replay.
- [x] `WMS-006` Add isolated HTTP tests for accountant cost approval, image/SKU verification, Sapo export eligibility, and recording PON/PCN/PRN results.
- [x] `WMS-007` Exercise the complete receive-to-Sapo flow in sandbox using synthetic records and verify exported CSV/JSON against the contract.
- [x] `WMS-011` Save the previous valid JSON snapshot before WMS mutations, fail closed when backup cannot be written, and verify sandbox rollback.

## Operational acceptance

- [x] `WMS-008` Confirm `/kho/` PHP/runtime and protected file paths on the hosting server without writing production data.
- [ ] `WMS-009` Complete role-based warehouse/accounting/approver acceptance and reconcile the actual Sapo import result.
- [ ] `WMS-010` Complete backup/restore and rollback rehearsal before any controlled release.

## Invariants

1. `/kho/` must not auto-post a receipt or stock ledger entry into `/office/`.
2. Tests and sample transactions must resolve to `data/wms_sandbox.json`.
3. Only `ACCOUNTANT`, `APPROVER`, and `ADMIN` may read accounting-cost or customs-taxable values.
4. A checked count alone must not advance a batch to `INSPECTED_VERIFIED` or `COMPLETED`.

## Local follow-up

- [x] `WMS-012` Make all six locked JSON mutation paths reject short/failed writes, flush the completed snapshot, and attempt to restore the previous valid JSON on write failure. Verified with PHP partial-write fixture and isolated API regression tests; this does not close host backup/restore acceptance.
- [x] `WMS-013` Define and test commit/retry semantics for detected synchronous audit-log or idempotency sidecar persistence failures after the primary JSON snapshot is written; roll back the primary data and audit append before returning an error.
- [x] `WMS-014` Add restart recovery for abrupt PHP process termination between primary JSON, audit-log, and idempotency writes; the journal restores the pre-mutation snapshot before the next API action.

## Recheck 2026-11-27

- **VERIFIED LOCAL:** WMS CGI sandbox PASS 181 assertions; service fixture PASS 50 assertions; PHP lint for API/service/tests passed. The synthetic receive-to-Sapo export and PON/PCN/PRN recording flow remains isolated from `wms_500kg.json`.
- **NOT VERIFIED:** Real account/role acceptance and actual Sapo import (`WMS-009`), plus host/staging backup restore and rollback rehearsal (`WMS-010`). These checkboxes remain open.
- **SCOPE:** `/kho/` follows ADR-20261111 and stores WMS state in JSON; MariaDB Office is not a required WMS test backend. Local DB port `33316` has no listener. No production/host write or deployment occurred.

## Local follow-up - WMS-015 - 2026-11-28

- [x] `WMS-015` Validate the complete version-1 mutation-journal schema and sidecar invariants before recovery changes any file.
- **VERIFIED LOCAL:** Test-first regression reproduced recovery accepting a journal without `audit_existed`; service recovery now rejects missing fields, wrong types, inconsistent flags, invalid hashes, and malformed prior idempotency JSON before writing the primary snapshot or sidecars. Invalid journal is retained for inspection.
- **VERIFIED LOCAL:** `tests/wms_batch_service.php` PASS 61 assertions; `tests/wms_api_sandbox.mjs` PASS 181; PHP lint and focused `git diff --check` pass.
- **UNVERIFIED:** Filesystem power-loss durability, real host/staging restore and rollback remain open under WMS-010. No live data, Sapo, host or deployment action occurred.
### WMS-015 extended validator regression - 2026-11-28

- Expanded checks cover malformed prior idempotency JSON, wrong flag type, inconsistent audit metadata, and invalid backup hash format; invalid recovery still leaves all snapshots and the journal untouched.
- VERIFIED LOCAL: service assertions increased to PASS 64; the 181-assertion API sandbox, PHP lint, and focused diff check remain green. The intentional failing-test fixture was removed after verifying its exact workspace path and synthetic contents.
## Local follow-up - WMS-016 - 2026-11-28

- [x] `WMS-016` Read WMS snapshots under a shared lock in API read routes and the server-rendered `/kho/` bootstrap so they wait for in-progress exclusive mutations.
- **VERIFIED LOCAL:** Added `wms_read_locked_contents()` and routed health, data, stock, preview, Sapo JSON/CSV export and initial page data reads through it. Invalid/unavailable snapshots fail closed where the route requires valid records.
- **VERIFIED LOCAL:** Service tests PASS 66; CGI API sandbox PASS 183; PHP lint for service/API/page/tests passes; no direct `file_get_contents($dataFile)` remains in API/page; focused diff check passes.
- **UNVERIFIED:** This is local lock-contract evidence, not concurrent production traffic, host runtime, Sapo import, or WMS-009/WMS-010 acceptance. No deployment or live-data write occurred.
### WMS-016 backup-read follow-up - 2026-11-28

- The recovery fallback that reads the backup while holding the primary mutation lock now also takes a shared lock on the backup file.
- VERIFIED LOCAL: service PASS 66, API sandbox PASS 183, PHP lint for service/API/page/test, and scan confirms no direct primary or backup snapshot reads remain.
## Local follow-up - WMS-017 - 2026-11-28

- [x] `WMS-017` Complete keyboard focus handling for the image, new-batch, and Sapo handover modals in `/kho/`.
- **VERIFIED LOCAL:** All three overlays expose dialog semantics and labels; modal open/close restores focus, focus remains inside the topmost modal for Tab/Shift+Tab, Escape closes the topmost modal, and generated image zoom controls activate with Enter/Space and show a focus ring.
- **VERIFIED LOCAL:** Modal accessibility regression PASS 23; WMS service PASS 66; CGI API sandbox PASS 183; PHP lint and JavaScript syntax checks pass.
- **UNVERIFIED:** No real browser, screen reader, mobile device, role session, hosting or production acceptance occurred. No deployment or live-data write occurred.

## Local follow-up - WMS-018 - 2026-11-28

- [x] `WMS-018` Make Sandbox first-run seed and reset fail closed: validate WMS seed shape, serialize first seeding, use checked atomic snapshot writes, preserve prior audit history, clear idempotency only within the journaled reset, and recover interrupted reset state before serving the next API request.
- **VERIFIED LOCAL:** API sandbox PASS 255 assertions, including malformed/missing seed, reset from a stale backup, backup write failure, interrupted reset recovery, audit/idempotency restoration, sandbox-disabled rejection, and role rejection. Service suite PASS 66; modal accessibility PASS 23; PHP lint for service/API/page passes.
- **DECISION RECORDED:** Sandbox reset preserves the append-only audit history and appends `INIT_SANDBOX`; successful reset clears idempotency, while journal recovery restores its previous bytes on interruption/failure.
- **UNVERIFIED:** Concurrent host traffic, real filesystem durability on production, real role sessions, Sapo import, and staging backup/restore. WMS-009/WMS-010 remain open. No host, database, Sapo, production write, or deployment occurred.

### WMS-018 post-review hardening - 2026-11-28

- Sandbox path validation now runs before pending-journal recovery, preventing recovery from opening an unsafe sandbox symlink path. Atomic snapshot replacement no longer moves the existing canonical backup aside; if the filesystem cannot replace it atomically, the write fails closed and retains the previous target.
- Final local rerun: API sandbox PASS 263 assertions; service PASS 66; modal accessibility PASS 23; PHP lint for service/API/page and Node syntax check passed.
- The backup-failure regression specifically rejects a non-file backup target during preflight. It does not simulate a disk short-write or power loss during the temporary-file write; those remain unverified.
- Final coverage extension: the API sandbox suite now also verifies reset with absent audit/idempotency sidecars; latest result PASS 270 assertions.

## Local follow-up - WMS-019 - 2026-11-28

- [x] `WMS-019` Add deterministic CLI-only fault injection for atomic snapshot persistence used by Sandbox seed/reset; verify partial temp write, flush, and rename failure preserve canonical files, clean temp files, and fail closed.
- **VERIFIED LOCAL:** Service suite PASS 92 assertions. Injected partial-write callback confirms a strict prefix was written; flush, direct rename, second seed publish, and reset backup rename callbacks are asserted to run. Failed first seed removes the already-published backup; failed reset preserves primary, backup, audit, idempotency, and seed without creating a journal. API sandbox PASS 270; PHP lint for service/tests passes.
- **SCOPE:** Fault callbacks require PHP CLI plus the `TTVINA_WMS_TESTING` test constant. No HTTP/query/header/environment failpoint was added; API callers use the regular filesystem path with no injected operations.
- **UNVERIFIED:** This is deterministic local callback simulation, not real disk short-write, power-loss, host filesystem, or production durability evidence. WMS-009/WMS-010 remain open.

## Next local follow-up - WMS-020 - planned

- [ ] `WMS-020` Add synchronized PHP subprocess tests for concurrent first-run seed, identical idempotent create, and snapshot reads during an exclusive write. Prove real overlap without relying on sequential `spawnSync`; keep all state in a synthetic fixture.
- **LIMIT:** Local process/Windows filesystem results will not establish host concurrency or close WMS-009/WMS-010.

## WMS-020 completion addendum - 2026-11-28

- [x] `WMS-020` Completed in `tests/wms_concurrency.mjs`; this addendum resolves the earlier unchecked planning entry above while preserving its original scope and limit.
- **VERIFIED LOCAL:** Three repeat runs each passed 29 assertions. Two PHP CLI workers overlapped first-run seed while one was paused inside the test-only write callback; both then completed with identical valid primary/backup snapshots and no temporary files.
- **VERIFIED LOCAL:** Two asynchronous PHP-CGI requests were synchronized in a disposable copy of `api.php` after the initial idempotency check and before the primary-file lock. Both returned the same batch; the under-lock recheck yielded one original response and one replay, with one batch, item, audit entry and idempotency record.
- **VERIFIED LOCAL:** A PHP CLI writer checked the actual partial JSON prefix through its locked descriptor and held `LOCK_EX`. The Windows runner received `EBUSY` opening the same file without the lock; the PHP shared reader remained pending through a one-second observation window, then returned only the complete snapshot after writer release.
- **LIMIT:** The one-second pending windows are bounded local contention observations, not proof of lock acquisition timing or hosting behavior. API barrier instrumentation exists only in the copied test fixture; no production source failpoint was added. WMS-009/WMS-010 remain open.

## WMS-021 completion addendum - 2026-11-28

- [x] `WMS-021` Read the idempotency sidecar under `LOCK_SH` before parsing, and safely handle an early unlocked read whose file is removed between existence check and open; retain fail-closed behavior for malformed or unreadable sidecars.
- **VERIFIED LOCAL:** A copied service fixture pauses an API writer after truncating the idempotency JSON and flushing `{` while `LOCK_EX` is held. A request that already passed startup waits at the sidecar lock attempt, then receives the complete saved replay after the writer commits. Exactly one batch, item, audit row and idempotency record remain.
- **VERIFIED LOCAL:** A second copied-fixture race removes the sidecar after the initial existence check and before `fopen`; the early check treats confirmed absence as empty, then the primary-lock recheck creates the requested batch. A malformed sidecar without a competing writer still returns HTTP 500 without changing primary data or audit.
- **VERIFIED LOCAL:** `tests/wms_concurrency.mjs` PASS 52 assertions in three consecutive runs; WMS service PASS 92; API sandbox PASS 270; PHP lint and Node syntax checks pass.
- **LIMIT:** Barrier instrumentation and all records are confined to temporary local fixtures. This verifies local Windows/XAMPP semantics only; no deployment, host/DB/Sapo operation or production write occurred. WMS-009/WMS-010 remain open.

## WMS-022 completion addendum - 2026-11-28

- [x] `WMS-022` Add fixture-only concurrent `create_batch` coverage for distinct batch IDs and a same-batch collision with distinct idempotency keys.
- **VERIFIED LOCAL:** The test starts request B first and parks it after startup/seed but before the early idempotency read. Request A then holds the primary exclusive lock after reading its snapshot. B's nonblocking lock probe reports `blocked`; after A commits, B reads a snapshot containing A. Both distinct creates retain one batch, item, audit record and idempotency response; the second backup contains A but not B.
- **VERIFIED LOCAL:** The same-batch race returns exactly one HTTP 200 and one HTTP 409, with no item, audit or idempotency side effect from the rejected request. `tests/wms_concurrency.mjs` PASS 81 assertions in three consecutive runs; WMS service PASS 92; API sandbox PASS 270; PHP lint and Node syntax checks pass.
- **LIMIT:** This phase changes test coverage only. All hooks and records are in temporary local fixtures on Windows/XAMPP; it does not prove host/staging behavior or general linearizability, and no deployment, database/Sapo operation or production write occurred. WMS-009/WMS-010 remain open.

## WMS-023 completion addendum - 2026-11-28

- [x] `WMS-023` Verify two concurrent read-only API startups recover one valid pending journal exactly once, using temporary fixture-only barriers and a retained nonblocking lock owner.
- **VERIFIED LOCAL:** Both requests observe the same journal SHA-256 after the positive journal check and before opening the primary snapshot. One retains `LOCK_EX`; the other confirms `$wouldBlock` and waits. Both return HTTP 200 from Sandbox after release. The waiter follows the no-journal branch; primary, backup, audit and idempotency bytes match their pre-mutation values, and the journal is removed.
- **VERIFIED LOCAL:** `tests/wms_concurrency.mjs` PASS 99 assertions in three consecutive runs; WMS service PASS 92; API sandbox PASS 270; PHP lint for API/service/page and Node syntax check pass.
- **LIMIT/NEXT:** This is recovery-lock regression coverage on local Windows/XAMPP fixtures, not proof of host/staging durability or release acceptance. No production change, deployment, database/Sapo access or real-data write occurred. Stop adding local WMS phases; next gate is WMS-010 on isolated staging, then WMS-009 with real role sessions and an authorized Sapo test target.
