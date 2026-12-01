import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRODUCTS } from '../src/data';
import type { ProductVariant } from '../src/types';
import { getVariantSpecColumns, getVariantSpecValue } from '../src/utils/variantSpecGrid';

const variants: ProductVariant[] = [
  { id: 'a', name: 'Variant A', sku: 'TOOL-A', specs: { 'Mã SKU': 'TOOL-A', 'Mã sản phẩm (ID)': 'ID-A', D: '6 mm', d: '4 mm', L: '50 mm', R: '0.5 mm', 'Tiêu chuẩn': 'DIN' } },
  { id: 'b', name: 'Variant B', sku: 'TOOL-B', specs: { 'Mã SKU': 'TOOL-B', 'Mã sản phẩm (ID)': 'ID-B', D: '8 mm', d: '4 mm', L: '60 mm', R: '1 mm', 'Tiêu chuẩn': 'DIN' } }
];

assert.deepEqual(getVariantSpecColumns(variants), ['D', 'L', 'R'], 'only differing non-identifier spec columns are shown');
assert.deepEqual(getVariantSpecColumns([{ id: 'c', name: 'Variant C', specs: { D: '6 mm' } }]), [], 'single-valued fields do not create a comparison grid');
assert.deepEqual(getVariantSpecColumns([]), [], 'empty variant lists do not create columns');

const typedDimensions: ProductVariant[] = [
  { id: 'dimension-a', name: 'Dimension A', specs: { 'Tổng chiều dài': '40 mm' }, dimensions: { shankDiameterMm: 4, overallLengthMm: 40 } },
  { id: 'dimension-b', name: 'Dimension B', specs: { 'Tổng chiều dài': '80 mm' }, dimensions: { shankDiameterMm: 4, overallLengthMm: 80 } }
];
assert.deepEqual(getVariantSpecColumns(typedDimensions), ['Tổng chiều dài L (mm)'], 'typed dimensions use the canonical L column and suppress its duplicate legacy label');
assert.equal(getVariantSpecValue(typedDimensions[0], 'Tổng chiều dài L (mm)'), '40', 'typed dimension values render as millimeters under a unit-bearing header');
assert.deepEqual(getVariantSpecColumns([
  { id: 'legacy-a', name: 'Legacy A', specs: { 'Tổng chiều dài': '40 mm' }, dimensions: { overallLengthMm: 40 } },
  { id: 'legacy-b', name: 'Legacy B', specs: { 'Tổng chiều dài': '80 mm' }, dimensions: { overallLengthMm: 40 } }
]), ['Tổng chiều dài'], 'varying legacy text stays visible when its typed dimension does not vary');
assert.deepEqual(getVariantSpecColumns([
  { id: 'partial-a', name: 'Partial A', dimensions: { cuttingDiameterMm: 6, fluteLengthMm: 12, cornerRadiusMm: 0.5 } },
  { id: 'partial-b', name: 'Partial B', dimensions: { cuttingDiameterMm: 8, fluteLengthMm: 14, cornerRadiusMm: 1 } }
]), ['Đường kính cắt D (mm)', 'Chiều dài me l (mm)', 'Bán kính góc R (mm)'], 'typed dimensions follow the canonical D/d/l/L/R order and omit absent d/L columns');
assert.equal(getVariantSpecValue({ id: 'unknown', name: 'Unknown', dimensions: { overallLengthMm: 40 } }, 'Đường kính cắt D (mm)'), '—', 'missing typed values render as an explicit empty cell');

const hhbDriverBits = PRODUCTS.find(product => product.sku === 'TTV-HHB-PHI4-SERIES');
assert.ok(hhbDriverBits, 'the real HHB driver-bit family exists in the catalog');
assert.deepEqual(
  getVariantSpecColumns(hhbDriverBits.variants || []),
  ['Tổng chiều dài L (mm)', 'Kiểu đầu vít', 'Cổ thu nhỏ'],
  'the real family exposes a typed overall length and retains its other varying specifications'
);
assert.deepEqual(
  hhbDriverBits.variants?.map(variant => [variant.dimensions?.shankDiameterMm, variant.dimensions?.overallLengthMm]),
  [[4, 40], [4, 40], [4, 80], [4, 40], [4, 40], [4, 40], [4, 80]],
  'typed shank diameter and overall length match all seven explicit source labels'
);
assert.ok(hhbDriverBits.variants?.every(variant => variant.specs?.['Đường kính chuôi'] === `Φ${variant.dimensions?.shankDiameterMm} mm`), 'typed shank diameters stay aligned with explicit source text');
assert.ok(hhbDriverBits.variants?.every(variant => variant.specs?.['Tổng chiều dài'] === `${variant.dimensions?.overallLengthMm} mm`), 'typed overall lengths stay aligned with explicit source text');
assert.equal(getVariantSpecValue(hhbDriverBits.variants![2], 'Tổng chiều dài L (mm)'), '80', 'the 80 mm source variant renders its typed overall length');

const component = readFileSync(new URL('../src/pages/ProductDetail.tsx', import.meta.url), 'utf8');
const stylesheet = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
assert.match(component, /getVariantSpecColumns\(product\?\.variants \|\| \[\]\)/, 'the product page uses data-driven variant columns');
assert.match(component, /getVariantSpecValue\(variant, column\)/, 'table cells render typed dimensions and legacy specs through one accessor');
assert.match(component, /product\.variants && product\.variants\.length > 0/, 'variant quantity rows stay available when specs are absent');
assert.match(component, /overflow-x-auto rounded-xs border/, 'the grid stays inside a horizontal-scroll container on mobile');
assert.match(component, /variant-spec-grid-scroll/, 'the grid wrapper defines a named container');
assert.match(component, /scope="col"/, 'column headers expose table semantics');
assert.match(component, /aria-label=\{`\$\{locale === 'vi' \? 'Số lượng cho SKU'/, 'each variant quantity input has a SKU-specific accessible name');
assert.match(component, /min-h-12 whitespace-nowrap rounded-xs/, 'row add action has a 48 px minimum touch target');
assert.match(component, /aria-label=\{`\$\{locale === 'vi' \? 'Thêm SKU vào giỏ' : 'Add SKU to cart'/, 'each row action has a variant-specific accessible name');
assert.match(component, /onAddToCart\(productForVariant\(variant\), rowQuantity\)/, 'row action adds the selected variant and its own quantity');
assert.match(stylesheet, /@container variant-spec-grid \(max-width: 48rem\)/, 'the narrow-container layout uses a container query');
assert.match(stylesheet, /\.variant-spec-grid-table th:first-child\s*\{\s*position: sticky;\s*left: 0;/, 'the SKU column remains visible while scrolling');

console.log('PASS variant spec-grid assertions');
