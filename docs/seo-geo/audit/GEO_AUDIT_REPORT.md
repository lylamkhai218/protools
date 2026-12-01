# GEO & AI Agent-Readiness Audit Report (Phase 0 Baseline — Protools.com.vn)

* **Date:** 2026-12-01 (UTC+7)
* **Overall Goal:** Ensure accurate AI citation, technical specification readability, and verified B2B RFQ conversion across Google AI Overviews/AI Mode, Bing Copilot, ChatGPT Search, Claude Search, and Perplexity.

## 1. Live GEO Baseline (`VERIFIED 2026-12-01`)
- **GSC Generative AI Features (Experimental):** **`176` AI impressions across `18` pages** (Search Generative AI control = **Enabled / "Sử dụng"**).
  - Top AI-cited pages: `/` (`112`), `/gioi-thieu-436/` (`32`), `/lien-he/` (`24`), **`/murrplastik/products/ong-luon-day-cap-va-phu-kien` (`5` — MISSING IN REPO)**, `/san-pham/...mp-kfw-series` (`4`), `/san-pham/...mp-uhe-series` (`2`).
- **Bing AI Performance BETA:** Visible in Bing WMT (`Microsoft Copilots and Partners`); `NO_DATA` until initial 48h processing finishes (`2026-12-03`).
- **60-Query External Benchmark:** Template initialized at [`GEO_BENCHMARK.csv`](file:///d:/T&TVina/protools/docs/seo-geo/audit/GEO_BENCHMARK.csv) (`0/60` executed yet -> `Brand Mention Rate = N/A`, `Citation Rate = N/A`, `Brand Accuracy Rate = N/A`).

## 2. Pillar Assessment (Discoverability, Readability, Entity Clarity, Agent Readiness)

| Dimension | Current Score / Status | Key Evidence (`OBSERVED`) | Action Plan |
|---|---|---|---|
| **1. AI Crawler Access** | **Partial (Needs RFC 9309 Fix)** | `public/robots.txt` opens access to Google, Bing, OpenAI, Anthropic, Perplexity (`DEC-01` allows training bots too), but bot-specific blocks drop `Disallow` for private paths (`/office/`, `/kho/`, `/api/`). | Fix `robots.txt` RFC 9309 inheritance and rescue broken Top-4 AI URL via `301` (`TASK-015`). |
| **2. Zero-JS Data Readability** | **Critical Gap (`P0`)** | `catalog_index.json` holds `specs` for `122/122` products and `297` variants across `47` families, yet static product snapshots show `0` spec tables because `generate_static_snapshots.py:448` looks for missing key `description`. | Render HTML `<table>` specs and variant MPN tables directly into all `122` static product snapshots (`TASK-015`). |
| **3. Entity Clarity & Compliance** | **Critical Gap (`P0`)** | `generate_static_snapshots.py:145` misnames `Murrplastik Medingen GmbH`; `llms.txt` / `ai-manifest.json` falsely claim `8` Authorized Brands (`DEC-02`: only `Murrplastik Systemtechnik GmbH` is authorized), cite unapproved customer names (VinFast, Samsung, Foxconn...), mismatch SKU counts (`7,500+`/`900+` vs `122`/`297`), and split Organization `@id` between root and `/murrplastik/`. | Introduce `.project/data/company-entity.json` SSOT, sanitize `llms.txt`/`llms-full.txt`/`ai-manifest.json` and snapshots, unify `@id` (`TASK-016`). |
| **4. MPN & Datasheet Provenance** | **Ready for Phase 2 (`P1`)** | `catalog_index.json` has `0` explicit `mpn`/`gtin`, `0/122` typed `technicalFacets`, `7/297` typed dimensions. Read-only check of `D:\T&TVina\Báo giá\Check all products Murrplastik.db` (`0` price columns read) verified `15,407` `Material` MPNs with **`179/232` (`77.2%`) exact variant SKU matches**. | Execute `TASK-018` allowlist sync (no price columns) + datasheet enrichment for 30 priority SKUs per `.project/data/catalog-source-mapping-intake.md`. |
| **5. AI Agent Readiness (L1-L5)** | **L2 Partial (Target L3 + L4 pilot)** | `catalogLoader.ts` supports multi-token search and `phi`/`Ø` normalization; `ProductDetail.tsx` supports `?type=` variant deep-links & comparison table. Missing: exact variant MPN ranking boost, empty default RFQ cart, and Playwright agent/keyboard verification. | Complete `TASK-017` (empty cart, fail-closed RFQ) in Patch 1 and `TASK-020` (variant MPN boost + Playwright AGT-T01..T04) in Phase 4. |
