# Tasks: Production tool crib

Status is evidence-based. Unchecked field/release tasks must not be reported complete.

## Phase 1: Tooling
- [x] T001 [FR-019] Back up tooling; install Specify CLI, preserve agy and add Codex integration.
- [x] T002 [FR-018] Install Graphify and rebuild sanitized graph covering Office and Kho.
- [x] T003 [FR-019] Write complete spec, research, plan, data model, contracts and task traceability.

## Phase 2: Baseline
- [ ] A001 [FR-016] Fingerprint local/live code and actual hosting PHP/schema without writes.
- [ ] A002 [FR-003] Inventory actual box/shank identities and resolve duplicates.
- [ ] A003 [FR-008] Collect >=30 boxes and measure >=300 reads on actual devices/night lighting.

## Phase 3: Access
- [ ] B001 [FR-016] Sanitize and version Office source; externalize configuration and enforce TLS.
- [x] B002 [FR-001] Protect pages and every production action; scoped deployment tokens and CSRF.
- [x] B003 [FR-002] Employee login, first password change, human idle timeout and revocation.
- [x] B004 [FR-015] Handover report for disabled staff; no historical deletion.

## Phase 4: US1 Safe custody
- [x] C001 [FR-004] Enforce receipt/inspection state machine in api_production.php.
- [x] C002 [FR-005] Atomic locking and idempotency for single and batch movements.
- [x] C003 [FR-010] Return request, receipt queue and inspector-only grading.
- [x] C004 [FR-011] Append-only audit, privileged corrections and relabel.

## Phase 5: US2 Camera and night
- [ ] D001 [FR-008] Implement exact local OCR and camera lifecycle; no fuzzy normalization.
- [x] D002 [FR-009] Single-use 120-second scan confirmation and protected evidence.
- [x] D003 [FR-006] Self checkout only eligible tools to authenticated holder.
- [x] D004 [FR-007] Morning reconciliation without a second stock issue.
- [ ] D005 [FR-017] Offline/error/expired-session UX and manual exception policy.

## Phase 6: US3 WIP
- [x] E001 [FR-012] Atomic source stock/ledger updates using verified units.
- [x] E002 [FR-013] Fixed-point length conservation and 2m remnant threshold.
- [ ] E003 [FR-014] Shortest adequate remnant, lineage, QR and truthful cost reports.
- [x] E004 [FR-015] Additive migrations and explicit historical reconciliation.
- [x] E005 [FR-012/014] Search meter stock sources beyond the initial 200-row workbench list with bounded, role-guarded results.
- [x] E006 [FR-012/014] Block stale WIP source selection while stock search is pending and clear stale remnant lineage.

## Phase 7: US4 Acceptance
- [ ] F001 [FR-017] Keyboard/mobile/modal and legacy Office regression tests.
- [x] F002 [FR-005] MariaDB real concurrency, lost-response and rollback tests.
- [ ] F003 [FR-020] Two supervised night shifts and OCR field acceptance.
- [ ] F004 [FR-020] Backup/restore rehearsal and gated deployment via deploy_protools.py.
- [x] F005 [FR-019] Analyze artifacts, converge unmet requirements and update graph.

## Dependencies
T001-T003 -> A001 -> B -> C -> D. A002/A003 can run independently of access changes; A003 gates operational D rollout. E follows B and verified source stock, not D. F follows relevant implementation.

## Phase 8: Convergence - 2026-11-05

These are concrete remaining obligations after local implementation review. Existing grouped tasks and history are retained. Do not mark field/release work complete from code inspection.

- [ ] T029 [FR-019] Resolve or officially support the agy/Codex shared integration metadata without overwriting original custom skills; record clean official status or a reviewed compatible installation layout in operations.md.
- [ ] T030 [FR-016] Verify actual hosting PHP version/schema and file fingerprints through authorized read-only access; record differences in research.md before preparing a production migration.
- [ ] T031 [FR-003] Warehouse verifies real box/shank identities and resolves duplicates/mismatches; record actual sign-off, not fake fixture results.
- [ ] T032 [FR-008] Execute field-test-protocol.md on >=30 real boxes and >=300 reads; populate ocr-field-results.csv. If it fails, evaluate same-identity QR before procurement.
- [ ] T033 [FR-017] Complete Android/iPhone camera lifecycle, mobile layouts, printed labels, lost-network responses and representative legacy Office regression; attach evidence to implementation-status.md.
- [ ] T034 [FR-014] Verify/import actual source-level landed costs and units before enabling monetary reporting; until then keep unknown costs null. Validate physical remnant deep-link/OCR selection and scale-tare method.
- [ ] T035 [FR-020] Run two supervised genuine night shifts, complete morning reconciliation and populate night-shift-results.csv.
- [ ] T036 [FR-016] Rotate actual external credentials through authorized hosting/Bot administration and provision protected config outside webroot. Local extraction alone is not rotation.
- [ ] T037 [FR-020] Rehearse backup/restore against an isolated representative dataset, review schema-compatible rollback, then release only through deploy_protools.py after gates.
- [ ] T038 [FR-009] Schedule the reviewed 90-day evidence purge through server administration; verify authenticated image access and expiry with real deployment headers.

## Phase 9: Isolated label-scanner test page - 2026-11-05

- [ ] T039 [FR-008] Finish and verify the static, read-only `/office/san-xuat/test` page using the existing Office style tokens; it exposes no protected data, performs no database/API writes, and keeps OCR in-browser.
- [ ] T040 [FR-017] Back up and deploy only the isolated test-page files through an authenticated encrypted hosting channel; verify live route, camera Permissions-Policy, dependency paths, and rollback without editing the website root or shared Office policy.
- [ ] T041 [FR-008] Run the deployed page on iPhone 13 Safari with real package labels; record permission prompt, video preview, exact-code recognition, recovery states, and follow-on field OCR results under T032/T033.

## Update 2026-11-28 - T039 local scanner focus and modality isolation

- LOCAL: The isolated OCR scanner captures and restores focus to its visible opener, falls back when the opener is hidden, and can stop without moving focus when handing control to barcode/photo flows. OCR modal close, Escape, backdrop, and visibility handlers now leave an active barcode scan alone; duplicate close-stop handling was removed.
- VERIFIED LOCAL: `node tests/isolated_scan_page.mjs` PASS 35 assertions; `node tests/isolated_scan_focus.mjs` PASS 6; `node tests/tool_scanner_lifecycle.mjs` PASS 20; `node tests/tool_scanner_match.mjs` PASS 11; all relevant JavaScript syntax checks and focused `git diff --check` passed.
- UNVERIFIED: Real browser/device camera and OCR behavior, hosted route headers, deployment, and iPhone 13 acceptance. T039 remains open for remaining acceptance; T040/T041 remain unchecked. No database write or deployment occurred.

## Phase 2 execution log - 2026-11-09

A001 is partially fingerprinted locally but remains open pending authenticated read-only hosting access. A002 and A003 remain open pending authoritative warehouse inventory and physical device/label measurements. Evidence and limitations are recorded in `research.md`; no task checkbox is marked complete from local or synthetic evidence.

## Phase 2 execution log - Mắt Bão S2 evidence - 2026-11-09

A001 remains PARTIAL after read-only S2 inspection: site PHP Selector shows 8.2; phpMyAdmin reports MariaDB 10.6.23 and 88 tables; live tool-crib structures were recorded in `research.md`. Live `/office/api_production.php` metadata differs from the local working-tree file, and three local PHP files are absent from the live directory listing. Exact remote hashes remain unverified, so A001 stays unchecked. No manual SQL, migration, file edit, or deployment was performed.

A002 and A003 remain unchecked. Warehouse needs to provide paired printed-box/engraved-shank codes and confirm duplicates. Physical OCR acceptance requires >=30 real boxes and >=300 reads on actual phones, with normal and night lighting; CSVs remain empty apart from headers.

## Update 2026-11-28 - T032 OCR field benchmark tooling (local)

- LOCAL: Added an in-memory benchmark flow to the isolated scanner page. A read starts only after camera/OCR readiness and an explicit operator action; it records the first exact-code presentation time, raw candidate history, OCR frame count, lighting, orientation, device/browser, two independent verifiers, retries, and the operator-classified outcome. Interrupted and timed-out attempts remain in the export.
- LOCAL: Acceptance summary requires at least 300 reads across at least 30 distinct sample IDs, >=95% exact reads presented within 3 seconds, and zero operator-confirmed wrong-valid identities. CSV export uses the existing `ocr-field-results.csv` columns plus frame count, timestamp, and candidate-history evidence. Data stays in tab memory until downloaded; no photos, browser storage, API, database, inventory, or hosting writes are used.
- VERIFIED LOCAL: `tests/scan_benchmark_core.mjs` PASS; `tests/isolated_scan_page.mjs` PASS 43; `tests/isolated_scan_benchmark_scanner.mjs` PASS; `tests/isolated_scan_focus.mjs` PASS 6; `tests/tool_scanner_match.mjs` PASS 11; `tests/tool_scanner_lifecycle.mjs` PASS 20. Relevant JavaScript syntax checks and focused `git diff --check` passed.
- VERIFIED LOCAL: Release preflight contains exactly 34 allowlisted files, validates all 22 pinned OCR assets and all archive hashes. Package `scratch/office-scan-test-release-20261128-090457/office-san-xuat-test-20261128-090457.zip`, SHA-256 `e1797ded0fd90fc8f472e26ceb73a25cc1fc4b56ea17c101ff96c59cb61e5089`.
- UNVERIFIED: No real labels, 30-box/300-read field sample, live browser/iPhone camera, visual mobile acceptance, hosted route/header, authenticated backup/deployment/rollback, or production release was exercised. T032, T039, T040, and T041 remain open; field-results CSV remains unchanged. No database or host write occurred.

## Update 2026-11-28 - D005 exact scan retry after uncertain response (local)

- VERIFIED LOCAL: Ambiguous `production_scan_create` requests retain their exact payload only in tab memory and expose an explicit retry control that reuses the original idempotency key. A fresh scan is blocked while the outcome is unresolved; success restores the pending scan confirmation state.
- VERIFIED LOCAL: `node tests/production_recovery.mjs` PASS 26; relevant JavaScript syntax, PHP page/router/service lint, and focused diff checks passed.
- UNVERIFIED: Browser offline/online and lost-response-after-commit behavior, reload, real roles/devices, hosting, and deployment. D005 remains open; no SQL, database/host write, migration, or deployment occurred.

## Follow-up 2026-11-28 - D005 dynamic retry regression

- VERIFIED LOCAL: Recovery suite expanded to PASS 42. It executes the workbench API function with the production recovery helper and a synthetic fetch/server contract for network loss, malformed JSON and HTTP 5xx after a modeled commit; retries preserve the exact request body and idempotency key.
- VERIFIED LOCAL: The uncertain-state UI warns that its in-memory scan image is lost on tab reload/close; JavaScript syntax and focused diff checks passed.
- LIMIT: Mocked local contract only. Live browser, PHP API, MariaDB, real roles/devices and deployment remain unverified; D005 remains open. No SQL or deployment occurred.

## Follow-up 2026-11-28 - D005 retry click-handler regression

- VERIFIED LOCAL: Recovery suite PASS 48. The Node VM harness runs the actual workbench API and retry click handler with minimal DOM nodes and the recovery helper; it covers network loss, malformed JSON and HTTP 5xx after a modeled commit, including button state, exact body/key and result callback.
- LIMIT: The OS denied the sandbox loopback HTTP request to a temporary PHP static server, which was stopped. Live browser/API, MariaDB, role/device and deployment checks remain open; D005 remains open. No SQL or deployment occurred.

## Update 2026-11-28 - F001 stable focus after action refresh (local)

- VERIFIED LOCAL: Successful action dialogs now restore focus to the stable refresh control when the source row/button disappears during workbench reload; connected openers keep the existing focus restoration behavior.
- VERIFIED LOCAL: Accessibility suite PASS 24, including a Node VM interaction with the actual action handler; D005 recovery PASS 48; remnant UI PASS 3; relevant JS syntax and focused diff checks passed.
- UNVERIFIED: Real browser/mobile keyboard behavior, legacy Office and real-role acceptance remain open. F001 stays unchecked; no database or deployment occurred.

## D005 follow-up - stale scan expiry on retry - 2026-11-30

- VERIFIED LOCAL: The SQLite service regression now confirms that an idempotent scan replay preserves the original token and absolute deadline, recalculates remaining lifetime, returns 409 after expiry, and creates no extra request, scan, evidence, or audit record. A fresh idempotency key creates a new token; consumed or missing token rows also return 409.
- VERIFIED LOCAL: Fake-clock client checks confirm replay does not restart the 120-second window, validates `expires_at` against server time/TTL, and converts remaining TTL to a monotonic deadline that is independent of workstation clock skew. Missing, malformed, or expired server deadlines fail closed. Domain suite PASS 118; recovery suite PASS 65; PHP/JS syntax and focused diff checks passed.
- OPEN: D005 remains open for browser/API/MariaDB, role/device, offline-after-commit, and production or hosting acceptance. No deployment, live database write, or migration occurred.

## D005 follow-up - MariaDB fixture hardening - 2026-12-01

- DEV LOCAL: `tests/production_mariadb.php` now fails closed without explicit reset opt-in, a dedicated workspace scratch datadir, QA schema and test account; it validates live server datadir/port/database before resetting fixture tables. Added MariaDB scan replay, 409 invalid-token, fixed expiry, and no-duplicate self-checkout movement/audit cases.
- VERIFIED LOCAL: Harness syntax and fail-closed checks passed; existing SQLite domain PASS 118 and mocked recovery PASS 65.
- BLOCKED-ENVIRONMENT: A newly initialized MariaDB 10.6.23 scratch instance could not be reached from the sandbox; listener query was denied and TCP returned OS error 10013. No test schema was created and the process/datadir were removed. The MariaDB cases were not executed; D005 remains open for API/browser/MariaDB and role/device acceptance.
- SAFETY CHECK: The harness also verifies `@@bind_address=127.0.0.1` before fixture reset.

## D005 follow-up - real local HTTP response-loss replay - 2026-12-01

- DEV LOCAL: `tests/production_fixture.php` accepts an explicit new `TTVINA_TEST_FIXTURE_PATH` named `production-qa-d005-http-*.sqlite` directly under `scratch` and refuses to overwrite it. The QA-only router checks a per-run marker and fixture identity before tests proceed; its session path is isolated under scratch.
- VERIFIED LOCAL: `node tests/production_d005_http_test.mjs` PASS 18 against the local PHP API and disposable SQLite fixture. A loopback proxy received HTTP 200 after PHP returned from the committed scan-create request, reset the client TCP connection, then the identical idempotency key recovered the same token. SQLite assertions found one scan/request, one checkout movement/request, and one audit event after replay; changed payload returned 409.
- OPEN: This closes only the local API/SQLite response-loss evidence. MariaDB execution, full browser/device/role acceptance, hosting, and production remain unverified; D2/D005 stays open. No production write, schema migration, or deployment occurred.

## D005 follow-up - Python HTTP/API regression - 2026-12-01

- VERIFIED LOCAL: `tests/production_http_test.py` PASS 27 using the Graphify Python runtime, on a second fresh SQLite fixture and separate PHP loopback process. It covers auth, CSRF, CNC scoping, role denials, dropped committed scan response, exact retry, one scan/request/movement/audit, and changed-payload 409.
- SCOPE: Separate fixture prevented the Node and Python test data/keys from overlapping. The new fixture/session/log artifacts and server process were cleaned. SQLite/PHP local results do not satisfy MariaDB or live-browser acceptance; D2/D005 remains open.

## D005 follow-up - MariaDB service matrix - 2026-12-01

- VERIFIED LOCAL: `tests/production_mariadb.php` PASS on a newly initialized MariaDB `10.6.23` datadir `scratch/mariadb-qa-d45927da520a/data`, schema `protools_qa_d005_d45927da520a`, port `57381`, bind `127.0.0.1`; the harness confirmed datadir, port, bind address and `DATABASE()` before resetting the QA schema.
- VERIFIED LOCAL: D005 create/replay returned the same token/fixed deadline; missing, expired, consumed, and changed-payload cases returned 409; checkout replay produced one movement and audit row. MariaDB stock-search and two additive migrations plus four WIP boundary checks passed. Exact server PID and QA datadir were stopped/removed.
- OPEN: No concurrent race execution, PHP HTTP server connected to MariaDB, real browser/device, hosting or production acceptance. D2/D005 remains open; pre-existing XAMPP/portable datadirs were not used.

## D005 follow-up - PHP API over MariaDB HTTP - 2026-12-01

- DEV LOCAL: Added a repeatable loopback-only runner in `tests/run_production_d005_mariadb_http.ps1`. It creates a fresh MariaDB datadir/schema, seed-only account and separate DML-only app account; it refuses fallback to SQLite and requires an existing per-run config that pins schema, port, datadir and loopback bind.
- VERIFIED LOCAL: PASS 42 with PHP 8.2.35 and MariaDB 10.4.32-MariaDB, unique schema `protools_qa_http_0f1867380eac`, port 51601. Commit-then-reset/replay covered both scan creation and checkout. Operation-scope DB counts were scan=1, movement=1, audit=1, request=1; authorization covered guest, CNC, warehouse, inspector and admin runtime; invalid/reused states returned 409.
- CLEANUP: Fresh datadir, scoped credentials, QA config/logs, session/rate-limit directories and exact service processes removed. The earlier note that the HTTP/MariaDB slice had not run is superseded by this evidence; service-only MariaDB 10.6.23 evidence remains separate.
- OPEN: No multi-worker race, browser-driven retry/clock skew, genuine employee account/device acceptance, PHP/API run on MariaDB 10.6, hosting or production verification. Keep D2/D005 open.

## Correction 2026-12-01 - Final fail-closed runner verification

- VERIFIED LOCAL: After adding per-request router identity preflight and exact PHP-to-helper account/grant matching, runner PASS 42 again on `protools_qa_http_a4129b4d12ac`, port `55914` (PHP 8.2.35 / MariaDB 10.4.32-MariaDB). The returned movement ID exists and operation-wide scan/movement/audit/request totals are each one.
- SAFETY: Cleanup tracks paths created by this invocation, refuses existing/reparse roots, waits for the exact MariaDB PID to exit, and preserves the data directory if stop cannot be confirmed.
- OPEN: Browser/client-clock, concurrent multi-worker behavior, real employee/device roles, PHP/API on MariaDB 10.6 and production gates remain open.

## Final exact-grant check 2026-12-01

- VERIFIED LOCAL: Latest runner PASS 42 on `protools_qa_http_26c9fc2791b9`, port 53233; PHP 8.2.35 / MariaDB 10.4.32-MariaDB. Grant suffixes are parsed, allowing only the expected authentication clause on global USAGE; schema DML row must have no suffix.

## Final cleanup-failure behavior run - 2026-12-01

- VERIFIED LOCAL: PASS 42 after changing cleanup to fail the test if either exact service remains alive. Run target `protools_qa_http_529fc612db9a`, port 51214; PHP 8.2.35 / MariaDB 10.4.32-MariaDB. QA datadir, session/rate-limit paths and processes were removed.

## D005 target MariaDB 10.6 HTTP integration - 2026-12-01

- DEV LOCAL: `tests/run_production_d005_mariadb_http.ps1` defaults to the isolated 10.6.23 binary and rejects other versions before initializing the unique disposable datadir. It uses a new schema and DML-only web/helper account.
- VERIFIED LOCAL: PASS 42 with PHP 8.2.35 / MariaDB 10.6.23-MariaDB, schema `protools_qa_http_c65a5d2d711f`, port 63427. Both lost-response retries returned the committed result; scan/movement/audit/request counts were each one.
- CLEANUP: Runner stopped its own process handles, removed generated QA paths, and left the existing `scratch/mariadb-data` untouched.
- OPEN: Browser retry/clock-skew, multi-worker concurrency, real accounts/devices and hosting/production remain unverified.
## D005 MariaDB 10.6.23 two-process API race - 2026-12-01

- DEV LOCAL: Pre-DDL root identity guard checks exact fresh datadir/port/bind/version; runner pins bundled MariaDB 10.6.23 and starts two PHP HTTP processes.
- VERIFIED LOCAL: PASS 49 on PHP 8.2.35 / MariaDB 10.6.23-MariaDB, schema `protools_qa_http_3678b44a5a6a`, port 55857. QA latch verified PHP PIDs `17168,24120`; separate CNC sessions racing one scan token with distinct keys yielded one `200` and one `409`.
- VERIFIED LOCAL: One consumed scan, one movement ID 2 across all matching movement rows, one audit, and one idempotency row for the winning key; loser key has no request row; tool 2 `CNC_SHOP`, `total_uses=1`.
- VERIFIED LOCAL: Production recovery suite PASS 67 with ±24-hour wall-clock skew simulated in Node VM, not a browser.
- CLEANUP: Exact process handles exited; generated QA paths removed; pre-existing MariaDB datadir was untouched.
- OPEN: Real browser retry/clock-skew, employee/device roles, hosting and production acceptance remain unverified.
