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
console.log('PASS 19 Office modal Tab-focus assertions');
