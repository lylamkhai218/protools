/** D005 PHP API -> MariaDB integration with a committed response dropped over TCP. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createServer, request as httpRequest } from 'node:http';
import { existsSync, realpathSync } from 'node:fs';
import path from 'node:path';

const repo = realpathSync(path.resolve('.'));
const base = new URL(process.env.TTVINA_QA_HTTP_BASE || 'http://127.0.0.1:8765');
const base2 = new URL(process.env.TTVINA_QA_HTTP_BASE_2 || 'http://127.0.0.1:8766');
assert.equal(base.protocol, 'http:');
assert.equal(base.hostname, '127.0.0.1', 'HTTP target must be IPv4 loopback only');
assert.equal(base2.protocol, 'http:');
assert.equal(base2.hostname, '127.0.0.1', 'second HTTP worker target must be IPv4 loopback only');
assert.equal(process.env.TTVINA_QA_HTTP_BACKEND, 'mariadb');
assert.equal(process.env.TTVINA_TEST_SQLITE || '', '', 'MariaDB API test must not fall back to SQLite');
assert.equal(process.env.DB_HOST, '127.0.0.1');
assert.equal(process.env.DB_NAME, process.env.TTVINA_MARIADB_TEST_DATABASE);
assert.ok(process.env.TTVINA_CONFIG_FILE && existsSync(process.env.TTVINA_CONFIG_FILE), 'an explicit per-run QA config must be loaded');
const scratch = realpathSync(path.join(repo, 'scratch'));
const dataDir = realpathSync(process.env.TTVINA_MARIADB_TEST_DATADIR || '');
assert.equal(path.dirname(path.dirname(dataDir)), scratch);
assert.equal(path.basename(dataDir), 'data');
assert.match(path.basename(path.dirname(dataDir)), /^mariadb-qa-[a-f0-9]{12}$/);
assert.equal(path.dirname(realpathSync(process.env.TTVINA_CONFIG_FILE)), path.dirname(dataDir), 'QA config must live beside the fresh datadir');
assert.equal(path.basename(process.env.TTVINA_CONFIG_FILE), 'office.config.local.php');
const sessionPath = realpathSync(process.env.TTVINA_QA_SESSION_PATH || '');
assert.equal(path.dirname(sessionPath), scratch);
assert.match(path.basename(sessionPath), /^production-qa-d005-http-session-[A-Za-z0-9-]+$/);
const rateLimitPath = realpathSync(process.env.TTVINA_QA_RATE_LIMIT_DIR || '');
assert.equal(path.dirname(rateLimitPath), scratch);
assert.match(path.basename(rateLimitPath), /^production-qa-d005-http-ratelimit-[A-Za-z0-9-]+$/);
const marker = process.env.TTVINA_QA_HTTP_MARKER || '';
assert.ok(marker.length >= 24);
const raceGateDir = realpathSync(process.env.TTVINA_QA_RACE_DIR || '');
assert.equal(path.dirname(raceGateDir), path.dirname(dataDir));
assert.equal(path.basename(raceGateDir), 'race-gate');
const php = process.env.TTVINA_QA_PHP_BIN || '';
const helper = path.join(repo, 'tests', 'production_mariadb_http_assert.php');
assert.ok(php && realpathSync(php));

let checks = 0;
function check(value, message) {
  assert.ok(value, message);
  checks += 1;
}

function request(url, { method = 'GET', headers = {}, body = null, session = null } = {}) {
  const requestHeaders = { ...headers };
  if (session && session.cookies.size) requestHeaders.Cookie = [...session.cookies].map(([name, value]) => `${name}=${value}`).join('; ');
  return new Promise((resolve, reject) => {
    const req = httpRequest(url, { method, headers: requestHeaders, timeout: 15000 }, (res) => {
      for (const item of res.headers['set-cookie'] || []) {
        const pair = item.split(';', 1)[0];
        const equals = pair.indexOf('=');
        if (session && equals > 0) session.cookies.set(pair.slice(0, equals), pair.slice(equals + 1));
      }
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('timeout', () => req.destroy(new Error('HTTP request timed out')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

async function api(session, action, payload = null, csrf = '', key = 'mariadb-http-default-0001') {
  const headers = { 'Content-Type': 'application/json', 'Idempotency-Key': key };
  if (csrf) headers['X-CSRF-Token'] = csrf;
  const result = await request(new URL(`/office/api.php?action=${encodeURIComponent(action)}`, base), {
    method: payload === null ? 'GET' : 'POST', headers,
    body: payload === null ? null : JSON.stringify(payload), session,
  });
  return { status: result.status, json: result.body ? JSON.parse(result.body) : {} };
}

async function apiAt(endpoint, session, action, payload = null, csrf = '', key = 'mariadb-http-default-0001', extraHeaders = {}) {
  const headers = { 'Content-Type': 'application/json', 'Idempotency-Key': key, ...extraHeaders };
  if (csrf) headers['X-CSRF-Token'] = csrf;
  const result = await request(new URL('/office/api.php?action=' + encodeURIComponent(action), endpoint), {
    method: payload === null ? 'GET' : 'POST', headers,
    body: payload === null ? null : JSON.stringify(payload), session,
  });
  return { status: result.status, json: result.body ? JSON.parse(result.body) : {}, headers: result.headers };
}

function dbHelper(...args) {
  const result = spawnSync(php, [helper, ...args.map(String)], { cwd: repo, env: process.env, encoding: 'utf8', timeout: 15000 });
  assert.equal(result.error, undefined, `PHP DB helper failed to start: ${result.error || ''}`);
  assert.equal(result.status, 0, `PHP DB helper failed: ${result.stderr || result.stdout}`);
  return JSON.parse(result.stdout.trim());
}

async function signIn(email, endpoint = base) {
  const session = { cookies: new Map() };
  const login = endpoint === base
    ? await api(session, 'login', { email, password: 'LocalTestOnly-2026' })
    : await apiAt(endpoint, session, 'login', { email, password: 'LocalTestOnly-2026' });
  check(login.status === 200 && !login.json.require_2fa, `${email} local QA login`);
  const page = await request(new URL('/office/san-xuat', endpoint), { session });
  const match = page.body.match(/name="office-csrf" content="([^"]+)"/);
  check(page.status === 200 && match, `${email} receives authenticated production page and CSRF`);
  return { session, csrf: match[1] };
}

async function dropCommittedResponse(action, payload, csrf, key, session) {
  let forwardedStatus = null;
  let resolveForwarded;
  let rejectForwarded;
  const forwarded = new Promise((resolve, reject) => { resolveForwarded = resolve; rejectForwarded = reject; });
  let resolveDrop;
  let rejectDrop;
  const clientDrop = new Promise((resolve, reject) => { resolveDrop = resolve; rejectDrop = reject; });
  const proxy = createServer((incoming, outgoing) => {
    const target = new URL(incoming.url, base);
      if (incoming.method !== 'POST' || target.pathname !== '/office/api.php' || target.searchParams.get('action') !== action || incoming.headers['idempotency-key'] !== key) {
        rejectForwarded(new Error('Fault proxy rejected unexpected request target or idempotency key'));
        incoming.resume();
        outgoing.destroy();
        return;
      }
    const headers = {
      'Content-Type': incoming.headers['content-type'] || 'application/json',
      'Idempotency-Key': incoming.headers['idempotency-key'],
      'X-CSRF-Token': incoming.headers['x-csrf-token'],
      Cookie: incoming.headers.cookie || '',
    };
    const upstream = httpRequest(target, { method: 'POST', headers, timeout: 10000 }, (response) => {
      forwardedStatus = response.statusCode;
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () => {
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          outgoing.destroy();
          resolveForwarded({ status: forwardedStatus, body });
        } catch (error) {
          rejectForwarded(error);
          outgoing.destroy(error);
        }
      });
    });
    upstream.on('timeout', () => upstream.destroy(new Error('Upstream API request timed out')));
    upstream.on('error', (error) => { rejectForwarded(error); outgoing.destroy(error); });
    incoming.pipe(upstream);
  });
  proxy.once('error', rejectForwarded);
  await new Promise((resolve, reject) => {
    proxy.once('error', reject);
    proxy.listen(0, '127.0.0.1', resolve);
  });
  const headers = {
    'Content-Type': 'application/json',
    'Idempotency-Key': key,
    'X-CSRF-Token': csrf,
    Cookie: [...session.cookies].map(([name, value]) => `${name}=${value}`).join('; '),
  };
  const req = httpRequest(`http://127.0.0.1:${proxy.address().port}/office/api.php?action=${action}`, { method: 'POST', headers });
  req.setTimeout(10000, () => req.destroy(new Error('Fault proxy client request timed out')));
  req.on('response', (response) => {
    response.resume();
    rejectDrop(new Error('Fault proxy failed to drop the committed response'));
  });
  req.on('error', (error) => {
    if (['ECONNRESET', 'EPIPE'].includes(error.code) || /socket hang up/i.test(error.message)) resolveDrop(error);
    else rejectDrop(error);
  });
  req.end(JSON.stringify(payload));
  let response;
  let socketError;
  try {
    [response, socketError] = await Promise.all([forwarded, clientDrop]);
  } finally {
    if (typeof proxy.closeAllConnections === 'function') proxy.closeAllConnections();
    await new Promise((resolve) => proxy.close(resolve));
  }
  check(socketError && response.status === 200 && forwardedStatus === 200, 'proxy received successful PHP response, then client TCP reset');
  return response.body;
}

const healthResponse = await request(new URL('/_qa_health', base));
const health = JSON.parse(healthResponse.body);
check(
  healthResponse.status === 200 && health.ok === true && health.marker === marker
    && health.backend === 'mariadb' && health.driver === 'mysql'
    && health.db_version === '10.6.23-MariaDB'
    && health.database === process.env.TTVINA_MARIADB_TEST_DATABASE
    && path.normalize(health.datadir) === path.normalize(dataDir)
    && Number(health.port) === Number(process.env.TTVINA_MARIADB_TEST_PORT)
    && health.bind_address === '127.0.0.1'
    && path.normalize(health.session_path) === path.normalize(sessionPath)
    && path.normalize(health.rate_limit_path) === path.normalize(rateLimitPath)
    && Boolean(health.php_version),
  `PHP QA health confirms exact MariaDB identity, PHP, session and rate-limit paths: ${JSON.stringify({ status: healthResponse.status, health })}`,
);
const appGrants = dbHelper('grants');
const worker2HealthResponse = await request(new URL('/_qa_health', base2));
const worker2Health = JSON.parse(worker2HealthResponse.body);
check(worker2HealthResponse.status === 200 && worker2Health.ok === true
  && worker2Health.backend === 'mariadb' && worker2Health.db_version === '10.6.23-MariaDB'
  && worker2Health.database === health.database && path.normalize(worker2Health.datadir) === path.normalize(dataDir)
  && Number(worker2Health.port) === Number(health.port) && worker2Health.bind_address === '127.0.0.1',
'second PHP process confirms the same isolated MariaDB 10.6.23 identity');
const appUser = /^qa_app_[a-f0-9]{12}@(127\.0\.0\.1|LOCALHOST)$/i.test(health.current_user || '');
const parsedGrants = appGrants.grants.map((line) => {
  const match = String(line).toUpperCase().replace(/[`']/g, '').match(/^GRANT\s+(.+?)\s+ON\s+(.+?)\s+TO\s+([A-Z0-9_@.%:-]+)(.*)$/);
  return match ? { privileges: match[1].split(/\s*,\s*/).sort().join(','), scope: match[2], account: match[3], suffix: match[4].trim() } : null;
});
const usageSuffixAllowed = (suffix) => suffix === '' || /^IDENTIFIED BY PASSWORD \*[A-F0-9]+$/.test(suffix);
const exactDmlGrant = parsedGrants.length === 2
  && parsedGrants.every(Boolean)
  && parsedGrants.some((grant) => grant.privileges === 'USAGE' && grant.scope === '*.*' && grant.account === String(health.current_user).toUpperCase() && usageSuffixAllowed(grant.suffix))
  && parsedGrants.some((grant) => grant.privileges === 'DELETE,INSERT,SELECT,UPDATE' && grant.scope === `${health.database.toUpperCase()}.*` && grant.account === String(health.current_user).toUpperCase() && grant.suffix === '');
check(appGrants.ok && appGrants.current_user === health.current_user && appUser && exactDmlGrant, 'PHP and CLI helper share the exact schema-scoped DML-only QA app account');

const guest = { cookies: new Map() };
const guestWorkbench = await api(guest, 'production_workbench');
check(guestWorkbench.status === 401, 'guest cannot access workbench; received HTTP ' + guestWorkbench.status + ': ' + JSON.stringify(guestWorkbench.json));
const cnc = await signIn('cnc@example.invalid');
const cncState = await api(cnc.session, 'production_workbench');
check(cncState.status === 200 && cncState.json.role === 'CNC', 'CNC session receives only CNC workbench role');
check((await api(cnc.session, 'production_runtime', null)).status === 403, 'CNC cannot read privileged runtime details');
check((await api(cnc.session, 'dashboard_metrics')).status === 403, 'CNC cannot access commercial dashboard');
const warehouse = await signIn('warehouse@example.invalid');
const warehouseState = await api(warehouse.session, 'production_workbench');
check(warehouseState.status === 200 && warehouseState.json.role === 'WAREHOUSE', 'warehouse session receives warehouse workbench role');
check((await api(warehouse.session, 'production_self_checkout', { tool_code: 'D005-HTTP-001', drawing_code: 'HTTP-D005-REPLAY', scan_token: 'invalid-test-token' }, warehouse.csrf, 'mariadb-http-warehouse-deny-001')).status === 403, 'warehouse cannot self-checkout through CNC-only API');
const inspector = await signIn('inspector@example.invalid');
check((await api(inspector.session, 'production_scan_create', { tool_code: 'D005-HTTP-001', drawing_code: 'HTTP-D005-INSPECTOR' }, inspector.csrf, 'mariadb-http-inspector-deny-001')).status === 403, 'inspector cannot create CNC scan sessions');
const admin = await signIn('admin@example.invalid');
const runtime = await api(admin.session, 'production_runtime');
check(runtime.status === 200 && runtime.json.driver === 'mysql' && runtime.json.db_version === '10.6.23-MariaDB', 'Admin API confirms the exact target MariaDB version');
check(runtime.json.php === health.php_version && runtime.json.db_version === health.db_version, 'Admin runtime versions match the isolated QA health connection');

const scanPayload = { tool_code: 'D005-HTTP-001', drawing_code: 'HTTP-D005-REPLAY' };
const scanKey = 'mariadb-http-scan-create-0001';
check((await api(cnc.session, 'production_scan_create', scanPayload)).status === 403, 'scan create requires CSRF');
const committed = await dropCommittedResponse('production_scan_create', scanPayload, cnc.csrf, scanKey, cnc.session);
const retry = await api(cnc.session, 'production_scan_create', scanPayload, cnc.csrf, scanKey);
check(retry.status === 200 && /^[a-f0-9]{64}$/.test(retry.json.scan_token || ''), 'same-key retry recovers scan token');
check(retry.json.scan_token === committed.scan_token && Number(retry.json.expires_at) === Number(committed.expires_at), 'retry returns the exact token and fixed expiry received by proxy');
check(Number(retry.json.server_now) >= Number(committed.server_now) && Number(retry.json.expires_in) > 0 && Number(retry.json.expires_in) <= Number(committed.expires_in), 'retry keeps server deadline and reduces remaining TTL');
const scanHash = createHash('sha256').update(retry.json.scan_token).digest('hex');
let scanRows = dbHelper('scan', scanHash, scanKey, retry.json.expires_at, scanPayload.drawing_code);
check(scanRows.scan && Number(scanRows.scan.actor_id) === 2 && Number(scanRows.scan.tool_id) === 1 && scanRows.scan.drawing_code === scanPayload.drawing_code && Number(scanRows.scan.expires_at) === Number(retry.json.expires_at) && scanRows.expiry_matches && Number(scanRows.request_count) === 1 && Number(scanRows.operation_scan_count) === 1, 'MariaDB persists one logical scan and idempotency row');
check((await api(cnc.session, 'production_scan_create', { ...scanPayload, drawing_code: 'HTTP-D005-CHANGED' }, cnc.csrf, scanKey)).status === 409, 'same scan key with changed payload returns 409');
scanRows = dbHelper('scan', scanHash, scanKey, retry.json.expires_at, scanPayload.drawing_code);
check(Number(scanRows.operation_scan_count) === 1 && Number(scanRows.request_count) === 1, 'payload conflict creates no duplicate logical scan or request');

async function assertRejectedReplay(label, drawing, key, mutation) {
  const payload = { tool_code: 'D005-HTTP-001', drawing_code: drawing };
  const created = await api(cnc.session, 'production_scan_create', payload, cnc.csrf, key);
  check(created.status === 200, `${label} setup scan is created`);
  const hash = createHash('sha256').update(created.json.scan_token).digest('hex');
  dbHelper(mutation, hash);
  check((await api(cnc.session, 'production_scan_create', payload, cnc.csrf, key)).status === 409, `${label} replay returns 409 through PHP API`);
  const state = dbHelper('scan', hash, key, created.json.expires_at, drawing);
  check(Number(state.request_count) === 1, `${label} replay creates no second idempotency row`);
  if (label === 'missing') check(state.scan === false && Number(state.operation_scan_count) === 0, 'missing scan remains absent without a duplicate');
  if (label === 'expired') check(state.scan && Number(state.scan.expires_at) < Math.floor(Date.now() / 1000) && Number(state.operation_scan_count) === 1, 'expired scan remains expired without a duplicate');
  if (label === 'consumed') check(state.scan && state.scan.consumed_at !== null && Number(state.operation_scan_count) === 1, 'consumed scan remains consumed without a duplicate');
}

await assertRejectedReplay('expired', 'HTTP-D005-EXPIRED', 'mariadb-http-expired-0001', 'expire');
await assertRejectedReplay('missing', 'HTTP-D005-MISSING', 'mariadb-http-missing-0001', 'delete');
await assertRejectedReplay('consumed', 'HTTP-D005-CONSUMED', 'mariadb-http-consumed-0001', 'consume');

const checkoutPayload = { ...scanPayload, scan_token: retry.json.scan_token };
const checkoutKey = 'mariadb-http-checkout-0001';
const committedCheckout = await dropCommittedResponse('production_self_checkout', checkoutPayload, cnc.csrf, checkoutKey, cnc.session);
const checkoutReplay = await api(cnc.session, 'production_self_checkout', checkoutPayload, cnc.csrf, checkoutKey);
check(committedCheckout.movement_id && checkoutReplay.status === 200 && JSON.stringify(checkoutReplay.json) === JSON.stringify(committedCheckout), 'lost checkout response retry returns the exact committed result');
const checkoutRows = dbHelper('checkout', committedCheckout.movement_id, checkoutKey);
check(Number(checkoutRows.movement_count) === 1 && Number(checkoutRows.returned_movement_count) === 1 && Number(checkoutRows.audit_count) === 1 && Number(checkoutRows.request_count) === 1, 'lost checkout response creates one logical movement, audit and request, with returned ID persisted');

const racePayload = { tool_code: 'D005-HTTP-002', drawing_code: 'HTTP-D005-RACE-01' };
const raceScanKey = 'mariadb-http-race-scan-0001';
const raceScan = await api(cnc.session, 'production_scan_create', racePayload, cnc.csrf, raceScanKey);
check(raceScan.status === 200 && /^[a-f0-9]{64}$/.test(raceScan.json.scan_token || ''), 'multi-process race setup creates a scan for the isolated spare tool');
const cncWorker2 = await signIn('cnc@example.invalid', base2);
const raceCheckoutPayload = { ...racePayload, scan_token: raceScan.json.scan_token };
const raceKey1 = 'mariadb-http-race-checkout-0001';
const raceKey2 = 'mariadb-http-race-checkout-0002';
const raceResults = await Promise.all([
  apiAt(base, cnc.session, 'production_self_checkout', raceCheckoutPayload, cnc.csrf, raceKey1, { 'X-TTVINA-QA-RACE': marker, 'X-TTVINA-QA-RACE-LANE': 'one' }),
  apiAt(base2, cncWorker2.session, 'production_self_checkout', raceCheckoutPayload, cncWorker2.csrf, raceKey2, { 'X-TTVINA-QA-RACE': marker, 'X-TTVINA-QA-RACE-LANE': 'two' }),
]);
const raceWorkers = raceResults.map((result) => result.headers['x-qa-race-workers']);
check(raceWorkers[0] && raceWorkers[0] === raceWorkers[1] && raceWorkers[0].split(',').length === 2 && raceWorkers[0].split(',')[0] !== raceWorkers[0].split(',')[1], 'both concurrent requests reached distinct PHP processes at the test-only race latch');
const raceWinner = raceResults.find((result) => result.status === 200);
check(raceResults.map((result) => result.status).sort((a, b) => a - b).join(',') === '200,409' && raceWinner?.json.movement_id, 'same scan token raced through two PHP processes yields exactly one checkout and one 409');
const raceHash = createHash('sha256').update(raceScan.json.scan_token).digest('hex');
const raceRows = dbHelper('race-checkout', raceHash, racePayload.drawing_code, raceKey1, raceKey2);
const winningKey = raceResults[0] === raceWinner ? raceKey1 : raceKey2;
check(raceRows.scan && Number(raceRows.scan.actor_id) === 2 && Number(raceRows.scan.tool_id) === 2 && raceRows.scan.drawing_code === racePayload.drawing_code && raceRows.scan.consumed_at !== null
  && Number(raceRows.movement_count) === 1 && Number(raceRows.active_movement_count) === 1 && Number(raceRows.audit_count) === 1
  && raceRows.movement_ids.length === 1 && Number(raceRows.movement_ids[0]) === Number(raceWinner.json.movement_id)
  && raceRows.request_keys.length === 1 && raceRows.request_keys[0] === winningKey
  && raceRows.tool.current_location === 'CNC_SHOP' && Number(raceRows.tool.total_uses) === 1,
'race commits one consumed scan, movement, audit and winning idempotency key; loser leaves no request row');
console.log('RACE EVIDENCE ' + JSON.stringify({ phpProcesses: raceWorkers[0], statuses: raceResults.map((result) => result.status), movementIds: raceRows.movement_ids, auditCount: raceRows.audit_count, committedKeys: raceRows.request_keys, tool: raceRows.tool }));

console.log(`EVIDENCE ${JSON.stringify({ backend: 'MariaDB', php: runtime.json.php, dbVersion: runtime.json.db_version, datadir: health.datadir, schema: health.database, port: Number(health.port), bind: health.bind_address, appAccount: 'schema-scoped DML only', roles: { guest: 401, cnc: 200, warehouse: 200, inspectorScan: 403, warehouseSelfCheckout: 403, adminRuntime: 200 }, responseLoss: { scan: 'commit-then-reset/replay', checkout: 'commit-then-reset/replay' }, invalidReplay: 409, duplicateCounts: { scan: Number(scanRows.operation_scan_count), checkout: Number(checkoutRows.movement_count), audit: Number(checkoutRows.audit_count), request: Number(checkoutRows.request_count) } })}`);
console.log(`PASS ${checks} D005 PHP HTTP -> MariaDB checks, including lost scan and checkout responses, 409 replays and no duplicate writes`);
