import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
check(workbench.includes("closeOnBackdrop(document.getElementById('action-dialog'))") && workbench.includes("closeOnBackdrop(document.getElementById('qr-dialog'))"), 'action and QR dialogs install backdrop dismissal');
check(scanner.includes("dialog().addEventListener('cancel', event => { event.preventDefault(); stop(); });"), 'Escape closes the scanner through cleanup');
check(scanner.includes('returnFocus?.isConnected) returnFocus.focus();'), 'scanner returns focus to its opener');
check(css.includes(':focus-visible{outline:2px solid var(--brand);outline-offset:2px}'), 'keyboard focus remains visible');
check(css.includes('min-height:48px') && css.includes('@media(max-width:768px)') && css.includes('max-height:92dvh'), 'touch targets and dialog sizing remain mobile-safe');

console.log(`PASS ${assertions} production dialog accessibility assertions`);
