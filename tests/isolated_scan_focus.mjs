import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../public/office/san-xuat/test/scan-engine-20261105.js', import.meta.url), 'utf8');

function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

function createHarness(requestedBy) {
  const focusCounts = { requestedBy: 0, scannerFallback: 0 };
  const makeControl = key => ({
    isConnected: true,
    disabled: false,
    focus() { focusCounts[key]++; }
  });
  const scannerTrigger = makeControl('scannerFallback');
  const dialog = {
    open: false,
    showModal() { this.open = true; },
    close() { this.open = false; },
    addEventListener() {},
    getBoundingClientRect() { return { left: 10, right: 500, top: 10, bottom: 500 }; }
  };
  const video = { srcObject: null, webkitDisplayingFullscreen: false, play: async () => {} };
  const resume = { hidden: true };
  const worker = { terminate: async () => {} };
  const elements = {
    'scanner-dialog': dialog,
    'scan-video': video,
    'scan-status': { textContent: '' },
    'scan-resume': resume,
    'scan-use-current': { disabled: false, hidden: false },
    'ocr-output': { hidden: true },
    'ocr-text': { textContent: '' },
    'open-scanner': scannerTrigger,
    'scan-close': { onclick: null }
  };
  const documentListeners = new Map();
  const document = {
    activeElement: requestedBy,
    body: {},
    hidden: false,
    addEventListener(type, listener) { documentListeners.set(type, listener); },
    getElementById(id) { return elements[id] || null; },
    createElement(name) {
      assert.equal(name, 'canvas');
      return { getContext() { return { drawImage() {} }; } };
    }
  };
  const windowListeners = new Map();
  const window = {
    lastScanWasBarcode: false,
    addEventListener(type, listener) { windowListeners.set(type, listener); },
    dispatchEvent() {}
  };
  const permission = deferred();
  const mediaDevices = { getUserMedia: () => permission.promise };
  runInNewContext(source, {
    window,
    document,
    navigator: { mediaDevices },
    Tesseract: { createWorker: async () => worker },
    clearTimeout() {},
    setTimeout() { return 1; },
    Promise,
    Array,
    RegExp,
    Error,
    Uint8Array,
    CustomEvent: class CustomEvent { constructor(type, options = {}) { this.type = type; this.detail = options.detail; } }
  });
  return { scanner: window.TTVinaScanner, dialog, focusCounts, permission, scannerTrigger, documentListeners, windowListeners };
}

let assertions = 0;
function check(condition, message) { assert.ok(condition, message); assertions++; }

{
  const opener = { isConnected: true, disabled: false, focusCount: 0, focus() { this.focusCount++; } };
  const harness = createHarness(opener);
  const opening = harness.scanner.open(() => {}, []);
  await Promise.resolve();
  await Promise.resolve();
  check(harness.dialog.open, 'camera dialog opens while permission is pending');
  await harness.scanner.stop();
  harness.permission.resolve({ getTracks: () => [{ stop() {} }] });
  await opening;
  check(opener.focusCount === 1, 'closing scanner restores focus to its actual opener');
  check(harness.focusCounts.scannerFallback === 0, 'visible opener takes precedence over OCR fallback');
}

{
  const opener = { isConnected: true, disabled: false, focusCount: 0, focus() { this.focusCount++; } };
  const harness = createHarness(opener);
  const opening = harness.scanner.open(() => {}, []);
  await Promise.resolve();
  await Promise.resolve();
  await harness.scanner.stop({ restoreFocus: false });
  harness.permission.resolve({ getTracks: () => [{ stop() {} }] });
  await opening;
  check(opener.focusCount === 0 && harness.focusCounts.scannerFallback === 0, 'cross-scanner transition can close OCR without moving focus');
}

{
  const hiddenOpener = {
    isConnected: true,
    disabled: false,
    focusCount: 0,
    closest() { return { hidden: true }; },
    focus() { this.focusCount++; }
  };
  const harness = createHarness(hiddenOpener);
  const opening = harness.scanner.open(() => {}, []);
  await Promise.resolve();
  await Promise.resolve();
  await harness.scanner.stop();
  harness.permission.resolve({ getTracks: () => [{ stop() {} }] });
  await opening;
  check(hiddenOpener.focusCount === 0, 'scanner does not restore focus into a hidden panel');
  check(harness.focusCounts.scannerFallback === 1, 'hidden opener falls back to the visible scanner control');
}

console.log(`PASS ${assertions} isolated scanner focus assertions`);
