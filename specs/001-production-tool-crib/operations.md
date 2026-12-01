# Local setup and release safeguards

## Installed tools

Specify CLI 1.3.0 (official git tag), Graphify 0.9.102 (official package), PHP 8.2.35 portable, MariaDB 10.6.23 portable. PHP/MariaDB test runtimes are in ignored scratch and are not server upgrades.

Codex and agy are both registered. Original Spec Kit skill customizations were restored from the pre-install backup. Shared infrastructure was preserved. `specify integration status` still reports upstream agy multi-install metadata and shared-path/manifest warnings; do not call it clean or run force-upgrade/uninstall against shared skills. Prerequisite resolution and the skills themselves work. Codex Graphify's installer-added no-op hook was removed; no watcher/commit hook is installed.

## Local validation

- Run `scratch/php/php.exe tests/production_domain.php`.
- Run `scratch/php/php.exe tests/production_fixture.php` before HTTP/session tests. These are explicitly fake, local-only fixtures.
- Start PHP bound only to 127.0.0.1:8765 with `TTVINA_TEST_SQLITE` pointing to scratch/production-test.sqlite and tests/production_router.php as router. Run tests/production_http_test.py and tests/production_session.php.
- tests/production_race.py needs the isolated MariaDB runtime on 127.0.0.1:33316. It resets only the literal database protools_test_20261105, uses no Office credentials and tests separate actors/connections.
- Run `pnpm run lint` and `pnpm run build`. If Windows app aliases cannot launch Python, set `PROTOOLS_PYTHON` to an actual Python 3 executable. The runner avoids changing system PATH.
- Run scripts/prepare-office-assets.ps1 to provision pinned OCR/QR assets from tools/office-assets/package-lock.json. The OCR model checksum is pinned in model.json. These assets are self-hosted at runtime, not fetched from CDN.
- Use Graphify's installed Python interpreter to run scripts/refresh_production_graph.py, then `graphify export html`. Query graph before reading affected source, but verify the source before edits.

## Configuration and release

Private constants were extracted into ignored office.config.local.php outside public/. Values were preserved, NOT rotated externally. Production needs independently rotated keys and a separately provisioned config outside webroot, selected through TTVINA_CONFIG_FILE. Never copy the local private file into dist or Git.

Schema changes are additive and seed-free. scripts/migrate_production.php is CLI-only for isolated/local validation. Do not run it against production through an HTTP bridge. Production database administration must follow the project's DirectAdmin/phpMyAdmin protocol with an approved reviewed migration and backup.

Do not deploy this worktree yet. Hosting runtime/schema, real inventory, full Office regression, physical camera evaluation, two shifts and restore rehearsal remain release gates. Use deploy_protools.py only after those gates and include protected config provisioning plus vendor asset checks. Never downgrade schema or restore over new inventory movements without reviewed reconciliation.

## Staff administration

scripts/production_staff.php reads JSON from stdin, never a password in command arguments. It requires a genuine employee code/name, approved workshop role, active approving Admin ID, reason and a 12-72 byte initial password; optional email must be real. Disable uses the same reviewed workflow, increments session_version and emits outstanding custody/WIP handover. No real employee has been created or disabled during this implementation.

## Evidence retention

Images are server-named JPEGs under blocked storage/production-evidence, read only through authenticated production_evidence with actor/privilege checks. scripts/purge_production_evidence.php purges expired opaque JPEG files after 90 days. Schedule it through reviewed server administration; no cron was installed automatically.

## D005 committed-response HTTP acceptance (local only, 2026-12-01)

- Do not reuse or overwrite `scratch/production-test.sqlite`. Set `TTVINA_TEST_FIXTURE_PATH` to a new `scratch/production-qa-d005-http-<random>.sqlite` path, run `scratch/php/php.exe tests/production_fixture.php`, and use that same path as `TTVINA_TEST_SQLITE`. The fixture builder rejects a path outside `scratch`, a wrong prefix, or an existing file.
- Set a random `TTVINA_QA_HTTP_MARKER`, a new `TTVINA_QA_SESSION_PATH` directory under `scratch/production-qa-d005-http-session-<random>`, and `TTVINA_QA_HTTP_BASE=http://127.0.0.1:<port>`. Start `scratch/php/php.exe -S 127.0.0.1:<port> -t public tests/production_router.php` as a hidden process. The QA health route must return the exact random marker and canonical SQLite fixture path before the test runner sends API requests.
- Run `node tests/production_d005_http_test.mjs`. It requires the dedicated fixture and loopback URL, drops one committed PHP API response at the local TCP proxy, retries the exact request, and inspects SQLite read-only for duplicate scan, movement, audit, or idempotency rows. The test does not close MariaDB, browser, role/device, hosting, or production gates.
- Stop the exact PHP process started for the run before removing only that run's generated fixture, SQLite sidecars, session directory, and logs. Never expose the QA server on a non-loopback interface. The Python HTTP mirror validates the same fixture/marker contract and requires an actual Python interpreter.

## D005 Python mirror result (local only, 2026-12-01)

- **VERIFIED LOCAL:** `tests/production_http_test.py` passed 27 HTTP assertions with Graphify's Python interpreter, a new scratch fixture, a random health marker, and a loopback-only PHP server. The generated DB, session, log artifacts and server process were cleaned.
- A Windows Store `python.exe` alias is not runnable in this environment; the validated interpreter path is stored in `graphify-out/.graphify_python`. This test remains SQLite-only and does not establish MariaDB, production or browser acceptance.

## D005 MariaDB service matrix result (local only, 2026-12-01)

- **VERIFIED LOCAL:** `tests/production_mariadb.php` passed on fresh MariaDB 10.6.23 at a random loopback port. The fixture used a unique `scratch/mariadb-qa-*/data`, `protools_qa_*` database, scoped QA user and the harness identity checks before resetting tables.
- D005 scan replay/deadline and 409 paths, single checkout movement/audit, MariaDB stock search, additive migration twice and four WIP boundary checks passed. The unique process/datadir/bootstrap artifacts were cleaned. This was service-layer MariaDB testing, not the PHP API or browser; do not use `tests/production_race.py` until its fixed endpoint/schema is isolated.

## D005 PHP API over MariaDB HTTP (local only, 2026-12-01)

- Run `powershell -NoProfile -File tests/run_production_d005_mariadb_http.ps1`. The runner uses the local MariaDB binaries only to initialize a unique `scratch/mariadb-qa-<id>/data`; it creates a unique `protools_qa_http_<id>` schema, a seed-only identity and a separate SELECT/INSERT/UPDATE/DELETE-only app identity. It never reads the configured Office DB credentials or resets an existing schema.
- The PHP server binds only to `127.0.0.1`. A real, existing QA config adjacent to the fresh datadir verifies the schema, port and account; `/_qa_health` checks the live PDO driver, MariaDB datadir/schema/port/bind, PHP version, Telegram network guard, session directory and login-rate directory before tests proceed. SQLite fallback is forbidden.
- The runner drops the client TCP response only after PHP has returned HTTP 200 for both scan creation and self-checkout, retries the exact key/payload, and checks operation-wide duplicate scan/movement/audit/request counts. It also checks 409 replay cases, role responses, exact runtime versions and app-account grants. All per-run files, secrets, directories and exact service processes are removed in `finally`.
- **VERIFIED LOCAL:** `tests/run_production_d005_mariadb_http.ps1` PASS 42 with PHP 8.2.35 and MariaDB 10.4.32-MariaDB on a new schema and loopback port. This is serial local API evidence only; it does not establish MariaDB 10.6 PHP/API behavior, concurrency, real-browser/device/employee-role acceptance, hosting or production readiness.
- Router fails closed without a QA marker and validates the actual database identity for each Office API/page request, not only the health route. PHP and CLI grant checks must resolve to the same `CURRENT_USER()` with only global `USAGE` and schema-scoped SELECT/INSERT/UPDATE/DELETE.
- Cleanup removes only roots owned by the current run and confirms the exact PHP/MariaDB processes have exited first; if a process cannot be stopped, it preserves and reports the generated QA paths rather than deleting an open datadir.
- **FINAL VERIFIED RUN:** Schema `protools_qa_http_a4129b4d12ac`, port `55914`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`, 42 assertions; scan, movement, audit and request counts `1/1/1/1`. Two prior SQL-alias preflight failures made no API calls and cleaned their isolated roots; the next run passed after correction.
- **CLEANUP CLARIFICATION:** The earlier sentence saying `finally` always removes all artifacts applies when process shutdown is confirmed. If the exact PHP or MariaDB process will not stop, the runner preserves and reports the generated QA paths so it never deletes an open datadir.
- **LATEST VERIFIED RUN:** `protools_qa_http_26c9fc2791b9`, port `53233`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`, PASS 42. Grant suffix is checked; only the expected password hash clause on USAGE is accepted, and the schema DML grant must have no extra suffix/option.
- **FINAL RUN AFTER CLEANUP FAIL-CLOSED CHANGE:** `protools_qa_http_529fc612db9a`, port `51214`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`, PASS 42. The runner now fails nonzero and preserves paths if exact process exit cannot be confirmed; this run confirmed cleanup.

## D005 target MariaDB 10.6.23 run (local, 2026-12-01)

- Run `powershell -NoProfile -File tests/run_production_d005_mariadb_http.ps1`. By default the runner uses `scratch/mariadb-runtime/mariadb-10.6.23-winx64/bin`; optional `-MariaDbBin <bin-path>` selects a binary directory. Before any datadir creation it requires the server version string `10.6.23-MariaDB`.
- MariaDB binaries are used with a fresh per-run datadir under `scratch/mariadb-qa-<id>/data`; the existing `scratch/mariadb-data` and XAMPP datadirs are not used. The run creates only a unique empty QA schema and schema-scoped users. Server and PHP bind to IPv4 loopback.
- **VERIFIED LOCAL:** PASS 42, schema `protools_qa_http_c65a5d2d711f`, port `63427`, PHP `8.2.35`, MariaDB `10.6.23-MariaDB`. Scan/create and checkout lost-response recovery, role/CSRF checks, 409 replay cases, exact app grants and one-row duplicate counts passed. All run-scoped paths and processes were cleaned.
- **OPEN:** Browser/workbench retry and clock-skew, multi-worker race, real employee/device roles, hosting and production acceptance remain unverified.
## D005 pinned MariaDB and two-process HTTP verification - 2026-12-01

- Run `powershell -NoProfile -File tests/run_production_d005_mariadb_http.ps1`. The runner pins `scratch/mariadb-runtime/mariadb-10.6.23-winx64/bin`, has no binary override, and sets MariaDB `basedir` to the installation root above `bin`.
- Before any `CREATE DATABASE` or `CREATE USER`, the root CLI verifies the unique run datadir, selected port, `127.0.0.1` bind, and MariaDB 10.6.23 version. Health and Admin API enforce exact version too.
- **VERIFIED LOCAL:** PASS 49 with PHP 8.2.35/MariaDB 10.6.23-MariaDB, schema `protools_qa_http_3678b44a5a6a`, DB port 55857. Two distinct PHP processes synchronized through an isolated test latch; same-token checkout returned 200/409, with one movement, audit, and winning request row.
- **CLEANUP:** Runner stopped its held PHP/MariaDB process handles and removed only the unique current-run QA paths. It did not reuse `scratch/mariadb-data` or XAMPP data.
- **OPEN:** Local two-process API evidence does not verify real browser retry/clock skew, real staff/device roles, hosting, or production.
