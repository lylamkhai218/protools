# Danh sách task: Kho dao sản xuất

Trạng thái dựa trên bằng chứng. Không được báo các task thực địa/phát hành chưa đánh dấu hoàn tất là đã xong.

## Giai đoạn 1: Công cụ

- [x] T001 [FR-019] Sao lưu công cụ; cài Specify CLI, giữ agy và thêm integration Codex.
- [x] T002 [FR-018] Cài Graphify và dựng lại graph đã lọc, bao gồm Office và Kho.
- [x] T003 [FR-019] Hoàn thành đặc tả, nghiên cứu, kế hoạch, mô hình dữ liệu, hợp đồng và truy vết task.

## Giai đoạn 2: Xác minh hiện trạng

- [ ] A001 [FR-016] Đối chiếu dấu vân tay mã local/production và xác minh PHP/schema hosting theo cách chỉ đọc.
- [ ] A002 [FR-003] Kiểm kê mã thật trên hộp/cán và xử lý mã trùng.
- [ ] A003 [FR-008] Chọn ít nhất 30 hộp và đo ít nhất 300 lượt quét bằng thiết bị thật trong điều kiện ánh sáng ca đêm.

## Giai đoạn 3: Quyền truy cập

- [ ] B001 [FR-016] Lọc bí mật, đưa mã Office vào quản lý phiên bản; tách cấu hình và bắt buộc TLS.
- [x] B002 [FR-001] Bảo vệ trang và từng thao tác production; giới hạn token triển khai và kiểm tra CSRF.
- [x] B003 [FR-002] Đăng nhập nhân viên, đổi mật khẩu lần đầu, hết phiên khi người dùng không hoạt động và thu hồi phiên.
- [x] B004 [FR-015] Tạo báo cáo bàn giao khi khóa nhân viên; không xóa dữ liệu lịch sử.

## Giai đoạn 4: US1 - Bàn giao dao an toàn

- [x] C001 [FR-004] Thực thi vòng đời tiếp nhận/kiểm định trong `api_production.php`.
- [x] C002 [FR-005] Khóa giao dịch và idempotency cho thao tác đơn lẻ/theo lô.
- [x] C003 [FR-010] Đề nghị trả, hàng chờ tiếp nhận và phân loại chỉ dành cho người kiểm định.
- [x] C004 [FR-011] Nhật ký chỉ ghi nối thêm, sửa sai có quyền và ghi nhận in lại tem.

## Giai đoạn 5: US2 - Camera và ca đêm

- [ ] D001 [FR-008] OCR local khớp chính xác và quản lý vòng đời camera; không dò gần đúng.
- [x] D002 [FR-009] Xác nhận lượt quét chỉ dùng một lần, hết hạn sau 120 giây và bảo vệ ảnh bằng quyền truy cập.
- [x] D003 [FR-006] Chỉ tự cấp dao đủ điều kiện cho nhân viên đã xác thực đang nhận dao.
- [x] D004 [FR-007] Đối soát buổi sáng không ghi cấp kho lần thứ hai.
- [ ] D005 [FR-017] Giao diện cho mất mạng/lỗi/hết phiên và quy trình ngoại lệ nhập tay.

## Giai đoạn 6: US3 - WIP

- [x] E001 [FR-012] Cập nhật giao dịch tồn nguồn và thẻ kho nguyên tử, dùng đơn vị đã xác minh.
- [x] E002 [FR-013] Bảo toàn chiều dài bằng số nguyên cố định và ngưỡng nhập lại 2 m.
- [ ] E003 [FR-014] Chọn phôi thừa phù hợp ngắn nhất, truy vết nguồn, QR và báo cáo giá vốn trung thực.
- [x] E004 [FR-015] Migration chỉ bổ sung và có quy trình đối soát dữ liệu lịch sử.
- [x] E005 [FR-012/014] Tìm nguồn tồn mét ngoài 200 dòng đầu bằng kết quả giới hạn và kiểm soát quyền.
- [x] E006 [FR-012/014] Khóa nguồn WIP cũ khi đang tìm và xóa liên kết cuộn lẻ lỗi thời.

## Giai đoạn 7: US4 - Nghiệm thu

- [ ] F001 [FR-017] Kiểm thử bàn phím/điện thoại/modal và hồi quy Office cũ.
- [x] F002 [FR-005] Kiểm thử tranh chấp MariaDB, gửi lại sau mất phản hồi và rollback.
- [ ] F003 [FR-020] Hai ca đêm có giám sát và nghiệm thu OCR thực địa.
- [ ] F004 [FR-020] Diễn tập backup/restore và phát hành có kiểm soát qua `deploy_protools.py`.
- [x] F005 [FR-019] Phân tích tài liệu, đưa việc còn thiếu vào backlog và cập nhật graph.

## Phụ thuộc

T001-T003 -> A001 -> B -> C -> D. A002/A003 có thể chạy độc lập với thay đổi quyền; A003 là điều kiện để đưa scanner vào vận hành. E cần B và dữ liệu tồn nguồn đã xác minh, không phụ thuộc D. F phụ thuộc các luồng liên quan đã triển khai.

## Giai đoạn 8: Bổ sung sau rà soát - 2026-11-05

Đây là các nghĩa vụ còn lại được xác định sau khi rà soát triển khai local. Giữ nguyên backlog ban đầu; không đánh dấu nghiệm thu thực địa/phát hành là hoàn tất chỉ dựa trên đọc mã nguồn.

- [ ] T029 [FR-019] Xử lý hoặc xác minh integration agy/Codex được hỗ trợ chính thức, không ghi đè skill tùy chỉnh; ghi rõ trạng thái chính thức sạch hoặc cách cài tương thích đã được rà soát trong `operations.md`.
- [ ] T030 [FR-016] Xác minh phiên bản PHP/schema hosting thật và dấu vân tay file qua truy cập chỉ đọc được cho phép; ghi khác biệt vào `research.md` trước khi chuẩn bị migration production.
- [ ] T031 [FR-003] Thủ kho xác minh mã thật trên hộp/cán và xử lý trùng; ghi xác nhận thật, không dùng kết quả fixture giả.
- [ ] T032 [FR-008] Thực hiện `field-test-protocol.md` trên ít nhất 30 hộp thật và 300 lượt quét trở lên; điền `ocr-field-results.csv`. Nếu không đạt thì đánh giá tem QR mang cùng mã trước khi mua thiết bị.
- [ ] T033 [FR-017] Hoàn tất kiểm thử vòng đời camera Android/iPhone, giao diện điện thoại, tem in, phản hồi khi mất mạng và hồi quy Office đại diện; đính kèm bằng chứng vào `implementation-status.md`.
- [ ] T034 [FR-014] Xác minh/nhập giá vốn thực tế và đơn vị tính theo nguồn trước khi bật báo cáo tiền; giữ giá chưa rõ là null. Kiểm tra thực tế việc chọn remnant qua QR/OCR và cách cân trừ bì.
- [ ] T035 [FR-020] Chạy hai ca đêm thật có giám sát, đối soát sáng và điền `night-shift-results.csv`.
- [ ] T036 [FR-016] Đổi các thông tin xác thực thật qua quản trị hosting/Bot được ủy quyền và cấp cấu hình bảo vệ ngoài webroot. Việc tách cấu hình local không thay thế đổi khóa.
- [ ] T037 [FR-020] Diễn tập backup/restore trên bộ dữ liệu đại diện cô lập, rà soát rollback tương thích schema rồi mới phát hành qua `deploy_protools.py` sau khi đủ điều kiện.
- [ ] T038 [FR-009] Lên lịch dọn ảnh quá hạn 90 ngày qua quản trị server đã rà soát; xác minh quyền truy cập ảnh và thời hạn trên môi trường triển khai thật.

## Giai đoạn 9: Trang thử quét tem cô lập - 2026-11-05

- [ ] T039 [FR-008] Hoàn thiện và xác minh trang tĩnh `/office/san-xuat/test`, chỉ đọc, dùng đúng token giao diện Office; trang không hiển thị dữ liệu bảo vệ, không ghi database/gọi API thay đổi dữ liệu và OCR chạy trong trình duyệt.
- [ ] T040 [FR-017] Sao lưu và phát hành riêng các file của trang thử nghiệm qua kênh hosting mã hóa có xác thực; kiểm tra route thật, Permissions-Policy camera, đường dẫn thư viện và rollback, không sửa root website hay chính sách Office dùng chung.
- [ ] T041 [FR-008] Chạy trang đã phát hành trên Safari iPhone 13 với tem hộp thật; ghi nhận hỏi quyền, hình camera, nhận dạng mã chính xác, trạng thái xử lý lỗi và kết quả OCR thực địa liên quan T032/T033.

## Cập nhật 2026-11-28 - T039 sửa focus và cô lập luồng scanner (local)

- LOCAL: Scanner OCR ghi nhớ và trả focus về nút mở còn hiển thị; nếu nút mở đã ẩn thì dùng nút quét OCR làm phương án dự phòng. Khi chuyển sang barcode/chọn ảnh, dừng OCR không giành focus; các handler OCR không đóng nhầm modal barcode và đã bỏ lần gọi stop trùng.
- ĐÃ XÁC MINH LOCAL: `node tests/isolated_scan_page.mjs` PASS 35 assertions; `node tests/isolated_scan_focus.mjs` PASS 6; `node tests/tool_scanner_lifecycle.mjs` PASS 20; `node tests/tool_scanner_match.mjs` PASS 11; kiểm tra cú pháp JavaScript và focused `git diff --check` đạt.
- CHƯA XÁC MINH: Camera/OCR trên trình duyệt và thiết bị thật, header route trên host, deploy và nghiệm thu iPhone 13. T039 vẫn mở cho nghiệm thu còn lại; T040/T041 chưa hoàn tất. Không ghi database hay deploy.

## Cập nhật 2026-11-28 - Công cụ ghi đo OCR T032 (local)

- LOCAL: Thêm luồng benchmark chỉ lưu trong bộ nhớ trang scanner cô lập. Chỉ bắt đầu sau khi camera/OCR sẵn sàng và người thao tác bấm bắt đầu; ghi thời điểm hiện mã khớp đầu tiên, lịch sử ứng viên OCR thô, số khung OCR, ánh sáng, hướng tem, thiết bị/trình duyệt, hai người xác minh độc lập, số lần thử lại và kết quả do người thao tác phân loại. Lượt timeout và gián đoạn vẫn được xuất.
- LOCAL: Tóm tắt nghiệm thu yêu cầu tối thiểu 300 lượt trên ít nhất 30 mã mẫu duy nhất, >=95% lần hiện chính xác trong 3 giây và không có mã hợp lệ khác bị người thao tác xác nhận nhầm. CSV giữ các cột hiện có của `ocr-field-results.csv`, bổ sung số khung, thời điểm và lịch sử ứng viên. Dữ liệu chỉ nằm trong bộ nhớ tab đến khi tải CSV; không lưu ảnh, browser storage, gọi API, ghi database/kho hay hosting.
- ĐÃ XÁC MINH LOCAL: `tests/scan_benchmark_core.mjs` PASS; `tests/isolated_scan_page.mjs` PASS 43; `tests/isolated_scan_benchmark_scanner.mjs` PASS; `tests/isolated_scan_focus.mjs` PASS 6; `tests/tool_scanner_match.mjs` PASS 11; `tests/tool_scanner_lifecycle.mjs` PASS 20. Cú pháp JS liên quan và focused `git diff --check` đạt.
- ĐÃ XÁC MINH LOCAL: Gói preflight có đúng 34 tệp allowlist, kiểm tra đủ 22 asset OCR và hash toàn bộ archive. Gói `scratch/office-scan-test-release-20261128-090457/office-san-xuat-test-20261128-090457.zip`, SHA-256 `e1797ded0fd90fc8f472e26ceb73a25cc1fc4b56ea17c101ff96c59cb61e5089`.
- CHƯA XÁC MINH: Chưa chạy tem thật, 30 hộp/300 lượt thực địa, camera browser/iPhone, nghiệm thu hình ảnh giao diện điện thoại, route/header host, backup/phát hành/rollback xác thực hay production. T032/T039/T040/T041 vẫn mở; CSV kết quả thực địa không thay đổi. Không ghi database hoặc host.

## Cập nhật 2026-11-28 - D005 gửi lại chính xác lượt quét chưa rõ kết quả (local)

- ĐÃ XÁC MINH LOCAL: Request `production_scan_create` có kết quả mơ hồ giữ payload quét nguyên vẹn chỉ trong bộ nhớ tab và hiện nút gửi lại chủ động bằng idempotency key cũ. Khóa lượt quét mới khi còn kết quả chưa rõ; khi retry thành công, khôi phục trạng thái xác nhận scan.
- ĐÃ XÁC MINH LOCAL: `node tests/production_recovery.mjs` PASS 26 assertion; kiểm tra cú pháp JS, PHP lint cho page/router/service và diff check tập trung đều qua.
- CHƯA XÁC MINH: Browser mất mạng, tình huống server commit rồi mất response, reload, role/thiết bị thật, hosting và production. D005 tiếp tục mở; không SQL, ghi database/host, migration hay deploy.

## Bổ sung 2026-11-28 - D005 kiểm thử động retry

- ĐÃ XÁC MINH LOCAL: `tests/production_recovery.mjs` mở rộng lên PASS 42 assertion. Test chạy hàm API của workbench cùng helper recovery thật và fetch/server giả lập các trường hợp mất mạng, JSON hỏng, HTTP 5xx sau commit mô hình; retry gửi lại cùng body và idempotency key, nhận lại scan token với một mutation logic trong mô hình.
- ĐÃ XÁC MINH LOCAL: Thông báo trạng thái chưa rõ nhắc payload ảnh trong bộ nhớ sẽ mất khi tải lại hoặc đóng tab; JS syntax và focused diff check đạt.
- GIỚI HẠN: Đây là test hợp đồng giả lập local, không phải browser, PHP API, MariaDB, vai trò/thiết bị, hosting hoặc production thật. D005 vẫn mở; không SQL/deploy.

## Bổ sung 2026-11-28 - D005 regression handler nút retry

- ĐÃ XÁC MINH LOCAL: `tests/production_recovery.mjs` PASS 48 assertion. Harness Node VM chạy trực tiếp API workbench và handler nút retry thật với DOM tối giản và recovery helper; bao phủ mất mạng, JSON hỏng, HTTP 5xx sau commit mô hình, trạng thái nút, body/key chính xác, xóa marker và callback scan token.
- GIỚI HẠN: OS chặn request HTTP loopback từ sandbox tới PHP static server tạm; server đã dừng. Chưa kiểm thử browser/API, MariaDB, role/thiết bị thật hay deploy. D005 vẫn mở; không SQL/deploy.

## Cập nhật 2026-11-28 - F001 giữ focus sau khi làm mới bảng thao tác

- ĐÃ XÁC MINH LOCAL: Khi thao tác thành công làm render lại bảng và xóa nút mở dialog, focus chuyển sang nút `Tải lại`; nếu opener vẫn còn thì tiếp tục trả focus về opener như trước.
- ĐÃ XÁC MINH LOCAL: Test accessibility PASS 24 assertion, gồm Node VM chạy trực tiếp handler `openAction()`; recovery D005 PASS 48; remnant UI PASS 3; JS syntax và diff check tập trung đạt.
- CHƯA XÁC MINH: Keyboard/mobile trên browser thật, hồi quy Office cũ và nghiệm thu theo role/thiết bị. F001 vẫn mở; không ghi database hay deploy.

## D005 follow-up - PHP API qua MariaDB HTTP - 2026-12-01

- DEV LOCAL: Thêm runner có thể chạy lại bằng `powershell -NoProfile -File tests/run_production_d005_mariadb_http.ps1`; datadir/schema mới, tài khoản seed và app tách biệt, app chỉ có quyền DML trên schema QA.
- ĐÃ XÁC MINH LOCAL: PASS 42 với PHP 8.2.35 và MariaDB 10.4.32-MariaDB. Mất phản hồi sau commit và retry được kiểm tra cho cả scan lẫn checkout; scan/movement/audit/request đều có đúng 1 bản ghi theo phạm vi nghiệp vụ. Các ca 409 và quyền guest/CNC/Warehouse/Inspector/Admin đạt.
- CLEANUP: Dừng process và xóa đúng artefact QA. Bằng chứng này cập nhật mục “chưa chạy PHP HTTP + MariaDB” trước đó; test service MariaDB 10.6.23 vẫn là một bằng chứng riêng.
- CHƯA XÁC MINH: Race thật qua multi-worker, browser retry/clock-skew, account/thiết bị nhân viên thật, PHP/API qua MariaDB 10.6, hosting/production. D2/D005 vẫn mở.

## Hiệu chỉnh 2026-12-01 - Xác minh runner fail-closed

- ĐÃ XÁC MINH LOCAL: Runner PASS 42 sau khi bổ sung identity preflight cho từng request API, kiểm tra PHP và CLI dùng cùng account/grants, cùng xác nhận ID phiếu checkout được lưu. Lượt cuối: `protools_qa_http_a4129b4d12ac`, port `55914`, PHP 8.2.35, MariaDB 10.4.32-MariaDB; số scan/movement/audit/request đều `1`.
- AN TOÀN: Cleanup chỉ áp dụng lên root được lượt hiện tại tạo, từ chối reparse/đường dẫn có sẵn, xác nhận dừng đúng service trước khi xóa. Nếu chưa xác nhận dừng, dữ liệu QA được giữ nguyên.
- CHƯA XÁC MINH: UI/browser và clock-skew, race multi-worker, quyền nhân viên/thiết bị thật, PHP API trên MariaDB 10.6 và production vẫn mở.

## Kiểm tra grant cuối - 2026-12-01

- ĐÃ XÁC MINH LOCAL: Runner PASS 42 trên `protools_qa_http_26c9fc2791b9`, port 53233, PHP 8.2.35/MariaDB 10.4.32-MariaDB. Parser xác minh đủ grant suffix; chỉ chấp nhận authentication clause dự kiến của USAGE, cấm option/quyền thừa ở grant DML schema.

## Kiểm tra fail-closed cleanup cuối - 2026-12-01

- ĐÃ XÁC MINH LOCAL: PASS 42 với schema `protools_qa_http_529fc612db9a`, port 51214; PHP 8.2.35/MariaDB 10.4.32-MariaDB. Runner báo thất bại nếu không xác nhận service dừng; lượt này dừng và cleanup thành công.
## D005 race API trên MariaDB 10.6.23 - 2026-12-01

- DEV LOCAL: Kiểm tra identity datadir/port/bind/version trước DDL; runner pin runtime MariaDB 10.6.23 và chạy hai PHP process loopback.
- ĐÃ XÁC MINH LOCAL: PASS 49 trên PHP 8.2.35/MariaDB 10.6.23-MariaDB, schema `protools_qa_http_3678b44a5a6a`, port 55857. Latch xác nhận hai PHP PID `17168,24120`; hai session CNC và hai idempotency key khác nhau đua cùng token, kết quả một `200`/một `409`.
- ĐÃ XÁC MINH LOCAL: Một scan consumed, một movement ID 2 tính mọi trạng thái, một audit, một request của key thắng; key thua không ghi request; tool ID 2 ở `CNC_SHOP`, `total_uses=1`.
- ĐÃ XÁC MINH LOCAL: Recovery PASS 67 với clock-skew giả lập ±24 giờ qua Node VM; không thay thế browser acceptance.
- CLEANUP: Dừng đúng process và xóa QA artifacts riêng lượt chạy; không dùng datadir MariaDB có sẵn.
- CHƯA XÁC MINH: Browser thật, role/thiết bị thật, hosting và production. D2/D005 còn mở.
