import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../public/office/index.php', import.meta.url), 'utf8');
let assertions = 0;
const check = (condition, message) => {
  assert.ok(condition, message);
  assertions++;
};

const modals = [
  { id: 'modal-quotation', title: 'modal-title-quotation', opener: 'openQuotationModal', focus: 'add-sku' },
  { id: 'modal-receipt', title: 'modal-title-receipt', opener: 'openReceiptModal', focus: 'rcpt-sku' },
  { id: 'modal-delivery', title: 'modal-title-delivery', opener: 'openDeliveryModal', focus: 'deliv-sku' },
];

for (const modal of modals) {
  const openingTag = source.match(new RegExp(`<div\\b(?=[^>]*\\bid="${modal.id}")[^>]*>`))?.[0] || '';
  check(/\brole="dialog"/.test(openingTag), `${modal.id} declares dialog semantics`);
  check(/\baria-modal="true"/.test(openingTag), `${modal.id} is marked modal`);
  check(openingTag.includes(`aria-labelledby="${modal.title}"`) && source.includes(`id="${modal.title}"`), `${modal.id} has a labelled title`);

  const start = source.indexOf(`<div id="${modal.id}"`);
  const nextModal = source.indexOf('<!-- MODAL:', start + 1);
  const markup = source.slice(start, nextModal < 0 ? source.length : nextModal);
  check(markup.includes('aria-label="Đóng cửa sổ"'), `${modal.id} close button has an accessible name`);

  const functionSource = source.match(new RegExp(`function ${modal.opener}\\([^)]*\\)\\s*\\{([\\s\\S]*?)\\n\\}`))?.[1] || '';
  check(functionSource.includes(`document.getElementById('${modal.id}').classList.add('active')`), `${modal.opener} opens ${modal.id}`);
  check(functionSource.includes('rememberOfficeModalReturnFocus();'), `${modal.opener} records the original focus target`);
  check(functionSource.includes(`document.getElementById('${modal.focus}')`) && functionSource.includes('el.focus()'), `${modal.opener} focuses ${modal.focus}`);
}

check(/window\.addEventListener\('keydown',[\s\S]*?e\.key\s*===\s*'Escape'[\s\S]*?closeModals\(\)/.test(source), 'Escape closes Office modals');
check(/e\.key\s*!==\s*'Tab'[\s\S]*?getTopmostActiveOfficeModal\(\)[\s\S]*?trapOfficeModalTab\(/.test(source), 'Tab handling traps focus in the topmost active modal');
check(/function getOfficeModalFocusableElements\(modal\)[\s\S]*?element\.tabIndex\s*<\s*0[\s\S]*?getClientRects\(\)\.length\s*>\s*0/.test(source), 'focus cycle excludes hidden and non-tabbable controls');
check(/function getTopmostActiveOfficeModal\(\)[\s\S]*?\.modal-overlay\.active[\s\S]*?candidateLayer\s*>?=\s*topLayer/.test(source), 'nested modal focus is assigned by stacking order');
check(/overlay\.addEventListener\('click',[\s\S]*?e\.target\s*===\s*overlay[\s\S]*?closeModals\(\)/.test(source), 'backdrop click closes Office modals');
check(/function closeModals\(\)[\s\S]*?querySelectorAll\('\.modal-overlay'\)[\s\S]*?classList\.remove\('active'\)/.test(source), 'close handler deactivates modal overlays');
check(/function closeModals\(\)[\s\S]*?restoreOfficeModalReturnFocus\(\)/.test(source), 'close handler restores focus after hiding modal overlays');
check(/function rememberOfficeModalReturnFocus\(\)[\s\S]*?getTopmostActiveOfficeModal\(\)[\s\S]*?document\.activeElement/.test(source), 'nested dialogs preserve the original opener');
check(/function restoreOfficeModalReturnFocus\(\)[\s\S]*?returnFocus\.isConnected[\s\S]*?returnFocus\.focus\(\)/.test(source), 'focus restoration skips disconnected openers');

console.log(`PASS ${assertions} Office quotation, receipt, and delivery modal assertions`);
