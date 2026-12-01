import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const CORE_PATH = path.join(ROOT, 'src', 'utils', 'promoScheduleCore.js');
const PUBLIC_COPY_PATH = path.join(ROOT, 'public', 'murrplastik', 'assets', 'js', 'promo-schedule.js');
const IMG_DIR = path.join(ROOT, 'public', 'murrplastik', 'assets', 'images', 'popup_cta_img');

async function run() {
  assert.ok(fs.existsSync(CORE_PATH), `Missing core scheduler module: ${CORE_PATH}`);
  const mod = await import(pathToFileURL(CORE_PATH).href);
  const {
    PROMO_CAMPAIGNS,
    resolvePromoCampaign,
    listYearSchedule,
    lunarToSolarDate,
    getVietnamDateParts,
  } = mod;

  assert.equal(typeof resolvePromoCampaign, 'function', 'resolvePromoCampaign must be a function');
  assert.equal(typeof listYearSchedule, 'function', 'listYearSchedule must be a function');
  assert.equal(typeof lunarToSolarDate, 'function', 'lunarToSolarDate must be a function');
  assert.equal(typeof getVietnamDateParts, 'function', 'getVietnamDateParts must be a function');

  // 1. Verify all 12 campaigns have matching physical WebP files (RIFF WEBP)
  const campaignIds = Object.keys(PROMO_CAMPAIGNS);
  assert.equal(campaignIds.length, 12, `Expected 12 campaigns, got ${campaignIds.length}`);
  for (const id of campaignIds) {
    const c = PROMO_CAMPAIGNS[id];
    const fp = path.join(IMG_DIR, c.imageFile);
    assert.ok(fs.existsSync(fp), `Missing WebP asset for ${id}: ${fp}`);
    const header = fs.readFileSync(fp).subarray(0, 12).toString('ascii');
    assert.ok(header.startsWith('RIFF') && header.endsWith('WEBP'), `Invalid WebP header for ${c.imageFile}`);
  }

  // 2. Verify Vietnamese Lunar dates (UTC+7)
  assert.deepEqual(lunarToSolarDate(1, 1, 2026), { year: 2026, month: 2, day: 17 });
  assert.deepEqual(lunarToSolarDate(10, 3, 2026), { year: 2026, month: 4, day: 26 });
  assert.deepEqual(lunarToSolarDate(15, 8, 2026), { year: 2026, month: 9, day: 25 });
  assert.deepEqual(lunarToSolarDate(1, 1, 2027), { year: 2027, month: 2, day: 6 });
  assert.deepEqual(lunarToSolarDate(10, 3, 2028), { year: 2028, month: 4, day: 4 });
  assert.deepEqual(lunarToSolarDate(10, 3, 2034), { year: 2034, month: 4, day: 28 });

  // 3. Verify specific date resolutions & priority conflict handling
  const cases = [
    ['2026-01-01', 'chao-nam-moi'],
    ['2026-01-05', 'chao-nam-moi'],
    ['2026-01-06', 'mua-xuan'],
    ['2026-02-03', 'tet-nguyen-dan'],
    ['2026-02-17', 'tet-nguyen-dan'],
    ['2026-02-24', 'tet-nguyen-dan'],
    ['2026-02-25', 'mua-xuan'],
    ['2026-03-01', '8-3'],
    ['2026-03-08', '8-3'],
    ['2026-03-09', 'mua-xuan'],
    ['2026-04-01', 'mua-he'],
    ['2026-04-20', 'gio-to-hung-vuong'],
    ['2026-04-26', 'gio-to-hung-vuong'],
    ['2026-04-27', '30-4-1-5'],
    ['2026-05-03', '30-4-1-5'],
    ['2026-05-04', 'mua-he'],
    ['2026-08-01', 'trung-thu'],
    ['2026-08-25', 'quoc-khanh-2-9'],
    ['2026-09-02', 'quoc-khanh-2-9'],
    ['2026-09-03', 'quoc-khanh-2-9'],
    ['2026-09-04', 'trung-thu'],
    ['2026-09-25', 'trung-thu'],
    ['2026-10-13', '20-10'],
    ['2026-10-20', '20-10'],
    ['2026-10-21', 'trung-thu'],
    ['2026-11-01', 'mua-dong'],
    ['2026-11-17', 'mua-dong'],
    ['2026-12-09', 'mua-dong'],
    ['2026-12-10', 'giang-sinh'],
    ['2026-12-25', 'giang-sinh'],
    ['2026-12-26', 'chao-nam-moi'],
    // 2034 edge case: Gio To on 28/04 -> 30/4 starts 29/04
    ['2034-04-28', 'gio-to-hung-vuong'],
    ['2034-04-29', '30-4-1-5'],
  ];

  for (const [dateStr, expectedId] of cases) {
    const res = resolvePromoCampaign({
      search: `?promoDate=${dateStr}`,
      assetPrefix: '/murrplastik/assets/images/popup_cta_img',
      assetVersion: 'test1',
    });
    assert.equal(res.id, expectedId, `Expected ${dateStr} -> ${expectedId}, got ${res.id}`);
    assert.equal(res.isForcedPreview, true);
    assert.equal(
      res.imageSrc,
      `/murrplastik/assets/images/popup_cta_img/${PROMO_CAMPAIGNS[expectedId].imageFile}?v=test1`
    );
  }

  // 4. Verify cross-year cookie key stability for New Year (Dec 26..Jan 5)
  const dec31 = resolvePromoCampaign({ search: '?promoDate=2026-12-31' });
  const jan01 = resolvePromoCampaign({ search: '?promoDate=2027-01-01' });
  assert.equal(dec31.cookieKey, 'promo_popup_chao-nam-moi_2027_dismissed');
  assert.equal(jan01.cookieKey, 'promo_popup_chao-nam-moi_2027_dismissed');

  // 5. Verify 10 full years (2026-2035) have 100% daily coverage & hit all 12 campaigns
  for (let year = 2026; year <= 2035; year++) {
    const schedule = listYearSchedule(year);
    const expectedDays = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
    assert.equal(schedule.length, expectedDays, `Year ${year} length mismatch`);
    const seen = new Set();
    for (const item of schedule) {
      assert.ok(item.id && PROMO_CAMPAIGNS[item.id], `Invalid campaign on ${item.dateKey}`);
      seen.add(item.id);
    }
    assert.equal(seen.size, 12, `Year ${year} missing campaigns: ${12 - seen.size}`);
  }

  // 6. Verify ?promo= override and invalid query fallback safety
  const forced = resolvePromoCampaign({ search: '?promo=giang-sinh', date: new Date('2026-07-15T05:00:00Z') });
  assert.equal(forced.id, 'giang-sinh');
  assert.equal(forced.isForcedPreview, true);

  const fallbackInvalid = resolvePromoCampaign({
    search: '?promo=non-existent&promoDate=2026-02-30',
    date: new Date('2026-11-17T04:00:00Z'), // 11:00 UTC+7
  });
  assert.equal(fallbackInvalid.id, 'mua-dong');
  assert.equal(fallbackInvalid.isForcedPreview, false);
  assert.equal(fallbackInvalid.dateKey, '2026-11-17');

  // 7. Verify Vietnam timezone boundary (2026-12-09T18:00:00Z == 2026-12-10 01:00 UTC+7)
  const vnParts = getVietnamDateParts(new Date('2026-12-09T18:00:00Z'));
  assert.deepEqual(vnParts, { year: 2026, month: 12, day: 10 });
  const midnightRoll = resolvePromoCampaign({ date: new Date('2026-12-09T18:00:00Z') });
  assert.equal(midnightRoll.id, 'giang-sinh');

  // 8. Verify public static classic script executes cleanly and matches ESM core 100%
  assert.ok(fs.existsSync(PUBLIC_COPY_PATH), `Missing synced public script: ${PUBLIC_COPY_PATH}`);
  const sandbox = { globalThis: {}, window: {}, Intl, Date, URLSearchParams, Math, Number, String, Boolean, Object };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(PUBLIC_COPY_PATH, 'utf8'), sandbox);
  const browserApi = sandbox.ProtoolsPromoSchedule;
  assert.ok(browserApi && typeof browserApi.resolvePromoCampaign === 'function', 'Browser script missing global ProtoolsPromoSchedule');

  for (const [dateStr] of cases) {
    const esmOut = resolvePromoCampaign({ search: `?promoDate=${dateStr}` });
    const browserOut = JSON.parse(JSON.stringify(browserApi.resolvePromoCampaign({ search: `?promoDate=${dateStr}` })));
    assert.deepEqual(browserOut, esmOut, `Browser vs ESM mismatch on ${dateStr}`);
  }
  const browserYear2026 = JSON.parse(JSON.stringify(browserApi.listYearSchedule(2026)));
  assert.deepEqual(browserYear2026, listYearSchedule(2026), 'Browser vs ESM full-year 2026 mismatch');

  console.log('ALL PROMO SCHEDULE TESTS PASSED (10 years 2026-2035, 3652 days, 12/12 campaigns + VM parity verified)');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
