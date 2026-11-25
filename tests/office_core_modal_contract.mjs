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
  check(functionSource.includes(`document.getElementById('${modal.focus}')`) && functionSource.includes('el.focus()'), `${modal.opener} focuses ${modal.focus}`);
}

check(/window\.addEventListener\('keydown',[\s\S]*?e\.key\s*===\s*'Escape'[\s\S]*?closeModals\(\)/.test(source), 'Escape closes Office modals');
check(/overlay\.addEventListener\('click',[\s\S]*?e\.target\s*===\s*overlay[\s\S]*?closeModals\(\)/.test(source), 'backdrop click closes Office modals');
check(/function closeModals\(\)[\s\S]*?querySelectorAll\('\.modal-overlay'\)[\s\S]*?classList\.remove\('active'\)/.test(source), 'close handler deactivates modal overlays');

console.log(`PASS ${assertions} Office quotation, receipt, and delivery modal assertions`);
