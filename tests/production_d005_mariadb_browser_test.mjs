/** Chromium UI recovery over isolated PHP/MariaDB using a loopback response-loss proxy. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { createServer, request as httpRequest } from 'node:http';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import path from 'node:path';

const repo = realpathSync(path.resolve('.'));
const base = new URL(process.env.TTVINA_QA_HTTP_BASE || '');
assert.equal(base.protocol, 'http:');
assert.equal(base.hostname, '127.0.0.1', 'PHP backend must be loopback only');
assert.equal(process.env.TTVINA_QA_HTTP_BACKEND, 'mariadb');
assert.equal(process.env.TTVINA_TEST_SQLITE || '', '', 'browser test must not fall back to SQLite');
assert.equal(process.env.DB_HOST, '127.0.0.1');
assert.equal(process.env.DB_NAME, process.env.TTVINA_MARIADB_TEST_DATABASE);

const dataDir = realpathSync(process.env.TTVINA_MARIADB_TEST_DATADIR || '');
const runRoot = path.dirname(dataDir);
assert.equal(path.dirname(runRoot), path.join(repo, 'scratch'));
assert.equal(path.basename(dataDir), 'data');
assert.match(path.basename(runRoot), /^mariadb-qa-[a-f0-9]{12}$/);
const profile = path.resolve(process.env.TTVINA_QA_BROWSER_PROFILE || '');
assert.equal(path.dirname(profile), runRoot, 'Chrome profile must be inside the run-owned QA directory');
assert.equal(path.basename(profile), 'chrome-profile');
assert.equal(existsSync(profile), false, 'refusing to reuse a browser profile');

const chrome = realpathSync(process.env.TTVINA_QA_CHROME_BIN || '');
const php = realpathSync(process.env.TTVINA_QA_PHP_BIN || '');
const helper = path.join(repo, 'tests', 'production_mariadb_http_assert.php');
const WebSocketClient = globalThis.WebSocket;
assert.equal(typeof WebSocketClient, 'function', 'Chromium CDP runner requires Node with built-in WebSocket support');
assert.ok(existsSync(chrome) && existsSync(php));
const proxyRecords = [];
const firstDroppedKeys = new Set();
let checks = 0;

function check(value, message) {
  assert.ok(value, message);
  checks += 1;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function databaseAssertion(...args) {
  const result = spawnSync(php, [helper, ...args.map(String)], {
    cwd: repo, env: process.env, encoding: 'utf8', timeout: 15000,
  });
  assert.equal(result.error, undefined, 'isolated PHP assertion helper did not start');
  assert.equal(result.status, 0, 'isolated MariaDB assertion failed: ' + (result.stderr || result.stdout));
  const parsed = JSON.parse(result.stdout.trim());
  check(parsed.ok === true, 'MariaDB helper confirms browser operation invariants');
  return parsed;
}

const hopByHop = new Set(['connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailer', 'transfer-encoding', 'upgrade']);
const proxy = createServer((incoming, outgoing) => {
  const chunks = [];
  let size = 0;
  incoming.on('data', (chunk) => {
    size += chunk.length;
    if (size > 1024 * 1024) {
      incoming.destroy(new Error('QA proxy request exceeded its 1 MiB test limit'));
      outgoing.destroy();
      return;
    }
    chunks.push(chunk);
  });
  incoming.on('end', () => {
    if (outgoing.destroyed) return;
    let target;
    try {
      target = new URL(incoming.url || '/', base);
      assert.equal(target.origin, base.origin, 'proxy may only forward to configured loopback PHP');
      assert.equal(target.hostname, '127.0.0.1');
    } catch (_) {
      outgoing.writeHead(403, { 'content-type': 'application/json' });
      outgoing.end(JSON.stringify({ ok: false }));
      return;
    }
    const body = Buffer.concat(chunks);
    const action = target.searchParams.get('action') || '';
    const key = String(incoming.headers['idempotency-key'] || '');
    const requestBody = body.toString('utf8');
    let payload = null;
    try { payload = requestBody ? JSON.parse(requestBody) : null; } catch (_) {}
    const shouldDrop = incoming.method === 'POST'
      && target.pathname === '/office/api.php'
      && action === 'production_scan_create'
      && key.length > 0
      && !firstDroppedKeys.has(key);
    const headers = {};
    for (const [name, value] of Object.entries(incoming.headers)) {
      if (name !== 'host' && !hopByHop.has(name)) headers[name] = value;
    }
    headers.host = base.host;
    headers['content-length'] = String(body.length);
    const upstream = httpRequest(target, { method: incoming.method, headers, timeout: 15000 }, (response) => {
      const responseChunks = [];
      response.on('data', (chunk) => responseChunks.push(chunk));
      response.on('end', () => {
        const responseBody = Buffer.concat(responseChunks).toString('utf8');
        const record = { method: incoming.method, action, key, requestBody, payload, status: response.statusCode, responseBody, clientStatus: response.statusCode, dropped: false };
        proxyRecords.push(record);
        let result = null;
        try { result = JSON.parse(responseBody); } catch (_) {}
        if (shouldDrop && response.statusCode === 200 && result?.ok === true && result?.scan_token) {
          firstDroppedKeys.add(key);
          record.dropped = true;
          // A real socket reset can be transparently retried by Chromium before
          // fetch exposes the failure. Return a gateway error after commit so
          // the UI must retain and explicitly replay the original operation.
          record.clientStatus = 502;
          outgoing.writeHead(502, { 'content-type': 'application/json', 'cache-control': 'no-store' });
          outgoing.end(JSON.stringify({ ok: false, error: 'QA injected response loss after commit' }));
          return;
        }
        if (outgoing.destroyed) return;
        const responseHeaders = {};
        for (const [name, value] of Object.entries(response.headers)) {
          if (!hopByHop.has(name)) responseHeaders[name] = value;
        }
        outgoing.writeHead(response.statusCode || 502, responseHeaders);
        outgoing.end(responseBody);
      });
    });
    upstream.on('timeout', () => upstream.destroy(new Error('QA PHP upstream timed out')));
    upstream.on('error', () => {
      if (outgoing.destroyed) return;
      outgoing.writeHead(502, { 'content-type': 'application/json' });
      outgoing.end(JSON.stringify({ ok: false, error: 'QA upstream unavailable' }));
    });
    if (body.length) upstream.write(body);
    upstream.end();
  });
});

await new Promise((resolve, reject) => {
  proxy.once('error', reject);
  proxy.listen(0, '127.0.0.1', resolve);
});
const browserOrigin = 'http://127.0.0.1:' + proxy.address().port;
mkdirSync(profile, { recursive: false });

let devToolsUrl = '';
const args = [
  '--headless=new', '--disable-gpu', '--disable-background-networking', '--disable-extensions',
  '--no-first-run', '--no-default-browser-check', '--remote-debugging-address=127.0.0.1',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, '--window-size=1280,1000',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', 'about:blank',
];
const browserEnv = {};
for (const name of ['PATH', 'SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'LOCALAPPDATA', 'APPDATA', 'USERPROFILE']) {
  if (process.env[name]) browserEnv[name] = process.env[name];
}
const browser = spawn(chrome, args, { stdio: 'ignore', env: browserEnv, windowsHide: true });
let cdp = null;

async function getDevToolsPage(timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = '';
  while (Date.now() < deadline) {
    if (browser.exitCode !== null) throw new Error('Chromium exited before exposing DevTools');
    try {
      if (!devToolsUrl) {
        const activePort = readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0];
        const port = Number(activePort);
        if (Number.isInteger(port) && port > 0 && port < 65536) devToolsUrl = 'http://127.0.0.1:' + port;
      }
      if (!devToolsUrl) { await sleep(100); continue; }
      const response = await fetch(devToolsUrl + '/json/list');
      if (response.ok) {
        const targets = await response.json();
        const page = targets.find((item) => item.type === 'page' && item.webSocketDebuggerUrl);
        if (page) return page;
      }
    } catch (error) { lastError = error.message; }
    await sleep(100);
  }
  throw new Error('Chromium DevTools page did not become ready: ' + lastError);
}

function connectCdp(url) {
  const socket = new WebSocketClient(url);
  const pending = new Map();
  let nextId = 0;
  socket.addEventListener('message', (event) => {
    let message;
    try { message = JSON.parse(String(event.data)); } catch (_) { return; }
    if (!message.id || !pending.has(message.id)) return;
    const call = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) call.reject(new Error(message.error.message || 'CDP command failed'));
    else call.resolve(message.result || {});
  });
  return new Promise((resolve, reject) => {
    socket.addEventListener('open', () => resolve({
      socket,
      send(method, params = {}) {
        const id = ++nextId;
        return new Promise((resolveCall, rejectCall) => {
          pending.set(id, { resolve: resolveCall, reject: rejectCall });
          socket.send(JSON.stringify({ id, method, params }));
        });
      },
      close() { try { socket.close(); } catch (_) {} },
    }), { once: true });
    socket.addEventListener('error', () => reject(new Error('Could not connect to Chromium DevTools')), { once: true });
  });
}

async function evaluate(expression) {
  const result = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
  if (result.exceptionDetails) throw new Error('Browser expression failed: ' + (result.exceptionDetails.text || 'runtime exception'));
  return result.result?.value;
}

async function waitForValue(expression, predicate, label, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  let last;
  while (Date.now() < deadline) {
    try {
      last = await evaluate(expression);
      if (predicate(last)) return last;
    } catch (_) {}
    await sleep(100);
  }
  let browserErrors = [];
  try { browserErrors = await evaluate('window.__qaErrors || []'); } catch (_) {}
  const apiEvidence = actionRecords('production_workbench').map((item) => ({ status: item.status, body: item.responseBody.slice(0, 500) }));
  throw new Error('Timed out waiting for ' + label + (last === undefined ? '' : ': ' + JSON.stringify(last))
    + '; browser errors=' + JSON.stringify(browserErrors) + '; workbench API=' + JSON.stringify(apiEvidence));
}

async function click(selector) {
  const document = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
  const found = await cdp.send('DOM.querySelector', { nodeId: document.root.nodeId, selector });
  assert.ok(found.nodeId, 'browser control exists: ' + selector);
  const model = await cdp.send('DOM.getBoxModel', { nodeId: found.nodeId });
  const quad = model.model.content;
  const x = (quad[0] + quad[2] + quad[4] + quad[6]) / 4;
  const y = (quad[1] + quad[3] + quad[5] + quad[7]) / 4;
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

function actionRecords(action, key) {
  return proxyRecords.filter((item) => item.action === action && (!key || item.key === key));
}

try {
  const page = await getDevToolsPage();
  cdp = await connectCdp(page.webSocketDebuggerUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('DOM.enable');
  await cdp.send('Network.enable');
  const clockSource = [
    '(() => {',
    '  window.__qaErrors = [];',
    '  window.addEventListener("error", (event) => window.__qaErrors.push(String(event.error?.stack || event.message || event.error || "window error")));',
    '  window.addEventListener("unhandledrejection", (event) => window.__qaErrors.push(String(event.reason?.stack || event.reason || "unhandled rejection")));',
    '  const NativeDate = Date;',
    '  Object.defineProperty(window, "__qaClockOffsetMs", { value: 86400000, writable: true });',
    '  function SkewedDate(...args) {',
    '    if (new.target) return args.length ? new NativeDate(...args) : new NativeDate(NativeDate.now() + window.__qaClockOffsetMs);',
    '    return NativeDate().toString();',
    '  }',
    '  SkewedDate.prototype = NativeDate.prototype;',
    '  SkewedDate.now = () => NativeDate.now() + window.__qaClockOffsetMs;',
    '  Object.setPrototypeOf(SkewedDate, NativeDate);',
    '  Object.defineProperty(window, "Date", { value: SkewedDate, writable: false, configurable: false });',
    '})();',
  ].join('\n');
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: clockSource });
  await cdp.send('Page.navigate', { url: browserOrigin + '/office/' });
  await waitForValue(
    '(() => !!document.querySelector("#login-form") && !!document.querySelector("#login-email"))()',
    (value) => value === true,
    'Office login form',
  );
  await evaluate("(() => { document.getElementById('login-email').value = 'cnc@example.invalid'; document.getElementById('login-email').dispatchEvent(new Event('input', { bubbles: true })); document.getElementById('login-password').value = 'LocalTestOnly-2026'; document.getElementById('login-password').dispatchEvent(new Event('input', { bubbles: true })); })()");
  await click('#login-form button[type="submit"]');
  await waitForValue(
    '(async () => { try { const r = await fetch("/office/api.php?action=production_workbench", { cache: "no-store" }); const j = await r.json(); return { status: r.status, role: j.role }; } catch (e) { return { error: String(e) }; } })()',
    (value) => value?.status === 200 && value?.role === 'CNC',
    'authenticated synthetic CNC browser session',
  );
  check(true, 'synthetic CNC login completed through the Office login form without 2FA');
  await waitForValue(
    'location.pathname',
    (value) => value === '/office/san-xuat',
    'Office login redirect into the CNC workbench',
  );
  await waitForValue(
    '(() => ({ role: document.body?.dataset.role, issue: document.getElementById("issue-section")?.hidden, tool: !!document.querySelector("#issue-form [name=tool_code]"), passwordChange: document.body?.dataset.passwordChange, notice: document.getElementById("notice")?.textContent || "", connection: document.getElementById("connection-state")?.textContent || "", scanner: typeof window.TTVinaScanner, recovery: typeof window.TTVinaProductionRecovery, errors: window.__qaErrors || [] }))()',
    (value) => value?.role === 'CNC' && value?.issue === false && value?.tool === true && value?.notice.includes('Dữ liệu đã tải'),
    'CNC workbench initialization and data load',
  );
  await evaluate("(() => { window.__qaScannerFixtureCalls = 0; window.TTVinaScanner.open = async (callback, tools) => { window.__qaScannerFixtureCalls += 1; const tool = (tools || []).find((item) => item.tool_code === window.__qaFixtureToolCode); if (!tool) throw new Error('Synthetic browser tool missing'); await callback(tool, null); }; window.TTVinaScanner.stop = async () => {}; return true; })()");
  check(await evaluate('document.body.dataset.role') === 'CNC', 'browser renders CNC role workbench');

  async function runClockCase(offsetMs, toolId, toolCode, drawing) {
    const label = offsetMs > 0 ? '+24h' : '-24h';
    await evaluate('(() => { window.__qaFixtureToolCode = ' + JSON.stringify(toolCode) + '; window.__qaClockOffsetMs = ' + offsetMs + '; return Date.now(); })()');
    const measuredOffset = Number(await evaluate('Date.now() - performance.timeOrigin - performance.now()'));
    check(Math.abs(measuredOffset - offsetMs) < 5000, 'browser clock offset active at ' + label);
    await evaluate('(() => { const input = document.querySelector("#issue-form [name=drawing_code]"); input.value = '
      + JSON.stringify(drawing) + '; input.dispatchEvent(new Event("input", { bubbles: true })); })()');
    await click('#open-scanner');
    const pendingUi = await waitForValue(
      '(() => { const state=document.getElementById("connection-state"); const retry=document.getElementById("retry-pending-write"); const tool=document.querySelector("#issue-form [name=tool_code]"); return { uncertain: state?.dataset.state === "uncertain", retryVisible: !!retry && !retry.hidden, toolCode: tool?.value || "" }; })()',
      (value) => value?.uncertain === true && value?.retryVisible === true,
      'uncertain UI state and explicit retry button at ' + label,
    );
    check(pendingUi.toolCode === '', 'unconfirmed scan is not applied to the form at ' + label);
    const dropped = proxyRecords.filter((item) => item.action === 'production_scan_create' && item.payload?.tool_code === toolCode && item.dropped);
    check(dropped.length === 1 && dropped[0].status === 200 && dropped[0].clientStatus === 502, 'upstream committed 200 became gateway failure before reaching the app at ' + label);
    const initial = dropped[0];
    const initialJson = JSON.parse(initial.responseBody);
    check(initialJson.ok === true && typeof initialJson.scan_token === 'string', 'valid scan committed before response drop at ' + label);
    check(/^[a-f0-9]{48}$/.test(initial.key), 'browser generated a 48-hex idempotency key at ' + label);
    const tokenHash = createHash('sha256').update(initialJson.scan_token).digest('hex');
    const pendingDb = databaseAssertion('browser-pending', tokenHash, drawing, toolId, initial.key);
    check(pendingDb.scan.consumed_at === null && pendingDb.movement_count === 0 && pendingDb.audit_count === 0, 'DB confirms no checkout side effects before retry at ' + label);

    await click('#retry-pending-write');
    await waitForValue(
      '(() => { const retry=document.getElementById("retry-pending-write"); const notice=document.getElementById("notice")?.textContent || ""; const tool=document.querySelector("#issue-form [name=tool_code]"); return { retryHidden: !retry || retry.hidden, notice, toolCode: tool?.value || "", readOnly: !!tool?.readOnly }; })()',
      (value) => value?.retryHidden === true && value?.toolCode === toolCode && value?.readOnly === true && value?.notice.includes('Đã đọc mã, chưa cấp dao'),
      'replayed scan confirmation at ' + label,
    );
    const scanAttempts = actionRecords('production_scan_create', initial.key);
    check(scanAttempts.length === 2 && scanAttempts[0].dropped && scanAttempts[1].status === 200, 'one explicit UI replay followed response loss at ' + label);
    check(scanAttempts[0].requestBody === scanAttempts[1].requestBody && scanAttempts[0].key === scanAttempts[1].key, 'replay reused exact payload and Idempotency-Key at ' + label);
    const replayJson = JSON.parse(scanAttempts[1].responseBody);
    check(replayJson.scan_token === initialJson.scan_token && replayJson.expires_at === initialJson.expires_at, 'server replay returned original token and absolute expiry at ' + label);
    check(Number.isSafeInteger(replayJson.server_now) && replayJson.expires_at - replayJson.server_now === replayJson.expires_in && replayJson.expires_in > 0, 'server replay refreshed a valid remaining deadline at ' + label);

    await click('#issue-submit');
    const completed = await waitForValue(
      '(() => { const notice=document.getElementById("notice")?.textContent || ""; const movements=document.getElementById("movements")?.innerText || ""; const tool=document.querySelector("#issue-form [name=tool_code]"); return { notice, movements, toolCode: tool?.value || "" }; })()',
      (value) => value?.notice.includes('ghi nhận cấp dao') && value?.movements.includes(toolCode) && value?.toolCode === '',
      'checkout success and refreshed movement list at ' + label,
    );
    check(completed.movements.includes(drawing), 'refreshed workbench shows fixture drawing at ' + label);
    const checkoutAttempts = proxyRecords.filter((item) => item.action === 'production_self_checkout' && item.payload?.tool_code === toolCode && item.payload?.drawing_code === drawing);
    check(checkoutAttempts.length === 1 && checkoutAttempts[0].status === 200, 'one successful UI self-checkout at ' + label);
    const checkout = JSON.parse(checkoutAttempts[0].responseBody);
    check(checkout.ok === true && Number.isInteger(Number(checkout.movement_id)) && checkoutAttempts[0].payload?.scan_token === initialJson.scan_token, 'checkout used replayed scan token and returned movement ID at ' + label);
    check(/^[a-f0-9]{48}$/.test(checkoutAttempts[0].key) && checkoutAttempts[0].key !== initial.key, 'checkout uses a distinct idempotency key at ' + label);
    const finalDb = databaseAssertion('browser-final', tokenHash, drawing, toolId, initial.key, checkoutAttempts[0].key, checkout.movement_id);
    check(finalDb.operation_scan_count === 1 && finalDb.scan_request_count === 1 && finalDb.checkout_request_count === 1, 'DB contains one scan and one checkout request at ' + label);
    check(finalDb.movement_count === 1 && finalDb.active_movement_count === 1 && finalDb.audit_count === 1 && finalDb.movement_id === Number(checkout.movement_id), 'DB contains one active movement and matching audit at ' + label);
    check(finalDb.tool.current_location === 'CNC_SHOP' && Number(finalDb.tool.total_uses) === 1, 'DB tool location and usage incremented once at ' + label);
  }

  await runClockCase(86400000, 3, 'D005-BROWSER-003', 'HTTP-D005-BROWSER-POS');
  await runClockCase(-86400000, 4, 'D005-BROWSER-004', 'HTTP-D005-BROWSER-NEG');
  check(await evaluate('window.__qaScannerFixtureCalls') === 2, 'two synthetic scanner results used; camera/OCR not exercised');
  check(firstDroppedKeys.size === 2, 'proxy injected one committed response loss for each clock case');
  check(actionRecords('production_scan_create').length === 4, 'two scans each used one request and one explicit replay');
  console.log('PASS D005 browser UI: Chromium/PHP 8.2/MariaDB 10.6.23; offsets +24h/-24h; post-commit 502s 2; explicit exact retries 2; single movements/audits verified; checks ' + checks);
} finally {
  if (cdp?.socket?.readyState === WebSocketClient.OPEN) {
    try { await Promise.race([cdp.send('Browser.close'), sleep(2000)]); } catch (_) {}
    cdp.close();
  }
  if (typeof proxy.closeAllConnections === 'function') proxy.closeAllConnections();
  try { await new Promise((resolve) => proxy.close(resolve)); } catch (_) {}
  if (browser.exitCode === null) {
    try { await Promise.race([once(browser, 'exit'), sleep(6000)]); } catch (_) {}
  }
  if (browser.exitCode === null && browser.signalCode === null) {
    try { browser.kill(); } catch (_) {}
    try { await Promise.race([once(browser, 'exit'), sleep(3000)]); } catch (_) {}
  }
  if (browser.exitCode === null && browser.signalCode === null && browser.pid) {
    try {
      spawnSync('taskkill.exe', ['/PID', String(browser.pid), '/T', '/F'], { encoding: 'utf8', timeout: 5000, windowsHide: true });
      await Promise.race([once(browser, 'exit'), sleep(3000)]);
    } catch (_) {}
  }
  if (browser.exitCode === null && browser.signalCode === null) {
    try { writeFileSync(path.join(profile, 'cleanup-failed.txt'), 'Chromium did not exit; preserve this QA run. PID=' + browser.pid); } catch (_) {}
    console.error('FAIL Chromium did not exit; preserve browser profile and QA directory; pid=' + browser.pid);
    process.exitCode = 1;
  }
}
