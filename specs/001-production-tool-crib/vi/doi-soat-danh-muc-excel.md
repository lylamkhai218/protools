# Đối soát Dữ liệu Kho Dao CNC Trước Khi Nạp Hệ Thống (Sign-off Chị Điệp)

- **Nguồn trích xuất (chỉ xử lý cục bộ, không đưa file `.xlsx` lên Git hay hosting):** `ERP/TTVina (protools)/check_list_dao_bo_phan_san_xuat_CNC_2026_CLEANED.xlsx`
- **Script trích xuất chuẩn:** `scripts/export_cnc_checklist_review.py`
- **Thư mục kết quả nháp cục bộ (gitignored):** `scratch/cnc_import_review_20261119/`
  - `summary.json`: Thống kê tổng hợp
  - `catalog_instances.json`: 3.120 cá thể dao định danh duy nhất `(Tên dao + STT)`
  - `open_debt_movements.json`: 229 dòng đang nợ chưa trả trên `DS TỔNG ` + 21 dòng trên `DS DAO LẮP BT ` + đối chiếu 13 tab cá nhân
  - `operators_review.json`: Danh sách 20 người lấy trong `DS TỔNG `, 6 người trên `DS DAO LẮP BT `, 3 mã máy (`CNC-009`, `CNC-002`, `CNC-003`)
  - `anomalies.json`: Danh sách bất thường cần Chị Điệp chốt trước khi import
  - `draft_tt_tool_instances.sql`: Bản nháp `INSERT IGNORE` (CHƯA CHẠY lên production; chỉ chạy sau khi Chị Điệp ký duyệt)

---

## 1. Số liệu tổng quan đã trích xuất

| Chỉ số | Giá trị đo thực tế | Ghi chú nghiệp vụ |
| --- | ---: | --- |
| Danh mục chuẩn (`Trang tính12`) | 636 | Tên quy cách chuẩn tham chiếu |
| Số dòng giao dịch (`DS TỔNG `) | 7.865 | Gồm 299 tên dụng cụ duy nhất |
| Cá thể có mã STT định danh (`tool_code`) | 3.120 | Sinh từ cặp `(tool_name, serial)` để tránh trùng |
| Số mã STT 3 số bị trùng chéo loại dao | 178 / 197 | VD: `018` dùng cho `TN D2`, `SN D1.5`, `TN D8`, `CFN D2` |
| Dòng thiếu mã STT (`MÃ DỤNG CỤ` trống) | 2.136 | Chủ yếu mũi khoan / taro / dao dùng 1 lần hoặc quên nhập |
| Phiếu chưa có ngày trả (`DS TỔNG `) | 229 | 194 dòng thuộc 13 tab CNC + 35 dòng ngoài tab |
| Giao dịch dao lắp BT (`DS DAO LẮP BT `) | 41 | Trải trên 3 máy: `CNC-009` (20), `CNC-002` (11), `CNC-003` (10) |
| Dao lắp BT chưa trả (`DS DAO LẮP BT `) | 21 | Cần đối chiếu gắn thực tế trên đầu BT / bàn máy |
| Dao lắp BT người trả khác người lấy | 16 / 20 đã trả | Tỷ lệ trả hộ / bàn giao ca đạt 80% trên các phiếu BT đã trả |
| Biến thể khoảng trắng / hoa-thường (`_CLEANED`) | 0 | Đã được chuẩn hóa từ bước làm sạch workbook |

---

## 2. Xác nhận danh sách nhân sự xưởng (tối đa 5 mục / nhóm rà soát)

### Nhóm A: 13 nhân sự có tab theo dõi nợ riêng (Cần tạo tài khoản `CNC` qua Web Admin)

| Tên trong Excel | Tổng lượt (`DS TỔNG `) | Nợ trên tab cá nhân | Nợ chưa ngày trả (`DS TỔNG `) | Đề xuất xử lý |
| --- | ---: | ---: | ---: | --- |
| Nguyên | 1.189 | 49 | 49 | Tạo tài khoản `CNC` + kiểm kê 49 dao nợ |
| Duy Anh | 290 | 28 | 28 | Tạo tài khoản `CNC` + kiểm kê 28 dao nợ |
| Thắng | 1.222 | 23 | 23 | Tạo tài khoản `CNC` + đối soát cả 15 phiếu BT |
| Kiên | 781 | 20 | 20 | Tạo tài khoản `CNC` + chốt lệch 1 dòng đã trả (781 vs 780 tab) |
| Thức | 970 | 16 | 16 | Tạo tài khoản `CNC` + kiểm kê 16 dao nợ |
| Ngọc | 1.006 | 15 | 15 | Tạo tài khoản `CNC` + kiểm kê 15 dao nợ |
| Đỗ Dũng | 114 | 15 | 15 | Tạo tài khoản `CNC` + phân biệt rõ với Dũng / Đào Dũng |
| Dũng | 718 | 10 | 10 | Kiểm tra tên thật có trùng `V. Dũng` (9 phiếu BT) không |
| Tiến | 861 | 9 | 9 | Tạo tài khoản `CNC` + đối soát 6 phiếu BT |
| Tú | 93 | 9 | 9 | Tạo tài khoản `CNC` + kiểm kê 9 dao nợ |
| Phi | 272 | 0 | 0 | Tạo tài khoản `CNC` (hiện đang nợ 0; kiểm tra 2 phiếu BT) |
| Hà | 235 | 0 | 0 | Tạo tài khoản `CNC` |
| Đào Dũng | 55 | 0 | 0 | Tạo tài khoản `CNC` (đã trả hết 55/55) |

### Nhóm B: 7 tên xuất hiện trong `DS TỔNG ` ngoài 13 tab (35 dòng nợ cần phân loại)

1. **Hưởng** (`26` dòng xuất, **`26` dòng chưa ngày trả**): Nhiều dòng là chip tiện (`*_CT*`), cần tách sang bộ phận Tiện hoặc xác nhận đã tiêu hao hết.
2. **Phong** (`4` dòng xuất, **`4` dòng chưa ngày trả**): Xác nhận Anh Phong đứng vai trò Kỹ sư / Quản lý (`SUPERVISOR`/`ENGINEER`) hay mượn chạy thử.
3. **Đức Anh** (`2`), **An** (`3`, `1` mở), **Thông** (`2`, `1` mở), **Miền** (`2`, `0` mở), **CS2-TB** (`18`, `0` mở): Thuộc bộ phận Nguội / Cơ sở 2 / hỗ trợ khác.
4. **Dòng trống `NGƯỜI LẤY`** (`2` dòng: row `#508` `TN D1xØ4x50` STT `043` ngày `2026-01-20`; row `#2562` `CFT D3xØ3x50` STT `002` ngày `2026-04-02` đang mở): Chị Điệp truy hồi phiếu giấy/Zalo để điền người nhận.
5. **`V. Dũng`** (`9` dòng trong `DS DAO LẮP BT `): Chốt xem `V. Dũng` tương ứng với tài khoản nào (`Dũng`, `Đỗ Dũng`, hay `Đào Dũng`).

---

## 3. Các bất thường bắt buộc Chị Điệp ký duyệt trước khi Import SQL

1. **Trùng mã 3 chữ số (`178` mã STT xuất hiện trên nhiều loại dao):** Khóa định danh `tool_code` trong DB bắt buộc phải là mã ghép `<NHÓM>-<QUY_CÁCH>-<STT>` (VD: `TN-D2XD4X50-CD10-018`) khớp đúng **Tên dao + Số thứ tự khắc laser trên cán**, tuyệt đối không nhập 3 số `018` làm khóa duy nhất.
2. **2.136 dòng thiếu STT:** Không tự động sinh 2.136 cá thể ảo vào `tt_tool_instances`. Chỉ nạp **3.120** cá thể có đủ `Tên dao + STT`; các dòng tiêu hao theo lô (`MK`, `TR`, `DAO CHỮ T D4`) sẽ theo dõi theo mã lô / danh mục tiêu hao.
3. **82 dòng số lượng khác 1 (`odd_qty_count = 82`):** Rà soát trong `anomalies.json` xem là xuất nhiều cây một lúc hay nhập nhầm cột.
4. **16 mã chip Tiện lẫn vào `DS TỔNG `:** VD `101_CT90 TGF32R125-010`, `116_CT90 CCMT060204-GO`, `167_CTDC 16ERM1.5` (đa số gắn với người lấy `Hưởng` / `CS2-TB`). Cần quyết định giữ trong kho CNC hay chuyển sang nhóm Tiện.
5. **100% cá thể import ban đầu để `self_checkout_enabled = 0`:** Chỉ mở cờ tự nhận khi thủ kho đối chiếu vật lý tem hộp và cán dao trên giá.

---

## 4. Checklist hành động tiếp theo của Chị Điệp (ước tính ~20 phút)

1. Mở `scratch/cnc_import_review_20261119/anomalies.json` -> chốt tên thật của `Dũng` vs `V. Dũng`, `Kiên` (lệch 1 dòng), 2 dòng trống người lấy (`#508`, `#2562`), và nhóm `Hưởng` (`26` dòng mở).
2. Đăng nhập `/office/san-xuat/dao-cnc` bằng tài khoản Admin -> dùng mục **Quản lý nhân sự xưởng** để tạo trước 13 tài khoản thợ CNC + thủ kho/QC với `employee_code` chuẩn (VD: `CNC-THUC`, `CNC-KIEN`, `CNC-NGUYEN`).
3. Đối chiếu 229 phiếu nợ `DS TỔNG ` + 21 dao BT tại máy (`CNC-009`, `CNC-002`, `CNC-003`) để loại các phiếu thực tế đã trả/gãy nhưng quên gạch.
4. Chỉ sau bước 1-3, nhờ Tech Lead rà lại và chạy `draft_tt_tool_instances.sql` trong phpMyAdmin (sau khi đã backup `.sql`).

## Cập nhật 2026-11-27 - Xác nhận duyệt đối soát

- Người dùng xác nhận: **Chị Điệp đã duyệt đối soát CNC**. Gỡ yêu cầu chờ ký duyệt nêu trong checklist phía trên.
- Xác nhận này chỉ cập nhật trạng thái duyệt nghiệp vụ; bản SQL nháp chưa được chạy trên production trong lượt phát triển/kiểm thử này.
- `node tests/cnc_import_draft_contract.mjs` kiểm tra tĩnh thành công 3.120 dòng, mã duy nhất, enum hợp lệ và cờ tự nhận bằng 0. Import vào MariaDB local bị chặn bởi chính sách Windows với TCP loopback `10013` và named pipe `Access is denied`; bản SQL không được thực thi.

## Cập nhật 2026-11-27 - Chạy thử SQL trên fixture local

- VERIFIED LOCAL: bằng PowerShell, bản nháp `draft_tt_tool_instances.sql` đã được chạy bằng MariaDB portable 10.6.23 trên database riêng `protools_test_20261105`, bind duy nhất `127.0.0.1:33316`.
- VERIFIED LOCAL: nạp thêm đúng 3.120 dòng, mã `tool_code` duy nhất, không bật tự nhận và không có giá trị enum rỗng.
- CLEANUP: fixture được reset về một dòng tổng hợp ban đầu, server đã dừng.
- CHƯA CHẠY PRODUCTION: xác nhận duyệt của Chị Điệp đã ghi nhận, nhưng các bước tạo 13 tài khoản, đối soát 229 phiếu nợ/21 dao tại máy, Tech Lead review và backup trước phát hành vẫn còn nguyên.
