# TASK-018: Product Data Model & Verified Murrplastik MPN Pilot (30-50 Priority SKUs)

* **Task ID:** `TASK-018`
* **Priority:** `P1`
* **Status:** Deployed & Verified Live Phase A (`179` variants / `27` Murrplastik series live on `https://protools.com.vn/`, zero-price; datasheet-only specs like IP rating / UL 94 / bending radius remain pending official PDF ingestion)
* **Verification Evidence (2026-12-01):**
  - `scripts/sync_murrplastik_mpn_safe.py` + `src/data/murrplastikMpnMetadata.ts` (`179` matched non-price MPNs, `0` price/margin columns)
  - `pnpm lint`, `pnpm build`, `tests/murrplastik_mpn_sync_guard.ts`, `tests/verify_seo_geo_snapshots.py`, `tests/catalog_search.ts`, `tests/variant_spec_grid.ts`, `tests/rfq_export.ts`, `tests/rfq_submission_response.ts`, `tests/analytics_pii_guard.ts`, `tests/verify_promo_schedule.mjs` all PASS.
  - Live FTPS allowlist deploy (`161` files backed up to `backups/task-018-20261201/`) + live HTTP + live browser (`80636f1b`) verified `83602464` top-1 search, `ProductModel` JSON-LD, `MPN`/`HS Code`/`MOQ`/`Packaging`/`Gross Weight`, and zero banned fields (`Xuất xứ (ISO)`, `Nguồn xác thực`).
* **Master Checklist Mapping:** P1.9 Product Data Model; P1.10 SKU/MPN/variant normalization; P1.12 Optimize 30 priority products
* **Requirements:** `FR-GEO-02`
* **Owner:** Technical Engineer + BA/Data + Dev Agent
* **Dependency:** `TASK-015`, `TASK-016`; `.project/data/catalog-source-mapping-intake.md`; read-only access to `D:\T&TVina\Báo giá\Check all products Murrplastik.db` (ZERO price columns)
* **Scope:** `src/types.ts`, `src/data.ts`, `public/data/catalog_index.json`, `scripts/` allowlist extractor
* **Acceptance Criteria:**
  - Extend `Product` / `ProductVariant` with optional `mpn`, `gtin`, `verification` (`source`, `revision`, `verifiedBy`, `verifiedAt`).
  - Sync `179+` matched Murrplastik variant MPNs, `Country_of_origin`, `Gross_weight`, `Packaging_unit`, `MOQ` from `Check all products Murrplastik.db` using a strict non-price SQL `SELECT` allowlist + automated test asserting 0 price/cost/margin columns exist anywhere in output.
  - Enrich operational specs (`IP rating`, cable diameter range, bending radius, UL 94) for 30 priority SKUs strictly from approved manufacturer datasheets with human approval (never fabricate unknown values as `0`).
* **Test:** `GEO-T01` datasheet reconciliation + automated price-leak guard test + `pnpm lint` + `pnpm build`.
* **Rollback:** Revert `src/types.ts`, `src/data.ts`, and regenerate `catalog_index.json` + snapshots.
