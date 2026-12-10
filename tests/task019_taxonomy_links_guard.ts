import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PRODUCTS, TECHNICAL_DOCUMENTS } from '../src/data';
import { TECHNICAL_GUIDES } from '../src/data/technicalGuides';
import {
  MURRPLASTIK_GROUP_ORDER,
  getRelatedEngineeringLinks,
  isMurrplastikProduct
} from '../src/utils/murrplastikTaxonomy';

const PUBLIC_DIR = path.resolve('public');

// 1. Verify all 44 Murrplastik products share canonical /danh-muc/murrplastik/ + 5-group taxonomy
const murrProducts = PRODUCTS.filter(p => isMurrplastikProduct(p));
assert.equal(murrProducts.length, 44, `Expected 44 Murrplastik products, got ${murrProducts.length}`);

const groupCounts: Record<string, number> = { ACS: 0, EFK: 0, KDH: 0, SUV: 0, AUR: 0 };
for (const mp of murrProducts) {
  assert.equal(
    mp.categorySlug,
    'murrplastik',
    `Murrplastik product ${mp.sku} must have categorySlug 'murrplastik', got ${mp.categorySlug}`
  );
  assert.ok(mp.murrplastikGroup && mp.murrplastikGroup in groupCounts, `Missing group on ${mp.sku}`);
  groupCounts[mp.murrplastikGroup] += 1;

  const crossLinks = getRelatedEngineeringLinks(mp);
  assert.ok(crossLinks.links.length >= 3, `Expected >= 3 cross-links on Murrplastik product ${mp.sku}`);
}

for (const code of MURRPLASTIK_GROUP_ORDER) {
  assert.ok(groupCounts[code] >= 2, `Expected >= 2 products in Murrplastik group ${code}, got ${groupCounts[code]}`);
}

const msv = murrProducts.find(p => p.sku === 'MP-MSV-SERIES');
const kdld = murrProducts.find(p => p.sku === 'MP-KDLD-SERIES');
assert.equal(msv?.murrplastikGroup, 'SUV', 'MP-MSV-SERIES must classify as SUV');
assert.equal(kdld?.murrplastikGroup, 'KDH', 'MP-KDLD-SERIES must classify as KDH');

// 2. Verify TECHNICAL_DOCUMENTS all point to real files existing inside public/
assert.equal(TECHNICAL_DOCUMENTS.length, 12, `Expected 12 verified PDF documents, got ${TECHNICAL_DOCUMENTS.length}`);
for (const doc of TECHNICAL_DOCUMENTS) {
  assert.ok(doc.url, `Document ${doc.id} missing url`);
  const relPath = decodeURIComponent(doc.url.replace(/^\//, ''));
  const diskPath = path.join(PUBLIC_DIR, relPath);
  assert.ok(fs.existsSync(diskPath), `Verified PDF file does not exist on disk: ${diskPath}`);
}

// 3. Verify Technical Guides TC-01..TC-06 references
const skuSet = new Set(PRODUCTS.map(p => p.sku));
assert.equal(TECHNICAL_GUIDES.length, 6, 'Expected 6 priority technical guides (TC-01..TC-06)');
for (const guide of TECHNICAL_GUIDES) {
  assert.ok(guide.relatedSkus.length >= 2, `Guide ${guide.code} must link >= 2 related SKUs`);
  for (const sku of guide.relatedSkus) {
    assert.ok(skuSet.has(sku), `Guide ${guide.code} references unknown SKU ${sku}`);
  }
  for (const pdf of guide.pdfDocs) {
    const diskPath = path.join(PUBLIC_DIR, decodeURIComponent(pdf.href.replace(/^\//, '')));
    assert.ok(fs.existsSync(diskPath), `Guide ${guide.code} PDF does not exist on disk: ${diskPath}`);
  }
}

console.log(
  `task019_taxonomy_links_guard PASS: 44/44 Murrplastik normalized across 5 groups (${JSON.stringify(groupCounts)}), 12/12 real PDFs verified on disk, ${TECHNICAL_GUIDES.length}/${TECHNICAL_GUIDES.length} Tech Guides verified.`
);
