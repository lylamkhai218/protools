import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/office/index.php', import.meta.url), 'utf8');
const functionSource = source.match(/function trapOfficeModalTab\(event, modal, focusables, activeElement\)\s*\{[\s\S]*?\n\}/)?.[0];
assert.ok(functionSource, 'production Tab trap helper exists');
const trap = vm.runInNewContext(`(${functionSource})`);

function control(name) {
  return { name, focused: false, focus() { this.focused = true; } };
}

function modalWith(...children) {
  return {
    children,
    attributes: {},
    focused: false,
    contains(element) { return this.children.includes(element); },
    setAttribute(name, value) { this.attributes[name] = value; },
    focus() { this.focused = true; },
  };
}

function tabEvent(shiftKey = false) {
  return { key: 'Tab', shiftKey, prevented: false, preventDefault() { this.prevented = true; } };
}

const first = control('first');
const middle = control('middle');
const last = control('last');
const modal = modalWith(first, middle, last);

let event = tabEvent();
assert.equal(trap(event, modal, [first, middle, last], last), true);
assert.equal(event.prevented, true);
assert.equal(first.focused, true, 'Tab from last wraps to first');

event = tabEvent(true);
assert.equal(trap(event, modal, [first, middle, last], first), true);
assert.equal(last.focused, true, 'Shift+Tab from first wraps to last');

event = tabEvent();
assert.equal(trap(event, modal, [first, middle, last], null), true);
assert.equal(first.focused, true, 'focus outside the modal is moved to its first control');

event = tabEvent(true);
assert.equal(trap(event, modal, [first, middle, last], null), true);
assert.equal(last.focused, true, 'reverse focus from outside enters at the last control');

event = tabEvent();
assert.equal(trap(event, modal, [first, middle, last], middle), false);
assert.equal(event.prevented, false, 'Tab between interior controls follows native order');

const emptyModal = modalWith();
event = tabEvent();
assert.equal(trap(event, emptyModal, [], null), true);
assert.equal(event.prevented, true);
assert.equal(emptyModal.attributes.tabindex, '-1');
assert.equal(emptyModal.focused, true, 'empty modal receives fallback focus');

const escapeEvent = tabEvent();
escapeEvent.key = 'Escape';
assert.equal(trap(escapeEvent, modal, [first], first), false);
assert.equal(escapeEvent.prevented, false, 'Escape remains available to the modal close handler');
assert.equal(trap(tabEvent(), null, [first], first), false);

const returnFocusSource = source.match(/let officeModalReturnFocus = null;[\s\S]*?function restoreOfficeModalReturnFocus\(\)\s*\{[\s\S]*?\n\}/)?.[0];
assert.ok(returnFocusSource, 'production modal focus-return helpers exist');

const originalOpener = control('original-opener');
originalOpener.isConnected = true;
const nestedOpener = control('nested-opener');
nestedOpener.isConnected = true;
const focusContext = {
  document: { activeElement: originalOpener },
  getTopmostActiveOfficeModal() { return null; },
};
const returnFocus = vm.runInNewContext(`${returnFocusSource}\n({ rememberOfficeModalReturnFocus, restoreOfficeModalReturnFocus })`, focusContext);
returnFocus.rememberOfficeModalReturnFocus();
focusContext.document.activeElement = nestedOpener;
focusContext.getTopmostActiveOfficeModal = () => ({ id: 'nested-modal' });
returnFocus.rememberOfficeModalReturnFocus();
returnFocus.restoreOfficeModalReturnFocus();
assert.equal(originalOpener.focused, true, 'closing nested dialogs restores focus to the original opener');
assert.equal(nestedOpener.focused, false, 'nested dialog opener does not replace the original target');

focusContext.getTopmostActiveOfficeModal = () => null;
returnFocus.rememberOfficeModalReturnFocus();
returnFocus.restoreOfficeModalReturnFocus();
assert.equal(nestedOpener.focused, true, 'a later modal cycle captures a fresh opener');

const removedOpener = control('removed-opener');
removedOpener.isConnected = false;
focusContext.document.activeElement = removedOpener;
returnFocus.rememberOfficeModalReturnFocus();
returnFocus.restoreOfficeModalReturnFocus();
assert.equal(removedOpener.focused, false, 'a detached opener is not focused');

const bodyOpener = control('body');
bodyOpener.isConnected = true;
focusContext.document.body = bodyOpener;
focusContext.document.activeElement = bodyOpener;
returnFocus.rememberOfficeModalReturnFocus();
returnFocus.restoreOfficeModalReturnFocus();
assert.equal(bodyOpener.focused, false, 'document body is not treated as an actionable opener');
console.log('PASS 25 Office modal Tab-focus and focus-return assertions');
