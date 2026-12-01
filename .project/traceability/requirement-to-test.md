# REQUIREMENT TO TEST MAPPING

| Test ID | Requirement ID | Loại kiểm thử | Quy trình kiểm thử (Test Case) | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `TEST-01` | `FR-01.1` | UI / Functional | Kiểm tra điều hướng danh mục từ Home sang danh sách sản phẩm | Passed |
| `TEST-02` | `FR-01.2` | Functional | Nhập mã SKU hoặc kích thước "phi 6", kiểm tra hiển thị kết quả | Passed |
| `TEST-03` | `FR-02.1` | Spec Grid | Kiểm tra bảng thông số render đầy đủ các cột D, d, l, L trên mobile | Passed |
| `TEST-04` | `FR-03.1` | Cart State | Thêm 3 biến thể khác nhau vào giỏ RFQ, reload trang và xác nhận giỏ không bị mất | Passed |
| `TEST-05` | `FR-03.3` | Export | Bấm xuất bảng dự toán PDF, kiểm tra nội dung file có logo và hotline | Planned |
| `TEST-06` | `NFR-01.2`| UX / Touch | Dùng Chrome DevTools Mobile View kiểm tra kích thước bounding box nút bấm ≥ 48px | Passed |
| `TEST-07` | `NFR-02.1`| Security | Quét mã nguồn đảm bảo không có file `ntunnel*.php` hoặc câu truy vấn `information_schema` qua POST | Verified |

## Update 2026-11-27 - TEST-05 RFQ export local contract

- **ĐÃ XÁC MINH LOCAL:** Export helper tạo nội dung CSV UTF-8 và HTML in A4; 29 assertion kiểm tra mã RFQ, thông tin công ty/logo/hotline, SKU, formula injection và escape HTML.
- **CHƯA XÁC MINH:** Phần tương tác trình duyệt/in thành PDF và xác nhận mở CSV bằng Excel chưa chạy được vì Windows browser không truy cập dev server loopback của workspace. Không nâng TEST-05 lên Passed.

## Update 2026-11-27 - Native XLSX contract

- **ĐÃ XÁC MINH LOCAL:** Export `.xlsx` tạo gói ZIP OOXML có đủ 5 thành phần, CRC hợp lệ, XML parse được qua Windows `.NET ZipArchive`; 59 assertion bao gồm metadata, SKU dạng text chống công thức, số lượng dạng số, filter, độ rộng cột và nhãn bản dịch 7 ngôn ngữ.
- **CHƯA XÁC MINH:** Chưa mở file trong Excel/LibreOffice hay bấm tải trong browser thật; luồng in/lưu PDF vẫn chưa nghiệm thu. Giữ `TEST-05` ở `Planned` đến khi kiểm thử giao diện và file thực tế.

## Update 2026-11-27 - Excel Desktop acceptance

- **ĐÃ XÁC MINH LOCAL:** Microsoft Excel Desktop mở workbook mẫu trong checkout mà không báo lỗi sửa file; accessibility tree ghi nhận RFQ `B2`, MST `B6`, hotline `B8`, khách hàng `B12`, SKU `B20` và quantity `E20=3`. UI cho thấy metadata labels đọc được và bộ lọc trên hàng SKU.
- **CHƯA XÁC MINH:** Nút download trên browser và in/lưu PDF chưa được test. `TEST-05` giữ `Planned`, vì testcase còn bao gồm tương tác xuất PDF/browser.

## Update 2026-11-28 - TEST-05 selected-variant technical data

- **ĐÃ XÁC MINH LOCAL:** RFQ export contract covers single-selected-variant gating, D/d/L typed values, duplicate dimension-label suppression, identifier exclusion, CSV inclusion, XLSX `I20` XML escaping/filter range, print HTML escaping, and the ProductDetail-to-cart variant payload. `tests/rfq_export.ts`, `tests/variant_spec_grid.ts`, `pnpm lint`, Vite build (1,717 modules), and focused diff check passed.
- **CHƯA XÁC MINH:** Excel/LibreOffice opening after the new column, actual browser download/print-to-PDF, and backend submission are not tested. Keep `TEST-05` Planned; no DB write/deploy evidence.

## Update 2026-11-28 - TASK-002 brand facet

- **ĐÃ XÁC MINH LOCAL:** `tests/catalog_search.ts` checks safe brand option aggregation/counts, case-insensitive selection, all-brands behavior, rendered control wiring and labels for seven locales. `pnpm lint` and Vite build (1,717 modules) passed.
- **CHƯA XÁC MINH:** No browser/live acceptance. The new evidence covers brand filtering only; structured workpiece material, hardness, coating and flute-count filters remain open. Do not mark `TASK-002` complete.

## Update 2026-11-28 - TASK-002 explicit technical facet contract

- **ĐÃ XÁC MINH LOCAL:** `tests/catalog_search.ts` now covers typed workpiece material/coating/HRC/flute options, per-product counts, invalid numeric values, combined filtering and rejection of free-text inference. `pnpm lint`, Vite build (1,717 modules), seven-locale key assertions and JSON parsing passed.
- **CHƯA XÁC MINH:** Current `PRODUCTS` has no typed facet values; the UI correctly renders no technical selectors until verified data exists. Do not mark `FR-01.3` or `TASK-002` complete. Browser/live acceptance and deployment remain unverified.

## Update 2026-11-28 - TASK-003 typed variant dimensions

- **ĐÃ XÁC MINH LOCAL:** `tests/variant_spec_grid.ts` verifies typed D/d/l/L/R column ordering, differing-value behavior, duplicate legacy-label suppression, missing-cell display, and HHB d/L values against the seven explicit existing labels. ProductDetail renders typed values through a single accessor. Catalog regression, `pnpm lint` and Vite build (1,717 modules) passed.
- **CHƯA XÁC MINH:** Only seven HHB variants have typed d/L data; D/l/R and other product families remain unpopulated. Browser/mobile acceptance and manufacturer-source reconciliation are open. Do not mark `TASK-003` complete.

## Update 2026-12-01 - TEST-05 browser gate and RFQ response validation

- **ĐÃ XÁC MINH LOCAL:** Added `tests/rfq_submission_response.ts` for strict success contract parsing; focused response/export suites and TypeScript lint pass.
- **CHƯA XÁC MINH:** Browser XLSX download and print/save PDF still cannot run because the local dev server is not reachable from the in-app browser. TEST-05 remains Planned; Excel inspection does not substitute for browser/PDF interaction acceptance.

### D5 browser follow-up - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** Loopback Vite at port 3000 loaded in the in-app browser when launched with full local permissions.
- **CHƯA XÁC MINH:** The existing basket showed 3 items; no isolated empty basket could be obtained, so download/print was not clicked and no basket data was exported. Keep TEST-05 Planned.

### D5 isolated browser fixture - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** A temporary page mounted `CartQuote` with one synthetic SKU and quantity 3; the page rendered in the in-app browser and exposed the XLSX/PDF controls without reading the application basket. Focused RFQ tests, lint and diff check passed.
- **CHƯA XÁC MINH:** PDF click produced no visible print window/PDF, and XLSX download was not triggered because a workspace-only destination could not be selected. Keep `TEST-05` Planned.

### D5 desktop browser follow-up - 2026-12-01

- **CHƯA XÁC MINH:** Thorium window selection returned a mismatched Codex screenshot, so the personal browser was not navigated and the print/download actions were not attempted. Keep `TEST-05` Planned.

### D5 browser action stubs - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** New `tests/rfq_browser_actions.ts` exercises the download object URL/anchor lifecycle and print popup/document/logo/focus/print scheduling via injected stubs; `pnpm lint` and the RFQ export/response suites pass.
- **CHƯA XÁC MINH:** This does not exercise an actual browser download or print dialog/PDF save. Keep `TEST-05` Planned until those user-facing actions are captured in an isolated browser session.
