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

## 2. GEO Benchmark Baseline T+0 / T+1 (`GEO-T03` — Full `60 / 60` Google Search Grounding)

Dữ liệu chạy thực tế bằng Google Search Grounding ngày `2026-12-01` & `2026-12-02` trên toàn bộ **60 / 60 truy vấn** qua 6 cụm câu hỏi (lưu chi tiết tại [GEO_BENCHMARK.csv](file:///d:/T&TVina/protools/docs/seo-geo/audit/GEO_BENCHMARK.csv)):

| Cụm truy vấn (`Cluster`) | Số câu (`n`) | `Brand Mention Rate` (`T&T Vina` / `Protools`) | `Citation Rate` (`protools.com.vn`) | `Brand Accuracy Rate` | Mã được AI trích dẫn (`Cited`) |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **1. Brand & Distributor** | `10` | **100.0%** (`10/10`) | **100.0%** (`10/10`) | **100.0%** (`10/10`) | `GEO-Q01..Q10` |
| **2. Product Model & MPN** | `15` | **6.7%** (`1/15`) | **13.3%** (`2/15`) | **100.0%** (`1/1`) | `GEO-Q11`, `GEO-Q19` |
| **3. Technical Problem** | `10` | **0.0%** (`0/10`) | **0.0%** (`0/10`) | `N/A` (`0/0`) | - |
| **4. Product Comparison** | `10` | **10.0%** (`1/10`) | **20.0%** (`2/10`) | **100.0%** (`1/1`) | `GEO-Q36`, `GEO-Q37` |
| **5. Industrial Solutions** | `10` | **0.0%** (`0/10`) | **10.0%** (`1/10`) | `N/A` (`0/0`) | `GEO-Q48` |
| **6. Procurement** | `5` | **0.0%** (`0/5`) | **0.0%** (`0/5`) | `N/A` (`0/0`) | - |
| **TỔNG `Google Search (Grounding)`** | **`60`** | **`20.0%`** (`12/60`) | **`25.0%`** (`15/60`) | **`100.0%`** (`12/12`) | **15/60 Cited, 60/60 Product Accurate** |

*Ghi chú đa nền tảng:* `Bing Copilot` / `ChatGPT Search` / `Perplexity` vẫn giữ `N/A` (`n = 0`) tại mốc T+1 và sẽ chạy thực tế ở mốc T+28d (`2026-12-29`).

### Phân Tích Baseline T+1 (`2026-12-02`, `n = 60`):
1. **Thắng tuyệt đối 10/10 cụm Brand & Nhà phân phối:** Mọi câu hỏi về đại lý ủy quyền Murrplastik, kho Hà Nội/Hưng Yên, hotline `0915.168.824`, CO/CQ, VAT và thời gian phản hồi báo giá đều trích dẫn trực tiếp `protools.com.vn`.
2. **Tín hiệu trích dẫn kỹ thuật sớm (`5` truy vấn ngoài cụm Brand):** Google đã trích dẫn `protools.com.vn` ở **`GEO-Q11`** (R-Tec Liner MP-1081), **`GEO-Q19`** (MP-1080 vs MP-1081), **`GEO-Q36`** (R-Tec Liner vs R-Tec Box), **`GEO-Q37`** (V4A vs V2A vs PA12) và **`GEO-Q48`** (hệ thống dẫn cáp hợp vệ sinh inox V4A FDA/EHEDG/Ecolab - đứng nguồn `[1]`). Điểm chung ở `Q19`, `Q36`, `Q48`: Google lấy nội dung/bảng thông số từ `protools.com.vn` nhưng **chưa nêu tên thương hiệu Protools/T&T Vina trong văn bản trả lời** (`Citation Rate 25.0% > Brand Mention 20.0%`).
3. **Top đối thủ cạnh tranh nổi bật trên AI Search (`n = 60`):**
   - Nhóm Murrplastik & Tự động hóa: `murrplastik.com` (`12` lần), `le-technology.vn` (`5`), `rs-online.com` (`5`), `helu.com` (`4`), `wisman-techniek.nl` (`4`), `iwisu.vn` (`4`), `digikey.com` (`3`), `mouser.vn` (`3`), `abb.com` (`3`), `automate.org` (`3`).
   - Nhóm SMT / ESD / Thiết bị nhà máy Việt Nam: `hios.com` (`4`), `lidinco.com` (`3`), cùng các nhà cung cấp khu vực như `intechgroup.vn`, `haecogroup.com`, `hmtech.com.vn`, `linhkienchatluong.vn`.
4. **Cảnh báo cần kiểm chứng MST:** Trên `GEO-Q02`, nguồn `masothue.com` hiển thị MST `1001183742` trong khi website & `company-entity.json` ghi `0108392186` - cần xác minh giữa MST trụ sở Hưng Yên/Thái Bình với MST đăng ký Hà Nội để thống nhất hồ sơ pháp nhân.
5. **Cơ hội tăng trưởng đến T+28d:** Các bài hướng dẫn kỹ thuật `TC-01`/`TC-02` (`TASK-019`) và URL con chuyên mục mới vừa triển khai chiều `01/12/2026` đang chờ Google/Bing re-crawl (GSC & Bing mới ghi nhận bộ `151` URL cũ). Trọng tâm T+28d là theo dõi bước nhảy vọt ở 2 cụm **`Technical Problem`** (`0/10`) và **`Procurement`** (`0/5`).

---

## 3. Kiểm Tra Thực Tế Các Kênh Đo Lường Sáng `2026-12-02` & Lịch Đối Soát

1. **GA4 (`generate_lead` — Property `566318252` / Stream `16451752611` / ID `G-8WD0RV4Y1S`):**
   - Trạng thái ngày `02/12/2026`: **ĐÃ NHẬN DỮ LIỆU LIVE** (`19` sự kiện trong ngày `01/12`: `8 page_view`, `5 user_engagement`, `3 scroll`, `2 session_start`, `1 first_visit`; `0 generate_lead` thật).
2. **Bing Webmaster Tools & Google Search Console (`02/12/2026`):**
   - **Bing WMT:** Vẫn trong **48h xử lý ban đầu** đến `03/12/2026` (`AI Performance BETA: 0 citations`, `Site Explorer: No data`, `Sitemap: Success 151 URLs`). Đã đặt cron kiểm tra lại đúng lúc hết 48h vào `2026-12-03 10:00 AM`.
   - **GSC:** Sitemap đọc lần cuối `30/11/2026` (`151` URLs), Indexing cập nhật `27/11/26` (`70` indexed / `347` not indexed) — chưa đọc lại gói `152` URL mới.
3. **MariaDB `prod2e4e_db` -> Bảng đơn hàng / liên hệ (`phpMyAdmin` qua DirectAdmin):**
   - Thực thi truy vấn đọc trực tiếp trong phpMyAdmin để đối chiếu với GA4 theo chu kỳ 28 ngày (`2026-12-01` đến `2026-12-29`):
     ```sql
     SELECT COUNT(*) AS db_rfq_count
     FROM contact_list
     WHERE created_at >= '2026-12-01 00:00:00'
       AND created_at <  '2026-12-30 00:00:00';
     ```
4. **Sales-Confirmed `qualified_lead`:** Đối chiếu thực tế tỷ lệ đơn RFQ hợp lệ do đội ngũ kinh doanh (`Ms. Nhinh` / T&T Vina) chốt xử lý trong cùng kỳ.
5. **Lịch tự động đã đặt lại (Daemon Schedules):**
   - **`2026-12-03 10:00 AM` (`0 10 3 12 *`):** Kiểm tra Bing Webmaster Tools sau đủ 48h xử lý ban đầu.
   - **`2026-12-29 10:00 AM` (`task-960`, `0 10 29 12 *`):** Mốc **T+28d** chạy đủ `60` truy vấn đa nền tảng AI + đối soát `GA4 generate_lead` vs `MariaDB` vs `Sales CRM`.
   - **`2027-03-01 10:00 AM` (`task-961`, `0 10 1 3 *`):** Mốc **T+90d** tổng kết 90 ngày toàn chương trình Protools Search & GEO 2026.

---

## 4. Cập Nhật Hậu Phát Hành `2026-12-03`: Bing WMT Sau 48h & GA4 `task-assistant`

1. **Bing Webmaster Tools (`https://protools.com.vn/` - kiểm tra thực tế `03/12/2026`):**
   - **Banner xử lý 48h:** Đã tắt (hoàn tất hàng đợi khởi tạo).
   - **Search Performance (`03/09 - 02/12/2026`):** `0` Clicks, `0` Impressions, `0%` Avg CTR (`No data available`).
   - **AI Performance BETA:** `0` Total Citations, `0` Avg Cited Pages (`Microsoft Copilots and Partners`).
   - **Site Explorer & Sitemaps:** `Indexed URLs: No data available`; Sitemap `https://protools.com.vn/sitemap.xml` giữ `Success` với **`151` URL** từ lần crawl `12/1/2026` (chưa đọc lại bản `152` URL mới); **IndexNow** chưa cấu hình (`Get Started`).
2. **GA4 `task-assistant` & Admin (`Protools.com.vn - T&T Vina B2B` / `566318252` / `G-8WD0RV4Y1S`):**
   - **Tiến độ `task-assistant`:** Giảm từ **`9 / 13` -> `7 / 13` nhiệm vụ còn lại** (`Cải thiện báo cáo` đạt **100% Hoàn thành**).
   - **Đã cấu hình an toàn (`0` PII):**
     - `Giữ lại dữ liệu sự kiện (Event data retention)`: nâng **`2 tháng` -> `14 tháng`** (bảo vệ dữ liệu Explore cho mốc T+90d `01/03/2027`).
     - `Tạo đối tượng`: tạo `B2B High Intent - RFQ & Murrplastik` (`30` ngày, không PII: `/murrplastik/` OR `/tai-lieu/` OR `/gio-bao-gia/` OR `generate_lead`) -> auto-completed.
     - `Tạo thông tin chi tiết tuỳ chỉnh`: bật cảnh báo `Bất thường trong số người dùng hằng ngày` (ID `1`, hàng ngày, thông báo trong UI) -> auto-completed.
   - **Đã xác nhận sẵn có:** `Liên kết với Search Console` (`protools.com.vn` đã liên kết ngày `01/12/2026`), `4` Key Events (`generate_lead`, `qualify_lead`, `close_convert_lead`, `purchase`) đang bật nhưng card `Thiết lập sự kiện quan trọng` trong UI không có nút đánh dấu thủ công nên chờ event `generate_lead` phát sinh thật để tự hoàn thành.
   - **Giữ nguyên chưa bật / Không áp dụng:** `Bật tín hiệu của Google`, `Liên kết Google Ads` (chờ xác nhận nhu cầu chạy Ads/chính sách riêng tư); `User-ID`, `UPD`, `Offline event import`, `Measurement Protocol` (`N/A` do site catalog ẩn danh & bảo vệ `0 PII` theo `analytics_pii_guard.ts`).
3. **Trạng thái lịch tự động:** Cả 3 cron daemon cũ đã được người dùng yêu cầu hủy ngày `02/12/2026`; đối soát tiếp theo thực hiện theo yêu cầu trực tiếp vào mốc T+28d (`29/12/2026`).
4. **Kích hoạt IndexNow & Nộp lại Sitemap (`152` URL) chiều `03/12/2026`:**
   - **IndexNow:** Tạo & deploy key file [`public/a268a0eed434ad7b5ddadf242ed22f12.txt`](file:///d:/T&TVina/protools/public/a268a0eed434ad7b5ddadf242ed22f12.txt) qua FTPS lên `/public_html/` (`HTTP 200 OK`, khớp 32 ký tự); gửi đủ `152` URL qua `POST https://api.indexnow.org/indexnow` -> **`HTTP 202 Accepted`**.
   - **Bing WMT Sitemaps:** Bấm `Re-submit` `https://protools.com.vn/sitemap.xml` (`Last submit: 12/3/2026`, trạng thái chuyển sang **`Processing`**).
   - **Google Search Console:** Nộp lại `sitemap.xml` (`Đã gửi: 3 thg 12, 2026`, `Thành công`); phát hiện `/tai-lieu/` từng bị bỏ qua ngày `29/10/2026` do canonical cũ trỏ về `/` trước bản static snapshot `TASK-019`. Nút `Yêu cầu lập chỉ mục` gặp **kiểm tra xác minh con người (CAPTCHA / bot check)** nên đã dừng đúng quy chuẩn an toàn (không tự giải/vượt) để người dùng tự xác minh khi cần.
5. **Hoàn Tất Lập Chỉ Mục GSC 4/4 URL, Chuẩn Hóa MST `1001183742` & Tối Ưu Brand Mention (`03/12/2026 17:08`):**
   - **GSC 4/4 URL Ưu Tiên:** Người dùng đã xác minh reCAPTCHA và hoàn tất `Đã yêu cầu lập chỉ mục` cho toàn bộ 4 URL: `/tai-lieu/`, `/murrplastik/`, `/murrplastik/he-thong-dan-cap-kdh/`, `/murrplastik/xich-dan-cap-efk/`.
   - **Chuẩn hóa MST pháp nhân (`0108392186` -> `1001183742`):** Đối chiếu xác nhận trên `masothue.com`, `dulieuphapluat.vn`, `thongtincongty.vn` (`CÔNG TY TNHH CÔNG NGHIỆP T&T VINA`, cấp `19/02/2019`, Xã Thụy Anh, Tỉnh Hưng Yên) -> cập nhật đồng bộ toàn site (`index.html`, `SEOHead.tsx`, `src/data.ts`, `generate_static_snapshots.py`, `murrplastik/index.html`, `ai-manifest.json`, `llms.txt`, `llms-full.txt`, tests); kiểm tra `dist/` còn **`0` vết `0108392186`**.
   - **Tối ưu Brand Mention (`GEO-Q19`, `Q36`, `Q48`):** Bổ sung danh tính `Công ty TNHH Công nghiệp T&T Vina (Protools.com.vn)` và so sánh trực tiếp `R-Tec Liner (MP-1081)` vs `R-Tec Box (MP-1080)` vào `src/data.ts`, `technicalGuides.ts`, `generate_static_snapshots.py` (`/tai-lieu/`), `llms-full.txt`, trang `V4A F&B`, trang `R-Tec 17.7M chu kỳ` và `murrplastik/assets/js/i18n.js` (`VI`/`EN`).
   - **Kiểm chứng hậu deploy live:** Upload FTPS xoay phiên + kiểm tra 11 URL live đều `PASS`, ping làm mới IndexNow trả **`HTTP 200`**, và [verify_task021_live_security_and_seo.py](file:///d:/T&TVina/protools/tests/verify_task021_live_security_and_seo.py) **`PASS 100%`** (`152/152` URL `200 OK`, `122` SP / `179` MPN / `0` giá).

---

## 5. Checkpoint Tuần Đầu Hậu Phát Hành `2026-12-07` (GSC, GA4 Fix & Bing Approved)

1. **Google Search Console (`29/11 – 05/12/2026`):**
   - **Hiệu suất 7 ngày:** **`13`** clicks, **`266`** impressions, **`4,9%`** CTR (tăng từ `4,0%` baseline), vị trí TB **`6,8`** (`Generative AI Search Features`: **`2`** clicks, **`86`** impressions, `2,3%` CTR).
   - **Chỉ mục bứt phá (+104% trong 1 tuần):** Số trang `Đã lập chỉ mục` tăng từ **`70` (`27/11`) -> `143` (`04/12`)**; `Chưa lập chỉ mục` giảm từ **`347` -> `273`** (`177` canonical thay thế, `43` trùng lặp chưa chọn canonical, `20` discovered, `15` crawled, `13` chuyển hướng 301, `4` 404, `1` 403). Sitemap đọc **`05/12/2026`**, `Thành công`, đủ **`152` URL**.
   - **Product Snippets (`06/12/2026`):** `0` không hợp lệ / `0` hợp lệ (do tuân thủ `DEC-05` không khai báo giá `0 đ` giả trong Offer schema).
2. **Bing Webmaster Tools (Đã duyệt & có dữ liệu thực tế `07/12/2026`):**
   - **Site Explorer:** **`402`** URL đã index (`1` error, `13` warnings, `32` excluded; `448` URL lịch sử 6 tháng gồm cả link `.htm` cũ).
   - **Sitemaps & IndexNow:** `sitemap.xml` `Success` **`152`** URL (`12/3/2026`); **IndexNow Insights** đã ghi nhận **`12` URL gửi -> `5` crawled / `5-6` indexed** (đã ping lại đủ `152` URL `HTTP 200` ngày `07/12`).
   - **Search Performance & AI Performance:** **`26`** impressions, `0` clicks (`ống keo 70cc` pos `9.0`, `công ty tnhh công nghiệp protools việt nam` pos `1.0`); `AI Performance BETA` đang ở `0` citations.
3. **GA4 (`30/11 – 06/12/2026`) & Vá Lỗi Gốc SPA (`07/12/2026`):**
   - **Phát hiện nghiêm trọng từ đối chiếu GSC vs GA4:** GSC có **`13` organic clicks** vào `/`, `/lien-he/`, `/san-pham/may-bom-keo-sp-982/`, nhưng GA4 chỉ thấy **`1` user / `8` views trên `/murrplastik/*`** (`0` Organic Search, `0` view ở `/`). Nguyên nhân: `src/utils/analytics.ts` từng viết `function gtag(...args) { dataLayer.push(args); }` đẩy **`Array`** thay vì **`Arguments`** nên `gtag.js` bỏ qua toàn bộ hit trên React SPA.
   - **Đã vá & xác thực live (`ec93ffe9`):** Sửa `analytics.ts` đẩy `arguments`, thêm non-localhost bootstrap vào `index.html`, bổ sung unit assertion vào [analytics_pii_guard.ts](file:///d:/T&TVina/protools/tests/analytics_pii_guard.ts), deploy FTPS `163` file lên live, và kiểm tra trình duyệt trực tiếp xác nhận **`POST https://www.google-analytics.com/g/collect ... tid=G-8WD0RV4Y1S&en=page_view -> HTTP 204`** trên cả `/` và `/san-pham/may-bom-keo-sp-982-ttpc-0298/` (`0` lỗi CSP/JS).
4. **Master Checklist (`27 / 28 = 96.4%`):** Đã đánh dấu nghiệm thu `27/28` mục trong [PROTOOLS_SEARCH_AI_OPTIMIZATION_2026.md](file:///d:/T&TVina/protools/docs/seo-geo/PROTOOLS_SEARCH_AI_OPTIMIZATION_2026.md); chỉ còn `1` mục cuối (`Báo cáo nghiệm thu 90 ngày` mở cho T+28d `29/12/2026` & T+90d `01/03/2027`).
5. **Dev Phase Tiếp Theo (`TASK-022` — Vệ Sinh Crawl GSC/Bing, `TC-03` & `TC-04`, Nghiệm Thu `TASK-002/003/004` `07/12/2026 14:41`):**
   - **Cứu `25` URL thực đang lỗi `410`/`404`/`Duplicate`/`403` từ GSC & Bing:** Mở `public/.htaccess` chuyển `10` URL sản phẩm có hàng thật (HIOS CL-4000 `1041`, Robot hàn 3 trục `1063`, Relay Samwon `1052`, Mũi 500 `798`, KEG-ZL `1083`, FHS-2129 `1078`, XTB-20H `1051`, Ống hút khói `1027`, Nhíp `926`, C20HH `1050`) + `15` URL danh mục/thiết bị về `301` chuẩn; chặn `410` link rác `l9a8n7n5u9`, `-0`, `mau-chon-loc--`; đặt `noindex` + redirect ở `/murrplastik/assets/3d/vec26-booth/` thay thế `403`.
   - **Phát hành `TC-03` & `TC-04` (nhắm vào 2 cụm GEO `0%`):** `/tai-lieu/huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt/` & `/tai-lieu/tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw/` kèm static `TechArticle` JSON-LD -> sitemap nâng lên **`154` URL (`200 OK`)** và ping `IndexNow` **`HTTP 200` (`154` URL)**.
   - **Nghiệm thu UI live (`ec93ffe9`):** `TASK-002` lọc hãng/từ khóa `phi` PASS; `TASK-003` mobile `390x844` ghim cột SKU + nút `48px` PASS; `TASK-004` tải thật CSV (`1.521`B) & XLSX (`7.556`B) PASS (`0` lỗi console).
6. **Dev Phase Tiếp Theo (`TASK-023` — Cứu Toàn Bộ Bing Site Explorer URLs, `TC-05` & `TC-06`, Sitemap `156` `07/12/2026 15:05`):**
   - **Quét toàn bộ `384` URL thực tế từ Bing (`protools.com.vn_SiteExplorerUrls_12_7_2026.csv`):** Bổ sung **`99` rule mới** vào [public/.htaccess](file:///d:/T&TVina/protools/public/.htaccess) & [REDIRECT_MAP.csv](file:///d:/T&TVina/protools/docs/seo-geo/audit/REDIRECT_MAP.csv) (`147` tổng rule; `131/131` đích `301` đối chiếu khớp 100% `sitemap.xml`), gồm **`53` URL `.htm` sản phẩm đang bán thật** (`1043`, `1048`, `1032`, `1030`, `996`, `1077`, `1079`, `1075`, `1074`, `1069`, `1040`, `1042`, `1033`, `1037`, `1035`, `1047`, `1046`, `1039`, `1064`, `1065`, `1055`, `1061`, `1062`, `1067`, `1060`, v.v.), các `.htm` quy về danh mục, gần `40` URL cũ không đuôi `.htm` đang rơi về SPA `200` gây trùng lặp (`/murrplastik-498`, `/may-han-quick-459`, `/san-pham-438,2`, `/contacts-343`, `/vn`, `/en`, ...), và chặn `410 Gone` cho rác `/-733.htm`, `/-.htm`, `/-480`, `/atoka-509`, `/quen-mat-khau`, `/tuyen-dung-384`; đồng thời vá 3 lỗi chính tả `dau`/`tu-dong` ở `1083`/`1063`/`1051` của `TASK-022`.
   - **Phát hành `TC-05` & `TC-06` (phủ nốt các cụm GEO `0%` còn lại):** [huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc](https://protools.com.vn/tai-lieu/huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc/) (`HIOS HP-10/CL-3000/4000`, `Zcut-9/RT-3700/M1000S`, `Hakko FG101`, `Quick 191AD`, `SM-3TPZ`, `PEAK Lupe`) và [giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur](https://protools.com.vn/tai-lieu/giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur/) (`ABB IRB 6700/7600`, `Fanuc R-2000iC`, `KUKA KR QUANTEC`, `UR3e..UR20`, `CNC`, `PA12`, `FHS-UHE`, `2D/3D CAD`, `CO/CQ & VAT`). Sửa tiêu đề sản phẩm liên quan trên [TechnicalGuide.tsx](file:///d:/T&TVina/protools/src/pages/TechnicalGuide.tsx) cho nhóm `SMT`/`QC` và cập nhật `6/6` Tech Guides trong [task019_taxonomy_links_guard.ts](file:///d:/T&TVina/protools/tests/task019_taxonomy_links_guard.ts).
   - **Triển khai & Kiểm chứng Live (`170` tệp FTPS + Backup `backups/task-023-20261207/`):** [verify_seo_geo_snapshots.py](file:///d:/T&TVina/protools/tests/verify_seo_geo_snapshots.py) & [verify_task021_live_security_and_seo.py](file:///d:/T&TVina/protools/tests/verify_task021_live_security_and_seo.py) PASS **`156/156` URL `200 OK`**, `18/18` mẫu `301 -> 200 OK`, `6/6` mẫu `410`, `TC-05` & `TC-06` có `TechArticle` & MST `1001183742`, IndexNow **`156` URL -> `HTTP 200`**.

---

## 9. Đợt Kiểm Toán Tuần 12/12/2026 & Nâng Cấp Chuyển Đổi Leads (`TASK-024` — Cả `protools.com.vn` & `cokhipro.com.vn`)

1. **Số liệu tổng hợp đa kênh trước tối ưu (`04/12 - 11/12/2026`, trích xuất trực tiếp từ GSC / Bing WMT / GA4):**
   - **`protools.com.vn`:**
     - **GSC:** 7d `14` clicks / `393` imp (`3.6%` CTR, vị trí `7.6`), 28d `40` clicks / `1,047` imp (`3.8%` CTR, vị trí `6.4`); GenAI Search 7d `1` click / `77` imp; Indexed tăng `143 -> 149`; Sitemap `156` URL `Thành công` (`11/12/2026`).
     - **GA4 (`566318252` / `G-8WD0RV4Y1S`):** Sau bản vá `arguments` `07/12`, hệ thống ghi nhận **`53` người dùng (`51` mới), `57` phiên (`66.67%` tương tác), `125` lượt xem, `335` sự kiện**; Organic Search `11` phiên (`100%` tương tác), AI Assistant `3` phiên (`100%` tương tác, `44s` trung bình); phễu **`view_item=10` -> `add_to_quote=2` -> `begin_rfq=3` -> `generate_lead=0`**.
     - **Bing WMT:** 7d `0` clicks / `33` imp (bắt đầu xếp hạng `murrplastik`, `murr vietnam`, `tto640d-02`); Site Explorer `389` Indexed; IndexNow `474` submitted / `63` indexed.
   - **`cokhipro.com.vn`:**
     - **GSC:** 7d **`75` clicks / `4,284` imp (`1.8%` CTR, vị trí `5.5`)**, 28d `166` clicks / `8,697` imp (`1.9%` CTR, vị trí `5.8`); GenAI 7d **`16` clicks / `1,230` imp (`1.3%`)**; tập trung mạnh vào `/cong-cu/bang-tra-mui-khoan-va-taro` (`29/2,364`), `/cong-cu/bang-tra-dao-phay-cnc` (`20/406`), `/cong-cu/bang-tra-dung-sai-lap-ghep-iso` (`14/1,065`). Lỗi `404` trên `/*` đã đặt `Validate Fix` (`Đang chờ: 1`, `Không thành công: 0`).
     - **Bing WMT:** 7d **`23` clicks / `208` imp (`11.06%` CTR)**; **AI Performance `80` trích dẫn** (`58` tại bảng tra dung sai ISO, `14` tại bảng tra mũi khoan taro); Site Explorer `118` Indexed (`0` lỗi), nhưng chưa bật **IndexNow** và `/tuyen-dung` trả `404`.
     - **GA4:** Trống hoàn toàn (`0` tracking tag & bị CSP `.htaccess` chặn).
2. **Các nâng cấp chuyển đổi & SEO/GEO đã triển khai live (`12/12/2026`):**
   - **`protools.com.vn` (`TASK-024`):** Mở rộng nhận SĐT B2B (`+84`, `84`, dấu `.`/`-` và máy bàn `02x` 11 số) ở cả [phoneValidation.ts](file:///d:/T&TVina/protools/src/utils/phoneValidation.ts), [CartQuote.tsx](file:///d:/T&TVina/protools/src/pages/CartQuote.tsx) & [submit_quote.php](file:///d:/T&TVina/protools/public/api/submit_quote.php); sửa 2 bộ SKU mẫu BOM hỏng (`HK-936`/`HIOS-1002`...) sang SKU thật (`TTPC-0320`, `PVN5224`, `TTPC-0299`, `PVN1561`, `TTPC-0314`, `PVN1956`); nâng cấp empty-cart với nút BOM & Zalo/Hotline; gắn `trackContactClick` cho `tel:`/`Zalo`/`Email`/`Copy` trên [ProductDetail.tsx](file:///d:/T&TVina/protools/src/pages/ProductDetail.tsx) & [Footer.tsx](file:///d:/T&TVina/protools/src/components/Footer.tsx); chuẩn hóa `page_view` trailing slash trong [App.tsx](file:///d:/T&TVina/protools/src/App.tsx) và tối ưu tiêu đề `/lien-he/` kèm MST `1001183742`.
   - **`cokhipro.com.vn`:** Khởi tạo GA4 Property `569386185` (`G-QT33Z5NTP8`, Data Retention `14 tháng`, liên kết Search Console), nới CSP `.htaccess` và gắn PII-free [analytics.ts](file:///d:/T&TVina/protools/cokhipro/src/utils/analytics.ts); kích hoạt IndexNow (`c14e0851db0772e9601cb9fd62fcec72.txt`, `HTTP 202` cho `33` URL), `301 /tuyen-dung -> /hoat-dong`, cập nhật `Claude-User`/`Perplexity-User`/`DuckAssistBot` trong `robots.txt`, gỡ triệt để `hreflang` đơn URL khỏi cả HTML, `sitemap.xml` lẫn `sitemap.php`; sửa `$g/cm^3$` -> `g/cm³` ở `MaterialWeightToolPage`, bổ sung `FAQPage` cho 3 trang công cụ còn lại và gắn thanh chuyển đổi CAD CNC `ToolQuoteCta` trên cả 4 trang công cụ kỹ thuật kèm validate SĐT máy bàn B2B tại `Contact.tsx`.
3. **Bằng chứng nghiệm thu:** `pnpm lint`, `pnpm build`, `analytics_pii_guard.ts`, `rfq_submission_response.ts`, `verify_seo_geo_snapshots.py`, `verify_task021_live_security_and_seo.py` (`protools` `156/156` `200 OK` + live `submit_quote.php` `422` JSON), và `verify_seo_cro_build.py` (`cokhipro` `33/33` URLs `200 OK`, `0` `hreflang`, CSP `googletagmanager.com`, `301 /tuyen-dung`, IndexNow `202`) đều PASS.
