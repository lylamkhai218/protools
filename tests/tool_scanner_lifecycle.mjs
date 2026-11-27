import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../public/office/tool-scanner.js', import.meta.url), 'utf8');

function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

function createHarness({ getUserMedia, createWorker, context = { drawImage() {} }, playVideo = async () => {} }) {
  let timerId = 0;
  const timers = new Set();
  const focusCounts = { trigger: 0, capture: 0 };
  const trigger = { isConnected: true, focus() { focusCounts.trigger++; } };
  const dialog = {
    open: false,
    showModal() { this.open = true; },
    close() { this.open = false; },
    addEventListener() {},
    getBoundingClientRect() { return { left: 10, right: 500, top: 10, bottom: 500 }; }
  };
  const video = {
    srcObject: null,
    videoWidth: 640,
    videoHeight: 480,
    parentElement: { style: {} },
    play: playVideo,
  };
  const elements = {
    'scanner-dialog': dialog,
    'scan-video': video,
    'scan-status': { textContent: '' },
    'scan-capture': { focus() { focusCounts.capture++; } },
    'scan-close': { onclick: null }
  };
  const document = {
    activeElement: trigger,
    hidden: false,
    addEventListener() {},
    getElementById(id) { return elements[id] || null; },
    createElement(name) {
      assert.equal(name, 'canvas');
      return { getContext() { return context; }, toDataURL() { return 'data:image/jpeg;base64,test'; } };
    }
  };
  const workerFactory = { createWorker };
  const events = [];
  const window = { Tesseract: workerFactory, addEventListener() {}, dispatchEvent(event) { events.push(event); } };
  const mediaDevices = { getUserMedia };
  runInNewContext(source, {
    window,
    document,
    navigator: { mediaDevices },
    Tesseract: workerFactory,
    clearTimeout(id) { timers.delete(id); },
    setTimeout() { const id = ++timerId; timers.add(id); return id; },
    Promise,
    Array,
    RegExp,
    Error,
    Uint8Array,
    CustomEvent: class CustomEvent { constructor(type, options = {}) { this.type = type; this.detail = options.detail; } }
  });
  return { scanner: window.TTVinaScanner, dialog, video, elements, timers, focusCounts, events };
}

let assertions = 0;
function check(condition, message) { assert.ok(condition, message); assertions++; }

// Closing while the browser permission prompt is pending stops the late stream.
{
  const permission = deferred();
  let trackStops = 0, workerStarts = 0, callbacks = 0;
  const media = { getTracks: () => [{ stop() { trackStops++; } }] };
  const harness = createHarness({
    getUserMedia: () => permission.promise,
    createWorker: async () => { workerStarts++; return { terminate: async () => {} }; }
  });
  const opening = harness.scanner.open(() => { callbacks++; }, [{ tool_code: 'TOOL-01' }]);
  await Promise.resolve();
  await Promise.resolve();
  check(harness.dialog.open, 'scanner dialog opens while permission is requested');
  await harness.scanner.stop();
  permission.resolve(media);
  await opening;
  check(!harness.dialog.open && trackStops === 1, 'late permission result has its media track stopped');
  check(workerStarts === 0 && callbacks === 0 && harness.video.srcObject === null, 'cancelled permission flow never starts OCR or invokes callback');
  check(harness.focusCounts.trigger === 1, 'close restores focus to the invoking control');
}

// Permission denial leaves a useful message in the scanner dialog and starts no worker.
{
  let workerStarts = 0;
  const denied = new Error('Permission denied');
  denied.name = 'NotAllowedError';
  const harness = createHarness({
    getUserMedia: async () => { throw denied; },
    createWorker: async () => { workerStarts++; return { terminate: async () => {} }; }
  });
  await harness.scanner.open(() => {}, [{ tool_code: 'TOOL-01' }]);
  check(harness.dialog.open && /Chưa có quyền camera/.test(harness.elements['scan-status'].textContent), 'permission denial remains visible with recovery guidance');
  check(workerStarts === 0 && harness.video.srcObject === null, 'permission denial does not start OCR or retain a stream');
}

// Closing while OCR worker initialization is pending terminates the late worker.
{
  const workerGate = deferred(), workerStarted = deferred();
  let trackStops = 0, workerStops = 0, workerStarts = 0;
  const track = { stop() { trackStops++; }, addEventListener() {}, removeEventListener() {} };
  const media = { getTracks: () => [track], getVideoTracks: () => [track] };
  const worker = { async terminate() { workerStops++; } };
  const harness = createHarness({
    getUserMedia: async () => media,
    createWorker: () => { workerStarts++; workerStarted.resolve(); return workerGate.promise; }
  });
  const opening = harness.scanner.open(() => {}, [{ tool_code: 'TOOL-01' }]);
  await workerStarted.promise;
  await harness.scanner.stop();
  workerGate.resolve(worker);
  await opening;
  check(workerStarts === 1 && workerStops === 1, 'cancelled startup terminates the late OCR worker');
  check(trackStops === 1 && harness.video.srcObject === null && !harness.dialog.open, 'cancel during worker startup releases camera and closes dialog');
}

// Closing while video.play() is pending must not initialize an OCR worker afterward.
{
  const play = deferred(), playStarted = deferred();
  let trackStops = 0, workerStarts = 0;
  const track = { stop() { trackStops++; }, addEventListener() {}, removeEventListener() {} };
  const media = { getTracks: () => [track], getVideoTracks: () => [track] };
  const harness = createHarness({
    getUserMedia: async () => media,
    playVideo: () => { playStarted.resolve(); return play.promise; },
    createWorker: async () => { workerStarts++; return { terminate: async () => {} }; }
  });
  const opening = harness.scanner.open(() => {}, [{ tool_code: 'TOOL-01' }]);
  await playStarted.promise;
  await harness.scanner.stop();
  play.resolve();
  await opening;
  check(workerStarts === 0, 'cancelled video startup does not initialize OCR worker');
  check(trackStops === 1 && harness.video.srcObject === null && !harness.dialog.open, 'cancel during video startup releases camera and closes dialog');
}

// A camera track ending during OCR closes the scanner and reports a recoverable error.
{
  const recognition = deferred();
  let trackStops = 0, workerStops = 0, endedHandler = null;
  let recognitionStarted;
  const started = new Promise(resolve => { recognitionStarted = resolve; });
  const track = {
    stop() { trackStops++; },
    addEventListener(type, listener) { if (type === 'ended') endedHandler = listener; },
    removeEventListener(type, listener) { if (type === 'ended' && endedHandler === listener) endedHandler = null; }
  };
  const media = { getTracks: () => [track], getVideoTracks: () => [track] };
  const worker = {
    recognize() { recognitionStarted(); return recognition.promise; },
    async terminate() { workerStops++; }
  };
  const harness = createHarness({ getUserMedia: async () => media, createWorker: async () => worker });
  const opening = harness.scanner.open(() => {}, [{ tool_code: 'TOOL-01' }]);
  await started;
  await opening;
  check(typeof endedHandler === 'function', 'scanner observes camera track termination');
  await endedHandler();
  recognition.resolve({ data: { text: 'TOOL-01' } });
  await Promise.resolve();
  await Promise.resolve();
  check(trackStops === 1 && workerStops === 1 && harness.video.srcObject === null, 'camera disconnection releases camera and OCR worker');
  check(!harness.dialog.open && harness.timers.size === 0, 'camera disconnection closes dialog and stops OCR polling');
  check(harness.events.some(event => event.type === 'production-scan-error' && /Camera đã bị ngắt/.test(event.detail)), 'camera disconnection emits a workbench error event');
}

// Closing during OCR terminates the worker and suppresses its late recognition result.
{
  const recognition = deferred();
  let trackStops = 0, workerStops = 0, callbacks = 0, recognizeStarted;
  const started = new Promise(resolve => { recognizeStarted = resolve; });
  const media = { getTracks: () => [{ stop() { trackStops++; } }] };
  const worker = {
    recognize() { recognizeStarted(); return recognition.promise; },
    async terminate() { workerStops++; }
  };
  const harness = createHarness({ getUserMedia: async () => media, createWorker: async () => worker });
  const opening = harness.scanner.open(() => { callbacks++; }, [{ tool_code: 'TOOL-01' }]);
  await started;
  await opening;
  await harness.scanner.stop();
  recognition.resolve({ data: { text: 'TOOL-01' } });
  await Promise.resolve();
  await Promise.resolve();
  check(trackStops === 1 && workerStops === 1 && harness.video.srcObject === null, 'closing stops camera and OCR worker');
  check(!harness.dialog.open && callbacks === 0, 'late OCR result cannot complete a closed scan');
  check(harness.focusCounts.trigger === 1 && harness.timers.size === 0, 'close restores focus and leaves no polling timer');
}

// Missing canvas support is a startup failure and must release both resources.
{
  let trackStops = 0, workerStops = 0;
  const media = { getTracks: () => [{ stop() { trackStops++; } }] };
  const worker = { async terminate() { workerStops++; }, recognize: async () => ({ data: { text: '' } }) };
  const harness = createHarness({ getUserMedia: async () => media, createWorker: async () => worker, context: null });
  await harness.scanner.open(() => {}, []);
  check(trackStops === 1 && workerStops === 1, 'OCR canvas startup failure stops camera and terminates worker');
  check(harness.video.srcObject === null && /khởi tạo được vùng đọc OCR/.test(harness.elements['scan-status'].textContent), 'startup failure clears video and exposes a useful error');
  check(harness.dialog.open, 'startup error stays visible in the scanner dialog for the user');
}

console.log(`PASS ${assertions} scanner lifecycle assertions`);
