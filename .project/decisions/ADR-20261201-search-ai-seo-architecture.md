# ADR-20261201: Kiến trúc Search, GEO & AI Agent-Readiness cho Protools.com.vn

* **Trạng thái:** Accepted (2026-12-01 — Gate `G0` approved)
* **Liên quan:** `BUS-04`, `TASK-014` .. `TASK-021`, `docs/seo-geo/PROTOOLS_SEARCH_AI_OPTIMIZATION_2026.md`

## 1. Bối cảnh & Kiểm chứng Phase 0
Kiểm toán mã nguồn và console live (`01/12/2026`) xác định kiến trúc hiện tại là React 19 SPA + static pre-rendered HTML snapshots (`generate_static_snapshots.py`) + phân khu tĩnh `/murrplastik/` + PHP RFQ API (`/api/submit_quote.php`) trên Mắt Bão S2 LiteSpeed.

Các lỗ hổng gốc rễ được phát hiện ở Phase 0:
1. 122/122 snapshot HTML sản phẩm thiếu hoàn toàn bảng thông số kỹ thuật và 297 biến thể do đọc sai key `description`.
2. Trùng lặp JSON-LD (`index.html` thiếu `id` khi hydrate) và rò rỉ `FAQPage` sang trang sản phẩm, kèm `"price": "0"` và `mpn` giả từ SKU nội bộ khiến GSC Product snippets tụt về `0` valid.
3. Lỗi RFC 9309 trong `public/robots.txt`, `hreflang` sai lệch trên single-URL site, URL `/murrplastik/products/ong-luon-day-cap-va-phu-kien` (đang có AI impressions trên GSC) bị thiếu trong repo.
4. `llms.txt`, `llms-full.txt`, `ai-manifest.json` ghi sai tên pháp nhân `Murrplastik Medingen GmbH`, khai báo sai 8 hãng là "Authorized Brands" (thực tế chỉ có Murrplastik) và nêu tên khách hàng chưa được duyệt văn bản.
5. Root SPA thiếu hoàn toàn GA4 tracking, `khaiy0968@gmail.com` không nắm quyền property `G-VEEJQJ53DS` trên `/murrplastik/`, và `submit_quote.php` trả `success: true` ngay cả khi DB lỗi.

## 2. Quyết định Kiến trúc
1. **Không replatform sang SSR/Next.js hay WordPress:** Tận dụng pipeline Vite + `generate_static_snapshots.py` hiện có để sinh HTML tĩnh đầy đủ `<table>` thông số & biến thể (Zero-JS readable) với rủi ro thấp nhất và khả năng rollback nhanh.
2. **Entity Single Source of Truth (`.project/data/company-entity.json`):** Hợp nhất `@id: https://protools.com.vn/#organization` giữa root SPA và `/murrplastik/`; chỉ công bố `Murrplastik Systemtechnik GmbH` là Authorized Brand; gỡ tên khách hàng chưa duyệt; bỏ `"price": "0"` giả trên sản phẩm RFQ.
3. **Crawler & i18n Policy (`DEC-01`, `DEC-03`):** Cho phép AI Search & Training bots nhưng lặp đủ `Disallow` bảo mật (`/admincp/`, `/office/`, `/kho/`, `/api/`, `/gio-bao-gia/`) theo RFC 9309; gỡ toàn bộ `hreflang` trùng URL và giữ tiếng Việt làm ngôn ngữ index chính trong 90 ngày.
4. **Unified GA4 & Fail-Closed RFQ (`DEC-04`):** `submit_quote.php` chỉ trả `success: true` khi lưu DB hoặc gửi email thành công (HTTP 503 nếu cả hai lỗi). Tạo mới 1 GA4 Property hợp nhất dưới `khaiy0968@gmail.com`, điều khiển qua `VITE_GA4_MEASUREMENT_ID` với bộ lọc chặn cứng PII và chỉ fire `generate_lead` sau xác nhận server thật.
5. **Public-Safe Product Data Governance (`DEC-05`):** Cho phép đọc `D:\T&TVina\Báo giá\Check all products Murrplastik.db` theo allowlist cột phi-giá (`Material`, `Description`, `Country_of_origin`, `Gross_weight`, `MOQ`...) ở Phase 2 (`TASK-018`); cấm tuyệt đối trích xuất cột giá/chiết khấu vào repository.
