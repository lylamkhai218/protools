# TASK-002: B2B CATALOG & SMART FILTERING ENHANCEMENT

* **Task ID:** `TASK-002`
* **Tiêu đề:** Nâng cấp Cây danh mục và Bộ lọc kỹ thuật đa chiều
* **Trạng thái:** Backlog
* **Yêu cầu liên quan:** `FR-01.1`, `FR-01.2`, `FR-01.3`, `UC-01`
* **Mô tả:** Triển khai bộ lọc kỹ thuật theo Thương hiệu (Kyocera, OSG, Mitutoyo), Vật liệu phôi gia công, Độ cứng (HRC) và thanh tìm kiếm nhanh tại Header.

## Progress log - 2026-11-27 (local implementation)

- Current status: In Progress. Header autocomplete and catalog filtering now share a technical matcher that searches SKU/model, name, brand, category, tags, short description, product specifications and variant specifications. `Φ`/`Ø` diameter notation is searchable with `phi` text; multi-token queries such as `HRC 58` must match every token.
- Catalog search uses React `useDeferredValue`; the search input has an accessible label and a 48 px touch target, and the clear control is keyboard/labeled.
- VERIFIED LOCAL: `tests/catalog_search.ts` -> PASS 8 assertions; `pnpm lint` passed; `pnpm exec vite build` passed.
- TASK-002 remains open: structured facet metadata for workpiece material, coating, hardness and flute count is not consistently modeled across the catalog. No category values were invented; actual browser/live behavior remains unverified. No deployment occurred.

## Progress log - 2026-11-28 (local brand facet)

- **LOCAL:** Added a visible, keyboard-labeled brand selector to the catalog. Its options and product counts come from the currently loaded catalog and continue through `getSafeBrand`, preserving the existing suppression of internal procurement vendors. Selected brand now filters catalog results case-insensitively.
- **LOCAL UX:** Brand and sales contact controls have visible labels and 48px height; category filter buttons have a 48px minimum height. Added Vietnamese, English, German, Chinese, Japanese, Korean and Thai labels.
- **VERIFIED LOCAL:** `pnpm exec tsx tests/catalog_search.ts` passed catalog search, safe brand counts/filtering, rendered control contract and locale-key assertions; `pnpm lint` passed; `pnpm exec vite build` passed with 1,717 modules; focused `git diff --check` passed.
- **UNVERIFIED:** No browser acceptance or deployment. Material, coating, hardness and flute-count facets remain open because source product metadata is inconsistent. Only brands present in the loaded catalog are offered; manufacturer coverage must be reconciled against authoritative catalog data.

## Progress log - 2026-11-28 (typed technical facet contract)

- **LOCAL:** Added optional `Product.technicalFacets` fields for workpiece materials, coatings, explicit workpiece HRC values and flute counts. Free-text `specs`, product-material labels and descriptions are deliberately not parsed as these facets.
- **LOCAL UX:** Added four accessible 48px selectors, shown only when the loaded catalog contains typed facet values. Selections combine with the existing category, brand, stock and sales-contact filters; labels are translated in all seven locales.
- **VERIFIED LOCAL:** Catalog tests cover option counts/deduplication, combined filtering, invalid numeric values, legacy free-text non-inference and locale keys. `pnpm exec tsx tests/catalog_search.ts`, `pnpm lint`, `pnpm exec vite build` (1,717 modules), locale JSON parsing and focused `git diff --check` passed.
- **DATA LIMIT:** Current `PRODUCTS` has no typed technical facet values, so these four selectors do not appear for the current catalog. No production values were guessed or added. TASK-002 remains open pending authoritative catalog attributes and browser acceptance; no deployment occurred.

## Cập nhật 2026-12-01 - D3 data readiness

- **ĐÃ XÁC MINH LOCAL:** Read-only inventory of the checkout counted 122 products and found 0 products with populated typed `technicalFacets`; existing `tests/catalog_search.ts` also contains the empty-catalog/non-inference contract.
- **CHƯA XÁC MINH:** Không tìm thấy trong inventory checkout một nguồn hãng có revision/vị trí tra cứu để map vật liệu phôi, coating, workpiece HRC hoặc flute count. HRC 58-62 của HHB mô tả thép S2 của thân dụng cụ, không phải HRC phôi.
- **BLOCKED-DATA:** Giữ selector facet ẩn và không ghi giá trị suy diễn. Dùng `.project/data/catalog-source-mapping-intake.md` để BA/Data owner thu thập nguồn hãng theo SKU, revision, vị trí và người xác nhận. Chưa có browser acceptance hoặc deployment.

## Cập nhật 2026-12-07 - Live browser verification (`ec93ffe9`)

- **ĐÃ XÁC MINH LIVE (`https://protools.com.vn/san-pham/`):**
  - Bộ chọn `Thương hiệu` hiển thị 11 hãng (`Murrplastik (44)`, `T&T Vina Industrial (44)`, `Dr. Schneider (5)`, `Zcut Automation (5)`, `Hakko (4)`, `Quick (4)`, `HIOS (3)`, `CM Solder (2)`, `Ansell (1)`, `HHB (1)`, `PEAK (1)`). Chọn `Murrplastik` lọc đúng `44` sản phẩm.
  - Từ khóa `phi` trong ô `Tìm SKU và thông số kỹ thuật` trả đúng `5` sản phẩm (`TTV-HHB-PHI4-SERIES`, `TTV-500-SERIES`, `TTV-PEAK-LUPE`, `TTV-900MT-SERIES`, `MP-1083`), `0` lỗi console/CSP.
- **GIỮ MỞ DATA GATE:** `4` selector facet phôi/coating/HRC/flute count vẫn ẩn có chủ đích theo `DEC` chống suy diễn đến khi có dữ liệu hãng có nguồn.
