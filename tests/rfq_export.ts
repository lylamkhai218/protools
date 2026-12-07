import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  createDraftRfqReference,
  createRfqCsv,
  createRfqPrintableHtml,
  createRfqXlsx,
  formatRfqVariantSpecifications,
  type RfqExportCompany,
  type RfqExportDocument
} from '../src/utils/rfqExport';

const company: RfqExportCompany = {
  name: 'T&T "Vina"',
  fullNameEn: 'T&T VINA INDUSTRIAL CO., LTD',
  taxId: '1001183742',
  address: 'Trà Hồi, Hưng Yên',
  hotline: '0915.168.824',
  email: 'info@t2tvina.com',
  website: 'Protools.com.vn',
  logoUrl: 'https://protools.com.vn/logos/TTV_LOGO_Horizontal_Dark.svg'
};

const document: RfqExportDocument = {
  referenceCode: 'RFQ-20261127-A1B2C3',
  referenceLabel: 'Mã RFQ',
  createdAt: new Date(2026, 10, 27, 9, 0, 0),
  customer: {
    companyName: 'Công ty mẫu <img src=x onerror=alert(1)>',
    contactName: 'Nguyễn An',
    phone: '0900000000',
    email: 'buyer@example.com',
    deliveryLocation: 'KCN Yên Phong'
  },
  projectNote: 'Ghi chú & kiểm tra <script>alert(1)</script>',
  items: [{
    sku: '=HYPERLINK("https://malicious.example","open")',
    name: 'Mũi vít "T5"',
    brand: 'HHB',
    quantity: 3,
    unit: 'Chiếc',
    referencePrice: 'Liên hệ báo giá',
    note: 'Giao theo lô',
    specifications: 'Kiểu đầu vít: T5; d: 4 mm; L: 40 mm <img src=x onerror=alert(1)>'
  }]
};

const singleVariantProduct = {
  variants: [{
    id: 'variant-t5',
    name: 'T5',
    specs: {
      'Mã SKU': 'TTV-HHB-PHI4-T5',
      'Kiểu đầu vít': 'T5',
      'Đường kính chuôi': 'Φ4 mm',
      'Tổng chiều dài': '40 mm'
    },
    dimensions: { shankDiameterMm: 4, overallLengthMm: 40 }
  }]
};
assert.equal(
  formatRfqVariantSpecifications(singleVariantProduct),
  'Kiểu đầu vít: T5; d: 4 mm; L: 40 mm',
  'RFQ specs include explicit selected-variant data, normalize typed dimensions, and omit duplicate dimension labels and identifiers'
);
assert.equal(formatRfqVariantSpecifications({ variants: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }] }), '', 'multi-variant products do not claim a single variant specification');
assert.equal(formatRfqVariantSpecifications({}), '', 'products without a selected variant have no variant specification');

assert.equal(createDraftRfqReference(new Date(2026, 10, 27), 'abc123'), 'RFQ-DRAFT-20261127-ABC123');

const csv = createRfqCsv(company, document);
assert.ok(csv.startsWith('\uFEFF'), 'CSV includes UTF-8 BOM for Excel compatibility');
assert.ok(csv.includes('RFQ-20261127-A1B2C3'), 'CSV includes the RFQ reference');
assert.ok(csv.includes('1001183742') && csv.includes('0915.168.824'), 'CSV includes official T&T Vina tax and hotline details');
assert.ok(csv.includes('"T&T ""Vina"""'), 'CSV doubles embedded quotes');
assert.ok(csv.includes("'=HYPERLINK("), 'CSV neutralizes formula-leading SKU values');
assert.ok(csv.includes('Mũi vít ""T5""') && csv.includes(',"3","Chiếc"'), 'CSV includes SKU line data, quantity, and unit');
assert.ok(csv.includes('"Kiểu đầu vít: T5; d: 4 mm; L: 40 mm <img src=x onerror=alert(1)>"'), 'CSV includes the technical specification column as quoted text');

const xlsx = createRfqXlsx(company, document);
const xlsxView = new DataView(xlsx.buffer, xlsx.byteOffset, xlsx.byteLength);
assert.equal(xlsxView.getUint32(0, true), 0x04034B50, 'XLSX starts with a ZIP local file header');
assert.equal(xlsxView.getUint32(xlsx.length - 22, true), 0x06054B50, 'XLSX has a ZIP end-of-directory record');
const entryCount = xlsxView.getUint16(xlsx.length - 22 + 10, true);
const centralDirectoryOffset = xlsxView.getUint32(xlsx.length - 22 + 16, true);
const decoder = new TextDecoder();
const xlsxParts = new Map<string, string>();
let centralOffset = centralDirectoryOffset;
for (let entry = 0; entry < entryCount; entry += 1) {
  assert.equal(xlsxView.getUint32(centralOffset, true), 0x02014B50, 'XLSX directory entry has a valid ZIP signature');
  assert.equal(xlsxView.getUint16(centralOffset + 10, true), 0, 'XLSX parts use the supported stored ZIP method');
  const compressedSize = xlsxView.getUint32(centralOffset + 20, true);
  const nameLength = xlsxView.getUint16(centralOffset + 28, true);
  const extraLength = xlsxView.getUint16(centralOffset + 30, true);
  const commentLength = xlsxView.getUint16(centralOffset + 32, true);
  const localHeaderOffset = xlsxView.getUint32(centralOffset + 42, true);
  const name = decoder.decode(xlsx.subarray(centralOffset + 46, centralOffset + 46 + nameLength));
  const localNameLength = xlsxView.getUint16(localHeaderOffset + 26, true);
  const localExtraLength = xlsxView.getUint16(localHeaderOffset + 28, true);
  const contentsOffset = localHeaderOffset + 30 + localNameLength + localExtraLength;
  xlsxParts.set(name, decoder.decode(xlsx.subarray(contentsOffset, contentsOffset + compressedSize)));
  centralOffset += 46 + nameLength + extraLength + commentLength;
}
assert.deepEqual([...xlsxParts.keys()], [
  '[Content_Types].xml',
  '_rels/.rels',
  'xl/workbook.xml',
  'xl/_rels/workbook.xml.rels',
  'xl/worksheets/sheet1.xml'
], 'XLSX includes the required workbook package parts');
const sheet = xlsxParts.get('xl/worksheets/sheet1.xml') || '';
assert.ok(xlsxParts.get('xl/workbook.xml')?.includes('RFQ T&amp;T Vina'), 'workbook declares the RFQ worksheet');
assert.ok(sheet.includes('RFQ-20261127-A1B2C3'), 'XLSX worksheet includes the RFQ reference');
assert.ok(sheet.includes('Công ty mẫu &lt;img src=x onerror=alert(1)&gt;'), 'XLSX safely escapes customer-provided XML text');
assert.ok(sheet.includes('&quot;https://malicious.example&quot;'), 'XLSX safely escapes formula-like SKU text');
assert.ok(!/<f(?:\s|>)/i.test(sheet), 'XLSX stores all user text as data and contains no formula cells');
assert.ok(sheet.includes('<c r="E20"><v>3</v></c>'), 'XLSX stores quantity as a numeric cell');
assert.ok(sheet.includes('<c r="I20" t="inlineStr"><is><t>Kiểu đầu vít: T5; d: 4 mm; L: 40 mm &lt;img src=x onerror=alert(1)&gt;</t></is></c>'), 'XLSX includes XML-escaped specifications in the new final column');
assert.ok(sheet.includes('<autoFilter ref="A19:I20"/>'), 'XLSX includes a filter on all item columns');
assert.ok(sheet.includes('<col min="1" max="1" width="24" customWidth="1"/>'), 'XLSX gives metadata labels enough width');
assert.ok(sheet.includes('<col min="3" max="3" width="40" customWidth="1"/>'), 'XLSX sets readable widths for long product names');

const html = createRfqPrintableHtml(company, document);
assert.ok(html.includes(company.logoUrl), 'print view includes the company logo');
assert.ok(html.includes('0915.168.824') && html.includes('RFQ-20261127-A1B2C3'), 'print view includes hotline and reference');
assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'), 'print view escapes customer-provided HTML');
assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), 'print view escapes project notes');
assert.ok(html.includes('<th>Thông số kỹ thuật</th>') && html.includes('d: 4 mm; L: 40 mm &lt;img src=x onerror=alert(1)&gt;'), 'print view includes escaped variant specifications');
assert.ok(!html.includes('<script>alert(1)</script>'), 'untrusted text cannot create executable markup');

const component = readFileSync(new URL('../src/pages/CartQuote.tsx', import.meta.url), 'utf8');
const productDetail = readFileSync(new URL('../src/pages/ProductDetail.tsx', import.meta.url), 'utf8');
assert.match(component, /data\.rfq_id/, 'the actual API RFQ id is retained for post-submit export');
assert.match(component, /handleExportPDF\(submittedExportDocument\)/, 'success view can export the submitted snapshot');
assert.match(component, /handleExportXLSX\(submittedExportDocument\)/, 'success view can export the submitted XLSX snapshot');
assert.match(component, /formatRfqVariantSpecifications\(item\.product\)/, 'cart export derives specifications from its selected product variant');
assert.match(productDetail, /variants:\s*\[variant\]/, 'selected product variants retain their exact variant payload when added to cart');
assert.match(component, /application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet/, 'XLSX download uses the official workbook MIME type');
assert.match(component, /'localhost', '127\.0\.0\.1', '::1'/, 'local preview is recognized on loopback hostnames');

for (const language of ['vi', 'en', 'de', 'zh-CN', 'ja', 'ko', 'th']) {
  const translations = JSON.parse(readFileSync(new URL(`../src/i18n/locales/${language}.json`, import.meta.url), 'utf8'));
  assert.ok(translations.cart_rfq.print_pdf, `${language} includes the PDF action label`);
  assert.ok(translations.cart_rfq.download_xlsx, `${language} includes the XLSX action label`);
  assert.ok(translations.cart_rfq.local_mock_notice, `${language} explains that local mock submission is not sent`);
}

console.log('PASS RFQ export assertions');
