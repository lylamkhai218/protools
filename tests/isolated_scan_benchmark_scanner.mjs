import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../public/office/san-xuat/test/scan-engine-20261105.js', import.meta.url), 'utf8');
const listeners = new Map();
const documentListeners = new Map();
const events = [];
const timers = new Map();
let timerId = 0;
let currentTime = 1000;
let nextText = 'RSDN1203MO';
let recognizeCalls = 0;
const dispatch = event => {
  events.push(event);
  (listeners.get(event.type) || []).forEach(listener => listener(event));
};
const window = {
  lastScanWasBarcode: false,
  addEventListener(type, listener) {
    const set = listeners.get(type) || new Set(); set.add(listener); listeners.set(type, set);
  },
  removeEventListener(type, listener) { listeners.get(type)?.delete(listener); },
  dispatchEvent: dispatch
};
const opener = { isConnected: true, disabled: false, focus() {} };
const dialog = {
  open: false,
  showModal() { this.open = true; },
  close() { this.open = false; },
  addEventListener() {},
  getBoundingClientRect() { return { left: 0, right: 500, top: 0, bottom: 500 }; }
};
const video = {
  srcObject: null, videoWidth: 640, videoHeight: 480, parentElement: { clientWidth: 640, clientHeight: 300 },
  muted: false, setAttribute() {}, async play() {}
};
const elements = {
  'scanner-dialog': dialog,
  'scan-status': { textContent: '' },
  'scan-resume': { hidden: true },
  'benchmark-start': { hidden: true },
  'scan-video': video,
  'scan-use-current': { disabled: false, hidden: false },
  'ocr-output': { hidden: true },
  'ocr-text': { textContent: '' },
  'scan-frame-height': { value: '18' },
  'scan-frame-value': { textContent: '' },
  'scan-capture': { onclick: null },
  'open-scanner': { isConnected: true, disabled: false, focus() {} }
};
const context = {
  filter: 'none', drawImage() {}, putImageData() {},
  getImageData() { return { data: new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]) }; }
};
const document = {
  activeElement: opener,
  body: {},
  hidden: false,
  addEventListener(type, listener) { documentListeners.set(type, listener); },
  getElementById(id) { return elements[id] || null; },
  querySelector() { return { style: {} }; },
  createElement(name) {
    assert.equal(name, 'canvas');
    return { width: 0, height: 0, getContext() { return context; } };
  }
};
const track = { stop() {}, addEventListener() {}, removeEventListener() {} };
const worker = {
  async setParameters() {},
  async recognize() {
    recognizeCalls++;
    currentTime += 850;
    return { data: { text: nextText, confidence: 95 } };
  },
  async terminate() {}
};
const tesseract = { async createWorker() { return worker; } };
window.Tesseract = tesseract;
runInNewContext(source, {
  window,
  document,
  navigator: { mediaDevices: { async getUserMedia() { return { getTracks: () => [track] }; } } },
  Tesseract: tesseract,
  performance: { now() { return currentTime; } },
  clearTimeout(id) { timers.delete(id); },
  setTimeout(callback) { const id = ++timerId; timers.set(id, callback); return id; },
  Promise,
  Array,
  RegExp,
  Error,
  Uint8Array,
  CustomEvent: class CustomEvent { constructor(type, options = {}) { this.type = type; this.detail = options.detail; } }
});

const scanner = window.TTVinaScanner;
let ready;
const readyPromise = new Promise(resolve => { ready = resolve; });
window.addEventListener('production-scanner-ready', ready);
await scanner.open(() => {}, [], { benchmark: true, expectedCode: 'RSDN1203MO' });
await readyPromise;
assert.equal(recognizeCalls, 0, 'benchmark waits for an explicit measurement start');
assert.equal(elements['benchmark-start'].hidden, false, 'start action appears only after camera and OCR are ready');

let firstOcr;
const firstOcrPromise = new Promise(resolve => { firstOcr = resolve; });
const firstHandler = event => { if (event.type === 'production-benchmark-ocr') firstOcr(event.detail); };
window.addEventListener('production-benchmark-ocr', firstHandler);
dispatch({ type: 'production-benchmark-start' });
const first = await firstOcrPromise;
assert.equal(first.raw, 'RSDN1203MO');
assert.equal(first.frameCount, 1);
assert.equal(first.elapsedMs, 850);
assert.equal(recognizeCalls, 1, 'the first exact identity ends OCR timing without reading another frame');

dispatch({ type: 'production-benchmark-reset' });
nextText = 'RSDN1203M0';
let secondOcr;
const secondOcrPromise = new Promise(resolve => { secondOcr = resolve; });
const secondHandler = event => { if (event.type === 'production-benchmark-ocr') secondOcr(event.detail); };
window.removeEventListener('production-benchmark-ocr', firstHandler);
window.addEventListener('production-benchmark-ocr', secondHandler);
dispatch({ type: 'production-benchmark-start' });
const second = await Promise.race([secondOcrPromise, new Promise(resolve => setTimeout(() => resolve(null), 100))]);
assert.ok(second, 'second attempt dispatches an OCR result; events: ' + events.map(event => event.type).join(', ') + '; status: ' + elements['scan-status'].textContent);
assert.equal(second.raw, 'RSDN1203M0', 'the next physical attempt can be measured in the same camera session');
assert.equal(second.frameCount, 1, 'each attempt resets its OCR frame counter');
assert.equal(recognizeCalls, 2);
await scanner.stop();
console.log('PASS isolated scanner benchmark lifecycle assertions');
