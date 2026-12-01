# ADR-20261201-API: Đánh Giá Go / No-Go Cho Public Read-Only API (`/api/v1/products`)

* **Trạng thái:** Accepted (**NO-GO** cho Dynamic PHP API ở Phase 4; duy trì Static JSON Index + Pre-rendered HTML)
* **Ngày quyết định:** 2026-12-01
* **Liên quan:** `TASK-020`, `FR-AGT-01`, `DEC-05`, [ADR-20261201](file:///d:/T&TVina/protools/.project/decisions/ADR-20261201-search-ai-seo-architecture.md)

## 1. Bối cảnh & Yêu cầu (`P2.26`)
Cần quyết định có xây dựng endpoint động read-only `/api/v1/products` bằng PHP + MariaDB hay giữ kiến trúc static JSON (`/data/catalog_index.json`) cho Frontend và AI Agent.

## 2. Phân tích Rủi ro & Chi phí
| Tiêu chí | Dynamic PHP `/api/v1/products` | Static `/data/catalog_index.json` + HTML Snapshots (Hiện tại) |
| :--- | :--- | :--- |
| Bảo mật WAF / DB (`Rule 2.1`) | Tăng bề mặt tấn công qua HTTP Query + rủi ro kích hoạt Imunify360 Auto-Ban khi có query lạ | **0 bề mặt tấn công DB** (tệp JSON tĩnh đọc trực tiếp bởi LiteSpeed) |
| Tuân thủ phi giá (`DEC-05`) | Cần lọc SQL SELECT chặt ở runtime trên mỗi request | Được kiểm định lúc build qua `murrplastik_mpn_sync_guard.ts` (**0 trường giá/cost/margin**) |
| Tốc độ & Cache | Phụ thuộc kết nối MariaDB 10.6 & PHP worker | CDN / LiteSpeed static cache < 30ms; đã chứa đủ `122` SP, `179` verified MPNs, `5-group` taxonomy |
| AI Agent Readability | Cần viết OpenAPI & rate limiting mới | Đã có `ai-manifest.json`, `llms.txt`, `sitemap.xml` (152 URLs), HTML semantic `<table>` & Schema `Product`/`ProductModel` |

## 3. Quyết định (NO-GO có điều kiện)
1. **KHÔNG mở `/api/v1/products` động ở thời điểm hiện tại (`NO-GO`).** Static JSON `/data/catalog_index.json` kết hợp với 122 trang HTML tĩnh & `searchCatalogProducts` đáp ứng đầy đủ truy vấn của trình duyệt và AI Agents.
2. **Ngưỡng xem xét mở lại (Re-evaluation Triggers):** Chỉ mở endpoint đọc tĩnh có cache CDN hoặc API read-only khi đồng thời đạt: (a) danh mục web vượt `> 5.000` SKU cần phân trang server-side, HOẶC (b) có nhu cầu công khai tồn kho/lead-time thời gian thực cho đối tác tích hợp EDI/ERP có API key riêng.
