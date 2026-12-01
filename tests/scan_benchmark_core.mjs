import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../public/office/san-xuat/test/scan-benchmark-core.js', import.meta.url), 'utf8');
const window = {};
runInNewContext(source, { window });
const benchmark = window.TTVinaScanBenchmark;
assert.ok(benchmark, 'benchmark helpers are exposed without DOM or network dependencies');

function createRecord(input, rows, now) {
  return benchmark.createRecord({
    device: 'iPhone 13',
    browser: 'Safari 18',
    orientation: 'horizontal',
    verifiedBy: 'QA-01;WH-01',
    ...input
  }, rows, now);
}

const firstInput = {
  sampleId: 'BOX-01',
  expectedCode: 'RSDN1203MO',
  detectedCode: 'RSDN1203MO',
  lighting: 'normal',
  outcome: 'correct',
  elapsedMs: 2400,
  frameCount: 3
};
const first = createRecord(firstInput, [], new Date('2026-11-28T01:00:00.000Z'));
assert.equal(first.retries, 0);
assert.equal(benchmark.nextAttemptNumber([first], 'BOX-01'), 2, 'same box retries receive a separate attempt number');
assert.equal(benchmark.nextAttemptNumber([first], 'BOX-02'), 1, 'new sample starts at attempt one');
assert.throws(() => createRecord({ ...firstInput, expectedCode: 'OTHER' }, [first]), /different expected code/i, 'one sample id cannot be reused for a different ground-truth code');
assert.throws(() => createRecord({ ...firstInput, detectedCode: 'rsdn1203mo' }, [], new Date()), /exact match/i, 'case differences do not count as an exact OCR match');
assert.throws(() => createRecord({ ...firstInput, detectedCode: 'RSDN1203M0' }, [], new Date()), /exact match/i, 'a one-character OCR error cannot be recorded as correct');
assert.throws(() => createRecord({ ...firstInput, outcome: 'unreadable', detectedCode: 'RSDN1203MO' }, [], new Date()), /unreadable/i, 'unreadable records cannot hide a detected code');
assert.throws(() => createRecord({ ...firstInput, outcome: 'timeout', elapsedMs: 9999 }, [], new Date()), /10 seconds/i, 'timeout is only valid at the 10-second cutoff');
assert.throws(() => createRecord({ ...firstInput, verifiedBy: 'QA-01' }, [], new Date()), /two independent verifiers/i, 'box and shank mapping requires two independent verifiers');

const rows = [];
for (let index = 0; index < 285; index += 1) {
  rows.push(createRecord({
    sampleId: `BOX-${String(index + 1).padStart(3, '0')}`,
    expectedCode: `TOOL-${index + 1}`,
    detectedCode: `TOOL-${index + 1}`,
    lighting: index % 2 ? 'night' : 'normal',
    outcome: 'correct',
    elapsedMs: 3000,
    frameCount: 4
  }, rows, new Date('2026-11-28T01:00:00.000Z')));
}
for (let index = 285; index < 300; index += 1) {
  rows.push(createRecord({
    sampleId: `BOX-${String(index + 1).padStart(3, '0')}`,
    expectedCode: `TOOL-${index + 1}`,
    detectedCode: '',
    lighting: index % 2 ? 'night' : 'normal',
    outcome: 'timeout',
    elapsedMs: 10000,
    frameCount: 14
  }, rows, new Date('2026-11-28T01:00:00.000Z')));
}
const summary = benchmark.summarize(rows);
assert.equal(summary.total, 300);
assert.equal(summary.correctWithin3Seconds, 285);
assert.equal(summary.correctWithin3SecondsPercent, 95);
assert.equal(summary.uniqueSamples, 300);
assert.equal(summary.timeoutCount, 15);
assert.equal(summary.passed, true, '300 reads pass at exactly 95% within three seconds and zero wrong-valid identities');
const wrongValid = createRecord({
  sampleId: 'BOX-WRONG',
  expectedCode: 'EXPECTED',
  detectedCode: 'OTHER-VALID',
  lighting: 'night',
  outcome: 'wrong_valid',
  elapsedMs: 900,
  frameCount: 2
}, rows, new Date('2026-11-28T01:00:00.000Z'));
assert.equal(benchmark.summarize([...rows, wrongValid]).passed, false, 'one wrong valid identity fails the field acceptance gate');
assert.equal(benchmark.summarize(rows.slice(0, 299)).complete, false, 'fewer than 300 reads remain incomplete');
const repeatedBoxRows = [];
for (let index = 0; index < 300; index += 1) {
  repeatedBoxRows.push(createRecord({
    sampleId: 'BOX-SINGLE', expectedCode: 'TOOL-SINGLE', detectedCode: 'TOOL-SINGLE',
    lighting: 'normal', outcome: 'correct', elapsedMs: 1200, frameCount: 1
  }, repeatedBoxRows, new Date('2026-11-28T01:00:00.000Z')));
}
assert.equal(benchmark.summarize(repeatedBoxRows).complete, false, '300 retries on fewer than 30 unique boxes do not complete field acceptance');
const interrupted = createRecord({
  sampleId: 'BOX-INTERRUPTED', expectedCode: 'EXPECTED', detectedCode: '', lighting: 'normal',
  outcome: 'interrupted', elapsedMs: 500, frameCount: 1
}, [], new Date('2026-11-28T01:00:00.000Z'));
assert.equal(benchmark.summarize([interrupted]).interruptedCount, 1, 'interrupted trials remain visible as failures');

const injection = createRecord({
  sampleId: '=1+1',
  expectedCode: 'SAFE-1',
  detectedCode: 'SAFE-1',
  lighting: 'normal',
  outcome: 'correct',
  elapsedMs: 1000,
  frameCount: 1
}, [], new Date('2026-11-28T01:00:00.000Z'));
const csv = benchmark.toCsv([injection]);
const fieldCsvHeader = (await readFile(new URL('../specs/001-production-tool-crib/ocr-field-results.csv', import.meta.url), 'utf8')).trim().split(',');
const exportedCsvHeader = csv.replace(/^\uFEFF/, '').split(/\r?\n/, 1)[0].split(',').map(value => value.replace(/^"|"$/g, ''));
assert.deepEqual(exportedCsvHeader.slice(0, fieldCsvHeader.length), fieldCsvHeader, 'CSV keeps the approved physical field-test columns in their original order');
assert.ok(csv.startsWith('\uFEFF'));
assert.ok(csv.includes("\"'=1+1\""), 'CSV export neutralizes formula-leading sample identifiers');
assert.ok(csv.includes('sample_id') && csv.includes('ground_truth') && csv.includes('read_identity') && csv.includes('lighting'));
assert.ok(csv.includes('ground_truth') && csv.includes('device') && csv.includes('browser') && csv.includes('orientation') && csv.includes('verified_by') && csv.includes('ocr_history'));
console.log('PASS scan benchmark core assertions');
