import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { webcrypto } from 'node:crypto';
import { TextEncoder } from 'node:util';

const source = await readFile(new URL('../public/office/production-recovery.js', import.meta.url), 'utf8');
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

console.log(`PASS ${assertions} production recovery assertions`);
