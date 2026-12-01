import { Product, ProductVariant } from '../types';
import { PRODUCTS } from '../data';

let cachedCatalog: Product[] | null = null;
let catalogPromise: Promise<Product[]> | null = null;

/**
 * Loads the curated 104 product catalog.
 * Synchronizes with disabled_products.json from AdminCP if any product is unpublished.
 */
export async function loadCatalogIndex(): Promise<Product[]> {
  if (cachedCatalog) {
    return cachedCatalog;
  }

  if (catalogPromise) {
    return catalogPromise;
  }

  catalogPromise = (async () => {
    try {
      const fullCatalog = [...PRODUCTS];

      // Real-time sync: Check if any products have been disabled (status=0) via AdminCP
      try {
        const disabledRes = await fetch('/data/disabled_products.json?v=' + Date.now(), { cache: 'no-cache' });
        if (disabledRes.ok) {
          const disabledList = await disabledRes.json();
          if (Array.isArray(disabledList) && disabledList.length > 0) {
            const disabledSet = new Set(disabledList.map(s => String(s).toLowerCase().trim()));
            cachedCatalog = fullCatalog.filter(p => {
              const sku = String(p.sku || '').toLowerCase().trim();
              const id = String(p.id || '').toLowerCase().trim();
              return !disabledSet.has(sku) && !disabledSet.has(id);
            });
            return cachedCatalog;
          }
        }
      } catch {
        // Graceful fallback: ignore if disabled_products.json does not exist
      }

      cachedCatalog = fullCatalog;
      return cachedCatalog;
    } catch (err) {
      console.warn('Could not load catalog, falling back to PRODUCTS:', err);
    }
    cachedCatalog = PRODUCTS;
    return cachedCatalog;
  })();

  return catalogPromise;
}

/**
 * Synchronous getter: returns cached catalog if already loaded, otherwise fallback PRODUCTS.
 */
export function getCachedCatalog(): Product[] {
  return cachedCatalog || PRODUCTS;
}

/**
 * Returns true if the curated catalog is cached in memory.
 */
export function isCatalogLoaded(): boolean {
  return cachedCatalog !== null;
}

export interface SearchResultItem {
  product: Product;
  score: number;
}

export function normalizeCatalogSearchText(value: unknown): string {
  return String(value ?? '').toLowerCase().replace(/[φΦøØ]/g, 'phi').replace(/[–—−]/g, '-');
}

export function getProductSearchText(product: Product): string {
  const productSpecs = Object.entries(product.specs || {}).flatMap(([label, value]) => [label, value]);
  const variantText = (product.variants || []).flatMap(variant => [
    variant.name,
    variant.sku || '',
    variant.mpn || '',
    variant.hsCode || '',
    variant.shortDesc || '',
    ...(variant.highlights || []),
    ...Object.entries(variant.specs || {}).flatMap(([label, value]) => [label, value])
  ]);

  return normalizeCatalogSearchText([
    product.sku,
    product.mpn || '',
    product.hsCode || '',
    product.name,
    product.brand,
    product.category,
    product.tags || '',
    product.shortDesc,
    ...(product.highlights || []),
    ...productSpecs,
    ...variantText
  ].join(' '));
}

function getCompactCodeCandidates(product: Product): string[] {
  const rawCodes = [
    product.sku,
    product.mpn,
    ...(product.variants || []).flatMap(v => [v.sku, v.mpn])
  ].filter((code): code is string => Boolean(code));

  return rawCodes
    .map(code => normalizeCatalogSearchText(code).replace(/[-_.\s]/g, ''))
    .filter(Boolean);
}

function matchesNormalizedCatalogQuery(product: Product, searchableText: string, normalizedQuery: string): boolean {
  const compactCandidates = getCompactCodeCandidates(product);
  return normalizedQuery.split(/\s+/).filter(Boolean).every(token => {
    const compactToken = token.replace(/[-_.\s]/g, '');
    return searchableText.includes(token) || (compactToken.length >= 2 && compactCandidates.some(c => c.includes(compactToken)));
  });
}

export function matchesCatalogQuery(product: Product, query: string): boolean {
  const normalizedQuery = normalizeCatalogSearchText(query.trim());
  if (!normalizedQuery) return true;
  return matchesNormalizedCatalogQuery(product, getProductSearchText(product), normalizedQuery);
}

export function findMatchingVariantForQuery(product: Product, query: string): ProductVariant | undefined {
  const q = normalizeCatalogSearchText(query.trim());
  if (!q || !product.variants || product.variants.length === 0) return undefined;
  const compactQ = q.replace(/[-_.\s]/g, '');

  // Exact match on variant sku or mpn first
  const exact = product.variants.find(v => {
    const codes = [v.sku, v.mpn].filter((c): c is string => Boolean(c)).map(c => normalizeCatalogSearchText(c));
    const compactCodes = codes.map(c => c.replace(/[-_.\s]/g, ''));
    return codes.some(c => c === q) || (compactQ.length >= 2 && compactCodes.some(c => c === compactQ));
  });
  if (exact) return exact;

  // Prefix match fallback
  return product.variants.find(v => {
    const codes = [v.sku, v.mpn].filter((c): c is string => Boolean(c)).map(c => normalizeCatalogSearchText(c));
    const compactCodes = codes.map(c => c.replace(/[-_.\s]/g, ''));
    return codes.some(c => c.startsWith(q)) || (compactQ.length >= 2 && compactCodes.some(c => c.startsWith(compactQ)));
  });
}

export function searchCatalogProducts(catalog: Product[], query: string, limit = 8): { results: Product[]; totalMatches: number } {
  const q = normalizeCatalogSearchText(query.trim());
  if (!q) return { results: [], totalMatches: 0 };

  const compactQ = q.replace(/[-_.\s]/g, '');
  const matched: SearchResultItem[] = [];

  for (const product of catalog) {
    const searchableText = getProductSearchText(product);
    if (!matchesNormalizedCatalogQuery(product, searchableText, q)) continue;

    const codeCandidates = [
      product.sku,
      product.mpn,
      ...(product.variants || []).flatMap(v => [v.sku, v.mpn])
    ]
      .filter((c): c is string => Boolean(c))
      .map(c => normalizeCatalogSearchText(c));
    const compactCandidates = codeCandidates.map(c => c.replace(/[-_.\s]/g, ''));

    const name = normalizeCatalogSearchText(product.name || '');
    const brand = normalizeCatalogSearchText(product.brand || '');
    const category = normalizeCatalogSearchText(product.category || '');
    let score = 0;

    if (codeCandidates.some(c => c === q) || (compactQ.length >= 2 && compactCandidates.some(c => c === compactQ))) {
      score += 200;
    } else if (codeCandidates.some(c => c.startsWith(q)) || (compactQ.length >= 2 && compactCandidates.some(c => c.startsWith(compactQ)))) {
      score += 120;
    } else if (codeCandidates.some(c => c.includes(q)) || (compactQ.length >= 2 && compactCandidates.some(c => c.includes(compactQ)))) {
      score += 80;
    }

    if (name.startsWith(q)) score += 60;
    else if (name.includes(q)) score += 40;
    if (brand.includes(q)) score += 30;
    if (category.includes(q)) score += 20;
    if (searchableText.includes(q)) score += 10;
    matched.push({ product, score });
  }

  matched.sort((a, b) => b.score - a.score);
  return { results: matched.slice(0, limit).map(item => item.product), totalMatches: matched.length };
}

/**
 * High-performance multi-term fuzzy search across the catalog.
 * Supports SKU, model, name, brand, category, technical tags, descriptions and specifications.
 */
export function searchCatalog(query: string, limit = 8): { results: Product[]; totalMatches: number } {
  return searchCatalogProducts(getCachedCatalog(), query, limit);
}
