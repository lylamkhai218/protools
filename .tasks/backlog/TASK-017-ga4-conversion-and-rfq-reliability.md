# TASK-017: Unified GA4 Property, PII-Free Funnel Tracking & Fail-Closed RFQ

* **Task ID:** `TASK-017`
* **Priority:** `P0`
* **Status:** Local Complete (`G-8WD0RV4Y1S` wired; awaiting GA4 Key Event `generate_lead` toggle, GSC link & FTPS deploy approval)
* **Master Checklist Mapping:** P1.18 GA4 RFQ tracking; P1.21 SEO/GEO dashboard
* **Requirements:** `FR-ANA-01`
* **Owner:** Dev Agent + Sales Owner + Project Owner
* **Dependency:** `DEC-04` (create new unified GA4 Property under `khaiy0968@gmail.com`)
* **Scope:** `src/utils/analytics.ts`, `public/api/submit_quote.php`, `src/App.tsx`, `src/pages/ProductDetail.tsx`, `src/pages/CartQuote.tsx`, `src/components/FloatingWidgets.tsx`, `src/components/PromoPopup.tsx`, `src/components/Header.tsx`, `src/components/VirtualCatalogGrid.tsx`
* **Acceptance Criteria:**
  - `public/api/submit_quote.php` checks `@mail()` return value, returns HTTP `503` + `success: false` if BOTH MariaDB insert and email alert fail (never reports false `success: true`), and fixes rate-limit hotline to `0915.168.824`.
  - New `CartQuote` sessions start with empty cart `[]` instead of pre-populated 2 sample products.
  - `src/utils/analytics.ts` loads GA4 non-blockingly only when `VITE_GA4_MEASUREMENT_ID` is configured (and not on localhost), strips/blocks all PII keys/values (email, phone, customer/company name, address, notes), and emits `view_item`, `view_item_list`, `search`, `view_technical_specs`, `download_datasheet`, `add_to_quote`, `begin_rfq`, `generate_lead` (ONLY on verified server `success: true`, never on `RFQ-LOCAL`), `click_phone`, `click_zalo`, `click_email`, `promo_cta_click`.
  - After user creates unified GA4 Property under `khaiy0968@gmail.com` and links GSC, replace legacy `G-VEEJQJ53DS` in `/murrplastik/*.html` with the new Measurement ID in the same cutover release.
* **Test:** `tests/analytics_pii_guard.ts`, `tests/rfq_submission_response.ts`, `tests/rfq_export.ts`, PHP syntax & local fail-closed CLI test.
* **Rollback:** Revert `submit_quote.php`, `analytics.ts`, and component event calls; keep `VITE_GA4_MEASUREMENT_ID` unset to disable tracking cleanly.
