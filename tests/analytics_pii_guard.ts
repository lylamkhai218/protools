import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getConfiguredGa4Id, initAnalytics, sanitizeAnalyticsParams, trackGenerateLead } from '../src/utils/analytics';

assert.equal(getConfiguredGa4Id(), 'G-8WD0RV4Y1S', 'default unified GA4 Measurement ID must be G-8WD0RV4Y1S');

// 0. Verify initAnalytics pushes genuine `Arguments` (not plain Array) so gtag.js processes SPA hits
const mockDataLayer: unknown[] = [];
const mockHeadAppended: Array<{ id?: string; src?: string; async?: boolean }> = [];
(globalThis as unknown as Record<string, unknown>).window = {
  location: { hostname: 'protools.com.vn' },
  dataLayer: mockDataLayer,
};
(globalThis as unknown as Record<string, unknown>).document = {
  getElementById: () => null,
  createElement: () => ({}),
  head: { appendChild: (el: { id?: string; src?: string; async?: boolean }) => mockHeadAppended.push(el) },
};
assert.equal(initAnalytics(), 'G-8WD0RV4Y1S', 'initAnalytics must initialize on non-localhost domain');
assert.ok(mockDataLayer.length >= 2, 'initAnalytics must enqueue js and config commands');
assert.equal(
  Object.prototype.toString.call(mockDataLayer[0]),
  '[object Arguments]',
  'gtag must push Arguments object rather than plain Array so gtag.js executes SPA hits'
);
assert.equal(Array.isArray(mockDataLayer[0]), false, 'dataLayer entry must not be a plain Array');
assert.equal(mockHeadAppended[0]?.id, 'protools-ga4-script');
assert.equal(mockHeadAppended[1]?.id, 'protools-meta-pixel-script', 'initAnalytics must also bootstrap Meta Pixel script');
assert.equal(mockHeadAppended[1]?.src, 'https://connect.facebook.net/en_US/fbevents.js');
const fbqQueue = ((globalThis as unknown as Record<string, Record<string, { queue?: ArrayLike<unknown>[] }>>).window.fbq?.queue) || [];
assert.equal(fbqQueue[0]?.[0], 'init', 'Meta Pixel must enqueue init');
assert.equal(fbqQueue[0]?.[1], '840930358488787', 'Meta Pixel must init ID 840930358488787');
assert.equal(Object.prototype.toString.call(fbqQueue[0]), '[object Arguments]', 'fbq stub must push Arguments object');
delete (globalThis as unknown as Record<string, unknown>).window;
delete (globalThis as unknown as Record<string, unknown>).document;

// 0b. Regression test: when index.html pre-bootstraps GA4, initAnalytics MUST still initialize Meta Pixel
const mockPreHead: Array<{ id?: string; src?: string }> = [];
(globalThis as unknown as Record<string, unknown>).window = {
  location: { hostname: 'protools.com.vn' },
  __protoolsGa4Bootstrapped: 'G-8WD0RV4Y1S',
  gtag: () => {},
  dataLayer: [],
};
(globalThis as unknown as Record<string, unknown>).document = {
  getElementById: (id: string) => (id === 'protools-ga4-script' ? {} : null),
  createElement: () => ({}),
  head: { appendChild: (el: { id?: string; src?: string }) => mockPreHead.push(el) },
};
initAnalytics();
assert.equal(mockPreHead[0]?.id, 'protools-meta-pixel-script', 'Meta Pixel must still load when GA4 was pre-bootstrapped inline');
delete (globalThis as unknown as Record<string, unknown>).window;
delete (globalThis as unknown as Record<string, unknown>).document;

// 1. PII keys and values must be stripped cleanly
const sanitized = sanitizeAnalyticsParams({
  item_id: '83602464',
  item_name: 'KDL/E 24',
  item_brand: 'Murrplastik',
  quantity: 5,
  email: 'buyer@factory.vn',
  phone: '0987654321',
  companyName: 'Cong ty ABC',
  contactName: 'Nguyen Van A',
  factoryLocation: 'KCN Yen Phong',
  projectNote: 'Call 0912345678 or mail test@example.com',
  search_term: 'contact test@example.com',
  doc_ref: '0912345678',
});

assert.equal(sanitized.item_id, '83602464', '8-digit MPN item_id must be preserved');
assert.equal(sanitized.item_name, 'KDL/E 24');
assert.equal(sanitized.item_brand, 'Murrplastik');
assert.equal(sanitized.quantity, 5);
assert.equal('email' in sanitized, false, 'email key must be stripped');
assert.equal('phone' in sanitized, false, 'phone key must be stripped');
assert.equal('companyName' in sanitized, false, 'companyName key must be stripped');
assert.equal('contactName' in sanitized, false, 'contactName key must be stripped');
assert.equal('factoryLocation' in sanitized, false, 'factoryLocation key must be stripped');
assert.equal('projectNote' in sanitized, false, 'projectNote key must be stripped');
assert.equal('search_term' in sanitized, false, 'search_term containing email must be stripped');
assert.equal('doc_ref' in sanitized, false, 'non-item_id string matching VN phone must be stripped');

// 2. 11-digit Murrplastik Material MPN in item_id must survive
const mpn11 = sanitizeAnalyticsParams({ item_id: '10100005000', item_brand: 'Murrplastik' });
assert.equal(mpn11.item_id, '10100005000', '11-digit MPN item_id must be preserved');

// 3. generate_lead must never fire for local mock or empty reference
assert.equal(trackGenerateLead('RFQ-LOCAL-123', 2, true), false, 'local mock RFQ must not emit generate_lead');
assert.equal(trackGenerateLead('RFQ-LOCAL-123', 2, false), false, 'RFQ-LOCAL prefix must be rejected');
assert.equal(trackGenerateLead('', 2, false), false, 'empty rfqReference must be rejected');

// 4. Verify App.tsx empty initial cart and CartQuote.tsx hotline + lead hook
const appSrc = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
assert.doesNotMatch(appSrc, /product:\s*PRODUCTS\[0\],\s*quantity:\s*1/, 'default cart must not pre-seed sample items');
assert.match(appSrc, /return \[\];/, 'default cart initializer must return empty array');

const cartSrc = readFileSync(new URL('../src/pages/CartQuote.tsx', import.meta.url), 'utf8');
assert.match(cartSrc, /trackGenerateLead\(serverReference \|\| draftReferenceCode,\s*cartItems\.length,\s*false\)/, 'CartQuote must trigger trackGenerateLead only on confirmed server response');
assert.doesNotMatch(cartSrc, /0943\.301\.886/, 'stale fallback hotline must not remain in CartQuote');

console.log('PASS analytics PII guard and RFQ funnel contract assertions');
