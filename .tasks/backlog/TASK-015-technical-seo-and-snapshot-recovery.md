# TASK-015: Technical SEO & Static Snapshot Recovery Patch

* **Task ID:** `TASK-015`
* **Priority:** `P0`
* **Status:** In Progress (Patch 1 local implementation)
* **Master Checklist Mapping:** P0.4 Robots & XML sitemap; P0.5 Canonical/noindex/HTTP status; P0.6 HTML rendering & crawler content; P1.13 Core Web Vitals; P1.17 AI crawler access
* **Requirements:** `FR-SEO-02`, `FR-SEO-03`, `FR-SEO-01`, `NFR-SEO-01`
* **Owner:** Dev Agent + QA Agent
* **Dependency:** `TASK-014` (`G0` approved)
* **Scope:** `generate_static_snapshots.py`, `generate_sitemaps.py`, `public/robots.txt`, `public/.htaccess`, `index.html`, `src/components/SEOHead.tsx`
* **Acceptance Criteria:**
  - `122/122` product snapshots in `dist/san-pham/*/index.html` render verified `shortDesc`, `highlights`, semantic `<table>` specs from `specs`, and variant `<table>` for all `47` multi-variant products (`297` variants).
  - Zero product snapshots emit the old `"Liên hệ hotline để nhận catalog thông số chi tiết"` boilerplate fallback.
  - `public/robots.txt` passes RFC 9309 parser checks: allows `Googlebot`, `Bingbot`, `OAI-SearchBot`, `GPTBot`, `Claude-SearchBot`, `Claude-User`, `ClaudeBot`, `PerplexityBot` on public routes while blocking `/admincp/`, `/office/`, `/kho/`, `/api/`, `/gio-bao-gia/` for ALL bots.
  - `public/sitemap.xml` removes duplicate-URL `hreflang` links, excludes `/gio-bao-gia/`, and uses real catalog/file modification dates instead of forcing build-day `lastmod` on unchanged entries.
  - `public/.htaccess` adds `301` rescue from `/murrplastik/products/ong-luon-day-cap-va-phu-kien` to `/danh-muc/murrplastik/`.
  - `index.html` restores non-blocking Google Fonts loading (`preload` + `onload` + `noscript`).
* **Test:** `pnpm lint`, `pnpm build`, `tests/verify_seo_geo_snapshots.py`.
* **Rollback:** Restore pre-patch `public/robots.txt`, `public/sitemap.xml`, `public/.htaccess`, `index.html`, `generate_static_snapshots.py`, `generate_sitemaps.py` from Git / FTPS backup (`CHMOD 444 .htaccess`).
