import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PRODUCTS } from '../src/data';
import { MURRPLASTIK_MPN_METADATA } from '../src/data/murrplastikMpnMetadata';
import { searchCatalogProducts } from '../src/utils/catalogLoader';

const FORBIDDEN_KEY_PATTERN = /(price|cost|margin|discount|eur|vnd|usd|surcharge)/i;

const metaKeys = Object.keys(MURRPLASTIK_MPN_METADATA);
assert.ok(metaKeys.length >= 179, `Expected at least 179 verified Murrplastik MPNs, got ${metaKeys.length}`);

for (const [sku, entry] of Object.entries(MURRPLASTIK_MPN_METADATA)) {
  assert.equal(entry.mpn, sku, `Entry MPN ${entry.mpn} must match SKU key ${sku}`);
  for (const field of Object.keys(entry)) {
    assert.ok(!FORBIDDEN_KEY_PATTERN.test(field), `Forbidden price/margin key "${field}" in metadata for ${sku}`);
  }
}

let verifiedVariantCount = 0;
let verifiedProductCount = 0;
let unverifiedC0Found = false;

for (const product of PRODUCTS) {
  if (product.verification?.source === 'Check all products Murrplastik.db') {
    verifiedProductCount += 1;
  }
  for (const variant of product.variants || []) {
    if (variant.mpn) {
      verifiedVariantCount += 1;
      assert.equal(
        variant.verification?.source,
        'Check all products Murrplastik.db',
        `Variant ${variant.sku} must include verification provenance`
      );
      assert.ok(
        variant.verification.matchedFields.includes('mpn'),
        `Variant ${variant.sku} verification must record 'mpn'`
      );
    }
    if (String(variant.sku || '').startsWith('C0')) {
      unverifiedC0Found = true;
      assert.equal(variant.mpn, undefined, `CAD placeholder code ${variant.sku} must NOT receive fabricated MPN`);
    }
  }
}

assert.ok(verifiedVariantCount >= 179, `Expected >= 179 verified variants in PRODUCTS, got ${verifiedVariantCount}`);
assert.ok(verifiedProductCount >= 27, `Expected >= 27 Murrplastik product series with verification, got ${verifiedProductCount}`);
assert.ok(unverifiedC0Found, 'Expected C0* CAD variant codes to remain unverified without fabricated MPN');

const catalogIndexPath = path.resolve('public/data/catalog_index.json');
const catalogIndex = JSON.parse(fs.readFileSync(catalogIndexPath, 'utf-8')) as typeof PRODUCTS;
let catalogVerifiedVariants = 0;
for (const product of catalogIndex) {
  for (const variant of product.variants || []) {
    if (variant.mpn) catalogVerifiedVariants += 1;
  }
}
assert.equal(
  catalogVerifiedVariants,
  verifiedVariantCount,
  `public/data/catalog_index.json verified variant count (${catalogVerifiedVariants}) must match PRODUCTS (${verifiedVariantCount})`
);

for (const probeSku of ['83164156', '83602464', '87822034']) {
  const { results, totalMatches } = searchCatalogProducts(PRODUCTS, probeSku, 5);
  assert.ok(totalMatches >= 1 && results.length >= 1, `Search for exact Murrplastik MPN ${probeSku} must return >= 1 result`);
  const topHit = results[0];
  const hasExactVariant = (topHit.variants || []).some(v => v.sku === probeSku || v.mpn === probeSku);
  assert.ok(
    hasExactVariant || topHit.sku === probeSku || topHit.mpn === probeSku,
    `Top search hit for ${probeSku} must contain exact SKU/MPN, got ${topHit.sku}`
  );
}

console.log(
  `murrplastik_mpn_sync_guard PASS: ${verifiedVariantCount} verified variants across ${verifiedProductCount} series, zero price leaks, exact variant MPN search verified.`
);
