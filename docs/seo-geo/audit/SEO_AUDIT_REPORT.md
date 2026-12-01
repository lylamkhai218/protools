# Technical SEO Audit Report (Phase 0 Baseline — Protools.com.vn)

* **Date:** 2026-12-01 (UTC+7)
* **Scope:** Read-only audit of repository `d:\T&TVina\protools`, Google Search Console (`https://protools.com.vn/`), Google Analytics 4, and Bing Webmaster Tools.
* **Overall Goal:** Qualified B2B Leads & RFQ conversion for T&T Vina Industrial Co., Ltd.

## 1. Live Console & Repo Baseline (`VERIFIED 2026-12-01`)
- **GSC Web Performance (2026-10-23 to 2026-11-28):** `34` clicks, `848` impressions, `4.0%` CTR, average position `5.6`. `10/10` top queries are brand/company-name queries; `0` non-brand / MPN clicks.
- **GSC Page Indexing (2026-11-27):** `70` Indexed / `347` Not Indexed (`174` Alternate canonical, `96` Discovered - currently not indexed, `55` Duplicate without user-selected canonical, `12` Page with redirect, `6` Crawled - currently not indexed, `3` 404, `1` 403).
- **GSC Enhancements (2026-11-29):** Product snippets = `0` Valid; Merchant listings = `0` Valid; Breadcrumbs = `1` Valid; Manual Actions = `0`; Security Issues = `0`; Associations = `0` (no GA4 linked).
- **GSC Sitemap:** `/sitemap.xml` submitted `2026-11-14`, last read `2026-11-30`, Status `Success`, `151` URLs.
- **Bing Webmaster Tools:** `https://protools.com.vn/` verified `2026-12-01`, `/sitemap.xml` (`151` URLs) `Success`, `0` errors; initial traffic/AI reports in 48h processing window (check `2026-12-03`). `IndexNow` = `NOT_CONFIGURED`.
- **Google Analytics 4:** `NOT_FOUND` under GSC owner account `khaiy0968@gmail.com`. Root SPA has `0` tracking tags; `/murrplastik/` uses `G-VEEJQJ53DS` (outside `khaiy0968@gmail.com` access).

## 2. Prioritized Findings & Evidence

| ID | Severity | Finding | Evidence | Recommendation (Patch 1 / Phase 2) |
|---|---|---|---|---|
| `SEO-F01` | **P0** | **122/122 product static HTML snapshots lack technical spec tables and 297 variants** | `generate_static_snapshots.py:448` reads `p.get("description")`, which is absent in `0/122` items in `public/data/catalog_index.json` (`specs` avg 6.1 keys/product). | Render `shortDesc`, `highlights`, semantic `<table>` for `specs`, and variant `<table>` for all 47 multi-variant products (`TASK-015`). |
| `SEO-F02` | **P0** | **Duplicate JSON-LD & `FAQPage` leakage to all 122 product pages** | `index.html:61` has no `id`, so `SEOHead.tsx:144` cannot remove it on hydration. `FAQPage` in `index.html:153` leaks into every snapshot (`product`, `category`, `cart`). | Add `id="protools-static-base-schema"`, move `FAQPage` out of base template into Home snapshot only, and remove all static schema tags on hydration (`TASK-016`). |
| `SEO-F03` | **P0** | **`Product` schema uses `"price": "0"`, unverified `InStock`, and internal SKU as `mpn`** | `SEOHead.tsx:190-205` & `generate_static_snapshots.py:402-417`; GSC Product Snippets dropped to `0` valid. | Remove `"price": "0"` and fake availability/return policy on RFQ items; emit `mpn` only for verified manufacturer MPNs; add `additionalProperty` (`TASK-016`). |
| `SEO-F04` | **P0** | **`robots.txt` RFC 9309 group override & broken GSC top-4 AI URL** | `public/robots.txt:25-67` bot-specific `Allow: /` groups drop `Disallow` rules (`/api/`, `/office/`, `/kho/`, `/admincp/`). GSC top page `/murrplastik/products/ong-luon-day-cap-va-phu-kien` (`9` Web / `5` AI impressions) does not exist in repo. | Fix `robots.txt` per RFC 9309, replace `Claude-Web` with `Claude-User`, and add `301` redirect to `/danh-muc/murrplastik/` in `public/.htaccess` (`TASK-015`). |
| `SEO-F05` | **P0** | **Missing GA4 & fail-open RFQ submission risk** | Root SPA has `0` GA4 events; `App.tsx:172-175` seeds default cart with 2 sample items; `submit_quote.php:335-339` returns `success: true` even when DB fails without checking `@mail()`. | Make `submit_quote.php` fail-closed (`HTTP 503`), clear default cart `[]`, add `src/utils/analytics.ts` (PII-free), and create unified GA4 property under `khaiy0968@gmail.com` (`TASK-017`). |
| `SEO-F06` | **P1** | **Invalid single-URL `hreflang` and synthetic `lastmod` in `sitemap.xml`** | `SEOHead.tsx:124-126` & `generate_sitemaps.py:124-130` point `vi`, `en`, `x-default` to identical URLs; `public/sitemap.php` diverges from `sitemap.xml`. | Remove duplicate `hreflang` links (`DEC-03`), exclude `/gio-bao-gia/` from sitemap, use real file/catalog mtimes (`TASK-015`). |
| `SEO-F07` | **P1** | **Render-blocking Google Font stylesheet in root `index.html`** | `index.html:57` loads `fonts.googleapis.com` synchronously (unlike `/murrplastik/index.html:40-41` preload pattern). | Restore non-blocking font `preload` + `onload` + `<noscript>` (`TASK-015`). |
