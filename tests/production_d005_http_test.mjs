/** D005 local HTTP test for a committed scan-create whose TCP response is dropped. */
import assert from 'node:assert/strict';
import { createServer, request as httpRequest } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { realpathSync } from 'node:fs';
import path from 'node:path';

const base = new URL(process.env.TTVINA_QA_HTTP_BASE || 'http://127.0.0.1:8765');
assert.equal(base.protocol, 'http:');
assert.ok(['127.0.0.1', 'localhost'].includes(base.hostname), 'HTTP target must be loopback');
const fixture = realpathSync(process.env.TTVINA_TEST_SQLITE || '');
const scratch = realpathSync(path.resolve('scratch'));
assert.equal(path.dirname(fixture), scratch, 'fixture must be directly under project scratch');
assert.match(path.basename(fixture), /^production-qa-d005-http-[A-Za-z0-9-]+\.sqlite$/);
const sessionPath = realpathSync(process.env.TTVINA_QA_SESSION_PATH || '');
assert.equal(path.dirname(sessionPath), scratch, 'session path must be directly under project scratch');
assert.match(path.basename(sessionPath), /^production-qa-d005-http-session-[A-Za-z0-9-]+$/);
const marker = process.env.TTVINA_QA_HTTP_MARKER || '';
assert.ok(marker.length >= 24, 'unique QA marker is required');

const cookies = new Map();
let checks = 0;
function check(condition, message) {
  assert.ok(condition, message);
  checks += 1;
}

function request(url, { method = 'GET', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const req = httpRequest(url, { method, headers, timeout: 15000 }, (res) => {
      const chunks = [];
      const setCookies = res.headers['set-cookie'] || [];
      for (const value of setCookies) {
        const pair = value.split(';', 1)[0];
        const equals = pair.indexOf('=');
        if (equals > 0) cookies.set(pair.slice(0, equals), pair.slice(equals + 1));
      }
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks).toString('utf8'),
      }));
    });
    req.on('timeout', () => req.destroy(new Error('HTTP request timed out')));
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

function cookieHeader() {
  return [...cookies].map(([name, value]) => `${name}=${value}`).join('; ');
}

async function api(action, payload = null, csrf = '', key = 'http-d005-default-request-0001') {
  const headers = {
    'Content-Type': 'application/json',
    'Idempotency-Key': key,
    Cookie: cookieHeader(),
  };
  if (csrf) headers['X-CSRF-Token'] = csrf;
  const result = await request(new URL(`/office/api.php?action=${encodeURIComponent(action)}`, base), {
    method: payload === null ? 'GET' : 'POST',
    headers,
    body: payload === null ? null : JSON.stringify(payload),
  });
  return { status: result.status, json: result.body ? JSON.parse(result.body) : {} };
}

function dbScalar(sql, params = []) {
  const db = new DatabaseSync(fixture, { readOnly: true });
  try {
    return db.prepare(sql).get(...params).count;
  } finally {
    db.close();
  }
}

async function dropFirstResponse(action, payload, csrf, key) {
  let forwardedStatus = null;
  let forwardedCompleted;
  const forwarded = new Promise((resolve, reject) => {
    forwardedCompleted = { resolve, reject };
  });
  const proxy = createServer((incoming, outgoing) => {
    const target = new URL(incoming.url, base);
    const headers = {
      'Content-Type': incoming.headers['content-type'] || 'application/json',
      'Idempotency-Key': incoming.headers['idempotency-key'],
      'X-CSRF-Token': incoming.headers['x-csrf-token'],
      Cookie: incoming.headers.cookie || '',
    };
    const upstream = httpRequest(target, { method: 'POST', headers }, (response) => {
      forwardedStatus = response.statusCode;
      response.resume();
      response.on('end', () => {
        forwardedCompleted.resolve();
        // Simulate the client losing the response after PHP completed and returned it.
        outgoing.destroy();
      });
    });
    upstream.on('error', (error) => {
      forwardedCompleted.reject(error);
      outgoing.destroy(error);
    });
    incoming.pipe(upstream);
  });
  await new Promise((resolve, reject) => {
    proxy.once('error', reject);
    proxy.listen(0, '127.0.0.1', resolve);
  });

  let clientSawDrop = false;
  const headers = {
    'Content-Type': 'application/json',
    'Idempotency-Key': key,
    'X-CSRF-Token': csrf,
    Cookie: cookieHeader(),
  };
  try {
    await request(`http://127.0.0.1:${proxy.address().port}/office/api.php?action=${action}`, {
      method: 'POST', headers, body: JSON.stringify(payload),
    });
  } catch (error) {
    clientSawDrop = ['ECONNRESET', 'EPIPE', 'UND_ERR_SOCKET'].includes(error.code)
      || /socket hang up|other side closed/i.test(error.message);
  }
  try {
    await forwarded;
  } finally {
    await new Promise((resolve) => proxy.close(resolve));
  }
  check(clientSawDrop, 'client connection was reset before receiving the committed response');
  check(forwardedStatus === 200, 'proxy received successful API response before dropping it');
}

const healthResponse = await request(new URL('/_qa_health', base));
const health = JSON.parse(healthResponse.body);
check(
  healthResponse.status === 200
    && health.ok === true
    && health.marker === marker
    && health.backend === 'sqlite'
    && path.normalize(health.session_path) === path.normalize(sessionPath)
    && path.normalize(health.sqlite) === path.normalize(fixture),
  'connected only to the QA server and dedicated fixture from this run',
);

check((await api('production_workbench')).status === 401, 'guest API denied');
const login = await api('login', { email: 'LOCAL-CNC', password: 'LocalTestOnly-2026' });
check(login.status === 200 && !login.json.require_2fa, 'local fixture employee login');
const authenticated = await api('production_workbench');
check(authenticated.status === 200, `login session preserved (status ${authenticated.status})`);
const page = await request(new URL('/office/san-xuat', base), { headers: { Cookie: cookieHeader() } });
const csrfMatch = page.body.match(/name="office-csrf" content="([^"]+)"/);
check(page.status === 200 && csrfMatch, `authenticated production page publishes CSRF token (status ${page.status}, location ${page.headers.location || 'none'})`);
const csrf = csrfMatch[1];

const scanPayload = { tool_code: 'NN-D12-010', drawing_code: 'HTTP-D005-REPLAY' };
check((await api('production_scan_create', scanPayload)).status === 403, 'scan creation rejects missing CSRF');
const scanKey = 'http-d005-scan-create-0001';
await dropFirstResponse('production_scan_create', scanPayload, csrf, scanKey);
const scanRetry = await api('production_scan_create', scanPayload, csrf, scanKey);
check(scanRetry.status === 200 && /^[a-f0-9]{64}$/.test(scanRetry.json.scan_token || ''), 'retry recovers committed scan token');
check(
  Number(scanRetry.json.expires_at) > Number(scanRetry.json.server_now)
    && Number(scanRetry.json.expires_in) > 0
    && Number(scanRetry.json.expires_in) <= 120,
  'retry reports a consistent bounded expiry',
);
const scanHash = (await import('node:crypto')).createHash('sha256').update(scanRetry.json.scan_token).digest('hex');
check(dbScalar('SELECT COUNT(*) AS count FROM tt_production_scans WHERE token_hash=?', [scanHash]) === 1, 'one scan row exists after response loss and retry');
check(dbScalar("SELECT COUNT(*) AS count FROM tt_production_requests WHERE actor_id=2 AND action='production_scan_create' AND request_key=?", [scanKey]) === 1, 'one scan idempotency record exists');

const checkoutPayload = { ...scanPayload, scan_token: scanRetry.json.scan_token };
const checkoutKey = 'http-d005-self-checkout-0001';
const checkout = await api('production_self_checkout', checkoutPayload, csrf, checkoutKey);
check(checkout.status === 200 && checkout.json.movement_id, 'scan self-checkout succeeds');
const checkoutReplay = await api('production_self_checkout', checkoutPayload, csrf, checkoutKey);
check(checkoutReplay.status === 200 && JSON.stringify(checkoutReplay.json) === JSON.stringify(checkout.json), 'checkout replay returns the committed result');
check(dbScalar('SELECT COUNT(*) AS count FROM tt_tool_movements WHERE id=?', [checkout.json.movement_id]) === 1, 'checkout replay creates one movement');
check(dbScalar("SELECT COUNT(*) AS count FROM tt_production_audit WHERE actor_id=2 AND action='production_self_checkout' AND entity_id=?", [checkout.json.movement_id]) === 1, 'checkout replay creates one audit event');
check(dbScalar("SELECT COUNT(*) AS count FROM tt_production_requests WHERE actor_id=2 AND action='production_self_checkout' AND request_key=?", [checkoutKey]) === 1, 'checkout replay creates one idempotency record');
check((await api('production_self_checkout', { ...checkoutPayload, drawing_code: 'HTTP-D005-CHANGED' }, csrf, checkoutKey)).status === 409, 'same key with changed payload conflicts');

console.log(`PASS ${checks} D005 local HTTP checks: committed TCP response loss, scan replay, checkout replay, no duplicate writes`);
