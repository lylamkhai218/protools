import type { ProductVariant } from '../types';

const IDENTIFIER_FIELD = /^(sku|mã\s*(sku|sản phẩm)(\s*\(id\))?|product\s*code)$/i;

const DIMENSION_COLUMNS = [
  { key: 'cuttingDiameterMm', label: 'Đường kính cắt D (mm)' },
  { key: 'shankDiameterMm', label: 'Đường kính cán d (mm)' },
  { key: 'fluteLengthMm', label: 'Chiều dài me l (mm)' },
  { key: 'overallLengthMm', label: 'Tổng chiều dài L (mm)' },
  { key: 'cornerRadiusMm', label: 'Bán kính góc R (mm)' }
] as const;

type DimensionKey = typeof DIMENSION_COLUMNS[number]['key'];

const SYMBOL_ALIASES: Record<string, DimensionKey> = {
  D: 'cuttingDiameterMm',
  'D (mm)': 'cuttingDiameterMm',
  d: 'shankDiameterMm',
  'd (mm)': 'shankDiameterMm',
  l: 'fluteLengthMm',
  'l (mm)': 'fluteLengthMm',
  L: 'overallLengthMm',
  'L (mm)': 'overallLengthMm',
  R: 'cornerRadiusMm',
  'R (mm)': 'cornerRadiusMm'
};

const NAMED_ALIASES: Record<string, DimensionKey> = {
  'đường kính me': 'cuttingDiameterMm',
  'đường kính cắt': 'cuttingDiameterMm',
  'đường kính cán': 'shankDiameterMm',
  'đường kính chuôi': 'shankDiameterMm',
  'chiều dài me': 'fluteLengthMm',
  'chiều dài cắt': 'fluteLengthMm',
  'tổng chiều dài': 'overallLengthMm',
  'chiều dài tổng': 'overallLengthMm',
  'bán kính góc': 'cornerRadiusMm'
};

export function getVariantDimensionKey(specKey: string): DimensionKey | undefined {
  const trimmed = specKey.trim();
  if (SYMBOL_ALIASES[trimmed]) return SYMBOL_ALIASES[trimmed];
  const normalized = trimmed.toLocaleLowerCase().replace(/\s*\([^)]*\)\s*$/, '').trim();
  return NAMED_ALIASES[normalized];
}

/** Return typed D/d/l/L/R columns, then differing explicit legacy spec fields. */
export function getVariantSpecColumns(variants: readonly ProductVariant[]): string[] {
  const typedColumns = DIMENSION_COLUMNS.filter(column => {
    const values = new Set<number>();
    for (const variant of variants) {
      const value = variant.dimensions?.[column.key];
      if (typeof value === 'number' && Number.isFinite(value)) values.add(value);
    }
    return values.size > 1;
  });
  const varyingDimensionKeys = new Set<DimensionKey>(typedColumns.map(column => column.key));
  const keys = Array.from(new Set(variants.flatMap(variant => Object.keys(variant.specs || {}))));
  const legacyColumns = keys.filter(key => {
    if (IDENTIFIER_FIELD.test(key.trim())) return false;
    const values = new Set(variants.map(variant => String(variant.specs?.[key] || '').trim()).filter(Boolean));
    if (values.size <= 1) return false;
    const alias = getVariantDimensionKey(key);
    return !alias || !varyingDimensionKeys.has(alias);
  });

  return [...typedColumns.map(column => column.label), ...legacyColumns];
}

export function getVariantSpecValue(variant: ProductVariant, column: string): string {
  const dimension = DIMENSION_COLUMNS.find(candidate => candidate.label === column);
  if (dimension) {
    const value = variant.dimensions?.[dimension.key];
    return typeof value === 'number' && Number.isFinite(value) ? String(value) : '—';
  }
  return String(variant.specs?.[column] || '—');
}
