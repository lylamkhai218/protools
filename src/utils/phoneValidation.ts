/**
 * Normalize Vietnamese B2B phone numbers (mobile and enterprise landlines).
 * Accepts spaces, dots, hyphens, parentheses, and +84 / 0084 / 84 prefixes.
 */
export function normalizeVietnamPhone(raw: string): string {
  const stripped = (raw || '').replace(/[\s().-]/g, '');
  if (!stripped) return '';

  if (stripped.startsWith('+84')) {
    return `0${stripped.slice(3)}`;
  }
  if (stripped.startsWith('0084')) {
    return `0${stripped.slice(4)}`;
  }
  if (stripped.startsWith('84') && /^(?:2\d{9}|[35789]\d{8})$/.test(stripped.slice(2))) {
    return `0${stripped.slice(2)}`;
  }
  return stripped;
}

/**
 * Validate normalized Vietnam phone number:
 * - Mobile: 10 digits starting with 03, 05, 07, 08, 09
 * - Enterprise landline: 11 digits starting with 02 (024, 028, 0221, etc.)
 */
export function isValidVietnamPhone(raw: string): boolean {
  const normalized = normalizeVietnamPhone(raw);
  return /^(?:0(?:3|5|7|8|9)\d{8}|02\d{9})$/.test(normalized);
}
