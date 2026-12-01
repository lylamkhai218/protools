import type { Product } from '../types';
import { getVariantDimensionKey } from './variantSpecGrid';

export interface RfqExportCompany {
  name: string;
  fullNameEn: string;
  taxId: string;
  address: string;
  hotline: string;
  email: string;
  website: string;
  logoUrl: string;
}

export interface RfqExportItem {
  sku: string;
  name: string;
  brand: string;
  quantity: number;
  unit: string;
  referencePrice: string;
  note: string;
  specifications?: string;
}

const VARIANT_IDENTIFIER_FIELD = /^(sku|mã\s*(sku|sản phẩm)(\s*\(id\))?|product\s*code)$/i;
const VARIANT_DIMENSIONS = [
  { key: 'cuttingDiameterMm', symbol: 'D' },
  { key: 'shankDiameterMm', symbol: 'd' },
  { key: 'fluteLengthMm', symbol: 'l' },
  { key: 'overallLengthMm', symbol: 'L' },
  { key: 'cornerRadiusMm', symbol: 'R' }
] as const;

/** Include technical data only when a cart product identifies exactly one variant. */
export function formatRfqVariantSpecifications(product: Pick<Product, 'variants'>): string {
  if (product.variants?.length !== 1) return '';

  const variant = product.variants[0];
  const typedDimensions = VARIANT_DIMENSIONS.flatMap(dimension => {
    const value = variant.dimensions?.[dimension.key];
    return typeof value === 'number' && Number.isFinite(value)
      ? [{ key: dimension.key, text: `${dimension.symbol}: ${value} mm` }]
      : [];
  });
  const typedDimensionKeys = new Set(typedDimensions.map(dimension => dimension.key));
  const textSpecifications = Object.entries(variant.specs || {}).flatMap(([key, rawValue]) => {
    const value = String(rawValue || '').trim();
    const dimensionKey = getVariantDimensionKey(key);
    if (!value || VARIANT_IDENTIFIER_FIELD.test(key.trim()) || (dimensionKey && typedDimensionKeys.has(dimensionKey))) {
      return [];
    }
    return [`${key}: ${value}`];
  });

  return [...textSpecifications, ...typedDimensions.map(dimension => dimension.text)].join('; ');
}

export interface RfqExportDocument {
  referenceCode: string;
  referenceLabel?: string;
  createdAt: Date;
  customer: {
    companyName: string;
    contactName: string;
    phone: string;
    email: string;
    deliveryLocation: string;
  };
  projectNote: string;
  items: RfqExportItem[];
  isLocalMock?: boolean;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function createDraftRfqReference(now = new Date(), entropy = Math.random().toString(36).slice(2, 8)): string {
  const datePart = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
  const suffix = entropy.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6).padEnd(6, '0');
  return `RFQ-DRAFT-${datePart}-${suffix}`;
}

export function formatRfqDate(date: Date): string {
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

function csvCell(value: unknown): string {
  const text = String(value ?? '').replace(/\r\n?/g, '\n');
  const formulaSafeText = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${formulaSafeText.replace(/"/g, '""')}"`;
}

function createRfqSpreadsheetRows(company: RfqExportCompany, document: RfqExportDocument): unknown[][] {
  return [
    ['BẢNG TỔNG HỢP YÊU CẦU BÁO GIÁ - T&T VINA'],
    [document.referenceLabel || 'Mã tham chiếu RFQ', document.referenceCode],
    ['Ngày lập', formatRfqDate(document.createdAt)],
    ['Nhà cung cấp', company.name],
    ['Tên tiếng Anh', company.fullNameEn],
    ['Mã số thuế T&T Vina', company.taxId],
    ['Địa chỉ T&T Vina', company.address],
    ['Hotline T&T Vina', company.hotline],
    ['Email T&T Vina', company.email],
    ['Website T&T Vina', company.website],
    [],
    ['Đơn vị yêu cầu', document.customer.companyName],
    ['Người liên hệ', document.customer.contactName],
    ['Điện thoại liên hệ', document.customer.phone],
    ['Email liên hệ', document.customer.email],
    ['Địa điểm giao hàng', document.customer.deliveryLocation],
    ['Ghi chú dự án', document.projectNote],
    [],
    ['STT', 'Mã SKU', 'Tên thiết bị', 'Hãng', 'Số lượng', 'Đơn vị', 'Giá tham khảo', 'Ghi chú dòng', 'Thông số kỹ thuật'],
    ...document.items.map((item, index) => [
      index + 1,
      item.sku,
      item.name,
      item.brand,
      item.quantity,
      item.unit,
      item.referencePrice,
      item.note,
      item.specifications || ''
    ]),
    [],
    ['Lưu ý', 'Giá chỉ mang tính tham khảo theo dữ liệu catalog; báo giá chính thức do T&T Vina xác nhận.']
  ];
}

export function createRfqCsv(company: RfqExportCompany, document: RfqExportDocument): string {
  const rows = createRfqSpreadsheetRows(company, document);

  return `\uFEFF${rows.map(row => row.map(csvCell).join(',')).join('\r\n')}`;
}

function xmlEscape(value: unknown): string {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
    .replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&apos;'
    })[character] || character);
}

function columnName(columnNumber: number): string {
  let result = '';
  let value = columnNumber;
  while (value > 0) {
    const remainder = (value - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    value = Math.floor((value - 1) / 26);
  }
  return result;
}

function sheetXml(rows: unknown[][]): string {
  const rowXml = rows.map((row, rowIndex) => {
    const cells = row.map((value, columnIndex) => {
      const reference = `${columnName(columnIndex + 1)}${rowIndex + 1}`;
      if (typeof value === 'number' && Number.isFinite(value)) {
        return `<c r="${reference}"><v>${value}</v></c>`;
      }
      const text = xmlEscape(value);
      const preserve = /^\s|\s$/.test(text) ? ' xml:space="preserve"' : '';
      return `<c r="${reference}" t="inlineStr"><is><t${preserve}>${text}</t></is></c>`;
    }).join('');
    return `<row r="${rowIndex + 1}">${cells}</row>`;
  }).join('');
  const columns = [24, 32, 40, 18, 12, 12, 22, 30, 36]
    .map((width, index) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`)
    .join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetFormatPr defaultRowHeight="18"/><cols>${columns}</cols><sheetData>${rowXml}</sheetData><autoFilter ref="A19:I${Math.max(20, rows.length - 2)}"/><pageMargins left="0.25" right="0.25" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape"/></worksheet>`;
}

const crc32Table = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < table.length; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xEDB88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xFFFFFFFF;
  for (const byte of bytes) {
    crc = crc32Table[(crc ^ byte) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function writeUint16(view: DataView, offset: number, value: number): void {
  view.setUint16(offset, value, true);
}

function writeUint32(view: DataView, offset: number, value: number): void {
  view.setUint32(offset, value >>> 0, true);
}

function zipStoredFiles(files: Array<{ name: string; contents: string }>): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let localOffset = 0;
  const dosDate = ((new Date().getFullYear() - 1980) << 9) |
    ((new Date().getMonth() + 1) << 5) |
    new Date().getDate();

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = encoder.encode(file.contents);
    const checksum = crc32(dataBytes);
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);
    writeUint32(localView, 0, 0x04034B50);
    writeUint16(localView, 4, 20);
    writeUint16(localView, 6, 0x0800);
    writeUint16(localView, 8, 0);
    writeUint16(localView, 10, 0);
    writeUint16(localView, 12, dosDate);
    writeUint32(localView, 14, checksum);
    writeUint32(localView, 18, dataBytes.length);
    writeUint32(localView, 22, dataBytes.length);
    writeUint16(localView, 26, nameBytes.length);
    writeUint16(localView, 28, 0);
    localHeader.set(nameBytes, 30);
    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(centralHeader.buffer);
    writeUint32(centralView, 0, 0x02014B50);
    writeUint16(centralView, 4, 20);
    writeUint16(centralView, 6, 20);
    writeUint16(centralView, 8, 0x0800);
    writeUint16(centralView, 10, 0);
    writeUint16(centralView, 12, 0);
    writeUint16(centralView, 14, dosDate);
    writeUint32(centralView, 16, checksum);
    writeUint32(centralView, 20, dataBytes.length);
    writeUint32(centralView, 24, dataBytes.length);
    writeUint16(centralView, 28, nameBytes.length);
    writeUint16(centralView, 30, 0);
    writeUint16(centralView, 32, 0);
    writeUint16(centralView, 34, 0);
    writeUint16(centralView, 36, 0);
    writeUint32(centralView, 38, 0);
    writeUint32(centralView, 42, localOffset);
    centralHeader.set(nameBytes, 46);
    centralParts.push(centralHeader);
    localOffset += localHeader.length + dataBytes.length;
  }

  const centralDirectory = concatenate(centralParts);
  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  writeUint32(endView, 0, 0x06054B50);
  writeUint16(endView, 4, 0);
  writeUint16(endView, 6, 0);
  writeUint16(endView, 8, files.length);
  writeUint16(endView, 10, files.length);
  writeUint32(endView, 12, centralDirectory.length);
  writeUint32(endView, 16, localOffset);
  writeUint16(endView, 20, 0);

  return concatenate([...localParts, centralDirectory, endRecord]);
}

function concatenate(parts: Uint8Array[]): Uint8Array {
  const output = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

export function createRfqXlsx(company: RfqExportCompany, document: RfqExportDocument): Uint8Array {
  const rows = createRfqSpreadsheetRows(company, document);
  const files = [
    {
      name: '[Content_Types].xml',
      contents: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        '</Types>'
    },
    {
      name: '_rels/.rels',
      contents: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
        '</Relationships>'
    },
    {
      name: 'xl/workbook.xml',
      contents: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        '<sheets><sheet name="RFQ T&amp;T Vina" sheetId="1" r:id="rId1"/></sheets></workbook>'
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      contents: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
        '</Relationships>'
    },
    { name: 'xl/worksheets/sheet1.xml', contents: sheetXml(rows) }
  ];
  return zipStoredFiles(files);
}

function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character] || character);
}

export function createRfqPrintableHtml(company: RfqExportCompany, document: RfqExportDocument): string {
  const itemsHtml = document.items.map((item, index) => `
    <tr>
      <td class="center">${index + 1}</td>
      <td class="sku">${escapeHtml(item.sku)}</td>
      <td>${escapeHtml(item.name)}${item.brand ? `<small>${escapeHtml(item.brand)}</small>` : ''}</td>
      <td class="center">${escapeHtml(item.quantity)}</td>
      <td>${escapeHtml(item.unit)}</td>
      <td class="right">${escapeHtml(item.referencePrice)}</td>
      <td>${escapeHtml(item.note)}</td>
      <td>${escapeHtml(item.specifications || '')}</td>
    </tr>`).join('');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(document.referenceCode)} - T&amp;T Vina RFQ</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    * { box-sizing: border-box; }
    body { margin: 0; color: #0f172a; font: 12px/1.45 Arial, sans-serif; }
    header { display: flex; justify-content: space-between; align-items: center; gap: 24px; padding-bottom: 14px; border-bottom: 2px solid #00478d; }
    header img { display: block; width: 200px; max-height: 62px; object-fit: contain; object-position: left center; }
    h1 { margin: 0 0 4px; font-size: 20px; text-align: right; }
    .reference { color: #00478d; font: 700 13px Consolas, monospace; text-align: right; }
    .company { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 24px; padding: 12px 0; border-bottom: 1px solid #cbd5e1; }
    .company strong { color: #0f172a; }
    h2 { margin: 16px 0 8px; font-size: 14px; }
    .customer { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    thead { display: table-header-group; background: #f1f5f9; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 7px; vertical-align: top; }
    th { text-align: left; font-size: 11px; }
    tr { page-break-inside: avoid; }
    .center { text-align: center; white-space: nowrap; }
    .right { text-align: right; }
    .sku { font-family: Consolas, monospace; font-weight: 700; white-space: nowrap; }
    small { display: block; margin-top: 2px; color: #64748b; }
    .note { margin-top: 12px; padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc; white-space: pre-wrap; }
    .disclaimer { margin-top: 14px; color: #475569; font-size: 10px; }
    .signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 24px; text-align: center; }
    .signature { min-height: 62px; }
  </style>
</head>
<body>
  <header>
    <img src="${escapeHtml(company.logoUrl)}" alt="T&amp;T Vina">
    <div>
      <h1>BẢNG TỔNG HỢP YÊU CẦU BÁO GIÁ</h1>
      <div class="reference">${escapeHtml(document.referenceLabel || 'Mã tham chiếu RFQ')}: ${escapeHtml(document.referenceCode)}</div>
      <div>Ngày lập: ${escapeHtml(formatRfqDate(document.createdAt))}</div>
    </div>
  </header>
  <section class="company" aria-label="Thông tin nhà cung cấp">
    <div><strong>${escapeHtml(company.name)}</strong></div>
    <div>${escapeHtml(company.fullNameEn)}</div>
    <div>MST: ${escapeHtml(company.taxId)}</div>
    <div>Hotline: ${escapeHtml(company.hotline)}</div>
    <div>Địa chỉ: ${escapeHtml(company.address)}</div>
    <div>Email: ${escapeHtml(company.email)} · ${escapeHtml(company.website)}</div>
  </section>
  <section>
    <h2>Thông tin đơn vị yêu cầu</h2>
    <div class="customer">
      <div>Doanh nghiệp: <strong>${escapeHtml(document.customer.companyName || 'Chưa cung cấp')}</strong></div>
      <div>Người liên hệ: ${escapeHtml(document.customer.contactName || 'Chưa cung cấp')}</div>
      <div>Điện thoại: ${escapeHtml(document.customer.phone || 'Chưa cung cấp')}</div>
      <div>Email: ${escapeHtml(document.customer.email || 'Chưa cung cấp')}</div>
      <div>Địa điểm giao hàng: ${escapeHtml(document.customer.deliveryLocation || 'Chưa chỉ định')}</div>
    </div>
  </section>
  <h2>Danh mục thiết bị (${document.items.length} dòng)</h2>
  <table>
    <thead><tr><th>STT</th><th>Mã SKU</th><th>Tên thiết bị / Hãng</th><th>Số lượng</th><th>Đơn vị</th><th>Giá tham khảo</th><th>Ghi chú</th><th>Thông số kỹ thuật</th></tr></thead>
    <tbody>${itemsHtml}</tbody>
  </table>
  ${document.projectNote ? `<div class="note"><strong>Ghi chú dự án:</strong> ${escapeHtml(document.projectNote)}</div>` : ''}
  <p class="disclaimer">Giá tham khảo lấy từ thông tin catalog tại thời điểm xuất file. Đây chưa phải báo giá chính thức; T&amp;T Vina sẽ xác nhận giá và điều kiện cung cấp.</p>
  <div class="signatures"><div class="signature">Người lập dự toán</div><div class="signature">Người phê duyệt</div></div>
</body>
</html>`;
}
