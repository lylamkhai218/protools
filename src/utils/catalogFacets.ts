import type { Product } from '../types';
import { getSafeBrand } from './brandNormalizer';

export interface CatalogBrandFacet {
  name: string;
  count: number;
}

export interface CatalogValueFacetOption<T extends string | number> {
  value: T;
  count: number;
}

export interface CatalogTechnicalFacetOptions {
  workpieceMaterials: CatalogValueFacetOption<string>[];
  coatings: CatalogValueFacetOption<string>[];
  workpieceHardnessHrc: CatalogValueFacetOption<number>[];
  fluteCounts: CatalogValueFacetOption<number>[];
}

export interface CatalogTechnicalFacetSelection {
  workpieceMaterial?: string;
  coating?: string;
  workpieceHardnessHrc?: number;
  fluteCount?: number;
}

function normalizeBrandFilter(value: string): string {
  return value.trim().toLowerCase();
}

export function buildCatalogBrandFacets(products: readonly Product[]): CatalogBrandFacet[] {
  const brands = new Map<string, CatalogBrandFacet>();

  for (const product of products) {
    const name = getSafeBrand(product.brand, product.name).trim();
    if (!name) continue;

    const key = normalizeBrandFilter(name);
    const facet = brands.get(key);
    if (facet) {
      facet.count += 1;
    } else {
      brands.set(key, { name, count: 1 });
    }
  }

  return [...brands.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en'));
}

export function matchesCatalogBrandFacet(product: Product, selectedBrand: string): boolean {
  const normalizedSelection = normalizeBrandFilter(selectedBrand);
  if (!normalizedSelection || normalizedSelection === 'all') return true;

  return normalizeBrandFilter(getSafeBrand(product.brand, product.name)) === normalizedSelection;
}

function normalizeTechnicalFacetText(value: string): string {
  return value.trim().toLocaleLowerCase();
}

function buildTextFacetOptions(
  products: readonly Product[],
  readValues: (product: Product) => unknown
): CatalogValueFacetOption<string>[] {
  const counts = new Map<string, CatalogValueFacetOption<string>>();

  for (const product of products) {
    const values = readValues(product);
    if (!Array.isArray(values)) continue;

    const seenForProduct = new Set<string>();
    for (const rawValue of values) {
      if (typeof rawValue !== 'string') continue;
      const value = rawValue.trim();
      const key = normalizeTechnicalFacetText(value);
      if (!key || seenForProduct.has(key)) continue;
      seenForProduct.add(key);

      const facet = counts.get(key);
      if (facet) facet.count += 1;
      else counts.set(key, { value, count: 1 });
    }
  }

  return [...counts.values()].sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, 'en'));
}

function buildNumberFacetOptions(
  products: readonly Product[],
  readValues: (product: Product) => unknown,
  isValid: (value: number) => boolean
): CatalogValueFacetOption<number>[] {
  const counts = new Map<number, number>();

  for (const product of products) {
    const values = readValues(product);
    if (!Array.isArray(values)) continue;

    const seenForProduct = new Set<number>();
    for (const rawValue of values) {
      if (typeof rawValue !== 'number' || !Number.isFinite(rawValue) || !isValid(rawValue) || seenForProduct.has(rawValue)) continue;
      seenForProduct.add(rawValue);
      counts.set(rawValue, (counts.get(rawValue) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => a.value - b.value);
}

export function buildCatalogTechnicalFacets(products: readonly Product[]): CatalogTechnicalFacetOptions {
  return {
    workpieceMaterials: buildTextFacetOptions(products, product => product.technicalFacets?.workpieceMaterials),
    coatings: buildTextFacetOptions(products, product => product.technicalFacets?.coatings),
    workpieceHardnessHrc: buildNumberFacetOptions(
      products,
      product => product.technicalFacets?.workpieceHardnessHrc,
      value => value >= 0 && value <= 100
    ),
    fluteCounts: buildNumberFacetOptions(
      products,
      product => product.technicalFacets?.fluteCounts,
      value => Number.isInteger(value) && value >= 1 && value <= 50
    )
  };
}

export function matchesCatalogTechnicalFacets(
  product: Product,
  selection: CatalogTechnicalFacetSelection
): boolean {
  const facets = product.technicalFacets;
  const selectedMaterial = selection.workpieceMaterial?.trim();
  if (selectedMaterial && selectedMaterial.toLowerCase() !== 'all') {
    const normalized = normalizeTechnicalFacetText(selectedMaterial);
    if (!Array.isArray(facets?.workpieceMaterials) || !facets.workpieceMaterials.some(value =>
      typeof value === 'string' && normalizeTechnicalFacetText(value) === normalized
    )) return false;
  }

  const selectedCoating = selection.coating?.trim();
  if (selectedCoating && selectedCoating.toLowerCase() !== 'all') {
    const normalized = normalizeTechnicalFacetText(selectedCoating);
    if (!Array.isArray(facets?.coatings) || !facets.coatings.some(value =>
      typeof value === 'string' && normalizeTechnicalFacetText(value) === normalized
    )) return false;
  }

  if (selection.workpieceHardnessHrc !== undefined && selection.workpieceHardnessHrc !== null) {
    const selected = selection.workpieceHardnessHrc;
    if (!Number.isFinite(selected) || selected < 0 || selected > 100 ||
      !Array.isArray(facets?.workpieceHardnessHrc) || !facets.workpieceHardnessHrc.includes(selected)) return false;
  }

  if (selection.fluteCount !== undefined && selection.fluteCount !== null) {
    const selected = selection.fluteCount;
    if (!Number.isInteger(selected) || selected < 1 || selected > 50 ||
      !Array.isArray(facets?.fluteCounts) || !facets.fluteCounts.includes(selected)) return false;
  }

  return true;
}
