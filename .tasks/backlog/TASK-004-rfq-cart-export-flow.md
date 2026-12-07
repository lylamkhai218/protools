# TASK-004: RFQ CART SUBMISSION & PROJECT QUOTE EXPORT

* **Task ID:** `TASK-004`
* **Tiêu đề:** Hoàn thiện Luồng Giỏ Báo Giá và Xuất Bảng Dự Toán PDF
* **Trạng thái:** Backlog
* **Yêu cầu liên quan:** `FR-03.1`, `FR-03.2`, `FR-03.3`, `BR-03.1`, `UC-03`
* **Mô tả:** Xây dựng tính năng xuất bảng tổng hợp báo giá ra file PDF/Excel có đầy đủ thông tin T&T Vina, mã RFQ và danh mục SKU đã chọn.

## Tiến độ 2026-11-27 - Xuất RFQ CSV và bản in PDF

- **LOCAL:** Bổ sung CSV UTF-8 có BOM để mở bằng Excel, gồm thông tin T&T Vina, mã tham chiếu, thông tin người yêu cầu, SKU, tên/hãng, số lượng, đơn vị, giá tham khảo và ghi chú. Ô CSV được quote đúng và chặn giá trị mở đầu bằng công thức.
- **LOCAL:** Bản in A4 landscape dùng logo T&T Vina, hotline, MST, địa chỉ, email, mã RFQ và danh mục; mở cửa sổ in để người dùng chọn lưu PDF. Sau khi API trả rfq_id, snapshot vẫn xuất được từ màn hình xác nhận.
- **LOCAL:** Nhánh mô phỏng trên localhost gắn mã RFQ-LOCAL và thông báo rõ không gửi yêu cầu lên máy chủ.
- **ĐÃ XÁC MINH LOCAL:** 29 assertion RFQ export; 16 assertion TASK-003; 8 assertion tìm kiếm catalog; pnpm lint; Vite build xử lý 1.716 module thành công.
- **CHƯA XÁC MINH:** Trình duyệt Windows không truy cập được Vite loopback trong sandbox (request tại 127.0.0.1:33316 bị chặn/hết thời gian chờ). Chưa kiểm tra thao tác lưu PDF thật hoặc mở CSV trong Excel; chưa gửi RFQ thật, chưa ghi DB, chưa deploy. TASK-004 tiếp tục mở.

## Tiến độ 2026-11-27 - Native XLSX

- **LOCAL:** Bổ sung tạo workbook `.xlsx` OOXML/ZIP không cần thư viện ngoài; dùng chung dữ liệu với CSV, chứa thông tin công ty/khách hàng, mã RFQ, ghi chú và danh mục SKU. Số lượng được lưu dạng số, ô văn bản được escape, không tạo công thức từ SKU. Có độ rộng cột, bộ lọc danh mục và thiết lập in A4 ngang.
- **LOCAL:** Nút tải XLSX được thêm ở giỏ nháp và màn hình sau gửi; CSV được đổi nhãn riêng, bản dịch XLSX có đủ 7 ngôn ngữ. Nút giữ vùng chạm tối thiểu và vòng focus bàn phím hiện hữu.
- **ĐÃ XÁC MINH LOCAL:** 59 assertion RFQ; 16 assertion lưới thông số; 8 assertion tìm kiếm catalog; `pnpm lint`; Vite build 1.716 module; Windows `.NET ZipArchive` kiểm tra CRC và parse đủ 5 phần XML/relationship của workbook.
- **CHƯA XÁC MINH:** Chưa mở workbook bằng Microsoft Excel/LibreOffice và chưa xác nhận tải qua trình duyệt do loopback trong browser Windows không truy cập được. Chưa kiểm tra lưu PDF thật, chưa gửi RFQ thật, ghi DB hoặc deploy. TASK-004 và TEST-05 vẫn mở.

## Nghiệm thu XLSX bằng Excel Desktop - 2026-11-27

- **ĐÃ XÁC MINH LOCAL:** Mở workbook mẫu bằng Microsoft Excel Desktop từ checkout thành công, không hiện lỗi sửa chữa workbook. Excel đọc đúng mã RFQ (`B2`), MST (`B6`), hotline (`B8`), khách hàng (`B12`), SKU (`B20`) và số lượng numeric (`E20`). Ảnh UI xác nhận nhãn metadata không còn bị cắt sau khi tăng width cột A/B; bộ lọc hiện trên hàng tiêu đề danh mục.
- **ĐÃ XÁC MINH LOCAL:** Sau tinh chỉnh width, RFQ suite PASS 60 assertions, `pnpm lint` PASS, Vite build 1.716 module PASS. Workbook mẫu tạm trong checkout đã đóng và xóa sau kiểm tra.
- **CHƯA XÁC MINH:** Chưa nghiệm thu nút download từ browser, thao tác in/lưu PDF, hoặc luồng RFQ backend. Không có DB write hay deploy. TASK-004 và TEST-05 vẫn mở.

## Tiến độ 2026-11-28 - Thông số biến thể trong bản xuất RFQ

- **LOCAL:** CSV, XLSX và HTML in có cột `Thông số kỹ thuật`. Export chỉ nhận thông số khi dòng giỏ giữ đúng một biến thể đã chọn; thông số chữ lấy từ `variant.specs`, dimension typed hiển thị theo D/d/l/L/R mm, alias text trùng được gộp và mã định danh bị loại khỏi cột kỹ thuật.
- **LOCAL:** `ProductDetail.productForVariant` giữ payload `[variant]` để SKU đã chọn không bị hiểu nhầm thành cả nhóm biến thể. Không đổi payload API, schema/database hay luồng gửi RFQ.
- **ĐÃ XÁC MINH LOCAL:** `tests/rfq_export.ts` và `tests/variant_spec_grid.ts` PASS; `pnpm lint`; `pnpm exec vite build` PASS (1.717 modules); `git diff --check` cho các tệp code trong phase PASS.
- **CHƯA XÁC MINH:** Chưa mở workbook sau thay đổi này trong Excel/LibreOffice, chưa tải/in từ browser, chưa xác minh nguồn hãng độc lập hoặc luồng RFQ backend. Không ghi DB/deploy. TASK-004 và TEST-05 vẫn mở.

## Cập nhật 2026-12-01 - D5 kiểm tra Excel local

- **ĐÃ XÁC MINH LOCAL:** `pnpm exec tsx tests/rfq_export.ts` trả `PASS RFQ export assertions`. Workbook fixture tổng hợp được mở bằng Microsoft Excel Desktop từ checkout, không hiện hộp thoại sửa/chữa workbook; sheet hiện đúng RFQ `B2`, MST `B6`, hotline `B8`, khách hàng `B12`, SKU `B20`, số lượng `E20=3` và thông số biến thể `I20` (`d=4 mm; L=40 mm`). Test package xác nhận quantity được lưu thành numeric cell.
- **AN TOÀN:** Fixture chỉ chứa dữ liệu QA tổng hợp, không gửi RFQ/ghi DB; workbook tạm đã đóng và xóa khỏi checkout.
- **CHƯA XÁC MINH:** Browser download, thao tác print/save PDF, luồng RFQ backend và deployment chưa kiểm tra. TASK-004 và TEST-05 tiếp tục mở.

## Cập nhật 2026-12-01 - Kiểm tra hợp đồng phản hồi RFQ và D5 browser gate

- **FIX DEV:** Frontend chỉ hiện gửi thành công khi phản hồi là JSON object có `success === true`. Phản hồi HTTP 2xx không phải JSON, JSON thiếu cờ success hoặc `success: false` được giữ ở trạng thái lỗi; mock chỉ chạy khi fetch không kết nối được trên loopback hoặc backend PHP trả 404 trong local dev.
- **ĐÃ XÁC MINH LOCAL:** `tests/rfq_submission_response.ts` kiểm tra phản hồi thành công, phản hồi honeypot không có mã RFQ, object thiếu success, success=false và payload không phải object. `tests/rfq_export.ts`, `pnpm lint` và `git diff --check` cũng qua.
- **CHƯA XÁC MINH:** Vite in `ready` nhưng PowerShell không thấy TCP listener cổng 3000; request `127.0.0.1:3000` bị từ chối quyền socket và tab browser nhận `ERR_CONNECTION_TIMED_OUT`. Vì vậy chưa bấm tải XLSX hoặc kiểm tra print/save PDF từ browser. Không gửi RFQ, không ghi DB, không deploy; D5/TEST-05 vẫn mở.

## Bổ sung 2026-12-01 - D5 browser fixture cô lập

- **ĐÃ XÁC MINH LOCAL:** Vite loopback trên cổng 3000 tải fixture tạm trong in-app browser. Fixture mount trực tiếp `CartQuote` với SKU tổng hợp `QA-RFQ-ONLY`, số lượng 3, không đọc/đổi giỏ của `App`; UI hiển thị item và nút XLSX/PDF. `pnpm lint`, `tests/rfq_export.ts`, `tests/rfq_submission_response.ts` và focused `git diff --check` đều PASS.
- **CHƯA XÁC MINH:** Nút in/lưu PDF được bấm trong fixture nhưng không quan sát thấy cửa sổ in, tab con hoặc PDF. Nút XLSX không được bấm vì browser control không cho chọn trước đích tải nằm trong workspace. Không gửi RFQ; không có DB/production/deploy action. Fixture đã xóa, Vite đã dừng; TEST-05 vẫn Planned.

## Bổ sung 2026-12-01 - D5 desktop browser follow-up

- **CHƯA XÁC MINH:** Không thể tiếp tục print acceptance qua Thorium: CUA chọn cửa sổ mang tiêu đề Thorium nhưng ảnh chụp trả về cửa sổ Codex, nên không điều hướng tab profile cá nhân. Không bấm tải XLSX, không mở hộp thoại in và không ghi file. Fixture tạm đã xóa, Vite đã dừng; TEST-05 vẫn Planned.

## Bổ sung 2026-12-01 - D5 browser loopback follow-up

- **ĐÃ XÁC MINH LOCAL:** Vite loopback khởi chạy bằng quyền đầy đủ và tải được trang Protools trong in-app browser tại cổng 3000. Giỏ hiện có hiển thị 3 dòng; phiên này không tạo các dòng đó.
- **CHƯA XÁC MINH:** Không bấm tải XLSX hoặc in để tránh xuất dữ liệu giỏ có sẵn. Origin/cổng phụ không tạo được giỏ rỗng; cổng 3001 timeout. Dừng cả hai server; D5/TEST-05 vẫn mở.

## Bổ sung 2026-12-01 - D5 kiểm tra browser action cục bộ

- **DEV LOCAL:** Tách thao tác tạo/revoke object URL, click link download và mở/in cửa sổ PDF thành `src/utils/rfqBrowserActions.ts`; `CartQuote` dùng helper này cho CSV/XLSX/PDF, giữ nguyên builder và định dạng đầu ra.
- **ĐÃ XÁC MINH LOCAL:** `pnpm exec tsx tests/rfq_browser_actions.ts` kiểm tra filename, object URL cleanup, tháo link tạm, popup bị chặn, ghi HTML, logo load/error, focus và gọi print. `tests/rfq_export.ts`, `tests/rfq_submission_response.ts` và `pnpm lint` đều PASS.
- **CHƯA XÁC MINH:** Đây là kiểm tra handler bằng stub; browser download thực, UI lưu/in PDF, backend RFQ và deployment chưa nghiệm thu. D5/TEST-05 vẫn partial. Không gửi RFQ, ghi database hoặc deploy.

## Cập nhật 2026-12-07 - Live CSV & XLSX browser export verification (`ec93ffe9`)

- **ĐÃ XÁC MINH LIVE (`https://protools.com.vn/gio-bao-gia/`):**
  - Thêm `PVN-8440` vào giỏ nháp (`3 -> 4`) và bấm tải thực tế cả 2 nút xuất file trên trình duyệt:
    - **`Xuất CSV`**: tải xuống `TTVina_RFQ-DRAFT-20261207-55KUH6.csv` (`1.521` bytes, `text/csv`).
    - **`Xuất Excel (.xlsx)`**: tải xuống `TTVina_RFQ-DRAFT-20261207-55KUH6.xlsx` (`7.556` bytes).
  - Đã xóa sạch `PVN-8440` khỏi giỏ sau test (`pvnStillPresent: 0`, `0` lỗi console); không gửi form RFQ thật.
- **CÒN MỞ:** Kiểm tra trực quan hộp thoại Print/Save PDF hệ điều hành trên màn hình người dùng cuối.
