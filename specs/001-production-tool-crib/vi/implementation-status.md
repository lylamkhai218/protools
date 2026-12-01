# Bằng chứng triển khai - 2026-11-05

Trạng thái: ĐANG TRIỂN KHAI LOCAL. CHƯA ĐƯA LÊN PRODUCTION. Task được đánh dấu hoàn tất chỉ chứng minh hành vi local đã có bằng chứng, không đồng nghĩa đã nghiệm thu thực tế hoặc production.

## Các kiểm chứng đã chạy

- Đã cài Specify CLI 1.3.0 và Graphify CLI 0.9.102; kiểm tra điều kiện đầu vào của feature thành công. Đã khôi phục tùy chỉnh skill agy ban đầu. Trạng thái integration cạnh nhau vẫn có cảnh báo metadata/manifest upstream, đã ghi trong `operations.md`; không tuyên bố là sạch.
- Đã dựng graph gồm 50 file mã nguồn, bao gồm Office/Kho, và 7 tài liệu được chọn. Đã truy vấn được vị trí mã nguồn. Một số file chỉ có entrypoint/dữ liệu không tạo node AST; phạm vi này đã được ghi rõ, không tuyên bố là bao phủ toàn bộ symbol.
- Kiểm tra cú pháp PHP 8.2.35 trên mã Office và cú pháp JavaScript đã qua.
- 45 kiểm tra nghiệp vụ SQLite cô lập đã qua: gửi lại yêu cầu, xung đột payload đổi, chặn sai quyền, tách nhận dao khỏi kiểm định, rollback lô lỗi, thu hồi quyền, sửa sai có lưu dấu vết, từ chối lượt quét hết hạn, kỹ sư đề nghị trả WIP và các mốc số dư.
- 14 kiểm tra HTTP đã qua trên PHP local: khách bị chuyển hướng/401, đăng nhập bằng mã nhân viên, danh sách dao đang giữ theo phạm vi và phân trang, không truy cập Office API thương mại, CSRF, token quét, tự nhận dao, xử lý gửi lại và từ chối payload khác.
- 3 kiểm tra phiên đã qua: polling đọc không gia hạn hoạt động, hết hạn đúng mốc 3.600 giây, thu hồi phiên.
- 6 kiểm tra quản trị nhân viên đã qua: yêu cầu Admin duyệt, giới hạn vai trò theo phạm vi, đổi mật khẩu ban đầu, khóa/thu hồi và nhật ký. Chưa tạo nhân viên thật.
- Fixture MariaDB 10.6.23 portable: chạy migration chỉ bổ sung hai lần; bảo toàn số lượng tại 0/1,99/2/2,01 m. Hai actor/kết nối tranh chấp cùng một dao cho kết quả một thành công, một 409 và chỉ một lượt mượn đang mở. Hai yêu cầu cấp cùng nguồn WIP cho một thành công, một 409 và không làm âm tồn.
- Đã đăng nhập và xem trang xưởng theo đúng phạm vi trong trình duyệt bằng fixture giả local. Chưa xác minh camera vật lý và giao diện điện thoại.
- `pnpm run lint` thành công. `pnpm run build`, tạo snapshot và sitemap 149 URL thành công khi trỏ `PROTOOLS_PYTHON` tới Python đang hoạt động.
- Công cụ rà soát literal secret trên mã Office đã qua. Giá trị cấu hình cũ được đưa ra ngoài `public/`, nhưng CHƯA đổi khóa bên ngoài.
- Đã thử OCR cục bộ trên ảnh toàn khay được cung cấp: mất 1.068 ms sau khi khởi tạo worker, điểm tin cậy 33 và văn bản nhận dạng không đáng tin. Đây chỉ là một ảnh thăm dò, không phải đo độ chính xác hay kết quả nghiệm thu theo từng hộp.

## Chưa kiểm chứng hoặc chưa hoàn tất

Chưa xác minh phiên bản PHP/schema production, chưa xoay và cấp khóa riêng, chưa có danh sách nhân viên thật và đối chiếu danh mục mã, chưa thử tối thiểu 300 lượt thực tế, chưa chạy hai ca đêm có giám sát, chưa hồi quy toàn bộ Office/điện thoại, chưa diễn tập khôi phục và phát hành. Đã triển khai và kiểm thử local thao tác sửa sai lượt cấp dao và đề nghị kỹ sư trả WIP. Đã có phân trang, tra cứu QR remnant bằng liên kết sâu và in tem; vẫn chưa kiểm thử vật lý camera/in tem và chưa nhập dữ liệu giá vốn nguồn đã xác minh. Xem các task bổ sung trong `tasks.md`.

## Truy vết yêu cầu tới task (thiết kế, không phải trạng thái hoàn thành)

Các bổ sung sau rà soát: graph hiện có 473 node/1.030 cạnh. Danh sách task còn phần cần làm về hosting thật, bằng chứng thực địa và phát hành. C004 và đề nghị trả WIP của kỹ sư hiện có bằng chứng kiểm thử local; nhập giá vốn theo nguồn vẫn chờ dữ liệu xác minh. Có task cho toàn bộ 20/20 yêu cầu (100% bao phủ ở mức thiết kế); đây KHÔNG phải 100% đã triển khai hoặc đã kiểm thử.

| Yêu cầu | Task |
|---|---|
| FR-001 | B002 |
| FR-002 | B003 |
| FR-003 | A002 |
| FR-004 | C001 |
| FR-005 | C002, F002 |
| FR-006 | D003 |
| FR-007 | D004 |
| FR-008 | A003, D001 |
| FR-009 | D002 |
| FR-010 | C003 |
| FR-011 | C004 |
| FR-012 | E001 |
| FR-013 | E002 |
| FR-014 | E003 |
| FR-015 | B004, E004 |
| FR-016 | A001, B001 |
| FR-017 | D005, F001 |
| FR-018 | T002 |
| FR-019 | T001, T003, F005 |
| FR-020 | F003, F004 |

Lưu ý kiểm tra: `git diff --check` phát hiện khoảng trắng cuối dòng vốn có trong các file Office cũ mới được đưa vào quản lý phiên bản. Không định dạng lại hàng loạt nội dung nghiệp vụ cũ chỉ để che cảnh báo nền. Cú pháp PHP, kiểm tra ứng dụng và build đã qua; không tuyên bố phần diff được staging hoàn toàn sạch whitespace.

## Cập nhật 2026-11-05 - Trang thử quét tem cô lập

- Đã thêm mã nguồn local tại `public/office/san-xuat/test/`: yêu cầu đăng nhập Office, giao diện dùng đúng font/màu Office, bố cục điện thoại, kiểm tra HTTPS/camera, hướng dẫn khắc phục quyền và màn hình đen, OCR khớp chính xác sau hai lần đọc, không ghi kho và không tải ảnh lên.
- `.htaccess` riêng của route chỉ bật camera cho chính trang này (`camera=(self)`); microphone và geolocation vẫn tắt. Không sửa `.htaccess` root hoặc chính sách Office dùng chung.
- `node --check` đã qua với JavaScript. Workspace không có PHP CLI nên chưa chạy được `php -l`. Trình duyệt local bị chuyển về màn hình đăng nhập Office, xác nhận route có chặn khách; không nhập thông tin đăng nhập.
- Chưa phát hành production. Lệnh kiểm tra từ môi trường này không đọc được site; trình duyệt chỉ tới được màn hình đăng nhập DirectAdmin. Chưa có phiên truyền file mã hóa đã xác thực. Các script phát hành đang dùng FTP thường và đích Office diện rộng nên không được dùng.
- Trước khi upload còn cần kiểm tra cú pháp/runtime PHP, fingerprint và thư viện thật trên host, backup đúng thư mục đích, xác minh header phản hồi live. Camera/OCR trên iPhone vẫn chưa được kiểm chứng. Theo dõi tại T039-T041.

### Đính chính trạng thái triển khai cuối - 2026-11-05

Bản PHP có xác thực nêu phía trên đã được thay trước khi hoàn tất bằng `public/office/san-xuat/test/index.html`. Trang cuối là HTML tĩnh, không dùng database hay đăng nhập Office vì trang sản xuất live đang có luồng truy cập khác và hiển thị khách; trang test không đưa ra dữ liệu bảo vệ và không có API ghi. Lần chuyển hướng về đăng nhập local chỉ áp dụng cho bản PHP đã bỏ. Route production và thư viện OCR hiện chưa có, nên trang tĩnh cuối vẫn chỉ ở local, chưa deploy.

### Đóng gói thư viện cô lập - 2026-11-05

Kiểm tra thêm cho thấy live cũng thiếu `/office/tool-scanner.js`. Trang test hiện dùng bản scanner và các file Tesseract đặt ngay trong `/office/san-xuat/test/`, tránh ghi đè file Office dùng chung. Theo hướng dẫn cài local của Tesseract.js 7, gói phát hành phải chứa bộ core tương thích; sẽ dùng đúng asset và mô hình tiếng Anh đã ghim phiên bản local, không tải mã OCR từ CDN bên thứ ba. Chưa xem được giao diện tĩnh cuối qua browser preview vì preview hiện chuyển về login; chưa upload file nào.

### Đã chuẩn bị gói phát hành - 2026-11-05

Gói cuối gồm trang tĩnh, header camera/CSP/cache riêng cho route, bản scanner tắt Blob worker, 22 file runtime Tesseract đã ghim phiên bản và mô hình tiếng Anh đã kiểm tra checksum. `scripts/package_office_scan_test.ps1` đã tạo `scratch/office-scan-test-release-20261105-135003/office-san-xuat-test-20261105-135003.zip`; SHA-256 gói là `310e5d9adeb65a2b62b71ba6cd8b1a95a13fc612222aecfd66473d3e5e04e8e9`. Gói chưa upload.

## Cập nhật 2026-11-25 - E003 chọn remnant theo server (local, chưa nghiệm thu)

- Thêm truy vấn chỉ đọc `production_remnant_best_fit` để tìm cuộn lẻ ngắn nhất đủ chiều dài trên toàn bộ nguồn tồn, không phụ thuộc 200 dòng đang hiển thị ở trình duyệt. API chỉ cho ADMIN/WAREHOUSE; POST cấp WIP kiểm tra lại lựa chọn dưới transaction/row lock. Chọn cuộn khác cuộn ngắn nhất hoặc bỏ qua remnant vẫn cần lý do.
- Khi cấp tiếp từ remnant đã có `unit_cost_landed_vnd`, WIP con kế thừa giá theo mét và giữ `parent_wip_id`; nguồn cuộn mới hoặc nguồn chưa có giá giữ `NULL`/`UNVERIFIED`. Không tự suy ra giá bình quân hay giá từ lô mua.
- Giao diện gợi ý qua API server, báo trạng thái tìm kiếm/kết quả bằng vùng status trợ thính; lựa chọn QR/thủ công được giữ để người dùng xác nhận.
- VERIFIED LOCAL: `C:\xampp\php\php.exe -l` cho `production_service.php`, `production_http.php`, `production_page.php`, `tests/production_domain.php`; `php tests/production_domain.php` -> `PASS 82 domain assertions` (SQLite fixture); `node --check public/office/production-workbench.js`; focused `git diff --check` sạch.
- E003 vẫn mở: chưa có chính sách/nguồn giá vốn đã xác minh cho cấp từ cuộn mới; chưa chạy MariaDB concurrency, chưa xác minh schema/PHP trên hosting, chưa có kiểm thử vật lý hoặc deploy. Không chạy migration hay ghi dữ liệu thật trong đợt này.
- Cập nhật số liệu kiểm chứng sau khi bổ sung 2 ca từ chối tham số dạng mảng cho endpoint: lần chạy cuối báo `PASS 84 domain assertions`; kết quả 82 ở dòng trước là lượt chạy trước đó.

## Cập nhật 2026-11-25 - D005 an toàn khi mất mạng (local, chưa nghiệm thu giao diện)

- Thêm trạng thái online/offline, đang gửi, kết quả chưa xác nhận và hết phiên trong workbench. Sự kiện online chỉ cập nhật thông báo, không tự gửi lại request hoặc tải lại dữ liệu.
- Với POST chưa nhận được phản hồi hoặc lỗi 5xx, giữ một marker trong `sessionStorage` gồm actor, action, SHA-256 payload digest và Idempotency-Key; không lưu dữ liệu form. Gửi lại đúng payload cùng actor dùng lại key; nội dung khác bị chặn để tránh giao dịch trùng. Nếu không lưu được marker thì giao diện yêu cầu giữ tab mở và nhờ quản lý đối chiếu.
- Offline được phát hiện trước fetch thì báo rõ thao tác chưa gửi. HTTP 401 tiếp tục chuyển về đăng nhập. Nhập mã dao thủ công yêu cầu lý do ở UI và phía service vốn đã xác thực lý do.
- VERIFIED LOCAL: `node tests/production_recovery.mjs` -> 8 assertions; `node --check` workbench/recovery JS; PHP lint trang/fixture; production domain fixture -> PASS 85 assertions; focused `git diff --check` sạch.
- D005 vẫn mở cho đến khi kiểm tra browser thật với offline/online, mất phản hồi, reload và bàn phím/mobile. Không deploy hoặc chạy migration; chưa kiểm chứng MariaDB/production.

## Cập nhật 2026-11-25 - F001 hỗ trợ bàn phím và mobile (local, chưa nghiệm thu)

- Ba hộp thoại dao sản xuất khai báo `role="dialog"`, `aria-modal`, tiêu đề và mô tả trợ thính. Modal thao tác và tem QR đóng khi nhấp thật bên ngoài khung; Escape dùng cơ chế `dialog` native. Đóng modal đưa focus về nút mở; scanner đưa focus vào nút chụp khi mở và trả về đúng nút gọi scanner khi đóng.
- Nâng control và nút thao tác trong bảng lên vùng chạm tối thiểu 48px theo design system; modal cuộn được, giới hạn theo `92dvh`, padding co lại trên mobile.
- VERIFIED LOCAL: JS syntax cho workbench/scanner; PHP lint cho trang; bộ domain SQLite 85 assertions; recovery 8 assertions; kiểm tra contract tĩnh của ba dialog, focus/dismissal hooks và CSS; `git diff --check` sạch.
- F001 vẫn mở: chưa chạy kiểm thử bàn phím và viewport trên trình duyệt/điện thoại thực, chưa chạy hồi quy Office cũ theo vai trò, và chưa đánh giá camera trên thiết bị. Không deploy, migration hoặc ghi production.

## Cập nhật 2026-11-25 - D001 kiểm tra khớp mã OCR chính xác (local, chưa nghiệm thu camera)

- Tách quy tắc tìm mã OCR thành hàm thuần dùng lại trong scanner: chỉ so khớp phân biệt hoa/thường theo ranh giới token, escape ký tự regex, bỏ qua mã rỗng/mục catalog sai kiểu và trả tất cả mục trùng để luồng hiện tại từ chối trường hợp mơ hồ.
- VERIFIED LOCAL: `node tests/tool_scanner_match.mjs` -> PASS 11 assertions; `node --check public/office/tool-scanner.js`; `git diff --check` sạch.
- D001 vẫn mở: chưa kiểm thử quyền camera, dừng camera khi chuyển app, khởi tạo/hủy worker và độ chính xác OCR trên Android/iPhone hoặc ca đêm. Không deploy, migration hay ghi production.

## Cập nhật 2026-11-25 - T039 kiểm soát trang thử quét độc lập (local, chưa nghiệm thu route)

- Modal scanner tĩnh khai báo role/ARIA đầy đủ. Thêm kiểm tra hồi quy cho HTML tĩnh/read-only, script và OCR asset cùng route, giới hạn duy nhất fetch ứng dụng là file WASM ZXing local, không có Office API/write endpoint, CSP chỉ cấp camera và responsive/focus CSS.
- VERIFIED LOCAL: `node tests/isolated_scan_page.mjs` -> PASS 31 assertions; `node --check` bốn script scan; logo, ZXing WASM, Tesseract worker và ngôn ngữ `eng` tồn tại; `git diff --check` sạch.
- T039 vẫn mở cho đến khi xem route/response header trong browser; không phát hành. T040/T041 và kiểm thử camera trên thiết bị thật vẫn mở. Không deploy, migration hoặc ghi production.

## Cập nhật 2026-11-25 - D005 nhận diện 401 trước khi parse JSON (local)

- Tách bắt lỗi fetch khỏi giải mã response. HTTP 401 được nhận ra trước `response.json()`, vì vậy trang vẫn chuyển về đăng nhập khi gateway/server trả body HTML hoặc JSON lỗi.
- Body của response khác 401 không hợp lệ hoặc không phải object: thao tác đọc báo lỗi tải lại; thao tác ghi giữ idempotency marker ở trạng thái chưa xác nhận để đối chiếu, không báo thành công và không tự gửi lại.
- VERIFIED LOCAL: `node tests/production_recovery.mjs` -> PASS 14 assertions gồm 401 body lỗi, JSON hợp lệ/sai dạng và thứ tự xử lý workbench; `node --check` workbench/recovery/test; domain SQLite -> PASS 85 assertions; `git diff --check` sạch.
- D005 vẫn mở cho kiểm thử browser offline/online, mất phản hồi sau commit, reload, và hồi quy theo vai trò. Không deploy, migration hoặc ghi production.

## Cập nhật 2026-11-25 - D001 giải phóng tài nguyên khi lỗi vòng đời OCR (local)

- Tách giải phóng camera/worker khỏi thao tác đóng dialog và dùng chung cho đóng bình thường lẫn lỗi khởi tạo. Khi canvas OCR không khả dụng, stream được dừng, worker bị terminate, `video.srcObject` được xóa và lỗi vẫn hiển thị trong dialog.
- Thêm test lifecycle giả lập: đóng khi quyền camera còn pending thì dừng stream đến muộn; đóng giữa lượt OCR thì hủy callback/lịch poll; thiếu canvas context thì giải phóng stream/worker.
- VERIFIED LOCAL: `node tests/tool_scanner_lifecycle.mjs` -> PASS 10 assertions; exact-match -> PASS 11; recovery -> PASS 14; domain SQLite -> PASS 85; JS syntax và `git diff --check` đạt.
- D001 vẫn mở: chưa thử permission/camera/worker trên Android/iPhone hoặc ca đêm. Không deploy, migration hay ghi production.

## Cập nhật 2026-11-25 - E003 giới hạn hiển thị và làm rõ trạng thái giá vốn (local)

- Workbench chỉ trả `unit_cost_landed_vnd` và `consumed_cost_vnd` cho ADMIN/ACCOUNTANT; phản hồi của WAREHOUSE/ENGINEER loại bỏ hai trường này.
- Với người có quyền xem giá vốn, WIP đang thi công hiển thị giá nguồn theo mét nếu có dữ liệu đã ghi nhận, đồng thời nêu rõ chi phí tiêu hao chưa quyết toán. Giá vốn null/thiếu trường được biểu thị là chưa xác minh; giao dịch hoàn thành không còn bị diễn giải nhầm thành WIP đang hoạt động.
- VERIFIED LOCAL: PHP lint cho `production_service.php`; `tests/production_domain.php` -> PASS 88 assertions với SQLite fixture, gồm kiểm tra trường giá vốn theo vai trò và giá nguồn đã xác minh; `node --check public/office/production-workbench.js`; `pnpm run lint`; focused `git diff --check`.
- UNVERIFIED: tài khoản/phiên Office thật theo vai trò, MariaDB concurrency, schema/PHP trên hosting và giá vốn nguồn cho tồn nguyên cuộn. E003 còn mở; không deploy, migration hoặc ghi production.

## Cập nhật 2026-11-25 - E003 tách giá trị phế liệu khỏi chi phí tiêu hao (local)

- Bổ sung cột nullable `scrap_cost_vnd` bằng migration chỉ thêm cột. Khi giá vốn nguồn hợp lệ đã có, quyết toán lưu riêng chi phí chiều dài tiêu hao và giá trị chiều dài đưa vào phế liệu; dữ liệu nguồn chưa có giá vốn giữ cả hai giá trị ở `NULL`. Không backfill hay suy ra giá cho tồn nguyên cuộn.
- Workbench tài chính hiển thị giá trị phế liệu khi có phế liệu và dữ liệu giá đã xác minh; WAREHOUSE/ENGINEER không nhận trường mới. Tính chi phí được bảo vệ khi schema cũ chưa có các cột optional.
- VERIFIED LOCAL: `production_migrate()` chạy lặp trong SQLite fixture; PHP lint schema/service/domain test; domain suite PASS 93 assertions, gồm null-cost và kiểm tra bảo toàn giá trị cho case 2,00 m cấp, 1,99 m phế liệu ở 30.000 đ/m; JS syntax, TypeScript lint và focused diff check.
- UNVERIFIED: MariaDB concurrency/rounding, trạng thái cột trên hosting, nguồn giá vốn được kế toán xác minh và quy tắc hạch toán phế liệu thực tế. E003 còn mở; không chạy migration, deploy hay ghi production.
- Đính chính số assertions: lượt cuối PASS 94 sau khi thêm kiểm tra projection giá phế liệu trên workbench Kế toán; 93 là kết quả trước đó.

## Cập nhật 2026-11-25 - E003 kiểm thử vòng nhập lại và cấp hết cuộn lẻ (local)

- Mở rộng fixture: cấp 3,00 m từ remnant có giá vốn 30.000 đ/m, nhập lại 2,02 m, cấp lại 1,00 m rồi cấp hết 1,02 m. Quan hệ cha, QR, số dư và giá vốn/m được giữ; tổng chi phí tiêu hao qua ba phiếu bằng 90.000 đ.
- Remnant có số dư 0 vẫn còn dòng lịch sử nhưng `production_remnant_resolve` từ chối QR với 404 và best-fit loại khỏi kết quả. UI hiển thị `Đã cấp hết`, không cho in tem hoặc đưa QR hết số dư vào tập ứng viên scan.
- VERIFIED LOCAL: production domain SQLite smoke -> PASS 102 assertions; `tests/production_remnant_ui.mjs` -> PASS 3 assertions; PHP test lint, workbench/test JS syntax và focused diff check.
- UNVERIFIED: MariaDB row locking/concurrency, browser thật và lượt in tem vật lý, hosting và dữ liệu kho thực tế. E003 còn mở; không deploy, migration hay ghi production.

## Cập nhật 2026-11-25 - E003 kiểm thử tranh chấp remnant trên MariaDB 10.6 (local)

- Mở rộng fixture disposable để hai actor/kết nối PHP đồng thời cấp 6,00 m từ cùng remnant 10,00 m. Kết quả phải có đúng một giao dịch thành công và một xung đột 409; remnant còn 4,00 m, một WIP con giữ `parent_wip_id` và giá vốn 30.000 đ/m, tồn nguồn giảm đúng một lần.
- VERIFIED LOCAL: MariaDB 10.6.23; `tests/production_race.py` PASS cho migration bổ sung hai lần, 4 biên bảo toàn chiều dài, race cấp dao, race cấp WIP nguyên cuộn và race cấp remnant. Database chỉ là `protools_test_20261105` trong `scratch/mariadb-data`; server bind `127.0.0.1:33316` và đã dừng sau lượt chạy.
- UNVERIFIED: khóa hàng/schema trên hosting, vai trò Office production, giá vốn thực từ Kế toán, browser/in tem và dữ liệu kho vật lý. E003 vẫn mở; không chạy production migration, ghi production hoặc deploy.

## Cập nhật 2026-11-26 - F001 nhãn truy cập cho nút đóng dialog (local)

- Thêm `aria-label="Đóng cửa sổ"` cho nút đóng dialog xác nhận thao tác và dialog tem QR; nút đóng scanner đã có nhãn này.
- VERIFIED LOCAL: `tests/production_dialog_accessibility.mjs` -> PASS 20 assertions về role/modal/title, nhãn nút đóng, mở và khôi phục focus, Escape cleanup, backdrop, focus-visible và kích thước mobile; PHP lint, syntax workbench/scanner JS và `git diff --check` đạt.
- F001 vẫn mở: chưa kiểm tra bàn phím/viewport trên browser và thiết bị thật, hồi quy Office theo vai trò hoặc camera thật. Không deploy, migration hay ghi production.

## Cập nhật 2026-11-26 - F001 hợp đồng modal ERP chính (local)

- Thêm regression contract cho các modal báo giá, nhập kho và xuất kho trong `public/office/index.php`: role/aria-modal/title, nhãn nút đóng, mở modal, focus SKU, đóng bằng Escape và nhấp backdrop.
- VERIFIED LOCAL: `node tests/office_core_modal_contract.mjs` -> PASS 21 assertions; chỉ đọc markup/source, không khởi tạo phiên hay gọi API.
- F001 vẫn mở: chưa kiểm tra bàn phím, viewport và hồi quy Office theo vai trò trên browser/thiết bị thật. Không deploy, migration hay ghi production.

## Cập nhật 2026-11-26 - F001 giữ Tab trong modal Office (local)

- Bổ sung vòng focus bàn phím cho modal Office đang mở trên cùng theo `z-index`. `Tab` ở control cuối quay về control đầu, `Shift+Tab` ở control đầu quay về cuối; nếu focus ra ngoài thì đưa vào modal theo hướng phím. Control disabled, ẩn, `aria-hidden` và không tabbable không lọt vào danh sách focus.
- VERIFIED LOCAL: `tests/office_modal_focus.mjs` -> PASS 19 assertions chạy trực tiếp helper trích từ source; hợp đồng 3 modal báo giá/nhập/xuất -> PASS 24; hợp đồng dialog production -> PASS 20; PHP lint và `git diff --check` đạt.
- F001 vẫn mở: chưa thao tác keyboard thật trên browser, chưa đo viewport/mobile và chưa chạy hồi quy role thật. Không deploy, migration hay ghi production.

## Cập nhật 2026-11-27 - F001 kiểm tra bàn phím trên fixture browser local

- Dựng fixture tạm trong `scratch/f001-modal-focus-fixture.html`: dùng CSS block, focus helper và key listener trích từ `public/office/index.php`; markup/modal opener là fixture riêng. Không có đăng nhập, session, API, DB hoặc production access.
- VERIFIED LOCAL BROWSER (Thorium desktop fixture): `Shift+Tab` từ close control đầu vòng đến control cuối; `Tab` từ control cuối vòng về close control đầu; focus ring vẫn nhìn thấy.
- UNVERIFIED: đây chưa phải trang Office chạy thật; chưa thử modal lồng nhau, Escape/backdrop trong browser, viewport 375 px/landscape hoặc hồi quy role. F001 vẫn mở; không deploy, migration hay ghi production.

## Cập nhật 2026-11-27 - F001 xác minh modal lồng và hành vi đóng trên fixture browser

- Tiếp tục fixture local chỉ dùng CSS, focus helper, key listener và backdrop listener trích từ `public/office/index.php`; markup/opener là riêng cho fixture. Không đăng nhập, không session/API/DB, không gọi Office và không truy cập production.
- VERIFIED LOCAL BROWSER (Thorium, desktop): mở báo giá tự focus `#add-sku`; mở modal nhập lồng tự focus `#rcpt-sku`; `Shift+Tab` từ control đầu quay về cuối và `Tab` từ control cuối quay về đầu trong modal trên cùng; focus ring nhìn thấy. `Escape` đóng cả modal nhập lồng và báo giá; nhấp vùng backdrop ngoài `.modal-card` đóng overlay (`active=0`).
- UNVERIFIED: viewport 375 px/landscape, Office thật với hồi quy theo vai trò, thiết bị di động và camera thật. F001 vẫn mở. Không deploy, migration hoặc ghi production.
## Cập nhật 2026-11-27 - F001 bổ sung responsive viewport emulation

- VERIFIED LOCAL BROWSER (fixture, DevTools Responsive): ở 375x812 portrait, modal báo giá và modal nhập lồng hiển thị trong khung chiều rộng; ở 844x390 landscape, modal nhập lồng cùng các nút thao tác vẫn nằm trong viewport. Không thấy nội dung bị cắt ngang trong hai ảnh kiểm tra.
- Đây là emulation trên fixture local, không phải nghiệm thu Office production hoặc điện thoại thật. Các hồi quy theo vai trò, Safari/iPhone, Android và camera vẫn chưa xác minh; F001 tiếp tục mở.

## Cập nhật 2026-11-27 - F001 trả focus về nút mở modal (local)

- Ba luồng mở báo giá/nhập/xuất ghi lại control đang focus trước khi mở modal gốc. Khi đóng, `closeModals()` ẩn overlay rồi khôi phục focus nếu opener còn trong DOM; không thay opener gốc khi mở modal lồng và bỏ qua opener đã bị gỡ hoặc `document.body`.
- VERIFIED LOCAL: `tests/office_modal_focus.mjs` -> PASS 25 assertions; `tests/office_core_modal_contract.mjs` -> PASS 30; `tests/production_dialog_accessibility.mjs` -> PASS 20. Fixture browser dùng đúng helper capture/restore và close handler từ `public/office/index.php`: `Escape` trong modal lồng trả focus về `open-quotation`; backdrop trả focus về `open-receipt`.
- UNVERIFIED: PHP lint không chạy được vì `php` không có trong PATH; chưa hồi quy trên Office thật theo vai trò hoặc thiết bị thật. F001 vẫn mở. Không deploy, migration hoặc ghi production.

## Cập nhật 2026-11-27 - D005 xóa lý do ngoại lệ sau khi cấp dao được xác nhận (local)

- Sau khi API xác nhận cấp dao thành công, xóa mã dao và lý do nhập ngoại lệ khỏi form. Nếu request lỗi hoặc chưa rõ kết quả, form vẫn giữ nguyên để đối chiếu/gửi lại đúng payload; lần nhập ngoại lệ tiếp theo vẫn bắt buộc nhập lý do mới.
- VERIFIED LOCAL: `node tests/production_recovery.mjs` -> PASS 16 assertions, gồm kiểm tra lý do chỉ bị xóa sau xác nhận và chế độ nhập tay tiếp tục yêu cầu lý do; `node --check` workbench/test và `git diff --check` đạt.
- UNVERIFIED: chưa kiểm tra browser với offline/online và phản hồi mất sau commit, chưa hồi quy Office theo vai trò/thiết bị thật. D005 vẫn mở. Không deploy, migration hoặc ghi production.

## Cập nhật 2026-11-27 - D001 xử lý camera ngắt và hủy lúc video đang mở (local)

- Nếu scanner bị đóng trong khi `video.play()` còn chờ, không khởi tạo OCR worker sau đó. Khi track camera kết thúc ngoài dự kiến, scanner đóng, dừng stream/worker, bỏ polling và phát thông báo lỗi cho workbench; callback cấp dao không được chạy.
- VERIFIED LOCAL: `node tests/tool_scanner_lifecycle.mjs` -> PASS 16 assertions; exact OCR match -> PASS 11; isolated scan page contract -> PASS 31; JS syntax và `git diff --check` đạt.
- UNVERIFIED: chưa thử quyền/camera, camera bị ngắt, thiết bị Android/iPhone hoặc ca đêm thật. D001 vẫn mở. Không deploy, migration hoặc ghi production.

## Cập nhật 2026-11-27 - D001 kiểm thử từ chối quyền và hủy khi worker đang khởi tạo (local)

- Bổ sung regression cho quyền camera bị từ chối và đóng scanner khi `Tesseract.createWorker()` còn chờ. Kiểm tra thông báo hướng dẫn còn hiện, worker đến muộn bị terminate và camera được giải phóng.
- VERIFIED LOCAL: `node tests/tool_scanner_lifecycle.mjs` -> PASS 20 assertions; scanner/test JS syntax và focused `git diff --check` đạt.
- UNVERIFIED: permission prompt và lifecycle camera trên Android/iPhone thật, tem thật và ca đêm. D001 vẫn mở. Không deploy, migration hoặc ghi production.

## Cập nhật 2026-11-27 - Nạp thử SQL CNC trên MariaDB local

- VERIFIED LOCAL: PowerShell khởi động MariaDB portable 10.6.23 chỉ bind `127.0.0.1:33316`; `tests/production_mariadb.php` chuẩn bị riêng database `protools_test_20261105`, sau đó client `mysql` chạy `SOURCE draft_tt_tool_instances.sql`.
- VERIFIED LOCAL: hậu kiểm xác nhận thêm đúng 3.120 dòng, 3.120 mã duy nhất; không có `self_checkout_enabled` bật và không có trạng thái/vị trí enum rỗng.
- CLEANUP: chạy lại fixture để trả database về một dòng tổng hợp ban đầu; máy chủ MariaDB đã dừng. Không có kết nối hoặc ghi production.
- Production import vẫn chưa chạy. Checklist còn yêu cầu tạo 13 tài khoản xưởng, đối soát 229 phiếu nợ và 21 dao tại máy, Tech Lead rà lại và backup `.sql` trước thao tác production.

## Cập nhật 2026-11-27 - E005 tìm nguồn tồn vượt giới hạn 200 dòng (local)

- Phát hiện workbench chỉ nạp 200 nguồn tồn theo SKU, không có tra cứu để chọn nguồn đứng sau giới hạn.
- Thêm API `production_stock_search` chỉ cho ADMIN/WAREHOUSE, tìm SKU/tên/vị trí bằng prepared query, escape `%`, `_`, giới hạn 50 kết quả và bỏ nguồn đã hết khả dụng. Giao diện có debounce 300 ms, bỏ kết quả cũ khi request mới hơn và chèn lựa chọn bằng helper `option()` dùng `textContent`.
- VERIFIED LOCAL: `tests/production_domain.php` PASS 110 assertions (SQLite); `tests/production_stock_search.mjs` PASS 9 assertions; PHP lint cho service/router/page/domain fixture, `node --check` workbench và focused `git diff --check` đạt.
- UNVERIFIED: MariaDB/hosting SQL execution, đăng nhập theo vai trò trên browser, độ chính xác dữ liệu tồn kho thật và deploy. E005 hoàn thành cục bộ; không migration, ghi production hay deploy.

## Bổ sung 2026-11-27 - Giới hạn MariaDB fixture cho E005

- `mysqld` 10.6.23 ghi log sẵn sàng, nhưng kết nối TCP từ sandbox tới `127.0.0.1:33316` bị hệ điều hành từ chối với mã 10013; không chạy được `tests/production_mariadb.php`. Không còn tiến trình/listener MariaDB sau lượt thử. Test MariaDB cho tìm kiếm đã được thêm vào fixture để chạy khi quyền localhost khả dụng.

## Cập nhật 2026-11-27 - E006 khóa nguồn tồn cũ khi đang tra cứu (local)

- Khi từ khóa nguồn tồn thay đổi, giao diện xóa lựa chọn và liên kết remnant trước đó, khóa select trong lúc debounce/API đang chạy, và chỉ mở lại sau phản hồi mới nhất thành công. Khi xóa từ khóa, danh sách ban đầu được khôi phục và remnant cũ vẫn bị xóa; lỗi tìm kiếm giữ select khóa để không gửi nhầm nguồn.
- VERIFIED LOCAL: `tests/production_stock_search.mjs` PASS 12 contract assertions; `tests/production_domain.php` PASS 110 SQLite assertions; workbench/test JavaScript syntax và focused `git diff --check` đạt.
- UNVERIFIED: thao tác browser thật, MariaDB/hosting, phiên WAREHOUSE/Admin production và dữ liệu kho thật. E006 hoàn thành cục bộ; không migration, ghi production hay deploy.

## Cập nhật 2026-11-28 - T039 sửa focus và cô lập luồng scanner (local)

- ĐÃ XÁC MINH LOCAL: Scanner OCR trả focus về nút mở còn hiển thị, chuyển sang nút quét OCR nếu nút mở đã ẩn; các chuyển tiếp barcode/chọn ảnh dừng OCR mà không kéo focus về nút OCR. Handler modal OCR không đóng scanner barcode đang hoạt động và không còn gọi stop trùng khi đóng.
- ĐÃ XÁC MINH LOCAL: Contract trang cô lập PASS 35; regression focus PASS 6; lifecycle scanner dùng chung PASS 20; exact OCR matching PASS 11; kiểm tra cú pháp JS và focused `git diff --check` đạt.
- CHƯA XÁC MINH: Camera/barcode/OCR trên browser/iPhone thật, header route trên host và phát hành. T039 còn mở cho nghiệm thu; T040/T041 chưa hoàn tất. Không ghi database hoặc deploy.

## Cập nhật 2026-11-28 - T040 kiểm tra toàn vẹn gói phát hành (local)

- LOCAL: Gói scanner chỉ lấy danh sách tệp allowlist và chỉ đặt dưới `public_html/office/san-xuat/test/`; từ chối path traversal, thiếu tệp, source link và tập OCR khác manifest asset đã cài.
- ĐÃ XÁC MINH LOCAL: 22 asset OCR khớp SHA-256; manifest mô hình tiếng Anh khớp cả hai nguồn; ZIP có đúng 33 entry, dùng dấu `/` chuẩn và hash byte khớp nguồn. Gói: `scratch/office-scan-test-release-20261128-083447/office-san-xuat-test-20261128-083447.zip`; SHA-256 `d9c17d6d26a97924be16513b48de9127cc2e0be8f0ee2528bed940e4f42b022d`.
- NGUYÊN NHÂN/SỬA: `ZipFile.CreateFromDirectory` trên Windows ghi `\` vào entry ZIP; preflight đã phát hiện. Script tạo entry thủ công với đường dẫn `/` portable và kiểm tra hash từng tệp trong archive.
- CHƯA XÁC MINH: Browser localhost trả `ERR_CONNECTION_REFUSED`; chưa kiểm tra route/header live, backup host qua kênh xác thực, phát hành, rollback hoặc iPhone 13. T039/T040/T041 vẫn mở; không ghi host/database.

## Cập nhật 2026-11-28 - Công cụ ghi đo OCR T032 (local)

- Trang scanner cô lập hỗ trợ ghi lượt thử có cấu trúc trong bộ nhớ tab. Người dùng bắt đầu giờ sau khi camera/OCR sẵn sàng; lần hiện chính xác mã chuẩn đầu tiên dừng thời gian nhận dạng. Lịch sử ứng viên OCR thô và thời điểm được giữ lại để người kiểm tra ghi nhận mã hợp lệ bị đọc nhầm kể cả khi khung sau đã sửa đúng. Timeout và lượt gián đoạn được ghi riêng.
- Tóm tắt nghiệm thu kiểm tra >=300 lượt, >=30 mã mẫu duy nhất, >=95% lần hiện mã chính xác trong 3 giây và không có mã hợp lệ khác bị người thao tác xác nhận. CSV giữ cột field-test hiện hữu và bổ sung số khung, timestamp, lịch sử ứng viên OCR. Bắt buộc có hai tên xác minh trong trường `verified_by` hiện có.
- ĐÃ XÁC MINH LOCAL: Contract core, contract trang (43 assertion), harness vòng đời scanner, focus (6), exact matching (11), shared scanner lifecycle (20), cú pháp JS liên quan và focused diff check đều đạt. Harness camera/OCR dùng giả lập, không phải bằng chứng thiết bị thật.
- ĐÃ XÁC MINH LOCAL: Gói cô lập có 34 entry allowlist; đã kiểm đủ 22 asset OCR và hash từng entry. ZIP SHA-256 `e1797ded0fd90fc8f472e26ceb73a25cc1fc4b56ea17c101ff96c59cb61e5089`.
- CHƯA XÁC MINH: Tem và lượt đo thực địa, camera browser/iPhone thật, nghiệm thu giao diện điện thoại, route/header host, backup/phát hành/rollback xác thực và production. T032/T039/T040/T041 vẫn mở. Không ghi database hoặc host.

## Cập nhật 2026-11-28 - D005 gửi lại chính xác lượt quét chưa rõ kết quả (local)

- ĐÃ XÁC MINH LOCAL: `production_scan_create` giữ payload mơ hồ chỉ trong bộ nhớ tab và có nút retry chủ động sử dụng idempotency key ban đầu. Chặn tạo lượt quét mới khi chưa xác định kết quả; retry thành công khôi phục trạng thái xác nhận lượt scan.
- ĐÃ XÁC MINH LOCAL: Bộ recovery PASS 26 assertion; JS syntax, PHP lint page/router/service và focused diff check đều qua.
- CHƯA XÁC MINH: Browser thật với offline/online và mất response sau commit, reload, nghiệm thu role/thiết bị, hosting hay production. D005 vẫn mở; không SQL, ghi database/host, migration hoặc deploy.

## Bổ sung 2026-11-28 - D005 kiểm thử động retry

- ĐÃ XÁC MINH LOCAL: `tests/production_recovery.mjs` PASS 42 assertion. Harness local chạy hàm API workbench và recovery helper với fetch/server giả lập ba lỗi mơ hồ (mất mạng, JSON hỏng, HTTP 5xx sau commit mô hình), kiểm tra cùng request body/key và khôi phục scan token.
- ĐÃ XÁC MINH LOCAL: UI cảnh báo payload ảnh trong bộ nhớ mất nếu tải lại hoặc đóng tab; JS syntax và focused diff check qua.
- CHƯA XÁC MINH: Browser thật, PHP API, MariaDB, role/thiết bị, hosting và production. D005 vẫn mở; không SQL, ghi database hay deploy.

## Bổ sung 2026-11-28 - D005 regression handler nút retry

- ĐÃ XÁC MINH LOCAL: Bộ recovery PASS 48 assertion. Harness Node VM chạy trực tiếp API workbench, handler nút retry và recovery helper với DOM tối giản; xác minh ba ca lỗi mơ hồ, trạng thái nút, request body/key, marker và callback phục hồi scan.
- CHƯA XÁC MINH: OS chặn request HTTP loopback từ sandbox tới PHP static server tạm và server đã dừng. Chưa kiểm tra browser/API, MariaDB, role/thiết bị, hosting hay production. D005 vẫn mở; không SQL, ghi database hoặc deploy.

## Cập nhật 2026-11-28 - F001 giữ focus sau khi làm mới bảng thao tác

- ĐÃ XÁC MINH LOCAL: Dialog thao tác trả focus về opener nếu còn trong DOM; sau thao tác thành công, nếu tải lại bảng đã xóa opener thì đưa focus đến nút `Tải lại` ổn định.
- ĐÃ XÁC MINH LOCAL: `tests/production_dialog_accessibility.mjs` PASS 24 assertion, có tương tác Node VM với `openAction()` thật; D005 recovery PASS 48; remnant UI PASS 3; JS syntax và diff check tập trung đạt.
- CHƯA XÁC MINH: Browser/mobile và bàn phím thật, hồi quy Office theo role, thiết bị thật. F001 vẫn mở; không ghi database hay deploy.

## Bổ sung 2026-12-01 - D005 PHP HTTP qua MariaDB

- **DEV LOCAL:** Thêm runner PowerShell cô lập `tests/run_production_d005_mariadb_http.ps1`, fixture seed-only, verifier CLI read/mutate có kiểm tra identity, và test Node API HTTP. Runner dùng schema/datadir mới, tài khoản app DML riêng; router chỉ nhận loopback và health phải xác nhận đúng MariaDB, PHP, session, rate-limit trước khi gọi API. Telegram được khóa rỗng trong config QA.
- **ĐÃ XÁC MINH LOCAL:** PASS 42 với PHP 8.2.35, MariaDB 10.4.32-MariaDB, schema `protools_qa_http_0f1867380eac`, port 51601, bind loopback. Cả response scan và checkout đều bị reset sau commit rồi retry cùng key; kết quả token/deadline và checkout khớp, số bản ghi nghiệp vụ scan/movement/audit/request lần lượt là 1. Kiểm tra guest/CNC/Warehouse/Inspector/Admin và các ca 409 đều đạt. Domain PASS 118; recovery PASS 65.
- **CLEANUP:** Xóa đúng datadir, tài khoản/SQL QA, session/rate-limit, log/config và dừng đúng PHP/MariaDB process. Không dùng database production hoặc datadir có sẵn.
- **CHƯA XÁC MINH:** Race qua multi-worker, retry UI/browser và clock-skew, vai trò/thiết bị của nhân viên thật, API qua MariaDB 10.6, hosting/production. D2/D005 còn mở; không deploy hay ghi database production.

## Hiệu chỉnh 2026-12-01 - Chạy lại runner fail-closed cuối cùng

- **ĐÃ XÁC MINH LOCAL:** Sau khi router fail-closed khi thiếu QA marker và xác minh DB identity ở mỗi request Office API/page, đồng thời đối chiếu `CURRENT_USER()` và grant giữa PHP/CLI, runner PASS 42: schema `protools_qa_http_a4129b4d12ac`, port `55914`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`. Checkout trả movement ID tồn tại; toàn phạm vi scan/movement/audit/request đều đúng một bản ghi.
- Hai lượt kiểm tra health trước đó dừng vì alias SQL dành riêng, chưa gửi API request; từng datadir/process riêng đều được cleanup. Đổi alias xong, lượt kế tiếp PASS.
- **AN TOÀN DỌN DẸP:** Chỉ xóa đường dẫn do lượt chạy tạo, từ chối root có sẵn/reparse point, xác nhận process dừng trước khi xóa datadir; nếu chưa dừng thì giữ lại và báo đường dẫn QA.

## Xác minh grant parser cuối - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** Sau khi parser xét cả suffix của grant, runner vẫn PASS 42 trên `protools_qa_http_26c9fc2791b9`, port `53233`, PHP `8.2.35`, MariaDB `10.4.32-MariaDB`; grant web account không có quyền grant-option; scan/movement/audit/request đều `1/1/1/1`.

## Xác minh hành vi cleanup cuối - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** Sau khi runner được đặt trả lỗi nếu không xác nhận dừng service, lượt cuối PASS 42 với schema `protools_qa_http_529fc612db9a`, port `51214`, PHP 8.2.35/MariaDB 10.4.32-MariaDB. Đã xác nhận services dừng và đường dẫn QA được xóa.
- **AN TOÀN:** Nếu process không dừng, runner giữ và báo đường dẫn QA, trả trạng thái thất bại thay vì xóa datadir đang mở hoặc báo PASS.
## Hiệu chỉnh D005 - Race API qua hai PHP process - 2026-12-01

- **ĐÃ XÁC MINH LOCAL:** Runner PASS 49 trên PHP 8.2.35/MariaDB `10.6.23-MariaDB`, schema mới `protools_qa_http_3678b44a5a6a`, port DB 55857, bind `127.0.0.1`. Root CLI xác minh datadir/port/bind/version trước DDL; health và Admin API assert exact version.
- Hai session CNC riêng gửi cùng scan token cho tool ID 2 qua PHP PID `17168,24120`, đồng bộ tại latch QA. Kết quả một `200`, một `409`; một scan đã tiêu thụ, đúng một movement ID 2 tính cả phiếu đóng, một audit và một request của key thắng; key thua không có request; `total_uses=1`.
- `tests/production_recovery.mjs` PASS 67, mô phỏng workstation clock-skew ±24 giờ qua Node VM; chưa phải browser thật.
- **CLEANUP:** Dừng đúng hai PHP process và MariaDB; xóa run-scoped QA artifacts. `scratch/mariadb-data` được giữ nguyên và không dùng.
- **HIỆU CHỈNH:** Runner pin runtime đóng gói, `basedir` là thư mục trên `bin`, bỏ `-MariaDbBin`; biến SQLite unset/rỗng đều được xem là không cấu hình.
- **CHƯA XÁC MINH:** Browser/workbench và clock-skew thật, tài khoản/thiết bị nhân viên thật, hosting/production. D2/D005 còn mở.
- **ĐÃ XÁC MINH LOCAL (hiệu chỉnh 2026-12-01):** `tests/run_production_d005_mariadb_http.ps1 -RunBrowser` PASS 49 kiểm tra API/race và 43 kiểm tra Chromium với PHP `8.2.35`, MariaDB `10.6.23-MariaDB`, schema mới `protools_qa_http_1b801935d117`, cổng DB `58588`, bind loopback. Identity datadir/port/bind/version được xác nhận trước DDL.
- Browser CNC synthetic đi qua login và workbench Office thật với lệch `Date` `+24h`/`-24h`. Proxy local trả 502 sau commit scan-create; UI hiện trạng thái bất định và nút retry. Retry dùng nguyên body/key, token và hạn tuyệt đối giữ nguyên, thời gian còn lại được cập nhật hợp lệ.
- Mỗi kịch bản xác nhận một scan, checkout request, movement đang mở, audit và một lần tăng lượt dùng. Callback scanner được giả lập; chưa test camera/OCR. API riêng đã kiểm tra reset TCP thật.
- **DỌN DẸP:** Datadir/profile/session/rate-limit riêng của lượt chạy đã biến mất và cổng `58588` đóng. Windows policy chặn truy vấn command line tiến trình; không tuyên bố đã chứng minh PID vắng mặt qua truy vấn đó.
- **CHƯA XÁC MINH:** Scanner/camera và nhân sự/thiết bị thật, hosting, production DB/deploy. D2/D005 vẫn mở cho các cổng vận hành này.
