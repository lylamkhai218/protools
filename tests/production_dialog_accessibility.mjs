import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const page = readFileSync(new URL('../public/office/production_page.php', import.meta.url), 'utf8');
const workbench = readFileSync(new URL('../public/office/production-workbench.js', import.meta.url), 'utf8');
const scanner = readFileSync(new URL('../public/office/tool-scanner.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../public/office/production.css', import.meta.url), 'utf8');
let assertions = 0;
const check = (condition, message) => {
  assert.ok(condition, message);
  assertions++;
};

const dialogs = [...page.matchAll(/<dialog\b([^>]*)>([\s\S]*?)<\/dialog>/gi)];
check(dialogs.length === 3, 'all three production dialogs remain present');
for (const [, attributes, contents] of dialogs) {
  check(/\brole="dialog"/.test(attributes), 'dialog has an explicit role');
  check(/\baria-modal="true"/.test(attributes), 'dialog is marked modal');
  const titleId = attributes.match(/\baria-labelledby="([^"]+)"/)?.[1];
  check(Boolean(titleId && new RegExp(`<h[1-6][^>]*\\bid="${titleId}"`).test(contents)), 'dialog labels point to an in-dialog heading');
}

for (const id of ['scan-close', 'action-close', 'qr-close']) {
  const closeTag = page.match(new RegExp(`<button\\b(?=[^>]*\\bid="${id}")[^>]*>`))?.[0];
  check(Boolean(closeTag && /\baria-label="Đóng cửa sổ"/.test(closeTag)), `${id} exposes the required accessible name`);
}

check(workbench.includes('dialog.showModal()') && workbench.includes('host.querySelector(\'input,select\')?.focus()'), 'action dialogs open modally and focus a form control');
check(workbench.includes('dialog.onclose=()=>{if(opener?.isConnected)opener.focus();};'), 'action and QR dialogs restore focus to their opener');
check(workbench.includes("await load();if(!opener?.isConnected)document.getElementById('refresh')?.focus();"), 'successful action refreshes restore focus when the originating row is removed');
check(workbench.includes("closeOnBackdrop(document.getElementById('action-dialog'))") && workbench.includes("closeOnBackdrop(document.getElementById('qr-dialog'))"), 'action and QR dialogs install backdrop dismissal');
check(scanner.includes("dialog().addEventListener('cancel', event => { event.preventDefault(); stop(); });"), 'Escape closes the scanner through cleanup');
check(scanner.includes('returnFocus?.isConnected) returnFocus.focus();'), 'scanner returns focus to its opener');
check(css.includes(':focus-visible{outline:2px solid var(--brand);outline-offset:2px}'), 'keyboard focus remains visible');
check(css.includes('min-height:48px') && css.includes('@media(max-width:768px)') && css.includes('max-height:92dvh'), 'touch targets and dialog sizing remain mobile-safe');

const openActionStart = workbench.indexOf('  function openAction(');
const openActionEnd = workbench.indexOf('  async function load()', openActionStart);
check(openActionStart >= 0 && openActionEnd > openActionStart, 'action dialog function can be isolated for focus restoration regression checks');
const focusEvents = [];
const opener = { isConnected: true, focus() { focusEvents.push('opener'); } };
const field = { focus() { focusEvents.push('field'); } };
const submitButton = { disabled: false };
const form = { querySelector() { return submitButton; }, onsubmit: null };
const dialog = { onclose: null, showModal() {}, close() { this.onclose?.(); } };
const host = { replaceChildren() {}, append() {}, querySelector() { return field; } };
const title = { textContent: '' };
const refresh = { focus() { focusEvents.push('refresh'); } };
const nodes = new Map([
  ['action-dialog', dialog], ['action-title', title], ['action-fields', host],
  ['action-form', form], ['refresh', refresh]
]);
const document = {
  getElementById(id) { return nodes.get(id) || null; },
  createElement(tag) { return { tag, append() {}, focus() {} }; }
};
let refreshCalls = 0;
const focusRuntime = {
  document,
  FormData: function () { return new Map([['reason', 'regression test']]); },
  async api() { return { message: 'Đã ghi nhận' }; },
  notice() {},
  async load() { refreshCalls++; opener.isConnected = false; }
};
runInNewContext(`${workbench.slice(openActionStart, openActionEnd)}\nglobalThis.openAction=openAction;`, focusRuntime);
focusRuntime.openAction('Test action', 'production_test_action', {}, [{ name: 'reason', label: 'Lý do' }], opener);
await form.onsubmit({ preventDefault() {} });
check(refreshCalls === 1, 'confirmed action refreshes the workbench once');
check(focusEvents.includes('opener') && focusEvents.includes('refresh'), 'focus returns to opener on close and to stable refresh control after its row is removed');

console.log(`PASS ${assertions} production dialog accessibility assertions`);
