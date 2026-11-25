import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../public/office/tool-scanner.js', import.meta.url), 'utf8');
const window = { addEventListener() {} };
const document = { addEventListener() {}, getElementById() { return null; } };
runInNewContext(source, { window, document, clearTimeout() {} });
const scanner = window.TTVinaScanner;

let assertions = 0;
function check(actual, expected, message) {
  assert.deepEqual(actual, expected, message);
  assertions++;
}
const catalog = [{ tool_code: 'NN-D12-011' }, { tool_code: 'NN-D12-011A' }];
const codes = text => Array.from(scanner.exactMatches(text, catalog), tool => tool.tool_code);

check(codes('Tem: NN-D12-011\n'), ['NN-D12-011'], 'isolated exact code matches');
check(codes('Tem: XNN-D12-011'), [], 'prefix fragments do not match');
check(codes('Tem: NN-D12-011A'), ['NN-D12-011A'], 'longer code does not match its shorter prefix');
check(codes('Tem: NN-D12-011_A'), [], 'underscore remains part of the code boundary');
check(codes('Tem: NN-D12-011/4'), [], 'slash remains part of the code boundary');
check(Array.from(scanner.exactMatches('(A+B.4)', [{ tool_code: 'A+B.4' }]), tool => tool.tool_code), ['A+B.4'], 'regex metacharacters are escaped');
check(Array.from(scanner.exactMatches('AAB.4', [{ tool_code: 'A+B.4' }]), tool => tool.tool_code), [], 'regex metacharacters do not broaden matches');
check(Array.from(scanner.exactMatches('NN-D12-011', [{ tool_code: 'NN-D12-011' }, { tool_code: 'NN-D12-011' }]), tool => tool.tool_code), ['NN-D12-011', 'NN-D12-011'], 'duplicate catalog codes remain ambiguous');
check(Array.from(scanner.exactMatches('NN-D12-011', [{ tool_code: '' }, null, {}]), tool => tool.tool_code), [], 'empty or malformed catalog entries are ignored');
check(codes('Tem: nn-d12-011'), [], 'case changes do not match');
check(Array.from(scanner.exactMatches(null, catalog)), [], 'non-text OCR result fails closed');

console.log(`PASS ${assertions} exact OCR matching assertions`);
