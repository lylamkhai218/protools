import { PRODUCTS } from '../data';
import { Product, ProductVariant } from '../types';
import { WarehousePartMatch, WarehouseSeriesMatch } from './mpChainTypes';

function parseVndPrice(priceStr?: string): number {
  if (!priceStr) return 0;
  const digits = priceStr.replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

function toPartMatch(product: Product, variant: ProductVariant): WarehousePartMatch {
  return {
    sku: variant.sku || variant.id,
    name: variant.name,
    stock: variant.stock ?? product.stock ?? 0,
    priceText: variant.price || product.price,
    priceNumericVnd: parseVndPrice(variant.price || product.price),
    unit: variant.unit || product.unit || 'Cái',
    image: variant.image || product.image,
    product,
  };
}

function findProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

function findVariant(product: Product | undefined, predicate: (v: ProductVariant) => boolean): WarehousePartMatch | undefined {
  if (!product?.variants) return undefined;
  const matched = product.variants.find(predicate);
  return matched ? toPartMatch(product, matched) : undefined;
}

/**
 * Checks whether a Murrplastik chain series (by OrderKey code or series name)
 * maps to live Hanoi warehouse stock SKUs in src/data.ts (EVOCHAIN MAX MP 420 / 560 / 800).
 */
export function resolveWarehouseMatch(
  seriesCode: string,
  seriesName: string,
  biMm?: number,
  radiusMm?: number
): WarehouseSeriesMatch | undefined {
  const normalizedName = seriesName.toUpperCase();
  const is420 =
    seriesCode === '0420' ||
    normalizedName.includes('420') ||
    /\bMP\s*42(\b|\.)/.test(normalizedName);
  const is560 =
    seriesCode === '0560' ||
    normalizedName.includes('560') ||
    /\bMP\s*56(\b|\.)/.test(normalizedName);
  const is800 =
    seriesCode === '0800' ||
    normalizedName.includes('800') ||
    /\bMP\s*80(\b|\.)/.test(normalizedName);

  if (!is420 && !is560 && !is800) {
    return undefined;
  }

  if (is420) {
    const parent = findProductById('1073');
    const sg = findProductById('MP-FAM-SG420');
    const rs = findProductById('MP-FAM-RS');
    const tr = findProductById('MP-FAM-TR');
    const ka = findProductById('MP-FAM-KA');

    const paddedR = radiusMm ? `R${radiusMm}` : '';
    const sidePlateInner =
      (paddedR && findVariant(sg, (v) => v.name.toUpperCase().includes('INNER') && v.name.toUpperCase().includes(paddedR))) ||
      findVariant(sg, (v) => v.name.toUpperCase().includes('INNER'));
    const sidePlateOuter = findVariant(sg, (v) => v.name.toUpperCase().includes('OUTER'));

    const targetBi = biMm ? String(biMm).padStart(3, '0') : '100';
    const crossbar =
      findVariant(rs, (v) => v.name.toUpperCase().includes(`RS ${targetBi}-40`)) ||
      findVariant(rs, (v) => v.name.toUpperCase().includes('-40 BRIDGE'));

    const separator = findVariant(tr, (v) => v.name.toUpperCase().includes('TR 420'));
    const shelfSupport = findVariant(tr, (v) => v.name.toUpperCase().includes('RTT 420'));
    const bracketMale = findVariant(ka, (v) => v.name.toUpperCase().includes('KA 420') && v.name.toUpperCase().includes('MALE') && !v.name.toUpperCase().includes('FEMALE'));
    const bracketFemale = findVariant(ka, (v) => v.name.toUpperCase().includes('KA 420') && v.name.toUpperCase().includes('FEMALE'));

    return {
      seriesCode,
      familyLabel: 'EVOCHAIN MAX MP 420 (Kho Hà Nội)',
      inStock: true,
      parentProduct: parent || sg,
      sidePlateInner,
      sidePlateOuter,
      crossbar,
      separator,
      shelfSupport,
      bracketMale,
      bracketFemale,
    };
  }

  if (is560) {
    const parent = findProductById('1071');
    const sg = findProductById('MP-FAM-SG560');
    const rs = findProductById('MP-FAM-RS');
    const tr = findProductById('MP-FAM-TR');
    const ka = findProductById('MP-FAM-KA');

    const paddedR = radiusMm ? `R${radiusMm}` : '';
    const sidePlateInner =
      (paddedR && findVariant(sg, (v) => v.name.toUpperCase().includes('INNER') && v.name.toUpperCase().includes(paddedR))) ||
      findVariant(sg, (v) => v.name.toUpperCase().includes('INNER'));
    const sidePlateOuter = findVariant(sg, (v) => v.name.toUpperCase().includes('OUTER'));

    const targetBi = biMm ? String(biMm).padStart(3, '0') : '150';
    const crossbar =
      findVariant(rs, (v) => v.name.toUpperCase().includes(`RS ${targetBi}-50`)) ||
      findVariant(rs, (v) => v.name.toUpperCase().includes('-50 BRIDGE'));

    const separator = findVariant(tr, (v) => v.name.toUpperCase().includes('TR 560'));
    const shelfSupport = findVariant(tr, (v) => v.name.toUpperCase().includes('RTT 560'));
    const bracketMale = findVariant(ka, (v) => v.name.toUpperCase().includes('KA 560') && v.name.toUpperCase().includes('MALE') && !v.name.toUpperCase().includes('FEMALE'));
    const bracketFemale = findVariant(ka, (v) => v.name.toUpperCase().includes('KA 560') && v.name.toUpperCase().includes('FEMALE'));
    const glideShoe = findVariant(ka, (v) => v.name.toUpperCase().includes('GS 560'));

    return {
      seriesCode,
      familyLabel: 'EVOCHAIN MAX MP 560 (Kho Hà Nội)',
      inStock: true,
      parentProduct: parent || sg,
      sidePlateInner,
      sidePlateOuter,
      crossbar,
      separator,
      shelfSupport,
      bracketMale,
      bracketFemale,
      glideShoe,
    };
  }

  // MP 800
  const parent800 = findProductById('1072');
  return {
    seriesCode,
    familyLabel: 'EVOCHAIN MAX MP 800 (Kho Hà Nội)',
    inStock: Boolean(parent800),
    parentProduct: parent800,
  };
}

export function isSeriesInHanoiStock(seriesCode: string, seriesName: string): boolean {
  return Boolean(resolveWarehouseMatch(seriesCode, seriesName)?.inStock);
}
