# TASK-019: Murrplastik 5-Group Taxonomy, Internal Links & Verified GEO Content

* **Task ID:** `TASK-019`
* **Priority:** `P1`
* **Status:** Deployed & Verified Live (`44/44` Murrplastik 5-Group Taxonomy `ACS`/`EFK`/`KDH`/`SUV`/`AUR`, `12` verified PDFs in `TECHNICAL_DOCUMENTS`, `TC-01` & `TC-02` guides live on `https://protools.com.vn/`)
* **Verification Evidence (2026-12-01):**
  - `src/utils/murrplastikTaxonomy.ts`: maps `44/44` Murrplastik products across `ACS` (`2`), `EFK` (`8`), `KDH` (`9`), `SUV` (`14`), `AUR` (`11`) without creating empty category pages.
  - `src/data.ts`: normalizes all `44` Murrplastik `categorySlug` to `'murrplastik'` and populates `12` real PDFs in `TECHNICAL_DOCUMENTS`.
  - `src/data/technicalGuides.ts`, `src/pages/TechnicalGuide.tsx`, `src/App.tsx`: `TC-01` (`/tai-lieu/huong-dan-chon-robot-dresspack/`) and `TC-02` (`/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp/`) using strictly verified specs + official Murrplastik F&B brochure.
  - `generate_static_snapshots.py` & `generate_sitemaps.py`: fixes `categorySlug` matching (`dung-cu-bom-keo` 0->14, `may-bat-vit-nha-vit` 0->6, `camera-kinh-soi-cong-nghiep` 0->6, `murrplastik` 14->44), adds 5-group HTML + product CAD/guide cross-links + `TechArticle` guide snapshots (`152` sitemap URLs).
  - Live HTTP (`152/152` sitemap `200 OK`, `12/12` PDFs `200 OK`) & live browser (`be65b005`, `/tai-lieu/`, `TC-01` -> `/robot-dresspack/`, `MP-MSV-SERIES` `MURRPLASTIK SUV` cleanly wrapped `<= 1048px`, `0` console errors) PASS.
* **Master Checklist Mapping:** P1.14 Internal links structure; P1.20 Publish reviewed technical content
* **Requirements:** `FR-GEO-03`
* **Owner:** Marketing + Technical Engineer + Dev Agent
* **Dependency:** `TASK-016`, `TASK-018` (`G2` / `G3` approval)
* **Scope:** `src/data.ts`, `generate_static_snapshots.py`, `src/pages/DocumentCenter.tsx`, technical guide routes
* **Acceptance Criteria:**
  - Align Murrplastik taxonomy across ACS (Labelling), EFK (Energy Chains), KDH (Cable Entry), SUV (Conduits & Fittings), and AUR (Automation & Robotics) without creating thin/empty category pages.
  - Populate verified `TECHNICAL_DOCUMENTS` entries in `DocumentCenter` and cross-link products <-> CAD configurators (`/robot-dresspack/`, `/kdl/`, `/kdp/`) <-> guides.
  - Publish initial priority guides (`TC-01` Robot Dress Pack, `TC-02` Cable Entry KDL/KDP) and 1 anonymized/approved engineering case study only after human engineer fact-check (`G3`).
* **Test:** `SEO-T09` link/IA check + `GEO-T01` technical fact check + `verify_seo_geo_snapshots.py`.
* **Rollback:** Unpublish unapproved routes/articles and restore previous `sitemap.xml` & snapshots.
