# REQUIREMENTS TRACEABILITY MATRIX (RTM)

| Business Goal | Req ID | Mô tả Yêu cầu | Use Case | Thiết kế / Diagram | Task ID | Code Location | Test ID | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `BUS-01` | `FR-01.1` | Cây danh mục đa cấp | `UC-01` | `ERD-01`, `domain-model` | `TASK-002` | `src/pages/Home.tsx` | `TEST-01` | In Progress |
| `BUS-01` | `FR-01.2` | Tìm kiếm thông minh | `UC-01` | `domain-model` | `TASK-002` | `src/components/Header.tsx` | `TEST-02` | In Progress |
| `BUS-01` | `FR-02.1` | Bảng Spec-sheet Grid | `UC-02` | `ERD-01`, `design-system` | `TASK-003` | `src/pages/ProductDetail.tsx` | `TEST-03` | In Progress |
| `BUS-02` | `FR-03.1` | Giỏ hàng RFQ Cart | `UC-03` | `SEQ-01` | `TASK-004` | `src/pages/CartQuote.tsx` | `TEST-04` | In Progress |
| `BUS-02` | `FR-03.3` | Xuất bảng dự toán PDF | `UC-03` | `SEQ-01` | `TASK-004` | `src/pages/CartQuote.tsx` | `TEST-05` | Planned |
| `BUS-03` | `NFR-01.2`| Touch Target 48px | `UC-02` | `design-system` | `TASK-001` | `src/index.css` | `TEST-06` | In Progress |
| `BUS-03` | `NFR-02.1`| Bảo mật WAF Imunify360| Toàn bộ | `deployment-diagram` | `TASK-001` | `.htaccess`, `deploy_protools.py`| `TEST-07` | Verified |

## Bổ sung 2026-12-01 - Search, GEO, AEO & AI Agent-Readiness (`PROTOOLS_SEARCH_AI_OPTIMIZATION_2026`)

| Business Goal | Req ID | Mô tả Yêu cầu | Use Case | Thiết kế / Diagram | Task ID | Code Location | Test ID | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `BUS-04` | `FR-SEO-01` | URL Migration, 301 Recovery & Canonical Parity | `UC-01` | `ADR-20261201` | `TASK-014`, `TASK-015` | `public/.htaccess`, `docs/seo-geo/audit/REDIRECT_MAP.csv` | `SEO-T01`, `SEO-T02` | In Progress |
| `BUS-04` | `FR-SEO-02` | Crawler Policy (RFC 9309) & Accurate Sitemap | `UC-01` | `ADR-20261201` | `TASK-015` | `public/robots.txt`, `generate_sitemaps.py`, `public/sitemap.xml` | `SEO-T03`, `SEO-T04` | In Progress |
| `BUS-04` | `FR-SEO-03` | Zero-JS Readable HTML Specs & Variant Tables | `UC-02` | `ADR-20261201` | `TASK-015` | `generate_static_snapshots.py` | `SEO-T05`, `SEO-T06` | In Progress |
| `BUS-04` | `FR-GEO-01` | Entity SSOT, Non-Duplicate JSON-LD & AI File Sanitization | `UC-01`, `UC-02` | `ADR-20261201`, `company-entity.json` | `TASK-016` | `index.html`, `SEOHead.tsx`, `murrplastik/index.html`, `public/llms*.txt`, `public/ai-manifest.json` | `SEO-T07`, `GEO-T02` | In Progress |
| `BUS-04` | `FR-ANA-01` | Server-Confirmed RFQ (Fail-Closed) & PII-Free GA4 Funnel | `UC-03` | `ADR-20261201` | `TASK-017` | `public/api/submit_quote.php`, `src/utils/analytics.ts`, `src/pages/CartQuote.tsx`, `src/App.tsx` | `ANA-T01`, `REG-T01` | In Progress |
| `BUS-04` | `FR-GEO-02` | Provenance-Backed Product Data & MPN Sync (No Price Columns) | `UC-02` | `catalog-source-mapping-intake.md` | `TASK-018` | `src/types.ts`, `src/data.ts`, `public/data/catalog_index.json` | `GEO-T01` | Planned |
| `BUS-04` | `FR-GEO-03` | Murrplastik 5-Group Taxonomy, Internal Links & Verified Content | `UC-01`, `UC-02` | `ADR-20261201` | `TASK-019` | `src/data.ts`, `generate_static_snapshots.py` | `SEO-T09`, `GEO-T01` | Planned |
| `BUS-04` | `FR-AGT-01` | Agent-Ready Exact MPN Search, Keyboard A11y & Staging RFQ Test | `UC-01`, `UC-03` | `ADR-20261201` | `TASK-020` | `src/utils/catalogLoader.ts`, `src/pages/ProductDetail.tsx` | `AGT-T01`, `AGT-T02`, `AGT-T03`, `AGT-T04` | Planned |
| `BUS-04` | `NFR-SEO-01` | Non-blocking CWV, 60-Query GEO Benchmark & Security Regression | Toàn bộ | `ADR-20261201` | `TASK-015`, `TASK-021` | `index.html`, `docs/seo-geo/audit/GEO_BENCHMARK.csv`, `tests/verify_seo_geo_snapshots.py` | `SEO-T08`, `GEO-T03`, `SEC-T01` | In Progress |
