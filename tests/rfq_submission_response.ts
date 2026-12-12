import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseSuccessfulRfqSubmission } from '../src/utils/rfqSubmissionResponse';
import { isValidVietnamPhone, normalizeVietnamPhone } from '../src/utils/phoneValidation';

assert.deepEqual(
  parseSuccessfulRfqSubmission({ success: true, rfq_id: ' RFQ-20261201-A1B2C3 ' }),
  { success: true, rfq_id: 'RFQ-20261201-A1B2C3' },
  'a confirmed backend RFQ response retains its trimmed reference'
);

assert.deepEqual(
  parseSuccessfulRfqSubmission({ success: true, message: 'Đã tiếp nhận yêu cầu.' }),
  { success: true, rfq_id: undefined },
  'an intentional honeypot response without an RFQ id remains valid'
);

assert.throws(
  () => parseSuccessfulRfqSubmission({}),
  /không xác nhận tiếp nhận/i,
  'an empty JSON object is not treated as an accepted RFQ'
);

assert.throws(
  () => parseSuccessfulRfqSubmission({ success: false, message: 'Invalid payload' }),
  /Invalid payload/,
  'a negative backend response exposes its message'
);

assert.throws(
  () => parseSuccessfulRfqSubmission('<html>proxy error</html>'),
  /đối tượng JSON/i,
  'a non-object response is rejected'
);

const component = readFileSync(new URL('../src/pages/CartQuote.tsx', import.meta.url), 'utf8');
assert.match(component, /parseSuccessfulRfqSubmission\(responseBody\)/, 'RFQ UI uses the strict response contract');
assert.doesNotMatch(component, /res\.json\(\)\.catch\(\(\) => \(\{ success: true \}\)\)/, 'invalid JSON cannot be converted into false success');
assert.match(component, /res\.status === 404 && isLocalDev/, 'local mock is restricted to the expected missing PHP endpoint');

// Vietnam B2B phone normalization & validation (mobile + enterprise landlines + +84/punctuation)
assert.equal(normalizeVietnamPhone('0915.168.824'), '0915168824');
assert.equal(normalizeVietnamPhone('+84 915-168-824'), '0915168824');
assert.equal(normalizeVietnamPhone('84915168824'), '0915168824');
assert.equal(normalizeVietnamPhone('(024) 3643 6688'), '02436436688');
assert.equal(normalizeVietnamPhone('+84 221 385 1234'), '02213851234');
assert.equal(isValidVietnamPhone('0915.168.824'), true);
assert.equal(isValidVietnamPhone('+84 915 168 824'), true);
assert.equal(isValidVietnamPhone('024.3643.6688'), true);
assert.equal(isValidVietnamPhone('0221-385-1234'), true);
assert.equal(isValidVietnamPhone('12345'), false);
assert.equal(isValidVietnamPhone('0123456789'), false);

console.log('PASS RFQ submission response assertions');
