import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../public/office/production-workbench.js', import.meta.url), 'utf8');

assert.ok(source.includes("w.status==='RETURNED_REMNANT'&&Number(w.available_length_meters)<=0?'Đã cấp hết':locationLabel(w.status)"), 'zero-balance remnant is not labeled as in storage');
assert.ok(source.includes("warehouse&&w.status==='RETURNED_REMNANT'&&w.remnant_qr_code&&Number(w.available_length_meters)>0"), 'print control is limited to available remnant labels');
assert.ok(source.includes("w.status==='RETURNED_REMNANT'&&w.remnant_qr_code&&Number(w.available_length_meters)>0).map(w=>({tool_code:w.remnant_qr_code}))"), 'scanner candidates exclude exhausted remnant QR codes');

console.log('PASS 3 remnant UI assertions');
