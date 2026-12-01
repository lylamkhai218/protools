import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { webcrypto } from 'node:crypto';
import { TextEncoder } from 'node:util';

const source = await readFile(new URL('../public/office/production-recovery.js', import.meta.url), 'utf8');
const workbenchSource = await readFile(new URL('../public/office/production-workbench.js', import.meta.url), 'utf8');
const pageSource = await readFile(new URL('../public/office/production_page.php', import.meta.url), 'utf8');
const apiStart = workbenchSource.indexOf('  async function api(');
const apiEnd = workbenchSource.indexOf('  const cell =', apiStart);
assert.ok(apiStart >= 0 && apiEnd > apiStart, 'workbench API function can be isolated for integration regression checks');
const apiSource = workbenchSource.slice(apiStart, apiEnd);
const retryStart = workbenchSource.indexOf("    document.getElementById('retry-pending-write').onclick=async()=>{");
const retryEnd = workbenchSource.indexOf("    document.getElementById('logout').onclick=", retryStart);
assert.ok(retryStart >= 0 && retryEnd > retryStart, 'workbench retry click handler can be isolated for integration regression checks');
const retrySource = workbenchSource.slice(retryStart, retryEnd);
const values = new Map();
const storage = {
  getItem(key) { return values.has(key) ? values.get(key) : null; },
  setItem(key, value) { values.set(key, String(value)); },
  removeItem(key) { values.delete(key); }
};
function loadRecovery() {
  const window = { crypto: webcrypto, sessionStorage: storage };
  runInNewContext(source, { window, TextEncoder, Uint8Array, Number, JSON, Array, Error, RegExp });
  return window.TTVinaProductionRecovery;
}

let assertions = 0;
function check(condition, message) { assert.ok(condition, message); assertions++; }
const payload = { tool_code: 'DR-D8-01', drawing_code: 'DWG-01' };
const recovery = loadRecovery();
const first = await recovery.prepare('production_tool_checkout', payload, 17);
check(!first.reused && first.persisted && /^[a-f0-9]{48}$/.test(first.key), 'first request has persistent random key');
const stored = JSON.parse(values.values().next().value);
check(!('tool_code' in stored) && !('drawing_code' in stored), 'raw business payload is not stored');
const replay = await recovery.prepare('production_tool_checkout', payload, 17);
check(replay.reused && replay.key === first.key, 'identical request reuses idempotency key');
await assert.rejects(() => recovery.prepare('production_tool_checkout', { ...payload, drawing_code: 'DWG-02' }, 17), error => error.code === 'UNRESOLVED_WRITE');
assertions++;
await assert.rejects(() => recovery.prepare('production_tool_checkout', payload, 18), error => error.code === 'UNRESOLVED_WRITE');
assertions++;
const afterReload = loadRecovery();
const recovered = await afterReload.prepare('production_tool_checkout', payload, 17);
check(recovered.key === first.key && recovered.reused, 'pending key survives same-tab reload');
afterReload.clear(first.key);
check(afterReload.getPending() === null && values.size === 0, 'confirmed result clears pending marker');
const scanPayload = { tool_code: 'DR-D8-01', drawing_code: 'DWG-01', evidence: 'data:image/jpeg;base64,PRIVATE' };
const scanRequest = await afterReload.prepare('production_scan_create', scanPayload, 17);
await afterReload.retainReplay('production_scan_create', scanPayload, 17, {});
const scanRetry = await afterReload.prepare('production_scan_create', scanPayload, 17);
check(scanRetry.reused && scanRetry.key === scanRequest.key, 'exact scan retry reuses the original idempotency key');
const memoryReplay = afterReload.getReplay();
check(memoryReplay?.action === 'production_scan_create' && memoryReplay.payload.evidence.includes('PRIVATE'), 'exact ambiguous scan payload remains available in memory for a user-triggered replay');
check(!JSON.stringify([...values.values()]).includes('PRIVATE'), 'photo evidence is never copied into sessionStorage');
const reloadWithoutPayload = loadRecovery();
check(reloadWithoutPayload.getReplay() === null, 'sensitive replay payload is not restored after a page reload');
reloadWithoutPayload.clear(scanRequest.key);
afterReload.clear(scanRequest.key);
const next = await afterReload.prepare('production_tool_checkout', { ...payload, drawing_code: 'DWG-02' }, 17);
check(next.key !== first.key && !next.reused, 'new request gets a new key after resolution');

let parsedUnauthorizedBody = false;
const expiredSession = await afterReload.decodeResponse({ status: 401, async json() { parsedUnauthorizedBody = true; throw new Error('HTML login page'); } });
check(expiredSession.kind === 'session' && !parsedUnauthorizedBody, '401 is classified before parsing a non-JSON body');
const validResponse = await afterReload.decodeResponse({ status: 200, async json() { return { ok: true, value: 1 }; } });
check(validResponse.kind === 'json' && validResponse.body.ok === true, 'valid API JSON body is preserved');
const malformedResponse = await afterReload.decodeResponse({ status: 200, async json() { throw new Error('invalid JSON'); } });
check(malformedResponse.kind === 'invalid' && malformedResponse.error instanceof Error, 'invalid JSON is classified without throwing');
const scalarResponse = await afterReload.decodeResponse({ status: 200, async json() { return null; } });
check(scalarResponse.kind === 'invalid', 'non-object API body is rejected');
const sessionBranch = workbenchSource.indexOf("if(decoded.kind==='session')");
const invalidBodyBranch = workbenchSource.indexOf("if(decoded.kind!=='json')");
check(workbenchSource.includes('recovery.decodeResponse(response)'), 'workbench uses the tested response decoder');
check(sessionBranch >= 0 && invalidBodyBranch > sessionBranch, 'expired-session handling runs before generic invalid-body handling');
check(/id="retry-pending-write"/.test(pageSource), 'the Office page exposes an explicit retry control for ambiguous writes');
check(workbenchSource.includes('recovery.retainReplay') && workbenchSource.includes('recovery.getReplay'), 'the workbench stages and reads an in-memory retry only after uncertain writes');
check(workbenchSource.includes("api('production_scan_create',payload,{},applyScanResult)"), 'retrying scan creation reuses its exact request and restores the scan confirmation state');
check(workbenchSource.includes('scan=createScanState(result,tool.tool_code,drawing,requestStartedAt)'), 'scan creation and retry share the server-expiry validator');
check(workbenchSource.includes('if(!scanMatches(scan,p))throw new Error('), 'checkout enforces the fixed server expiry and exact scan identity');
check(workbenchSource.includes('api(pending.action,pending.payload,pending.parameters,onResolved)'), 'the retry control resends the exact payload and request parameters');
check(workbenchSource.includes('replayInFlight=true;updateRetryPendingButton()'), 'the retry control disables itself while a replay is in flight');
check(workbenchSource.includes('không tải lại hoặc đóng tab'), 'the user is warned that the in-memory scan payload is lost on reload or tab close');
const scannerStart = workbenchSource.indexOf("document.getElementById('open-scanner').onclick=");
const scannerEnd = workbenchSource.indexOf("document.getElementById('manual-entry').onclick=", scannerStart);
check(workbenchSource.slice(scannerStart, scannerEnd).includes('if(unresolved)'), 'a new scan is blocked while an ambiguous write remains unresolved');
const checkoutStart = workbenchSource.indexOf("document.getElementById('issue-form').onsubmit=");
const checkoutEnd = workbenchSource.indexOf("document.getElementById('wip-form').onsubmit=", checkoutStart);
const checkoutHandler = workbenchSource.slice(checkoutStart, checkoutEnd);
const confirmedCheckout = checkoutHandler.indexOf('const result=await api(');
const clearReason = checkoutHandler.indexOf("form.elements.manual_reason.value='';", confirmedCheckout);
check(confirmedCheckout >= 0 && clearReason > confirmedCheckout, 'manual exception reason is cleared only after checkout confirmation');
const manualEntryStart = workbenchSource.indexOf("document.getElementById('manual-entry').onclick=");
const manualEntryEnd = workbenchSource.indexOf("document.getElementById('issue-form').onsubmit=", manualEntryStart);
check(workbenchSource.slice(manualEntryStart, manualEntryEnd).includes('form.elements.manual_reason.required=true'), 'manual exception still requires a reason for the next checkout');

const scanHelperStart = workbenchSource.indexOf('  const createScanState =');
const scanHelperEnd = workbenchSource.indexOf('  const notice =', scanHelperStart);
assert.ok(scanHelperStart >= 0 && scanHelperEnd > scanHelperStart, 'scan validity helpers can be isolated for fake-clock regression checks');
let clockNow = 0;
let wallClockNow = 0;
class SkewedDate extends Date { static now() { return wallClockNow; } }
const expiryWindow = {};
runInNewContext(`(()=>{${workbenchSource.slice(scanHelperStart, scanHelperEnd)}window.createScanState=createScanState;window.scanMatches=scanMatches;window.readWallClock=()=>Date.now();})()`, {
  window: expiryWindow,
  Date: SkewedDate,
  performance: { now: () => clockNow },
  Number,
  Error
});
const serverNow = 1_700_000_000;
const expiresAt = serverNow + 60;
wallClockNow = (serverNow + 86_400) * 1000;
const originalScanState = expiryWindow.createScanState({ scan_token: 'fixed-token', expires_at: expiresAt, server_now: serverNow, expires_in: 60 }, 'NN-D12-011', 'DWG-01', clockNow, clockNow + 1000);
check(expiryWindow.readWallClock() === wallClockNow, 'fake workstation wall clock can be set independently of the monotonic timer');
wallClockNow = (serverNow - 86_400) * 1000;
clockNow = 20_000;
const replayedScanState = expiryWindow.createScanState({ scan_token: 'fixed-token', expires_at: expiresAt, server_now: serverNow + 20, expires_in: 40 }, 'NN-D12-011', 'DWG-01', clockNow, clockNow + 1000);
check(replayedScanState.expires === originalScanState.expires && expiryWindow.scanMatches(replayedScanState, { tool_code: 'NN-D12-011', drawing_code: 'DWG-01' }), 'valid replay retains its server deadline despite a 24-hour backward workstation clock skew');
wallClockNow = (serverNow + 86_400) * 1000;
check(expiryWindow.scanMatches(replayedScanState, { tool_code: 'NN-D12-011', drawing_code: 'DWG-01' }), '24-hour forward workstation clock skew does not invalidate a scan before its monotonic server deadline');
clockNow = originalScanState.expires;
check(!expiryWindow.scanMatches(replayedScanState, { tool_code: 'NN-D12-011', drawing_code: 'DWG-01' }), 'checkout validity ends exactly at the server expiry instant');
for (const invalidExpiry of [undefined, 'not-a-time', expiresAt - 1]) {
  let rejected = false;
  try { expiryWindow.createScanState({ scan_token: 'invalid-token', expires_at: invalidExpiry, server_now: serverNow, expires_in: 60 }, 'NN-D12-011', 'DWG-01', clockNow, clockNow); } catch { rejected = true; }
  check(rejected, `missing, malformed, and expired server deadlines fail closed (${String(invalidExpiry)})`);
}
for (const invalidRemaining of [undefined, 0, 'not-seconds']) {
  let rejected = false;
  try { expiryWindow.createScanState({ scan_token: 'invalid-token', expires_at: expiresAt, server_now: serverNow, expires_in: invalidRemaining }, 'NN-D12-011', 'DWG-01', 0, 0); } catch { rejected = true; }
  check(rejected, `missing, zero, and malformed remaining lifetime fail closed (${String(invalidRemaining)})`);
}

async function verifyAmbiguousScanReplay(failureMode) {
  const localValues = new Map();
  const localStorage = {
    getItem(key) { return localValues.has(key) ? localValues.get(key) : null; },
    setItem(key, value) { localValues.set(key, String(value)); },
    removeItem(key) { localValues.delete(key); }
  };
  const localWindow = { crypto: webcrypto, sessionStorage: localStorage, addEventListener() {} };
  runInNewContext(source, { window: localWindow, TextEncoder, Uint8Array, Number, JSON, Array, Error, RegExp });
  const localRecovery = localWindow.TTVinaProductionRecovery;
  const domNodes = new Map([
    ['connection-state', { dataset: {}, textContent: '', hidden: true }],
    ['retry-pending-write', { hidden: true, disabled: false, onclick: null }],
    ['notice', { textContent: '', className: '' }]
  ]);
  const document = { getElementById(id) { return domNodes.get(id) || null; } };
  const calls = [];
  const resolved = [];
  let logicalCommits = 0;
  let disabledDuringRetry = false;
  const committedAt = Math.floor(Date.now() / 1000);
  const committedResult = { ok: true, scan_token: `scan-${failureMode}`, expires_at: committedAt + 120, server_now: committedAt, expires_in: 120 };
  const fetch = async (url, options) => {
    calls.push({ url, options });
    if (calls.length === 1) {
      logicalCommits++;
      if (failureMode === 'network') throw new Error('response lost after commit');
      if (failureMode === 'malformed') return { status: 200, async json() { throw new Error('invalid response body'); } };
      return { status: 503, async json() { return { ok: false, error: 'gateway timeout after commit' }; } };
    }
    disabledDuringRetry = domNodes.get('retry-pending-write').disabled;
    if (failureMode === 'expired-replay') return { status: 409, async json() { return { ok: false, error: 'Phiên quét đã hết hạn. Hãy quét lại tem.' }; } };
    return { status: 200, async json() { return committedResult; } };
  };
  const harness = workbenchSource.slice(0, apiStart) + apiSource + retrySource + `
    state={user_id:17};
    window.callApi=api;
    window.callRetry=()=>retryPendingButton.onclick();
  })();
  `;
  runInNewContext(harness, { window: localWindow, document, navigator: { onLine: true }, performance: { now: () => 500 }, fetch, URLSearchParams });
  const scan = { tool_code: 'DR-D8-01', drawing_code: 'DWG-01', evidence: `data:image/jpeg;base64,${failureMode}` };
  const applyResult = result => { resolved.push(result); domNodes.get('notice').textContent = 'Scan result restored'; };
  await assert.rejects(() => localWindow.callApi('production_scan_create', scan, {}, applyResult));
  const pending = localRecovery.getReplay();
  check(!!pending, `${failureMode}: ambiguous result retains the original scan payload in tab memory`);
  const retryButton = domNodes.get('retry-pending-write');
  const warning = domNodes.get('connection-state').textContent;
  check(!retryButton.hidden && warning.includes('không tải lại hoặc đóng tab'), `${failureMode}: actual workbench handler exposes the retry and explains payload lifetime`);
  await localWindow.callRetry();
  check(disabledDuringRetry, `${failureMode}: actual retry handler disables the control while the request is in flight`);
  check(logicalCommits === 1, `${failureMode}: retry resolves the committed request without a second logical mutation`);
  check(calls.length === 2 && calls[0].options.headers['Idempotency-Key'] === calls[1].options.headers['Idempotency-Key'], `${failureMode}: retry sends the original idempotency key`);
  check(calls[0].options.body === calls[1].options.body, `${failureMode}: retry sends the byte-identical request body`);
  if (failureMode === 'expired-replay') {
    check(retryButton.hidden && localRecovery.getPending() === null && resolved.length === 0 && domNodes.get('notice').textContent.includes('quét lại tem'), 'expired replay clears its marker and never restores a scan confirmation');
  } else {
    check(retryButton.hidden && localRecovery.getPending() === null && resolved.length === 1 && resolved[0].scan_token === committedResult.scan_token, `${failureMode}: confirmed replay hides control, clears marker and restores scan confirmation`);
  }
}

for (const mode of ['network', 'malformed', 'http-5xx', 'expired-replay']) await verifyAmbiguousScanReplay(mode);

console.log(`PASS ${assertions} production recovery assertions`);
