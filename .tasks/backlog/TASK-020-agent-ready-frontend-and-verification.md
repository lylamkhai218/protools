# TASK-020: AI Agent-Ready Search, Accessibility & Staging RFQ Verification

* **Task ID:** `TASK-020`
* **Priority:** `P2`
* **Status:** Deployed & Verified Live (`findMatchingVariantForQuery` pre-selects exact matched variant `?type=...`, keyboard `ArrowDown`/`ArrowUp`/`Enter`/`Escape` combobox/listbox, no-match CTA, `CartQuote` `<label htmlFor>` A11y + `DEC-02` clean placeholder, `ADR-20261201-API` NO-GO documented, Playwright staging + Live Browser `4589cf45` PASS)
* **Verification Evidence (2026-12-01):**
  - `src/utils/catalogLoader.ts` + `src/App.tsx` + `src/components/Header.tsx` + `src/pages/ProductDetail.tsx`: exact MPN/SKU search pre-selects `?type=<variantId>` (`83602464`).
  - `src/pages/CartQuote.tsx` + `src/components/VirtualCatalogGrid.tsx`: all 6 RFQ fields bound via `htmlFor`/`id`, unapproved client placeholder removed, no-match CTA linked cleanly.
  - `.project/decisions/ADR-20261201-public-readonly-api-gonogo.md`: NO-GO for dynamic PHP `/api/v1/products`.
  - `tests/verify_agent_ready_e2e.py`: Playwright `AGT-T01..T04` PASS against local `vite preview` (mocked `/api/submit_quote.php`, 0 production writes, 0 console/page errors).
  - Live FTPS deploy (`165` files backed up to `backups/task-020-20261201/`) + Live HTTP (`index-BdmTnFSd.js`, `CartQuote-CKOigcZw.js`) + Live Browser (`4589cf45`, `83602464` -> `?type=83602464`, `ZZZ-NO-SUCH-MPN-99999` -> CTA -> `/gio-bao-gia/` 6 `<label for="rfq-...">`, `0` console errors, no real form submit) PASS.
* **Master Checklist Mapping:** P2.22 Semantic DOM & A11y audit; P2.23 Exact part-number search; P2.24 Product comparison; P2.25 Browser agent RFQ test (staging); P2.26 Evaluate Public API need
* **Requirements:** `FR-AGT-01`
* **Owner:** Dev Agent + QA Agent
* **Dependency:** `TASK-015`, `TASK-017`, `TASK-018` (`G4` gate)
* **Scope:** `src/utils/catalogLoader.ts`, `src/pages/ProductDetail.tsx`, `src/components/Header.tsx`, `tests/`
* **Acceptance Criteria:**
  - `searchCatalogProducts()` boosts exact variant `sku`/`mpn` matches (+200) so searching an 8-digit Murrplastik MPN returns the exact parent product + pre-selected variant first.
  - Unknown MPN/query returns clear no-match / technical inquiry CTA without misleading false suggestions.
  - 100% keyboard navigation & accessible names across search, variant comparison table, and RFQ form verified via Playwright (`AGT-T01..T04`, staging/mock RFQ only — never submit real production leads).
  - Documented Go/No-Go decision on Public Read-only API (`/api/v1/products`) based on actual agent/B2B demand (do not build unless justified).
* **Test:** `AGT-T01..AGT-T04`, `tests/catalog_search.ts`, `tests/variant_spec_grid.ts`.
* **Rollback:** Revert `catalogLoader.ts` / UI accessibility diffs.
