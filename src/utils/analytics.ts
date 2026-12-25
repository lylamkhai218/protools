import { Product } from '../types';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
      push?: (...args: unknown[]) => void;
    };
    _fbq?: unknown;
  }
}

const DEFAULT_GA4_MEASUREMENT_ID = 'G-8WD0RV4Y1S';
const DEFAULT_META_PIXEL_ID = '840930358488787';
const GA4_ID_PATTERN = /^G-[A-Z0-9]{6,16}$/;
const META_PIXEL_ID_PATTERN = /^\d{10,20}$/;
const LOCALHOST_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);
const PII_KEY_PATTERN = /(email|mail|phone|tel|mobile|contact|company|customer|fullname|address|location|note|tax|mst|zalo_id|ip_address|hp_fax)/i;
const EMAIL_VALUE_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const VN_PHONE_VALUE_PATTERN = /(?:\+?84|0)(?:3|5|7|8|9)\d{8}\b/;

const ALLOWED_SAFE_STRING_KEYS = new Set([
  'item_id',
  'item_name',
  'item_brand',
  'item_category',
  'page_path',
  'page_title',
  'search_term',
  'spec_tab',
  'doc_type',
  'doc_ref',
  'channel',
  'source',
  'campaign_id',
  'rfq_reference',
]);

let initializedMeasurementId: string | null = null;

export function getConfiguredMetaPixelId(): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, unknown> })?.env;
    const raw = typeof env?.VITE_META_PIXEL_ID === 'string' && env.VITE_META_PIXEL_ID.trim()
      ? env.VITE_META_PIXEL_ID.trim()
      : DEFAULT_META_PIXEL_ID;
    return META_PIXEL_ID_PATTERN.test(raw) ? raw : '';
  } catch {
    return DEFAULT_META_PIXEL_ID;
  }
}

function initMetaPixel(): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') return '';
  if (LOCALHOST_HOSTS.has(window.location.hostname)) return '';

  const pixelId = getConfiguredMetaPixelId();
  if (!pixelId) return '';
  const win = window as unknown as Record<string, unknown>;
  if (win.__protoolsMetaPixelBootstrapped === pixelId && typeof window.fbq === 'function') {
    return pixelId;
  }

  if (typeof window.fbq !== 'function') {
    const fbqStub = function fbq() {
      if (fbqStub.callMethod) {
        // eslint-disable-next-line prefer-rest-params
        fbqStub.callMethod.apply(fbqStub, arguments as unknown as unknown[]);
      } else {
        // eslint-disable-next-line prefer-rest-params
        fbqStub.queue?.push(arguments);
      }
    } as NonNullable<Window['fbq']>;
    fbqStub.push = fbqStub;
    fbqStub.loaded = true;
    fbqStub.version = '2.0';
    fbqStub.queue = [];
    window.fbq = fbqStub;
    if (!window._fbq) window._fbq = fbqStub;
  }

  window.fbq('init', pixelId);

  if (!document.getElementById('protools-meta-pixel-script')) {
    const script = document.createElement('script');
    script.id = 'protools-meta-pixel-script';
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }

  win.__protoolsMetaPixelBootstrapped = pixelId;
  return pixelId;
}

function dispatchMetaPixelEvent(eventName: string, cleanParams: Record<string, string | number | boolean>): void {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  if (LOCALHOST_HOSTS.has(window.location.hostname)) return;

  switch (eventName) {
    case 'page_view':
      window.fbq('track', 'PageView');
      break;
    case 'view_item':
      window.fbq('track', 'ViewContent', {
        ...(cleanParams.item_id ? { content_ids: [String(cleanParams.item_id)] } : {}),
        ...(cleanParams.item_name ? { content_name: String(cleanParams.item_name) } : {}),
        content_type: 'product',
      });
      break;
    case 'search':
      if (cleanParams.search_term) {
        window.fbq('track', 'Search', { search_string: String(cleanParams.search_term) });
      }
      break;
    case 'add_to_quote':
      window.fbq('track', 'AddToCart', {
        ...(cleanParams.item_id ? { content_ids: [String(cleanParams.item_id)] } : {}),
        ...(cleanParams.item_name ? { content_name: String(cleanParams.item_name) } : {}),
        content_type: 'product',
        ...(typeof cleanParams.quantity === 'number' ? { num_items: cleanParams.quantity } : {}),
      });
      break;
    case 'begin_rfq':
      window.fbq('track', 'InitiateCheckout', {
        ...(typeof cleanParams.item_count === 'number' ? { num_items: cleanParams.item_count } : {}),
      });
      break;
    case 'generate_lead':
      window.fbq('track', 'Lead', {
        ...(typeof cleanParams.item_count === 'number' ? { num_items: cleanParams.item_count } : {}),
      });
      break;
    case 'click_phone':
    case 'click_zalo':
    case 'click_email':
      window.fbq('track', 'Contact', {
        ...(cleanParams.channel ? { content_category: String(cleanParams.channel) } : {}),
      });
      break;
    default:
      break;
  }
}

export function getConfiguredGa4Id(): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, unknown> })?.env;
    const raw = typeof env?.VITE_GA4_MEASUREMENT_ID === 'string' && env.VITE_GA4_MEASUREMENT_ID.trim()
      ? env.VITE_GA4_MEASUREMENT_ID.trim()
      : DEFAULT_GA4_MEASUREMENT_ID;
    return GA4_ID_PATTERN.test(raw) ? raw : '';
  } catch {
    return DEFAULT_GA4_MEASUREMENT_ID;
  }
}

/**
 * Strip PII keys and redact email/phone patterns before dispatching any telemetry.
 */
export function sanitizeAnalyticsParams(params: Record<string, unknown>): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, rawVal] of Object.entries(params || {})) {
    if (!key || PII_KEY_PATTERN.test(key)) {
      continue;
    }
    if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
      clean[key] = rawVal;
      continue;
    }
    if (typeof rawVal === 'boolean') {
      clean[key] = rawVal;
      continue;
    }
    if (typeof rawVal === 'string') {
      const trimmed = rawVal.trim().slice(0, 120);
      if (!trimmed) continue;
      if (EMAIL_VALUE_PATTERN.test(trimmed)) continue;
      if (key !== 'item_id' && VN_PHONE_VALUE_PATTERN.test(trimmed.replace(/[\s.-]/g, ''))) continue;
      if (!ALLOWED_SAFE_STRING_KEYS.has(key) && PII_KEY_PATTERN.test(trimmed)) continue;
      clean[key] = trimmed;
    }
  }
  return clean;
}

export function initAnalytics(): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') return '';
  if (LOCALHOST_HOSTS.has(window.location.hostname)) return '';

  const measurementId = getConfiguredGa4Id();
  if (!measurementId) {
    initMetaPixel();
    return '';
  }

  const win = window as unknown as Record<string, unknown>;
  if (initializedMeasurementId === measurementId) {
    initMetaPixel();
    return measurementId;
  }

  if (win.__protoolsGa4Bootstrapped === measurementId && typeof window.gtag === 'function') {
    initializedMeasurementId = measurementId;
    initMetaPixel();
    return measurementId;
  }

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    // Must push genuine `arguments` (never a rest Array) so gtag.js processes queued commands.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: false });

  if (!document.getElementById('protools-ga4-script')) {
    const script = document.createElement('script');
    script.id = 'protools-ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }

  win.__protoolsGa4Bootstrapped = measurementId;
  initializedMeasurementId = measurementId;
  initMetaPixel();
  return measurementId;
}

export function trackEvent(eventName: string, params: Record<string, unknown> = {}): boolean {
  if (!eventName || typeof window === 'undefined') return false;
  if (LOCALHOST_HOSTS.has(window.location.hostname)) return false;

  const cleanParams = sanitizeAnalyticsParams(params);
  let sent = false;
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, cleanParams);
    sent = true;
  }
  if (typeof window.fbq === 'function') {
    dispatchMetaPixelEvent(eventName, cleanParams);
    sent = true;
  }
  return sent;
}

export function trackPageView(pagePath: string, pageTitle?: string): void {
  trackEvent('page_view', {
    page_path: pagePath || '/',
    page_title: pageTitle || (typeof document !== 'undefined' ? document.title : ''),
  });
}

export function trackViewItem(product: Pick<Product, 'id' | 'sku' | 'name' | 'brand' | 'category'>): void {
  trackEvent('view_item', {
    item_id: product.sku || product.id,
    item_name: product.name,
    item_brand: product.brand,
    item_category: product.category,
  });
}

export function trackViewItemList(categorySlug: string, itemCount: number): void {
  trackEvent('view_item_list', {
    item_category: categorySlug || 'all',
    item_count: itemCount,
  });
}

export function trackSearch(query: string, matchCount: number): void {
  const cleanQuery = query.trim();
  if (!cleanQuery) return;
  trackEvent('search', {
    search_term: cleanQuery,
    match_count: matchCount,
  });
}

export function trackViewTechnicalSpecs(sku: string, tabName: string): void {
  trackEvent('view_technical_specs', {
    item_id: sku,
    spec_tab: tabName,
  });
}

export function trackDownloadDatasheet(docRef: string, docType: string): void {
  trackEvent('download_datasheet', {
    doc_ref: docRef,
    doc_type: docType,
  });
}

export function trackAddToQuote(product: Pick<Product, 'id' | 'sku' | 'name' | 'brand' | 'category'>, quantity = 1): void {
  trackEvent('add_to_quote', {
    item_id: product.sku || product.id,
    item_name: product.name,
    item_brand: product.brand,
    item_category: product.category,
    quantity,
  });
}

export function trackBeginRfq(itemCount: number): void {
  if (itemCount <= 0) return;
  trackEvent('begin_rfq', {
    item_count: itemCount,
  });
}

/**
 * Only fire generate_lead after server confirms persistence (never for RFQ-LOCAL mocks).
 */
export function trackGenerateLead(rfqReference: string, itemCount: number, isLocalMock: boolean): boolean {
  if (isLocalMock) return false;
  if (!rfqReference || rfqReference.startsWith('RFQ-LOCAL')) return false;
  return trackEvent('generate_lead', {
    rfq_reference: rfqReference,
    item_count: itemCount,
  });
}

export function trackContactClick(channel: 'phone' | 'zalo' | 'email', source: string): void {
  const eventMap: Record<'phone' | 'zalo' | 'email', string> = {
    phone: 'click_phone',
    zalo: 'click_zalo',
    email: 'click_email',
  };
  trackEvent(eventMap[channel], {
    channel,
    source,
  });
}

export function trackPromoCtaClick(campaignId: string): void {
  trackEvent('promo_cta_click', {
    campaign_id: campaignId,
  });
}
