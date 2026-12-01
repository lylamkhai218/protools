import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagePath = path.join(root, 'public/office/san-xuat/test/index.html');
const page = await readFile(pagePath, 'utf8');
const routeRules = await readFile(path.join(root, 'public/office/san-xuat/test/.htaccess'), 'utf8');
const css = await readFile(path.join(root, 'public/office/san-xuat/test/scan-test-20261105.css'), 'utf8');

let assertions = 0;
function check(condition, message) { assert.ok(condition, message); assertions++; }

check(!/<\?php/i.test(page), 'test page remains static HTML');
check(!/<form\b/i.test(page), 'test page has no form submit path');
check(/id="scanner-dialog"[^>]*role="dialog"[^>]*aria-modal="true"[^>]*aria-labelledby="scanner-title"/.test(page), 'scanner dialog has explicit modal semantics and title');
check(/aria-describedby="scanner-description"/.test(page), 'scanner dialog has a description');
check(/<meta name="robots" content="noindex, nofollow, noarchive">/.test(page), 'test page is excluded from indexing');

const scriptTags = [...page.matchAll(/<script\b([^>]*)\bsrc="([^"]+)"([^>]*)>/gi)];
check(scriptTags.length >= 6, 'page loads its pinned local OCR, benchmark, and UI scripts');
const appScriptSources = scriptTags.map(([, before, src, after]) => {
  check(/\bdefer\b/i.test(before + after), `deferred script ${src}`);
  check(src.startsWith('/office/san-xuat/test/'), `script stays inside isolated route: ${src}`);
  const pathname = new URL(src, 'https://local.test').pathname;
  check(existsSync(path.join(root, 'public', pathname.slice(1))), `script exists locally: ${src}`);
  return src;
});

const appScripts = appScriptSources
  .filter(src => !src.includes('/vendor/ocr/tesseract.min.js'))
  .map(src => readFile(path.join(root, 'public', new URL(src, 'https://local.test').pathname.slice(1)), 'utf8'));
const appCode = (await Promise.all(appScripts)).join('\n');
const fetches = [...appCode.matchAll(/\bfetch\s*\(\s*(['"`])([^'"`]+)\1/g)].map(([, , url]) => url);
check(fetches.length === 1 && fetches[0] === '/office/san-xuat/test/vendor/barcode-v2/zxing_reader.wasm', 'only application fetch loads the local barcode WASM');
check(!/XMLHttpRequest|sendBeacon|WebSocket|\/office\/api\.php/i.test(appCode), 'application scripts do not call application APIs or open external channels');

const scanner = await readFile(path.join(root, 'public/office/san-xuat/test/scan-engine-20261105.js'), 'utf8');
check(scanner.includes("Tesseract.createWorker('eng'") && scanner.includes("workerBlobURL: false"), 'OCR runs in the browser with local worker files');
check(scanner.includes("addEventListener('cancel'") && scanner.includes('event.preventDefault(); stop()'), 'Escape cancellation stops the camera and worker');
check(scanner.includes('getBoundingClientRect()') && scanner.includes('stop(); } });'), 'backdrop close stops the camera and worker');
check(scanner.includes('returnFocusTarget') && scanner.includes('target.focus()'), 'scanner returns keyboard focus to the control that opened it');
check(scanner.includes('if (window.lastScanWasBarcode) return'), 'OCR modal handlers leave the barcode scanner modal alone');
check(scanner.includes('onclick = () => { if (!window.lastScanWasBarcode) stop(); }'), 'OCR close button does not stop the barcode scanner');
check(appCode.includes('stop({restoreFocus:false})'), 'barcode and photo transitions do not steal focus to the OCR trigger');
check(appCode.includes('TTVinaScanBenchmark') && appCode.includes('production-benchmark-ocr'), 'benchmark controller consumes the local OCR timing events');
check(/id="benchmark-export"/.test(page) && appCode.includes('URL.createObjectURL') && appCode.includes('toCsv(benchmarkRows)'), 'benchmark exports the in-memory field log as CSV');
check(/id="benchmark-sample-id"/.test(page) && /id="benchmark-verified-by"/.test(page) && /data-benchmark-outcome="wrong_valid"/.test(page), 'field log captures the acceptance protocol identity and independent review');
check(!/localStorage|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest|WebSocket/i.test(appCode), 'benchmark rows are not persisted or transmitted by application scripts');
check(/Chỉ trong bộ nhớ tab/.test(page) && /đóng hoặc tải lại trang sẽ xóa/i.test(page), 'page explains that benchmark rows remain only in tab memory until CSV download');

check(routeRules.includes('camera=(self)') && routeRules.includes('microphone=()') && routeRules.includes('geolocation=()'), 'route grants camera only');
check(routeRules.includes("connect-src 'self'") && routeRules.includes("frame-src 'none'") && routeRules.includes("object-src 'none'"), 'route CSP limits connections and embedding');
check(routeRules.includes('noindex, nofollow, noarchive') && routeRules.includes('no-store, private, max-age=0'), 'route response remains private and non-indexable');
check(css.includes(':focus-visible') && css.includes('min-height: 48px'), 'page controls preserve keyboard focus and 48px targets');
check(css.includes('@media (max-width: 640px)') && css.includes('max-height: 94dvh'), 'scanner dialog has a mobile viewport layout');

console.log(`PASS ${assertions} isolated scan page assertions`);
