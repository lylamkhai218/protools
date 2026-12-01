import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const page = readFileSync(new URL('../public/kho/index.php', import.meta.url), 'utf8');
const helperSource = readFileSync(new URL('../public/kho/wms-modal-focus.js', import.meta.url), 'utf8');
let assertions = 0;
const check = (condition, message) => {
  assert.ok(condition, message);
  assertions++;
};

const modalIds = ['imgModal', 'modalNewBatch', 'modalSapoHandover'];
check((page.match(/class="modal-backdrop"/g) || []).length === modalIds.length, 'all WMS overlays remain accounted for');
for (const id of modalIds) {
  const tag = page.match(new RegExp(`<div\\b(?=[^>]*\\bid="${id}")[^>]*>`))?.[0] || '';
  const labelledBy = tag.match(/aria-labelledby="([^"]+)"/)?.[1];
  check(/role="dialog"/.test(tag) && /aria-modal="true"/.test(tag), `${id} has modal dialog semantics`);
  check(Boolean(labelledBy && page.includes(`id="${labelledBy}"`)), `${id} points to a page heading label`);
  check(page.includes(`TTVinaWmsModalFocus.open('${id}'`) && page.includes(`TTVinaWmsModalFocus.close('${id}'`), `${id} uses the shared focus lifecycle`);
}
check((page.match(/data-wms-image-trigger/g) || []).length >= 5, 'all generated image zoom triggers are keyboard discoverable');
check(helperSource.includes("target.matches('[data-wms-image-trigger]')") && helperSource.includes("event.key === ' '") && helperSource.includes('target.click();'), 'Enter and Space activate image zoom triggers');
check(page.includes('const modal = modals[modals.length - 1]') && page.includes('if (modal.id === \'imgModal\') closeImgModal();'), 'Escape closes only the topmost WMS modal');
check(page.includes('.modal-backdrop :focus-visible') && page.includes('outline: 2px solid var(--brand)'), 'modal and image controls retain a visible focus ring');

const shown = new Set();
const document = { activeElement: null, listener: null, nodes: new Map(), fallback: null };
class FakeElement {
  constructor(name, parent = null) {
    this.name = name;
    this.parent = parent;
    this.isConnected = true;
    this.hidden = false;
    this.disabled = false;
    this.tabIndex = 0;
    this.focusCalls = 0;
    this.clickCalls = 0;
    this.classList = {
      contains: value => value === 'show' && shown.has(this),
      add: value => { if (value === 'show') shown.add(this); },
      remove: value => { if (value === 'show') shown.delete(this); }
    };
  }
  closest() { return null; }
  getClientRects() { return [this]; }
  focus() { this.focusCalls++; document.activeElement = this; }
  matches(selector) { return selector === '[data-wms-image-trigger]' && this.imageTrigger === true; }
  click() { this.clickCalls++; }
}

const opener = new FakeElement('opener');
const fallback = new FakeElement('fallback');
const modal = new FakeElement('modal');
const close = new FakeElement('close', modal);
const action = new FakeElement('action', modal);
const imageTrigger = new FakeElement('image-trigger');
imageTrigger.imageTrigger = true;
modal.querySelector = selector => selector === '.btn-modal-close' ? close : (selector === '#initial' ? action : null);
modal.querySelectorAll = () => [close, action];
modal.contains = element => element === modal || element?.parent === modal;
document.activeElement = opener;
document.nodes.set('test-modal', modal);
document.addEventListener = (name, listener) => { if (name === 'keydown') document.listener = listener; };
document.getElementById = id => document.nodes.get(id) || null;
document.querySelectorAll = selector => selector === '.modal-backdrop.show' ? [...shown] : [];
document.querySelector = selector => selector.includes('.top-actions') ? fallback : null;
const window = {};
runInNewContext(helperSource, { window, document, Array, WeakMap });

check(window.TTVinaWmsModalFocus.open('test-modal'), 'shared helper opens a modal');
check(shown.has(modal) && document.activeElement === close, 'opening applies visible state and focuses its close control');
document.activeElement = action;
let prevented = false;
document.listener({ key: 'Tab', shiftKey: false, target: action, preventDefault() { prevented = true; } });
check(prevented && document.activeElement === close, 'Tab wraps from the final modal control to the first');
document.activeElement = close;
prevented = false;
document.listener({ key: 'Tab', shiftKey: true, target: close, preventDefault() { prevented = true; } });
check(prevented && document.activeElement === action, 'Shift+Tab wraps from the first modal control to the last');
prevented = false;
document.listener({ key: ' ', target: imageTrigger, preventDefault() { prevented = true; } });
check(prevented && imageTrigger.clickCalls === 1, 'Space activates an image zoom control');
check(window.TTVinaWmsModalFocus.close('test-modal'), 'shared helper closes a modal');
check(!shown.has(modal) && document.activeElement === opener, 'closing restores focus to the connected opener');

document.activeElement = opener;
window.TTVinaWmsModalFocus.open('test-modal', '#initial');
check(document.activeElement === action, 'an explicit first-focus target is honored');
opener.isConnected = false;
window.TTVinaWmsModalFocus.close('test-modal');
check(document.activeElement === fallback, 'a disconnected opener falls back to a stable page action');

console.log(`PASS ${assertions} WMS modal accessibility assertions`);
