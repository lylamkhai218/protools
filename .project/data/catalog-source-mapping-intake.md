# Biểu mẫu đối chiếu nguồn thuộc tính SKU

**Phạm vi:** TASK-002 facets và TASK-003 dimensions. Đây là biểu mẫu thu thập dữ liệu, không phải bản xác nhận thuộc tính sản phẩm.

## Coverage đã kiểm tra ngày 2026-12-01

- `PRODUCTS`: 122 sản phẩm; 297 biến thể; 47 sản phẩm có biến thể.
- `technicalFacets`: 0/122 sản phẩm có giá trị typed.
- `dimensions`: 7/297 biến thể có dimensions, đều thuộc một sản phẩm HHB; có `d=4 mm` và `L=40/80 mm`. `D`, `l`, `R` hiện chưa có giá trị typed.
- Tỷ lệ dimensions trên toàn catalog không phải tỷ lệ hoàn tất của SKU đủ điều kiện; phạm vi SKU cần từng kích thước chưa được định nghĩa.
- Inventory tên tệp trong checkout chưa tìm thấy catalog hãng/bảng SKU có thẩm quyền cho các facet hoặc dimensions này. Có tài liệu PDF Murrplastik nhưng chưa có bằng chứng chúng là nguồn thuộc tính cho SKU HHB.

## Một dòng cho mỗi thuộc tính và SKU

Sao chép các trường dưới đây vào từng dòng mapping; nếu một giá trị thiếu, để trống và đặt trạng thái `NEED_SOURCE`. Không điền giá trị từ tên, mô tả tự do, ảnh hoặc thông số của vật liệu chế tạo.

| Trường | Nội dung bắt buộc |
|---|---|
| `product_sku`, `variant_sku` | Mã đúng ở cấp sản phẩm hoặc biến thể; trường không áp dụng để trống |
| `attribute` | Một trong `workpieceMaterials`, `coatings`, `workpieceHardnessHrc`, `fluteCounts`, `cuttingDiameterMm`, `shankDiameterMm`, `fluteLengthMm`, `overallLengthMm`, `cornerRadiusMm` |
| `applicability` | `YES`, `NO` hoặc `UNKNOWN`; không mặc định mọi field áp dụng cho mọi SKU |
| `raw_label`, `raw_value`, `unit` | Nhãn và nội dung chép nguyên văn từ nguồn |
| `normalized_value` | Giá trị chuẩn hóa sau khi đối chiếu, kèm đơn vị mm cho dimensions |
| `source_title`, `source_revision_or_date` | Tên tài liệu hãng và revision/ngày phát hành |
| `source_page_table_or_row` | Vị trí có thể tra lại trong tài liệu |
| `source_path_or_url` | Đường dẫn nội bộ hoặc URL trực tiếp đến tài liệu |
| `transcribed_by`, `confirmed_by`, `confirmed_at` | Người chép và người BA/Data xác nhận |
| `status`, `notes` | Dùng `NEED_SOURCE`, `TRANSCRIBED`, `NORMALIZED` hoặc `CONFIRMED`; ghi mọi khác biệt/diễn giải |

## Quy tắc áp dụng

- Chỉ `CONFIRMED` với nguồn hãng có thể truy xuất, revision/vị trí nguồn và người xác nhận mới đủ điều kiện đưa vào catalog.
- HRC 58-62 trong catalog HHB đang mô tả thép thân dụng cụ S2; không ánh xạ thành `workpieceHardnessHrc`.
- `Cổ thu nhỏ` hiện gộp đường kính và chiều dài. Không ánh xạ vào D/d/l/L/R cho đến khi nguồn hãng định nghĩa từng kích thước.
- Bảy giá trị HHB hiện có là mapping nội bộ theo nhãn trong `src/data.ts`, chưa được xác minh độc lập bằng tài liệu hãng. Giữ trạng thái chờ nguồn hãng.
- Không thay đổi dữ liệu sản phẩm khi chưa có các trường nguồn và người xác nhận nêu trên.
