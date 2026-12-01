import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const phpCli = process.env.PHP_CLI || 'C:/xampp/php/php.exe';
const phpCgi = process.env.PHP_CGI || join(dirname(phpCli), 'php-cgi.exe');
const apiSource = join(repoRoot, 'public', 'kho');
const fixtureRoot = mkdtempSync(join(tmpdir(), 'ttvina-wms-api-'));
const dataDir = join(fixtureRoot, 'data');
const sessionDir = join(fixtureRoot, 'sessions');
const uploadDir = join(fixtureRoot, 'uploads');
const entryFile = join(fixtureRoot, 'entry.php');
let assertions = 0;

function check(condition, message) {
  assert.ok(condition, message);
  assertions += 1;
}

function jsonResponse(response, label) {
  assert.equal(response.status, 200, label + ' HTTP status; body=' + response.body.slice(0, 350));
  assertions += 1;
  return JSON.parse(response.body);
}

function parseCgiOutput(stdout) {
  const boundary = stdout.includes('\r\n\r\n') ? '\r\n\r\n' : '\n\n';
  const offset = stdout.indexOf(boundary);
  assert.notEqual(offset, -1, 'CGI response must include headers and a body');
  assertions += 1;
  const headers = stdout.slice(0, offset);
  const body = stdout.slice(offset + boundary.length);
  const statusMatch = headers.match(/^Status:\s*(\d+)/im);
  return { headers, body, status: statusMatch ? Number(statusMatch[1]) : 200 };
}

function request(action, options = {}) {
  const method = options.method || 'GET';
  const role = options.role || 'ADMIN';
  const query = new URLSearchParams({ action, sandbox: '1', ...(options.query || {}) }).toString();
  const requestBody = options.body === undefined ? '' : JSON.stringify(options.body);
  const environment = {
    ...process.env,
    REDIRECT_STATUS: '200',
    GATEWAY_INTERFACE: 'CGI/1.1',
    REQUEST_METHOD: method,
    QUERY_STRING: query,
    CONTENT_TYPE: 'application/json',
    CONTENT_LENGTH: String(Buffer.byteLength(requestBody)),
    SCRIPT_FILENAME: entryFile,
    SCRIPT_NAME: '/api.php',
    DOCUMENT_ROOT: fixtureRoot,
    SERVER_PROTOCOL: 'HTTP/1.1',
    SERVER_NAME: 'localhost',
    SERVER_PORT: '80',
    HTTP_HOST: 'localhost',
    REQUEST_URI: '/api.php?' + query,
    REMOTE_ADDR: '127.0.0.1',
    WMS_TEST_ROLE: role,
  };
  if (options.origin !== undefined) environment.HTTP_ORIGIN = options.origin;
  else if (method === 'POST') environment.HTTP_ORIGIN = 'http://localhost';
  if (options.idempotencyKey) environment.HTTP_IDEMPOTENCY_KEY = options.idempotencyKey;

  const child = spawnSync(phpCgi, [], {
    cwd: fixtureRoot,
    env: environment,
    input: requestBody,
    encoding: 'utf8',
    timeout: 15000,
    windowsHide: true,
  });
  assert.equal(child.error, undefined, 'PHP-CGI must launch: ' + (child.error ? child.error.message : ''));
  assert.equal(child.status, 0, 'PHP-CGI exit status; stderr=' + (child.stderr || ''));
  assertions += 2;
  const response = parseCgiOutput(child.stdout);
  if (child.stderr) assert.fail('PHP-CGI wrote stderr: ' + child.stderr);
  return response;
}

try {
  const apiSourceText = readFileSync(join(apiSource, 'api.php'), 'utf8');
  const indexSourceText = readFileSync(join(apiSource, 'index.php'), 'utf8');
  const sandboxPathGuardOffset = apiSourceText.indexOf("if ($paths['is_sandbox'] && !wms_validate_sandbox_storage_paths($paths))");
  const recoveryOffset = apiSourceText.indexOf('if (!wms_recover_pending_mutation($paths))');
  check(sandboxPathGuardOffset >= 0 && recoveryOffset > sandboxPathGuardOffset, 'Sandbox paths must be validated before journal recovery can open snapshot or sidecar paths');
  check(!apiSourceText.includes('file_get_contents($dataFile)') && !apiSourceText.includes('file_get_contents($backupFile)'), 'WMS API must not read primary or backup snapshots without their shared lock');
  check(!indexSourceText.includes('@copy($paths[\'prod_seed_file\']'), 'WMS page bootstrap must not use unchecked copies from the production seed path');
  check(indexSourceText.includes('wms_read_locked_contents($dataFile)'), 'server-rendered WMS bootstrap must use the shared-lock snapshot reader');

  mkdirSync(dataDir, { recursive: true });
  mkdirSync(sessionDir, { recursive: true });
  mkdirSync(uploadDir, { recursive: true });
  copyFileSync(join(apiSource, 'api.php'), join(fixtureRoot, 'api.php'));
  copyFileSync(join(apiSource, 'wms_batch_service.php'), join(fixtureRoot, 'wms_batch_service.php'));
  writeFileSync(entryFile, [
    '<?php',
    'ini_set("session.save_path", __DIR__ . "/sessions");',
    'session_id("ttvina-wms-fixture");',
    'session_start();',
    '$_SESSION = array(',
    '  "ttvina_wms_logged_in" => true,',
    '  "ttvina_wms_last_activity" => time(),',
    '  "ttvina_wms_user" => array(',
    '    "id" => "FIXTURE-" . getenv("WMS_TEST_ROLE"),',
    '    "name" => "Fixture " . getenv("WMS_TEST_ROLE"),',
    '    "role" => getenv("WMS_TEST_ROLE")',
    '  )',
    ');',
    'require __DIR__ . "/api.php";',
    '',
  ].join('\n'));

  const seed = {
    updated_at: 'fixture',
    batches: [{
      id: 'SEED-DUPLICATE',
      name: 'Synthetic duplicate document',
      invoice_no: 'INV-SEED-DUP',
      delivery_note_no: 'DN-SEED-DUP',
      customs_declaration: 'DECL-SEED-DUP',
    }],
    items: [{
      id: 'SEED-LINE',
      batch_id: 'SEED-DUPLICATE',
      sku: 'SEED-SKU',
      qty_invoice: 1,
      qty_actual: 1,
      checked: true,
      customs_taxable_unit_vnd: 111,
      accounting_allocated_total_vnd: 222,
      accounting_unit_cost_exact: 222,
      sapo_unit_cost_rounded: 222,
      rounding_diff_vnd: 0,
    }],
  };
  const originalSnapshot = JSON.stringify(seed, null, 2);
  const primaryDataPath = join(dataDir, 'wms_sandbox.json');
  const seedDataPath = join(dataDir, 'wms_500kg.json');
  const initialBackupPath = join(dataDir, 'wms_sandbox.backup.json');
  const auditDataPath = join(dataDir, 'wms_sandbox_audit.jsonl');
  const idempotencyDataPath = join(dataDir, 'wms_sandbox_idempotency.json');
  const transactionPath = join(dataDir, 'wms_sandbox_transaction.json');
  const oldAuditSnapshot = JSON.stringify({ action: 'before-recovery' }) + '\n';
  const oldIdempotencySnapshot = JSON.stringify({
    'create_batch:PREEXISTING': { payload_hash: 'old-hash', saved_at: 'fixture', response: { ok: true } },
  }, null, 2);
  writeFileSync(seedDataPath, originalSnapshot);
  writeFileSync(primaryDataPath, originalSnapshot);
  writeFileSync(initialBackupPath, originalSnapshot);
  writeFileSync(auditDataPath, oldAuditSnapshot);
  writeFileSync(idempotencyDataPath, oldIdempotencySnapshot);
  rmSync(primaryDataPath);
  rmSync(initialBackupPath);
  const initialSeedRequest = jsonResponse(request('whoami', { role: 'ADMIN' }), 'sandbox first-run seed');
  check(initialSeedRequest.ok === true, 'First sandbox request succeeds after seeding from the read-only fixture seed');
  check(readFileSync(primaryDataPath, 'utf8') === originalSnapshot && readFileSync(initialBackupPath, 'utf8') === originalSnapshot, 'First sandbox seed writes complete primary and backup snapshots');
  check(readFileSync(seedDataPath, 'utf8') === originalSnapshot, 'Sandbox seed never changes the source seed file');
  rmSync(primaryDataPath);
  rmSync(initialBackupPath);
  writeFileSync(seedDataPath, '{invalid-first-run-seed');
  const invalidFirstSeed = request('whoami', { role: 'ADMIN' });
  check(invalidFirstSeed.status === 503, 'First sandbox request rejects malformed seed and fails closed');
  check(!existsSync(primaryDataPath) && !existsSync(initialBackupPath), 'Malformed first-run seed does not create partial sandbox snapshots');
  rmSync(seedDataPath);
  const missingFirstSeed = request('whoami', { role: 'ADMIN' });
  check(missingFirstSeed.status === 503 && !existsSync(primaryDataPath) && !existsSync(initialBackupPath), 'Missing first-run seed leaves sandbox snapshots absent and returns unavailable');
  writeFileSync(seedDataPath, originalSnapshot);
  const reseededWhoami = jsonResponse(request('whoami', { role: 'ADMIN' }), 'sandbox first-run retry');
  check(reseededWhoami.ok === true && readFileSync(primaryDataPath, 'utf8') === originalSnapshot, 'A corrected seed can initialize sandbox after a rejected first-run attempt');
  const crashFixture = join(fixtureRoot, 'prepare-crash-fixture.php');
  writeFileSync(crashFixture, [
    '<?php',
    '$_GET = array("sandbox" => "1");',
    'require __DIR__ . "/wms_batch_service.php";',
    '$paths = wms_resolve_data_paths(__DIR__);',
    '$previous = file_get_contents($paths["data_file"]);',
    '$meta = array("key" => "create_batch:INTERRUPTED", "hash" => "interrupted-hash");',
    'if (!wms_prepare_mutation_journal($paths, $previous, $meta)) exit(2);',
    'if (file_put_contents($paths["data_file"], "{partial-json") === false) exit(3);',
    '',
  ].join('\n'));
  const crashPrepared = spawnSync(phpCli, [crashFixture], { cwd: fixtureRoot, encoding: 'utf8', windowsHide: true });
  check(crashPrepared.status === 0, 'Crash fixture must prepare a journal and leave the primary JSON partial');
  const backupTarget = join(dataDir, 'wms_sandbox.backup.json');
  const recoveredWhoami = jsonResponse(request('whoami', { role: 'ADMIN' }), 'startup journal recovery');
  check(recoveredWhoami.ok === true, 'API must resume normal requests after recovering an interrupted transaction');
  check(readFileSync(primaryDataPath, 'utf8') === originalSnapshot, 'API startup must restore the primary JSON before handling requests');
  check(readFileSync(auditDataPath, 'utf8') === oldAuditSnapshot, 'API startup must restore the previous audit log length');
  check(readFileSync(idempotencyDataPath, 'utf8') === oldIdempotencySnapshot, 'API startup must restore the prior idempotency snapshot');
  check(!existsSync(transactionPath), 'API startup must clear the transaction journal after recovery');
  rmSync(backupTarget, { force: true });
  mkdirSync(backupTarget);
  const refusedWithoutBackup = request('create_batch', {
    method: 'POST',
    role: 'ADMIN',
    body: { batch_id: 'BACKUP_FAILURE', name: 'Backup failure fixture', items: [{ sku: 'BACKUPSKU', qty_invoice: 1 }] },
  });
  check(refusedWithoutBackup.status === 503, 'Mutation must fail closed in sandbox path preflight when the backup target is not a regular file');
  check(readFileSync(primaryDataPath, 'utf8') === originalSnapshot, 'Failed backup must leave the restored sandbox data unchanged');
  rmSync(backupTarget, { recursive: true, force: true });

  const resetDirtySnapshot = JSON.stringify({ updated_at: 'dirty-before-reset', batches: [], items: [{ id: 'DIRTY-SANDBOX-LINE' }] }, null, 2);
  writeFileSync(primaryDataPath, resetDirtySnapshot);
  writeFileSync(initialBackupPath, JSON.stringify({ updated_at: 'stale-backup', batches: [], items: [] }, null, 2));
  writeFileSync(auditDataPath, oldAuditSnapshot);
  writeFileSync(idempotencyDataPath, oldIdempotencySnapshot);
  const sandboxReset = jsonResponse(request('init_sandbox', { method: 'POST', role: 'ADMIN' }), 'sandbox reset');
  check(sandboxReset.ok === true && sandboxReset.is_sandbox === true, 'Sandbox reset reports success only in sandbox mode');
  check(readFileSync(primaryDataPath, 'utf8') === originalSnapshot, 'Sandbox reset restores the validated seed into the primary snapshot');
  check(readFileSync(initialBackupPath, 'utf8') === resetDirtySnapshot, 'Sandbox reset keeps the pre-reset snapshot as the recovery backup');
  const resetAudit = readFileSync(auditDataPath, 'utf8');
  check(resetAudit.startsWith(oldAuditSnapshot) && resetAudit.includes('"action":"INIT_SANDBOX"'), 'Sandbox reset preserves existing audit history and appends its reset event');
  check(JSON.parse(readFileSync(idempotencyDataPath, 'utf8')) && Object.keys(JSON.parse(readFileSync(idempotencyDataPath, 'utf8'))).length === 0, 'Sandbox reset clears idempotency entries only after the reset transaction commits');
  check(!existsSync(transactionPath), 'Successful sandbox reset removes its transaction journal');
  const stableResetAudit = readFileSync(auditDataPath, 'utf8');

  const beforeInvalidSeed = {
    data: readFileSync(primaryDataPath, 'utf8'),
    backup: readFileSync(initialBackupPath, 'utf8'),
    audit: readFileSync(auditDataPath, 'utf8'),
    idempotency: readFileSync(idempotencyDataPath, 'utf8'),
  };
  writeFileSync(seedDataPath, '{invalid-seed');
  const invalidSeedReset = request('init_sandbox', { method: 'POST', role: 'ADMIN' });
  check(invalidSeedReset.status === 500, 'Sandbox reset rejects an invalid seed JSON');
  check(readFileSync(primaryDataPath, 'utf8') === beforeInvalidSeed.data && readFileSync(initialBackupPath, 'utf8') === beforeInvalidSeed.backup, 'Invalid seed leaves primary and backup unchanged');
  check(readFileSync(auditDataPath, 'utf8') === beforeInvalidSeed.audit && readFileSync(idempotencyDataPath, 'utf8') === beforeInvalidSeed.idempotency, 'Invalid seed leaves audit and idempotency unchanged');
  writeFileSync(seedDataPath, JSON.stringify({ batches: [], items: 'invalid-shape' }));
  const invalidSeedShapeReset = request('init_sandbox', { method: 'POST', role: 'ADMIN' });
  check(invalidSeedShapeReset.status === 500, 'Sandbox reset rejects valid JSON with an invalid WMS snapshot shape');
  check(readFileSync(primaryDataPath, 'utf8') === beforeInvalidSeed.data && readFileSync(initialBackupPath, 'utf8') === beforeInvalidSeed.backup, 'Invalid seed shape leaves snapshots unchanged');
  check(readFileSync(auditDataPath, 'utf8') === beforeInvalidSeed.audit && readFileSync(idempotencyDataPath, 'utf8') === beforeInvalidSeed.idempotency, 'Invalid seed shape leaves audit and idempotency unchanged');
  rmSync(seedDataPath);
  const missingResetSeed = request('init_sandbox', { method: 'POST', role: 'ADMIN' });
  check(missingResetSeed.status === 500, 'Sandbox reset rejects a missing seed');
  check(readFileSync(primaryDataPath, 'utf8') === beforeInvalidSeed.data && readFileSync(initialBackupPath, 'utf8') === beforeInvalidSeed.backup, 'Missing reset seed leaves snapshots unchanged');
  check(readFileSync(auditDataPath, 'utf8') === beforeInvalidSeed.audit && readFileSync(idempotencyDataPath, 'utf8') === beforeInvalidSeed.idempotency, 'Missing reset seed leaves audit and idempotency unchanged');
  writeFileSync(seedDataPath, originalSnapshot);

  const failedResetCandidate = JSON.stringify({ updated_at: 'must-survive-backup-failure', batches: [], items: [{ id: 'RESET-FAILURE-LINE' }] }, null, 2);
  writeFileSync(primaryDataPath, failedResetCandidate);
  writeFileSync(auditDataPath, stableResetAudit);
  writeFileSync(idempotencyDataPath, '{}');
  const beforeBackupFailureReset = {
    data: readFileSync(primaryDataPath, 'utf8'),
    audit: readFileSync(auditDataPath, 'utf8'),
    idempotency: readFileSync(idempotencyDataPath, 'utf8'),
  };
  rmSync(initialBackupPath, { force: true });
  mkdirSync(initialBackupPath);
  const failedReset = request('init_sandbox', { method: 'POST', role: 'ADMIN' });
  check(failedReset.status === 503, 'Sandbox reset preflight rejects a non-file backup target before changing reset state');
  check(readFileSync(primaryDataPath, 'utf8') === beforeBackupFailureReset.data, 'Backup failure does not partially reset primary sandbox data');
  check(readFileSync(auditDataPath, 'utf8') === beforeBackupFailureReset.audit && readFileSync(idempotencyDataPath, 'utf8') === beforeBackupFailureReset.idempotency, 'Backup failure does not clear audit or idempotency sidecars');
  rmSync(initialBackupPath, { recursive: true, force: true });
  writeFileSync(primaryDataPath, originalSnapshot);
  writeFileSync(initialBackupPath, originalSnapshot);
  writeFileSync(idempotencyDataPath, '{}');

  const resetCrashPrevious = JSON.stringify({ updated_at: 'before-reset-crash', batches: [], items: [{ id: 'RESET-CRASH-LINE' }] }, null, 2);
  writeFileSync(primaryDataPath, resetCrashPrevious);
  writeFileSync(initialBackupPath, originalSnapshot);
  writeFileSync(auditDataPath, stableResetAudit);
  writeFileSync(idempotencyDataPath, oldIdempotencySnapshot);
  const resetCrashFixture = join(fixtureRoot, 'prepare-reset-crash-fixture.php');
  writeFileSync(resetCrashFixture, [
    '<?php',
    '$_GET = array("sandbox" => "1");',
    'require __DIR__ . "/wms_batch_service.php";',
    '$paths = wms_resolve_data_paths(__DIR__);',
    '$previous = wms_read_locked_contents($paths["data_file"]);',
    '$seed = wms_read_locked_contents($paths["prod_seed_file"]);',
    '$fp = fopen($paths["data_file"], "c+");',
    'if ($fp === false || !flock($fp, LOCK_EX)) exit(2);',
    'if (!wms_store_valid_json_snapshot($paths["backup_file"], $previous)) exit(3);',
    '$meta = array("key" => "sandbox_reset:crash-fixture", "hash" => hash("sha256", $seed));',
    'if (!wms_prepare_mutation_journal($paths, $previous, $meta)) exit(4);',
    'if (!wms_write_locked_json($fp, $seed, $previous, $rollbackOk)) exit(5);',
    'if (!wms_force_replace_file($paths["idemp_file"], "{}")) exit(6);',
    '$user = array("id" => "FIXTURE-ADMIN", "name" => "Fixture Admin", "role" => "ADMIN");',
    '$audit = wms_append_audit_log($paths, $user, "INIT_SANDBOX", "ALL", "ALL", array("reset" => true), "Crash fixture");',
    'if (empty($audit["ok"])) exit(7);',
    'exit(0);',
    '',
  ].join('\n'));
  const resetCrashPrepared = spawnSync(phpCli, [resetCrashFixture], { cwd: fixtureRoot, encoding: 'utf8', windowsHide: true });
  check(resetCrashPrepared.status === 0, 'Reset crash fixture must leave primary, idempotency and audit in post-reset state with journal pending');
  check(readFileSync(primaryDataPath, 'utf8') === originalSnapshot && readFileSync(idempotencyDataPath, 'utf8') === '{}', 'Reset crash fixture must reach the reset writes before simulated process exit');
  const crashAuditContents = readFileSync(auditDataPath, 'utf8');
  const priorResetAuditCount = stableResetAudit.split('\n').filter((line) => line.includes('"action":"INIT_SANDBOX"')).length;
  const crashResetAuditCount = crashAuditContents.split('\n').filter((line) => line.includes('"action":"INIT_SANDBOX"')).length;
  check(crashAuditContents.length > stableResetAudit.length && crashResetAuditCount === priorResetAuditCount + 1, 'Reset crash fixture must append exactly one new audit event before simulated process exit');
  const resetCrashRecovery = jsonResponse(request('whoami', { role: 'ADMIN' }), 'sandbox reset crash recovery');
  check(resetCrashRecovery.ok === true, 'API must recover a reset interrupted after sidecar writes');
  check(readFileSync(primaryDataPath, 'utf8') === resetCrashPrevious, 'Reset recovery must restore the pre-reset primary snapshot');
  check(readFileSync(initialBackupPath, 'utf8') === resetCrashPrevious, 'Reset recovery must retain the pre-reset primary as backup');
  check(readFileSync(auditDataPath, 'utf8') === stableResetAudit, 'Reset recovery must restore the prior audit history without duplicate reset event');
  check(readFileSync(idempotencyDataPath, 'utf8') === oldIdempotencySnapshot && !existsSync(transactionPath), 'Reset recovery must restore idempotency and clear its journal');

  const beforeRejectedReset = {
    data: readFileSync(primaryDataPath, 'utf8'),
    backup: readFileSync(initialBackupPath, 'utf8'),
    audit: readFileSync(auditDataPath, 'utf8'),
    idempotency: readFileSync(idempotencyDataPath, 'utf8'),
  };
  const sandboxDisabledReset = request('init_sandbox', { method: 'POST', role: 'ADMIN', query: { sandbox: '0' } });
  check(sandboxDisabledReset.status === 400, 'Sandbox reset must be rejected when sandbox mode is disabled');
  const unauthorizedReset = request('init_sandbox', { method: 'POST', role: 'WAREHOUSE' });
  check(unauthorizedReset.status === 403, 'Warehouse role must not reset sandbox');
  check(readFileSync(primaryDataPath, 'utf8') === beforeRejectedReset.data && readFileSync(initialBackupPath, 'utf8') === beforeRejectedReset.backup, 'Rejected reset requests must leave primary and backup untouched');
  check(readFileSync(auditDataPath, 'utf8') === beforeRejectedReset.audit && readFileSync(idempotencyDataPath, 'utf8') === beforeRejectedReset.idempotency, 'Rejected reset requests must leave audit and idempotency untouched');
  rmSync(auditDataPath);
  rmSync(idempotencyDataPath);
  const resetWithoutSidecars = jsonResponse(request('init_sandbox', { method: 'POST', role: 'ADMIN' }), 'sandbox reset without prior sidecars');
  check(resetWithoutSidecars.ok === true, 'Sandbox reset succeeds when audit and idempotency sidecars did not previously exist');
  const freshResetAudit = readFileSync(auditDataPath, 'utf8').trim().split('\n');
  check(freshResetAudit.length === 1 && JSON.parse(freshResetAudit[0]).action === 'INIT_SANDBOX', 'Reset creates a new audit file containing its actor event when no prior audit existed');
  check(readFileSync(idempotencyDataPath, 'utf8') === '{}' && !existsSync(transactionPath), 'Reset creates an empty idempotency store and removes the committed journal');
  writeFileSync(primaryDataPath, originalSnapshot);
  writeFileSync(initialBackupPath, originalSnapshot);
  writeFileSync(idempotencyDataPath, '{}');

  const warehouseWhoami = jsonResponse(request('whoami', { role: 'WAREHOUSE' }), 'WAREHOUSE whoami');
  check(warehouseWhoami.can_see_cost === false, 'WAREHOUSE must not receive cost visibility');
  const approverWhoami = jsonResponse(request('whoami', { role: 'APPROVER' }), 'APPROVER whoami');
  check(approverWhoami.can_see_cost === true, 'APPROVER must receive the configured cost visibility');
  check(request('create_batch', { method: 'POST', role: 'APPROVER', body: {} }).status === 422, 'APPROVER must pass the create role gate before payload validation');
  check(request('create_batch', { method: 'POST', role: 'ACCOUNTANT', body: {} }).status === 403, 'ACCOUNTANT must not create receiving batches');
  check(request('create_batch', { method: 'POST', role: 'WAREHOUSE', body: {} }).status === 403, 'WAREHOUSE must not create receiving batches');
  const warehouseData = jsonResponse(request('get_data', { role: 'WAREHOUSE' }), 'WAREHOUSE get_data');
  for (const field of [
    'customs_taxable_unit_vnd',
    'accounting_allocated_total_vnd',
    'accounting_unit_cost_exact',
    'sapo_unit_cost_rounded',
    'rounding_diff_vnd',
  ]) {
    check(!Object.hasOwn(warehouseData.items[0], field), 'WAREHOUSE response must omit ' + field);
  }
  const accountantData = jsonResponse(request('get_data', { role: 'ACCOUNTANT' }), 'ACCOUNTANT get_data');
  check(accountantData.items[0].customs_taxable_unit_vnd === 111, 'ACCOUNTANT must retain customs taxable value');
  check(accountantData.items[0].accounting_allocated_total_vnd === 222, 'ACCOUNTANT must retain accounting allocation');

  const deniedCost = request('update_accounting_cost', {
    method: 'POST',
    role: 'WAREHOUSE',
    body: { id: 'SEED-LINE', accounting_allocated_total_vnd: 100 },
  });
  check(deniedCost.status === 403, 'WAREHOUSE must be denied accounting cost writes');
  const deniedExport = request('export_sapo_handover', { role: 'WAREHOUSE', query: { mode: 'handover_json' } });
  check(deniedExport.status === 403, 'WAREHOUSE must be denied Sapo handover export');
  const deniedCsrf = request('create_batch', { method: 'POST', role: 'ADMIN', origin: 'https://attacker.invalid', body: {} });
  check(deniedCsrf.status === 403, 'POST with a foreign Origin must be denied');

  const previewPayload = {
    batch_id: 'SYNTH_WMS_01',
    invoice_no: 'INV-SYNTH-01',
    delivery_note_no: 'DN-SYNTH-01',
    awb_no: 'AWB-SYNTH-01',
    customs_declaration: 'DECL-SYNTH-01',
    eur_rate: 28000,
    landed_factor: 1.08,
    source_file_name: 'synthetic-fixture.xlsx',
    items: [{
      source_line_id: 'SYNTH-LINE-001',
      source_row_index: 2,
      sku: 'SYNTHSKU001',
      qty_invoice: 5,
      desc_en: 'Synthetic fixture item',
      name_vn: 'Hang thu nghiem',
      unit: 'Cai',
      eur_net: 2,
      img_studio: 'https://fixture.invalid/synthetic.webp',
      hs_code: 'TEST',
      sell_vnd: 5000,
      gtin: 'TEST-GTIN-001',
    }],
  };
  const preview = jsonResponse(request('preview_new_batch', {
    method: 'POST',
    role: 'WAREHOUSE',
    body: previewPayload,
  }), 'preview_new_batch');
  check(preview.total_lines === 1 && preview.items[0].sku === 'SYNTHSKU001', 'Preview must parse the synthetic source row');

  const duplicatePreview = jsonResponse(request('preview_new_batch', {
    method: 'POST',
    role: 'WAREHOUSE',
    body: { ...previewPayload, batch_id: 'SYNTH_DUP_CHECK', invoice_no: 'INV-SEED-DUP' },
  }), 'duplicate document preview');
  check(duplicatePreview.duplicate_warnings.some((warning) => warning.type === 'DUPLICATE_INVOICE_NO'), 'Preview must flag duplicate invoice');

  const duplicateCreate = request('create_batch', {
    method: 'POST',
    role: 'ADMIN',
    body: {
      batch_id: 'SYNTH_DUP_CREATE',
      name: 'Synthetic duplicate test',
      invoice_no: 'INV-SEED-DUP',
      items: preview.items,
    },
  });
  check(duplicateCreate.status === 409, 'Create must block a duplicate invoice');

  const auditFailurePath = join(dataDir, 'wms_sandbox_audit.jsonl');
  rmSync(auditFailurePath, { force: true });
  mkdirSync(auditFailurePath);
  const auditFailureResponse = request('create_batch', {
    method: 'POST',
    role: 'ADMIN',
    idempotencyKey: 'wms-fixture-audit-failure',
    body: {
      batch_id: 'AUDIT_FAIL_FIXTURE',
      name: 'Synthetic audit failure fixture',
      items: [{ sku: 'AUDITFAIL001', qty_invoice: 1 }],
    },
  });
  check(auditFailureResponse.status === 500, 'Create must return an error when audit persistence fails');
  const auditFailureBody = JSON.parse(auditFailureResponse.body);
  check(auditFailureBody.rolled_back === true, 'Create must report successful rollback after audit failure');
  check(readFileSync(join(dataDir, 'wms_sandbox.json'), 'utf8') === originalSnapshot, 'Audit failure must restore the pre-mutation sandbox snapshot');
  rmSync(auditFailurePath, { recursive: true, force: true });

  const createPayload = {
    batch_id: previewPayload.batch_id,
    name: 'Synthetic WMS full-flow fixture',
    short_name: 'WMS fixture',
    invoice_no: previewPayload.invoice_no,
    delivery_note_no: previewPayload.delivery_note_no,
    awb_no: previewPayload.awb_no,
    customs_declaration: previewPayload.customs_declaration,
    transport_channel: 'AIR_EXPRESS',
    branch_code: 'CN3',
    items: preview.items,
  };
  const created = jsonResponse(request('create_batch', {
    method: 'POST',
    role: 'ADMIN',
    idempotencyKey: 'wms-fixture-create-001',
    body: createPayload,
  }), 'create_batch');
  check(created.added_rows === 1 && created.batch.id === previewPayload.batch_id, 'Create must store one synthetic batch line');
  const createBackup = JSON.parse(readFileSync(join(dataDir, 'wms_sandbox.backup.json'), 'utf8'));
  check(!createBackup.batches.some((batch) => batch.id === previewPayload.batch_id), 'Create must preserve the pre-change snapshot as its rollback backup');
  const replayed = jsonResponse(request('create_batch', {
    method: 'POST',
    role: 'ADMIN',
    idempotencyKey: 'wms-fixture-create-001',
    body: createPayload,
  }), 'create_batch replay');
  check(replayed.replayed === true, 'Same idempotency key and payload must replay the original response');
  const conflictingReplay = request('create_batch', {
    method: 'POST',
    role: 'ADMIN',
    idempotencyKey: 'wms-fixture-create-001',
    body: { ...createPayload, name: 'Changed synthetic payload' },
  });
  check(conflictingReplay.status === 409, 'Same idempotency key with changed payload must conflict');
  let persisted = JSON.parse(readFileSync(join(dataDir, 'wms_sandbox.json'), 'utf8'));
  check(persisted.batches.filter((batch) => batch.id === previewPayload.batch_id).length === 1, 'Idempotent replay must not duplicate the batch');
  check(persisted.items.filter((item) => item.id === 'SYNTH-LINE-001').length === 1, 'Idempotent replay must not duplicate the source line');

  const groupAllocation = jsonResponse(request('allocate_sku_group', {
    method: 'POST',
    role: 'WAREHOUSE',
    body: {
      batch_id: previewPayload.batch_id,
      sku: 'SYNTHSKU001',
      allocation_mode: 'CONFIRM_MATCHED_SPLIT',
      confirmed_by_warehouse: true,
      qty_counted_total: 5,
    },
  }), 'confirm grouped SKU allocation');
  check(groupAllocation.batch_summary.checked_items === 1, 'Warehouse grouped allocation must record the matched physical count');
  const allocationBackup = JSON.parse(readFileSync(backupTarget, 'utf8'));
  check(allocationBackup.items.find((item) => item.id === 'SYNTH-LINE-001').qty_actual === null, 'Grouped allocation backup must retain the pre-count state');

  const shortage = jsonResponse(request('update_item', {
    method: 'POST',
    role: 'WAREHOUSE',
    body: { id: 'SYNTH-LINE-001', qty_actual: 4, checked: true },
  }), 'record shortage');
  check(shortage.item.qty_shortage === 1, 'Physical count discrepancy must calculate a shortage of one');
  check(shortage.batch_summary.lifecycle_status === 'PENDING_DISCREPANCY', 'Batch with a shortage must remain pending discrepancy');

  const correctedCount = jsonResponse(request('update_item', {
    method: 'POST',
    role: 'WAREHOUSE',
    body: { id: 'SYNTH-LINE-001', qty_actual: 5, checked: true, status: 'Đã kiểm đủ' },
  }), 'correct physical count');
  check(correctedCount.item.qty_shortage === 0, 'Corrected count must clear the shortage');

  const costGate = request('verify_item_handover', {
    method: 'POST',
    role: 'ACCOUNTANT',
    body: { id: 'SYNTH-LINE-001', sapo_sku: 'SYNTHSKU001', verified_image_url: 'https://fixture.invalid/synthetic.webp' },
  });
  check(costGate.status === 422, 'Handover verification must block estimated cost');

  const accounting = jsonResponse(request('update_accounting_cost', {
    method: 'POST',
    role: 'ACCOUNTANT',
    body: {
      id: 'SYNTH-LINE-001',
      accounting_allocated_total_vnd: 5000,
      sapo_unit_cost_rounded: 1000,
      cost_source_ref: 'Synthetic fixture only',
    },
  }), 'confirm accounting cost');
  check(accounting.item.cost_status === 'ACCOUNTING_CONFIRMED', 'ACCOUNTANT must confirm allocated unit cost');

  const verified = jsonResponse(request('verify_item_handover', {
    method: 'POST',
    role: 'ACCOUNTANT',
    body: {
      id: 'SYNTH-LINE-001',
      sapo_sku: 'SYNTHSKU001',
      sapo_product_exists: false,
      image_type: 'SYNTHETIC_FIXTURE',
      verified_image_url: 'https://fixture.invalid/synthetic.webp',
    },
  }), 'verify item handover');
  check(verified.item.handover_status === 'INSPECTED_VERIFIED', 'Verified image, SKU and cost must unlock handover');
  check(verified.batch_summary.lifecycle_status === 'INSPECTED_VERIFIED', 'Verified synthetic batch must become handover-ready');

  const exportJson = jsonResponse(request('export_sapo_handover', {
    role: 'ACCOUNTANT',
    query: { batch: previewPayload.batch_id, mode: 'handover_json' },
  }), 'Sapo handover JSON export');
  check(exportJson.eligible_count === 1 && exportJson.blocked_count === 0, 'Verified batch must be eligible for Sapo export');
  check(exportJson.eligible_records[0].qty_received_verified === 5, 'Export must carry the verified received quantity');
  check(exportJson.eligible_records[0].approved_unit_cost_vnd === 1000, 'Export must carry the accountant-approved unit cost');

  const catalogCsv = request('export_sapo_handover', {
    role: 'ACCOUNTANT',
    query: { batch: previewPayload.batch_id, mode: 'sapo_catalog_csv' },
  });
  check(catalogCsv.status === 200 && catalogCsv.body.startsWith('\uFEFF'), 'Sapo catalog CSV must return a UTF-8 BOM');
  check(catalogCsv.body.includes('SYNTHSKU001') && catalogCsv.body.includes('TEST-GTIN-001'), 'Catalog CSV must include SKU and GTIN');
  const poCsv = request('export_sapo_handover', {
    role: 'ACCOUNTANT',
    query: { batch: previewPayload.batch_id, mode: 'sapo_po_csv' },
  });
  check(poCsv.status === 200 && poCsv.body.includes('SYNTHSKU001'), 'Sapo PO CSV must include the verified line');
  check(poCsv.body.includes('5000') && poCsv.body.includes('TEST-GTIN-001') === false, 'Sapo PO CSV must use approved quantity and cost columns');

  const recorded = jsonResponse(request('record_sapo_import', {
    method: 'POST',
    role: 'ACCOUNTANT',
    body: { batch_id: previewPayload.batch_id, pcn_code: 'PCN-FIXTURE-001' },
  }), 'record synthetic Sapo result');
  check(recorded.updated_count === 1 && recorded.pcn_code === 'PCN-FIXTURE-001', 'Synthetic PCN result must be recorded for one line');
  const duplicateExport = jsonResponse(request('export_sapo_handover', {
    role: 'ACCOUNTANT',
    query: { batch: previewPayload.batch_id, mode: 'handover_json' },
  }), 'duplicate Sapo export gate');
  check(duplicateExport.eligible_count === 0 && duplicateExport.blocked_count === 1, 'Recorded PCN must block an accidental duplicate export');

  const returned = jsonResponse(request('record_sapo_import', {
    method: 'POST',
    role: 'ACCOUNTANT',
    body: {
      batch_id: previewPayload.batch_id,
      line_ids: ['SYNTH-LINE-001'],
      pcn_code: 'PCN-FIXTURE-001',
      return_prn_code: 'PRN-FIXTURE-001',
    },
  }), 'record synthetic return');
  check(returned.updated_count === 1, 'Synthetic PRN result must target the requested source line');
  persisted = JSON.parse(readFileSync(join(dataDir, 'wms_sandbox.json'), 'utf8'));
  check(persisted.items.find((item) => item.id === 'SYNTH-LINE-001').sapo_import_result.return_prn_code === 'PRN-FIXTURE-001', 'PRN must be recorded in the sandbox fixture');
  const ponRecorded = jsonResponse(request('record_sapo_import', {
    method: 'POST',
    role: 'ACCOUNTANT',
    body: {
      batch_id: previewPayload.batch_id,
      line_ids: ['SYNTH-LINE-001'],
      pon_code: 'PON-FIXTURE-001',
    },
  }), 'record synthetic PON result');
  check(ponRecorded.updated_count === 1 && ponRecorded.pon_code === 'PON-FIXTURE-001', 'Synthetic PON result must be recorded');
  persisted = JSON.parse(readFileSync(join(dataDir, 'wms_sandbox.json'), 'utf8'));
  const finalItem = persisted.items.find((item) => item.id === 'SYNTH-LINE-001');
  check(finalItem.sapo_import_result.pon_code === 'PON-FIXTURE-001', 'PON must be recorded in the sandbox fixture');
  check(readFileSync(seedDataPath, 'utf8') === originalSnapshot, 'WMS API test must never alter the synthetic production seed path');
  check(!apiSourceText.includes('@copy($paths[\'prod_seed_file\']'), 'WMS API must not use unchecked copies from the production seed path');
  const rollbackBackupFile = join(dataDir, 'wms_sandbox.backup.json');
  const rollbackSnapshot = JSON.parse(readFileSync(rollbackBackupFile, 'utf8'));
  const rollbackItem = rollbackSnapshot.items.find((item) => item.id === 'SYNTH-LINE-001');
  check(rollbackItem.sapo_import_result.return_prn_code === 'PRN-FIXTURE-001', 'Latest backup must retain the state before the PON update');
  check(rollbackItem.sapo_import_result.pon_code === null, 'Latest backup must not contain the PON update being rolled back');
  copyFileSync(rollbackBackupFile, join(dataDir, 'wms_sandbox.json'));
  const restored = JSON.parse(readFileSync(join(dataDir, 'wms_sandbox.json'), 'utf8'));
  check(restored.items.find((item) => item.id === 'SYNTH-LINE-001').sapo_import_result.pon_code === null, 'Restoring the sandbox backup must roll back the last update');

  const audit = readFileSync(join(dataDir, 'wms_sandbox_audit.jsonl'), 'utf8');
  for (const eventName of ['CREATE_BATCH', 'UPDATE_ITEM', 'CONFIRM_ACCOUNTING_COST', 'VERIFY_ITEM_HANDOVER', 'RECORD_SAPO_IMPORT']) {
    check(audit.includes('"action":"' + eventName + '"'), 'Sandbox audit must append ' + eventName);
  }

  console.log('PASS WMS API sandbox CGI flow: ' + assertions + ' assertions; preview/create, duplicate documents, role/CSRF gates, shortage correction, pre-write backup/restore, accounting/image/SKU gates, Sapo exports, PON/PCN/PRN recording.');
} finally {
  rmSync(fixtureRoot, { recursive: true, force: true });
}
