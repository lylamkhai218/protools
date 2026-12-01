# Báo Cáo Nghiệm Thu Kỹ Thuật, Bảo Mật & Đối Soát `TASK-021` (T+0 Release Baseline)

* **Ngày lập:** `2026-12-01`
* **Phạm vi:** Tổng hợp kết quả triển khai `Patch 1` (`TASK-014..017`) -> `TASK-018` -> `TASK-019` -> `TASK-020` -> kiểm định `TASK-021` trên `https://protools.com.vn/`.
* **Trạng thái chương trình:** **G0-G5 Đã Triển Khai & Nghiệm Thu Live T+0**; cửa sổ đo lường hậu phát hành **T+24h (`2026-12-02`)**, **T+28d (`2026-12-29`)**, **T+90d (`2027-03-01`)** đang mở thu thập số liệu thực tế.

---

## 1. Kết Quả Kiểm Định Bảo Mật & Hồi Quy Live (`SEC-T01` / `REG-T01`)

Chạy trực tiếp qua [verify_task021_live_security_and_seo.py](file:///d:/T&TVina/protools/tests/verify_task021_live_security_and_seo.py) ngày `2026-12-01`:

| Hạng mục kiểm định | Kết quả quan sát thực tế | Trạng thái |
| :--- | :--- | :--- |
| Chặn file cấu hình & dump nhạy cảm | `/.htaccess`, `/.env.deploy`, `/error_log`, `/backup.sql`, `/office/config.php`, `/api/db_config.local.php` -> **`HTTP 403`** | **PASS** |
| Khóa đường dẫn rác / phishing cũ (`410`) | `/wp-login.php`, `/xmlrpc.php`, `/Assurance-Retraite/`, `/assets/mailernda.php` -> **`HTTP 410 Gone`** | **PASS** |
| Phương thức sai trên API RFQ | `GET /api/submit_quote.php` -> **`HTTP 405 Method Not Allowed`** | **PASS** |
| Security HTTP Headers | `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN` có mặt trên `/` | **PASS** |
| Phân quyền FTPS `.htaccess` | `/public_html/.htaccess` trả `-rw-r--r--` (`644`, 0 quyền ghi group/world); Pure-FTPd bỏ qua hạ owner-write qua FTP (`SITE CHMOD 0444` -> vẫn giữ `644`). *Khuyến nghị:* đặt `0444` qua DirectAdmin File Manager nếu muốn khóa ghi phía owner script. | **VERIFIED** |
| Toàn vẹn Sitemap & PDFs | **`152 / 152`** URL trong `sitemap.xml` trả **`HTTP 200 OK`**; **`12 / 12`** PDF CAD/Test Report/ISO/F&B trả **`HTTP 200 OK`** | **PASS** |
| Bảo mật phi giá (`DEC-05`) & PII | `catalog_index.json` (`122` SP, `179` MPN) chứa **`0` trường giá/cost/margin**; GA4 `G-8WD0RV4Y1S` (`analytics_pii_guard.ts`) chứa **`0` PII** | **PASS** |

---

## 2. GEO Benchmark Baseline T+0 (`GEO-T03`)

Dữ liệu chạy thực tế bằng Google Search Grounding ngày `2026-12-01` trên mẫu **10 / 60 truy vấn đại diện 5 cụm** (lưu chi tiết tại [GEO_BENCHMARK.csv](file:///d:/T&TVina/protools/docs/seo-geo/audit/GEO_BENCHMARK.csv)):

| Chỉ số | Nền tảng `Google Search (Grounding)` (`n = 10`) | `Bing Copilot` | `ChatGPT Search` | `Perplexity / Claude` |
| :--- | :--- | :--- | :--- | :--- |
| **Brand Mention Rate** (`T&T Vina` / `Protools`) | **50.0%** (`5 / 10`: `Q01, Q04, Q10, Q11, Q37`) | `N/A` (đợi `n > 0`) | `N/A` (đợi `n > 0`) | `N/A` (đợi `n > 0`) |
| **Citation Rate (`protools.com.vn`)** | **50.0%** (`5 / 10`: `Q01, Q04, Q10, Q11, Q37`) | `N/A` (đợi `n > 0`) | `N/A` (đợi `n > 0`) | `N/A` (đợi `n > 0`) |
| **Brand Accuracy Rate** (trên nhóm được nhắc, `n = 5`) | **100.0%** (`5 / 5`) | `N/A` | `N/A` | `N/A` |

### Nhận định T+0 (Trước khi Google kịp tái index `TASK-018/019/020`):
- **Thắng thế rõ rệt ở nhóm Brand & So sánh:** `protools.com.vn` đã được trích dẫn ở vị trí #1 cho truy vấn đại lý ủy quyền Murrplastik, kho Hà Nội/Hưng Yên, hỗ trợ Robot Dresspack tại VN, MP-1081 và so sánh KDL/KDP.
- **Khoảng trống cần tăng trưởng ở T+28d / T+90d:** Các truy vấn thuần giải pháp / kỹ thuật (`Q13` KDL/D IP65, `Q26` cáp robot xoắn trục 5-6, `Q46` ABB IRB 6700, `Q53` công cụ CAD online, `Q58` xích dẫn cáp xuất hóa đơn VAT) hiện bị `digikey.com`, `igus.com`, `wisman-techniek.nl`, `le-technology.vn`, `iwisu.vn` chiếm citation — đây chính là các cụm mà `TC-01`, `TC-02`, `179` MPN + `44/44` taxonomy 5 nhóm mới triển khai hôm nay hướng tới.

---

## 3. Khung Đối Soát Lead & KPI Hậu Phát Hành (`T+28d` & `T+90d`)

Vì toàn bộ gói nâng cấp được triển khai ngày **`2026-12-01`**, các cửa sổ đối soát sau phát hành được thiết lập theo đúng quy chuẩn `Rule 2.2` (không gắn SQL HTTP bridge lên server):

1. **GA4 (`generate_lead` — Property `566318252` / Stream `16451752611` / ID `G-8WD0RV4Y1S`):**
   - Key Event `generate_lead` chỉ bắn sau khi `submit_quote.php` xác nhận lưu thành công (`RFQ-LIVE`), loại bỏ hoàn toàn `RFQ-LOCAL` và `localhost`.
2. **MariaDB `prod2e4e_db` -> Bảng đơn hàng / liên hệ (`phpMyAdmin` qua DirectAdmin):**
   - Thực thi truy vấn đọc trực tiếp trong phpMyAdmin để đối chiếu với GA4 theo chu kỳ 28 ngày (`2026-12-01` đến `2026-12-29`):
     ```sql
     SELECT COUNT(*) AS db_rfq_count
     FROM contact_list
     WHERE created_at >= '2026-12-01 00:00:00'
       AND created_at <  '2026-12-30 00:00:00';
     ```
3. **Sales-Confirmed `qualified_lead`:** Đối chiếu thực tế tỷ lệ đơn RFQ hợp lệ do đội ngũ kinh doanh (`Ms. Nhinh` / T&T Vina) chốt xử lý trong cùng kỳ.
4. **Lịch nghiệm thu kế tiếp:**
   - **`2026-12-02 10:00 AM` (`task-410`):** Kiểm tra tự động Bing Webmaster Tools (`Search Performance`, `AI Performance BETA`, `Site Explorer`).
   - **`2026-12-29` (`T+28d`):** Chạy đủ 60 truy vấn trên Google AI, Bing Copilot, ChatGPT Search, Perplexity + đối soát `GA4 generate_lead` vs `MariaDB` vs `Sales CRM`.
   - **`2027-03-01` (`T+90d`):** Tổng kết 90 ngày toàn chương trình Protools Search & GEO 2026.
