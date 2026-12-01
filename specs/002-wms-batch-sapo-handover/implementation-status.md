# Implementation status: WMS batch receiving and Sapo handover

Updated: 2026-11-27

## Current local code

- The local `/kho/` implementation includes batch preview/create, grouped SKU allocation, receiving updates, accounting-cost approval, item verification, Sapo export, and PON/PCN/PRN result recording in `public/kho/api.php`; supporting policy and data helpers are in `public/kho/wms_batch_service.php`.
- The application uses its JSON data files for this workflow. It does not automatically write receipts or stock ledger rows to the `/office/` MariaDB schema. This follows [ADR-20261111-wms-office-sapo-separation.md](../../.project/decisions/ADR-20261111-wms-office-sapo-separation.md).
- The `/kho/` source files were previously excluded by the broad `public/kho/` ignore rule. A reviewed source allowlist now exposes only the PHP application and `.htaccess`; data, backups, uploads, and runtime secrets remain ignored.

## Fixes and verification in this change

- `wms_recompute_batch_lifecycle()` previously marked a batch `INSPECTED_VERIFIED` and `COMPLETED` when every line was merely checked. It now stays `IN_INSPECTION` / `IN_PROGRESS` until item handover verification passes.
- `wms_filter_db_for_user()` previously retained `customs_taxable_unit_vnd` in the WAREHOUSE view. It now removes that value alongside accounting fields; ACCOUNTANT retains access.
- `tests/wms_batch_service.php` passes 24 assertions against synthetic records: sandbox path separation, protected cost projections, batch state transitions, shortage blocking, CSV formula defense, raw-row parsing, idempotency persistence, and append-only audit logging.
- PHP syntax checks pass for `public/kho/api.php`, `public/kho/wms_batch_service.php`, `public/office/production_service.php`, and `public/office/index.php`.

## CNC reconciliation approval

- User confirmation received 2026-11-27: Chị Điệp has approved the CNC reconciliation. The approval gate recorded in `specs/001-production-tool-crib/vi/doi-soat-danh-muc-excel.md` is therefore resolved.
- The draft import remains a separate data operation. This development run has not executed it against production.

## Still unverified

- Endpoint-level sandbox tests and a full preview-to-export-to-import roundtrip remain open (`WMS-005` through `WMS-007`).
- Hosting PHP/runtime, production role sessions, actual Sapo import results, device/warehouse acceptance, and release rollback remain open (`WMS-008` through `WMS-010`). No production deployment, migration, or write is evidenced here.

## Cập nhật 2026-11-27 - Xác thực bản nháp CNC đã duyệt

- `node tests/cnc_import_draft_contract.mjs` -> PASS 3.120 dòng: mã cá thể không trùng theo collation không phân biệt hoa/thường, trạng thái/vị trí thuộc enum cho phép, `self_checkout_enabled = 0`; không in giá trị từng dòng.
- Không chạy được import vào MariaDB local trong sandbox: Windows từ chối TCP loopback (`10013`) và named pipe (`Access is denied`). Hai fixture server đã dừng và thư mục scratch đã dọn; SQL nháp không được thực thi.
- Không có lệnh hoặc kết nối nào tới database production.

## Cập nhật 2026-11-27 - Kiểm thử API WMS và roundtrip Sapo giả lập

- node tests/wms_api_sandbox.mjs -> PASS 150 assertions qua PHP-CGI 8.0.30. Harness sao chép riêng api.php và wms_batch_service.php vào thư mục tạm, tạo dữ liệu tổng hợp, và chỉ gọi sandbox=1; kiểm tra role WAREHOUSE/ACCOUNTANT/APPROVER, CSRF, preview/create, trùng chứng từ, idempotency replay/conflict, chênh lệch số lượng và khắc phục, cổng giá vốn/ảnh/SKU, JSON/CSV Sapo và kết quả PON/PCN/PRN.
- Harness xác nhận không tạo wms_500kg.json; thư mục fixture tạm được xóa sau khi chạy. Không gọi host hoặc Sapo thật.
- Theo ADR-20261111-wms-office-sapo-separation.md, luồng WMS dùng JSON và không tự ghi vào MariaDB /office/; vì vậy các kiểm tra API này không cần MariaDB. Docker daemon hiện không chạy.
- WMS-005 đến WMS-007 hoàn thành ở mức kiểm thử cục bộ tổng hợp.
- Kiểm tra hợp đồng UI hiện có tiếp tục đạt: modal Office 30, focus 25, accessibility 20, scanner exact-match 11, isolated scan page 31, recovery 16 và remnant UI 3 assertions. Đây là kiểm tra mã/hợp đồng, không phải nghiệm thu trên trình duyệt hay thiết bị.
- Thiết bị: pnputil nhận diện camera tích hợp; truy vấn PnP qua CIM bị từ chối và không xác nhận được máy quét barcode. Camera, máy quét vật lý, tài khoản Office thật và luồng thao tác trên thiết bị vẫn chưa được nghiệm thu.
- WMS-008 đến WMS-010 vẫn mở: xác minh runtime/đường dẫn trên host, nghiệm thu vai trò thật và kết quả nhập Sapo, diễn tập backup/restore/rollback. Không triển khai, chạy migration hay ghi dữ liệu production.
## Cập nhật 2026-11-27 - Snapshot backup trước ghi WMS

- Phát hiện: các nhánh ghi WMS từng đưa JSON mới vào tệp backup, nên backup không đại diện cho trạng thái trước thao tác và không phải điểm rollback.
- Sửa: các nhánh create, grouped allocation, update item, xác nhận giá kế toán, xác minh bàn giao và ghi PON/PCN/PRN lưu snapshot JSON hợp lệ hiện tại trước khi ghi; lỗi backup trả HTTP 500 và không ghi dữ liệu chính. Snapshot theo giờ đầu tiên cũng dùng trạng thái trước thao tác.
- Hồi quy: trước khi sửa, assertion backup ở create thất bại. Sau sửa, node tests/wms_api_sandbox.mjs đạt 165 assertions; test lỗi ghi backup để lại dữ liệu không đổi, test phục hồi đưa fixture về trạng thái trước PON.
- WMS-011 hoàn tất ở local. WMS-010 vẫn mở vì chưa diễn tập backup/restore/rollback trên host; không có thay đổi production.
## Cập nhật 2026-11-27 - Kiểm tra route host chưa đăng nhập

- VERIFIED HOST (read-only): trình duyệt mở được https://protools.com.vn/kho/ và hiển thị form đăng nhập WMS. Yêu cầu chưa đăng nhập tới https://protools.com.vn/kho/api.php?action=whoami trả JSON báo phiên đã hết hạn; không dùng credentials.
- CHƯA XÁC MINH: phiên bản PHP trên host và quyền truy cập HTTP của data/backup/runtime-secret paths. Không tải nội dung JSON hoặc tệp bí mật; host route/auth này không thay thế kiểm tra HEAD/header hay kiểm tra cấu hình trên máy chủ.
- WMS-008, WMS-009 và WMS-010 vẫn mở cho runtime/đường dẫn được bảo vệ, tài khoản thật/đối soát Sapo và backup/restore/rollback trên host.

## Cập nhật 2026-11-27 - Probe đường dẫn bảo vệ host và kiểm thử lặp lại

- VERIFIED HOST (read-only): GET tới URL marker ngẫu nhiên không tồn tại `/kho/data/__codex_probe_20261127__.json` và `/kho/__codex_probe_20261127__.local.php` đều hiển thị `403 Forbidden` cùng thông báo truy cập bị từ chối của LiteSpeed. Không tải dữ liệu thật hay tệp cấu hình.
- GIỚI HẠN BẰNG CHỨNG: hai URL marker là đường dẫn không tồn tại; phản hồi chỉ xác nhận các URL này bị từ chối. Chưa chứng minh cấu hình host đang dùng đúng `.htaccess` trong checkout, quyền truy cập các file dữ liệu hiện hữu, hay phiên bản PHP.
- VERIFIED LOCAL: kiểm tra lại `node tests/wms_api_sandbox.mjs` đạt 165 assertions, gồm backup trước ghi, fail-closed, phục hồi PON giả lập và roundtrip xuất/ghi nhận Sapo trên JSON tổng hợp.
- Quyết định kiểm thử: không ghép MariaDB vào WMS API test vì ADR-20261111 quy định dữ liệu WMS dùng JSON và tách khỏi MariaDB `/office/`.
- WMS-008 chỉ có bằng chứng probe đường dẫn một phần và vẫn mở; WMS-009 và WMS-010 vẫn mở. Chưa xác minh phiên vai trò thật, nhập Sapo thật hoặc diễn tập backup/restore trên host.

## Cập nhật 2026-11-27 - Nghiệm thu WMS-008 bằng HEAD-only

- VERIFIED HOST (read-only): `HEAD /kho/api.php?action=whoami` trả 401; GET chưa đăng nhập trước đó trả JSON phiên hết hạn. Điều này xác nhận route API đang áp dụng luồng xác thực phiên.
- VERIFIED HOST (read-only): HEAD tới `/kho/wms_batch_service.php`, `/kho/data/` và `/kho/data/wms_500kg.json` đều trả 403. Không nhận hoặc ghi body; không gửi credentials.
- CHƯA XÁC MINH: host không trả `Server` hoặc `X-Powered-By` trong các header được kiểm tra, nên không xác định được phiên bản PHP chính xác. Mã HTTP xác nhận kết quả truy cập, không xác định tầng cấu hình đã chặn.
- WMS-008 hoàn tất theo tiêu chí kiểm tra runtime qua API và từ chối các đường dẫn được bảo vệ trên host. WMS-009 và WMS-010 còn mở cho nghiệm thu vai trò/Sapo thật và diễn tập backup/restore/rollback.

## Cập nhật 2026-11-27 - Chạy WMS bằng PowerShell terminal

- VERIFIED LOCAL: terminal Codex chạy PowerShell thành công; `node tests/wms_api_sandbox.mjs` đạt 165 assertions gồm role gates, backup/restore sandbox và roundtrip Sapo tổng hợp.
- MariaDB local: runtime portable 10.6.23 và XAMPP 10.4.32 có sẵn; hiện không có server chạy, cổng `127.0.0.1:33316` đóng. Docker CLI 29.7.2 không kết nối được Docker Engine; WSL báo `E_ACCESSDENIED`.
- Không dựng MariaDB cho WMS vì luồng này dùng JSON theo ADR-20261111. Terminal PowerShell không giải quyết được việc thiếu phiên thật/Sapo sandbox cho WMS-009 hay staging/backup host cho WMS-010.

## Cập nhật 2026-11-27 - Ghi JSON WMS đủ byte và phục hồi khi lỗi

- ĐÃ XÁC MINH (LOCAL): bổ sung `wms_write_locked_json()` để kiểm tra JSON mới/cũ, ghi hết dữ liệu theo vòng lặp, kiểm tra `fflush()` và thử phục hồi snapshot cũ nếu thao tác ghi thất bại.
- ĐÃ XÁC MINH (LOCAL): sáu luồng ghi trong `public/kho/api.php` dùng helper này; lỗi ghi trả HTTP 500 sau khi nhả khóa và đóng file.
- ĐÃ XÁC MINH (LOCAL): `scratch/php/php.exe` PHP 8.0.30 lint sạch cho API, service và test; `tests/wms_batch_service.php` đạt 33 assertions, gồm ghi thành công, từ chối JSON sai, stream read-only và lỗi ghi một phần có phục hồi snapshot cũ.
- ĐÃ XÁC MINH (LOCAL): `node tests/wms_api_sandbox.mjs` đạt 165 assertions; `tests/production_domain.php` đạt 102 domain assertions. Các bài chạy dùng fixture cục bộ; không truy cập host, Sapo thật hay MariaDB cho WMS JSON.
- WMS-012 hoàn thành tại local. WMS-009 còn chờ phiên vai trò thật/đối soát Sapo; WMS-010 còn chờ diễn tập phục hồi trên staging/host. Không deploy hoặc ghi production.
- RÀ SOÁT TĨNH (CHƯA XỬ LÝ): `wms_append_audit_log()` và `wms_save_idempotency()` chưa kiểm tra kết quả/độ dài ghi sidecar, được gọi sau khi JSON chính đã commit. Cần chốt semantics giao dịch và retry trước khi sửa để tránh báo thất bại sau commit hoặc phát sinh thao tác lặp; đã theo dõi tại WMS-013.

## Cập nhật 2026-11-27 - Hoàn tác khi sidecar WMS lỗi ghi

- ĐÃ XÁC MINH (LOCAL): `wms_append_audit_log()` ghi đủ byte/flush dưới khóa và trả lỗi nếu không hoàn tất; helper giữ mốc chiều dài để có thể bỏ đúng audit append nếu bước idempotency thất bại.
- ĐÃ XÁC MINH (LOCAL): sáu luồng ghi giữ khóa tệp chính đến khi sidecar hoàn tất. Lỗi audit/idempotency kích hoạt hoàn tác JSON chính và audit; API trả HTTP 500 kèm `rolled_back` để thể hiện kết quả hoàn tác.
- ĐÃ XÁC MINH (LOCAL): idempotency store đọc/ghi dưới khóa, từ chối JSON hỏng, và create batch kiểm tra lại khóa sau khi lấy khóa dữ liệu để giảm race khi retry đồng thời.
- ĐÃ XÁC MINH (LOCAL): PHP 8.0.30 lint sạch; `tests/wms_batch_service.php` đạt 41 assertions gồm lỗi ghi audit và idempotency có kiểm tra rollback; WMS API sandbox đạt 165 assertions; production domain đạt 102 assertions.
- WMS-013 hoàn tất cho lỗi I/O đồng bộ được phát hiện. CHƯA XÁC MINH: tiến trình/server dừng đột ngột giữa các lần ghi nhiều tệp chưa có journal phục hồi; theo dõi tại WMS-014. Không deploy hoặc ghi production.

## Cập nhật 2026-11-27 - Kiểm thử API khi audit sidecar không ghi được

- ĐÃ XÁC MINH (LOCAL): API sandbox ép `wms_sandbox_audit.jsonl` thành thư mục để làm audit open thất bại; `create_batch` trả HTTP 500, `rolled_back=true`, và snapshot trước thao tác giữ nguyên.
- ĐÃ XÁC MINH (LOCAL): API sandbox đạt 171 assertions; service đạt 41 assertions, gồm rollback khi audit/idempotency sidecar thất bại. PHP 8.0.30 lint và domain suite 102 assertions đều đạt.
- WMS-013 hoàn tất cho lỗi ghi đồng bộ. WMS-014 còn mở cho phục hồi sau khi tiến trình/host dừng đột ngột giữa các tệp. Không có host/Sapo thật, deploy hay ghi production trong lượt này.

## Cập nhật 2026-11-27 - Journal phục hồi tiến trình WMS

- ĐÃ XÁC MINH (LOCAL): trước mỗi mutation, API lưu journal nguyên tử sau khi xác nhận backup khớp snapshot hiện tại; journal lưu đường dẫn đã kiểm tra, hash backup, độ dài audit cũ và nội dung idempotency cũ.
- ĐÃ XÁC MINH (LOCAL): mọi request gọi phục hồi trước khi xử lý action. Nếu còn journal, service khóa tệp dữ liệu, phục hồi snapshot backup, audit log và idempotency store; chỉ xóa journal khi cả ba bước phục hồi thành công, nếu không API dừng với HTTP 503.
- ĐÃ XÁC MINH (LOCAL): test helper mô phỏng dở dang sau khi data/audit/idempotency đã thay đổi, sau đó làm hỏng JSON chính và xác nhận cả ba tệp trở về trạng thái trước giao dịch. API sandbox mô phỏng tiến trình dừng sau journal + JSON dở dang và xác nhận request kế tiếp tự phục hồi.
- ĐÃ XÁC MINH (LOCAL): service suite đạt 50 assertions; API sandbox đạt 181 assertions; PHP 8.0.30 lint sạch; domain suite đạt 102 assertions.
- WMS-014 hoàn tất cho PHP process interruption khi filesystem còn đọc/ghi được. CHƯA XÁC MINH: mất điện/hỏng ổ đĩa, durability của flush/rename ở tầng filesystem, PHP runtime trên host và backup/restore host. Không deploy hoặc ghi production.

## Cập nhật 2026-11-27 - Tái kiểm thử WMS sandbox và Sapo contract

- **ĐÃ XÁC MINH LOCAL:** `node tests/wms_api_sandbox.mjs` PASS 181 assertions; kiểm tra preview/create, trùng chứng từ, role/CSRF, backup/restore, cổng kế toán/ảnh/SKU, Sapo CSV/JSON và ghi nhận PON/PCN/PRN bằng fixture tổng hợp.
- **ĐÃ XÁC MINH LOCAL:** `C:/xampp/php/php.exe tests/wms_batch_service.php` PASS 50 assertions; lint `public/kho/api.php`, `public/kho/wms_batch_service.php`, `tests/wms_batch_service.php` đều sạch.
- **ĐÃ XÁC MINH LOCAL:** không có TCP listener tại `127.0.0.1:33316`; probe kết nối trả `False`. WMS `/kho/` dùng JSON theo ADR-20261111, nên không ghép MariaDB Office vào luồng API này. Không chạy `tests/production_mariadb.php` vì endpoint DB không được xác nhận và script reset các bảng `tt_*` của DB fixture được chỉ định.
- **CHƯA XÁC MINH:** chưa đăng nhập bằng phiên/tài khoản vai trò thật, chưa nhập dữ liệu vào Sapo thật và chưa diễn tập backup/restore trên staging/host. WMS-009 và WMS-010 vẫn mở; không có ghi host/production hay deploy.

## Cập nhật 2026-11-28 - WMS-015 kiểm tra schema journal trước recovery

- **ĐÃ XÁC MINH LOCAL:** Test-first đã tái hiện recovery chấp nhận journal thiếu `audit_existed`; điều này có thể xóa audit trong khi phục hồi. Validator mới kiểm tra đủ trường bắt buộc, đúng kiểu, invariant của audit/idempotency, hash backup và JSON idempotency trước khi thay đổi tệp nào.
- **ĐÃ XÁC MINH LOCAL:** Journal sai bị từ chối; snapshot chính, audit và idempotency giữ nguyên, journal còn lại để kiểm tra. Service suite PASS 61 assertions; API sandbox PASS 181; PHP lint và focused `git diff --check` đều đạt.
- **CHƯA XÁC MINH:** Mất điện/hỏng filesystem, phục hồi trên host/staging và rollback thật tiếp tục mở tại WMS-010. Không có ghi host/production, nhập Sapo thật hoặc deploy.
### Kiểm tra mở rộng WMS-015 - 2026-11-28

- Đã mở rộng regression cho JSON idempotency trước bị sai, cờ sai kiểu, metadata audit mâu thuẫn và hash backup không đúng định dạng; recovery sai vẫn giữ nguyên toàn bộ snapshot và journal.
- **ĐÃ XÁC MINH LOCAL:** Service suite PASS 64 assertions; API sandbox PASS 181; PHP lint và focused diff check tiếp tục đạt. Fixture còn lại do lần test-first đỏ đã được xác định đúng thư mục trong workspace và dọn.
## Cập nhật 2026-11-28 - WMS-016 khóa chia sẻ khi đọc snapshot

- **ĐÃ XÁC MINH LOCAL:** Phát hiện các route đọc JSON trực tiếp trong khi mutation đang ghi lại file dưới khóa độc quyền, có thể đọc trúng snapshot rỗng/dở dang. Bổ sung `wms_read_locked_contents()` dùng `LOCK_SH`; API health/data/stock/preview/export và dữ liệu bootstrap server-rendered của `/kho/` đã chuyển sang helper này. Route yêu cầu bản ghi hợp lệ trả lỗi thay vì tiếp tục với JSON hỏng.
- **ĐÃ XÁC MINH LOCAL:** Service suite PASS 66 assertions; API sandbox PASS 183; PHP lint cho service/API/index/test, quét không còn direct `file_get_contents($dataFile)` trong API/page và focused diff check đều đạt.
- **CHƯA XÁC MINH:** Chưa chạy đồng thời trên host/staging hoặc nhập Sapo thật. WMS-009/WMS-010 vẫn mở; không deploy và không ghi dữ liệu thật.
### Bổ sung WMS-016 - khóa đọc backup - 2026-11-28

- Nhánh phục hồi đọc file backup khi snapshot chính lỗi cũng đã chuyển sang shared-lock reader.
- **ĐÃ XÁC MINH LOCAL:** Service PASS 66, API sandbox PASS 183, PHP lint đủ service/API/page/test; quét không còn `file_get_contents($dataFile)` hoặc `file_get_contents($backupFile)`.
## Cập nhật 2026-11-28 - WMS-017 bàn phím và focus cho modal

- **ĐÃ XÁC MINH LOCAL:** Ba modal ảnh, tạo lô và bàn giao Sapo có role/aria name. Thêm focus ban đầu, vòng Tab/Shift-Tab trong modal trên cùng, trả focus về nút mở hoặc fallback ổn định, Escape đóng modal trên cùng. Ảnh zoom sinh động có role button, tabindex, Enter/Space và focus ring rõ.
- **ĐÃ XÁC MINH LOCAL:** `tests/wms_modal_accessibility.mjs` PASS 23; WMS service PASS 66; API sandbox PASS 183; PHP lint và JS syntax đạt.
- **CHƯA XÁC MINH:** Chưa chạy browser/screen reader/điện thoại thật, phiên role thật, hosting hoặc production. WMS-009/WMS-010 vẫn mở; không deploy hay ghi dữ liệu thật.

## Cập nhật 2026-11-28 - WMS-018 seed và reset Sandbox an toàn

- **ĐÃ XÁC MINH LOCAL:** Thay `@copy()` seed bằng helper có khóa độc quyền khởi tạo, kiểm tra cấu trúc `batches/items`, đọc seed dưới shared lock và ghi snapshot qua tệp tạm cùng thư mục rồi xác minh nội dung. Nếu seed thiếu/hỏng hoặc một nửa snapshot không thể tạo, API dừng an toàn.
- **ĐÃ XÁC MINH LOCAL:** `init_sandbox` khóa snapshot chính, backup trạng thái trước reset, ghi journal trước khi thay primary/idempotency/audit, giữ audit cũ và append `INIT_SANDBOX`. Nếu reset bị ngắt sau khi sidecar đã ghi, request API kế tiếp phục hồi primary, audit và idempotency trước khi xử lý yêu cầu.
- **ĐÃ XÁC MINH LOCAL:** API sandbox PASS 255 assertions; gồm seed thiếu/hỏng, backup cũ khác primary, reset thành công, backup write failure, phục hồi reset bị ngắt, từ chối khi sandbox tắt/sai role và seed gốc không đổi. Service PASS 66; modal accessibility PASS 23; PHP lint service/API/index đạt.
- **QUYẾT ĐỊNH NGHIỆP VỤ:** Audit Sandbox giữ append-only qua reset; idempotency chỉ được xóa trong reset commit và được journal hoàn nguyên nếu rollback.
- **CHƯA XÁC MINH:** Chưa xác minh concurrency trên host, độ bền khi mất điện/filesystem, role thực, Sapo thật hoặc staging backup/restore. WMS-009/WMS-010 còn mở. Không ghi production/host, không truy cập DB/Sapo và không deploy.

### Bổ sung kiểm tra WMS-018 sau review - 2026-11-28

- **ĐÃ XÁC MINH LOCAL:** Thứ tự startup đã đổi để kiểm tra đường dẫn Sandbox trước khi phục hồi journal, tránh recovery mở các đường dẫn symlink không được chấp nhận. Atomic replace không còn chuyển file backup hiện hữu sang tên phụ; nếu filesystem không hỗ trợ thay thế atomically, thao tác dừng và giữ file cũ.
- **ĐÃ XÁC MINH LOCAL:** Rerun cuối: API sandbox PASS 263 assertions; service PASS 66; modal accessibility PASS 23; PHP lint service/API/index và Node syntax check đều đạt.
- Ca backup không hợp lệ hiện kiểm tra nhánh preflight từ chối target là thư mục (HTTP 503); chưa mô phỏng lỗi disk/short-write xảy ra sau khi tệp tạm đã được ghi hoặc mất điện giữa commit.
- Mở rộng kiểm thử reset khi audit/idempotency chưa tồn tại; xác nhận tạo một dòng `INIT_SANDBOX`, tạo idempotency rỗng và dọn journal. API sandbox rerun PASS 270 assertions.

## Cập nhật 2026-11-28 - WMS-019 mô phỏng lỗi ghi seed/reset cục bộ

- **ĐÃ XÁC MINH LOCAL:** Thêm callback fault-injection cho writer tệp tạm, flush và rename của atomic snapshot helper. Chỉ bật trong PHP CLI khi test định nghĩa `TTVINA_WMS_TESTING`; không có cờ kích hoạt qua API, query, header hoặc environment, các request API vẫn dùng thao tác filesystem mặc định.
- **ĐÃ XÁC MINH LOCAL:** Service suite PASS 92 assertions. Callback partial-write xác nhận đã ghi một tiền tố ngắn; flush/rename callbacks được đếm. Seed lỗi ở lần publish primary sau khi backup được publish thì dọn backup/temp; reset lỗi khi publish backup giữ nguyên primary, backup, audit, idempotency, seed và không tạo journal. API sandbox PASS 270; PHP lint service/test đạt.
- **CHƯA XÁC MINH:** Callback mô phỏng nhánh lỗi xác định, không mô phỏng thiết bị lưu trữ hỏng/mất điện hay độ bền host. WMS-009/010 tiếp tục mở.
- **PHASE DỰ KIẾN KẾ TIẾP:** WMS-020 kiểm thử đồng thời bằng PHP subprocess và barrier; chưa triển khai trong cập nhật này.

## Cập nhật 2026-11-28 - WMS-020 kiểm thử contention cục bộ

- **ĐÃ XÁC MINH LOCAL:** `tests/wms_concurrency.mjs` dùng Node `spawn` để chạy PHP CLI/PHP-CGI đồng thời trên fixture tổng hợp ở thư mục tạm. Test seed giữ worker thứ nhất trong callback kiểm thử khi seed lock đang giữ; worker thứ hai đã đến marker gọi seed và chưa hoàn tất trong cửa sổ quan sát 1 giây. Sau khi nhả khóa, cả hai thành công; primary/backup bằng seed hợp lệ và không còn file tạm.
- **ĐÃ XÁC MINH LOCAL:** Hai PHP-CGI request có session riêng dừng tại barrier trong bản sao `api.php` sau bước kiểm tra idempotency ban đầu và trước khi khóa primary. Cùng payload/key cho một response tạo mới, một response replay; chỉ một batch, một item, một audit event và một idempotency record được lưu.
- **ĐÃ XÁC MINH LOCAL:** Writer PHP CLI kiểm tra được tiền tố JSON dở dang qua descriptor đang khóa và giữ `LOCK_EX`. Node runner trên Windows nhận `EBUSY` khi mở cùng tệp mà không giữ khóa; PHP shared reader vẫn pending trong cửa sổ quan sát 1 giây và chỉ trả snapshot hoàn chỉnh sau khi writer nhả khóa.
- **ĐÃ XÁC MINH LOCAL:** Bộ concurrency PASS 29 assertions trong 3 lần chạy liên tiếp; WMS service PASS 92 assertions; API sandbox PASS 270 assertions; PHP lint service/API/page/test và Node syntax check đều đạt.
- **GIỚI HẠN:** Cửa sổ pending là quan sát contention cục bộ có timeout, không chứng minh thời điểm lock chính xác trên mọi scheduler/filesystem. Barrier API chỉ được chèn vào bản sao fixture, không vào source chạy thật. Không deploy/ghi dữ liệu thật; chưa đóng WMS-009/010.

## Cập nhật 2026-11-28 - WMS-021 khóa đọc idempotency sidecar

- **ĐÃ XÁC MINH LOCAL:** `wms_check_idempotency()` dùng `wms_read_locked_contents()` để lấy `LOCK_SH` trước khi parse. Lượt kiểm tra sớm nhả sidecar lock trước khi chờ khóa primary; lượt kiểm tra lại dưới khóa primary giữ đúng thứ tự primary rồi sidecar. Nếu file biến mất giữa `file_exists()` và open, chỉ lượt kiểm tra sớm mới coi absence đã xác nhận là store rỗng; lỗi mở khi file còn tồn tại hoặc lỗi ở lượt kiểm tra dưới khóa vẫn fail-closed.
- **ĐÃ XÁC MINH LOCAL:** Test copied fixture giữ writer dưới sidecar `LOCK_EX` sau khi flush tiền tố sai `{`; marker tại lần thử shared lock chứng minh reader đã tới điểm tranh khóa. Reader chờ rồi trả HTTP 200 với response replay; chỉ một batch/item/audit/idempotency record được giữ. Test riêng xác nhận sidecar bị xóa đúng giữa existence check/open không gây 500 sớm, và JSON hỏng khi không có writer vẫn bị từ chối không ghi dữ liệu.
- **ĐÃ XÁC MINH LOCAL:** `tests/wms_concurrency.mjs` PASS 52 assertions trong 3 lần chạy; WMS service PASS 92; API sandbox PASS 270; PHP lint API/service/page/test và Node syntax check đều đạt.
- **GIỚI HẠN:** Instrumentation chỉ sửa bản sao API/service trong fixture tạm. Kết quả là local Windows/XAMPP; không xác nhận filesystem host, role thật, Sapo, staging hay production. Không deploy hoặc ghi dữ liệu thật; WMS-009/010 tiếp tục mở.

## Cập nhật 2026-11-28 - WMS-022 test cạnh tranh create_batch

- **ĐÃ XÁC MINH LOCAL:** Bắt đầu request B trước và dừng sau startup/seed, trước lần đọc idempotency sớm. Request A sau đó giữ khóa độc quyền primary sau khi đọc snapshot. Phép thử `LOCK_EX | LOCK_NB` của B xác nhận trạng thái `blocked`; khi A commit và nhả khóa, snapshot B đọc được có batch/item của A.
- **ĐÃ XÁC MINH LOCAL:** Hai create khác batch cùng giữ đúng một batch, item, audit và idempotency response; backup của lần ghi thứ hai chứa A nhưng chưa chứa B. Ca hai request cùng `batch_id`, khác idempotency key trả đúng một HTTP 200 và một HTTP 409; request bị từ chối không tạo item, audit hoặc idempotency record. `tests/wms_concurrency.mjs` PASS 81 assertions trong ba lần chạy; WMS service PASS 92; API sandbox PASS 270; PHP lint và Node syntax check đạt.
- **PHẠM VI:** Chỉ thêm test; hook chỉ chèn vào bản sao API trong fixture Windows/XAMPP tạm. Kết quả không chứng minh môi trường host/staging hoặc tính tuần tự tổng quát. Không deploy, truy cập/ghi database hay Sapo thật. WMS-009/WMS-010 vẫn mở.

## Cập nhật 2026-11-28 - WMS-023 phục hồi journal đồng thời

- **ĐÃ XÁC MINH LOCAL:** PHP CLI fixture tạo journal hợp lệ từ snapshot trước giao dịch, sau đó mô phỏng primary/audit/idempotency ở trạng thái dở dang. Hai API `whoami` đồng thời xác nhận cùng SHA-256 journal trước khi tranh khóa primary. Request thắng giữ `LOCK_EX`; request còn lại nhận trạng thái `$wouldBlock` rồi đợi khóa.
- **ĐÃ XÁC MINH LOCAL:** Sau khi nhả khóa, cả hai request trả HTTP 200/Sandbox; request chờ đi qua nhánh no-journal. Primary, backup, audit và idempotency khớp byte với trạng thái trước giao dịch; journal được xóa. Concurrency suite PASS 99 assertions trong ba lần; service PASS 92; API sandbox PASS 270; PHP lint API/service/page và Node syntax check đạt.
- **PHẠM VI/NEXT:** Chỉ thêm barrier/marker vào service copy trong thư mục fixture tạm Windows/XAMPP; không sửa logic production và không xác minh host/staging. Không deploy, truy cập Sapo/database hoặc ghi dữ liệu thật. Dừng các phase WMS cục bộ tiếp theo; ưu tiên WMS-010 rehearsal trên staging cô lập, sau đó WMS-009 với phiên role thật và Sapo test được ủy quyền.
