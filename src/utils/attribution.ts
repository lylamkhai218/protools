const STORAGE_KEY = 'protools_first_touch_v1';

export interface FirstTouchAttribution {
  landingPath: string;
  referrerHost: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  capturedAt: string;
}

function safeClean(value: string | null | undefined, maxLen = 80): string {
  if (!value) return '';
  return value.replace(/[\r\n<>]/g, ' ').trim().slice(0, maxLen);
}

function extractReferrerHost(ref: string): string {
  if (!ref) return 'direct';
  try {
    const u = new URL(ref);
    if (u.hostname.includes('protools.com.vn')) return 'internal';
    return safeClean(u.hostname, 60) || 'direct';
  } catch {
    return 'direct';
  }
}

export function captureFirstTouch(): void {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') return;
  try {
    if (sessionStorage.getItem(STORAGE_KEY)) return;
    const params = new URLSearchParams(window.location.search || '');
    const record: FirstTouchAttribution = {
      landingPath: safeClean(window.location.pathname || '/', 100),
      referrerHost: extractReferrerHost(document.referrer || ''),
      utmSource: safeClean(params.get('utm_source'), 50),
      utmMedium: safeClean(params.get('utm_medium'), 50),
      utmCampaign: safeClean(params.get('utm_campaign'), 60),
      capturedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function getFirstTouchAttribution(): FirstTouchAttribution | null {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as FirstTouchAttribution;
  } catch {
    return null;
  }
}

export function formatAttributionNote(): string {
  const attr = getFirstTouchAttribution();
  if (!attr) return '';
  const channel = attr.utmSource
    ? `${attr.utmSource}${attr.utmMedium ? `/${attr.utmMedium}` : ''}`
    : attr.referrerHost;
  const parts = [`Nguồn: ${channel}`, `Trang vào: ${attr.landingPath}`];
  if (attr.utmCampaign) parts.push(`Chiến dịch: ${attr.utmCampaign}`);
  return `[${parts.join(' | ')}]`;
}
