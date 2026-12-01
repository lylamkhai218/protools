# TASK-014: SEO & GEO Audit Artifacts and Live Console Baselines

* **Task ID:** `TASK-014`
* **Priority:** `P0`
* **Status:** In Progress (Phase 0 complete; awaiting 48h Bing data on 2026-12-03 & DNS Domain property verification)
* **Master Checklist Mapping:** P0.1 Export GSC/GA4; P0.2 Crawl public scope; P0.3 URL inventory & redirect map; P1.15 Bing Webmaster Tools; P1.16 GSC Generative AI Performance
* **Requirements:** `FR-SEO-01`, `NFR-SEO-01`
* **Owner:** SEO/Dev Agent + Project Owner
* **Dependency:** Gate `G0` approved (2026-12-01)
* **Deliverables:**
  - `docs/seo-geo/audit/SEO_AUDIT_REPORT.md`
  - `docs/seo-geo/audit/GEO_AUDIT_REPORT.md`
  - `docs/seo-geo/audit/URL_INVENTORY.csv`
  - `docs/seo-geo/audit/REDIRECT_MAP.csv`
  - `docs/seo-geo/audit/GSC_BASELINE.csv`
* **Acceptance Criteria:**
  - Live GSC Web + Generative AI Performance baseline (`34` clicks, `848` impressions, `176` AI impressions) and Indexing (`70` indexed / `347` not indexed) recorded with timestamps without fabricated numbers.
  - Bing Webmaster Tools verified (`2026-12-01`, `151` sitemap URLs `Success`, `AI Performance BETA` visible) and follow-up scheduled after 48h processing window (`2026-12-03`).
  - `URL_INVENTORY.csv` covers all `151` sitemap URLs plus GSC-observed live/broken URLs; `REDIRECT_MAP.csv` documents all `37` existing `301` rules + new `301` rescue for `/murrplastik/products/ong-luon-day-cap-va-phu-kien`.
* **Verification:** Automated check that CSV files are valid UTF-8 with required headers and zero fabricated zeros for missing Bing/GA4 data.
* **Rollback:** Documentation-only artifacts; delete or revert added files in `docs/seo-geo/audit/`.
