# TASK-016: Entity SSOT, Schema.org Hardening & AI File Sanitization

* **Task ID:** `TASK-016`
* **Priority:** `P0`
* **Status:** In Progress (Patch 1 local implementation)
* **Master Checklist Mapping:** P1.7 Legal entity normalization; P1.8 Authorization verification; P1.11 JSON-LD template rollout
* **Requirements:** `FR-GEO-01`
* **Owner:** Project Owner + Dev Agent
* **Dependency:** `DEC-02` (Murrplastik is the sole Authorized Brand), `DEC-03` (remove invalid `hreflang`)
* **Scope:** `.project/data/company-entity.json`, `index.html`, `src/components/SEOHead.tsx`, `src/pages/Home.tsx`, `generate_static_snapshots.py`, `public/murrplastik/index.html`, `public/llms.txt`, `public/llms-full.txt`, `public/ai-manifest.json`
* **Acceptance Criteria:**
  - Single unified Organization `@id` (`https://protools.com.vn/#organization`) across root SPA, snapshots, and `/murrplastik/index.html`.
  - Zero duplicate `Organization`/`WebSite`/`FAQPage` JSON-LD blocks after React hydration; `FAQPage` is absent from all `122` product snapshots and non-FAQ subpages.
  - `Product` schema removes fabricated `"price": "0"`, unverified `InStock`, and internal SKU masquerading as manufacturer `mpn`; populates `additionalProperty` from real `specs`.
  - `Murrplastik Medingen GmbH` replaced with `Murrplastik Systemtechnik GmbH` everywhere.
  - `llms.txt`, `llms-full.txt`, `ai-manifest.json`, and `generate_static_snapshots.py` declare ONLY `Murrplastik Systemtechnik GmbH` as Authorized Brand, remove unapproved customer names (VinFast, Samsung SEVT, Foxconn, Canon, Honda, Luxshare), and align SKU counts with verified reality (`122` product families / `297` listed variants; `15,407` Murrplastik technical lookup SKUs).
* **Test:** `tests/verify_seo_geo_snapshots.py` + `pnpm lint` + `pnpm build`.
* **Rollback:** Revert JSON-LD, `llms*.txt`, `ai-manifest.json`, `murrplastik/index.html` to pre-patch commit.
