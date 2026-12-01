# Implementation evidence - 2026-11-05

Status: LOCAL IMPLEMENTATION IN PROGRESS. NOT DEPLOYED. Checked tasks mean the described local behavior is evidenced, not field/production acceptance.

## Actual verification

- Specify CLI 1.3.0, Graphify CLI 0.9.102 installed; feature prerequisite check passes. Original agy skill customizations restored. Side-by-side integration status retains upstream metadata/manifest warnings, documented in operations.md; not claimed clean.
- Graph rebuild includes 50 code files, Office/Kho and seven selected documents. Source locations preserved; graph queried successfully. Some entrypoint-only files yield no AST symbols; their inclusion is recorded, not misrepresented as full symbol coverage.
- PHP 8.2.35 syntax checks on Office source passed; JS syntax checks passed.
- 45 isolated SQLite domain assertions passed: replay, changed payload conflict, permission denial, receipt/inspection separation, atomic failed batch, revocation, audited issue reversal, expired scan rejection, engineer return proposal and WIP boundaries.
- 14 HTTP assertions passed on local PHP: guest redirect/401, employee-code login, own loans and cursor pagination, no commercial Office access, CSRF, scan token, self issue, replay and changed-payload rejection.
- Three session assertions passed: read polling does not refresh activity, expiry at exactly 3600 seconds, revocation.
- Six staff-administration assertions passed: approving Admin required, scoped role restriction, initial password change, disable/revoke and audit. No real employee was created.
- MariaDB 10.6.23 portable fixture: additive migration applied twice, 0/1.99/2/2.01m conservation passed. Independent actors/connections contending for one tool produced one success/one 409 and one open loan. Concurrent WIP issue produced one success/one 409 and no negative stock.
- Browser login and scoped workshop desktop page verified with fake local fixture only. Physical camera and mobile QA remain unverified.
- pnpm lint passed. Full pnpm build, snapshot generation and 149-URL sitemap generation passed with PROTOOLS_PYTHON pointing to a working interpreter.
- Literal-credential scanner passed on reviewed Office source. Existing private values moved outside public/; external credential rotation NOT performed.
- Supplied full-tray photo processed locally by OCR: 1068ms recognition after initialization, confidence score 33 and unreliable text. This is one exploratory image, not measured accuracy or a passed box-level benchmark.

## Not verified or not complete

Production PHP/schema fingerprint, private key rotation/provisioning, real employee roster and identity inventory, physical >=300 reads, two supervised night shifts, full legacy Office/mobile regression, restore rehearsal and release are outstanding. Tool issue reversal and engineer WIP return proposal are implemented and locally tested. Pagination, remnant deep-link lookup and label printing exist; physical scan/print QA and verified source-cost ingestion remain unverified. See appended convergence tasks.

## Requirement-to-task coverage (design, not completion)

Post-review additions: current graph has 473 nodes/1030 edges. The task list retains a convergence phase for actual hosting, physical evidence and release. C004 correction and engineer proposal are now locally covered; source-level cost ingestion is still gated by verified data. No clean official integration-status claim is made.

| Requirement | Tasks |
|---|---|
| FR-001 | B002 |
| FR-002 | B003 |
| FR-003 | A002 |
| FR-004 | C001 |
| FR-005 | C002, F002 |
| FR-006 | D003 |
| FR-007 | D004 |
| FR-008 | A003, D001 |
| FR-009 | D002 |
| FR-010 | C003 |
| FR-011 | C004 |
| FR-012 | E001 |
| FR-013 | E002 |
| FR-014 | E003 |
| FR-015 | B004, E004 |
| FR-016 | A001, B001 |
| FR-017 | D005, F001 |
| FR-018 | T002 |
| FR-019 | T001, T003, F005 |
| FR-020 | F003, F004 |

20/20 requirements have tasks (100% design coverage); this is NOT 100% implementation or test completion.

Verification note: Git's staged whitespace check reports inherited trailing whitespace in the newly versioned legacy Office files. Existing business/source text was not reformatted to hide those baseline warnings. PHP syntax, application checks and builds passed; no claim of a clean staged whitespace check is made.

## Update 2026-11-05 - Isolated label-scanner test page

- Local implementation added under `public/office/san-xuat/test/`: authenticated Office-only access, Office typography/colors, mobile layout, HTTPS/camera preflight, visible permission/video recovery, exact two-read OCR check, and no inventory writes or image upload.
- The route has its own `.htaccess` camera allowance (`camera=(self)`); microphone and geolocation remain disabled. The page does not change the root `.htaccess` or shared Office headers.
- `node --check` passed for the page controller. PHP CLI is not installed in this workspace, so `php -l` could not run. A local browser request redirected to the Office login page, confirming the page is gated; no login credentials were entered.
- Production deployment is not complete. The live site could not be queried from the command-line environment; the browser reaches only the DirectAdmin login screen. No authenticated encrypted file-transfer session is available. Existing deployment scripts use plain FTP and broad Office paths, so they were not used.
- The test page still needs PHP syntax/runtime verification, remote dependency/fingerprint checks, a backup of the exact target folder, and live response-header verification before upload. iPhone camera/OCR behavior remains unverified. See T039-T041.

### Final implementation correction - 2026-11-05

The PHP/authenticated draft described above was replaced before completion by `public/office/san-xuat/test/index.html`. The final page is static and does not depend on a database or Office login because the live Office manufacturing page uses a different, currently guest-visible access flow; this test page exposes no protected data and has no write/API path. The earlier local redirect applied only to the discarded PHP draft. Production route and OCR assets remain absent, so the final static page is still local-only and is not deployed.

### Isolated dependency packaging - 2026-11-05

Direct checks show the live site also lacks `/office/tool-scanner.js`. The test page now points to a scanner copy and Tesseract assets inside its own `/office/san-xuat/test/` folder, avoiding shared `/office` files. Tesseract.js 7's local-installation guidance requires a compatible set of core builds; include the pinned local package assets and English model rather than loading OCR code from a third-party CDN. The final static page source is still awaiting browser preview because the current local preview redirects to login; no file upload has occurred.

### Release package prepared - 2026-11-05

Final package uses the static page, route-scoped camera/CSP/cache headers, a scanner copy with Blob workers disabled, 22 pinned Tesseract runtime files, and a checksum-verified English model. `scripts/package_office_scan_test.ps1` generated `scratch/office-scan-test-release-20261105-135003/office-san-xuat-test-20261105-135003.zip`; archive SHA-256 is `310e5d9adeb65a2b62b71ba6cd8b1a95a13fc612222aecfd66473d3e5e04e8e9`. The archive was not uploaded.

## Cập nhật 2026-11-27 - E005 tìm nguồn tồn vượt giới hạn 200 dòng (local)

- Phát hiện workbench chỉ nạp 200 nguồn tồn theo SKU, không có tra cứu để chọn nguồn đứng sau giới hạn.
- Thêm API `production_stock_search` chỉ cho ADMIN/WAREHOUSE, tìm SKU/tên/vị trí bằng prepared query, escape `%`, `_`, giới hạn 50 kết quả và bỏ nguồn đã hết khả dụng. Giao diện có debounce 300 ms, bỏ kết quả cũ khi request mới hơn và chèn lựa chọn bằng helper `option()` dùng `textContent`.
- VERIFIED LOCAL: `tests/production_domain.php` PASS 110 assertions (SQLite); `tests/production_stock_search.mjs` PASS 9 assertions; PHP lint cho service/router/page/domain fixture, `node --check` workbench và focused `git diff --check` đạt.
- UNVERIFIED: MariaDB/hosting SQL execution, đăng nhập theo vai trò trên browser, độ chính xác dữ liệu tồn kho thật và deploy. E005 hoàn thành cục bộ; không migration, ghi production hay deploy.

## Bổ sung 2026-11-27 - Giới hạn MariaDB fixture cho E005

- `mysqld` 10.6.23 ghi log sẵn sàng, nhưng kết nối TCP từ sandbox tới `127.0.0.1:33316` bị hệ điều hành từ chối với mã 10013; không chạy được `tests/production_mariadb.php`. Không còn tiến trình/listener MariaDB sau lượt thử. Test MariaDB cho tìm kiếm đã được thêm vào fixture để chạy khi quyền localhost khả dụng.

## Cập nhật 2026-11-27 - E006 khóa nguồn tồn cũ khi đang tra cứu (local)

- Khi từ khóa nguồn tồn thay đổi, giao diện xóa lựa chọn và liên kết remnant trước đó, khóa select trong lúc debounce/API đang chạy, và chỉ mở lại sau phản hồi mới nhất thành công. Khi xóa từ khóa, danh sách ban đầu được khôi phục và remnant cũ vẫn bị xóa; lỗi tìm kiếm giữ select khóa để không gửi nhầm nguồn.
- VERIFIED LOCAL: `tests/production_stock_search.mjs` PASS 12 contract assertions; `tests/production_domain.php` PASS 110 SQLite assertions; workbench/test JavaScript syntax và focused `git diff --check` đạt.
- UNVERIFIED: thao tác browser thật, MariaDB/hosting, phiên WAREHOUSE/Admin production và dữ liệu kho thật. E006 hoàn thành cục bộ; không migration, ghi production hay deploy.

## Update 2026-11-28 - T039 local scanner focus and modality isolation

- VERIFIED LOCAL: The isolated OCR scanner restores keyboard focus to its visible opener, falls back when the opener is hidden, and suppresses focus restoration when switching to barcode/photo flows. OCR modal handlers no longer close an active barcode scanner, and duplicate stop handling on close was removed.
- VERIFIED LOCAL: Isolated page contract PASS 35; isolated focus regression PASS 6; shared scanner lifecycle PASS 20; exact OCR matching PASS 11; relevant JS syntax checks and focused `git diff --check` passed.
- UNVERIFIED: Real browser/iPhone camera, barcode and OCR behavior, hosted headers, and release. T039 remains open for remaining acceptance; T040/T041 remain open. No database write or deployment occurred.

## Update 2026-11-28 - T040 release package integrity preflight (local)

- LOCAL: The isolated scanner package now stages an explicit allowlist under `public_html/office/san-xuat/test/`; it rejects path traversal, missing inputs, source links, and an OCR file set that differs from the installed asset manifest.
- VERIFIED LOCAL: all 22 pinned OCR assets match SHA-256, the English model agrees with both manifests, and the generated ZIP contains exactly 33 expected entries with standard `/` separators and byte-for-byte source hashes. Package: `scratch/office-scan-test-release-20261128-083447/office-san-xuat-test-20261128-083447.zip`; SHA-256 `d9c17d6d26a97924be16513b48de9127cc2e0be8f0ee2528bed940e4f42b022d`.
- ROOT CAUSE/FIX: Windows `ZipFile.CreateFromDirectory` wrote `\` into ZIP entry names; the preflight exposed this. The script now creates entries with explicit portable `/` paths and verifies each archived file hash.
- UNVERIFIED: Local browser is `ERR_CONNECTION_REFUSED`; live route/headers, authenticated host backup, deploy, rollback, and iPhone 13 acceptance were not performed. T039/T040/T041 remain open; no host or database write occurred.

## Update 2026-11-28 - T032 OCR field benchmark tooling (local)

- The isolated scanner now supports structured in-memory field trials. The operator starts timing only after camera/OCR readiness; exact-code presentation stops recognition timing. Distinct OCR candidates and timestamps are retained so an operator can record a wrong valid identity even if a later frame is corrected. Timeout and interrupted reads are represented explicitly.
- The acceptance summary checks >=300 reads, >=30 unique sample IDs, >=95% exact presentation within 3 seconds, and zero operator-confirmed wrong-valid identities. CSV retains the existing field-test columns and adds frame count, timestamp, and OCR candidate history. Two verifier names are required in the existing `verified_by` field.
- VERIFIED LOCAL: core contract, page contract (43 assertions), scanner lifecycle harness, focus (6), exact matching (11), shared scanner lifecycle (20), relevant JS syntax, and focused diff checks passed. The scanner harness used mocked camera/OCR and is not physical-device evidence.
- VERIFIED LOCAL: isolated package has 34 allowlisted entries; all 22 pinned OCR assets and archive entry hashes verified. ZIP SHA-256 `e1797ded0fd90fc8f472e26ceb73a25cc1fc4b56ea17c101ff96c59cb61e5089`.
- UNVERIFIED: Physical labels and field runs, real browser/iPhone camera, visual mobile acceptance, hosted route/headers, authenticated backup/deploy/rollback, and production release. T032/T039/T040/T041 remain open. No database or host write occurred.

## Update 2026-11-28 - D005 exact scan retry after uncertain response (local)

- VERIFIED LOCAL: `production_scan_create` retains the exact ambiguous request payload only in tab memory and exposes an explicit retry control using the original idempotency key. New scans are blocked until the result is resolved; a successful retry restores the pending scan confirmation state.
- VERIFIED LOCAL: Recovery suite PASS 26 assertions; relevant JS syntax checks, PHP page/router/service lint, and focused diff check passed.
- UNVERIFIED: Real browser offline/online behavior, lost response after server commit, reload, role/device acceptance, hosting and production. D005 remains open; no SQL, database/host write, migration or deployment occurred.

## Follow-up 2026-11-28 - D005 dynamic retry regression

- VERIFIED LOCAL: `tests/production_recovery.mjs` now passes 42 assertions. A local harness executes the workbench API function and recovery helper against synthetic fetch/server responses for network loss, malformed JSON and HTTP 5xx after a modeled commit; it checks identical request body/key and scan-result restoration.
- VERIFIED LOCAL: The uncertain-state message warns against reloading or closing the tab while the image payload is in memory. JS syntax and focused diff checks passed.
- UNVERIFIED: The mock does not exercise a real browser, PHP API, MariaDB, roles/devices, hosting or production. D005 remains open. No SQL, database write or deployment occurred.

## Follow-up 2026-11-28 - D005 retry click-handler regression

- VERIFIED LOCAL: Recovery suite PASS 48. The Node VM harness executes the actual workbench API and retry click handler with minimal DOM nodes and the recovery helper; it checks all three ambiguous response modes, button visibility/disabled state, identical body/key, marker cleanup and scan callback restoration.
- UNVERIFIED: OS denied the sandbox loopback HTTP request to a temporary PHP static server; the server was stopped. No real-browser/API, MariaDB, role/device, hosting or production test occurred. D005 remains open; no SQL, database write or deployment occurred.

## Update 2026-11-28 - F001 stable focus after action refresh (local)

- VERIFIED LOCAL: An action dialog opener may be removed by the successful workbench refresh. The action handler now checks after refresh and focuses the stable refresh control when that opener is disconnected; connected openers retain current close behavior.
- VERIFIED LOCAL: Dialog accessibility suite PASS 24 assertions, including a Node VM interaction with actual `openAction()`; D005 recovery PASS 48; remnant UI PASS 3; relevant JS syntax and focused diff checks passed.
- UNVERIFIED: Real browser/mobile keyboard interaction, role-specific and legacy Office regression, and actual-device acceptance. F001 remains open. No database or deployment occurred.

## Follow-up 2026-11-30 - D005 scan expiry on idempotent replay (local)

- ROOT CAUSE: A replay returned the originally saved `expires_in: 120`; the workbench based its deadline on replay time, so a token whose database row had expired could appear usable again.
- FIX: Scan responses include `expires_at`, `server_now`, and remaining `expires_in`. Exact-key replay reloads the hashed token row under the transaction lock, rejects missing, consumed, or expired scans with HTTP 409, and returns the same deadline with recalculated remaining time. The client validates their consistency and derives a conservative monotonic deadline from request start, avoiding workstation clock skew; checkout still checks code and expiry.
- VERIFIED LOCAL: Test-first SQLite regression reproduced the stale replay. `tests/production_domain.php` PASS 118 assertions, including replay before expiry, expiry rejection, no extra scan/request/evidence/audit writes, unchanged original response, fresh token under a new key, and consumed/missing token rejection. `tests/production_recovery.mjs` PASS 65 assertions, including expired 409 retry cleanup and fake-clock deadline/clock-skew checks. PHP lint, JS syntax, and focused `git diff --check` passed.
- UNVERIFIED: No real browser, MariaDB integration, live roles/devices, hosting, or production acceptance. D005 remains open for those gates; no database/host write, migration, or deployment occurred.

## Follow-up 2026-12-01 - D005 committed HTTP response loss (local)

- VERIFIED LOCAL: Added a disposable-fixture path guard, per-run loopback health marker, isolated PHP session path, and Node HTTP acceptance runner. `tests/production_d005_http_test.mjs` passed 18 assertions against a PHP server bound to `127.0.0.1`; the proxy consumed HTTP 200 after commit and dropped the response before the client could read it.
- VERIFIED LOCAL: Retrying the same scan key returned the same token/deadline with one scan and request row. Checkout replay returned the same response with one movement, audit and request row; changed payload returned 409. The generated fixture/session/log files and exact PHP server process were cleaned up.
- LIMIT: SQLite/local PHP only. MariaDB integration, a real browser, physical device/role acceptance, hosting and production remain unverified; D005 remains open. The Python HTTP mirror was not executed because this environment exposes only Windows app aliases, not a runnable Python interpreter. No production data or host was touched.

## Clarification 2026-12-01 - Python HTTP mirror execution

- CORRECTION TO PRIOR LIMIT NOTE: The Graphify interpreter recorded in `graphify-out/.graphify_python` is runnable even though the Windows app aliases are not. Its syntax compile passed, then `tests/production_http_test.py` ran on a fresh fixture and passed 27 local HTTP assertions. The prior claim that no runnable Python interpreter was available is superseded.
- LIMIT: This is still local PHP + SQLite evidence. MariaDB, real-browser/device/role, hosting, and production gates remain open; no production data or host was touched.

## Follow-up 2026-12-01 - D005 MariaDB service matrix

- VERIFIED LOCAL: `tests/production_mariadb.php` passed against a fresh MariaDB 10.6.23 datadir/schema, with `@@datadir`, `@@port`, `@@bind_address=127.0.0.1`, and `DATABASE()` checked before fixture reset. D005 scan replay/deadline, 409 invalid replay states, one movement/audit on checkout replay, MariaDB stock-search, additive migration-twice, and four WIP boundary checks passed.
- CLEANUP: Unique `scratch/mariadb-qa-d45927da520a` datadir, SQL bootstrap credentials, logs and server process were removed. Existing MySQL/MariaDB datadirs were not accessed.
- OPEN: Browser/API integration through PHP on MariaDB, concurrent race, live roles/devices, hosting and production remain unverified. D2/D005 is still open; no deployment or production write occurred.

## Follow-up 2026-12-01 - D005 MariaDB harness hardening

- DEV LOCAL: The MariaDB test harness now requires explicit reset opt-in, a dedicated `protools_qa_*` schema and workspace `scratch/mariadb-qa-*/data` path; it checks the connected server's actual datadir, port and selected schema before destructive fixture reset. A schema-scoped runner account replaces the hardcoded root credential.
- DEV LOCAL: Added scan create/replay, fixed deadline, missing/expired/consumed token, payload conflict and idempotent self-checkout movement/audit assertions to `tests/production_mariadb.php`.
- VERIFIED LOCAL: `php -l tests/production_mariadb.php` passed; direct invocation without opt-in and invocation naming `C:\xampp\mysql\data` both refused before connecting. SQLite domain PASS 118 and fake recovery PASS 65.
- BLOCKED-ENVIRONMENT: MariaDB 10.6.23 initialized a fresh scratch datadir; sandbox denied listener inspection and TCP (`10013`) before test DB/schema creation. The QA process and temporary datadir were cleaned up. No DB test was executed; D005 remains open for real MariaDB/API/browser and role acceptance.
- SAFETY CHECK: The target identity assertion additionally requires MariaDB `@@bind_address` to equal `127.0.0.1`.

## Follow-up 2026-12-01 - D005 PHP HTTP over MariaDB

- **DEV LOCAL:** Added `tests/production_d005_mariadb_http_test.mjs`, `tests/production_mariadb_http_fixture.php`, `tests/production_mariadb_http_assert.php`, and the isolated PowerShell runner `tests/run_production_d005_mariadb_http.ps1`. `public/office/config.php` accepts a validated optional `DB_PORT`; `public/office/auth.php` supports a scratch-only QA login-rate directory. The router rejects non-loopback clients and checks the per-run MariaDB/PHP/session/rate-limit identity before API calls.
- **VERIFIED LOCAL:** Runner PASS 42 on 2026-12-01 against a new `scratch/mariadb-qa-0f1867380eac/data`, schema `protools_qa_http_0f1867380eac`, port `51601`, bind `127.0.0.1`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`. It seeded only an empty fresh schema, then verified the web/helper account grants are limited to SELECT/INSERT/UPDATE/DELETE on that schema. Both scan-create and self-checkout responses were reset after the API returned 200; same-key retries recovered the original token/deadline/result, with one logical scan, movement, audit and request row. Changed/missing/expired/consumed/conflicting requests returned 409; guest/CNC/Warehouse/Inspector/Admin route checks passed.
- **CLEANUP:** The generated datadir, schema files/credentials, session/rate-limit paths and exact PHP/MariaDB processes were removed. Existing database datadirs and production services were not used. Regression checks passed: `tests/production_domain.php` 118 assertions and `tests/production_recovery.mjs` 65 assertions.
- **OPEN:** This closes the serial local PHP API + MariaDB 10.4.32 slice only. Concurrency needs a multi-worker server; browser retry/clock-skew, actual employee roles/devices, MariaDB 10.6 PHP/API compatibility, hosting and production acceptance remain unverified. D2/D005 stays open; no deploy or production DB write occurred.

## Correction 2026-12-01 - D005 final isolation rerun

- **VERIFIED LOCAL:** After hardening the test router to fail closed without a QA marker and to verify the actual DB identity on every Office API/page request, then binding `CURRENT_USER()` grant checks to the PHP connection, the runner passed again: 42 assertions, schema `protools_qa_http_a4129b4d12ac`, port `55914`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`. The exact account grant list and returned checkout movement ID were verified; scan/movement/audit/request counts remained `1/1/1/1`.
- Two intermediate hardening runs stopped at health preflight on a reserved SQL alias; no API calls were made, and each run cleaned its fresh database/process. The alias was corrected before this final PASS.
- **CLEANUP:** Runner now deletes only roots it created, refuses existing/reparse paths, and preserves QA artifacts if the exact service PID cannot be confirmed stopped.

## Final grant-parser verification 2026-12-01

- **VERIFIED LOCAL:** Requiring exact grant suffix validation also passed: 42 assertions on `protools_qa_http_26c9fc2791b9`, port `53233`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`. The app account matches the PHP connection and has no grant-option suffix; scan/movement/audit/request counts are `1/1/1/1`.

## Final cleanup-contract rerun 2026-12-01

- **VERIFIED LOCAL:** After changing unresolved service shutdown to a nonzero runner failure and stopping through the retained process handles, the suite passed 42 again: schema `protools_qa_http_529fc612db9a`, port `51214`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`; duplicate counts remained scan/movement/audit/request `1/1/1/1`.
- **CLEANUP:** Exact services exited and generated QA roots were removed. If a future service cannot be confirmed stopped, the runner preserves and reports its QA paths and fails the run.

## D005 target MariaDB PHP/API gate - 2026-12-01

- **DEV LOCAL:** Runner now defaults to the isolated MariaDB 10.6.23 binary at `scratch/mariadb-runtime/mariadb-10.6.23-winx64/bin`, accepts `-MariaDbBin` for another binary path, and fails closed unless `mysqld --version` reports exactly `10.6.23-MariaDB`. It uses the binaries only; each run initializes a new `scratch/mariadb-qa-*/data` and empty `protools_qa_http_*` schema.
- **VERIFIED LOCAL:** PHP HTTP/API integration PASS 42 on PHP `8.2.35` + target MariaDB `10.6.23-MariaDB`, schema `protools_qa_http_c65a5d2d711f`, port `63427`, bind `127.0.0.1`. Lost-response scan/checkout replay, exact account grants, roles, 409 states and operation counts scan/movement/audit/request `1/1/1/1` passed.
- **CLEANUP:** Fresh datadir/schema/session/rate-limit/config/logs and exact service processes were cleaned. The existing `scratch/mariadb-data` path remained present and unused.
- **OPEN:** Browser/workbench retry and clock-skew, multi-worker concurrency, genuine employee/device roles, hosting and production acceptance remain open.
## D005 two-process PHP HTTP race - 2026-12-01

- **DEV LOCAL:** Runner pins the bundled MariaDB 10.6.23 runtime, resolves `basedir` to the installation root above `bin`, and checks the fresh datadir, port, loopback bind, and exact server version before any QA DDL. The arbitrary binary override was removed.
- **VERIFIED LOCAL:** PASS 49 on PHP `8.2.35` / MariaDB `10.6.23-MariaDB`, fresh schema `protools_qa_http_3678b44a5a6a`, DB port `55857`, bind `127.0.0.1`. Health and Admin API assert the exact target version.
- Two independent CNC sessions raced the same tool-2 scan token through PHP process PIDs `17168,24120`, synchronized by a QA-only latch. Responses were one `200` and one `409`; the database contains one consumed scan, one matching movement (ID `2`, counting open and closed rows), one audit, and one request row for the winning key only. The losing key has no request row; tool 2 has `total_uses=1`.
- `tests/production_recovery.mjs` PASS 67 including ±24-hour fake workstation clock skew in Node VM. This does not establish real-browser behavior.
- **CLEANUP:** Exact PHP/MariaDB process handles exited; per-run datadir/schema/config/credentials/log/session/rate-limit/race gate were removed. Existing `scratch/mariadb-data` remained untouched.
- **CORRECTION:** Earlier `-MariaDbBin` usage notes are stale; the runner is pinned to its bundled runtime. Empty or unset `TTVINA_TEST_SQLITE` now both mean no SQLite fallback, fixing the observed QA-only 503.
- **OPEN:** Real browser retry/clock skew, real staff/device sessions, hosting and production remain unverified. D2/D005 remains open.

## D005 browser retry and clock-skew local verification - 2026-12-01

- **VERIFIED LOCAL:** `tests/run_production_d005_mariadb_http.ps1 -RunBrowser` passed 49 PHP HTTP/API/race assertions and 43 Chromium UI assertions with PHP `8.2.35` and MariaDB `10.6.23-MariaDB`; disposable schema `protools_qa_http_1b801935d117`, DB port `58588`, loopback bind. Fresh datadir identity was checked before DDL.
- Chromium exercised synthetic CNC login and the actual Office workbench with browser clock offsets `+24h` and `-24h`. A loopback proxy returned app-visible 502 only after scan-create committed; the workbench displayed uncertain state and required explicit retry. The retry reused exact payload/key, preserved token/absolute expiry, and refreshed remaining validity.
- Both cases asserted one scan, one checkout request, one active movement, one audit, and one tool-use increment. Scanner callback was stubbed; camera/OCR was not tested. API tests separately cover reset TCP responses.
- **CLEANUP:** Run-owned datadir/profile/session/rate-limit paths were absent and port `58588` was closed. Windows policy denied process command-line enumeration, so no claim relies on that query.
- **OPEN:** Physical scanner/camera, employee/device sessions, hosting, production data and deployment are not verified. D2/D005 remains open for those gates.
