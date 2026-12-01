import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Product } from '../src/types';
import { PRODUCTS } from '../src/data';
import { findMatchingVariantForQuery, matchesCatalogQuery, searchCatalog, searchCatalogProducts } from '../src/utils/catalogLoader';
import {
  buildCatalogBrandFacets,
  buildCatalogTechnicalFacets,
  matchesCatalogBrandFacet,
  matchesCatalogTechnicalFacets
} from '../src/utils/catalogFacets';

const fixture = {
  id: 'fixture-cutting-tool',
  name: 'Dao phay carbide',
  sku: 'MILL-04',
  brand: 'OSG',
  category: 'Dụng cụ cắt gọt',
  categorySlug: 'dung-cu-cat-got',
  origin: 'Japan',
  image: '/fixture.webp',
  stock: 1,
  stockStatus: 'In Stock',
  shortDesc: 'Dao phay công nghiệp',
  specs: {
    'Vật liệu phôi': 'Thép hợp kim',
    'Độ cứng phôi': 'HRC 55 - 62',
    'Đường kính': 'Φ4 mm'
  },
  variants: [{
    id: 'fixture-variant',
    name: 'Biến thể 4 mm',
    sku: 'MILL-04-V1',
    specs: { 'Lớp phủ': 'TiAlN' }
  }]
} as Product;

const unrelated = { ...fixture, id: 'fixture-unrelated', sku: 'MILL-08', specs: { 'Đường kính': 'Φ8 mm' }, variants: [] } as Product;

assert.equal(matchesCatalogQuery(fixture, 'HRC 55'), true, 'catalog search matches structured workpiece hardness');
assert.equal(matchesCatalogQuery(fixture, 'phi 4 mm'), true, 'phi query matches the Greek diameter symbol');
assert.equal(matchesCatalogQuery(fixture, 'TiAlN'), true, 'catalog search includes variant specifications');
assert.equal(matchesCatalogQuery(unrelated, 'HRC 55'), false, 'all query tokens must match one product');
assert.equal(matchesCatalogQuery(fixture, '   '), true, 'empty filter does not exclude products');

const results = searchCatalogProducts([unrelated, fixture], 'HRC 55', 8);
assert.equal(results.totalMatches, 1, 'search total counts technical matches');
assert.equal(results.results[0].id, fixture.id, 'technical search returns the matching product');

const catalogHrcProduct = PRODUCTS.find(product => Object.values(product.specs || {}).some(value => /HRC\s*58/i.test(value)));
assert.ok(catalogHrcProduct, 'source catalog contains a structured HRC 58 example');
assert.ok(searchCatalog('HRC 58', 1000).results.some(product => product.id === catalogHrcProduct.id), 'header autocomplete searches actual catalog specifications');

const kyoceraProduct = { ...fixture, id: 'fixture-kyocera', name: 'Kyocera end mill', brand: 'Kyocera' } as Product;
const brandFacets = buildCatalogBrandFacets([fixture, unrelated, kyoceraProduct]);
assert.deepEqual(brandFacets.map(facet => facet.name), ['OSG', 'Kyocera'], 'brand facets are derived from safe catalog brand values and sorted by count');
assert.equal(brandFacets[0].count, 2, 'brand facet counts every matching product');
assert.equal(matchesCatalogBrandFacet(fixture, 'osg'), true, 'brand filtering is case-insensitive');
assert.equal(matchesCatalogBrandFacet(kyoceraProduct, 'OSG'), false, 'brand filtering excludes products from other brands');
assert.equal(matchesCatalogBrandFacet(kyoceraProduct, 'all'), true, 'the all-brands option does not filter products');
assert.ok(buildCatalogBrandFacets(PRODUCTS).some(facet => facet.name === 'Murrplastik'), 'actual catalog data supplies brand facet options');

const verifiedFacetProduct = {
  ...fixture,
  id: 'verified-technical-facets',
  technicalFacets: {
    workpieceMaterials: ['Thép', ' Inox ', 'Thép'],
    coatings: ['TiAlN', 'TiAlN'],
    workpieceHardnessHrc: [55, 60, 55],
    fluteCounts: [2, 4, 4]
  }
} as Product;
const repeatedFacetProduct = {
  ...verifiedFacetProduct,
  id: 'repeated-technical-facets',
  technicalFacets: {
    workpieceMaterials: ['thép'],
    coatings: ['tialn'],
    workpieceHardnessHrc: [55],
    fluteCounts: [4]
  }
} as Product;
const technicalFacetOptions = buildCatalogTechnicalFacets([verifiedFacetProduct, repeatedFacetProduct]);
assert.deepEqual(technicalFacetOptions.workpieceMaterials.map(option => [option.value, option.count]), [['Thép', 2], ['Inox', 1]], 'material options dedupe case-insensitively and count each product once');
assert.deepEqual(technicalFacetOptions.coatings.map(option => [option.value, option.count]), [['TiAlN', 2]], 'coating options dedupe repeated values and normalize case');
assert.deepEqual(technicalFacetOptions.workpieceHardnessHrc.map(option => [option.value, option.count]), [[55, 2], [60, 1]], 'HRC options are explicit numeric values in ascending order');
assert.deepEqual(technicalFacetOptions.fluteCounts.map(option => [option.value, option.count]), [[2, 1], [4, 2]], 'flute-count options are validated and sorted numerically');
assert.equal(matchesCatalogTechnicalFacets(verifiedFacetProduct, { workpieceMaterial: 'thép', coating: 'tialn', workpieceHardnessHrc: 60, fluteCount: 2 }), true, 'multiple technical facets combine with AND semantics and case-insensitive text');
assert.equal(matchesCatalogTechnicalFacets(verifiedFacetProduct, { fluteCount: 3 }), false, 'selected technical facet excludes products without that exact value');
assert.equal(matchesCatalogTechnicalFacets(fixture, { workpieceMaterial: 'Thép' }), false, 'free-text specs alone do not populate or satisfy technical facets');
assert.equal(matchesCatalogTechnicalFacets(fixture, {}), true, 'empty technical selection does not filter products');
const invalidNumericFacetProduct = {
  ...fixture,
  id: 'invalid-numeric-facets',
  technicalFacets: { workpieceHardnessHrc: [-1, 101, Number.NaN], fluteCounts: [0, 1.5, 51] }
} as Product;
assert.deepEqual(buildCatalogTechnicalFacets([invalidNumericFacetProduct]).workpieceHardnessHrc, [], 'invalid HRC metadata is ignored');
assert.deepEqual(buildCatalogTechnicalFacets([invalidNumericFacetProduct]).fluteCounts, [], 'invalid flute-count metadata is ignored');
assert.deepEqual(buildCatalogTechnicalFacets([fixture]), {
  workpieceMaterials: [], coatings: [], workpieceHardnessHrc: [], fluteCounts: []
}, 'legacy free-text material, HRC and coating labels are not inferred as verified facets');
assert.deepEqual(buildCatalogTechnicalFacets(PRODUCTS), {
  workpieceMaterials: [], coatings: [], workpieceHardnessHrc: [], fluteCounts: []
}, 'current source catalog exposes no explicitly verified technical facets');

const gridComponent = readFileSync(new URL('../src/components/VirtualCatalogGrid.tsx', import.meta.url), 'utf8');
assert.match(gridComponent, /id="catalog-brand-filter"/, 'catalog exposes an accessible brand filter control');
assert.match(gridComponent, /brandsList\.map\(brand =>/, 'brand control renders options from catalog facets');
assert.match(gridComponent, /matchesCatalogBrandFacet\(item, selectedBrand\)/, 'selected brand is applied to catalog filtering');
assert.match(gridComponent, /buildCatalogTechnicalFacets\(catalogItems\)/, 'technical filter choices come only from typed product facet data');
assert.match(gridComponent, /matchesCatalogTechnicalFacets\(item/, 'technical facet selections are applied to product filtering');
for (const id of ['catalog-workpiece-material-filter', 'catalog-coating-filter', 'catalog-workpiece-hardness-filter', 'catalog-flute-count-filter']) {
  assert.ok(gridComponent.includes(`id="${id}"`), `catalog exposes the ${id} selector when its verified options exist`);
}

for (const language of ['vi', 'en', 'de', 'zh-CN', 'ja', 'ko', 'th']) {
  const translations = JSON.parse(readFileSync(new URL(`../src/i18n/locales/${language}.json`, import.meta.url), 'utf8'));
  assert.ok(translations.catalog.brand_filter_label, `${language} includes the brand filter label`);
  assert.ok(translations.catalog.all_brands, `${language} includes the all-brands option`);
  for (const key of ['workpiece_material_filter_label', 'all_workpiece_materials', 'coating_filter_label', 'all_coatings', 'workpiece_hardness_filter_label', 'all_workpiece_hardness', 'flute_count_filter_label', 'all_flute_counts']) {
    assert.ok(translations.catalog[key], `${language} includes ${key}`);
  }
}

const msvProd = PRODUCTS.find(p => p.sku === 'MP-MSV-SERIES');
assert.ok(msvProd, 'MP-MSV-SERIES exists in PRODUCTS');
const matchedMpnVar = findMatchingVariantForQuery(msvProd, '83602464');
assert.equal(matchedMpnVar?.sku, '83602464', 'findMatchingVariantForQuery identifies exact variant 83602464');
assert.equal(findMatchingVariantForQuery(msvProd, 'ZZZ-NONEXISTENT-SKU'), undefined, 'unknown SKU matches no variant');

console.log('PASS catalog search and brand facet assertions');
