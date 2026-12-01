# REQUIREMENTS COVERAGE GAP AUDIT

*Last Updated: 21/08/2026*

## 1. TỔNG QUAN ĐỘ PHỦ (COVERAGE SUMMARY)
- **Tổng số Yêu cầu chức năng (FR):** 11 requirements
- **Có thiết kế (Design Mapped):** 11 / 11 (100%)
- **Đã có Implementation (Mã nguồn SPA ban đầu):** 8 / 11 (72.7%)
- **Đã kiểm thử xác thực (Test Verified):** 6 / 11 (54.5%)

## 2. KHOẢNG TRỐNG CẦN HOÀN THIỆN (COVERAGE GAPS)
1. **`FR-03.3` (Xuất PDF Dự toán từ RFQ):** Đang ở trạng thái Planned, cần tích hợp thư viện `jspdf` hoặc generator backend ở Phase 2.
2. **`FR-04.1` / `FR-04.2` (Thư viện E-Catalog):** Cần nạp danh sách file PDF catalog chính hãng từ Kyocera, OSG, Mitutoyo.
3. **`FR-05.1` / `FR-05.2` (Admin Dashboard Backend Integration):** Cần kết nối với Modern Backend API ở Phase 3.

## Update 2026-11-27 - FR-03.3 xuất RFQ

- **LOCAL PARTIAL:** Có CSV UTF-8 tương thích Excel và HTML in A4 có logo/thông tin T&T Vina/mã RFQ/danh sách SKU.
- **CHƯA XÁC MINH:** Chưa lưu PDF thật, kiểm tra CSV bằng Excel hoặc nghiệm thu browser. Chưa kết luận FR-03.3 hoàn tất; không thay thế backend PDF generator hoặc native XLSX.

## Update 2026-11-27 - Native XLSX local

- **ĐÃ XÁC MINH LOCAL:** RFQ có helper xuất workbook XLSX OOXML, dữ liệu company/customer/RFQ/SKU, quantity numeric, filter và cấu hình in ngang; package CRC/XML hợp lệ và lint/build đạt.
- **CHƯA XÁC MINH:** Chưa nghiệm thu bằng Excel/LibreOffice hoặc thao tác tải/in qua browser. `FR-03.3` vẫn partial; backend PDF generator, file PDF thực tế và acceptance môi trường thật chưa được chứng minh.

## Update 2026-11-27 - Excel Desktop acceptance

- **ĐÃ XÁC MINH LOCAL:** Excel Desktop đọc workbook mẫu, metadata và dòng SKU/số lượng; không hiện thông báo repair. Giao diện cột metadata và filter đã được nhìn trực tiếp.
- **CHƯA XÁC MINH:** Browser download và PDF print/save vẫn chưa được nghiệm thu; `FR-03.3` tiếp tục partial.

## Bổ sung 2026-12-01 - D5 browser fixture

- **ĐÃ XÁC MINH LOCAL:** Synthetic `CartQuote` render trong in-app browser; UI có nút XLSX/PDF, không dùng giỏ ứng dụng.
- **CHƯA XÁC MINH:** Browser download chưa chạy; nút PDF không mở UI in/PDF thấy được. `FR-03.3` và `TEST-05` giữ partial/Planned.

## Bổ sung 2026-12-01 - D5 browser I/O contract

- **ĐÃ XÁC MINH LOCAL:** `rfqBrowserActions.ts` và `tests/rfq_browser_actions.ts` kiểm tra hợp đồng gọi download và print qua mock browser APIs.
- **CHƯA XÁC MINH:** Chưa tải file hoặc lưu PDF qua browser thật; backend PDF và `FR-03.3` vẫn partial. Không đổi trạng thái `TEST-05` khỏi Planned.
