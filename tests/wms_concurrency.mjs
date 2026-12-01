import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const phpCli = process.env.PHP_CLI || 'C:/xampp/php/php.exe';
const phpCgi = process.env.PHP_CGI || join(dirname(phpCli), 'php-cgi.exe');
const serviceSource = join(repoRoot, 'public', 'kho', 'wms_batch_service.php');
const apiSource = join(repoRoot, 'public', 'kho', 'api.php');
const fixtureRoot = mkdtempSync(join(tmpdir(), 'ttvina-wms-concurrency-'));
const dataDir = join(fixtureRoot, 'data');
const sessionDir = join(fixtureRoot, 'sessions');
const uploadDir = join(fixtureRoot, 'uploads');
const entryFile = join(fixtureRoot, 'entry.php');
const lockWorkerFile = join(fixtureRoot, 'lock-worker.php');
const seedWorkerFile = join(fixtureRoot, 'seed-worker.php');
const recoveryFixtureFile = join(fixtureRoot, 'wms023-recovery-fixture.php');
const activeChildren = new Set();
const releaseFiles = new Set();
let assertions = 0;

function check(condition, message) {
  assert.ok(condition, message);
  assertions += 1;
}

function parseCgiOutput(stdout, label) {
  const boundary = stdout.includes('\r\n\r\n') ? '\r\n\r\n' : '\n\n';
  const offset = stdout.indexOf(boundary);
  assert.notEqual(offset, -1, label + ' must include CGI headers and body');
  assertions += 1;
  const headers = stdout.slice(0, offset);
  const body = stdout.slice(offset + boundary.length);
  const status = headers.match(/^Status:\s*(\d+)/im);
  return { status: status ? Number(status[1]) : 200, body };
}

function launch(executable, args, options, input = '') {
  const child = spawn(executable, args, {
    ...options,
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  activeChildren.add(child);
  let stdout = '';
  let stderr = '';
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stdout.on('data', (chunk) => { stdout += chunk; });
  child.stderr.on('data', (chunk) => { stderr += chunk; });

  const done = new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill();
      reject(new Error('Timed out: ' + executable + ' ' + args.join(' ')));
    }, 20000);
    child.once('error', (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    });
    child.once('close', (code, signal) => {
      activeChildren.delete(child);
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error('Child exited ' + code + ' (' + signal + '); stderr=' + stderr + '; stdout=' + stdout));
        return;
      }
      if (stderr !== '') {
        reject(new Error('Child wrote stderr: ' + stderr));
        return;
      }
      resolve({ stdout, stderr, code, signal });
    });
  });
  // A sibling may fail while the parent is still waiting for barrier markers.
  done.catch(() => {});
  child.stdin.end(input);
  return { child, done };
}

async function waitForFiles(paths, label, timeoutMs = 12000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (paths.every((path) => existsSync(path))) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error('Timed out waiting for ' + label + ': ' + paths.filter((path) => !existsSync(path)).join(', '));
}

async function waitForFilesOrExit(paths, label, job, timeoutMs = 12000) {
  await Promise.race([
    waitForFiles(paths, label, timeoutMs),
    job.done.then((result) => {
      throw new Error('Child exited before ' + label + '; stdout=' + result.stdout + '; stderr=' + result.stderr);
    }),
  ]);
}

async function runApiBarrierGroup(requests, label) {
  const barrierDir = join(fixtureRoot, 'barriers', label);
  mkdirSync(barrierDir, { recursive: true });
  const release = join(barrierDir, 'release');
  releaseFiles.add(release);
  const jobs = requests.map((request, index) => {
    const worker = label + '-' + index;
    const ready = join(barrierDir, worker + '.ready');
    return launch(phpCgi, [], {
      cwd: fixtureRoot,
      env: {
        ...process.env,
        ...request.environment,
        WMS_CONCURRENCY_WORKER: worker,
        WMS_CONCURRENCY_READY: ready,
        WMS_CONCURRENCY_RELEASE: release,
      },
    }, request.body || '');
  });
  const readyFiles = requests.map((_, index) => join(barrierDir, label + '-' + index + '.ready'));
  try {
    await waitForFiles(readyFiles, label + ' workers to reach the barrier');
  } catch (error) {
    writeFileSync(release, 'release');
    throw error;
  }
  writeFileSync(release, 'release');
  return Promise.all(jobs.map((job) => job.done));
}

function apiEnvironment(action, method, role, worker, body, idempotencyKey) {
  const query = new URLSearchParams({ action, sandbox: '1' }).toString();
  return {
    REDIRECT_STATUS: '200',
    GATEWAY_INTERFACE: 'CGI/1.1',
    REQUEST_METHOD: method,
    QUERY_STRING: query,
    CONTENT_TYPE: 'application/json',
    CONTENT_LENGTH: String(Buffer.byteLength(body)),
    SCRIPT_FILENAME: entryFile,
    SCRIPT_NAME: '/api.php',
    DOCUMENT_ROOT: fixtureRoot,
    SERVER_PROTOCOL: 'HTTP/1.1',
    SERVER_NAME: 'localhost',
    SERVER_PORT: '80',
    HTTP_HOST: 'localhost',
    REQUEST_URI: '/api.php?' + query,
    REMOTE_ADDR: '127.0.0.1',
    HTTP_ORIGIN: method === 'POST' ? 'http://localhost' : undefined,
    HTTP_IDEMPOTENCY_KEY: idempotencyKey,
    WMS_TEST_ROLE: role,
  };
}

function launchApiCreate(worker, payload, idempotencyKey, extraEnvironment = {}) {
  const body = JSON.stringify(payload);
  return launch(phpCgi, [], {
    cwd: fixtureRoot,
    env: {
      ...process.env,
      ...apiEnvironment('create_batch', 'POST', 'ADMIN', worker, body, idempotencyKey),
      WMS_CONCURRENCY_WORKER: worker,
      ...extraEnvironment,
    },
  }, body);
}

function writeApiEntry() {
  writeFileSync(entryFile, [
    '<?php',
    'ini_set("display_errors", "0");',
    'ini_set("session.save_path", __DIR__ . "/sessions");',
    'session_id("ttvina-wms-" . getenv("WMS_CONCURRENCY_WORKER"));',
    'session_start();',
    '$_SESSION = array(',
    '  "ttvina_wms_logged_in" => true,',
    '  "ttvina_wms_last_activity" => time(),',
    '  "ttvina_wms_user" => array(',
    '    "id" => "WMS020-" . getenv("WMS_TEST_ROLE"),',
    '    "name" => "WMS-020 fixture",',
    '    "role" => getenv("WMS_TEST_ROLE")',
    '  )',
    ');',
    'session_write_close();',
    '$wmsEntryMarker = getenv("WMS_API_ENTRY_MARKER");',
    'if (is_string($wmsEntryMarker) && $wmsEntryMarker !== "") file_put_contents($wmsEntryMarker, "entry");',
    'require __DIR__ . "/api.php";',
    '',
  ].join('\n'));
}

function writeSeedWorker() {
  writeFileSync(seedWorkerFile, [
    '<?php',
    'define("TTVINA_WMS_TESTING", true);',
    '$_GET = array("sandbox" => "1");',
    'require getenv("WMS_SERVICE_FILE");',
    '$paths = wms_resolve_data_paths(__DIR__);',
    '$ready = getenv("WMS_SEED_READY");',
    '$start = getenv("WMS_SEED_START");',
    '$done = getenv("WMS_SEED_DONE");',
    'if (file_put_contents($ready, "ready") === false) exit(60);',
    '$deadline = microtime(true) + 12;',
    'while (!is_file($start)) { if (microtime(true) >= $deadline) exit(61); usleep(10000); }',
    'if (file_put_contents(getenv("WMS_SEED_CALLING"), "calling") === false) exit(63);',
    '$calls = 0;',
    '$operations = array("write" => function($fp, $contents) use (&$calls) {',
    '  $calls++;',
    '  if (getenv("WMS_SEED_HOLD") === "1" && $calls === 1) {',
    '    if (file_put_contents(getenv("WMS_SEED_HELD"), "held") === false) return false;',
    '    $holdDeadline = microtime(true) + 12;',
    '    while (!is_file(getenv("WMS_SEED_RELEASE"))) { if (microtime(true) >= $holdDeadline) return false; usleep(10000); }',
    '  }',
    '  return wms_write_json_stream_contents($fp, $contents);',
    '});',
    '$error = "";',
    '$ok = wms_seed_sandbox_if_missing($paths, $error, $operations);',
    'file_put_contents($done, json_encode(array("ok" => $ok, "error" => $error, "writes" => $calls)));',
    'echo json_encode(array("ok" => $ok, "error" => $error, "writes" => $calls));',
    'if (!$ok) exit(62);',
    '',
  ].join('\n'));
}

function writeLockWorker() {
  writeFileSync(lockWorkerFile, [
    '<?php',
    'require getenv("WMS_SERVICE_FILE");',
    '$mode = getenv("WMS_LOCK_MODE");',
    '$path = getenv("WMS_LOCK_PATH");',
    'if ($mode === "writer") {',
    '  $fp = fopen($path, "c+");',
    '  if ($fp === false || !flock($fp, LOCK_EX)) exit(70);',
    '  if (!ftruncate($fp, 0) || !rewind($fp)) exit(71);',
    '  $partial = "{\\"state\\":";',
    '  if (fwrite($fp, $partial) !== strlen($partial) || !fflush($fp) || !rewind($fp)) exit(72);',
    '  $observedPartial = stream_get_contents($fp);',
    '  if ($observedPartial !== $partial || file_put_contents(getenv("WMS_LOCK_HELD"), $observedPartial) === false) exit(73);',
    '  $deadline = microtime(true) + 12;',
    '  while (!is_file(getenv("WMS_LOCK_RELEASE"))) { if (microtime(true) >= $deadline) exit(74); usleep(10000); }',
    '  $contents = getenv("WMS_LOCK_FINAL");',
    '  if (!ftruncate($fp, 0) || !rewind($fp) || !wms_write_json_stream_fully($fp, $contents)) exit(75);',
    '  flock($fp, LOCK_UN); fclose($fp); echo "writer-ok"; exit(0);',
    '}',
    'if ($mode === "reader") {',
    '  if (file_put_contents(getenv("WMS_LOCK_READY"), "ready") === false) exit(76);',
    '  $deadline = microtime(true) + 12;',
    '  while (!is_file(getenv("WMS_LOCK_START"))) { if (microtime(true) >= $deadline) exit(77); usleep(10000); }',
    '  if (file_put_contents(getenv("WMS_LOCK_READING"), "reading") === false) exit(78);',
    '  $contents = wms_read_locked_contents($path);',
    '  if (!is_string($contents) || file_put_contents(getenv("WMS_LOCK_DONE"), $contents) === false) exit(79);',
    '  echo $contents; exit(0);',
    '}',
    'exit(77);',
    '',
  ].join('\n'));
}

try {
  check(existsSync(phpCli), 'PHP CLI must exist at ' + phpCli);
  check(existsSync(phpCgi), 'PHP-CGI must exist at ' + phpCgi);
  check(existsSync(serviceSource) && existsSync(apiSource), 'WMS service and API source files must exist');
  const productionService = readFileSync(serviceSource, 'utf8');
  const idempotencyReadStart = productionService.indexOf('function wms_check_idempotency(');
  const idempotencyReadEnd = productionService.indexOf('function wms_save_idempotency(', idempotencyReadStart);
  const idempotencyReadImplementation = productionService.slice(idempotencyReadStart, idempotencyReadEnd);
  check(idempotencyReadStart >= 0 && idempotencyReadEnd > idempotencyReadStart &&
    idempotencyReadImplementation.includes('wms_read_locked_contents($file)') &&
    !idempotencyReadImplementation.includes('file_get_contents($file)'),
  'Production idempotency reads use the shared-lock helper before parsing sidecar JSON');
  mkdirSync(dataDir, { recursive: true });
  mkdirSync(sessionDir, { recursive: true });
  mkdirSync(uploadDir, { recursive: true });
  copyFileSync(apiSource, join(fixtureRoot, 'api.php'));
  copyFileSync(serviceSource, join(fixtureRoot, 'wms_batch_service.php'));
  writeApiEntry();
  writeSeedWorker();
  writeLockWorker();

  const syntheticSeed = JSON.stringify({
    updated_at: 'WMS-020 synthetic seed',
    batches: [{ id: 'WMS020-SEED', name: 'Concurrent seed fixture' }],
    items: [{ id: 'WMS020-SEED-LINE', batch_id: 'WMS020-SEED', sku: 'WMS020-SKU', qty_invoice: 1 }],
  }, null, 2);
  const seedPath = join(dataDir, 'wms_500kg.json');
  const primaryPath = join(dataDir, 'wms_sandbox.json');
  const backupPath = join(dataDir, 'wms_sandbox.backup.json');
  writeFileSync(seedPath, syntheticSeed);

  const seedRelease = join(fixtureRoot, 'seed-a-release');
  const seedAReady = join(fixtureRoot, 'seed-a-ready');
  const seedAStart = join(fixtureRoot, 'seed-a-start');
  const seedADone = join(fixtureRoot, 'seed-a-done');
  const seedAWriteHeld = join(fixtureRoot, 'seed-a-write-held');
  const seedBReady = join(fixtureRoot, 'seed-b-ready');
  const seedBStart = join(fixtureRoot, 'seed-b-start');
  const seedBDone = join(fixtureRoot, 'seed-b-done');
  const seedBCalling = join(fixtureRoot, 'seed-b-calling');
  const seedWorkerEnvironment = (ready, start, done, extra = {}) => ({
    ...process.env,
    WMS_SERVICE_FILE: join(fixtureRoot, 'wms_batch_service.php'),
    WMS_SEED_READY: ready,
    WMS_SEED_START: start,
    WMS_SEED_DONE: done,
    WMS_SEED_CALLING: done === seedBDone ? seedBCalling : join(fixtureRoot, 'seed-a-calling'),
    ...extra,
  });
  releaseFiles.add(seedRelease);
  const seedA = launch(phpCli, [seedWorkerFile], {
    cwd: fixtureRoot,
    env: seedWorkerEnvironment(seedAReady, seedAStart, seedADone, {
      WMS_SEED_HOLD: '1', WMS_SEED_HELD: seedAWriteHeld, WMS_SEED_RELEASE: seedRelease,
    }),
  });
  await waitForFiles([seedAReady], 'first seed worker readiness');
  writeFileSync(seedAStart, 'start');
  await waitForFiles([seedAWriteHeld], 'first seed worker to pause inside its write callback');
  const seedB = launch(phpCli, [seedWorkerFile], {
    cwd: fixtureRoot,
    env: seedWorkerEnvironment(seedBReady, seedBStart, seedBDone),
  });
  await waitForFiles([seedBReady], 'second seed worker readiness');
  writeFileSync(seedBStart, 'start');
  await waitForFiles([seedBCalling], 'second seed worker to enter the seed operation');
  const seedBBeforeRelease = await Promise.race([
    seedB.done.then((result) => ({ kind: 'completed', result })),
    new Promise((resolve) => setTimeout(() => resolve({ kind: 'pending' }), 1000)),
  ]);
  check(seedBBeforeRelease.kind === 'pending', 'Second first-run seed remains pending during a one-second observation while the first worker holds the seed lock');
  check(!existsSync(seedBDone), 'Second seed worker cannot publish a result while the first seed transaction is paused');
  writeFileSync(seedRelease, 'release');
  const seedResults = await Promise.all([seedA.done, seedB.done]);
  check(seedResults.every((result) => JSON.parse(result.stdout).ok === true), 'Both concurrent first-run seed workers succeed');
  check(JSON.parse(readFileSync(seedADone, 'utf8')).ok && JSON.parse(readFileSync(seedBDone, 'utf8')).ok, 'Both first-run seed workers write successful completion markers');
  check(readFileSync(primaryPath, 'utf8') === syntheticSeed, 'Concurrent first-run seed publishes the complete synthetic primary snapshot');
  check(readFileSync(backupPath, 'utf8') === syntheticSeed, 'Concurrent first-run seed publishes the matching backup snapshot');
  check(readFileSync(seedPath, 'utf8') === syntheticSeed, 'Concurrent seed leaves its read-only source fixture unchanged');
  check(!readdirSync(dataDir).some((name) => name.includes('.tmp-')), 'Concurrent first-run seed leaves no temporary snapshot files');

  const createPayload = {
    batch_id: 'WMS020-CONCURRENT-CREATE',
    name: 'Concurrent idempotency fixture',
    invoice_no: 'INV-WMS020-CONCURRENCY',
    items: [{ id: 'WMS020-CONCURRENT-LINE', sku: 'WMS020-CREATE-SKU', qty_invoice: 2 }],
  };
  const body = JSON.stringify(createPayload);
  const copiedApiPath = join(fixtureRoot, 'api.php');
  let copiedApi = readFileSync(copiedApiPath, 'utf8');
  const idempotencyCheck = "    $idempMeta = wms_check_idempotency($paths, 'create_batch', $idempKey, $payload);\n";
  check(copiedApi.split(idempotencyCheck).length === 2, 'Fixture API has exactly one initial create idempotency check anchor');
  const createBarrier = [
    '    $wms020Ready = getenv("WMS_CONCURRENCY_READY");',
    '    $wms020Release = getenv("WMS_CONCURRENCY_RELEASE");',
    '    if (!is_string($wms020Ready) || !is_string($wms020Release) || file_put_contents($wms020Ready, "ready") === false) exit(92);',
    '    $wms020Deadline = microtime(true) + 12;',
    '    while (!is_file($wms020Release)) { if (microtime(true) >= $wms020Deadline) exit(93); usleep(10000); }',
    '',
  ].join('\n');
  const idempotencyReadBarrier = [
    '    $wms021ReadReady = getenv("WMS_IDEMPOTENCY_READ_READY");',
    '    $wms021ReadRelease = getenv("WMS_IDEMPOTENCY_READ_RELEASE");',
    '    if (is_string($wms021ReadReady) && $wms021ReadReady !== "") {',
    '        if (!is_string($wms021ReadRelease) || file_put_contents($wms021ReadReady, "ready") === false) exit(94);',
    '        $wms021ReadDeadline = microtime(true) + 12;',
    '        while (!is_file($wms021ReadRelease)) { if (microtime(true) >= $wms021ReadDeadline) exit(95); usleep(10000); }',
    '    }',
    '',
  ].join('\n');
  copiedApi = copiedApi.replace(idempotencyCheck, idempotencyReadBarrier + idempotencyCheck + createBarrier);
  writeFileSync(copiedApiPath, copiedApi);
  const createResults = await runApiBarrierGroup([
    { body, environment: apiEnvironment('create_batch', 'POST', 'ADMIN', 'create-a', body, 'WMS020-IDEMPOTENCY-001') },
    { body, environment: apiEnvironment('create_batch', 'POST', 'ADMIN', 'create-b', body, 'WMS020-IDEMPOTENCY-001') },
  ], 'create');
  const createResponses = createResults.map((result, index) => parseCgiOutput(result.stdout, 'create response ' + index));
  check(createResponses.every((response) => response.status === 200), 'Both concurrent same-key create requests return HTTP 200');
  const createBodies = createResponses.map((response) => JSON.parse(response.body));
  check(createBodies.every((result) => result.ok === true && result.batch.id === createPayload.batch_id), 'Both same-key requests return the same created batch');
  check(createBodies.filter((result) => result.replayed === true).length === 1, 'Exactly one same-key request is served as the idempotent replay');

  const finalSnapshot = JSON.parse(readFileSync(primaryPath, 'utf8'));
  check(finalSnapshot.batches.filter((batch) => batch.id === createPayload.batch_id).length === 1, 'Concurrent same-key create stores one batch');
  check(finalSnapshot.items.filter((item) => item.id === 'WMS020-CONCURRENT-LINE').length === 1, 'Concurrent same-key create stores one source line');
  const auditRows = readFileSync(join(dataDir, 'wms_sandbox_audit.jsonl'), 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
  check(auditRows.filter((row) => row.action === 'CREATE_BATCH' && row.batch_id === createPayload.batch_id).length === 1, 'Concurrent same-key create appends one matching audit event');
  const idempotency = JSON.parse(readFileSync(join(dataDir, 'wms_sandbox_idempotency.json'), 'utf8'));
  check(Object.keys(idempotency).filter((key) => key === 'create_batch:WMS020-IDEMPOTENCY-001').length === 1, 'Concurrent create stores one matching idempotency record');

  const serviceFixturePath = join(fixtureRoot, 'wms_batch_service.php');
  let copiedService = readFileSync(serviceFixturePath, 'utf8');
  const streamWriteAnchor = '    $length = strlen($contents);\n    $offset = 0;\n';
  check(copiedService.split(streamWriteAnchor).length === 2, 'Fixture service has exactly one complete-stream writer anchor');
  const sidecarWriteBarrier = [
    '    $wms021StreamMeta = stream_get_meta_data($fp);',
    '    if (getenv("WMS_CONCURRENCY_PAUSE_IDEMPOTENCY") === "1" &&',
    '        isset($wms021StreamMeta["uri"]) && basename($wms021StreamMeta["uri"]) === "wms_sandbox_idempotency.json") {',
    '        $wms021Prefix = "{";',
    '        if (fwrite($fp, $wms021Prefix) !== strlen($wms021Prefix) || !fflush($fp)) return false;',
    '        if (file_put_contents(getenv("WMS_IDEMPOTENCY_PARTIAL_MARKER"), $wms021Prefix) === false) return false;',
    '        $wms021Deadline = microtime(true) + 12;',
    '        while (!is_file(getenv("WMS_IDEMPOTENCY_WRITE_RELEASE"))) { if (microtime(true) >= $wms021Deadline) return false; usleep(10000); }',
    '        if (!ftruncate($fp, 0) || !rewind($fp)) return false;',
    '    }',
  ].join('\n');
  copiedService = copiedService.replace(streamWriteAnchor, sidecarWriteBarrier + '\n' + streamWriteAnchor);
  const lockedReaderOpenAnchor = "    if (!is_string($path) || $path === '') {\n        return false;\n    }\n";
  check(copiedService.split(lockedReaderOpenAnchor).length === 2, 'Fixture service has exactly one locked-reader open anchor');
  const sidecarReadBarrier = [
    '    if (getenv("WMS_CONCURRENCY_PAUSE_IDEMPOTENCY_READ") === "1" && basename($path) === "wms_sandbox_idempotency.json") {',
    '        if (file_put_contents(getenv("WMS_IDEMPOTENCY_READ_PAUSE_MARKER"), "before-open") === false) return false;',
    '        $wms021ReadPauseDeadline = microtime(true) + 12;',
    '        while (!is_file(getenv("WMS_IDEMPOTENCY_READ_RELEASE"))) { if (microtime(true) >= $wms021ReadPauseDeadline) return false; usleep(10000); }',
    '    }',
    '',
  ].join('\n');
  copiedService = copiedService.replace(lockedReaderOpenAnchor, lockedReaderOpenAnchor + sidecarReadBarrier);
  const sharedLockAnchor = '    if (!@flock($fp, LOCK_SH)) {\n';
  check(copiedService.split(sharedLockAnchor).length === 2, 'Fixture service has exactly one shared-lock attempt anchor');
  const sharedLockAttemptMarker = [
    '    $wms021LockAttemptMarker = getenv("WMS_IDEMPOTENCY_READ_ATTEMPT");',
    '    if (is_string($wms021LockAttemptMarker) && $wms021LockAttemptMarker !== "" && basename($path) === "wms_sandbox_idempotency.json") {',
    '        if (file_put_contents($wms021LockAttemptMarker, "attempt") === false) { fclose($fp); return false; }',
    '    }',
    '',
  ].join('\n');
  copiedService = copiedService.replace(sharedLockAnchor, sharedLockAttemptMarker + sharedLockAnchor);

  const recoverySeenAnchor = "function wms_recover_pending_mutation($paths) {\n    if (!file_exists($paths['transaction_file'])) {\n        return true;\n    }\n";
  check(copiedService.split(recoverySeenAnchor).length === 2, 'Fixture service has exactly one pending-recovery early journal check');
  const recoverySeenBarrier = [
    '    $wms023Ready = getenv("WMS023_READY");',
    '    $wms023Start = getenv("WMS023_START");',
    '    if (is_string($wms023Ready) && $wms023Ready !== "") {',
    '        $wms023SeenHash = @hash_file("sha256", $paths["transaction_file"]);',
    '        if (!is_string($wms023Start) || !is_string($wms023SeenHash) || file_put_contents($wms023Ready, $wms023SeenHash) === false) return false;',
    '        $wms023ReadyDeadline = microtime(true) + 12;',
    '        while (!is_file($wms023Start)) { if (microtime(true) >= $wms023ReadyDeadline) return false; usleep(10000); }',
    '    }',
    '',
  ].join('\n');
  copiedService = copiedService.replace(recoverySeenAnchor, recoverySeenAnchor + recoverySeenBarrier);

  const recoveryFunctionStart = copiedService.indexOf('function wms_recover_pending_mutation($paths) {');
  const recoveryFunctionEnd = copiedService.indexOf('\nfunction wms_write_json_stream_contents', recoveryFunctionStart);
  check(recoveryFunctionStart >= 0 && recoveryFunctionEnd > recoveryFunctionStart, 'Fixture service has a bounded pending-recovery function');
  let recoveryFunction = copiedService.slice(recoveryFunctionStart, recoveryFunctionEnd);
  const recoveryLockAnchor = [
    '    if ($fp === false || !@flock($fp, LOCK_EX)) {',
    '        if ($fp !== false) fclose($fp);',
    '        return false;',
    '    }',
    '',
  ].join('\n');
  check(recoveryFunction.split(recoveryLockAnchor).length === 2, 'Fixture recovery function has exactly one exclusive-lock branch');
  const recoveryLockProbe = [
    '    if ($fp === false) return false;',
    '    $wms023OwnerMarker = getenv("WMS023_OWNER_MARKER");',
    '    if (is_string($wms023OwnerMarker) && $wms023OwnerMarker !== "") {',
    '        $wms023WouldBlock = 0;',
    '        if (@flock($fp, LOCK_EX | LOCK_NB, $wms023WouldBlock)) {',
    '            $wms023OwnerRelease = getenv("WMS023_OWNER_RELEASE");',
    '            if (!is_string($wms023OwnerRelease) || file_put_contents($wms023OwnerMarker, "owner") === false) { flock($fp, LOCK_UN); fclose($fp); return false; }',
    '            $wms023OwnerDeadline = microtime(true) + 12;',
    '            while (!is_file($wms023OwnerRelease)) { if (microtime(true) >= $wms023OwnerDeadline) { flock($fp, LOCK_UN); fclose($fp); return false; } usleep(10000); }',
    '        } elseif ($wms023WouldBlock) {',
    '            $wms023WaiterMarker = getenv("WMS023_WAITER_MARKER");',
    '            if (!is_string($wms023WaiterMarker) || file_put_contents($wms023WaiterMarker, "blocked") === false || !@flock($fp, LOCK_EX)) { fclose($fp); return false; }',
    '        } else {',
    '            fclose($fp);',
    '            return false;',
    '        }',
    '    } elseif (!@flock($fp, LOCK_EX)) {',
    '        fclose($fp);',
    '        return false;',
    '    }',
    '',
  ].join('\n');
  recoveryFunction = recoveryFunction.replace(recoveryLockAnchor, recoveryLockProbe);
  copiedService = copiedService.slice(0, recoveryFunctionStart) + recoveryFunction + copiedService.slice(recoveryFunctionEnd);

  const recoveryNoopAnchor = "function wms_restore_mutation_journal_locked($paths, $dataFp) {\n    if (!file_exists($paths['transaction_file'])) {\n        return true;\n    }\n";
  check(copiedService.split(recoveryNoopAnchor).length === 2, 'Fixture service has exactly one recovery no-journal no-op branch');
  const recoveryNoopMarker = [
    '        $wms023NoopMarker = getenv("WMS023_NOOP_MARKER");',
    '        if (is_string($wms023NoopMarker) && $wms023NoopMarker !== "" && file_put_contents($wms023NoopMarker, "no-journal") === false) return false;',
  ].join('\n');
  copiedService = copiedService.replace(recoveryNoopAnchor, recoveryNoopAnchor.replace('        return true;\n', recoveryNoopMarker + '\n        return true;\n'));
  writeFileSync(serviceFixturePath, copiedService);

  const idempotencyRacePayload = {
    batch_id: 'WMS021-IDEMPOTENCY-RACE',
    name: 'Concurrent sidecar read fixture',
    invoice_no: 'INV-WMS021-RACE',
    items: [{ id: 'WMS021-RACE-LINE', sku: 'WMS021-RACE-SKU', qty_invoice: 1 }],
  };
  const idempotencyRaceBody = JSON.stringify(idempotencyRacePayload);
  const idempotencyRaceKey = 'WMS021-IDEMPOTENCY-KEY';
  const idempotencyRaceDir = join(fixtureRoot, 'idempotency-race');
  mkdirSync(idempotencyRaceDir, { recursive: true });
  const noPostCheckWait = join(idempotencyRaceDir, 'release-post-check');
  const writerAfterCheck = join(idempotencyRaceDir, 'writer-after-check');
  const sidecarPartial = join(idempotencyRaceDir, 'sidecar-partial');
  const sidecarRelease = join(idempotencyRaceDir, 'release-sidecar-writer');
  const readerAtCheck = join(idempotencyRaceDir, 'reader-at-check');
  const readerAtSidecarLock = join(idempotencyRaceDir, 'reader-at-sidecar-lock');
  const readerRelease = join(idempotencyRaceDir, 'release-reader-check');
  const readerAfterCheck = join(idempotencyRaceDir, 'reader-after-check');
  releaseFiles.add(sidecarRelease);
  releaseFiles.add(readerRelease);
  writeFileSync(noPostCheckWait, 'release');

  // Park the reader after startup recovery, before its first idempotency read.
  const raceReader = launch(phpCgi, [], {
    cwd: fixtureRoot,
    env: {
      ...process.env,
      ...apiEnvironment('create_batch', 'POST', 'ADMIN', 'idemp-reader', idempotencyRaceBody, idempotencyRaceKey),
      WMS_CONCURRENCY_WORKER: 'idemp-reader',
      WMS_CONCURRENCY_READY: readerAfterCheck,
      WMS_CONCURRENCY_RELEASE: noPostCheckWait,
      WMS_IDEMPOTENCY_READ_READY: readerAtCheck,
      WMS_IDEMPOTENCY_READ_RELEASE: readerRelease,
      WMS_IDEMPOTENCY_READ_ATTEMPT: readerAtSidecarLock,
    },
  }, idempotencyRaceBody);
  await waitForFilesOrExit([readerAtCheck], 'same-key API reader to pass startup and reach its early idempotency check', raceReader);

  const raceWriter = launch(phpCgi, [], {
    cwd: fixtureRoot,
    env: {
      ...process.env,
      ...apiEnvironment('create_batch', 'POST', 'ADMIN', 'idemp-writer', idempotencyRaceBody, idempotencyRaceKey),
      WMS_CONCURRENCY_WORKER: 'idemp-writer',
      WMS_CONCURRENCY_READY: writerAfterCheck,
      WMS_CONCURRENCY_RELEASE: noPostCheckWait,
      WMS_CONCURRENCY_PAUSE_IDEMPOTENCY: '1',
      WMS_IDEMPOTENCY_PARTIAL_MARKER: sidecarPartial,
      WMS_IDEMPOTENCY_WRITE_RELEASE: sidecarRelease,
    },
  }, idempotencyRaceBody);
  await waitForFiles([sidecarPartial], 'idempotency writer to pause after truncation and a partial JSON byte');
  check(readFileSync(sidecarPartial, 'utf8') === '{', 'Writer fixture confirms it published an invalid idempotency JSON prefix under LOCK_EX');
  writeFileSync(readerRelease, 'release');
  await waitForFiles([readerAtSidecarLock], 'same-key reader to reach the shared sidecar lock attempt');
  const idempotencyReaderBeforeRelease = await Promise.race([
    raceReader.done.then((result) => ({ kind: 'completed', result })),
    new Promise((resolve) => setTimeout(() => resolve({ kind: 'pending' }), 1000)),
  ]);
  check(idempotencyReaderBeforeRelease.kind === 'pending', 'Same-key API reader remains pending while the sidecar writer holds LOCK_EX');
  writeFileSync(sidecarRelease, 'release');
  const [raceWriterResult, raceReaderResult] = await Promise.all([raceWriter.done, raceReader.done]);
  const raceWriterResponse = parseCgiOutput(raceWriterResult.stdout, 'idempotency race writer response');
  const raceReaderResponse = parseCgiOutput(raceReaderResult.stdout, 'idempotency race reader response');
  check(raceWriterResponse.status === 200 && raceReaderResponse.status === 200,
    'Sidecar writer and competing same-key request both return HTTP 200; writer=' + raceWriterResponse.status + ':' + raceWriterResponse.body + '; reader=' + raceReaderResponse.status + ':' + raceReaderResponse.body);
  const raceWriterBody = JSON.parse(raceWriterResponse.body);
  const raceReaderBody = JSON.parse(raceReaderResponse.body);
  check(raceWriterBody.ok === true && raceWriterBody.batch.id === idempotencyRacePayload.batch_id, 'Sidecar writer returns the committed batch');
  check(raceReaderBody.ok === true && raceReaderBody.replayed === true && raceReaderBody.batch.id === idempotencyRacePayload.batch_id, 'Competing request reads the complete sidecar and returns the saved replay');
  const raceSnapshot = JSON.parse(readFileSync(primaryPath, 'utf8'));
  check(raceSnapshot.batches.filter((batch) => batch.id === idempotencyRacePayload.batch_id).length === 1, 'Sidecar read race stores one batch');
  check(raceSnapshot.items.filter((item) => item.id === 'WMS021-RACE-LINE').length === 1, 'Sidecar read race stores one item');
  const raceAuditRows = readFileSync(join(dataDir, 'wms_sandbox_audit.jsonl'), 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
  check(raceAuditRows.filter((row) => row.action === 'CREATE_BATCH' && row.batch_id === idempotencyRacePayload.batch_id).length === 1, 'Sidecar read race appends one audit event');
  const raceIdempotency = JSON.parse(readFileSync(join(dataDir, 'wms_sandbox_idempotency.json'), 'utf8'));
  check(raceIdempotency['create_batch:' + idempotencyRaceKey].response.batch.id === idempotencyRacePayload.batch_id, 'Sidecar read race persists one complete replay response');
  check(!existsSync(join(dataDir, 'wms_sandbox_transaction.json')), 'Sidecar read race completes and removes the mutation journal');

  const idempotencyFilePath = join(dataDir, 'wms_sandbox_idempotency.json');
  const removedSidecarPayload = {
    batch_id: 'WMS021-SIDECAR-REMOVED',
    name: 'Concurrent sidecar removal fixture',
    items: [{ id: 'WMS021-REMOVED-LINE', sku: 'WMS021-REMOVED-SKU', qty_invoice: 1 }],
  };
  const removedSidecarBody = JSON.stringify(removedSidecarPayload);
  const removedSidecarReady = join(idempotencyRaceDir, 'sidecar-read-before-open');
  const removedSidecarRelease = join(idempotencyRaceDir, 'release-sidecar-read');
  const removedSidecarPostCheck = join(idempotencyRaceDir, 'removed-sidecar-post-check');
  const removedSidecarPostCheckRelease = join(idempotencyRaceDir, 'release-removed-post-check');
  releaseFiles.add(removedSidecarRelease);
  writeFileSync(removedSidecarPostCheckRelease, 'release');
  const removedSidecarRequest = launch(phpCgi, [], {
    cwd: fixtureRoot,
    env: {
      ...process.env,
      ...apiEnvironment('create_batch', 'POST', 'ADMIN', 'idemp-removed-sidecar', removedSidecarBody, 'WMS021-REMOVED-SIDECAR-KEY'),
      WMS_CONCURRENCY_WORKER: 'idemp-removed-sidecar',
      WMS_CONCURRENCY_READY: removedSidecarPostCheck,
      WMS_CONCURRENCY_RELEASE: noPostCheckWait,
      WMS_CONCURRENCY_PAUSE_IDEMPOTENCY_READ: '1',
      WMS_IDEMPOTENCY_READ_PAUSE_MARKER: removedSidecarReady,
      WMS_IDEMPOTENCY_READ_RELEASE: removedSidecarRelease,
    },
  }, removedSidecarBody);
  await waitForFiles([removedSidecarReady], 'request to observe the idempotency sidecar before its open');
  check(existsSync(idempotencyFilePath), 'Sidecar exists at the early existence check before the fixture removes it');
  rmSync(idempotencyFilePath);
  writeFileSync(removedSidecarRelease, 'release');
  const removedSidecarResult = await removedSidecarRequest.done;
  const removedSidecarResponse = parseCgiOutput(removedSidecarResult.stdout, 'removed sidecar race response');
  check(removedSidecarResponse.status === 200 && JSON.parse(removedSidecarResponse.body).batch.id === removedSidecarPayload.batch_id, 'Early read treats a concurrently removed sidecar as empty, then creates under the primary lock');
  check(JSON.parse(readFileSync(primaryPath, 'utf8')).items.some((item) => item.id === 'WMS021-REMOVED-LINE'), 'Removed-sidecar race commits exactly one requested item');

  const wms022Api = readFileSync(copiedApiPath, 'utf8');
  const wms022RouteStart = wms022Api.indexOf('// CREATE NEW BATCH (WITH IDEMPOTENCY, DUPLICATE BLOCK & PROVENANCE)');
  const wms022RouteEnd = wms022Api.indexOf('// ALLOCATE CONSOLIDATED BAG / MULTI-LINE SAME-SKU GROUP (4 SCENARIOS)', wms022RouteStart);
  check(wms022RouteStart >= 0 && wms022RouteEnd > wms022RouteStart, 'Fixture API has a bounded create_batch route for concurrency instrumentation');
  let wms022CreateRoute = wms022Api.slice(wms022RouteStart, wms022RouteEnd);
  const wms022LockAnchor = "    if ($fp === false || !flock($fp, LOCK_EX)) {\n";
  check(wms022CreateRoute.split(wms022LockAnchor).length === 2, 'Fixture create route has exactly one primary exclusive-lock condition');
  const wms022LockMarker = [
    '    if (is_resource($fp)) {',
    '        $wms022LockMarker = getenv("WMS022_LOCK_ATTEMPT_MARKER");',
    '        if (is_string($wms022LockMarker) && $wms022LockMarker !== "") {',
    '            $wms022WouldBlock = 0;',
    '            if (@flock($fp, LOCK_EX | LOCK_NB, $wms022WouldBlock)) {',
    '                flock($fp, LOCK_UN);',
    '                $wms022LockProbe = "acquired";',
    '            } elseif ($wms022WouldBlock) {',
    '                $wms022LockProbe = "blocked";',
    '            } else {',
    '                $wms022LockProbe = "error";',
    '            }',
    '            if (file_put_contents($wms022LockMarker, $wms022LockProbe) === false) { fclose($fp); exit(96); }',
    '        }',
    '    }',
    '',
  ].join('\n');
  wms022CreateRoute = wms022CreateRoute.replace(wms022LockAnchor, wms022LockMarker + wms022LockAnchor);
  const wms022ReadAnchor = '    $contents = stream_get_contents($fp);\n    $db = json_decode($contents, true);\n';
  check(wms022CreateRoute.split(wms022ReadAnchor).length === 2, 'Fixture create route has exactly one locked primary snapshot read');
  const wms022ReadObservation = [
    '    $wms022ReadMarker = getenv("WMS022_READ_SNAPSHOT_MARKER");',
    '    if (is_string($wms022ReadMarker) && $wms022ReadMarker !== "") {',
    '        if (file_put_contents($wms022ReadMarker, $contents) === false) { flock($fp, LOCK_UN); fclose($fp); exit(97); }',
    '    }',
    '    if (getenv("WMS022_PAUSE_AFTER_READ") === "1") {',
    '        $wms022ReadRelease = getenv("WMS022_READ_RELEASE");',
    '        $wms022ReadDeadline = microtime(true) + 12;',
    '        while (!is_string($wms022ReadRelease) || !is_file($wms022ReadRelease)) { if (microtime(true) >= $wms022ReadDeadline) { flock($fp, LOCK_UN); fclose($fp); exit(98); } usleep(10000); }',
    '    }',
    '',
  ].join('\n');
  wms022CreateRoute = wms022CreateRoute.replace(wms022ReadAnchor, wms022ReadAnchor + wms022ReadObservation);
  writeFileSync(copiedApiPath, wms022Api.slice(0, wms022RouteStart) + wms022CreateRoute + wms022Api.slice(wms022RouteEnd));

  const wms022InitialCheckRelease = join(fixtureRoot, 'wms022-initial-check-release');
  const wms022BReadRelease = join(fixtureRoot, 'wms022-b-read-release');
  const wms022FirstRead = join(fixtureRoot, 'wms022-first-read.json');
  const wms022FirstReadRelease = join(fixtureRoot, 'wms022-first-read-release');
  const wms022SecondLockAttempt = join(fixtureRoot, 'wms022-second-lock-attempt');
  const wms022BEntry = join(fixtureRoot, 'wms022-b-entry');
  const wms022BAtIdempotency = join(fixtureRoot, 'wms022-b-at-idempotency');
  const wms022BAfterIdempotency = join(fixtureRoot, 'wms022-b-after-idempotency');
  const wms022SecondRead = join(fixtureRoot, 'wms022-second-read.json');
  releaseFiles.add(wms022FirstReadRelease);
  releaseFiles.add(wms022BReadRelease);
  writeFileSync(wms022InitialCheckRelease, 'release');
  check(!existsSync(join(dataDir, 'wms_sandbox_transaction.json')), 'No mutation journal is pending before distinct-key concurrency scenario');
  const wms022PayloadA = {
    batch_id: 'WMS022-DISTINCT-A',
    name: 'Concurrent distinct batch A',
    invoice_no: 'INV-WMS022-A',
    items: [{ id: 'WMS022-LINE-A', sku: 'WMS022-SKU-A', qty_invoice: 2 }],
  };
  const wms022PayloadB = {
    batch_id: 'WMS022-DISTINCT-B',
    name: 'Concurrent distinct batch B',
    invoice_no: 'INV-WMS022-B',
    items: [{ id: 'WMS022-LINE-B', sku: 'WMS022-SKU-B', qty_invoice: 3 }],
  };
  const wms022B = launchApiCreate('wms022-b', wms022PayloadB, 'WMS022-KEY-B', {
    WMS_API_ENTRY_MARKER: wms022BEntry,
    WMS_IDEMPOTENCY_READ_READY: wms022BAtIdempotency,
    WMS_IDEMPOTENCY_READ_RELEASE: wms022BReadRelease,
    WMS_CONCURRENCY_READY: wms022BAfterIdempotency,
    WMS_CONCURRENCY_RELEASE: wms022InitialCheckRelease,
    WMS022_LOCK_ATTEMPT_MARKER: wms022SecondLockAttempt,
    WMS022_READ_SNAPSHOT_MARKER: wms022SecondRead,
  });
  await waitForFilesOrExit([wms022BEntry], 'create B API entry marker', wms022B);
  await waitForFilesOrExit([wms022BAtIdempotency], 'create B pre-idempotency marker after startup/seed', wms022B);

  const wms022A = launchApiCreate('wms022-a', wms022PayloadA, 'WMS022-KEY-A', {
    WMS_CONCURRENCY_READY: join(fixtureRoot, 'wms022-a-after-idempotency'),
    WMS_CONCURRENCY_RELEASE: wms022InitialCheckRelease,
    WMS022_READ_SNAPSHOT_MARKER: wms022FirstRead,
    WMS022_PAUSE_AFTER_READ: '1',
    WMS022_READ_RELEASE: wms022FirstReadRelease,
  });
  await waitForFiles([wms022FirstRead], 'create A to hold the primary lock after reading its snapshot');
  const wms022AInitialSnapshot = JSON.parse(readFileSync(wms022FirstRead, 'utf8'));
  check(!wms022AInitialSnapshot.batches.some((batch) => batch.id === wms022PayloadA.batch_id), 'Create A pauses on the pre-mutation snapshot while holding the primary lock');

  writeFileSync(wms022BReadRelease, 'release');
  await waitForFilesOrExit([wms022BAfterIdempotency], 'create B initial idempotency check marker', wms022B);
  await waitForFilesOrExit([wms022SecondLockAttempt], 'create B to probe the primary snapshot lock', wms022B);
  check(readFileSync(wms022SecondLockAttempt, 'utf8') === 'blocked', 'Create B nonblocking lock probe confirms A holds the primary exclusive lock');
  const wms022BPendingBeforeACommit = await Promise.race([
    wms022B.done.then((result) => ({ kind: 'completed', result })),
    new Promise((resolve) => setTimeout(() => resolve({ kind: 'pending' }), 1000)),
  ]);
  check(wms022BPendingBeforeACommit.kind === 'pending' && !existsSync(wms022SecondRead),
    'Create B cannot read or finish while A holds the primary exclusive lock; state=' + wms022BPendingBeforeACommit.kind +
      '; readMarker=' + existsSync(wms022SecondRead) +
      '; stdout=' + (wms022BPendingBeforeACommit.result ? wms022BPendingBeforeACommit.result.stdout : 'pending'));
  writeFileSync(wms022FirstReadRelease, 'release');
  const wms022AResult = await wms022A.done;
  const wms022AResponse = parseCgiOutput(wms022AResult.stdout, 'distinct create A response');
  check(wms022AResponse.status === 200 && JSON.parse(wms022AResponse.body).batch.id === wms022PayloadA.batch_id, 'Distinct create A commits successfully');
  await waitForFiles([wms022SecondRead], 'create B to read the primary snapshot after A commits');
  const wms022BReadSnapshot = JSON.parse(readFileSync(wms022SecondRead, 'utf8'));
  check(wms022BReadSnapshot.batches.some((batch) => batch.id === wms022PayloadA.batch_id) &&
    wms022BReadSnapshot.items.some((item) => item.id === 'WMS022-LINE-A'),
  'Create B bases its write on the snapshot committed by A, preventing a lost update');
  const wms022BResult = await wms022B.done;
  const wms022BResponse = parseCgiOutput(wms022BResult.stdout, 'distinct create B response');
  check(wms022BResponse.status === 200 && JSON.parse(wms022BResponse.body).batch.id === wms022PayloadB.batch_id, 'Distinct create B commits successfully');
  const wms022Snapshot = JSON.parse(readFileSync(primaryPath, 'utf8'));
  for (const payload of [wms022PayloadA, wms022PayloadB]) {
    check(wms022Snapshot.batches.filter((batch) => batch.id === payload.batch_id).length === 1, 'Distinct-key concurrency preserves one batch ' + payload.batch_id);
    check(wms022Snapshot.items.filter((item) => item.id === payload.items[0].id).length === 1, 'Distinct-key concurrency preserves one line ' + payload.items[0].id);
  }
  const wms022AuditRows = readFileSync(join(dataDir, 'wms_sandbox_audit.jsonl'), 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
  for (const payload of [wms022PayloadA, wms022PayloadB]) {
    check(wms022AuditRows.filter((row) => row.action === 'CREATE_BATCH' && row.batch_id === payload.batch_id).length === 1, 'Distinct-key concurrency writes one audit event for ' + payload.batch_id);
  }
  const wms022Idempotency = JSON.parse(readFileSync(idempotencyFilePath, 'utf8'));
  check(wms022Idempotency['create_batch:WMS022-KEY-A'].response.batch.id === wms022PayloadA.batch_id &&
    wms022Idempotency['create_batch:WMS022-KEY-B'].response.batch.id === wms022PayloadB.batch_id,
  'Distinct-key concurrency merges both complete idempotency responses');
  const wms022Backup = JSON.parse(readFileSync(backupPath, 'utf8'));
  check(wms022Backup.batches.some((batch) => batch.id === wms022PayloadA.batch_id) &&
    !wms022Backup.batches.some((batch) => batch.id === wms022PayloadB.batch_id),
  'Second distinct create backup includes the first committed snapshot');
  check(!existsSync(join(dataDir, 'wms_sandbox_transaction.json')), 'Distinct-key create pair leaves no mutation journal');

  const wms022CollisionPayloadA = {
    batch_id: 'WMS022-COLLISION',
    name: 'Concurrent duplicate batch A',
    invoice_no: 'INV-WMS022-COLLISION-A',
    items: [{ id: 'WMS022-COLLISION-LINE-A', sku: 'WMS022-COLLISION-SKU-A', qty_invoice: 1 }],
  };
  const wms022CollisionPayloadB = {
    batch_id: 'WMS022-COLLISION',
    name: 'Concurrent duplicate batch B',
    invoice_no: 'INV-WMS022-COLLISION-B',
    items: [{ id: 'WMS022-COLLISION-LINE-B', sku: 'WMS022-COLLISION-SKU-B', qty_invoice: 1 }],
  };
  const wms022CollisionBodyA = JSON.stringify(wms022CollisionPayloadA);
  const wms022CollisionBodyB = JSON.stringify(wms022CollisionPayloadB);
  const wms022CollisionResults = await runApiBarrierGroup([
    { body: wms022CollisionBodyA, environment: apiEnvironment('create_batch', 'POST', 'ADMIN', 'wms022-collision-a', wms022CollisionBodyA, 'WMS022-COLLISION-KEY-A') },
    { body: wms022CollisionBodyB, environment: apiEnvironment('create_batch', 'POST', 'ADMIN', 'wms022-collision-b', wms022CollisionBodyB, 'WMS022-COLLISION-KEY-B') },
  ], 'wms022-collision');
  const wms022CollisionResponses = wms022CollisionResults.map((result, index) => parseCgiOutput(result.stdout, 'collision create response ' + index));
  check(wms022CollisionResponses.filter((response) => response.status === 200).length === 1 &&
    wms022CollisionResponses.filter((response) => response.status === 409).length === 1,
  'Concurrent same-batch create requests produce exactly one success and one conflict');
  const wms022CollisionSuccessIndex = wms022CollisionResponses.findIndex((response) => response.status === 200);
  const wms022CollisionWinner = wms022CollisionSuccessIndex === 0 ? wms022CollisionPayloadA : wms022CollisionPayloadB;
  const wms022CollisionLoser = wms022CollisionSuccessIndex === 0 ? wms022CollisionPayloadB : wms022CollisionPayloadA;
  const wms022CollisionWinnerKey = wms022CollisionSuccessIndex === 0 ? 'create_batch:WMS022-COLLISION-KEY-A' : 'create_batch:WMS022-COLLISION-KEY-B';
  const wms022CollisionLoserKey = wms022CollisionSuccessIndex === 0 ? 'create_batch:WMS022-COLLISION-KEY-B' : 'create_batch:WMS022-COLLISION-KEY-A';
  const wms022CollisionSnapshot = JSON.parse(readFileSync(primaryPath, 'utf8'));
  check(wms022CollisionSnapshot.batches.filter((batch) => batch.id === 'WMS022-COLLISION').length === 1, 'Conflicting creates persist only one shared batch ID');
  check(wms022CollisionSnapshot.items.filter((item) => item.id === wms022CollisionWinner.items[0].id).length === 1 &&
    !wms022CollisionSnapshot.items.some((item) => item.id === wms022CollisionLoser.items[0].id),
  'Rejected duplicate create leaves no item side effect');
  const wms022CollisionAuditRows = readFileSync(join(dataDir, 'wms_sandbox_audit.jsonl'), 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
  check(wms022CollisionAuditRows.filter((row) => row.action === 'CREATE_BATCH' && row.batch_id === 'WMS022-COLLISION').length === 1, 'Rejected duplicate create appends no second audit event');
  const wms022CollisionIdempotency = JSON.parse(readFileSync(idempotencyFilePath, 'utf8'));
  check(wms022CollisionIdempotency[wms022CollisionWinnerKey].response.batch.id === 'WMS022-COLLISION' &&
    !Object.prototype.hasOwnProperty.call(wms022CollisionIdempotency, wms022CollisionLoserKey),
  'Only the winning duplicate request stores an idempotency response');
  check(!existsSync(join(dataDir, 'wms_sandbox_transaction.json')), 'Conflicting create pair leaves no mutation journal');

  const wms023Dir = join(fixtureRoot, 'wms023-recovery-race');
  mkdirSync(wms023Dir, { recursive: true });
  const wms023TransactionPath = join(dataDir, 'wms_sandbox_transaction.json');
  const wms023AuditPath = join(dataDir, 'wms_sandbox_audit.jsonl');
  const wms023PriorPrimary = readFileSync(primaryPath, 'utf8');
  const wms023PriorAudit = readFileSync(wms023AuditPath, 'utf8');
  const wms023PriorIdempotency = readFileSync(idempotencyFilePath, 'utf8');
  check(!existsSync(wms023TransactionPath), 'No transaction journal is pending before concurrent recovery fixture setup');
  writeFileSync(backupPath, wms023PriorPrimary);
  writeFileSync(recoveryFixtureFile, [
    '<?php',
    '$_GET = array("sandbox" => "1");',
    'require __DIR__ . "/wms_batch_service.php";',
    '$paths = wms_resolve_data_paths(__DIR__);',
    '$previous = file_get_contents($paths["data_file"]);',
    '$fp = @fopen($paths["data_file"], "c+");',
    'if (!is_string($previous) || $fp === false || !@flock($fp, LOCK_EX)) exit(82);',
    '$meta = array("key" => "create_batch:WMS023-PENDING", "hash" => hash("sha256", "WMS023 synthetic interrupted payload"));',
    'if (!wms_prepare_mutation_journal($paths, $previous, $meta)) { flock($fp, LOCK_UN); fclose($fp); exit(83); }',
    '$snapshot = json_decode($previous, true);',
    '$snapshot["batches"][] = array("id" => "WMS023-INTERRUPTED", "name" => "Synthetic interrupted transaction");',
    '$mutated = json_encode($snapshot, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);',
    'if (!is_string($mutated) || !wms_write_locked_json($fp, $mutated, $previous, $rollbackOk)) { flock($fp, LOCK_UN); fclose($fp); exit(84); }',
    '$user = array("id" => "WMS023-FIXTURE", "name" => "WMS-023 fixture", "role" => "ADMIN");',
    '$audit = wms_append_audit_log($paths, $user, "WMS023_INTERRUPTED", "WMS023-INTERRUPTED", "WMS023-LINE", array("fixture" => true));',
    'if (empty($audit["ok"])) { flock($fp, LOCK_UN); fclose($fp); exit(85); }',
    '$response = array("ok" => true, "batch" => array("id" => "WMS023-INTERRUPTED"));',
    'if (!wms_save_idempotency($paths, $meta, $response, $idempRollbackOk)) { flock($fp, LOCK_UN); fclose($fp); exit(86); }',
    'flock($fp, LOCK_UN);',
    'fclose($fp);',
    '$journalRaw = file_get_contents($paths["transaction_file"]);',
    'if (!is_string($journalRaw) || !wms_validate_mutation_journal(json_decode($journalRaw, true), $paths)) exit(87);',
    'echo hash("sha256", $journalRaw);',
    '',
  ].join('\n'));
  const wms023Prepare = launch(phpCli, [recoveryFixtureFile], {
    cwd: fixtureRoot,
    env: { ...process.env, WMS_SERVICE_FILE: serviceFixturePath },
  });
  const wms023PrepareResult = await wms023Prepare.done;
  const wms023JournalHash = wms023PrepareResult.stdout.trim();
  const wms023JournalBytes = readFileSync(wms023TransactionPath, 'utf8');
  const wms023Journal = JSON.parse(wms023JournalBytes);
  const wms023PostPrimary = readFileSync(primaryPath, 'utf8');
  const wms023PostAudit = readFileSync(wms023AuditPath, 'utf8');
  const wms023PostIdempotency = readFileSync(idempotencyFilePath, 'utf8');
  check(/^[a-f0-9]{64}$/.test(wms023JournalHash) && wms023Journal.backup_sha256 === createHash('sha256').update(wms023PriorPrimary).digest('hex'), 'Interrupted fixture has a valid journal whose backup hash matches the byte-exact prior primary');
  check(wms023PostPrimary !== wms023PriorPrimary && JSON.parse(wms023PostPrimary).batches.some((batch) => batch.id === 'WMS023-INTERRUPTED'), 'Recovery fixture primary represents the interrupted post-mutation state');
  check(wms023PostAudit !== wms023PriorAudit && wms023PostAudit.includes('WMS023_INTERRUPTED') && wms023PostIdempotency !== wms023PriorIdempotency, 'Recovery fixture audit and idempotency sidecars represent the interrupted post-mutation state');

  const wms023Start = join(wms023Dir, 'release-start');
  const wms023ReadyA = join(wms023Dir, 'request-a-journal-seen');
  const wms023ReadyB = join(wms023Dir, 'request-b-journal-seen');
  const wms023OwnerMarker = join(wms023Dir, 'recovery-lock-owner');
  const wms023OwnerRelease = join(wms023Dir, 'release-recovery-owner');
  const wms023WaiterMarker = join(wms023Dir, 'recovery-lock-waiter');
  const wms023NoopMarker = join(wms023Dir, 'waiter-no-journal-noop');
  releaseFiles.add(wms023Start);
  releaseFiles.add(wms023OwnerRelease);
  const launchWms023Whoami = (worker, readyMarker) => launch(phpCgi, [], {
    cwd: fixtureRoot,
    env: {
      ...process.env,
      ...apiEnvironment('whoami', 'GET', 'ADMIN', worker, '', undefined),
      WMS_CONCURRENCY_WORKER: worker,
      WMS023_READY: readyMarker,
      WMS023_START: wms023Start,
      WMS023_OWNER_MARKER: wms023OwnerMarker,
      WMS023_OWNER_RELEASE: wms023OwnerRelease,
      WMS023_WAITER_MARKER: wms023WaiterMarker,
      WMS023_NOOP_MARKER: wms023NoopMarker,
    },
  });
  const wms023A = launchWms023Whoami('wms023-recovery-a', wms023ReadyA);
  const wms023B = launchWms023Whoami('wms023-recovery-b', wms023ReadyB);
  await waitForFilesOrExit([wms023ReadyA], 'recovery request A to observe the pending journal', wms023A);
  await waitForFilesOrExit([wms023ReadyB], 'recovery request B to observe the pending journal', wms023B);
  const wms023ExpectedReadyHash = createHash('sha256').update(readFileSync(wms023TransactionPath)).digest('hex');
  check(wms023ExpectedReadyHash === wms023JournalHash &&
    readFileSync(wms023ReadyA, 'utf8') === wms023ExpectedReadyHash && readFileSync(wms023ReadyB, 'utf8') === wms023ExpectedReadyHash,
  'Both API startups observe the exact valid pending journal produced by the setup worker before either attempts the primary lock');
  writeFileSync(wms023Start, 'release');
  await Promise.race([
    waitForFiles([wms023OwnerMarker, wms023WaiterMarker], 'one recovery owner and one blocked recovery waiter'),
    Promise.race([wms023A.done, wms023B.done].map((done, index) => done.then((result) => {
      throw new Error('Recovery request ' + index + ' exited before the recovery lock contention markers; stdout=' + result.stdout + '; stderr=' + result.stderr);
    }))),
  ]);
  check(readFileSync(wms023OwnerMarker, 'utf8') === 'owner' && readFileSync(wms023WaiterMarker, 'utf8') === 'blocked', 'Exactly one request owns the primary lock while the other confirms nonblocking contention');
  check(existsSync(wms023TransactionPath) && readFileSync(wms023TransactionPath, 'utf8') === wms023JournalBytes &&
    readFileSync(backupPath, 'utf8') === wms023PriorPrimary && readFileSync(wms023AuditPath, 'utf8') === wms023PostAudit &&
    readFileSync(idempotencyFilePath, 'utf8') === wms023PostIdempotency,
  'Recovery remains paused with journal, backup and unlocked sidecars unchanged while the primary snapshot is exclusively locked');
  const wms023PendingDuringOwnerHold = await Promise.race([
    Promise.all([wms023A.done, wms023B.done]).then((results) => ({ kind: 'completed', results })),
    new Promise((resolve) => setTimeout(() => resolve({ kind: 'pending' }), 1000)),
  ]);
  check(wms023PendingDuringOwnerHold.kind === 'pending', 'Both read-only API startups remain pending while one recovery owns LOCK_EX and the other waits');
  writeFileSync(wms023OwnerRelease, 'release');
  const wms023Results = await Promise.all([wms023A.done, wms023B.done]);
  const wms023Responses = wms023Results.map((result, index) => parseCgiOutput(result.stdout, 'WMS-023 recovery whoami response ' + index));
  check(wms023Responses.every((response) => response.status === 200 && JSON.parse(response.body).ok === true && JSON.parse(response.body).is_sandbox === true), 'Both concurrent recovery API requests return HTTP 200 in Sandbox without a spurious 503');
  check(readFileSync(primaryPath, 'utf8') === wms023PriorPrimary && readFileSync(backupPath, 'utf8') === wms023PriorPrimary, 'Concurrent recovery restores the exact prior primary bytes and preserves the backup');
  check(readFileSync(wms023AuditPath, 'utf8') === wms023PriorAudit && readFileSync(idempotencyFilePath, 'utf8') === wms023PriorIdempotency, 'Concurrent recovery restores exact prior audit and idempotency bytes without duplicate effects');
  check(!existsSync(wms023TransactionPath) && readFileSync(wms023NoopMarker, 'utf8') === 'no-journal', 'One request removes the journal and the serialized waiter follows the no-journal no-op path');

  const primaryBeforeMalformedControl = readFileSync(primaryPath, 'utf8');
  const auditBeforeMalformedControl = readFileSync(join(dataDir, 'wms_sandbox_audit.jsonl'), 'utf8');
  writeFileSync(join(dataDir, 'wms_sandbox_idempotency.json'), '{invalid-sidecar');
  const malformedControlBody = JSON.stringify({
    batch_id: 'WMS021-MALFORMED-CONTROL',
    name: 'Malformed idempotency control fixture',
    items: [{ id: 'WMS021-MALFORMED-LINE', sku: 'WMS021-CONTROL-SKU', qty_invoice: 1 }],
  });
  const malformedRelease = join(idempotencyRaceDir, 'release-malformed-control');
  writeFileSync(malformedRelease, 'release');
  const malformedControl = launch(phpCgi, [], {
    cwd: fixtureRoot,
    env: {
      ...process.env,
      ...apiEnvironment('create_batch', 'POST', 'ADMIN', 'idemp-malformed-control', malformedControlBody, 'WMS021-MALFORMED-CONTROL'),
      WMS_CONCURRENCY_WORKER: 'idemp-malformed-control',
      WMS_CONCURRENCY_READY: join(idempotencyRaceDir, 'malformed-after-check'),
      WMS_CONCURRENCY_RELEASE: malformedRelease,
    },
  }, malformedControlBody);
  const malformedControlResult = await malformedControl.done;
  const malformedControlResponse = parseCgiOutput(malformedControlResult.stdout, 'malformed idempotency control response');
  check(malformedControlResponse.status === 500, 'Malformed idempotency JSON without a concurrent writer still fails closed');
  check(readFileSync(primaryPath, 'utf8') === primaryBeforeMalformedControl && readFileSync(join(dataDir, 'wms_sandbox_audit.jsonl'), 'utf8') === auditBeforeMalformedControl, 'Malformed sidecar control does not mutate snapshot or audit');

  const lockPath = join(dataDir, 'shared-read-lock.json');
  const lockHeld = join(fixtureRoot, 'writer-held');
  const writerRelease = join(fixtureRoot, 'writer-release');
  const readerReady = join(fixtureRoot, 'reader-ready');
  const readerStart = join(fixtureRoot, 'reader-start');
  const readerCalling = join(fixtureRoot, 'reader-calling');
  const readerDone = join(fixtureRoot, 'reader-done');
  const completeSnapshot = JSON.stringify({ state: 'committed', items: [{ id: 'WMS020-COMPLETE' }] });
  const lockEnvironment = {
    ...process.env,
    WMS_SERVICE_FILE: serviceSource,
    WMS_LOCK_PATH: lockPath,
  };
  writeFileSync(lockPath, JSON.stringify({ state: 'previous', items: [] }));
  releaseFiles.add(writerRelease);
  const writer = launch(phpCli, [lockWorkerFile], {
    cwd: fixtureRoot,
    env: {
      ...lockEnvironment,
      WMS_LOCK_MODE: 'writer',
      WMS_LOCK_HELD: lockHeld,
      WMS_LOCK_RELEASE: writerRelease,
      WMS_LOCK_FINAL: completeSnapshot,
    },
  });
  await waitForFiles([lockHeld], 'writer to hold an exclusive snapshot lock');
  check(readFileSync(lockHeld, 'utf8') === '{"state":', 'Exclusive writer confirms the fixture contains an actual partial JSON prefix while the lock is held');
  let runnerSnapshotView;
  try {
    runnerSnapshotView = readFileSync(lockPath, 'utf8');
  } catch (error) {
    runnerSnapshotView = error.code;
  }
  check(runnerSnapshotView === '{"state":' || runnerSnapshotView === 'EBUSY', 'While the lock is held, the runner sees only the prefix or the local filesystem denies an unlocked read');
  const reader = launch(phpCli, [lockWorkerFile], {
    cwd: fixtureRoot,
    env: {
      ...lockEnvironment,
      WMS_LOCK_MODE: 'reader',
      WMS_LOCK_READY: readerReady,
      WMS_LOCK_START: readerStart,
      WMS_LOCK_READING: readerCalling,
      WMS_LOCK_DONE: readerDone,
    },
  });
  await waitForFiles([readerReady], 'reader to reach its start barrier');
  writeFileSync(readerStart, 'start');
  await waitForFiles([readerCalling], 'reader to enter the shared-lock helper');
  const readerBeforeRelease = await Promise.race([
    reader.done.then((result) => ({ kind: 'completed', result })),
    new Promise((resolve) => setTimeout(() => resolve({ kind: 'pending' }), 1000)),
  ]);
  check(readerBeforeRelease.kind === 'pending', 'Shared-lock reader remains pending during a one-second observation while writer holds LOCK_EX');
  check(!existsSync(readerDone), 'Reader does not publish a partial snapshot while writer holds LOCK_EX');
  writeFileSync(writerRelease, 'release');
  const writerResult = await writer.done;
  check(writerResult.stdout === 'writer-ok', 'Exclusive writer completes and releases its lock');
  const readerResult = await reader.done;
  check(readerResult.stdout === completeSnapshot, 'Shared-lock reader returns the complete committed JSON after writer release');
  check(readFileSync(readerDone, 'utf8') === completeSnapshot, 'Reader completion marker contains no partial snapshot bytes');
  check(JSON.parse(readerResult.stdout).items[0].id === 'WMS020-COMPLETE', 'Shared-lock reader output parses as complete JSON');

  process.stdout.write('PASS ' + assertions + ' WMS concurrency assertions\n');
} finally {
  for (const releaseFile of releaseFiles) {
    try { writeFileSync(releaseFile, 'release'); } catch {}
  }
  for (const child of activeChildren) child.kill();
  await Promise.allSettled([...activeChildren].map((child) => new Promise((resolve) => child.once('close', resolve))));
  rmSync(fixtureRoot, { recursive: true, force: true });
}
