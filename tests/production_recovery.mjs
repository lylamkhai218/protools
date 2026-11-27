import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { webcrypto } from 'node:crypto';
import { TextEncoder } from 'node:util';

const source = await readFile(new URL('../public/office/production-recovery.js', import.meta.url), 'utf8');
const workbenchSource = await readFile(new URL('../public/office/production-workbench.js', import.meta.url), 'utf8');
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
const checkoutStart = workbenchSource.indexOf("document.getElementById('issue-form').onsubmit=");
const checkoutEnd = workbenchSource.indexOf("document.getElementById('wip-form').onsubmit=", checkoutStart);
const checkoutHandler = workbenchSource.slice(checkoutStart, checkoutEnd);
const confirmedCheckout = checkoutHandler.indexOf('const result=await api(');
const clearReason = checkoutHandler.indexOf("form.elements.manual_reason.value='';", confirmedCheckout);
check(confirmedCheckout >= 0 && clearReason > confirmedCheckout, 'manual exception reason is cleared only after checkout confirmation');
const manualEntryStart = workbenchSource.indexOf("document.getElementById('manual-entry').onclick=");
const manualEntryEnd = workbenchSource.indexOf("document.getElementById('issue-form').onsubmit=", manualEntryStart);
check(workbenchSource.slice(manualEntryStart, manualEntryEnd).includes('form.elements.manual_reason.required=true'), 'manual exception still requires a reason for the next checkout');

console.log(`PASS ${assertions} production recovery assertions`);
