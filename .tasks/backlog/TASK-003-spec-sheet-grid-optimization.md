# TASK-003: SPEC-SHEET GRID & CONTAINER QUERIES OPTIMIZATION

* **Task ID:** `TASK-003`
* **Tiêu đề:** Tối ưu hóa Bảng thông số Spec-sheet Grid trên Mobile và Desktop
* **Trạng thái:** Backlog
* **Yêu cầu liên quan:** `FR-02.1`, `FR-02.2`, `NFR-01.2`, `NFR-01.4`, `UC-02`
* **Mô tả:** Tối ưu bảng dữ liệu kích thước D, d, l, L, R; tích hợp nút chọn số lượng trực tiếp trên từng dòng biến thể SKU với Touch Target ≥ 48px.
## Tiến độ 2026-11-27 - Lưới biến thể theo thông số nguồn

- **ĐANG LÀM / LOCAL:** ProductDetail hiển thị bảng so sánh chỉ với các trường biến thể có giá trị thực sự khác nhau; bỏ qua trường định danh SKU/mã sản phẩm. Có thể nhập số lượng 1-999 theo từng dòng và thêm đúng biến thể vào giỏ. Bảng cuộn ngang trong khung hẹp; ô số lượng và nút thao tác cao tối thiểu 48px, có nhãn trợ năng theo SKU.
- **ĐÃ XÁC MINH LOCAL:** Fixture tổng hợp và catalog thật TTV-HHB-PHI4-SERIES đạt 12 assertion; catalog hiện cung cấp ba trường thay đổi giữa các biến thể: Kiểu đầu vít, Tổng chiều dài, Cổ thu nhỏ.
- **ĐÃ XÁC MINH LOCAL:** pnpm lint và pnpm exec vite build thành công ngày 2026-11-27. Build xử lý 1.715 module.
- **CHƯA XÁC MINH:** Chưa kiểm tra bằng trình duyệt/thiết bị di động hoặc môi trường production. Catalog chưa có một quy ước trường D/d/l/L/R nhất quán để áp dụng cho mọi họ sản phẩm; không tự suy diễn các trường này từ mô tả.
- **CÒN MỞ:** Bổ sung/chuẩn hóa dữ liệu kích thước có nguồn cho các họ SKU khác và nghiệm thu giao diện trên viewport hẹp trước khi đóng TASK-003.

## Bổ sung 2026-11-27 - Container query cho bảng rộng

- **LOCAL:** Khung bảng có container query ở 48rem; khi khung hẹp, cột SKU ghim bên trái trong lúc cuộn ngang. Mục tiêu là giữ định danh biến thể nhìn thấy khi so sánh thông số.
- **ĐÃ XÁC MINH LOCAL:** Sau thay đổi này, bộ kiểm tra đạt 15 assertion, pnpm lint thành công và Vite build thành công.
- **CHƯA XÁC MINH:** Chưa chạy nghiệm thu hình ảnh ở trình duyệt hoặc thiết bị thật; không kết luận layout đã đạt production.

## Bổ sung 2026-11-27 - Giữ thao tác SKU khi thiếu spec

- **LOCAL:** Bảng vẫn hiển thị dòng SKU/tên biến thể/số lượng/thao tác khi họ hàng có biến thể nhưng không có trường spec khác nhau; thông báo nêu rõ chưa có spec biến thiên.
- **ĐÃ XÁC MINH LOCAL:** Bộ kiểm tra cuối đạt 16 assertion; pnpm lint và pnpm exec vite build đều thành công.

## Bổ sung 2026-11-28 - Typed dimensions cho nguồn có nhãn rõ

- **LOCAL:** Thêm `ProductVariant.dimensions` cho D/d/l/L/R theo mm. Grid ưu tiên cột typed theo thứ tự D, d, l, L, R, chỉ hiện kích thước khác nhau; nếu cột text cũ trùng với dimension typed đã khác nhau thì chỉ hiển thị một cột. Các trường khác vẫn dùng giá trị text nguồn.
- **DATA CURATION LOCAL:** Bảy biến thể HHB được gắn `shankDiameterMm=4` và `overallLengthMm=40/80` đúng theo nhãn nguồn `Đường kính chuôi: Φ4 mm` và `Tổng chiều dài: 40/80 mm`. Không map `Cổ thu nhỏ` sang D/d/l/L/R; kích thước D, l, R còn thiếu.
- **ĐÃ XÁC MINH LOCAL:** `tests/variant_spec_grid.ts` kiểm tra canonical columns, duplicate-label suppression, missing/legacy values và đối chiếu typed dimensions với cả bảy nhãn nguồn; `tests/catalog_search.ts`, `pnpm lint` và Vite build (1,717 modules) đều qua.
- **CHƯA XÁC MINH:** Chưa nghiệm thu browser/mobile hoặc nguồn hãng. Các họ SKU khác chưa chuẩn hóa; TASK-003 tiếp tục mở. Không deployment.

## Cập nhật 2026-12-01 - D3 dimension coverage

- **ĐÃ XÁC MINH LOCAL:** Catalog hiện có 297 biến thể; 7 biến thể thuộc một họ HHB có typed dimensions (`d=4 mm`, `L=40/80 mm`). Độ phủ toàn catalog là 7/297, không đại diện cho tỷ lệ hoàn tất của các SKU đủ điều kiện.
- **CHƯA XÁC MINH:** `D`, `l`, `R` và dimension của các họ khác chưa có giá trị typed. Bảy mapping HHB hiện dựa trên nhãn local trong `src/data.ts`, chưa có xác minh độc lập từ tài liệu hãng.
- **BLOCKED-DATA:** Không ánh xạ `Cổ thu nhỏ` thành D/d/l/L/R. Dùng `.project/data/catalog-source-mapping-intake.md` để ghi nhãn/value nguyên văn, nguồn/version/vị trí và người xác nhận. Browser/mobile acceptance vẫn là gate riêng; không deployment.

## Cập nhật 2026-12-07 - Live mobile browser verification (`ec93ffe9`, viewport `390x844`)

- **ĐÃ XÁC MINH LIVE MOBILE (`https://protools.com.vn/san-pham/mui-vit-hhb-dau-4-nhom-thep-s2-phi-4mm-ttv-hhb-phi4-series/`):**
  - Viewport `390x844`: khung cuộn bảng rộng `302px`, bảng bên trong rộng `980.56px` (`679px` cuộn ngang hoạt động tốt).
  - Cột mã SKU (`PVN-8440`) giữ cố định (`stickySkuStayedPinned: true` ở `x = 42` trước và sau khi cuộn ngang).
  - Chiều cao ô nhập số lượng và nút Thêm vào báo giá đạt **`48px`** (`80x48px` và `113.17x48px`).
- **CÒN MỞ DATA GATE:** Độ phủ typed dimensions cho `D`, `l`, `R` và các họ sản phẩm khác vẫn chờ tài liệu hãng có nguồn.
