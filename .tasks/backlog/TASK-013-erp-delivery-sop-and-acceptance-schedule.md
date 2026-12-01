# TASK-013: Chuẩn hóa chu kỳ dev/QA và lịch nghiệm thu ERP

* **Trạng thái:** Đã đóng gói SOP local; lịch dưới đây là đề xuất, chưa xác nhận lịch rảnh của nhân sự/thiết bị/staging.
* **Loại:** Quy trình vận hành và điều phối acceptance; không tạo phase code mới cho WMS.
* **Nguồn:** `.project/operations/erp-delivery-sop.md`, `.project/snapshot.md`, `specs/001-production-tool-crib/`, `specs/002-wms-batch-sapo-handover/`, TASK-002/003/004, Git log và working tree hiện tại.

## Bằng chứng về việc lặp

- WMS-015–023 và D005 lặp chu trình regression → patch → suite liên quan → append-only evidence.
- WMS-009/010 và T032/T039–T041 nhắc lại ranh giới giữa local PASS và staging/role/device/production acceptance.
- TASK-002/003 lặp blocker dữ liệu SKU authoritative; TASK-004 lặp nhu cầu xác minh workbook/download/print/browser.
- Checkout hiện có nhiều change set đồng thời; mỗi thay đổi cần module/task owner và file/test trace trước khi gộp hoặc phát hành.

## Lịch đề xuất 10 ngày làm việc

**Khung thời gian:** 2026-11-30 đến 2026-12-11, giờ địa phương Asia/Bangkok. Đây là target plan, không phải xác nhận nguồn lực. Nếu dependency chưa sẵn sàng, đánh dấu `BLOCKED-DATA` hoặc `BLOCKED-ENVIRONMENT`, giữ phạm vi an toàn và trình lại tại lần review thứ Sáu; không thay bằng fixture để tuyên bố acceptance thật.

| Ngày | Owner-role | Task và đầu vào | Exit criteria / evidence |
|---|---|---|---|
| 30/11, D1 | PM + Dev + QA | Lập manifest cho working tree hiện tại; nhóm committed/modified/untracked theo WMS, Tool Crib, Sales/RFQ, release/docs. Không reset/clean. | Mọi file thuộc change set có module, task, test/evidence hoặc được đánh dấu orphan để review. Snapshot ghi đúng checkout state. |
| 01/12, D2 | QA + Dev + SO | D005 browser/API retry trên môi trường QA cô lập có PHP/MariaDB; thử response mất sau commit, retry còn hạn, hết hạn, token thiếu/đã dùng, đồng hồ workstation lệch. Local suites đã PASS, không lặp lại như bằng chứng live. | Browser/API log, role, backend/version, result 409/valid replay, không tạo checkout trùng. Nếu không có môi trường, ghi blocker và không chuyển kết quả local thành acceptance. |
| 02/12, D3 | BA Sales + Data owner | TASK-002: lấy danh sách SKU và nguồn authoritative cho material/coating/HRC/flute count; ghi nguồn, version, mã SKU. | Mapping có nguồn và người xác nhận. Không có nguồn thì giữ facet ẩn, đặt `BLOCKED-DATA`. |
| 03/12, D4 | BA + Dev + QA | TASK-003: đối chiếu dimension typed D/d/l/L/R cho các họ SKU theo tài liệu hãng; kiểm tra cột, biến thể, viewport hẹp bằng browser. | Mỗi giá trị có nguồn; test grid pass; không tự suy diễn từ free text. |
| 04/12, D5 | QA Sales | TASK-004: mở workbook mới nhất trong Excel/LibreOffice; thử browser download, print/save PDF; kiểm tra CSV formula safety. Dùng fixture/khách hàng giả lập. | Không lỗi sửa workbook; đúng variant/spec/numeric quantity; download/print thành công; không gửi RFQ thật hay ghi DB production. |
| 07/12, D6 | QA + Warehouse lead | T032/T033: chuẩn bị 30 hộp, nhãn thật, scanner và iPhone/Android; thống nhất người đọc và form kết quả. | Danh sách mẫu/thiết bị, quyền test, checklist và camera/browser sẵn sàng. Nếu thiếu mẫu hoặc người thì chuyển lịch, không ghi số liệu giả. |
| 08/12, D7 | QA + Warehouse + CNC lead | Chạy protocol ít nhất 300 reads trên 30 hộp; phân loại đúng/sai/timeout/nhầm mã hợp lệ, thực hiện check-in/out có giám sát nếu được cho phép. | Có log theo từng lượt, đối chiếu vật lý và kết luận theo ngưỡng trong spec; không tự nới threshold. |
| 09/12, D8 | Ops + SO + QA | WMS-010: staging cô lập, xác nhận backup, restore, checksum, smoke test, rollback và owner. Không lấy production làm fixture. | Biên bản trước/sau, checksum, phiên bản runtime/schema, kết quả restore/rollback; nếu fail thì dừng WMS-009. |
| 10/12, D9 | BA + Warehouse/Accounting + Sapo owner + QA | WMS-009 sau WMS-010: role/session thật và Sapo sandbox/test target được ủy quyền; đối chiếu SKU, số lượng, giá, PON/PCN/PRN và idempotency. | Kết quả theo từng role; source/target, mã test, số bản ghi trước/sau và kết quả reconcile; không ghi production. |
| 11/12, D10 | PM + CTO + SO + QA + Ops | Tổng hợp blocker/decision; review checklist T037/release và từng evidence, đóng local tasks đủ điều kiện, chuyển các gate còn thiếu sang lịch tiếp theo. | Không còn high/critical finding chưa có owner; có quyết định release/no-release, rollback owner và append-only status. Không release nếu gate chưa đạt. |

## Checkpoint định kỳ

- Automation hiện có chạy thứ Sáu 09:00 địa phương; dùng checkpoint 04/12 và 11/12 để xem plan, blocker và bằng chứng. Lịch automation không tự chạy test thiết bị, staging, Sapo hoặc release.
- Mỗi checkpoint phải cập nhật: tiến độ/ngày, trạng thái local hay operational, bằng chứng mới, task bị chặn và đúng ba ưu tiên tiếp theo.

## Rủi ro và quyết định cần chốt trước từng gate

- **D2:** có môi trường browser/API/PHP/MariaDB QA tách biệt không? Cần xác nhận trước khi book D2.
- **D3–D5:** BA/Data owner có dữ liệu hãng và workbook mới nhất; nếu không có, D3/D4 blocked, D5 có thể chạy độc lập.
- **D6–D7:** cần 30 hộp, nhãn và thiết bị thật cùng người kho/CNC; không chạy bằng ảnh/test fixture thay thế.
- **D8–D9:** cần staging, backup/restore owner và Sapo target được ủy quyền; WMS-009 phụ thuộc pass WMS-010.
- **D10:** chỉ người có thẩm quyền mới quyết định release. Lịch này không tự cấp quyền production hay DB.

## Tiêu chí hoàn tất TASK-013

- SOP được lưu ở `.project/operations/erp-delivery-sop.md` và automation tuần trỏ đến SOP/kế hoạch này.
- Checkpoint thứ Sáu có đối chiếu task/evidence/dirty changes, không suy diễn deploy.
- Kết quả 10 ngày được ghi theo từng gate; cổng không chạy được giữ `CHƯA XÁC MINH` với blocker/owner rõ.

## Update 2026-11-30 - Automation checkpoint

- **ĐÃ XÁC MINH:** Automation `Báo cáo tuần ERP nội bộ T&T Vina` đã được cập nhật qua Codex automation tool, vẫn ACTIVE vào thứ Sáu 09:00 giờ địa phương. Prompt mới đọc SOP/TASK-013, rà mẫu lặp 30 ngày và báo tiến độ theo ngày/owner/evidence; automation chỉ đọc/báo cáo, không chạy staging, Sapo, DB hay release.
- **CHƯA XÁC MINH:** Ngày/nguồn lực cho các gate D2–D10 chưa được nhân sự, warehouse, staging owner hoặc Sapo owner xác nhận. Calendar dates trong bảng là target đề xuất.

## Update 2026-12-01 - D2/D3 checkpoint

- **D2 BLOCKED-ENVIRONMENT:** Không có MariaDB QA cô lập khả dụng tại `127.0.0.1:33316`; probe trước đó không thấy listener và HTTP loopback bị OS từ chối. Không chạy `tests/production_mariadb.php`: harness xóa các bảng `tt_*` trong database kiểm thử cố định trước khi seed. Local domain/recovery suites không thay thế browser/API/MariaDB acceptance.
- **D3 pre-check ĐÃ XÁC MINH LOCAL:** Read-only inventory cho thấy 122 sản phẩm, 297 biến thể, 0/122 sản phẩm có typed technical facets; 7/297 biến thể có typed dimensions (`d=4 mm`, `L=40/80 mm`) trong một họ HHB.
- **D3 BLOCKED-DATA:** Checkout hiện chưa cung cấp catalog hãng có revision/vị trí kiểm chứng và người BA/Data xác nhận. Không thêm field values hoặc thay đổi code sản phẩm chỉ dựa trên free text. Biểu mẫu đầu vào ở `.project/data/catalog-source-mapping-intake.md`; TASK-002/003 vẫn mở.
- **CHƯA XÁC MINH:** Không có browser/mobile acceptance, API/MariaDB acceptance hoặc deployment trong checkpoint này.

## Update 2026-12-01 - D5 local workbook check (pulled forward)

- **ĐÃ XÁC MINH LOCAL:** `pnpm exec tsx tests/rfq_export.ts` passed; Microsoft Excel Desktop opened the current synthetic XLSX from the checkout without showing a repair prompt. Visible cells included the RFQ reference, company tax/hotline, demo customer, SKU, quantity and selected-variant specifications.
- **CHƯA XÁC MINH:** Browser download and print/save PDF acceptance remain open, so D5 is partial and not passed. No RFQ was submitted and no DB/deployment action occurred. The temporary fixture was closed and removed.

## Update 2026-12-01 - D5 browser attempt and RFQ contract fix

- **ĐÃ XÁC MINH DEV:** Tightened RFQ response acceptance to require JSON `success === true`; automated tests and TypeScript lint pass.
- **BLOCKED-ENVIRONMENT:** Local Vite page could not be opened by the in-app browser. Vite logged `ready`, but no TCP listener was visible on port 3000, PowerShell's loopback request returned a socket-permission error, and browser navigation timed out.
- **NEXT GATE:** Retry XLSX download and print/save PDF only when a browser-reachable isolated local/QA server is available. Keep TEST-05 Planned; no real RFQ, DB write or deployment.

## Bổ sung 2026-12-01 - D5 browser loopback follow-up

- **ĐÃ XÁC MINH LOCAL:** Vite chạy loopback bằng quyền đầy đủ và trang tải được trong in-app browser ở cổng 3000.
- **CHƯA XÁC MINH:** Giỏ đang có sẵn hiển thị 3 dòng; không bấm export/in hoặc sửa dữ liệu. Cổng 3001 timeout. D5 vẫn partial; TEST-05 Planned.

## Bổ sung 2026-12-01 - D5 isolated fixture outcome

- **ĐÃ XÁC MINH LOCAL:** Temporary fixture rendered a synthetic `QA-RFQ-ONLY` line in browser; lint and focused RFQ suites passed. The fixture and local server were removed/stopped after inspection.
- **CHƯA XÁC MINH:** PDF action did not show print UI/PDF; XLSX action was not triggered because a workspace download destination could not be set. Keep D5 partial and TEST-05 Planned; no RFQ, DB or production action.

## Update 2026-12-01 - D1 inventory and next scheduled gate

- **ĐÃ XÁC MINH LOCAL:** Created `.project/operations/checkout-change-manifest-2026-12-01.md`; it records branch/HEAD and 129 status entries grouped by path without resetting or staging the shared checkout.
- **CHƯA XÁC MINH:** D1 exit is partial: per-file ownership, task/evidence assignment and release readiness remain unknown for groups in the manifest. D5 remains partial; the desktop-browser path was stopped after a CUA window/screenshot mismatch.
- **NEXT GATE:** D2 is next by the proposed schedule, but remains BLOCKED-ENVIRONMENT until an isolated PHP/MariaDB QA target is identified. D3 remains BLOCKED-DATA pending versioned manufacturer sources and a BA/Data confirmer. Do not run the destructive MariaDB harness or advance to staging/Sapo without their prerequisites.

## Bổ sung 2026-12-01 - D1 routing review

- **ĐÃ XÁC MINH LOCAL:** CTO/BA, Dev/SO và QA review song song; manifest supplement nối các mục triage với diff, module, task/test hiện có hoặc PM/security review. QA xác nhận 129 mục chụp ban đầu khớp Git status khi loại manifest được tạo sau đó.
- **D1 INVENTORY HOÀN TẤT:** Đạt tiêu chí phân tuyến change set cho snapshot hiện tại. Owner/authorship, approval và merge/release readiness không được suy ra; mọi sửa đổi tiếp theo cần chụp Git status mới.
- **NEXT:** D2 vẫn blocked do thiếu QA PHP/MariaDB cô lập; không chạy script reset bảng. D3 vẫn chờ nguồn catalog hãng và BA/Data confirmer. D5/TEST-05 vẫn partial.
- **ĐÃ XÁC MINH LOCAL:** Chạy `node tests/cnc_import_draft_contract.mjs` đạt 3,120 dòng parsed, unique code, allowed status/location và self-checkout disabled. Script chỉ đọc/parse draft; không thực thi SQL, không nhập database hay xác nhận physical inventory.

## Bổ sung 2026-12-01 - D2 harness hardening và QA probe

- **DEV LOCAL:** MariaDB harness yêu cầu opt-in reset, schema `protools_qa_*`, test user, datadir scratch riêng và kiểm tra `@@datadir`/port/schema trước reset; bổ sung ca D005 scan replay, token hết hạn/thiếu/đã dùng và self-checkout không trùng movement/audit.
- **ĐÃ XÁC MINH LOCAL:** PHP lint; fail-closed khi thiếu opt-in; từ chối `C:\xampp\mysql\data` trước kết nối; SQLite domain PASS 118; mocked recovery PASS 65.
- **BLOCKED-ENVIRONMENT:** MariaDB 10.6.23 mới khởi tạo trong datadir riêng nhưng sandbox chặn listener inspection và TCP `10013`; không chạy MariaDB suite/API/browser. QA process và datadir tạm đã được dừng/xóa. D2 chưa đạt exit criteria.
- **CHỐT AN TOÀN:** Harness còn yêu cầu `@@bind_address=127.0.0.1` trước khi reset fixture.

## Bổ sung 2026-12-01 - D2 local HTTP lost-response proof

- **ĐÃ XÁC MINH LOCAL:** Node runner `tests/production_d005_http_test.mjs` PASS 18 trên PHP loopback/SQLite fixture riêng. TCP proxy xác nhận API trả 200 sau commit rồi ngắt phản hồi phía client; replay cùng key trả cùng token/kết quả và không tăng scan, request, movement hoặc audit. Payload khác dưới cùng key trả 409.
- **CHƯA XÁC MINH:** MariaDB harness vẫn chưa chạy do sandbox chặn loopback DB listener; browser thật, role/device, hosting/production vẫn chưa nghiệm thu. D2 vẫn blocked ở cổng MariaDB/API tích hợp, không xem test SQLite này là thay thế.
- **NEXT:** Cung cấp datadir/schema/tài khoản QA MariaDB tách biệt có thể truy cập từ test runner; sau đó chạy matrix `tests/production_mariadb.php` và lưu identity/runtime/log bằng chứng. Giữ deployment/production gate đóng đến khi D2 nghiệm thu.

## Bổ sung 2026-12-01 - D2 Python HTTP verification

- **ĐÃ XÁC MINH LOCAL:** `tests/production_http_test.py` PASS 27 trên PHP loopback và SQLite QA fixture mới, bằng interpreter Graphify trong `.graphify_python`. Test bao gồm session/CSRF/role boundary và response loss sau commit rồi retry cùng idempotency key.
- **CHƯA XÁC MINH:** Kết quả không đóng cổng MariaDB/API tích hợp, browser thật, tài khoản/thiết bị, hosting hoặc production. Cổng D2 vẫn phụ thuộc MariaDB QA có identity/reset boundary đã duyệt.

## Bổ sung 2026-12-01 - D2 MariaDB service PASS

- **ĐÃ XÁC MINH LOCAL:** `tests/production_mariadb.php` PASS với MariaDB 10.6.23, datadir QA ngẫu nhiên, schema `protools_qa_*`, runner user scoped và bind loopback. Identity check khớp trước reset; D005 token/deadline replay, invalid replay 409, single movement/audit, search, migration-twice và WIP boundary đều qua.
- **CLEANUP:** Dừng đúng MariaDB PID và xoá datadir/log/bootstrap của lượt chạy. Existing XAMPP/portable datadirs remained untouched.
- **CHƯA XÁC MINH:** PHP API/browser qua MariaDB, race, vai trò trên account thật, thiết bị, hosting/production. Giữ D2 gate mở.

## Final local rerun after router/account hardening - 2026-12-01

- **PASS 42:** `protools_qa_http_a4129b4d12ac`, `127.0.0.1:55914`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`; app `CURRENT_USER()` khớp với PHP và CLI, exact grants chỉ gồm USAGE toàn cục và DML trong schema QA. Scan, movement, audit, request đều bằng 1 và returned movement ID được xác nhận.
- Router fail-closed khi thiếu marker và kiểm tra lại identity cho từng Office API/page; runner chỉ cleanup directory do lượt hiện tại sở hữu sau khi xác nhận đúng service đã dừng.
- Hai lượt preflight không đạt do alias SQL chưa gửi API request và đã cleanup; alias đã sửa trước PASS cuối.
- **REMAINS OPEN:** Multi-worker race, UI/browser retry/clock-skew, real accounts/devices, MariaDB 10.6 PHP/API, hosting và production.

## Final exact-grant pass - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** Runner PASS 42 trên `protools_qa_http_26c9fc2791b9`, port `53233`, PHP 8.2.35/MariaDB 10.4.32-MariaDB. Parser so grant của PHP/CLI cùng `CURRENT_USER()` và loại trừ quyền/suffix vượt quá global USAGE + schema DML.
- **CLEANUP:** Exact services stopped and ownership-checked QA directories removed. If shutdown cannot be confirmed on a future run, QA paths are preserved and reported.
- **REMAINS OPEN:** Browser UI/clock-skew, multi-worker race, MariaDB 10.6 PHP/API, actual employee/device roles and all hosting/production gates.

## Cleanup fail-closed regression - 2026-12-01

- **PASS 42:** `protools_qa_http_529fc612db9a`, port `51214`, PHP 8.2.35/MariaDB 10.4.32-MariaDB. Runner now returns failure and preserves/report paths if exact process shutdown is not confirmed; normal shutdown and cleanup passed.
- **REMAINS OPEN:** Target MariaDB 10.6 PHP/API, browser UI and workstation clock-skew, multi-worker race, real accounts/devices, hosting and production.

## D005 serial PHP API + MariaDB subgate - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** Runner `tests/run_production_d005_mariadb_http.ps1` PASS 42 trên MariaDB 10.4.32-MariaDB/PHP 8.2.35, schema QA ngẫu nhiên `protools_qa_http_0f1867380eac`, loopback `127.0.0.1:51601`. App user bị giới hạn SELECT/INSERT/UPDATE/DELETE; fixture chỉ seed schema mới rỗng.
- **BẰNG CHỨNG:** Commit-then-reset/replay của scan-create và checkout, kết quả khớp; operation-scope scan/movement/audit/request mỗi loại đúng 1; missing/expired/consumed/conflict đều 409; kiểm tra synthetic guest/CNC/Warehouse/Inspector/Admin.
- **CLEANUP:** Datadir/schema, credentials, QA config/log/session/rate-limit, PHP server và MariaDB instance được xóa/dừng theo đúng run ID. Dữ liệu/host production không tham gia.
- **CỔNG CÒN MỞ:** Cần kiểm thử race bằng PHP multi-worker thật, retry UI/browser và clock-skew, quyền account nhân viên thật trên thiết bị, PHP/API với MariaDB 10.6, sau đó mới xem xét hosting/production. Không kết luận D2 đã đóng.

## Hiệu chỉnh D2 - race API hai PHP process trên MariaDB 10.6.23 - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** PASS 49 với PHP 8.2.35/MariaDB 10.6.23-MariaDB, schema `protools_qa_http_3678b44a5a6a`, DB port 55857. Identity datadir/port/bind/version được kiểm trước DDL.
- **ĐÃ XÁC MINH LOCAL:** Hai PID PHP `17168,24120` đồng bộ tại QA latch; hai session CNC dùng scan token chung và hai idempotency key riêng tạo đúng một HTTP 200/một 409. Có một scan consumed, một movement, một audit, một request thuộc key thắng; key thua không ghi request; tool 2 `total_uses=1`.
- **ĐÃ XÁC MINH LOCAL:** `tests/production_recovery.mjs` PASS 67 với mô phỏng workstation clock-skew ±24 giờ qua Node VM; đây không phải browser acceptance.
- **CLEANUP:** Run-scoped datadir/schema/credentials/log/config/session/rate-limit/latch và đúng process PHP/MariaDB đã dọn; datadir `scratch/mariadb-data` không dùng.
- **HIỆU CHỈNH:** Bằng chứng local đóng các mục PHP/API MariaDB 10.6 và race hai process ở mức QA fixture. D2 vẫn mở cho browser retry/clock-skew thật, role/thiết bị nhân viên thật và hosting/production.
- **NEXT:** Kiểm tra luồng retry bằng browser trên QA cô lập có PHP/MariaDB; không dùng kết quả Node VM thay nghiệm thu browser.

## Hiệu chỉnh D2 - browser retry và clock-skew local - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** `tests/run_production_d005_mariadb_http.ps1 -RunBrowser` PASS 49 PHP HTTP/API + race checks và PASS 43 Chromium checks với PHP `8.2.35`, MariaDB `10.6.23-MariaDB`, schema QA ngẫu nhiên `protools_qa_http_1b801935d117`, port DB `58588`, bind `127.0.0.1`.
- **BẰNG CHỨNG UI:** Hai phiên browser synthetic CNC, `Date` lệch `+24h` và `-24h`, vào Office login/workbench thật. Proxy trả 502 sau khi scan-create đã commit; UI giữ trạng thái chưa xác nhận và hiện nút retry rõ ràng. Retry dùng đúng request body và Idempotency-Key; token/hạn tuyệt đối giữ nguyên, thời gian còn lại được tính lại hợp lệ.
- **BẤT BIẾN DB:** Mỗi lượt chỉ có một scan, checkout request, movement đang mở và audit; `total_uses=1`, vị trí `CNC_SHOP`. API/race matrix vẫn xác nhận cạnh tranh trả một 200/một 409 và không ghi trùng.
- **GIỚI HẠN:** Scanner được stub bằng dữ liệu synthetic; chưa test camera/OCR hoặc thiết bị thật. 502 được chèn bởi loopback proxy để ép app-visible uncertainty vì Chromium có thể tự lặp POST sau reset TCP; reset kết nối thực được kiểm trong API gate riêng. Không phải hosting/production acceptance.
- **CLEANUP:** Run root/schema/datadir, Chrome profile, PHP session/rate-limit biến mất sau lượt; port `58588` đóng. Windows policy chặn truy vấn command line tiến trình, nên không dùng kết quả đó làm bằng chứng PID vắng mặt. Không dùng hoặc xóa datadir có sẵn.
- **TRẠNG THÁI:** Cổng local browser retry/clock-skew D2 đã qua; D2 tổng thể vẫn mở cho employee/device, camera/OCR, hosting/production và quyết định phát hành.
