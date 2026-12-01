// AUTO-GENERATED FROM src/utils/promoScheduleCore.js - DO NOT EDIT DIRECTLY.
(function (globalScope) {
  'use strict';
/**
 * Single Source of Truth for Vietnamese Solar/Lunar CTA Popup Scheduling.
 * Synced automatically to public/murrplastik/assets/js/promo-schedule.js via Vite.
 */

const PI = Math.PI;
const DEFAULT_ASSET_PREFIX = '/murrplastik/assets/images/popup_cta_img';
const DEFAULT_ASSET_VERSION = '20261117';

const PROMO_CAMPAIGNS = {
  'chao-nam-moi': {
    id: 'chao-nam-moi',
    label: 'Chào Năm Mới',
    imageFile: 'popup-cta-bao-gia-chao-nam-moi.webp',
    alt: 'Nhận báo giá ngay hôm nay - Chào Năm Mới | T&T Vina Industrial - Protools',
    priority: 1,
  },
  'tet-nguyen-dan': {
    id: 'tet-nguyen-dan',
    label: 'Chào Tết Nguyên Đán',
    imageFile: 'popup-cta-bao-gia-tet-nguyen-dan.webp',
    alt: 'Nhận báo giá ngay hôm nay - Chào Tết Nguyên Đán | T&T Vina Industrial - Protools',
    priority: 2,
  },
  '8-3': {
    id: '8-3',
    label: 'Chúc Mừng Ngày 8/3',
    imageFile: 'popup-cta-bao-gia-8-3.webp',
    alt: 'Nhận báo giá ngay hôm nay - Chúc mừng ngày 8/3 | T&T Vina Industrial - Protools',
    priority: 3,
  },
  'gio-to-hung-vuong': {
    id: 'gio-to-hung-vuong',
    label: 'Giỗ Tổ Hùng Vương',
    imageFile: 'popup-cta-bao-gia-gio-to-hung-vuong.webp',
    alt: 'Nhận báo giá ngay hôm nay - Hướng về cội nguồn Giỗ Tổ Hùng Vương | T&T Vina Industrial - Protools',
    priority: 4,
  },
  '30-4-1-5': {
    id: '30-4-1-5',
    label: 'Chào Mừng 30/4 - 1/5',
    imageFile: 'popup-cta-bao-gia-30-4-1-5.webp',
    alt: 'Nhận báo giá ngay hôm nay - Chào mừng 30/4 - 1/5 | T&T Vina Industrial - Protools',
    priority: 5,
  },
  'quoc-khanh-2-9': {
    id: 'quoc-khanh-2-9',
    label: 'Chào Mừng Quốc Khánh 2/9',
    imageFile: 'popup-cta-bao-gia-quoc-khanh-2-9.webp',
    alt: 'Nhận báo giá ngay hôm nay - Chào mừng Quốc Khánh 2/9 | T&T Vina Industrial - Protools',
    priority: 6,
  },
  '20-10': {
    id: '20-10',
    label: 'Chúc Mừng Ngày 20/10',
    imageFile: 'popup-cta-bao-gia-20-10.webp',
    alt: 'Nhận báo giá ngay hôm nay - Chúc mừng ngày 20/10 | T&T Vina Industrial - Protools',
    priority: 7,
  },
  'giang-sinh': {
    id: 'giang-sinh',
    label: 'Mừng Giáng Sinh',
    imageFile: 'popup-cta-bao-gia-giang-sinh.webp',
    alt: 'Nhận báo giá ngay hôm nay - Mừng Giáng Sinh | T&T Vina Industrial - Protools',
    priority: 8,
  },
  'mua-xuan': {
    id: 'mua-xuan',
    label: 'Chào Xuân Mới',
    imageFile: 'popup-cta-bao-gia-mua-xuan.webp',
    alt: 'Nhận báo giá ngay hôm nay - Chào Xuân Mới | T&T Vina Industrial - Protools',
    priority: 9,
  },
  'mua-he': {
    id: 'mua-he',
    label: 'Chào Hè Rực Rỡ',
    imageFile: 'popup-cta-bao-gia-mua-he.webp',
    alt: 'Nhận báo giá ngay hôm nay - Chào Hè Rực Rỡ | T&T Vina Industrial - Protools',
    priority: 10,
  },
  'trung-thu': {
    id: 'trung-thu',
    label: 'Mùa Thu & Tết Trung Thu',
    imageFile: 'popup-cta-bao-gia-trung-thu.webp',
    alt: 'Nhận báo giá ngay hôm nay - Voucher hấp dẫn Mùa Thu & Trung Thu | T&T Vina Industrial - Protools',
    priority: 11,
  },
  'mua-dong': {
    id: 'mua-dong',
    label: 'Ưu Đãi Mùa Đông',
    imageFile: 'popup-cta-bao-gia-mua-dong.webp',
    alt: 'Nhận báo giá ngay hôm nay - Ưu đãi Mùa Đông | T&T Vina Industrial - Protools',
    priority: 12,
  },
};

function INT(d) {
  return Math.floor(d);
}

function jdFromDate(dd, mm, yy) {
  const a = INT((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    INT((153 * m + 2) / 5) +
    365 * y +
    INT(y / 4) -
    INT(y / 100) +
    INT(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  }
  return jd;
}

function jdToDate(jd) {
  let a, b, c;
  if (jd > 2299160) {
    a = jd + 32044;
    b = INT((4 * a + 3) / 146097);
    c = a - INT((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = INT((4 * c + 3) / 1461);
  const e = c - INT((1461 * d) / 4);
  const m = INT((5 * e + 2) / 153);
  const day = e - INT((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * INT(m / 10);
  const year = b * 100 + d - 4800 + INT(m / 10);
  return { day, month, year };
}

function newMoon(k) {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let jd1 =
    2415020.75933 +
    29.53058868 * k +
    0.0001178 * T2 -
    0.000000155 * T3;
  jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  const C1 =
    (0.1734 - 0.000393 * T) * Math.sin(M * dr) +
    0.0021 * Math.sin(2 * dr * M) -
    0.4068 * Math.sin(Mpr * dr) +
    0.0161 * Math.sin(dr * 2 * Mpr) -
    0.0004 * Math.sin(dr * 3 * Mpr) +
    0.0104 * Math.sin(dr * 2 * F) -
    0.0051 * Math.sin(dr * (M + Mpr)) -
    0.0074 * Math.sin(dr * (M - Mpr)) +
    0.0004 * Math.sin(dr * (2 * F + M)) -
    0.0004 * Math.sin(dr * (2 * F - M)) -
    0.0006 * Math.sin(dr * (2 * F + Mpr)) +
    0.001 * Math.sin(dr * (2 * F - Mpr)) +
    0.0005 * Math.sin(dr * (M + 2 * Mpr));
  const deltat =
    T < -11
      ? 0.001 +
        0.000839 * T +
        0.0002261 * T2 -
        0.00000845 * T3 -
        0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return jd1 + C1 - deltat;
}

function sunLongitude(jdn) {
  const T = (jdn - 2451545.0) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  const DL =
    (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) +
    (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) +
    0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L -= PI * 2 * INT(L / (PI * 2));
  return L;
}

function getNewMoonDay(k, tz) {
  return INT(newMoon(k) + 0.5 + tz / 24);
}

function getSunLongitude(dayNumber, tz) {
  return INT((sunLongitude(dayNumber - 0.5 - tz / 24) / PI) * 6);
}

function getLunarMonth11(yy, tz) {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = INT(off / 29.530588853);
  let nm = getNewMoonDay(k, tz);
  if (getSunLongitude(nm, tz) >= 9) {
    nm = getNewMoonDay(k - 1, tz);
  }
  return nm;
}

function getLeapMonthOffset(a11, tz) {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
  } while (arc !== last && i < 14);
  return i - 1;
}

function lunarToJd(lunarDay, lunarMonth, lunarYear, tz = 7) {
  let a11, b11;
  if (lunarMonth < 11) {
    a11 = getLunarMonth11(lunarYear - 1, tz);
    b11 = getLunarMonth11(lunarYear, tz);
  } else {
    a11 = getLunarMonth11(lunarYear, tz);
    b11 = getLunarMonth11(lunarYear + 1, tz);
  }
  const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let off = lunarMonth - 11;
  if (off < 0) off += 12;
  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, tz);
    if (off >= leapOff) off += 1;
  }
  const monthStart = getNewMoonDay(k + off, tz);
  return monthStart + lunarDay - 1;
}

function lunarToSolarDate(lunarDay, lunarMonth, lunarYear, tz = 7) {
  return jdToDate(lunarToJd(lunarDay, lunarMonth, lunarYear, tz));
}

function getVietnamDateParts(inputDate = new Date()) {
  const d = inputDate instanceof Date && !Number.isNaN(inputDate.getTime()) ? inputDate : new Date();
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = fmt.formatToParts(d);
    const map = {};
    for (let i = 0; i < parts.length; i++) {
      map[parts[i].type] = parts[i].value;
    }
    const year = Number(map.year);
    const month = Number(map.month);
    const day = Number(map.day);
    if (year && month && day) {
      return { year, month, day };
    }
  } catch {
    // Fallback below
  }
  const vn = new Date(d.getTime() + 7 * 3600 * 1000);
  return {
    year: vn.getUTCFullYear(),
    month: vn.getUTCMonth() + 1,
    day: vn.getUTCDate(),
  };
}

function parseIsoDateStrict(str) {
  if (!str) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str).trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function formatDateKey(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function selectEventForDate(year, month, day) {
  const jd = jdFromDate(day, month, year);

  // 1. New Year (Dec 26 previous year -> Jan 5)
  if (month === 12 && day >= 26) {
    return { id: 'chao-nam-moi', campaignYear: year + 1 };
  }
  if (month === 1 && day <= 5) {
    return { id: 'chao-nam-moi', campaignYear: year };
  }

  // 2. Lunar New Year (Tet -14d to +7d, capped before March 1)
  const tetJd = lunarToJd(1, 1, year, 7);
  const febEndJd = jdFromDate(isLeapYear(year) ? 29 : 28, 2, year);
  if (jd >= tetJd - 14 && jd <= Math.min(tetJd + 7, febEndJd)) {
    return { id: 'tet-nguyen-dan', campaignYear: year };
  }

  // 3. International Women's Day (Mar 1 -> Mar 8)
  if (month === 3 && day >= 1 && day <= 8) {
    return { id: '8-3', campaignYear: year };
  }

  // 4. Hung Kings Commemoration Day (10/3 Lunar: -6d to 0d)
  const gioToJd = lunarToJd(10, 3, year, 7);
  if (jd >= gioToJd - 6 && jd <= gioToJd) {
    return { id: 'gio-to-hung-vuong', campaignYear: year };
  }

  // 5. Reunification & Labor Day (starts after Apr 24 and after Gio To)
  const apr24Jd = jdFromDate(24, 4, year);
  const may03Jd = jdFromDate(3, 5, year);
  if (jd >= Math.max(apr24Jd, gioToJd + 1) && jd <= may03Jd) {
    return { id: '30-4-1-5', campaignYear: year };
  }

  // 6. National Day (Aug 25 -> Sep 3)
  if ((month === 8 && day >= 25) || (month === 9 && day <= 3)) {
    return { id: 'quoc-khanh-2-9', campaignYear: year };
  }

  // 7. Vietnamese Women's Day (Oct 13 -> Oct 20)
  if (month === 10 && day >= 13 && day <= 20) {
    return { id: '20-10', campaignYear: year };
  }

  // 8. Christmas (Dec 10 -> Dec 25)
  if (month === 12 && day >= 10 && day <= 25) {
    return { id: 'giang-sinh', campaignYear: year };
  }

  // 9-12. 4-Season Fallbacks (Autumn uses popup-cta-bao-gia-trung-thu.webp)
  if (month <= 3) return { id: 'mua-xuan', campaignYear: year };
  if (month <= 7) return { id: 'mua-he', campaignYear: year };
  if (month <= 10) return { id: 'trung-thu', campaignYear: year };
  return { id: 'mua-dong', campaignYear: year };
}

function buildCampaignResolution({ id, campaignYear, dateKey, isForcedPreview, assetPrefix, assetVersion }) {
  const campaign = PROMO_CAMPAIGNS[id] || PROMO_CAMPAIGNS['mua-dong'];
  const cleanPrefix = String(assetPrefix || DEFAULT_ASSET_PREFIX).replace(/\/+$/, '');
  const verQuery = assetVersion ? `?v=${encodeURIComponent(String(assetVersion))}` : '';
  return {
    id: campaign.id,
    label: campaign.label,
    imageFile: campaign.imageFile,
    imageSrc: `${cleanPrefix}/${campaign.imageFile}${verQuery}`,
    alt: campaign.alt,
    priority: campaign.priority,
    dateKey,
    campaignYear,
    cookieKey: `promo_popup_${campaign.id}_${campaignYear}_dismissed`,
    dismissDays: 1,
    isForcedPreview: Boolean(isForcedPreview),
  };
}

function resolvePromoCampaign(options = {}) {
  const {
    date = new Date(),
    search = '',
    assetPrefix = DEFAULT_ASSET_PREFIX,
    assetVersion = DEFAULT_ASSET_VERSION,
  } = options || {};

  const realParts = getVietnamDateParts(date);
  let activeParts = realParts;
  let isForcedPreview = false;

  if (search) {
    try {
      const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
      const forcedPromo = params.get('promo');
      if (forcedPromo && Object.prototype.hasOwnProperty.call(PROMO_CAMPAIGNS, forcedPromo)) {
        return buildCampaignResolution({
          id: forcedPromo,
          campaignYear: realParts.year,
          dateKey: formatDateKey(realParts.year, realParts.month, realParts.day),
          isForcedPreview: true,
          assetPrefix,
          assetVersion,
        });
      }
      const forcedDate = parseIsoDateStrict(params.get('promoDate'));
      if (forcedDate) {
        activeParts = forcedDate;
        isForcedPreview = true;
      }
    } catch {
      // Ignore malformed query string safely
    }
  }

  const picked = selectEventForDate(activeParts.year, activeParts.month, activeParts.day);
  return buildCampaignResolution({
    id: picked.id,
    campaignYear: picked.campaignYear,
    dateKey: formatDateKey(activeParts.year, activeParts.month, activeParts.day),
    isForcedPreview,
    assetPrefix,
    assetVersion,
  });
}

function listYearSchedule(year, options = {}) {
  const daysInMonth = [0, 31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const result = [];
  for (let month = 1; month <= 12; month++) {
    for (let day = 1; day <= daysInMonth[month]; day++) {
      const picked = selectEventForDate(year, month, day);
      result.push(
        buildCampaignResolution({
          id: picked.id,
          campaignYear: picked.campaignYear,
          dateKey: formatDateKey(year, month, day),
          isForcedPreview: false,
          assetPrefix: options.assetPrefix,
          assetVersion: options.assetVersion,
        })
      );
    }
  }
  return result;
}
  globalScope.ProtoolsPromoSchedule = {
    PROMO_CAMPAIGNS: PROMO_CAMPAIGNS,
    resolvePromoCampaign: resolvePromoCampaign,
    listYearSchedule: listYearSchedule,
    lunarToSolarDate: lunarToSolarDate,
    getVietnamDateParts: getVietnamDateParts,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
