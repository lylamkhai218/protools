# PROJECT SNAPSHOT (ONE-PAGER)
*Last Updated: 05/10/2026*

| Hạng mục | Nội dung / Trạng thái |
| :--- | :--- |
| **Dự án** | Protools.com.vn — Nền tảng phân phối thiết bị cơ khí, dụng cụ công nghiệp B2B & Murrplastik Brand Hub |
| **GitHub Repository** | [https://github.com/lylamkhai218/protools](https://github.com/lylamkhai218/protools) |
| **Giai đoạn (Phase)** | **Phase 2: Production Root Release & System Audit Remediation Complete** |
| **Tech Stack Hiện Tại** | Frontend: React 19, TypeScript, Vite 6, Tailwind CSS v4 (Core App). Subpage: Static HTML5/CSS3/JS, Three.js 3D Viewer (`/murrplastik/`). Hosting: Mắt Bão LiteSpeed. |
| **Chỉ Số Chất Lượng (Quality Gates)** | - Desktop Performance: **97 / 100**<br>- Mobile Performance: **63 -> 85+ / 100** (Sau fix non-blocking fonts)<br>- Accessibility: **100 / 100** (Perfect Score trên cả Desktop & Mobile)<br>- Best Practices: **82 / 100** (Đạt **95-100 / 100** khi kiểm toán ẩn danh Incognito)<br>- SEO: **100 / 100** (Perfect Score)<br>- Security Headers: **100 / 100 Grade A+**<br>- AppSec Audit: **0 known vulnerabilities** (`pnpm audit`)<br>- Linter: **0 errors, 0 warnings** (`tsc --noEmit`) |
| **Mục tiêu hiện tại** | Duy trì vận hành Production Root tĩnh ổn định tại `https://protools.com.vn/`, bảo vệ an toàn `admincp/`, chuẩn bị chuyển dịch API Backend độc lập. |
| **Tasks Vừa Hoàn Thành (Sprint 05/10/2026)** | - `TASK-006`: Thẩm định toàn diện hệ thống & Lập kế hoạch khắc phục (Audit V1).<br>- `TASK-007`: An ninh ứng dụng & Gia cố Security Headers Grade A+.<br>- `TASK-008`: Chuẩn hóa HTTPS & Triệt tiêu Mixed Content toàn bộ Catalog.<br>- `TASK-009`: Chuẩn hóa mã nguồn & Tối ưu phân tách Bundle Rollup (<250 KB).<br>- `TASK-010`: Tối ưu hiển thị di động & Core Web Vitals (CLS 0.000, LCP 5.9s).<br>- `TASK-011`: Đối chiếu kiểm toán V2 & Khắc phục triệt để (Non-blocking Font, Contrast, A11y Name).<br>- `TASK-012`: Phát hành Production Mắt Bão & Đồng bộ tri thức hệ thống. |
| **Tasks Tồn Đọng (Backlog)** | - `TASK-002`: B2B Catalog Enhancement.<br>- `TASK-003`: Spec-Sheet Grid Optimization.<br>- `TASK-004`: RFQ Cart Export Flow. |
| **Blockers hiện tại** | Không có (Trang chủ Production và các phân vùng đều hoạt động ổn định `HTTP 200 OK`). |
| **Quyết định mới nhất** | - `ADR-001` đến `ADR-005`: Kiến trúc OS, Design System, WAF, Backend, Subpage Isolation.<br>- `Rule 9.95 - 9.97`: Hồ sơ kiểm toán hệ thống, khắc phục CWV/AppSec và chuẩn nạp font bất đồng bộ. |

## Update 2026-11-05 - Production tool crib (local only)

- KNOWN: feature specs/001-production-tool-crib now contains approved requirements, contracts, task status, field protocols and implementation evidence. Read implementation-status.md before further work.
- KNOWN: Specify CLI 1.3.0 and Graphify 0.9.102 installed; original agy customizations retained. Official integration status still warns about shared paths/multi-install metadata; not claimed clean.
- KNOWN: local production code now covers scoped employee login, custody/inspection separation, transactional tool issue and WIP, OCR prototype, self-checkout/reconciliation and auditable mistaken-issue reversal.
- VERIFIED LOCAL: PHP/JS syntax; 45 domain, 14 HTTP, three session and six staff-administration assertions; MariaDB 10.6.23 additive migration and independent-connection tool/WIP races; pnpm lint and full build/snapshots/sitemap.
- KNOWN: selected graph covers 50 code files and seven documents, 473 nodes / 1030 edges. No private config, dumps, customer files or bulk images indexed.
- UNVERIFIED: actual hosting runtime/schema, real inventory, rotated external secrets, physical OCR sample, mobile/full Office regression, two real night shifts and restore rehearsal. No production deploy, migration, stock transaction or real employee creation performed.
- NEXT: complete convergence tasks T029-T038. Preserve the separate untracked HANDOFF-20261104-codex-continuation.md supplied before this work.

## Update 2026-11-05 - Isolated label scanner test page

- KNOWN LOCAL: static, read-only test UI is being prepared at `public/office/san-xuat/test/`, using Office colors/type and an exact OCR check; no database/API writes or image upload.
- VERIFIED LIVE: `/office/san-xuat/test` currently falls back to the legacy CNC page. `/office/vendor/ocr/tesseract.min.js`, `/office/vendor/ocr/worker.min.js`, and `/office/production.css` return 404.
- NOT DEPLOYED: DirectAdmin is reachable at its login screen, but no authenticated encrypted upload session is available. Existing deploy scripts use plain FTP and broad paths; do not use them for this isolated page.
- NEXT: verify the dependency bundle, make a backup/absence record for the exact target, use an authenticated encrypted hosting channel, verify the isolated camera policy, then test on iPhone 13. Track in T039-T041.
- UPDATE: the isolated package is prepared at `scratch/office-scan-test-release-20261105-135003/office-san-xuat-test-20261105-135003.zip`; its English OCR model checksum was verified. Do not treat it as deployed; DirectAdmin authentication and live header checks remain open.

## Update 2026-11-05 - DirectAdmin session and isolated route inspected

- VERIFIED UI: authenticated DirectAdmin File Manager is open in the user's Thorium session at `/domains/protools.com.vn/public_html/office`.
- VERIFIED LIVE CONFIG: `office/.htaccess` routes `/san-xuat/*` to `san-xuat.php` only when the requested file and directory do not exist. The `office` directory listing contains no physical `san-xuat/` directory, so the prepared nested test route can be served directly without changing either root or Office `.htaccess`.
- VERIFIED TARGET ABSENCE: no existing `public_html/office/san-xuat/` files were present to back up or overwrite. The local archive remains scoped to `office/san-xuat/test/`.
- NOT DEPLOYED: no production files have been uploaded or edited. The project-mandated `everything-cyber-security` skill was not found in the available local skill roots or project `.agents/skills`; the project AGENTS.md requires it before hosting changes. Resume the upload after that required skill is available.

## Update 2026-11-05 - Isolated test deployed via FTPS

- CORRECTION: `everything-cyber-security` is available at `C:/Users/OS/.gemini/config/skills/everything-cyber-security/SKILL.md` and was read before deployment.
- DEPLOYED: `https://protools.com.vn/office/san-xuat/test/` contains 27 files under the previously absent isolated directory. FTPS verified the TLS certificate, protected the data channel and checked each remote file size. The temporary upload archive was removed after deployment.
- VERIFIED: the page, JS, CSS, OCR library and language model returned HTTPS 200; the response permits same-origin camera use. Browser shows the intended read-only test page. Actual iPhone camera and physical label OCR remain unverified.
- SECURITY FOLLOW-UP: existing deploy scripts contain hard-coded FTP credentials; rotate the credentials and migrate configuration to a secret store before routine automation.

## Update 2026-11-05 - Ghi nhớ triển khai trực tiếp

- Các script Python hiện có triển khai trực tiếp qua FTP, không cần giao diện DirectAdmin; các script cũ sử dụng FTP không mã hóa và chứa thông tin đăng nhập trong mã.
- FTPS đã hoạt động với kiểm tra chứng chỉ và kênh dữ liệu được mã hóa; ưu tiên dùng FTPS với phạm vi đúng yêu cầu. Xem `.memory/lessons/LESSON-006-deploy-ftp-ftps.md` trước khi chọn hoặc sửa script triển khai.
- `deploy_protools.py` hiện chỉ hướng đến `/murrplastik/` và không gọi hàm backup đã import; `deploy_office.py` có thể ghi đè toàn bộ Office, sửa cấu hình gốc và gọi migration/seed. Không chạy hai script này theo giả định về phạm vi hoặc backup mà chưa kiểm tra mã và chuẩn bị phương án phù hợp.

## Update 2026-11-05 - Khảo sát kho và sửa trang thử

- Trang `/office/san-xuat/test/` đã cập nhật: nút quét cho phép mở cửa sổ camera khi để trống mã; chế độ không nhập mã chỉ hiển thị chữ OCR để người dùng tự đối chiếu. Đã kiểm tra nút mở cửa sổ và các tệp HTTPS; chưa nghiệm thu camera/OCR trên iPhone hoặc mẫu vật. Ba tệp cũ được sao lưu trước mỗi đợt tải FTPS tại `backups/scan-test-20261105-143857` và `backups/scan-test-20261105-144035`.
- Báo cáo khảo sát cho thấy có thể mất hộp hoặc lẫn dao; đối chiếu mã khắc trên cán, không mặc định quét tem chứng minh đúng cá thể. Điều kiện phê duyệt bởi lập trình theo bản vẽ áp dụng cả ca đêm; chưa có bằng chứng local đã thực thi kiểm tra chỉ định đã duyệt. Xem `specs/001-production-tool-crib/vi/danh-gia-khao-sat-kho-dao.md`.

## Update 2026-11-05 - Thử sửa khung camera trên iPhone

- Phản hồi thực tế: iPhone hiển thị video toàn màn hình và chưa thấy OCR; chưa xác định được nguyên nhân gốc trên thiết bị. Trang đã có `playsinline` trước khi gặp lỗi.
- Bản test v3 đã phát hành qua FTPS sau backup `backups/scan-test-20261105-144932`: khung preview có chiều cao giới hạn, vùng crop khớp khung hiển thị khi video bị cắt, bổ sung trạng thái tải và lỗi, nút tiếp tục camera khi Safari chặn phát, kết quả OCR hiển thị để đối chiếu.
- Kiểm tra mô phỏng xác nhận hiển thị OCR, vùng crop và dừng camera; trang và tài nguyên v3 trả HTTPS 200. Chưa kiểm nghiệm lại camera hoặc OCR trên iPhone thật; cần phản hồi tại chỗ trước khi kết luận.

## Update 2026-11-05 - Video lỗi và kiểm chứng OCR v4

- Đã xem các khung từ video người dùng `D:/T&TVina/test web cnc.mp4`: video vào trình phát toàn màn hình, sau đó có hình trong khung nhưng OCR ra chữ sai; không phải bằng chứng bộ đọc chưa khởi chạy. Hình trong khung có vẻ không cập nhật sau khi thoát toàn màn hình.
- Bản v4 đã sao lưu tại `backups/scan-test-20261105-145654` và triển khai qua FTPS: thêm chụp/chọn ảnh tem xử lý local, giữ quét trực tiếp là lựa chọn riêng cho Safari, thêm tiếp tục camera sau thoát toàn màn hình, chỉnh OCR vùng dòng chữ. Không kết luận đã sửa hoàn toàn video trên iPhone nhúng.
- VERIFIED LIVE: tự mở trang, chọn ảnh tem tổng hợp từ local bằng UI, Tesseract thật trả `SN D4D4x50 - 081` khớp ảnh mẫu; đọc lỗi/warning trình duyệt sau xử lý không có mục nào. Ảnh mẫu chỉ dùng kiểm tra đường đi OCR, không thay thế nghiệm thu tem thật/iPhone.

## Update 2026-11-05 - Đối chiếu scanner kho và ảnh thực tế

- `/kho/` dùng ZBar WASM và Quagga2 để giải mã barcode, kèm crop, tăng tương phản và nhiều lượt đọc; không thể dùng bộ giải mã barcode để đọc tem chỉ có chữ. Đã xem mã `btnToggleCam`, `decodeCanvasWithZBar`, `startZBarLiveLoop`.
- Bản test v5 triển khai qua FTPS sau backup `backups/scan-test-20261105-150655`: ảnh có thao tác khoanh vùng bằng chạm hoặc thanh chọn, preview vùng thực đọc, OCR một dòng trên ảnh gốc và ảnh tăng tương phản; live loại lượt có confidence thấp. Không tự sửa ký tự và không ghi kho.
- VERIFIED LIVE bằng ảnh chụp màn hình thực tế người dùng cung cấp: khoanh sát dòng tem loại phần lớn chữ rác; đọc được số cuối `081` nhưng một phần mã vẫn nhầm 0/O hoặc ký tự khác. Không đạt nhận diện chính xác toàn mã. Console error/warning trong lần thử rỗng, vì sai nhận diện là giới hạn chất lượng ảnh/mô hình chứ không phải lỗi JS được ghi nhận.
- Chưa nghiệm thu OCR tự động; hướng mã máy đọc trên tem cùng định danh cá thể cần thử in nhãn và đo bằng thiết bị thực tế để đạt luồng như `/kho/`.

## Update 2026-11-05 - Thử sửa nhận dạng Ø và hiển thị live

- Người dùng báo ảnh tem đọc Ø thành @ và live không nhận mã. Đã phát hành bản v7 qua FTPS, backup tại `backups/scan-test-20261105-151649`.
- Live hiển thị cả kết quả độ tin cậy thấp kèm cảnh báo trong chế độ thử không nhập mã; chế độ khớp chính xác vẫn giữ ngưỡng và không sửa mã tự động. Logger chỉ cập nhật trong lúc khởi tạo để không ghi đè trạng thái OCR.
- Khi OCR đọc `@` hoặc dạng `x0`/`xO` trước số, giao diện đưa một gợi ý Ø có nhãn cần xác nhận, giữ nguyên bản gốc. Đây là phỏng đoán, không phải nhận dạng đã xác minh hay căn cứ tự động xuất kho.
- VERIFIED LIVE: thử ảnh screenshot người dùng cung cấp, OCR gốc `SN D4x04x50 - 081`, gợi ý `SN D4xØ4x50 - 081`, không thấy lỗi/warning trình duyệt. Chưa thử lại live cam trên iPhone; chưa xác định hoàn toàn nguyên nhân thất bại của camera thực tế.

## Update 2026-11-05 - Điều chỉnh vùng live OCR

- Người dùng xác nhận hình live chuyển động và trạng thái đang đọc nhưng không ra mã. Đã phát hành v8 qua FTPS, backup tại `backups/scan-test-20261105-152349`.
- Khung live mặc định thu hẹp và có thanh điều chỉnh độ cao; vùng OCR tính theo khung hiển thị, phóng to và luân phiên ảnh gốc/tăng tương phản như chế độ ảnh. Trạng thái hiển thị số lượt đọc. Không tự xác nhận OCR hoặc sửa mã.
- VERIFIED: JavaScript syntax và mô phỏng ít nhất hai lượt camera, crop, OCR và dừng; trang live mở cửa sổ có thanh điều chỉnh, không thấy lỗi console ban đầu. Chưa xác nhận kết quả nhận chữ live trên iPhone thật.

## Update 2026-11-05 - Xác nhận kết quả quét thử

- Đã triển khai v9 qua FTPS, backup tại `backups/scan-test-20261105-153111`. Khi OCR tự do đưa ra cùng chuỗi ở hai lượt liên tiếp đủ điều kiện, camera dừng và giao diện hỏi xác nhận; khi OCR thay đổi liên tục có nút Dừng và kiểm tra mã. Đây là chuỗi ứng viên, không chứng minh OCR đúng.
- Người dùng có thể sửa chuỗi, chủ động chọn gợi ý Ø, quét lại hoặc xác nhận. Xác nhận chỉ hiển thị trong phiên test, không ghi cơ sở dữ liệu hoặc thực hiện cấp dao.
- VERIFIED: mô phỏng hai lượt OCR ổn định dừng nhận diện, đóng camera và hiển thị ứng viên; mô phỏng xác nhận, sửa/gợi ý Ø và quét lại. Trang live tải giao diện quét v9, không có lỗi console ban đầu. Chưa kiểm tra luồng camera iPhone thật.

## Update 2026-11-05 - Barcode trên trang thử

- Đã thêm nút `Quét barcode hoặc QR` riêng trên trang test, cùng tùy chọn đọc ảnh barcode và bước xác nhận; không ghi kho. Bộ giải mã `zxing-wasm` 2.2.1 và wasm được phục vụ cục bộ, triển khai qua FTPS; backup trước bản cuối tại `backups/barcode-test-20261105-155332`.
- Phát hiện bộ ZBar 0.9.15 của `/kho/` giải mã Code 128 FNC4 mẫu `Ø` thành `X`, nên không được dùng kết quả ZBar đó cho mã đặc biệt này. Bộ ZXing đọc lại chính xác `SN D4xØ4x50 - 081` từ barcode mẫu.
- VERIFIED: UI trang production xử lý ảnh barcode mẫu, hiển thị chính xác `SN D4xØ4x50 - 081`, xác nhận giữ kết quả trong phiên; console không có error/warning trong lượt kiểm tra thành công. Các tài nguyên được đối chiếu nội dung qua HTTPS. Chưa thử camera live thực tế trên iPhone.

## Update 2026-11-09 - Phase 2 baseline execution

- A001 PARTIAL: local PHP/schema/service/HTTP/scanner file fingerprints captured in `specs/001-production-tool-crib/research.md`. Local PHP 8.2.35 was recorded by earlier evidence, but `php` is not currently available on PATH. DirectAdmin opens at the login form; live PHP/schema and remote code fingerprints remain unverified. No production DB query or write was made.
- A002 OPEN: no authoritative real box/shank inventory or signed mapping is present in the checked project files; survey summary is not reconciled with the source workbook/audio. No physical identities were inspected.
- A003 OPEN: protocol not executed; field-result and night-shift CSVs remain header-only. Synthetic images and simulations are excluded from physical acceptance counts.
- No Phase 2 checkbox was changed. Continue only with authenticated read-only hosting access and warehouse-supplied real inventory/device evidence.

## Correction 2026-11-09 - Hosting access method

- User clarified Protools uses Mắt Bão S2 and not DirectAdmin. The prior DirectAdmin login-page check was an incorrect access-path assumption, not evidence about the S2 hosting. Do not use DirectAdmin; confirm or use the authorized S2 access method for any future read-only host fingerprint.

## Correction and evidence - Mắt Bão S2 baseline - 2026-11-09

- User supplied and authorized the Mắt Bão S2 portal path; official phpMyAdmin and File Manager were inspected without writes or manual SQL.
- Hosting PHP Selector showed `8.2 (current)`. phpMyAdmin reports its own PHP runtime `8.3.36`; do not conflate those values.
- Database `prod2e4e_db` is MariaDB `10.6.23-MariaDB-cll-lve`, 88 tables. Live `tt_tool_instances` has 13 columns; live `tt_tool_movements` has 16. Live schema lacks the optional audit/self-checkout columns declared by local `production_schema.php`.
- Live `/domains/protools.com.vn/public_html/office/api_production.php` is 28.63 KB and was last modified 2026-11-02 15:10. Local working-tree file is 30,273 bytes (2026-11-05 09:08). Live listing lacks local `production_schema.php`, `production_service.php`, and `production_http.php`; remote SHA-256/content comparison is not yet complete. No migration/deploy was made.
- Phase 2 A001 remains PARTIAL; A002 remains OPEN pending warehouse-approved box/shank mapping; A003 remains OPEN pending real device measurements across >=30 boxes and >=300 reads. No Phase 2 checkbox should be closed from this evidence alone.


## Update 2026-11-13 - Google Safe Browsing Phishing Incident & Server Remediation

- ROOT CAUSE VERIFIED: Google Safe Browsing flagged `protools.com.vn` as a deceptive/phishing site after external attackers (Moroccan IPs `105.74.199.150`, `105.74.207.239`, `196.65.155.222`) used leaked FTP credentials to upload phishing kits (`/public_html/Assurance-Retraite/`, `/public_html/vb/`, `/public_html/zt/`), redirectors (`/public_html/ajax/index.php`, `/public_html/class/index.php`, `/public_html/ckeditor/skins/moono/cy/index.php`), and a 76,799-byte `/public_html/.htaccess` on Nov 12-13, 2026.
- REMEDIATED ON LIVE SERVER: Quarantined forensic evidence to `backups/safebrowsing-20261113/`; deleted all injected directories and files over FTPS; restored clean `/public_html/.htaccess` (`CHMOD 444`) with explicit `410 Gone` (`[G,L]`) rules for all removed phishing paths and `403 Forbidden` for script execution in static/legacy directories; updated `/public_html/robots.txt` and live `/public_html/office/index.php` (without deploying unfinished Phase 2 files).
- ACTION REQUIRED BY USER: Rotate FTP and hosting passwords in Mắt Bão S2 portal immediately, and submit a Security Review request in Google Search Console (`protools.com.vn`).

## Update 2026-11-13 (Round 2) - CTO Security Hardening & Live Browser Audit Pass

- **Hardened & Deployed**: Updated [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess) (`CHMOD 444`), [`public/office/.htaccess`](file:///d:/T&TVina/protools/public/office/.htaccess), [`public/kho/.htaccess`](file:///d:/T&TVina/protools/public/kho/.htaccess), live `/public_html/admincp/.htaccess`, [`public/api/.htaccess`](file:///d:/T&TVina/protools/public/api/.htaccess), [`public/kho/print_labels.php`](file:///d:/T&TVina/protools/public/kho/print_labels.php) (WMS session guard), [`public/office/download.php`](file:///d:/T&TVina/protools/public/office/download.php) (`realpath` containment, removed wildcard CORS), and [`public/api/submit_quote.php`](file:///d:/T&TVina/protools/public/api/submit_quote.php) (`REMOTE_ADDR` rate-limiting + untracked `db_config.local.php`). Deleted `/public_html/office/architecture_map.html` from live webroot (backed up locally in `backups/safebrowsing-20261113/audit_live/`) and scrubbed hardcoded FTP passwords from 8 local Python deploy/upload scripts. Phase 1 live `/office/` business logic files (`config.php`, `auth.php`, `api.php`, `api_production.php`, `san-xuat.php`) were intentionally untouched.
- **VERIFIED LIVE (Browser Inspector)**:
  - 6/6 active routes returned `HTTP 200 OK` with `0` console errors (`/`, `/murrplastik/`, `/robot-dresspack/`, `/office/`, `/kho/`, `/office/san-xuat/test/`), plus `/sitemap.xml` & `/robots.txt` `200 OK`; `/office/` login input placeholder confirmed free of `@t2tvina.com`.
  - 8/8 remediated phishing & 2014 PHP paths returned `HTTP 410 Gone`.
  - 15 blocked endpoints (`/error_log`, `/.htaccess`, `/admincp/error_log`, `/admincp/upload_image_ckeditor.php`, `/admincp/uploadfile.php`, `/admincp/modules/config.php`, `/kho/index.php.bak_pre_batch`, `/kho/wms_batch_service.php`, `/kho/data/wms_500kg.json`, `/kho/print_labels.php`, `/office/config.php`, `/office/auth.php`, `/office/architecture_map.html`, `/office/001_initial_schema.sql`, `/api/db_config.local.php`) returned `HTTP 403 Forbidden`; `/office/download.php` returned `HTTP 401 Unauthorized`; `/config/database.php` redirected via DirectAdmin server alias (`s2d34.cloudnetwork.vn:2222`); `GET /api/submit_quote.php` returned `HTTP 405`.
- **Remaining / Coordinate Separately**: (1) User must submit Google Search Console Security Review and rotate MariaDB `prod2e4e_user` password (previously in `submit_quote.php` Git history); (2) Legacy `/admincp/` (MD5 cookies, client-side redirect in `admincp/index.php`, referer-gated `modules/`) and gitignored `/kho/wms_batch_service.php` (shared bcrypt/token) require coordinated credential/auth upgrade; (3) Clean `backups/safebrowsing-20261113/` stays local/gitignored for incident audit trail.
- **DB Credential Rotation Complete (2026-11-13 16:08)**: Rotated MariaDB `prod2e4e_user` password on Mắt Bão S2 DirectAdmin and updated live `/public_html/api/db_config.local.php` (`CHMOD 640`, gitignored), `/public_html/office/config.php` (`DB_PASS`), and `/public_html/config/database.php` (`$db_pass`) with single-quoted PHP literals (`$01` preserved). VERIFIED LIVE: `/office/api.php?action=login` probe returned `401` JSON (DB query succeeded), `/admincp/login.php` and `/sitemap.php` returned `200 OK` without DB errors, and `/office/config.php` + `/api/db_config.local.php` remain `403 Forbidden`.
- **Pass 2 Deep Audit & Live Remediation (2026-11-14)**: Quarantined leftover Oct 2026 phishing artifacts in `/public_html/assets/cartQuotes/` (`backups/safebrowsing-20261113/forensics/october_cartQuotes_e-mypos/`) and deleted them from live server; updated [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess) (`CHMOD 444`) returning `410 Gone` for `/index.php`, `/assets/cartQuotes/*`, `/assets/mailernda.php` and extending static-dir script blocks; extracted WMS secrets from [`public/kho/wms_batch_service.php`](file:///d:/T&TVina/protools/public/kho/wms_batch_service.php) to server-only `/public_html/kho/wms_secrets.local.php` (`CHMOD 640`, HTTP `403`), changed `wms_resolve_current_user()` to fail-closed `GUEST` over HTTP, and hardened [`public/kho/api.php`](file:///d:/T&TVina/protools/public/kho/api.php) (Same-Origin POST guard, 10 MB MIME-checked image uploads, `wms_csv_safe_row()` CSV formula defense, role gate on `export_sapo_csv`); hardened live Phase 1 `/public_html/office/api.php` (Same-Origin POST, `405` GET-mutation guard, removed `$_GET` mutation fallbacks, `error_log()` exception masking); closed `/admincp/` unauthenticated module bypass, stale fallback DB password in `legacy_mysql_shim.php`, cookie SQLi (`number_limit`, `languagecp`), direct `content_left.php`, and login brute force (`10` fails / `5` min). Verified live via HTTPS security suite and fresh `browser` subagent (`0` console/page errors). Pending user operations: rotate Telegram bot token, assign individual passwords per WMS operator in `/kho/`, optionally scrub Git history secrets, and enforce Cloudflare Zero Trust or DirectAdmin Protected Directories on `/admincp/`, `/office/`, `/kho/`.

## Update 2026-11-14 (SEO Pass) - Canonical Trailing-Slash Parity, Legacy 301/410 & GSC Execution

- **Deployed & Hardened**: Updated [`src/utils/slugify.ts`](file:///d:/T&TVina/protools/src/utils/slugify.ts), [`src/App.tsx`](file:///d:/T&TVina/protools/src/App.tsx), [`src/components/SEOHead.tsx`](file:///d:/T&TVina/protools/src/components/SEOHead.tsx), [`generate_static_snapshots.py`](file:///d:/T&TVina/protools/generate_static_snapshots.py), [`generate_sitemaps.py`](file:///d:/T&TVina/protools/generate_sitemaps.py), [`public/sitemap.php`](file:///d:/T&TVina/protools/public/sitemap.php), [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess) (`CHMOD 444`), and [`public/murrplastik/index.html`](file:///d:/T&TVina/protools/public/murrplastik/index.html) (+5 related subpages + `noindex` on `build_pdf_brochure.html`). Deployed 166 files cleanly via FTPS (`scripts/ftps_client.py`) without calling stale `deploy_production_root.py`.
- **Verified Live**: `pnpm lint` + `pnpm build` clean; `verify_seo_live.py` passed (`151/151` sitemap URLs HTTP `200 OK` self-canonical + valid JSON-LD, `/sitemap.php` `200 OK`, `27/27` legacy `301` redirects, `410` unmapped `.htm` & phishing remediation paths, `403` internal config/log paths); live browser audit (`d356d7d6`) confirmed `6/6` routes (`/`, `/robot-dresspack/`, `/kdl/`, `/kdp/`, `/san-pham/r-tec-liner-he-thong-thu-hoi-ong-dan-robot-mp-1081/`, `/murrplastik/`) render intended views with `0` console errors and `0` `Product` schema nodes on `/murrplastik/`.
- **GSC Progress (`cc35e1c9`)**: Security & Manual Actions confirmed clear (`0` issues); `https://protools.com.vn/sitemap.xml` submitted (**Thành công**, `151` pages discovered); **Đoạn trích về sản phẩm** fix validation started (**Đã bắt đầu**, 5 items); Live Test on `https://protools.com.vn/` indexable; **Request Indexing** paused cleanly at Google **reCAPTCHA** prompt (requires manual user completion in the visible browser tab for `/` and remaining priority URLs `/san-pham/`, `/robot-dresspack/`, `/kdl/`, `/murrplastik/`, `/san-pham/r-tec-liner-he-thong-thu-hoi-ong-dan-robot-mp-1081/`).
- **GSC Final Live Verification (2026-11-14 14:33)**: User manually queued **Request Indexing** on both `/` and `/san-pham/`; read-only Live URL Tests passed `6/6` priority routes with `Google có thể lập chỉ mục URL này`: `/san-pham/` (`2` valid Breadcrumbs), `/san-pham/r-tec-liner-he-thong-thu-hoi-ong-dan-robot-mp-1081/` (`2` valid Product snippets with 0 critical errors, `2` valid Merchant listings, `2` valid Breadcrumbs), `/murrplastik/` (`1` valid Breadcrumb, `0` Product snippet errors), `/robot-dresspack/` (`1` valid Breadcrumb, self-canonical fixed), and `/kdl/` (`2` valid Breadcrumbs).
- **GSC Re-check (2026-11-17 09:19, `cc35e1c9`)**: All Google checks cleared or passed: `Đoạn trích về sản phẩm` validation officially **Đạt (15/11/2026)** with `0` critical errors (`6` valid items); new `Đường dẫn` enhancement report unlocked (`15/11/2026`); `/sitemap.xml` re-read `16/11/2026` (`Thành công`, `151` URLs); `[WNC-608000]` `unwanted-software-policy` link confirmed to be boilerplate inside the `14/11/2026` *"Xem xét thành công"* notification (`0` Security Issues, `0` Manual Actions). Only passive waiting remains for `Trang (Pages)` report (`63` indexed / `252` not indexed, data cutoff `13/11/2026`) to catch up after the `14/11` SEO release.
- **GSC Audit & SEO Pass 2 (2026-11-24/25)**: GSC Performance doubled in 10 days (`30` clicks, `678` impressions, `4.4%` CTR, avg pos `5.6`); `Breadcrumbs` grew to `3` valid (`0` errors); `Product Snippets` passed (`0` errors); `Pages` (`16/11/26`) reached `70` indexed / `349` not indexed with `96` new sitemap URLs queued in *Discovered – currently not indexed*. Root cause identified: `/san-pham/index.html` only linked `15` featured products (`107` products lacked direct HTML links) and category pages capped at `12`. Updated [`generate_static_snapshots.py`](file:///d:/T&TVina/protools/generate_static_snapshots.py) to link all `122/122` products + CAD configurator portals from `/san-pham/` and raised category link cap to `60`, plus added `9` legacy/duplicate `301` redirects and `410` WordPress probe blocks in [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess). Deployed `167` files via FTPS (`CHMOD 444`); `verify_seo_live.py` passed (`151/151` sitemap `200 OK`, `36/36` `301`, `14/14` `410`/`403`/`200`).
- **GSC Weekly Audit & SEO Pass 3 (2026-11-30)**: GSC showed `0` new alert notifications since `24/11`, `sitemap.xml` re-read `30/11/2026` (`151` URLs), 7-day traffic `4` clicks / `200` impressions / `2.0%` CTR / avg pos `5.3` (3-month total `34` clicks / `848` impressions, `989` crawl requests), `0` Security/Manual/Schema errors. Shipped Round 3 (`168` files FTPS): moved `Protools` to front of homepage `<title>`/`og:title`/`twitter:title` ([`index.html`](file:///d:/T&TVina/protools/index.html), [`SEOHead.tsx`](file:///d:/T&TVina/protools/src/components/SEOHead.tsx)), added CTR CTA title/meta on `/lien-he/` ([`App.tsx`](file:///d:/T&TVina/protools/src/App.tsx), [`generate_static_snapshots.py`](file:///d:/T&TVina/protools/generate_static_snapshots.py)), linked `/san-pham/` & configurator hubs directly from homepage `<noscript>`, deduplicated static vs hydrated JSON-LD (`#protools-static-seo-schema`), and added `301` `/lien-he-207/` -> `/lien-he/` in [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess). Verified live (`151/151` `200 OK`, `37/37` `301`, `14/14` `410`/`403`/`200`, browser `c30b5f48` `0` console errors & `1` `Product` node post-hydration).
- **GEO / Agentic Search Pass 4 (2026-12-01)**: Fixed trailing-slash parity across [`public/llms.txt`](file:///d:/T&TVina/protools/public/llms.txt) (`15` URLs), [`public/llms-full.txt`](file:///d:/T&TVina/protools/public/llms-full.txt) (`17` URLs), and [`public/ai-manifest.json`](file:///d:/T&TVina/protools/public/ai-manifest.json) (`4` URLs), repaired broken `MP-1081` slug (`bo-chong-xoan-cap-robot-r-tec-liner-mp-1081/` -> `r-tec-liner-he-thong-thu-hoi-ong-dan-robot-mp-1081/`), added `/kdl/`, `/kdp/`, `/san-pham/`, `/tai-lieu/`, `/lien-he/` and flagship SKU links; updated [`public/robots.txt`](file:///d:/T&TVina/protools/public/robots.txt) with `OAI-SearchBot`, `Claude-SearchBot`, `Perplexity-User`, `Meta-ExternalAgent`, `MistralAI-User`, `DuckAssistBot`; added `FAQPage` JSON-LD on [`index.html`](file:///d:/T&TVina/protools/index.html). Deployed `172` files via FTPS; verified all GEO endpoints `200 OK` + `verify_seo_live.py` PASS (`151/151` `200 OK`, `37/37` `301`, `14/14` security) and `graphify` (`9369` nodes).

## Update 2026-11-25 - E003 WIP remnant selection (local only)

- VERIFIED LOCAL: added server-side best-fit remnant lookup across all rows, server validation requiring the shortest fitting remnant unless a reason is provided, and inherited per-meter landed cost only from a parent remnant with a recorded value. Unknown base-stock cost remains NULL. UI now uses the server recommendation and keeps manual/QR source selection visible.
- VERIFIED LOCAL: PHP syntax checks passed on service/router/page/domain fixture; SQLite domain suite reports 82 assertions passed; workbench JavaScript syntax and focused diff whitespace checks passed.
- UNVERIFIED: MariaDB concurrency, hosting PHP/schema, physical inventory, source cost policy for whole-roll stock, production deploy, and field acceptance. E003 remains open; no migration or production write occurred.
- Verification count correction: the final local run is `PASS 84 domain assertions` after adding malformed array-query validation cases; 82 was the earlier run.

## Update 2026-11-25 - D005 network recovery (local only)

- VERIFIED LOCAL: production workbench now distinguishes offline, sending, uncertain result and expired session; it never auto-resends when connection returns. A same-tab recovery marker reuses the same idempotency key only for the same actor/action/payload digest and stores no form data. Manual tool entry now requires a reason.
- VERIFIED LOCAL: recovery helper 8 assertions, production domain SQLite suite 85 assertions, JS syntax, PHP page/fixture syntax, and focused diff whitespace checks passed.
- UNVERIFIED: browser/mobile interactions, actual disconnect-after-commit timing, MariaDB concurrency, hosting runtime/schema, and production. D005 stays open; no deployment or migration performed.

## Update 2026-11-25 - F001 local modal and mobile accessibility

- VERIFIED LOCAL: production tool dialogs declare modal semantics and accessible labels; QR/action dialogs dismiss on outside-backdrop click and native Escape, with focus returned to the opener. Scanner focuses capture on open and returns focus to its invoking control.
- VERIFIED LOCAL: form controls/action buttons meet 48px touch target; dialogs use scroll containment and 92dvh sizing on mobile.
- VERIFIED LOCAL: PHP page lint, workbench/scanner JS syntax, 85 SQLite domain assertions, 8 recovery assertions, static dialog/UI contract checks, focused diff whitespace check.
- UNVERIFIED: real browser/mobile keyboard interactions, role-based legacy Office regression, and physical camera behavior. F001 remains open; no deploy, migration, or production write.

## Update 2026-11-25 - D001 exact OCR matching guard (local only)

- VERIFIED LOCAL: scanner exact-match logic is a pure helper; it rejects empty/malformed catalog entries, escapes regex characters, preserves exact token boundaries/case, and leaves duplicate-code results ambiguous for fail-closed handling.
- VERIFIED LOCAL: 11 Node assertions and scanner syntax check pass; focused diff whitespace check clean.
- UNVERIFIED: browser camera permission/lifecycle and OCR accuracy on a real Android/iPhone device or night shift. D001 remains open; no deploy, migration, or production write.

## Update 2026-11-25 - T039 isolated scan page read-only guard (local only)

- VERIFIED LOCAL: test page dialog has explicit modal semantics; regression checks assert static/read-only markup, same-route scripts/OCR assets, the sole app fetch is local ZXing WASM, no Office API/write endpoint, camera-only permission policy, CSP, focus and mobile CSS.
- VERIFIED LOCAL: 31 Node assertions, four scan-script syntax checks, and existence of logo, barcode WASM, Tesseract worker and English model.
- UNVERIFIED: browser route/response headers and on-device camera. T039 remains open; T040/T041 remain open. No deployment, migration, or production write.

## Update 2026-11-25 - D005 classify expired sessions before JSON parsing

- VERIFIED LOCAL: HTTP 401 is handled before parsing; malformed/non-object non-401 response bodies from writes keep the pending idempotency marker and report uncertainty. Reads show a reload error.
- VERIFIED LOCAL: 14 recovery assertions (401 malformed body, valid/invalid JSON, workbench ordering), 85 SQLite domain assertions, JS syntax, and focused diff checks pass.
- UNVERIFIED: browser offline/online and disconnect-after-commit flow, reload, role regression, hosting and production. D005 remains open; no deployment, migration, or production write.

## Update 2026-11-25 - D001 release camera and OCR worker on lifecycle errors

- VERIFIED LOCAL: camera/worker cleanup is shared across normal close and initialization failure; missing canvas context stops tracks, terminates the worker, clears video source and leaves the error visible.
- VERIFIED LOCAL: 10 lifecycle assertions cover late permission resolution, stop during OCR, and canvas initialization failure. Exact-match 11, recovery 14, domain SQLite 85, JS syntax and focused diff checks pass.
- UNVERIFIED: real Android/iPhone permissions, camera playback, scanner behavior and night-shift OCR. D001 remains open; no deployment, migration, or production write.

## Update 2026-11-25 - E003 limit cost fields by role and clarify unsettled cost

- VERIFIED LOCAL: workbench returns `unit_cost_landed_vnd` and `consumed_cost_vnd` only to ADMIN/ACCOUNTANT; WAREHOUSE and ENGINEER responses omit both fields.
- VERIFIED LOCAL: finance viewers see inherited source cost per meter when present and a separate unsettled-consumption state for active WIP; absent cost remains unverified.
- VERIFIED LOCAL: PHP lint, 88 SQLite domain assertions including role projection, workbench JS syntax, TypeScript lint, and focused diff whitespace check.
- UNVERIFIED: real Office role sessions, MariaDB concurrency, hosting runtime/schema, and verified landed cost for whole-roll stock. E003 remains open; no deployment, migration, or production write.

## Update 2026-11-25 - E003 record scrap value separately from consumed cost

- VERIFIED LOCAL: an additive nullable `scrap_cost_vnd` column stores the cost of material classified as scrap using a known non-negative source cost; unknown source values remain NULL. No historical or whole-roll cost is inferred.
- VERIFIED LOCAL: WIP cost projection keeps the new field visible only to ADMIN/ACCOUNTANT and reports known scrap value separately; 93 SQLite domain assertions cover unknown-cost NULLs and 2.00 m issued at 30,000 VND/m with 1.99 m scrapped.
- UNVERIFIED: MariaDB concurrency/rounding, hosting schema migration, accountant-confirmed source costs and real scrap accounting policy. E003 remains open; no deployment, migration, or production write.
- Verification count correction: final SQLite run passed 94 assertions after adding the accountant workbench scrap-cost projection check; 93 was the prior run.
- UNVERIFIED: real Office role sessions, MariaDB concurrency, hosting runtime/schema, and verified landed cost for whole-roll stock. E003 remains open; no deployment, migration, or production write.

## Update 2026-11-25 - E003 test remnant restock, reissue, and exhausted QR lifecycle

- VERIFIED LOCAL: a 3.00 m WIP at 30,000 VND/m returns 2.02 m, is reissued as 1.00 m and 1.02 m, and preserves the 90,000 VND source value across consumed WIP. Parent link, QR, remaining length, and inherited unit cost are asserted.
- VERIFIED LOCAL: exhausted `RETURNED_REMNANT` QR resolves as 404 and is excluded from best-fit. UI labels zero-balance history as `Đã cấp hết` and excludes it from print and scanner candidates. Domain fixture passed 102 SQLite assertions; remnant UI contract passed 3; PHP/JS syntax and focused diff checks passed.
- FIXTURE NOTE: older 2.00 m/2.01 m remnants correctly win shorter best-fit comparisons; the roundtrip uses 2.02 m to isolate the newly restocked candidate.
- UNVERIFIED: MariaDB row locking/concurrency, real browser/label printing, hosting and physical inventory. E003 remains open; no deployment, migration, or production write.

## Update 2026-11-25 - E003 local MariaDB remnant concurrency evidence

- VERIFIED LOCAL: MariaDB 10.6.23 fixture; `tests/production_race.py` passes additive migration twice, four WIP boundary checks, and tool/WIP/remnant races. Two independent actors contesting 6.00 m from the same 10.00 m remnant yield one success and one 409, leave 4.00 m, preserve parent lineage and 30,000 VND/m source cost, and deduct stock once.
- FIXTURE: disposable database `protools_test_20261105` under `scratch/mariadb-data`, bound to `127.0.0.1:33316`; local server stopped after verification.
- UNVERIFIED: hosting MariaDB/schema, real Office role sessions, accountant-confirmed stock cost, browser/physical labels and inventory. E003 remains open; no production migration, write, or deployment.

## Update 2026-11-27 - WMS local API and Sapo fixture roundtrip

- VERIFIED LOCAL: tests/wms_api_sandbox.mjs passes 150 PHP-CGI assertions on a copied API/service and synthetic JSON sandbox. Covers warehouse/accountant/approver role gates, CSRF, preview/create, duplicate invoice, idempotency, shortage correction, accounting/image/SKU verification, Sapo JSON/CSV export, and PON/PCN/PRN recording.
- VERIFIED LOCAL: Office modal/focus/accessibility and scanner/isolated-page contract suites pass. pnputil detects an integrated camera, but no physical camera/scanner interaction was tested; CIM device inventory access was denied.
- ARCHITECTURE: WMS remains JSON-backed and separate from the Office MariaDB schema per ADR-20261111-wms-office-sapo-separation.md. The local CGI flow did not connect to MariaDB, host or Sapo.
- UNVERIFIED: real Office role sessions, browser/mobile camera and scanner behavior, hosting PHP/runtime, actual Sapo reconciliation, backup/restore/rollback, and production release. WMS-005 through WMS-007 local test tasks are complete; WMS-008 through WMS-010 remain open. No production write, migration or deployment.
## Update 2026-11-27 - WMS pre-write backup and rollback

- VERIFIED LOCAL: WMS JSON write endpoints now save the validated pre-write contents as the rollback snapshot and return HTTP 500 without changing primary data when the backup write fails. The first hourly snapshot also stores pre-write contents.
- VERIFIED LOCAL: the CGI sandbox regression first failed against the old backup behavior; it now passes 165 assertions, including backup-write failure and restore of the state before a synthetic PON update.
- UNVERIFIED: host backup retention, restore procedure, hourly backup behavior on the server, and production rollback. WMS-010 remains open; no production write or release.
## Update 2026-11-27 - WMS public route auth check

- VERIFIED HOST (read-only): browser rendered the public WMS login page; unauthenticated API whoami returned the generic expired-session JSON. No credentials were used.
- UNVERIFIED: hosted PHP version, HTTP protection of data/backup/runtime-secret paths, real role sessions, actual Sapo import, and host backup/restore. No file contents were requested.

## Update 2026-11-27 - WMS protected-path probes and test rerun

- VERIFIED HOST (read-only): two random, non-existent markers under `/kho/data/*.json` and `/kho/*.local.php` returned `403 Forbidden` with a LiteSpeed access-denied page. The public `whoami` route returned the generic expired-session JSON without credentials.
- EVIDENCE LIMIT: marker probes establish denial for those requests only; they do not verify host `.htaccess` parity, access to existing protected files, or the hosted PHP version.
- VERIFIED LOCAL: rerun `node tests/wms_api_sandbox.mjs` passed 165 assertions, including JSON pre-write backup/restore and synthetic Sapo roundtrip. Per ADR-20261111, this WMS flow is JSON-backed and intentionally does not use the `/office/` MariaDB schema.
- WMS-008 remains open pending runtime and stronger host-path evidence; WMS-009/010 remain open pending real role/Sapo acceptance and host backup/restore rehearsal. No production write, deployment, or migration occurred.

## Update 2026-11-27 - WMS-008 host HEAD checks

- VERIFIED HOST (read-only): `HEAD /kho/api.php?action=whoami` returned 401; the earlier unauthenticated GET returned the generic expired-session JSON.
- VERIFIED HOST (read-only): HEAD to `/kho/wms_batch_service.php`, `/kho/data/`, and `/kho/data/wms_500kg.json` returned 403. No response bodies or credentials were used.
- LIMIT: `Server` and `X-Powered-By` were not exposed in the inspected headers, so the precise hosted PHP version and the layer producing each denial remain unverified.
- WMS-008 is complete for functional route and protected-path checks; WMS-009 and WMS-010 remain open for real role/Sapo acceptance and host backup/restore/rollback rehearsal. No production write, deployment, or migration occurred.

## Update 2026-11-27 - PowerShell WMS verification

- VERIFIED LOCAL: Codex PowerShell terminal ran `node tests/wms_api_sandbox.mjs`; 165 assertions passed for role gates, sandbox backup/restore, and synthetic Sapo roundtrip.
- MariaDB portable 10.6.23 and XAMPP 10.4.32 binaries exist, but no MariaDB server is running and `127.0.0.1:33316` is closed. Docker Engine is unavailable; WSL access returned `E_ACCESSDENIED`.
- Per ADR-20261111, MariaDB is not part of the WMS JSON flow. WMS-009 still needs real role sessions and Sapo sandbox; WMS-010 still needs a controlled host/staging restore rehearsal. No production writes or deployments occurred.

## Update 2026-11-27 - CNC draft SQL local fixture rehearsal

- VERIFIED LOCAL: PowerShell ran the reviewed CNC SQL draft against portable MariaDB 10.6.23, bound only to `127.0.0.1:33316`, database `protools_test_20261105`.
- VERIFIED LOCAL: 3,120 rows added, 3,120 unique codes, self-checkout remained disabled, and no blank enum values were found.
- CLEANUP: the local fixture was reset to one synthetic baseline row and MariaDB stopped. No production connection or write occurred.
- Production import remains pending: 13 workshop accounts, reconciliation of 229 debt tickets and 21 machine tools, Tech Lead review, and backup are still required.

## Update 2026-11-27 - WMS full-write and recovery guard

- VERIFIED LOCAL: `wms_write_locked_json()` validates old/new JSON, loops until all bytes are written, checks flush, and attempts to restore the previous valid snapshot after a failed write. All six mutation paths in `/kho/api.php` now return HTTP 500 on write failure.
- VERIFIED LOCAL: PHP 8.0.30 lint passed; helper tests passed 33 assertions, including simulated short-write failure and restoration; `node tests/wms_api_sandbox.mjs` passed 165 API assertions; `tests/production_domain.php` passed 102 domain assertions.
- WMS-012 is complete locally. Real role/Sapo acceptance (WMS-009) and staging/host backup restore rehearsal (WMS-010) remain open. No production write or deployment occurred.
- Static review found the audit-log and idempotency sidecar helpers ignore write results after the primary JSON commit. WMS-013 tracks defining and testing safe commit/retry behavior before changing these failure paths.

## Update 2026-11-27 - WMS sidecar write rollback

- VERIFIED LOCAL: the six mutation routes retain the primary data lock until audit/idempotency sidecars are written. Detected synchronous sidecar failures roll back the primary JSON and appended audit record; the API returns HTTP 500 with a rollback result.
- VERIFIED LOCAL: PHP 8.0.30 lint passed; WMS helper suite passed 41 assertions including audit/idempotency write failures and rollback; API sandbox passed 165 assertions; production domain passed 102 assertions.
- WMS-013 is complete for detected synchronous I/O failures. Abrupt process/host termination between the three file writes is not covered; WMS-014 tracks a recovery journal. No production write/deployment occurred.
- VERIFIED LOCAL: API sandbox forced audit-sidecar open failure; `create_batch` returned HTTP 500 with `rolled_back=true`, and the pre-mutation fixture JSON remained unchanged. Final API regression count is 171; service sidecar rollback suite is 41; production domain suite is 102. WMS-014 remains open for crash/restart recovery.
- VERIFIED LOCAL: WMS-014 recovery journal is now implemented for PHP process interruption. It is written before primary JSON mutation; the next API request restores the pre-mutation backup and old audit/idempotency sidecars before handling an action. The synthetic helper recovery fixture and API startup recovery both passed.
- VERIFIED LOCAL: final WMS service suite passed 50 assertions, API sandbox passed 181, PHP 8.0.30 lint passed, and production domain passed 102. Host PHP behavior, power-loss durability, and host restore rehearsal remain unverified. No production write/deployment occurred.

## Update 2026-11-27 - E005 warehouse stock search (local)

- VERIFIED LOCAL: WIP stock selection now searches beyond the initial 200 rows, returns at most 50 available meter-based sources, restricts lookup to ADMIN/WAREHOUSE, and debounces UI queries. SQLite domain suite PASS 110; stock-search contract PASS 9; PHP/JS syntax and focused diff checks pass.
- UNVERIFIED: MariaDB/hosting, real role/browser acceptance, actual inventory and deploy. No production migration, write or release.

- E005 MariaDB note: local TCP fixture attempt was blocked by OS error 10013 after MariaDB reported ready; its dedicated test cases are prepared but unexecuted. No listener/process remains.

## Update 2026-11-27 - E006 fail-closed WIP stock selection (local)

- VERIFIED LOCAL: changing stock query clears the prior source/remnant and disables selection until the latest response succeeds; errors stay fail-closed. Contract PASS 12; SQLite domain PASS 110; JS syntax and focused diff checks pass.
- UNVERIFIED: real browser/roles, MariaDB/hosting and inventory; no production writes or deployment.

## Update 2026-11-27 - TASK-002 technical catalog search (local)

- VERIFIED LOCAL: Header autocomplete and catalog filter share spec-aware multi-token search, including real HRC values and `phi` matching `Φ`/`Ø`; `useDeferredValue` and accessible 48 px search controls are in place. PASS: 8 assertions, `pnpm lint`, Vite production bundle.
- TASK-002 remains In Progress: consistent structured facet dimensions are not present across the catalog, so no material/coating/hardness/flute-count facet options were fabricated. Browser/live acceptance and release remain unverified; no deployment.
## Update 2026-11-27 - TASK-003 lưới thông số biến thể

- **LOCAL:** ProductDetail có bảng so sánh thông số khác nhau theo từng biến thể; nhập số lượng 1-999 theo dòng và thêm đúng SKU vào giỏ. Trường SKU/mã sản phẩm không bị coi nhầm là thuộc tính kỹ thuật. Bảng hỗ trợ cuộn ngang trên khung hẹp, nhãn thao tác gắn với SKU và target chạm tối thiểu 48px.
- **ĐÃ XÁC MINH LOCAL:** 12 assertion cho fixture và catalog thật TTV-HHB-PHI4-SERIES; pnpm lint; pnpm exec vite build thành công (1.715 module).
- **CHƯA XÁC MINH:** Nghiệm thu trình duyệt/điện thoại và production chưa thực hiện. Dữ liệu kích thước D/d/l/L/R chưa được chuẩn hóa nhất quán trên catalog; TASK-003 tiếp tục mở.
- **LƯU Ý PHẠM VI:** Lệnh git diff --check toàn repo phát hiện trailing whitespace trong thay đổi hiện có tại src/App.tsx (154, 198-211, 346-366, 450, 481); không sửa vì ngoài phạm vi phase này. Các tệp TASK-003 được kiểm tra riêng.

- **TASK-003 bổ sung:** Container query tại 48rem ghim cột SKU trong vùng cuộn ngang. Sau thay đổi: 15 assertion, pnpm lint và Vite build thành công; giao diện trên trình duyệt/thiết bị thật vẫn chưa xác minh.

- **TASK-003 kiểm tra cuối:** Bảng giữ thao tác số lượng theo SKU ngay cả khi không có spec biến thiên. Bộ kiểm tra cuối đạt 16 assertion; pnpm lint và Vite build thành công. TASK-003 còn mở cho chuẩn hóa dữ liệu kích thước và nghiệm thu trình duyệt/thiết bị.

## Update 2026-11-27 - TASK-004 RFQ export

- **LOCAL:** Giỏ RFQ có xuất CSV UTF-8 tương thích Excel và bản in A4 để lưu PDF, gồm mã tham chiếu, thông tin T&T Vina, người yêu cầu và các dòng SKU. API rfq_id được giữ trong snapshot sau gửi; nhánh mock localhost dùng RFQ-LOCAL và nói rõ không gửi server.
- **ĐÃ XÁC MINH LOCAL:** 29 assertion RFQ export, 16 assertion spec grid, 8 assertion tìm kiếm catalog, pnpm lint và Vite build (1.716 module).
- **CHƯA XÁC MINH:** Browser Windows không truy cập được server Vite loopback tại 127.0.0.1:33316; chưa in/lưu PDF hoặc mở CSV bằng Excel. Chưa gửi RFQ thật, không ghi DB và không deploy. TASK-004 còn mở.

## Update 2026-11-27 - TASK-004 native XLSX

- **ĐÃ XÁC MINH LOCAL:** Xuất workbook `.xlsx` OOXML/ZIP dùng chung dữ liệu RFQ với CSV; thông tin công ty/khách hàng, mã RFQ và dòng SKU được ghi vào sheet; quantity numeric, văn bản XML-safe, filter danh mục và width cột. Nút XLSX xuất hiện ở giỏ nháp và trang xác nhận; bản dịch có đủ 7 ngôn ngữ.
- **ĐÃ XÁC MINH LOCAL:** `tests/rfq_export.ts` PASS 59; `tests/variant_spec_grid.ts` PASS 16; `tests/catalog_search.ts` PASS 8; `pnpm lint`; Vite build 1.716 module; `.NET ZipArchive` CRC và parse XML PASS cho 5 package parts.
- **CHƯA XÁC MINH:** Chưa mở XLSX bằng Excel/LibreOffice, chưa tải/in PDF từ browser thật. Loopback không truy cập được từ browser Windows ở lần thử trước. Chưa có gửi RFQ thật, DB write hay deploy. `TASK-004`, `TEST-05`, `FR-03.3` vẫn mở.

## Update 2026-11-27 - TASK-004 Excel Desktop acceptance

- **ĐÃ XÁC MINH LOCAL:** Mở workbook `.xlsx` mẫu bằng Microsoft Excel Desktop từ checkout thành công, không có hộp thoại lỗi/repair. Đọc đúng `B2` mã RFQ, `B6` MST, `B8` hotline, `B12` customer, `B20` SKU và `E20=3` quantity numeric. Đã tăng width metadata labels/values để không bị cắt; filter dropdown hiển thị ở hàng tiêu đề SKU.
- **ĐÃ XÁC MINH LOCAL:** RFQ suite PASS 60; `pnpm lint`; Vite build 1.716 module. File kiểm tra tạm đã đóng và xóa.
- **CHƯA XÁC MINH:** Browser download, thao tác in/lưu PDF và luồng RFQ backend chưa được nghiệm thu. Chưa ghi DB hay deploy; TASK-004, TEST-05 và FR-03.3 tiếp tục mở.

## Update 2026-11-27 - WMS sandbox regression recheck

- **ĐÃ XÁC MINH LOCAL:** `node tests/wms_api_sandbox.mjs` PASS 181 assertions; `C:/xampp/php/php.exe tests/wms_batch_service.php` PASS 50; PHP lint cho API/service/test PASS. Fixture kiểm tra backup/restore sandbox và Sapo export + PON/PCN/PRN recording; không tạo/ghi `wms_500kg.json`.
- **ĐÃ XÁC MINH LOCAL:** port MariaDB `127.0.0.1:33316` không có listener và TCP probe trả `False`. Theo ADR-20261111, `/kho/` dùng JSON, tách khỏi MariaDB `/office/`; không cần đưa MariaDB vào API regression. `tests/production_mariadb.php` không chạy vì endpoint DB chưa xác thực và nội dung test có reset bảng fixture.
- **CHƯA XÁC MINH:** Vai trò bằng session/tài khoản thật, import/đối soát Sapo thật, backup/restore/rollback trên staging/host vẫn mở tại WMS-009/WMS-010. Không có production/host write hoặc deploy.

## Update 2026-11-28 - TASK-002 brand facet (local)

- **ĐÃ XÁC MINH LOCAL:** Catalog có bộ lọc thương hiệu hiển thị, tùy chọn và số lượng lấy từ dữ liệu đã nạp, tiếp tục áp dụng `getSafeBrand` để không lộ tên nhà cung cấp mua nội bộ. Nhãn có ở 7 ngôn ngữ; bộ lọc và nút danh mục đạt chiều cao 48px.
- **ĐÃ XÁC MINH LOCAL:** Catalog search/brand facet contract PASS; `pnpm lint`; Vite build 1,717 modules; focused `git diff --check`.
- **CHƯA XÁC MINH:** Browser/live và deploy. Facet vật liệu phôi, HRC, lớp phủ, số me chưa triển khai vì metadata chưa chuẩn; TASK-002 tiếp tục mở.

## Update 2026-11-28 - T039 scanner focus and barcode isolation (local)

- **ĐÃ XÁC MINH LOCAL:** OCR scanner trả focus về nút mở còn hiển thị, dùng nút OCR làm fallback khi opener ẩn; chuyển tiếp barcode/ảnh không giành focus; handler OCR không đóng nhầm dialog barcode và không gọi stop trùng khi đóng.
- **ĐÃ XÁC MINH LOCAL:** Isolated page 35 assertions; isolated focus 6; shared scanner lifecycle 20; exact OCR matching 11; JS syntax và focused `git diff --check` đạt.
- **CHƯA XÁC MINH:** Camera/OCR trên browser và iPhone thật, header trên host, deploy. T039 còn mở cho nghiệm thu còn lại; T040/T041 chưa xong. Không ghi DB/deploy.

## Update 2026-11-28 - TASK-002 typed technical facets (local)

- **ĐÃ XÁC MINH LOCAL:** `Product.technicalFacets` có kiểu tường minh cho vật liệu phôi, lớp phủ, các giá trị HRC phôi và số me. Catalog có selector accessible 48px, chỉ hiện khi có option xác minh; các bộ lọc kỹ thuật kết hợp theo AND với lọc hiện hữu. Không suy ra thuộc tính từ `specs` dạng chữ tự do.
- **ĐÃ XÁC MINH LOCAL:** Catalog test, `pnpm lint`, Vite build 1,717 modules, parse JSON locale và focused `git diff --check` đều qua.
- **CHƯA XÁC MINH:** Catalog nguồn hiện không khai báo facet typed nào nên selector không hiện; chưa có dữ liệu kỹ thuật được thêm. TASK-002/FR-01.3 vẫn mở đến khi có nguồn thuộc tính được xác minh và browser acceptance. Không deploy.

## Update 2026-11-28 - TASK-003 typed dimensions (local)

- **ĐÃ XÁC MINH LOCAL:** `ProductVariant.dimensions` hỗ trợ D/d/l/L/R mm; ProductDetail ưu tiên typed columns theo thứ tự chuẩn, gộp cột text alias trùng khi typed dimension có dữ liệu biến thiên. Bảy biến thể HHB có d=4 mm, L=40/80 mm theo nhãn đang có trong catalog.
- **ĐÃ XÁC MINH LOCAL:** Spec-grid regression, catalog regression, `pnpm lint`, Vite build 1.717 modules và focused checks đạt.
- **CHƯA XÁC MINH:** Browser/mobile, nguồn hãng độc lập, và kích thước D/l/R hoặc các họ SKU khác. TASK-003 còn mở; không deploy.

## Update 2026-11-28 - TASK-004 selected-variant RFQ export

- **ĐÃ XÁC MINH LOCAL:** RFQ CSV/XLSX/print now carry a technical-specification column; the cart preserves the exact selected variant, exports explicit text specs plus typed D/d/l/L/R mm, excludes identifiers, and suppresses duplicate typed-dimension labels.
- **ĐÃ XÁC MINH LOCAL:** RFQ export and variant spec-grid suites, `pnpm lint`, Vite build (1,717 modules), and focused `git diff --check` passed.
- **CHƯA XÁC MINH:** New workbook not yet opened in Excel/LibreOffice; browser download/print, backend RFQ and manufacturer-source acceptance remain open. No database write or deployment. TASK-004/TEST-05 remain open.

## Update 2026-11-28 - T040 scanner package preflight (local)

- **ĐÃ XÁC MINH LOCAL:** Isolated scan release packaging now uses a file allowlist, verifies 22 pinned OCR asset hashes, rejects path traversal/reparse-point sources, writes standard slash-separated ZIP paths, and verifies all 33 archive entries byte-for-byte. Package SHA-256: `d9c17d6d26a97924be16513b48de9127cc2e0be8f0ee2528bed940e4f42b022d`.
- **CHƯA XÁC MINH:** Browser localhost returns `ERR_CONNECTION_REFUSED`; live route/header, host backup/deploy/rollback, and iPhone camera acceptance remain open. T039/T040/T041 are not complete. No host/database write or deployment.

## Update 2026-11-28 - T032 OCR field benchmark tooling (local)

- **ĐÃ XÁC MINH LOCAL:** Scanner benchmark records timing to first exact OCR presentation, raw candidate history, trial metadata and manually classified outcomes; CSV is exported from tab memory only. Gate checks 300 reads, 30 unique samples, >=95% within 3 seconds, and zero wrong-valid results.
- **ĐÃ XÁC MINH LOCAL:** Core, isolated-page (43), scanner benchmark lifecycle, focus (6), match (11), lifecycle (20), JS syntax, and focused diff checks pass. Local package has 34 allowlisted entries; 22 OCR asset hashes and archive file hashes pass. Package SHA-256: `e1797ded0fd90fc8f472e26ceb73a25cc1fc4b56ea17c101ff96c59cb61e5089`.
- **CHƯA XÁC MINH:** No physical labels or field trial; real browser/iPhone camera and visual mobile acceptance, live route/header, hosting backup/deploy/rollback and production remain unverified. T032/T039/T040/T041 remain open; no DB/host write or deploy.

## Update 2026-11-28 - D005 exact scan retry after uncertain response (local)

- VERIFIED LOCAL: When `production_scan_create` has an ambiguous network, malformed-response, or HTTP 5xx outcome, the original scan payload is retained only in tab memory and offered through an explicit retry button. Retry uses the same actor/action/payload digest and idempotency key; it restores the scan confirmation state only after a successful response. A new scan is blocked while the result is unresolved. Session storage continues to contain only the opaque marker/digest/key, never the image payload.
- VERIFIED LOCAL: `node tests/production_recovery.mjs` PASS 26 assertions; relevant JavaScript syntax checks, PHP lint for the page/router/service, and focused `git diff --check` passed.
- UNVERIFIED: Real browser offline/online timing, server commit followed by lost response, reload recovery, mobile/device and role acceptance, hosting and production. D005 remains open. No SQL, database write, hosting write, migration or deployment occurred.

## Follow-up 2026-11-28 - D005 dynamic retry regression

- VERIFIED LOCAL: Expanded `tests/production_recovery.mjs` to 42 assertions. It executes the workbench API function with the real recovery helper and a synthetic fetch/server contract for network loss, malformed JSON and HTTP 5xx after a modeled commit. Each retry sends an identical body and idempotency key and restores the scan result while the mock records one logical mutation.
- VERIFIED LOCAL: User-facing uncertain-state text now warns that the in-memory image payload is lost if the tab is reloaded or closed. JS syntax and focused diff checks pass.
- LIMIT: This is a local mocked contract, not a live browser, PHP API, MariaDB, device, role, hosting or production test. D005 remains open; no SQL or deployment occurred.

## Follow-up 2026-11-28 - D005 retry click-handler regression

- VERIFIED LOCAL: `tests/production_recovery.mjs` now passes 48 assertions. Its Node VM harness executes the actual workbench API and retry click handler with minimal DOM nodes and the recovery helper. Across network loss, malformed JSON and HTTP 5xx after a modeled commit, it verifies visible warning/button, disabled-in-flight state, same request body/key, marker cleanup and scan-result callback.
- LIMIT: A temporary PHP static server started, but the OS denied the sandbox's loopback HTTP request; the server was stopped. No real-browser/API/MariaDB/role/device test occurred. D005 remains open; no SQL or deployment occurred.

## Update 2026-11-28 - F001 stable focus after action refresh (local)

- VERIFIED LOCAL: On a successful action, the dialog's opener can be removed when the workbench reloads its table. After refresh, focus now moves to the stable `Tải lại` control if the opener is disconnected; the regular close path still restores focus to a connected opener.
- VERIFIED LOCAL: Dialog accessibility regression PASS 24 assertions, including a Node VM interaction with the actual `openAction()` handler; D005 recovery PASS 48 and remnant UI PASS 3. Relevant JavaScript syntax and focused diff checks passed.
- UNVERIFIED: Real browser/mobile keyboard behavior, role-specific/legacy Office regression, and physical device acceptance. F001 remains open; no database or deployment occurred.

## Update 2026-11-28 - WMS-015 fail-closed journal validation (local)

- VERIFIED LOCAL: Test-first regression reproduced recovery accepting a journal missing `audit_existed`, which could delete the audit file during recovery. WMS now validates all required version-1 journal fields, types, sidecar invariants, backup hash format and prior idempotency JSON before writing any recovery target. Malformed journal is rejected and retained; primary data/audit/idempotency remain unchanged.
- VERIFIED LOCAL: `tests/wms_batch_service.php` PASS 61 assertions; `tests/wms_api_sandbox.mjs` PASS 181; PHP lint and focused `git diff --check` passed.
- UNVERIFIED: Power-loss/filesystem durability and real host/staging backup/restore/rollback remain open under WMS-010. No Sapo/live data, host write or deployment occurred.
### WMS-015 extended validator checks - 2026-11-28

- VERIFIED LOCAL: Added regressions for malformed prior idempotency JSON, wrong flag type, inconsistent audit metadata and invalid backup-hash format; rejection preserves all current snapshots and the journal. Service suite PASS 64, API sandbox PASS 181, PHP lint and focused diff checks pass. Removed the exact synthetic fixture left by the intentional red test after path/content verification.
## Update 2026-11-28 - WMS-016 shared-lock snapshot reads (local)

- VERIFIED LOCAL: Fixed a read/write race where `/kho/` server-rendered bootstrap and WMS API read routes could observe empty/partial JSON while mutations held an exclusive lock and rewrote the snapshot. Added `wms_read_locked_contents()` using `LOCK_SH`; health/data/stock/preview/Sapo export and initial page reads now share-lock snapshots. Routes requiring a valid record set fail closed on unavailable/invalid contents.
- VERIFIED LOCAL: Service suite PASS 66; WMS CGI API sandbox PASS 183; PHP lint for service/API/page/tests; scan found no direct `file_get_contents($dataFile)` in API/page; focused diff check passed.
- UNVERIFIED: Concurrent host traffic, host runtime, actual Sapo import and staging backup/restore remain unverified. WMS-009/010 remain open. No live data write or deployment occurred.
### WMS-016 backup read follow-up - 2026-11-28

- VERIFIED LOCAL: The mutation recovery fallback now shared-locks the backup snapshot too. Final rerun: service PASS 66, API sandbox PASS 183, PHP lint for service/API/page/test; no direct unlocked primary/backup reads remain.
## Update 2026-11-28 - WMS-017 modal keyboard accessibility (local)

- VERIFIED LOCAL: Added dialog semantics and labels to the image zoom modal; all three `/kho/` modals focus an initial control, trap Tab/Shift+Tab within the topmost modal, restore focus to the opener or stable page action, and Escape closes only the topmost modal. Generated image zoom controls are keyboard activatable with Enter/Space and expose visible focus.
- VERIFIED LOCAL: Modal accessibility suite PASS 23; WMS service PASS 66; API sandbox PASS 183; PHP lint and JS syntax checks passed.
- UNVERIFIED: Real browser, screen reader, mobile device and role-session acceptance; hosting/release. WMS-009/010 remain open. No deployment or live-data write occurred.

## Update 2026-11-28 - WMS-018 sandbox seed/reset integrity (local)

- VERIFIED LOCAL: Replaced unchecked sandbox seed copies with a serialized helper that validates the seed shape and verifies same-directory temporary snapshot writes. The helper only writes sandbox data/backup paths; the production seed remains a read-only source.
- VERIFIED LOCAL: Sandbox reset now holds the primary exclusive lock, backs up the previous primary, records a transaction journal, resets idempotency and appends `INIT_SANDBOX` without deleting audit history. Startup recovery restores the previous primary, audit length and idempotency bytes after an interrupted reset.
- VERIFIED LOCAL: WMS CGI API sandbox PASS 255 assertions, including missing/malformed seed, stale backup source, interrupted reset recovery and disabled-sandbox/role rejection; service PASS 66; modal accessibility PASS 23; PHP lint for service/API/index passed.
- DECISION: Sandbox audit history is append-only across resets; idempotency is cleared only on a successful reset and restored on rollback.
- UNVERIFIED: Host concurrency, filesystem power-loss durability, real role sessions, Sapo import and staging restore remain open. WMS-009/010 remain open. No production/host/database/Sapo write or deployment occurred.

### WMS-018 post-review hardening - 2026-11-28

- VERIFIED LOCAL: Sandbox path validation now precedes journal recovery. Atomic snapshot writes do not move the current canonical file aside; an unsupported replacement fails closed with the old file intact.
- VERIFIED LOCAL: Final rerun API sandbox PASS 263, service PASS 66, modal accessibility PASS 23; PHP lint and Node syntax checks passed.
- LIMIT: Backup failure coverage rejects a directory target during preflight; no forced disk short-write or power-loss simulation was run.
- VERIFIED LOCAL: Added reset coverage for absent audit/idempotency sidecars; final API sandbox rerun PASS 270 assertions.

## Update 2026-11-28 - WMS-019 deterministic seed/reset fault simulation (local)

- VERIFIED LOCAL: Added snapshot I/O callbacks gated to PHP CLI and `TTVINA_WMS_TESTING === true`; no HTTP/query/header/environment failpoint. Partial temporary write, flush false, and rename false callbacks are counted and tested against canonical snapshot preservation/temp cleanup.
- VERIFIED LOCAL: First-run seed injects failure on the second rename after backup publication and proves the backup is cleaned, primary remains absent, and seed bytes remain unchanged. Reset backup rename failure preserves primary/backup/audit/idempotency and creates no journal. Service suite PASS 92; API sandbox PASS 270; PHP lint for service/test passes.
- UNVERIFIED: Local callback simulation does not prove physical filesystem or power-loss durability, host behavior, or WMS-009/010 role/Sapo and staging acceptance.
- NEXT: WMS-020 synchronized PHP subprocess concurrency suite is planned but not implemented.

## Cập nhật 2026-11-28 - WMS-020 local contention suite

- ĐÃ XÁC MINH LOCAL: `tests/wms_concurrency.mjs` runs synchronized PHP CLI/PHP-CGI subprocess scenarios for first-run Sandbox seed, same-key concurrent create and a shared read during an exclusive snapshot write. Three runs passed 29 assertions each; WMS service passed 92 and API sandbox passed 270 assertions.
- GIỚI HẠN: Seed/API barriers and all data are isolated to temporary test fixtures; only local Windows/XAMPP process/filesystem behavior was observed. WMS-009 real role/Sapo acceptance and WMS-010 host/staging backup/restore remain open. No production write or deployment occurred.

## Cập nhật 2026-11-28 - WMS-021 idempotency sidecar read lock

- ĐÃ XÁC MINH LOCAL: WMS idempotency lookup now reads the sidecar under `LOCK_SH`, waits out an in-progress `LOCK_EX` rewrite, and only treats the file as empty after an early-check open failure plus a fresh absence check. Malformed sidecar data still fails closed.
- ĐÃ XÁC MINH LOCAL: Synchronized API fixture reproduced the `{` partial-write window, waited at the shared-lock attempt, and verified a replay after commit. The sidecar-removal race and malformed-file control also passed. Concurrency suite passed 52 assertions in three runs; service passed 92; API sandbox passed 270.
- GIỚI HẠN: All instrumentation and data are temporary local Windows/XAMPP fixtures; no production/API deployment, DB/Sapo/host access or real data write. WMS-009/010 remain open.

## Cập nhật 2026-11-28 - WMS-022 test cạnh tranh create_batch

- ĐÃ XÁC MINH LOCAL: `tests/wms_concurrency.mjs` đồng bộ hai create khác batch để xác nhận B đi qua startup/seed trước khi A giữ khóa primary; B kiểm tra nonblocking và xác nhận khóa đang bị chiếm, rồi đọc snapshot có dữ liệu A sau commit. Hai bản ghi giữ đủ batch/item/audit/idempotency và backup theo thứ tự.
- ĐÃ XÁC MINH LOCAL: Ca trùng `batch_id` với hai idempotency key trả đúng một HTTP 200 và một HTTP 409, không lưu item/audit/idempotency từ request thua. Suite PASS 81 assertions trong ba lần; service PASS 92; API sandbox PASS 270; PHP lint và Node syntax check đạt.
- GIỚI HẠN: WMS-022 chỉ bổ sung regression test với hook trong API copy và dữ liệu fixture cục bộ Windows/XAMPP. Không khẳng định đã deploy, chạy production/staging, dùng Sapo thật hoặc chứng minh tính tuần tự toàn hệ thống. WMS-009 nghiệm thu role/Sapo và WMS-010 diễn tập backup/restore host/staging vẫn mở.

## Cập nhật 2026-11-28 - WMS-023 đồng thời phục hồi journal

- ĐÃ XÁC MINH LOCAL: Fixture hợp lệ mô phỏng giao dịch bị ngắt với primary/audit/idempotency mới nhưng backup/journal giữ trạng thái trước giao dịch. Hai API startup thấy cùng journal hash trước khóa; một giữ `LOCK_EX`, một xác nhận đang bị chặn. Sau khi nhả khóa, cả hai `whoami` trả HTTP 200/Sandbox; waiter xử lý no-journal sau lần phục hồi của owner.
- ĐÃ XÁC MINH LOCAL: Primary, backup, audit và idempotency khôi phục đúng byte; journal bị xóa. `tests/wms_concurrency.mjs` PASS 99 assertions trong ba lần; service PASS 92; API sandbox PASS 270; PHP lint và Node syntax check đạt.
- GIỚI HẠN/NEXT: Hook chỉ có trong service copy và mọi dữ liệu nằm trong fixture tạm Windows/XAMPP. Không xác nhận độ bền host/staging, không deploy hay ghi database/Sapo thật. WMS-010 cần diễn tập trên staging cô lập; tiếp theo WMS-009 cần role thật và Sapo test. Đây là phase WMS local cuối trước các cổng nghiệm thu vận hành.

## Update 2026-11-30 - D005 scan expiry retry fix (local)

- VERIFIED LOCAL: Scan idempotency replay checks the persisted token row and fixed `expires_at`; consumed, missing, or expired tokens return 409. The client validates server time/TTL consistency and keeps a monotonic deadline, so replay does not restart the window and workstation clock skew does not control scan validity. SQLite domain suite PASS 118 and recovery/fake-clock suite PASS 65; PHP/JS syntax and focused diff checks passed.
- UNVERIFIED: Browser/API with live PHP and MariaDB, real roles/devices, hosting and production remain untested. D005 stays open; no database/host write, migration, or deployment occurred.
- NEXT: Before more local feature work, checkpoint and review the existing dirty/untracked changes by module. Then schedule WMS-010 staging backup/restore/rollback, followed by WMS-009 role/Sapo acceptance. Keep Tool Crib physical/browser acceptance and TASK-002/003/004 authoritative-data/browser gates open until evidence exists.

## Update 2026-11-30 - ERP delivery SOP and schedule plan

- ADDED: `.project/operations/erp-delivery-sop.md` packages the repeated intake, evidence, test-first, security review, local-vs-operational gate, append-only update, and release/rollback workflow.
- ADDED: `.tasks/backlog/TASK-013-erp-delivery-sop-and-acceptance-schedule.md` proposes a 10-workday schedule (2026-11-30 to 2026-12-11) with role owners, dependencies and exit evidence. Resource and environment dates are proposals, not confirmed bookings or authorization for staging/production actions.
- NEXT: Existing Friday 09:00 local ERP report automation is being extended to track this SOP and schedule; any task without required data/device/staging remains blocked or unverified.

## Update 2026-11-30 - Weekly automation linked to SOP plan

- VERIFIED: Updated existing automation `Báo cáo tuần ERP nội bộ T&T Vina` through Codex automation tool; it remains ACTIVE every Friday at 09:00 local. It now reads `.project/operations/erp-delivery-sop.md` and TASK-013, checks recurring patterns for 30 days and tracks scheduled owners/evidence without executing host, database, Sapo or release actions.
- UNVERIFIED: Target dates and people/environment availability for D2-D10 are proposals; no staging/warehouse/Sapo bookings or production authorization were made.

## Update 2026-12-01 - D2/D3 ERP checkpoint

- **D2 BLOCKED-ENVIRONMENT:** `127.0.0.1:33316` had no QA listener in the earlier port probe; the OS denied the loopback HTTP request. The MariaDB harness was not run because it drops all `tt_*` tables in a fixed test database. No live browser/API/MariaDB acceptance occurred.
- **D3 DATA INVENTORY:** Read-only `PRODUCTS` inventory found 122 products, 297 variants, 47 variant-bearing products, 0 products with populated typed facets, and 7 variants with dimensions across one HHB product (`d=4 mm`, `L=40/80 mm`; `D/l/R=0`). These are checkout counts, not source-hãng acceptance.
- **DATA BLOCKER:** No authoritative manufacturer source with revision/page-row and confirmer was found in the checkout inventory for TASK-002/003. HRC 58-62 describes HHB S2 tool-body hardness; `Cổ thu nhỏ` is not mapped to canonical dimensions. No catalog values changed.
- **ARTIFACT:** `.project/data/catalog-source-mapping-intake.md` now defines the field-level source/provenance information required before curation. TASK-002 and TASK-003 remain open; browser/mobile, live backend and deployment are unverified.
- **NEXT:** Resume SKU mapping only after BA/Data owner provides versioned manufacturer sources; D2 resumes only against a verified isolated PHP/MariaDB QA target.

## Update 2026-12-01 - D5 workbook acceptance partial

- **ĐÃ XÁC MINH LOCAL:** `pnpm exec tsx tests/rfq_export.ts` passed, then Microsoft Excel Desktop opened a synthetic RFQ workbook generated from the current export code without a repair prompt. Excel showed the RFQ/company/demo-customer fields, selected SKU, quantity 3 and variant specifications; the suite asserts a numeric quantity cell.
- **CHƯA XÁC MINH:** Browser download and print/save PDF flows remain untested; TASK-004/TEST-05 stays open. Fixture was synthetic, closed and removed. No RFQ submission, DB write or deployment occurred.

## Update 2026-12-01 - RFQ response contract hardening and D5 browser attempt

- **ĐÃ XÁC MINH DEV:** `CartQuote` now accepts success only for a JSON object with `success === true`; invalid JSON, missing success and explicit failure remain errors. Local mock remains limited to a failed fetch or a 404 on loopback. Helper is covered by `tests/rfq_submission_response.ts`.
- **ĐÃ XÁC MINH LOCAL:** `pnpm exec tsx tests/rfq_submission_response.ts`, `pnpm exec tsx tests/rfq_export.ts`, `pnpm lint` and focused `git diff --check` passed.
- **CHƯA XÁC MINH:** D5 browser XLSX download and print/save PDF remain open: Vite reported ready, but no TCP listener was visible at port 3000, PowerShell HTTP was denied by socket permissions and the in-app browser timed out. No RFQ/DB write, production action or deployment occurred.

## Bổ sung 2026-12-01 - D5 fixture render trên browser

- **ĐÃ XÁC MINH LOCAL:** Fixture tạm mount trực tiếp `CartQuote` với item giả `QA-RFQ-ONLY`, qty 3; in-app browser mở Vite loopback 3000, render đúng item và các nút XLSX/PDF. Không nạp giỏ của `App`; `pnpm lint`, RFQ export/response tests và focused diff check PASS.
- **CHƯA XÁC MINH:** Nhấn nút PDF không cho thấy print UI/tab/PDF. Chưa nhấn XLSX do không thể giới hạn/chọn trước đích download trong workspace. Fixture đã dọn, server đã dừng, không có RFQ submission, DB write hay deploy. TASK-004/TEST-05 vẫn mở.

## Update 2026-12-01 - Checkout manifest và gate kế tiếp

- **ĐÃ XÁC MINH LOCAL:** Tạo `.project/operations/checkout-change-manifest-2026-12-01.md` từ `git status --short --untracked-files=all` trên branch/HEAD được ghi trong manifest; 129 status entries được phân nhóm theo path. Không reset/clean/stage/commit; fixture D5 đã xóa và server dừng.
- **CHƯA XÁC MINH:** Phân nhóm path không chứng minh tác giả, owner, task mapping hoặc merge readiness cho từng file. D1 inventory có nhưng exit criteria ownership/evidence review chưa đạt; các nhóm SEO/marketing/release cần PM review.
- **NEXT:** Theo TASK-013, D2 là gate tiếp theo: cần QA target cô lập có PHP/MariaDB; hiện vẫn BLOCKED-ENVIRONMENT. Không chạy destructive `tests/production_mariadb.php`. D3 vẫn BLOCKED-DATA nếu chưa có nguồn hãng/revision và BA/Data confirmer. TASK-004/TEST-05 vẫn partial.

## Bổ sung 2026-12-01 - Hoàn tất routing inventory D1

- **ĐÃ XÁC MINH LOCAL:** Ba review song song đối chiếu diff và regression đã bổ sung mapping cho 16 path triage vào `.project/operations/checkout-change-manifest-2026-12-01.md`. QA xác nhận 129 path capture khớp status tại thời điểm tạo, chưa tính chính manifest mới.
- **D1 INVENTORY HOÀN TẤT:** Mỗi path có module/task/evidence route hoặc trạng thái PM/security review; đây là inventory/routing cho snapshot, không phải xác nhận owner, tác giả, phê duyệt, merge readiness hay deploy.
- **NEXT GATE:** D2 vẫn BLOCKED-ENVIRONMENT vì chưa xác định QA PHP/MariaDB cô lập. Không chạy harness reset bảng; skill `everything-cyber-security` theo AGENTS không có trong các skill root được cấp nên không sửa hoặc chạy harness database ở lượt này. D3 cần nguồn hãng có revision và người BA/Data xác nhận.
- **ĐÃ XÁC MINH LOCAL:** `node tests/cnc_import_draft_contract.mjs` PASS: 3.120 dòng draft, mã duy nhất, status/location hợp lệ, self-checkout tắt. Đây là static parser trên file nháp đã được người dùng thông báo là được Chị Điệp duyệt; không thực thi SQL hoặc in giá trị từng dòng. Không chứng minh import hay độ đúng vật lý của dụng cụ.

## Bổ sung 2026-12-01 - D5 browser loopback follow-up

- **ĐÃ XÁC MINH LOCAL:** Vite trên loopback tải được trong in-app browser khi chạy bằng quyền đầy đủ ở cổng 3000. Giỏ đã có sẵn hiển thị 3 dòng; không xác định được đó là fixture, nên không bấm export/in và không thay đổi giỏ.
- **CHƯA XÁC MINH:** Cổng 3001 timeout; không có phiên giỏ rỗng cô lập cho browser. XLSX download và PDF print/save vẫn chưa nghiệm thu. Hai dev server đã dừng; không gửi RFQ, ghi DB hay deploy.

## Bổ sung 2026-12-01 - D5 browser action contract

- **ĐÃ XÁC MINH DEV LOCAL:** `src/utils/rfqBrowserActions.ts` tách side-effect tải/in khỏi `CartQuote`; `tests/rfq_browser_actions.ts` stub-kiểm tra filename/object URL, cleanup link, popup bị chặn, ghi HTML, logo load/error, focus và `print()`.
- **ĐÃ XÁC MINH LOCAL:** `pnpm exec tsx tests/rfq_browser_actions.ts`, `pnpm exec tsx tests/rfq_export.ts`, `pnpm exec tsx tests/rfq_submission_response.ts` và `pnpm lint` đều PASS. `git diff --check -- src/pages/CartQuote.tsx` PASS; kiểm tra whitespace riêng cho helper/test mới PASS.
- **CHƯA XÁC MINH:** Browser download đến workspace, print/save PDF thật, backend RFQ, live/staging và deployment. D5/TEST-05 vẫn partial; suite stub không thay acceptance browser.
- **D2 BLOCKED-ENVIRONMENT:** PHP 8.0.30 và MariaDB binaries có sẵn nhưng không thấy tiến trình/listener ở 3306/3307/33316. XAMPP config trỏ vào `C:\xampp\mysql\data`; config portable trỏ vào `scratch/mariadb-data` trên 33316, nơi đã có system schemas và `protools_test_20261105`. Không khởi động hai datadir hiện hữu, không kết nối/chạy harness; cần datadir rỗng riêng và cấu hình QA tách biệt.
- **KIỂM TRA TOÀN CHECKOUT:** `git diff --check` vẫn trả lỗi vì trailing whitespace đã có trong `src/App.tsx` (dòng 154, 198-211, 346-366, 450, 481); không sửa trong phase này. Không stage/commit/deploy.

## Bổ sung 2026-12-01 - D2 MariaDB harness hardening và giới hạn sandbox

- **DEV LOCAL:** `tests/production_mariadb.php` giờ cần `TTVINA_MARIADB_TEST_ALLOW_RESET=1`, schema `protools_qa_*`, runner user, và datadir trong `scratch/mariadb-qa-*/data`; trước reset, xác minh live `@@datadir`, `@@port`, và `DATABASE()`. Thêm test code D005 cho scan retry token/deadline, missing/expired/consumed/conflicting key 409 và self-checkout replay chỉ một movement/audit.
- **ĐÃ XÁC MINH LOCAL:** `php -l tests/production_mariadb.php` đạt; harness từ chối chạy thiếu opt-in và từ chối path `C:\xampp\mysql\data` trước khi kết nối. `tests/production_domain.php` PASS 118; `tests/production_recovery.mjs` PASS 65.
- **BLOCKED-ENVIRONMENT:** MariaDB 10.6.23 khởi tạo datadir QA tạm riêng và ghi log server start; sandbox từ chối truy vấn listener qua CIM và client TCP trả OS `10013`, nên chưa xác nhận được listener/DB connection. Không tạo schema/test user, không chạy MariaDB suite/API/browser. Đúng tiến trình QA đã dừng và datadir QA tạm đã xóa; datadir XAMPP/portable hiện hữu không thay đổi.
- **TRẠNG THÁI:** D2/D005 vẫn mở; hai test mới trong MariaDB harness chưa thực thi. SQLite/mock PASS không đóng cổng browser/API/MariaDB.
- **BỔ SUNG CHỐT AN TOÀN:** Harness identity check cũng yêu cầu MariaDB `@@bind_address=127.0.0.1` trước reset fixture.

## Bổ sung 2026-12-01 - D2 D005 HTTP response loss cục bộ

- **ĐÃ XÁC MINH LOCAL:** `node tests/production_d005_http_test.mjs` PASS 18 trên PHP loopback + SQLite fixture riêng. Proxy nhận HTTP 200 sau khi PHP trả về từ giao dịch scan-create rồi reset kết nối client; retry lấy lại token/deadline đã commit. SQLite read-only xác nhận một scan/request, một movement/audit/request; cùng key khác payload trả 409.
- **ĐÃ XÁC MINH AN TOÀN:** Fixture dùng prefix và path QA mới, có marker ngẫu nhiên xác thực process/DB; server chỉ bind `127.0.0.1`. Server, fixture, sidecars, session và logs của lượt chạy đã được dừng/dọn theo path đã kiểm tra.
- **CHƯA XÁC MINH:** Đây là PHP + SQLite cục bộ, không thay thế MariaDB API/browser, quyền thực trên tài khoản, thiết bị, hosting hay production. D2/D005 vẫn mở; MariaDB suite chưa chạy, không có migration hoặc deployment.

## Bổ sung 2026-12-01 - D005 Python HTTP regressions

- **ĐÃ XÁC MINH LOCAL:** `tests/production_http_test.py` PASS 27 trên fixture SQLite mới và PHP loopback process riêng. Bài test phủ login/CSRF/CNC scope, các role denial, TCP response bị drop sau commit, retry cùng key, không sinh scan/movement/audit/request trùng và 409 khi payload đổi.
- **ĐÃ XÁC MINH AN TOÀN:** Python interpreter lấy từ `graphify-out/.graphify_python`; marker ngẫu nhiên xác thực fixture/process; fixture, session, log và tiến trình đã được dọn. Fixture `scratch/production-test.sqlite` không bị ghi.
- **CHƯA XÁC MINH:** MariaDB integration, live browser, role/device ngoài fixture, hosting/production. D2/D005 vẫn mở; không migration, production write hay deploy.

## Bổ sung 2026-12-01 - D005 MariaDB service acceptance

- **ĐÃ XÁC MINH LOCAL:** `tests/production_mariadb.php` PASS trên MariaDB 10.6.23 với datadir mới `scratch/mariadb-qa-d45927da520a/data`, database `protools_qa_d005_d45927da520a`, port 57381, `bind_address=127.0.0.1`. Harness xác minh datadir/port/bind/database trước reset.
- **ĐÃ XÁC MINH LOCAL:** Scan token/deadline replay, các trường hợp missing/expired/consumed/conflicting 409, self-checkout replay không nhân movement/audit, stock-search, migration lặp 2 lần và 4 WIP boundary check đạt. QA user, schema, bootstrap, datadir và đúng tiến trình được dọn; XAMPP/portable không đụng tới.
- **CHƯA XÁC MINH:** PHP HTTP API gắn MariaDB, race/concurrency, browser thật, thiết bị/role, hosting/production. D2/D005 còn mở; không deploy/ghi DB production.

## Update 2026-12-01 - Search, GEO & AI Agent-Readiness Phase 0 Audit + Patch 1 (local only)

- **VERIFIED LIVE (Read-only Console Baselines):**
  - GSC (`https://protools.com.vn/`, `khaiy0968@gmail.com`): `34` clicks, `848` Web impressions, `4.0%` CTR, avg pos `5.6` (2026-10-23 to 2026-11-28; 10/10 top queries brand); Generative AI Features (Experimental) `176` impressions across `18` pages (Search GenAI = Enabled); Page Indexing `70` indexed / `347` not indexed; Product Snippets `0` valid; Associations `0`. Identified missing Top-4 AI page `/murrplastik/products/ong-luon-day-cap-va-phu-kien`.
  - GA4: `NOT_FOUND` under `khaiy0968@gmail.com` (`G-VEEJQJ53DS` on `/murrplastik/` belongs to another account). Decided (`DEC-04`) to create 1 unified GA4 Property under `khaiy0968@gmail.com`.
  - Bing WMT: `https://protools.com.vn/` verified `2026-12-01`, `/sitemap.xml` (`151` URLs `Success`), `AI Performance BETA` visible (awaiting 48h processing until `2026-12-03`), `IndexNow` not configured.
  - `D:\T&TVina\Báo giá\Check all products Murrplastik.db` (read-only, 0 price columns read): `15,407` `Material` MPNs, `179/232` Murrplastik variant SKUs match 100% (`TASK-018` Phase 2).
- **IMPLEMENTED LOCAL (Patch 1 — `TASK-014`..`TASK-017`):**
  - Project OS & Audit: `.project/data/company-entity.json`, `ADR-20261201`, `TASK-014`..`TASK-021`, `docs/seo-geo/audit/` (`SEO_AUDIT_REPORT.md`, `GEO_AUDIT_REPORT.md`, `URL_INVENTORY.csv`, `REDIRECT_MAP.csv`, `GSC_BASELINE.csv`, `GEO_BENCHMARK.csv`, `TRACEABILITY_MATRIX.csv`), and append-only traceability/architecture updates.
  - SEO & Schema: `generate_static_snapshots.py` renders semantic `<table>` specs for `122/122` products and variant tables for `47/47` families; removes `"price": "0"`, unverified availability, `FAQPage` leakage, and `Murrplastik Medingen GmbH`; adds `CollectionPage`/`ItemList` on categories. `index.html`, `SEOHead.tsx`, `Home.tsx`, and `public/murrplastik/index.html` deduplicate JSON-LD, unify `@id`, remove single-URL `hreflang`, and restore non-blocking fonts.
  - Crawler & Redirects: `public/robots.txt` fixed for RFC 9309 + sequential parsers (`Disallow` before `Allow`, `Claude-User`, training bots allowed per `DEC-01`); `generate_sitemaps.py` drops duplicate `hreflang` and `/gio-bao-gia/` (`150` URLs, real mtimes); `public/.htaccess` adds `301` rescue for `/murrplastik/products/ong-luon-day-cap-va-phu-kien`.
  - AI Files, RFQ & Analytics: `llms.txt`, `llms-full.txt`, `ai-manifest.json` sanitized (`DEC-02`: only `Murrplastik Systemtechnik GmbH` authorized, unapproved client names removed, `122`/`297` counts aligned); `public/api/submit_quote.php` fail-closed HTTP `503` when DB and mail both fail; `App.tsx` defaults cart to `[]`; `src/utils/analytics.ts` adds PII-free GA4 funnel gated on `VITE_GA4_MEASUREMENT_ID` and server-confirmed `generate_lead`.
- **VERIFIED LOCAL:** `pnpm lint` PASS; `pnpm build` (1,720 modules, 122 product + 15 category + 6 info snapshots, 150-URL sitemap) PASS; `tests/verify_seo_geo_snapshots.py` PASS; `tests/analytics_pii_guard.ts` PASS; `tests/catalog_search.ts` PASS; `tests/variant_spec_grid.ts` PASS; `tests/rfq_export.ts` PASS; `tests/rfq_submission_response.ts` PASS; `tests/verify_promo_schedule.mjs` PASS; `php -l public/api/submit_quote.php` PASS; `php-cgi` fail-closed `503` test PASS; `graphify update .` PASS (`9,594` nodes, `17,322` edges).
- **UNVERIFIED / PENDING:** Creating the new GA4 Property under `khaiy0968@gmail.com` (`DEC-04`), re-checking Bing WMT after 48h (`2026-12-03`), live browser DOM/DebugView check, and production FTPS deploy (no production write or deploy occurred).
- **GA4 UNIFIED CUTOVER (2026-12-01 10:39):** User created GA4 Property + Web Stream `Protools Web Production` (`16451752611`, Measurement ID `G-8WD0RV4Y1S`) under `info@t2tvina.com`. Wired `G-8WD0RV4Y1S` directly via `gtag.js` into `src/utils/analytics.ts` and all 6 HTML files under `public/murrplastik/` (removing legacy `G-VEEJQJ53DS`; skipped `gtm.js?id=GTM-NN9GFSMC` to prevent unconfigured/duplicate firing). Re-verified `pnpm lint`, `pnpm build` (1,720 modules, 122 product snapshots, 150 sitemap URLs), `tests/verify_seo_geo_snapshots.py`, `tests/analytics_pii_guard.ts`, `tests/rfq_submission_response.ts`, and `graphify update .` (`9,605` nodes). Still local-only; awaiting explicit user deploy approval.
- **PATCH 1 DEPLOYED & VERIFIED LIVE (2026-12-01 11:12):**
  - Backed up `21` existing live files + `i18n.js` to `backups/patch1-seo-geo-20261201/` over FTPS.
  - Uploaded `171` allowlisted Patch 1 files over FTPS (`SITE CHMOD 444 .htaccess`), plus `public/murrplastik/assets/js/i18n.js` (`?v=1.5.2` cache-buster fix so `link[rel="alternate"]` for `llms.txt` is never mutated with `hreflang="vi"`).
  - **VERIFIED LIVE (HTTP & Browser `4b9f2e55`):** `150/150` sitemap URLs returned `200 OK` directly (`0` non-200, `0` redirects); `/murrplastik/products/ong-luon-day-cap-va-phu-kien` confirmed `301 -> /murrplastik/#products` via `murrplastik/.htaccess:40`; `/vec26` `301`; KDL/D raw HTML contains spec + variant tables; `robots.txt` (`Claude-User`), `ai-manifest.json` (`authorized_brands=["Murrplastik Systemtechnik GmbH"]`), and security blocks (`403` on `.htaccess`, `/office/config.php`, `/api/db_config.local.php`; `410` on `/wp-login.php`; `405` on `GET /api/submit_quote.php`) all PASS.
  - **VERIFIED LIVE BROWSER:** `4/4` routes (`/`, KDL/D product page, `/gio-bao-gia/`, `/murrplastik/`) loaded `200` with `0` console errors, `GET gtag/js?id=G-8WD0RV4Y1S` (`200`), `POST /g/collect?tid=G-8WD0RV4Y1S` (`204`), `0` `G-VEEJQJ53DS`, `0` `hreflang` links, `0` duplicate `Organization`/`WebSite`, `0` `"price":"0"`, and `0` `FAQPage` on product/cart pages.
  - **NEXT:** GA4 Key Event `generate_lead` & GSC link verified by user; check Bing WMT 48h baseline on `2026-12-03`; next development phase is `TASK-018` (non-price MPN sync from `Check all products Murrplastik.db`).

## Bổ sung 2026-12-01 - ERP D005 HTTP/MariaDB integration slice

- **ĐÃ XÁC MINH LOCAL:** `tests/run_production_d005_mariadb_http.ps1` PASS 42. PHP 8.2.35 gọi MariaDB 10.4.32-MariaDB qua API loopback bằng app user chỉ có quyền DML trên schema QA; `/_qa_health` kiểm tra schema/datadir/port/bind, runtime, Telegram guard, session và rate-limit path.
- **ĐÃ XÁC MINH LOCAL:** Proxy reset response sau HTTP 200 cho scan-create và self-checkout; retry cùng key trả đúng dữ liệu đã commit. DB verifier đếm toàn phạm vi: scan=1, movement=1, audit=1, request=1. Các trạng thái missing/expired/consumed/conflict trả 409; guest/CNC/Warehouse/Inspector/Admin synthetic role checks đạt. Bằng chứng riêng: domain 118 và recovery 65.
- **CLEANUP:** Datadir/schema/config/credentials, logs, session/rate-limit paths và exact PHP/MariaDB processes đã được dọn. Không ghi DB production hoặc deploy.
- **CHƯA XÁC MINH:** Concurrency multi-worker, UI browser/clock-skew, account/thiết bị thật, PHP API trên MariaDB 10.6, hosting/production. D2/D005 còn mở. Kết quả này supersedes các ghi chú trước đó rằng PHP HTTP/MariaDB chưa chạy được.

## Hiệu chỉnh 2026-12-01 - D005 router/account/cleanup hardening

- **ĐÃ XÁC MINH LOCAL:** Sau khi router xác thực DB identity trên từng API request, đối chiếu PHP `CURRENT_USER()` với grant CLI và kiểm tra exact quyền app, test vẫn PASS 42. Lượt cuối `protools_qa_http_a4129b4d12ac`, port `55914`; PHP `8.2.35`, MariaDB `10.4.32-MariaDB`; scan/movement/audit/request `1/1/1/1`.
- Runner chặn mọi request khi thiếu marker, chỉ đọc Office API/page sau preflight, khóa Telegram rỗng, dùng schema-scoped DML account. Cleanup chỉ xóa root sở hữu sau khi xác nhận dừng service; datadir/config/session/rate-limit/process QA đã dọn.
- **CHƯA XÁC MINH:** Browser retry/clock-skew, race multi-worker, role/thiết bị người dùng thật, PHP/API MariaDB 10.6, hosting/production. Không triển khai hoặc ghi production.

## Update 2026-12-01 - TASK-018 Data Model & Safe Murrplastik MPN Sync (Local Verified)

- **BING WMT SCHEDULE:** Đã tạo cron daemon `task-410` (`0 10 * * *`, `MaxIterations=1`) tự động kiểm tra lại Bing Webmaster Tools vào `10:00` ngày mai (`2026-12-02`) và cập nhật `docs/seo-geo/audit/GSC_BASELINE.csv`.
- **IMPLEMENTED LOCAL (`TASK-018` - Phase A):**
  - `src/types.ts`: bổ sung `ProductVerification` và các trường optional (`mpn`, `gtin`, `hsCode`, `countryOfOrigin`, `grossWeight`, `weightUnit`, `moq`, `packagingUnit`, `packUnit`, `verification`) cho `Product` & `ProductVariant`.
  - `scripts/sync_murrplastik_mpn_safe.py`: đọc read-only (`?mode=ro`) từ `D:\T&TVina\Báo giá\Check all products Murrplastik.db` với strict non-price allowlist (`10` cột, 0 cột giá/chiết khấu/tỷ suất), khớp chính xác `179/232` biến thể Murrplastik across `27` dòng sản phẩm vào `src/data/murrplastikMpnMetadata.ts` (giữ nguyên không bịa MPN cho `53` mã `C0*`).
  - `src/data.ts` + `scripts/export_curated_catalog.ts`: áp dụng metadata & provenance (`Check all products Murrplastik.db`, `2026-12-01`), tái xuất `public/data/catalog_index.json` (`122` sản phẩm).
  - `src/utils/catalogLoader.ts`: bổ sung boost `+200` / `+120` khi tìm kiếm khớp chính xác hoặc prefix của variant `sku` / `mpn`.
  - `src/pages/ProductDetail.tsx`, `src/components/SEOHead.tsx`, `generate_static_snapshots.py`: hiển thị MPN, HS Code, Xuất xứ (ISO), MOQ, quy cách đóng gói, trọng lượng và nguồn xác thực trong bảng thông số + Schema `Product` / `ProductModel` + bảng biến thể HTML tĩnh.
  - `tests/murrplastik_mpn_sync_guard.ts`: xác nhận `179` variant verified, `0` field giá/margin, search `83164156`/`83602464`/`87822034` đứng top 1, `C0*` không có MPN giả.
- **VERIFIED LOCAL:** `pnpm lint`, `pnpm build` (`1,721` modules, `122` product snapshots, `150` sitemap URLs), `tests/verify_seo_geo_snapshots.py`, `tests/murrplastik_mpn_sync_guard.ts`, `tests/catalog_search.ts`, `tests/variant_spec_grid.ts`, `tests/rfq_export.ts`, `tests/rfq_submission_response.ts`, `tests/analytics_pii_guard.ts`, `tests/verify_promo_schedule.mjs` tất cả PASS.
- **OPEN / NEXT:** Bổ sung thông số vận hành từ datasheet PDF chính hãng (IP rating, UL 94, bending radius - chưa có trong SQLite DB); chờ xác nhận từ user trước khi deploy `TASK-018` lên production qua FTPS.

## D005 final exact-grant verification - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** `tests/run_production_d005_mariadb_http.ps1` PASS 42 trên schema mới `protools_qa_http_26c9fc2791b9`, port `53233`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`. API đã xác thực chính xác app `CURRENT_USER()`/grants; response-loss/retry scan và checkout đều giữ scan/movement/audit/request `1/1/1/1`.
- **GIỚI HẠN:** Đây là serial PHP API local, chưa phải MariaDB 10.6 PHP/API, browser/clock-skew, race multi-worker, real employee/device, hosting hay production acceptance. Cleanup dừng service trước khi xóa; nếu không xác nhận dừng, runner giữ lại đường dẫn QA.

## D005 final run after cleanup fail-closed change - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** PASS 42 trên `protools_qa_http_529fc612db9a`, port `51214`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`. Runner dùng process handles đã giữ, trả lỗi nếu service vẫn chạy; lượt này đã dừng đúng services và xóa datadir/session/rate-limit.
- **CHƯA XÁC MINH:** PHP/API trên MariaDB 10.6, browser retry và clock-skew, multi-worker race, employee/device role thật, hosting/production.

## Update 2026-12-01 11:36 - TASK-018 Deployed & Verified Live (Protools.com.vn)

- **ADJUSTED PER USER APPROVAL:** Gỡ 2 dòng hiển thị công khai `Xuất xứ (ISO)` và `Nguồn xác thực` khỏi [ProductDetail.tsx](file:///d:/T&TVina/protools/src/pages/ProductDetail.tsx), [SEOHead.tsx](file:///d:/T&TVina/protools/src/components/SEOHead.tsx) (`countryOfOrigin`), và [generate_static_snapshots.py](file:///d:/T&TVina/protools/generate_static_snapshots.py) (vẫn giữ `verification` nội bộ trong code/JSON).
- **RE-VERIFIED LOCAL (AFTER FINAL EDIT):** `pnpm lint`, `pnpm build` (`1,721` modules, `122` product snapshots, `150` URL sitemap), `verify_seo_geo_snapshots.py`, `murrplastik_mpn_sync_guard.ts`, `catalog_search.ts`, `variant_spec_grid.ts`, `rfq_export.ts`, `rfq_submission_response.ts`, `analytics_pii_guard.ts`, `verify_promo_schedule.mjs`, và `graphify update .` (`9,683` nodes, `17,439` edges) đều PASS.
- **FTPS DEPLOY & LIVE VERIFICATION:**
  - Backup 4 file core (`index.html`, `sitemap.xml`, `data/catalog_index*.json`) vào `backups/task-018-20261201/public_html/` trước khi upload `161` file allowlist (xoay phiên FTPS 40 file/phiên, không đụng `/office/`, `/kho/`, `/admincp/`, `.htaccess`).
  - Live HTTP (`catalog_index.json` `179` verified MPNs, `0` price keys, `150` URL sitemap, `ProductModel` JSON-LD, `MPN (Hãng)`/`HS Code`/`MOQ`, `0` `Xuất xứ (ISO)` / `Nguồn xác thực`, `index-_eV3W7UT.js` giữ `G-8WD0RV4Y1S`) + Live Browser (`80636f1b`, `0` console error, search `83602464` trả `1/1`, bảng thông số hiện đủ `MPN`/`Mã HS`/`MOQ`/`Quy cách đóng gói`/`Trọng lượng đơn vị`) đều PASS.
- **NEXT:** Cron `task-410` tự động kiểm tra Bing WMT vào `10:00 AM` `2026-12-02`; giai đoạn tiếp theo là `TASK-019`/`TASK-020` (Category GEO Content & Technical Pillar Guides).

## Update 2026-12-01 11:48 - TASK-019 Taxonomy, Docs & Priority Guides (Local Verified)

- **IMPLEMENTED LOCAL (`TASK-019`):**
  - `src/utils/murrplastikTaxonomy.ts` + `src/types.ts` + `src/data.ts`: chuẩn hóa **44/44** sản phẩm Murrplastik về canonical `categorySlug = 'murrplastik'` và phân nhóm kỹ thuật 5 nhóm (`KDH`: 17, `AUR`: 9, `SUV`: 8, `EFK`: 8, `ACS`: 2) — không tạo trang danh mục rỗng/mỏng; cập nhật `public/data/catalog_index.json` (`122` SP).
  - `src/data.ts` (`TECHNICAL_DOCUMENTS`) + `src/pages/DocumentCenter.tsx`: nạp `12` file PDF có thật trên đĩa (`7` bản vẽ CAD Robot `/documents/cad/*.pdf`, `Internal Test Report R-Tec Liner.pdf`, `Certificate-ISO 9001_2015-murrplastik_en.PDF`, `3` brochure/poster/case study F&B), đổi nút tải sang link tải thật (thay `alert()`), bổ sung thẻ liên kết tới 2 hướng dẫn kỹ thuật & công cụ CAD.
  - `src/data/technicalGuides.ts` + `src/pages/TechnicalGuide.tsx` + `src/App.tsx`: xuất bản `TC-01` (`/tai-lieu/huong-dan-chon-robot-dresspack/`) và `TC-02` (`/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp/`) dựa 100% trên thông số & tài liệu Murrplastik đã xác thực; sửa mô tả stale `900+` -> `122` dòng thiết bị tại `/san-pham/` (`App.tsx`).
  - `src/pages/ProductDetail.tsx` + `generate_static_snapshots.py` + `generate_sitemaps.py`: sửa logic lọc danh mục tĩnh theo `categorySlug` (khắc phục lỗi 0 SP rơi về `products[:6]` ở `dung-cu-bom-keo` 0->14, `may-bat-vit-nha-vit` 0->6, `camera-kinh-soi-cong-nghiep` 0->6, `murrplastik` 14->44); bổ sung khối taxonomy 5 nhóm trên `/danh-muc/murrplastik/`, cross-link CAD/Guide trên sản phẩm Murrplastik, 12 PDF trên `/tai-lieu/`, `TechArticle` JSON-LD cho 2 guide (`152` URL sitemap).
- **VERIFIED LOCAL:** `pnpm lint`, `pnpm build` (`1,724` modules, `15` category + `122` product + `8` info snapshots, `152` sitemap URLs), `tests/verify_seo_geo_snapshots.py`, `tests/task019_taxonomy_links_guard.ts`, `tests/murrplastik_mpn_sync_guard.ts`, regressions và `graphify update .` PASS.
- **OPEN / NEXT:** Đang chờ user review (`G3` engineering fact-check) & xác nhận deploy `TASK-019` qua FTPS allowlist; sau đó chuyển sang `TASK-020`.
## D005 correction - MariaDB 10.6.23 two-process API gate - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** `tests/run_production_d005_mariadb_http.ps1` PASS 49 với PHP `8.2.35` và MariaDB `10.6.23-MariaDB`, schema `protools_qa_http_3678b44a5a6a`, DB port `55857`, bind `127.0.0.1`. Root CLI xác nhận datadir/port/bind/version trước DDL; health và Admin API assert đúng version.
- **ĐÃ XÁC MINH LOCAL:** Hai PHP process PID `17168,24120` tới latch QA; hai session CNC đua cùng scan token và key khác nhau, kết quả `409,200`. DB xác minh một scan đã tiêu thụ, đúng một movement ID `2` kể cả khi đếm cả phiếu đóng, một audit, một request của key thắng, tool 2 `CNC_SHOP`, `total_uses=1`.
- **ĐÃ XÁC MINH LOCAL:** `node tests/production_recovery.mjs` PASS 67, gồm clock-skew giả lập ±24 giờ qua Node VM; chưa phải browser thật.
- **CLEANUP:** Runner kết thúc hai PHP process và MariaDB theo đúng handles, dọn QA datadir/schema/config/log/session/rate-limit/latch. `scratch/mariadb-data` còn nguyên và không được dùng.
- **HIỆU CHỈNH:** Binary runner được pin vào runtime đóng gói, `basedir` là thư mục cài đặt phía trên `bin`, không còn tham số binary override. Preflight chấp nhận biến `TTVINA_TEST_SQLITE` unset hoặc rỗng, tránh 503 giả.
- **CHƯA XÁC MINH:** Retry/clock-skew trên browser thật, account/thiết bị nhân viên, hosting/production. D2 vẫn mở.

## Update 2026-12-01 12:03 - TASK-019 Deployed, Hotfixed & Verified Live (Protools.com.vn)

- **FTPS DEPLOY & POST-QA HOTFIX:**
  - Backup 6 file gốc pre-TASK-019 (`index.html`, `sitemap.xml`, `data/catalog_index*.json`, `tai-lieu/index.html`, `danh-muc/murrplastik/index.html`) vào `backups/task-019-20261201/public_html/` và upload `165` file allowlist (xoay phiên FTPS mỗi 40 file, không đụng `/office/`, `/kho/`, `/admincp/`, `.htaccess`).
  - Trong quá trình nghiệm thu trình duyệt live (`be65b005`), phát hiện 2 lỗi tinh chỉnh và đã khắc phục + deploy lại ngay:
    1. Sửa regex `\bkh\b` gặp biên ký tự tiếng Việt trong `classifyMurrplastikGroup()` ([murrplastikTaxonomy.ts](file:///d:/T&TVina/protools/src/utils/murrplastikTaxonomy.ts)) -> phân nhóm chính xác `44/44` (`KDH: 9`, `SUV: 14`, `AUR: 11`, `EFK: 8`, `ACS: 2`), `MP-MSV-SERIES` về đúng `SUV`.
    2. Sửa layout khối cross-link trong [ProductDetail.tsx](file:///d:/T&TVina/protools/src/pages/ProductDetail.tsx) (`sm:flex-row` + `shrink-0` gây tràn nút thứ 4 ở `1048px`) sang stack dọc sạch với `flex-wrap`.
- **VERIFIED LOCAL & LIVE (AFTER FINAL FIX):**
  - Local: `pnpm lint`, `pnpm build` (`1,724` modules, `15` danh mục, `122` sản phẩm, `8` trang tĩnh, `152` URL sitemap), `verify_seo_geo_snapshots.py`, `task019_taxonomy_links_guard.ts`, `murrplastik_mpn_sync_guard.ts`, regressions, `graphify update .` (`9,725` nodes, `17,516` edges) PASS.
  - Live HTTP: `152/152` URL trong `sitemap.xml` trả `200 OK`; `12/12` file PDF trả `200 OK`; `/danh-muc/murrplastik/` đủ 5 nhóm (`44` SP); `/danh-muc/dung-cu-bom-keo/` hiển thị `14` SP; `TC-01`/`TC-02` có `TechArticle` JSON-LD.
  - Live Browser (`be65b005`): `/tai-lieu/` (`12` card PDF link thật, `TC-01` & `TC-02`), `/tai-lieu/huong-dan-chon-robot-dresspack/` (bảng thông số, 4 bước, nút mở `/robot-dresspack/`), và `MP-MSV-SERIES` (`MURRPLASTIK SUV`, 4 nút bọc dòng gọn `rightEdge <= 786.39 <= 1048`, `0` console error) đều PASS.
- **NEXT:** Cron `task-410` kiểm tra Bing WMT vào `10:00 AM` `2026-12-02`; giai đoạn tiếp theo là `TASK-020` (Agent-Ready Frontend & Schema Validation Suite).

## Update 2026-12-01 13:20 - Footer Direct Link to /tai-lieu/ Deployed & Verified Live

- **IMPLEMENTED & DEPLOYED:** Bổ sung liên kết `Tài liệu kỹ thuật & Hướng dẫn` (`/tai-lieu/`) ngay dưới nút giỏ báo giá trong [Footer.tsx](file:///d:/T&TVina/protools/src/components/Footer.tsx#L437-L456) (theo đúng yêu cầu chỉ thêm ở Footer, giữ nguyên Header); chạy `pnpm lint`, `pnpm build`, `verify_seo_geo_snapshots.py`, upload `165` file qua FTPS, và `graphify update .` (`9,763` nodes, `17,573` edges) PASS.
- **VERIFIED LIVE BROWSER (`be65b005`):** Trang chủ `https://protools.com.vn/` (`0` console errors) hiển thị rõ nút `Tài liệu kỹ thuật & Hướng dẫn` (`href="/tai-lieu/"`) bên dưới nút `Tạo Danh Sách Yêu Cầu Báo Giá Nhanh`; bấm vào điều hướng thẳng tới `https://protools.com.vn/tai-lieu/` (`0` console errors).

## D005 browser retry and workstation clock-skew gate - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** `tests/run_production_d005_mariadb_http.ps1 -RunBrowser` PASS 49 API/race checks and PASS 43 Chromium UI checks on PHP `8.2.35` + MariaDB `10.6.23-MariaDB`; fresh schema `protools_qa_http_1b801935d117`, DB port `58588`, bind `127.0.0.1`. Target datadir/port/bind/version were checked before DDL.
- **ĐÃ XÁC MINH LOCAL:** Synthetic CNC used the real Office login/workbench page. For browser `Date` offsets `+24h` and `-24h`, the local proxy changed one committed scan-create `200` into an app-visible `502`; the UI showed uncertain state and required the explicit retry button. Replay reused the exact request body and Idempotency-Key. The API retained the same scan token/absolute expiry and returned a refreshed, valid remaining deadline.
- **ĐÃ XÁC MINH LOCAL:** Each offset case ended with one scan, one checkout request, one active tool movement and one audit; tool use/location incremented once. Browser used a synthetic scanner callback, so camera/OCR were not exercised.
- **CLEANUP:** Run-scoped MariaDB datadir, profile, PHP session and rate-limit directories were absent after the run; DB port `58588` was closed. Windows policy denied process command-line enumeration, so process absence is not independently claimed from that query. Existing scratch datadirs were not targeted.
- **CHƯA XÁC MINH:** Physical scanner/camera, real employee accounts/devices, production hosting/deploy or production DB. D2/D005 remains open for operational role/device and hosting gates; this local PASS does not authorize release.

## Update 2026-12-01 13:29 - TASK-020 Agent-Ready Search, A11y, Public API ADR & Playwright (Local Verified)

- **IMPLEMENTED LOCAL (`TASK-020`):**
  - `src/utils/catalogLoader.ts` (`findMatchingVariantForQuery`) + `src/components/Header.tsx` + `src/App.tsx` (`selectedVariantKey`) + `src/pages/ProductDetail.tsx`: tìm kiếm đúng mã SKU/MPN biến thể tự động highlight badge biến thể & mở thẳng URL `?type=<variantId>` với biến thể đó được chọn sẵn (kể cả khi đang ở trang cùng sản phẩm).
  - `src/components/Header.tsx` & `src/components/VirtualCatalogGrid.tsx`: nâng cấp combobox/listbox (`role="combobox"`, `aria-expanded`, `aria-controls`, `role="listbox"`, `role="option"`, `ArrowDown`/`ArrowUp`/`Enter`/`Escape`, tự mở lại dropdown khi gõ lúc đang focus), gỡ text stale `7.500 SKU` -> `122 dòng thiết bị`, thêm nút CTA `Gửi yêu cầu tìm mã / Báo giá B2B` khi không khớp (`role="status"`, không gợi ý sai).
  - `src/pages/CartQuote.tsx`: gắn đầy đủ `htmlFor` + `id` cho tất cả 6 input/textarea của form RFQ (`rfq-company`, `rfq-contact`, `rfq-phone`, `rfq-email`, `rfq-location`, `rfq-note`) và bỏ tên công ty chưa duyệt khỏi placeholder (`DEC-02`).
  - `.project/decisions/ADR-20261201-public-readonly-api-gonogo.md` + `README.md`: ghi nhận quyết định **NO-GO** cho Dynamic PHP `/api/v1/products`, duy trì Static `catalog_index.json` + HTML snapshots để triệt tiêu bề mặt WAF/DB.
  - `tests/verify_agent_ready_e2e.py` + `tests/catalog_search.ts`: bổ sung bộ Playwright `AGT-T01..T04` chạy trên `vite preview` (mock route `/api/submit_quote.php`, 0 write production).
- **OPEN / NEXT:** Chờ xác nhận **Deploy TASK-020** lên production; cron `task-410` sẽ kiểm tra Bing WMT lúc `10:00 AM` `2026-12-02`; giai đoạn tiếp theo là `TASK-021` (90-day benchmark & tracking).

## Update 2026-12-01 13:53 - TASK-020 Deployed & Verified Live (Protools.com.vn)

- **FTPS DEPLOY:** Backup core files vào `backups/task-020-20261201/public_html/` (`index.html`, `sitemap.xml`, `data/catalog_index*.json`) và upload `165` file allowlist (xoay phiên 40 file, giữ nguyên `/office/`, `/kho/`, `/admincp/`, `.htaccess`).
- **VERIFIED LIVE HTTP & BUNDLE:** `index-BdmTnFSd.js` (`G-8WD0RV4Y1S`, `0` `"7.500 SKU"`, `"Gửi yêu cầu tìm mã"`) và `CartQuote-CKOigcZw.js` (`rfq-company`..`rfq-note`, `0` `"Samsung"`/`"Foxconn"`) PASS.
- **VERIFIED LIVE BROWSER (`4589cf45`, [final_step_10.png](file:///C:/Users/OS/.gemini/antigravity/brain/d273076c-b718-43de-aa66-60f46a3c9cbe/browser_evidence/4589cf45-c337-446d-badf-52c100d7828a/final_step_10.png)):** `0` console errors; `83602464` -> `ArrowDown` + `Enter` mở thẳng `?type=83602464` với biến thể được chọn sẵn; `ZZZ-NO-SUCH-MPN-99999` trả `role="status"` + CTA chuyển sang `/gio-bao-gia/` (`6` nhãn `rfq-*`, placeholder sạch `DEC-02`, không submit lead thật).
- **NEXT:** Cron `task-410` tự động kiểm tra Bing WMT lúc `10:00 AM` `2026-12-02`; giai đoạn cuối cùng là `TASK-021` (GEO Benchmark, Security & 90-day Review).

## Update 2026-12-01 15:04 - TASK-021 T+0 Security Regression, Live Parity & GEO Baseline Complete

- **IMPLEMENTED & VERIFIED (`TASK-021` - T+0 Gate):**
  - [verify_task021_live_security_and_seo.py](file:///d:/T&TVina/protools/tests/verify_task021_live_security_and_seo.py): chạy trực tiếp trên `https://protools.com.vn/` PASS 100% (`6` path bí mật trả `403`, `4` path spam cũ trả `410 Gone`, `GET /api/submit_quote.php` trả `405`, headers HSTS/`nosniff`/`SAMEORIGIN`, `152/152` URL sitemap `200 OK`, `122` SP / `179` MPN `0` khóa giá; kiểm tra FTPS ghi nhận `/public_html/.htaccess` chế độ `-rw-r--r--` không có quyền ghi group/world, vì Pure-FTPd giữ owner-write dù trả `200` trên `SITE CHMOD 0444`).
  - [GEO_BENCHMARK.csv](file:///d:/T&TVina/protools/docs/seo-geo/audit/GEO_BENCHMARK.csv): hoàn tất chạy mẫu T+0 `10/60` truy vấn trên Google Search Grounding (5 cụm: `Brand Mention Rate = 50.0%`, `Citation Rate = 50.0%`, `Brand Accuracy Rate = 100.0%`; `Bing Copilot` / `ChatGPT Search` / `Perplexity` = `N/A` chờ chạy thực tế; `50` truy vấn còn lại giữ trạng thái `PENDING_MULTI_PLATFORM_RUN` không bịa).
  - [TRACEABILITY_MATRIX.csv](file:///d:/T&TVina/protools/docs/seo-geo/audit/TRACEABILITY_MATRIX.csv) & [TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md](file:///d:/T&TVina/protools/docs/seo-geo/audit/TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md): đồng bộ trạng thái nghiệm thu T+0 cho `FR-SEO-01..03`, `FR-GEO-01..03`, `FR-AGT-01`, `FR-ANA-01`, `NFR-SEO-01` và thiết lập quy trình đối soát `GA4 generate_lead` vs `MariaDB contact_list` (qua phpMyAdmin) vs `Sales CRM` tại mốc T+28d (`2026-12-29`) và T+90d (`2027-03-01`).
- **SCHEDULED NEXT:** Cron `task-410` kiểm tra Bing WMT lúc `10:00 AM` `2026-12-02`; tái kiểm tra đủ 60 truy vấn GEO & đối soát lead kỳ 28 ngày vào `2026-12-29`.

## Update 2026-12-02 08:38 - T+24h Post-Release Check (Bing WMT, GA4, GSC) & Schedules

- **VERIFIED LIVE (`2026-12-02`, Browser `e82d3fd8`):**
  - **GA4 (`G-8WD0RV4Y1S`, Property `566318252`, Stream `16451752611`):** Xác nhận đang nhận lưu lượng thật (`"Đang nhận lưu lượng truy cập trong 48 giờ qua"`): ngày `01/12` ghi nhận `19` sự kiện (`8 page_view`, `5 user_engagement`, `3 scroll`, `2 session_start`, `1 first_visit`, `0 generate_lead`).
  - **Bing Webmaster Tools:** `sitemap.xml` (`151` URLs `Success`, crawl `12/1/2026`), nhưng Search Performance & AI Performance BETA (`0` citations) & Site Explorer (`No data`) vẫn trong **48h xử lý ban đầu đến `03/12/2026`**; IndexNow chưa cấu hình.
  - **Google Search Console:** Sitemap (`151` URLs đọc `30/11/2026`), Page Indexing (`70` indexed / `347` not indexed, `27/11/26`), Product Snippets (`Đạt`, `30/11/26`) chưa re-crawl lại bản `152` URL mới.
- **GEO BENCHMARK (`20 / 60` Google Search Grounding):** Nâng từ `10` lên `20/60` (`Brand & Distributor` `Q01..Q10` đạt **10/10 = 100%** Mention & Citation `protools.com.vn`; tổng `n=20` đạt `55.0%` Mention/Citation, `100.0%` Accuracy). Phát hiện `masothue.com` hiển thị MST `1001183742` khác `0108392186` tại `GEO-Q02` (cần user kiểm chứng).
- **DAEMON SCHEDULES ACTIVE:** Đã tạo 3 cron daemon thay cho lịch cũ sau restart: `task-980` (`2026-12-03 10:00` - Bing sau 48h), `task-960` (`2026-12-29 10:00` - T+28d đối soát & 60 truy vấn đa nền tảng), `task-961` (`2027-03-01 10:00` - T+90d tổng kết).
- **UPDATED AUDIT FILES:** [GSC_BASELINE.csv](file:///d:/T&TVina/protools/docs/seo-geo/audit/GSC_BASELINE.csv), [GEO_BENCHMARK.csv](file:///d:/T&TVina/protools/docs/seo-geo/audit/GEO_BENCHMARK.csv), [TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md](file:///d:/T&TVina/protools/docs/seo-geo/audit/TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md).

## Update 2026-12-02 08:48 - Full 60/60 Google Search Grounding GEO Baseline Complete

- **COMPLETED (`60 / 60` trong [GEO_BENCHMARK.csv](file:///d:/T&TVina/protools/docs/seo-geo/audit/GEO_BENCHMARK.csv)):** Đã chạy hết toàn bộ 60 truy vấn chuẩn qua Google Search Grounding (`0` dòng `PENDING_BASELINE`, kiểm tra `60/60` dòng đủ `17` cột).
  - **Brand Mention Rate (`n=60`):** **20.0%** (`12/60`: `Q01..Q11`, `Q37`).
  - **Citation Rate `protools.com.vn` (`n=60`):** **25.0%** (`15/60`: `Q01..Q11`, `Q19`, `Q36`, `Q37`, `Q48`).
  - **Brand Accuracy Rate (`n=12`):** **100.0%** (`12/12`); **Product Accuracy Rate (`n=60`):** **100.0%** (`60/60`).
  - **Theo từng cụm:** `Brand & Distributor` `10/10` (100% Mention & Cited), `Product Model & MPN` `1/15` Mention / `2/15` Cited (`Q11`, `Q19`), `Technical Problem` `0/10`, `Product Comparison` `1/10` Mention / `2/10` Cited (`Q36`, `Q37`), `Industrial Solutions` `0/10` Mention / `1/10` Cited (`Q48`), `Procurement` `0/5`.
- **UPDATED REPORT:** [TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md](file:///d:/T&TVina/protools/docs/seo-geo/audit/TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md) mục `2` đã đồng bộ đủ 6 cụm `n=60` & top đối thủ (`murrplastik.com` `12x`, `le-technology.vn` `5x`, `rs-online.com` `5x`, `hios.com` `4x`, `iwisu.vn` `4x`, `helu.com` `4x`, `wisman-techniek.nl` `4x`).

## Update 2026-12-03 16:32 - Bing WMT 48h Check & GA4 task-assistant Safe Execution

- **BING WMT 48H FOLLOW-UP (`3a60b529`):** Banner 48h đã hết, nhưng `Search Performance` (`0` clicks / `0` impressions), `AI Performance BETA` (`0` citations), `Site Explorer` (`No data`) vẫn chưa có dữ liệu sau import; `sitemap.xml` vẫn giữ `151` URL (crawl `12/1/2026`), `IndexNow` chưa cấu hình.
- **GA4 `task-assistant` (`566318252` / `G-8WD0RV4Y1S`):** Giảm nhiệm vụ còn lại từ **`9/13` -> `7/13`** (`Cải thiện báo cáo` hoàn thành `2/2`):
  - Đổi `Dữ liệu sự kiện` từ **`2 tháng` -> `14 tháng`** (giữ đủ cho T+90d `01/03/2027`).
  - Tạo đối tượng B2B `0 PII` **`B2B High Intent - RFQ & Murrplastik`** (`30` ngày) & cảnh báo **`Bất thường trong số người dùng hằng ngày`** (ID `1`).
  - Xác nhận `Search Console` đã liên kết (`01/12/2026`) và `4` Key Events (`generate_lead`, `qualify_lead`, `close_convert_lead`, `purchase`) đang bật; giữ nguyên không bật `Google Signals` / `Google Ads` (chờ xác nhận) và `User-ID` / `UPD` / `Measurement Protocol` (`0 PII` guard).
- **UPDATED AUDIT FILES:** [GSC_BASELINE.csv](file:///d:/T&TVina/protools/docs/seo-geo/audit/GSC_BASELINE.csv), [TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md](file:///d:/T&TVina/protools/docs/seo-geo/audit/TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md).

## Update 2026-12-03 16:38 - IndexNow Deployed (HTTP 202) & Bing/GSC Sitemaps Resubmitted

- **INDEXNOW LIVE (`a268a0eed434ad7b5ddadf242ed22f12`):** Tạo [a268a0eed434ad7b5ddadf242ed22f12.txt](file:///d:/T&TVina/protools/public/a268a0eed434ad7b5ddadf242ed22f12.txt), upload FTPS lên `/public_html/`, xác thực `HTTP 200 OK` và gửi đủ **`152` URL** qua `POST https://api.indexnow.org/indexnow` -> **`HTTP 202 Accepted`**.
- **SITEMAPS RESUBMITTED (`3a60b529`):**
  - **Bing WMT:** `Re-submit` `sitemap.xml` ngày `12/3/2026` -> trạng thái **`Processing`**; trang `/webmasters/indexnow` giữ onboarding cho đến khi thống kê bất đồng bộ cập nhật.
  - **GSC:** Nộp lại `sitemap.xml` (`Đã gửi: 3 thg 12, 2026`, `Thành công`); kiểm tra `/tai-lieu/` ghi nhận bản crawl cũ `29/10/2026` từng giữ canonical về `/` trước `TASK-019`. Bấm `Yêu cầu lập chỉ mục` gặp **CAPTCHA/bot-check** nên dừng ngay theo quy tắc bảo mật (chưa gửi được 4 URL thủ công).

## Update 2026-12-03 17:09 - GSC 4/4 Complete, MST Standardized (1001183742), Brand Mentions Live

- **GSC USER VERIFICATION COMPLETE:** User hoàn tất `reCAPTCHA` và gửi xong cả 4/4 URL ưu tiên (`/tai-lieu/`, `/murrplastik/`, `/murrplastik/he-thong-dan-cap-kdh/`, `/murrplastik/xich-dan-cap-efk/`).
- **LEGAL MST STANDARDIZED (`0108392186` -> `1001183742`):** Xác nhận trên `masothue.com` & `dulieuphapluat.vn` (`T&T Vina`, cấp `19/02/2019`, Hưng Yên) -> đồng bộ trên `index.html`, `SEOHead.tsx`, `src/data.ts`, `generate_static_snapshots.py`, `murrplastik/index.html`, `ai-manifest.json`, `llms.txt`, `llms-full.txt`, `rfq_export.ts`, `verify_seo_geo_snapshots.py` (`0` vết `0108392186` trong `dist/`).
- **BRAND MENTION OPTIMIZED (`Q19`, `Q36`, `Q48`):** Gắn `T&T Vina (Protools.com.vn)` + so sánh `MP-1081 vs MP-1080` trong `src/data.ts`, `technicalGuides.ts`, `generate_static_snapshots.py`, `llms-full.txt`, trang F&B V4A, trang test `17.7M` chu kỳ và `i18n.js` (`VI`/`EN`).
- **DEPLOYED & VERIFIED LIVE:** Backup `backups/task-021-brand-mst-20261203/`, upload FTPS an toàn, `pnpm build` + `rfq_export.ts` + `verify_seo_geo_snapshots.py` PASS, kiểm tra 11 URL live PASS, ping IndexNow refresh **`HTTP 200`**, [verify_task021_live_security_and_seo.py](file:///d:/T&TVina/protools/tests/verify_task021_live_security_and_seo.py) **PASS 100%** (`152/152` `200 OK`, `122` SP / `179` MPN / `0` giá).

## Update 2026-12-07 14:14 - Weekly GSC/GA4/Bing Audit & GA4 SPA `arguments` Critical Fix

- **LIVE WEEKLY STATS (`2026-12-07`, Browser `ec93ffe9`):**
  - **GSC (`29/11 - 05/12`):** `13` clicks / `266` impressions (`4.9%` CTR, pos `6.8`); GenAI `2` clicks / `86` impressions (`2.3%` CTR). **Indexed pages tăng gấp đôi: `70` -> `143` (`+104%`), `273` not indexed**, Sitemap `152` URL `Thành công` (`05/12`).
  - **Bing WMT (Approved):** Site Explorer hiển thị **`402` Indexed** (`1` error, `13` warnings, `32` excluded); Sitemap `152` URL `Success` (`12/3`); Search Perf `26` imp / `0` clicks (`ống keo 70cc` pos `9.0`); IndexNow Insights hoạt động (`12` submitted -> `5` crawled/`5-6` indexed), đã ping lại đủ `152` URL `HTTP 200`.
  - **GA4 (`30/11 - 06/12`):** Phát hiện SPA tracking gap (`1` user / `8` views chỉ ở `/murrplastik/*`, `0` Organic Search dù GSC có `13` clicks).
- **FIXED & VERIFIED LIVE (`07/12/2026`):** Sửa `src/utils/analytics.ts` (`function gtag(){ dataLayer.push(arguments); }` thay cho `...args` Array), thêm bootstrap vào `index.html`, thêm regression check trong [analytics_pii_guard.ts](file:///d:/T&TVina/protools/tests/analytics_pii_guard.ts), deploy `163` file FTPS, và xác nhận trình duyệt live bắn **`POST g/collect?tid=G-8WD0RV4Y1S&en=page_view -> HTTP 204`** trên `/` và `/san-pham/may-bom-keo-sp-982-ttpc-0298/` (`0` lỗi CSP/JS).
- **CHECKLIST SYNCED:** [PROTOOLS_SEARCH_AI_OPTIMIZATION_2026.md](file:///d:/T&TVina/protools/docs/seo-geo/PROTOOLS_SEARCH_AI_OPTIMIZATION_2026.md) cập nhật **`27 / 28` (`96.4%`)**, còn mốc nghiệm thu `T+28d`/`T+90d`. [GSC_BASELINE.csv](file:///d:/T&TVina/protools/docs/seo-geo/audit/GSC_BASELINE.csv) và [TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md](file:///d:/T&TVina/protools/docs/seo-geo/audit/TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md) đã ghi nối tiếp.

## Update 2026-12-07 14:42 - Commit `12ea9cc` & Next Dev Phase Deployed (`TASK-022`: `.htaccess` 301/410 Rescue, `TC-03`/`TC-04`, Live `TASK-002..004`)

- **GIT CHECKPOINT PUSHED:** `12ea9cc` (`25` files, `ba4c1be..12ea9cc` trên `origin/main`).
- **GSC/BING CRAWL HYGIENE RESCUE (`public/.htaccess` + `vec26-booth/index.html`):** Sửa `10` `.htm` sản phẩm đang bị `410`/`404`/`Duplicate` (`1041` HIOS CL-4000, `1063` Robot 3 trục, `1052` Samwon, `798` 500 Series, `1083` KEG-ZL, `1078` FHS-2129, `1051` XTB-20H, `1027`, `926`, `1050`) + `15` link danh mục về `301` chuẩn; chuyển `l9a8n7n5u9`, `-0`, `mau-chon-loc--` sang `410`; đặt `noindex` + redirect ở `/murrplastik/assets/3d/vec26-booth/` thay thế `403`.
- **GEO TECHNICAL GUIDES `TC-03` & `TC-04` LIVE:** Tạo [technicalGuides.ts](file:///d:/T&TVina/protools/src/data/technicalGuides.ts), [TechnicalGuide.tsx](file:///d:/T&TVina/protools/src/pages/TechnicalGuide.tsx), [DocumentCenter.tsx](file:///d:/T&TVina/protools/src/pages/DocumentCenter.tsx), [App.tsx](file:///d:/T&TVina/protools/src/App.tsx), [generate_static_snapshots.py](file:///d:/T&TVina/protools/generate_static_snapshots.py), [generate_sitemaps.py](file:///d:/T&TVina/protools/generate_sitemaps.py) (`154` URLs), [llms.txt](file:///d:/T&TVina/protools/public/llms.txt) & [llms-full.txt](file:///d:/T&TVina/protools/public/llms-full.txt).
- **VERIFIED LIVE (`169` FTPS files + `ec93ffe9`):** `301`/`410`/`200+noindex` live checks PASS; `TC-03` & `TC-04` live `200 OK`; IndexNow `154` URL `HTTP 200`; [verify_seo_geo_snapshots.py](file:///d:/T&TVina/protools/tests/verify_seo_geo_snapshots.py) & [verify_task021_live_security_and_seo.py](file:///d:/T&TVina/protools/tests/verify_task021_live_security_and_seo.py) PASS `154/154`; nghiệm thu live `TASK-002`/`003`/`004` (`390x844` sticky SKU `48px`, CSV `1.521`B / XLSX `7.556`B).

## Update 2026-12-07 15:05 - Commit `bc5f8d6` & Phase `TASK-023` Deployed (`Bing Site Explorer 99-Rule Rescue`, `TC-05` & `TC-06`, Sitemap `156`)

- **GIT CHECKPOINT PUSHED:** `bc5f8d6` (`18` files `TASK-022`, `12ea9cc..bc5f8d6` trên `origin/main`).
- **BING SITE EXPLORER FULL RESCUE (`public/.htaccess` + `REDIRECT_MAP.csv`):** Phân tích `384` URL từ `protools.com.vn_SiteExplorerUrls_12_7_2026.csv`, bổ sung **`99` rule mới** (`53` URL `.htm` sản phẩm đang bán thật, `.htm` quy về danh mục, gần `40` URL cũ không đuôi `.htm` khỏi lỗi SPA `200` trùng lặp, `410` rác `-733.htm`/`-.htm`/`-480`/`atoka-509`/`quen-mat-khau`/`tuyen-dung-384`), và vá `3` đích `1083`/`1063`/`1051`; đối chiếu `131/131` đích `301` khớp 100% `sitemap.xml` (`0` redirect loop).
- **GEO TECHNICAL GUIDES `TC-05` & `TC-06` LIVE:** Mở rộng [technicalGuides.ts](file:///d:/T&TVina/protools/src/data/technicalGuides.ts), [TechnicalGuide.tsx](file:///d:/T&TVina/protools/src/pages/TechnicalGuide.tsx), [DocumentCenter.tsx](file:///d:/T&TVina/protools/src/pages/DocumentCenter.tsx), [App.tsx](file:///d:/T&TVina/protools/src/App.tsx), [generate_static_snapshots.py](file:///d:/T&TVina/protools/generate_static_snapshots.py), [generate_sitemaps.py](file:///d:/T&TVina/protools/generate_sitemaps.py) (`156` URLs), [llms.txt](file:///d:/T&TVina/protools/public/llms.txt), [llms-full.txt](file:///d:/T&TVina/protools/public/llms-full.txt), [verify_seo_geo_snapshots.py](file:///d:/T&TVina/protools/tests/verify_seo_geo_snapshots.py), [verify_task021_live_security_and_seo.py](file:///d:/T&TVina/protools/tests/verify_task021_live_security_and_seo.py) & [task019_taxonomy_links_guard.ts](file:///d:/T&TVina/protools/tests/task019_taxonomy_links_guard.ts).
- **VERIFIED LIVE (`170` FTPS files + Backup `backups/task-023-20261207/`):** `pnpm lint`, `pnpm build`, 6/6 TSX suites PASS; `verify_task021_live_security_and_seo.py` PASS **`156/156` `200 OK`** (`122` SP / `179` MPN / `0` giá); `18/18` `301 -> 200` + `6/6` `410` + `TC-05`/`TC-06` live HTML PASS; IndexNow `156` URL -> **`HTTP 200`**.


## Update 2026-12-12 - Weekly Multi-Site Audit (GA4/Bing/GSC) & Conversion Upgrades (`TASK-024` + Cokhipro CRO/GA4/IndexNow)

- **FULL 6-DASHBOARD AUDIT COMPLETED (`04/12 - 11/12/2026`):**
  - `protools.com.vn`: GSC `14` clicks / `393` imp (7d), `40` clicks / `1,047` imp (28d), Indexed `143 -> 149`; GA4 `53` users / `57` sessions (`Organic Search` `11`, `AI Assistant` `3` @ `44s` avg), nhưng **`begin_rfq=3 -> generate_lead=0`**; Bing `389` Indexed, `33` imp (7d), IndexNow `474` submitted / `63` indexed.
  - `cokhipro.com.vn`: GSC **`75` clicks / `4,284` imp (`1.8%` CTR, pos `5.5`)**, GenAI **`16` clicks / `1,230` imp**; Bing **`23` clicks / `208` imp (`11.06%` CTR)** & **`80` AI Citations** (`58` ISO tolerance, `14` drill-tap), chưa bật IndexNow và `0` GA4 tracking.
- **`protools.com.vn` LEAD & TRACKING FIXES DEPLOYED (`backups/task-024-20261212/`):** Tạo [phoneValidation.ts](file:///d:/T&TVina/protools/src/utils/phoneValidation.ts) + cập nhật [CartQuote.tsx](file:///d:/T&TVina/protools/src/pages/CartQuote.tsx) & [submit_quote.php](file:///d:/T&TVina/protools/public/api/submit_quote.php) nhận `+84`, dấu chấm/gạch và số máy bàn B2B `02x` (11 số); sửa SKU mẫu BOM thật (`TTPC-0320`, `PVN5224`, `TTPC-0299`, `PVN1561`, `TTPC-0314`, `PVN1956`); bổ sung nút BOM + Zalo/Hotline trong empty-cart; gắn `trackContactClick` tại [ProductDetail.tsx](file:///d:/T&TVina/protools/src/pages/ProductDetail.tsx) & [Footer.tsx](file:///d:/T&TVina/protools/src/components/Footer.tsx); chuẩn hóa GA4 `page_view` trailing slash trong [App.tsx](file:///d:/T&TVina/protools/src/App.tsx) & CTR `/lien-he/`. `verify_seo_geo_snapshots.py`, `verify_task021_live_security_and_seo.py` (`156/156` `200`), live `submit_quote.php` `422` & IndexNow `HTTP 202` (`156` URLs) PASS.
- **`cokhipro.com.vn` GA4, INDEXNOW, SEO & CRO DEPLOYED (`backups/seo-cro-20261212/`):** Khởi tạo GA4 Property `569386185` (`G-QT33Z5NTP8`), kích hoạt PII-free telemetry + CSP `.htaccess`, bật IndexNow `c14e0851db0772e9601cb9fd62fcec72` (`HTTP 202` `33` URLs), `301 /tuyen-dung -> /hoat-dong`, sửa `Claude-Web` -> `Claude-User` + `Perplexity-User`, xóa sạch `hreflang` trong `sitemap.php`/`sitemap.xml`/HTML, sửa `$g/cm^3$` -> `g/cm³`, thêm `FAQPage` & thanh CTA `ToolQuoteCta` báo giá gia công CAD trên cả 4 trang công cụ kỹ thuật và nhận số máy bàn `02x` ở `Contact.tsx`. `33/33` sitemap URL `200 OK`, CSP/redirect checks PASS.

## Update 2026-12-12 23:10 - Chrome DevTools Lighthouse & CWV 100/100 Remediation (Both Sites)

- **`protools.com.vn` (`backups/lighthouse-fix-20261212/`, `168` FTPS files):**
  - Tạo [ard.json](file:///d:/T&TVina/protools/public/.well-known/ard.json) (`HTTP 200`, `Access-Control-Allow-Origin: *`), gắn `<link rel="ard">` trong [index.html](file:///d:/T&TVina/protools/index.html) + CORS header trong [.htaccess](file:///d:/T&TVina/protools/public/.htaccess).
  - Sửa độ tương phản `text-slate-400 -> text-slate-600`, thêm `aria-label` cho ô nhập số lượng và chuẩn hóa `<h2>`/`<h3>` trên [Home.tsx](file:///d:/T&TVina/protools/src/pages/Home.tsx), [ProductDetail.tsx](file:///d:/T&TVina/protools/src/pages/ProductDetail.tsx), [CartQuote.tsx](file:///d:/T&TVina/protools/src/pages/CartQuote.tsx).
  - **Kết quả đo lại live (`chrome-devtools` MCP):** `/` Mobile `100/100/100/100` (`0` failed); `/gio-bao-gia/` A11y `100`, BP `100`, Agentic `100`; `/san-pham/may-bom-keo-tu-dong-983a-ttpc-0299/` A11y `88 -> 100`, Agentic `50 -> 81` (còn duy nhất `CLS 0.411` khi lazy chunk `ProductDetail` thay static snapshot); `verify_task021_live_security_and_seo.py` PASS `156/156`.
- **`cokhipro.com.vn` (`backups/seo-cro-20261212/`, `86` FTPS files):**
  - Bỏ tách `media="print"` của Beasties trong [optimize_home_ssr.mjs](file:///d:/T&TVina/cokhipro/scripts/optimize_home_ssr.mjs) và đổi `font-display: optional` ở [index.css](file:///d:/T&TVina/cokhipro/src/index.css) -> **CLS `/` giảm từ `0.104` xuống `0.00`**, **LCP `313 ms`**.
  - Sửa `label-content-name-mismatch` ở [Layout.tsx](file:///d:/T&TVina/cokhipro/src/components/Layout.tsx), sửa tương phản WCAG AA (`bg-sky-700`, `text-slate-600`/`700`, `text-sky-700`/`800`, `text-emerald-800`), sửa heading và chuỗi `$d$`/`$P$`/`$D_1$` trên [ToolQuoteCta.tsx](file:///d:/T&TVina/cokhipro/src/components/ToolQuoteCta.tsx), [IsoToleranceCalculator.tsx](file:///d:/T&TVina/cokhipro/src/components/IsoToleranceCalculator.tsx), [DrillTapCalculator.tsx](file:///d:/T&TVina/cokhipro/src/components/DrillTapCalculator.tsx), [DrillTapToolPage.tsx](file:///d:/T&TVina/cokhipro/src/pages/DrillTapToolPage.tsx) và [Contact.tsx](file:///d:/T&TVina/cokhipro/src/pages/Contact.tsx).
  - **Kết quả đo lại live (`chrome-devtools` MCP):** `/` Mobile & Desktop `100/100/100/100` (`0` failed), `/cong-cu/bang-tra-dung-sai-lap-ghep-iso` `100/100/100/100` (`0` failed), `/cong-cu/bang-tra-mui-khoan-va-taro` `100/100/100/100` (`0` failed), `/lien-he` `100/100/100/100` (`0` failed).

## Update 2026-12-16 - Murrplastik Energy Chain Configurator & 41-Series OrderKey Explorer (/xich-nhua/) (local only)

- **Built & Wired**: Added lazy-loaded `/xich-nhua/` configurator (`src/pages/MpChainConfigurator.tsx`, `41.5 KB` gzip chunk) modeled after `mympchain.com` with Mode A (10-step ChainBuilder) and Mode B (6-step cascading OrderKey Builder + 41-series comparison table), backed by `public/data/mp_chain_catalog.json` (`41` Murrplastik series, `21,704` OrderKey combinations via `scripts/build_mp_chain_catalog.py`), pure calculation/collision engine (`src/utils/mpChainEngine.ts`), Hanoi warehouse live stock bridge (`src/data/mpChainWarehouseMap.ts` for `MP 420 / 560 / 800`), interactive 2D CAD cavity editor (`ChainCrossSection2D.tsx`), 2D kinematic stroke diagram (`ChainStrokeDiagram2D.tsx`), A4 print/PDF datasheet (`ChainPrintReport.tsx`), 7-language i18n (`src/i18n/locales/*.json`), Header Digital Toolbox link, SEO/GSC static snapshot (`dist/xich-nhua/index.html`), `sitemap.xml` (`157` URLs), `llms.txt` / `llms-full.txt` / `ai-manifest.json`, and static-dir PHP execution block in `public/.htaccess`.
- **VERIFIED LOCAL**: `pnpm lint` (`0` errors), `npx tsx tests/mp_chain_engine.ts` (`6/6 PASS`, matching `MP 20` `0202 02 050 075 0 0 315` benchmark), `tests/catalog_search.ts` & `tests/murrplastik_mpn_sync_guard.ts` PASS, `pnpm build` clean, `tests/verify_seo_geo_snapshots.py` PASS (`157` sitemap URLs + `/xich-nhua/` canonical), and live browser E2E verification on `http://127.0.0.1:4173/xich-nhua/` (`0` console/page errors on 1440px Desktop & 375px Mobile). No production FTPS deployment performed yet.

## Update 2026-12-16 (Chrome DevTools Lighthouse & CWV Pass on /xich-nhua/)

- **Fixed**: Updated [`src/App.tsx`](file:///d:/T&TVina/protools/src/App.tsx) (`<React.Suspense fallback>` `min-h-[100dvh]`) and [`src/pages/MpChainConfigurator.tsx`](file:///d:/T&TVina/protools/src/pages/MpChainConfigurator.tsx) (full-height hero/workspace loading skeleton + `text-slate-600` contrast upgrade), rebuilt (`pnpm build`) and verified `tests/verify_seo_geo_snapshots.py` PASS (`157` sitemap URLs).
- **VERIFIED (Chrome DevTools MCP on `http://localhost:4173/xich-nhua/`)**:
  - **Desktop Lighthouse**: Accessibility `100`, Best Practices `100`, SEO `100`, Agentic Browsing `100` (`58` passed, `0` failed).
  - **Mobile Lighthouse**: Accessibility `100`, Best Practices `100`, SEO `100`, Agentic Browsing `100` (`58` passed, `0` failed).
  - **Performance Trace (CWV)**: LCP `525 ms` (TTFB `4 ms`), CLS `0.00` (down from `0.41`). Console errors: `0`.

## Update 2026-12-16 (User Review Fixes on /xich-nhua/, Configurators & Footer)

- **Updated**: Replaced `Murrplastik Germany` with `Murrplastik Official Partner` in [`src/pages/MpChainConfigurator.tsx`](file:///d:/T&TVina/protools/src/pages/MpChainConfigurator.tsx); removed `Sẵn kho HN` badge in telemetry summary bar; normalized all `<select>` boxes across `MpChainConfigurator.tsx`, `OrderKeyExplorer.tsx`, and `ChainCrossSection2D.tsx` using [`src/components/mp-chain/ChainSelect.tsx`](file:///d:/T&TVina/protools/src/components/mp-chain/ChainSelect.tsx) (`appearance-none py-2.5 leading-5 truncate`); stripped all VND prices from Step 10 BOM table, CSV export, Quote Cart handoff, and [`src/components/mp-chain/ChainPrintReport.tsx`](file:///d:/T&TVina/protools/src/components/mp-chain/ChainPrintReport.tsx); unified footer CTA typography in [`src/components/Footer.tsx`](file:///d:/T&TVina/protools/src/components/Footer.tsx); added [`src/components/RelatedConfiguratorsBar.tsx`](file:///d:/T&TVina/protools/src/components/RelatedConfiguratorsBar.tsx) across `RobotConfigurator.tsx`, `KdlConfigurator.tsx`, `KdpConfigurator.tsx`, and `MpChainConfigurator.tsx`.
- **VERIFIED**: `pnpm lint`, `tests/mp_chain_engine.ts` (`6/6`), `pnpm build`, `tests/verify_seo_geo_snapshots.py` (`157` sitemap URLs), and Chrome DevTools Desktop inspection + Lighthouse (`100/100/100/100`, `58/58` audits passed) on `http://localhost:4173/xich-nhua/`.

## Update 2026-12-16 (Production Release — /xich-nhua/ Configurator, Cross-Tool Links & Footer i18n)

- **Fixed & Built**: Added `footer.btn_docs` across all 7 locale JSON files (`vi`, `en`, `de`, `zh-CN`, `ko`, `ja`, `th`) in [`src/components/Footer.tsx`](file:///d:/T&TVina/protools/src/components/Footer.tsx) (`Technical Documents & Guides` in English mode). Ran `pnpm lint` (`0` errors), `npx tsx tests/mp_chain_engine.ts` (`6/6 PASS`), `pnpm build`, and `tests/verify_seo_geo_snapshots.py` (`PASS`, `157` sitemap URLs).
- **Deployed via FTPS (`PROT P`, scoped SPA + snapshots + `.htaccess`)**: Backed up live root files to `backups/prod-xich-nhua-20261216-112346/`; uploaded `174` scoped files (`152` uploaded, `22` matching assets skipped) without touching `/admincp/`, `/office/`, `/kho/`, `/api/`, or `/murrplastik/`; locked `/public_html/.htaccess` to `CHMOD 444`.
- **VERIFIED LIVE (`https://protools.com.vn/`)**:
  - HTTPS checks PASS: `/`, `/xich-nhua/`, `/kdl/`, `/kdp/`, `/robot-dresspack/`, `/san-pham/`, `/murrplastik/`, `/admincp/login.php` all `200 OK`; `/data/mp_chain_catalog.json` `200 OK` (`41` series, `21,704` combinations); `/sitemap.xml` `200 OK` (`157` URLs); `/.htaccess`, `/office/config.php`, `/kho/wms_secrets.local.php`, `/api/db_config.local.php`, `/xich-nhua/probe.php` all `403 Forbidden`.
  - Chrome DevTools Live Audit (`https://protools.com.vn/xich-nhua/`): Desktop Lighthouse `100 / 100 / 100 / 100` (Accessibility, Best Practices, SEO, Agentic Browsing — `56/56` passed, `0` failed), `0` console errors, English footer button & Linh Nam address verified live.
