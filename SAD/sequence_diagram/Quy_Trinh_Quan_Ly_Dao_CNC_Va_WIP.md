# Sơ đồ Tuần tự UML: Quy trình Quản lý Dao CNC & Vật tư Dở dang (`/office/san-xuat/dao-cnc`)

- **Mã tài liệu:** `SAD-SEQ-CNC-TOOL-001`
- **Môi trường:** `https://protools.com.vn/office/san-xuat/dao-cnc` (MariaDB `prod2e4e_db`, PHP `ProductionService` + `production_http.php`)
- **Quy chuẩn:** Adaptive Light/Dark Mermaid `sequenceDiagram` (không gán cứng mã màu chữ đen `#000000`), không sử dụng emoji Windows.
- **Trạng thái đối chiếu Phase:**
  - **Đã triển khai & kiểm thử cục bộ (Phase A):** Scan token `120s`, Tự nhận/Cấp tay, Đề nghị trả + Nhận vào kiểm định QC 2 bước, Trả theo lô `production_tool_batch_checkin` (`<=100` phiếu, rollback nguyên khối), Quản lý nhân sự Web (`production_staff_list`, `production_staff_create`, `production_staff_disable`), `manufacturer_code`, Đảo phiếu cấp nhầm (`production_tool_issue_reverse`), Cấp/thu hồi WIP cuộn dây cắt.
  - **Thiết kế cho Phase B–C (được đánh dấu rõ `[Phase B]` / `[Phase C]` trong sơ đồ):** CAM Drawing Poka-Yoke (`tt_drawing_tool_specs`, HTTP `409`), Tra cứu 3 chữ số đuôi khi mất hộp (`081`/`018`), Quét liên tiếp `tích - tích` bằng camera (`zxing-wasm` + `tesseract.js` OCR) hoặc đầu đọc HID, Trả hộ dao lắp `BT` theo `machine_code` + `returned_by_user_id`.

---

## 1. Luồng 1: Tự nhận dao bằng Scan 120s -> Báo trả -> Kiểm định QC 2 bước (Happy Path)

```mermaid
sequenceDiagram
    autonumber
    actor Op as "Tho CNC (CNC)"
    actor WH as "Thu kho (WAREHOUSE)"
    actor QC as "Kiem dinh (INSPECTOR)"
    participant UI as "Workbench UI + Scanner"
    participant API as "office/api.php -> production_http.php"
    participant Svc as "ProductionService"
    participant DB as "MariaDB (prod2e4e_db)"

    Note over Op,DB: Giai doan 1: Quet ma cap nhat phien 120s & Tu nhan dao (Live + Phase A)
    Op->>UI: Nhap Ma ban ve & nhan Quet tem hop
    UI->>Op: Mo camera quet QR/Barcode (Phase C bo sung HID + OCR)
    UI->>API: POST production_scan_create (X-CSRF-Token, Idempotency-Key, tool_code, drawing_code)
    API->>Svc: write('production_scan_create', payload, key)
    Svc->>DB: SELECT tt_tool_instances WHERE tool_code=? FOR UPDATE
    alt Dao khong o WAREHOUSE hoac SCRAPPED
        DB-->>Svc: current_location != 'WAREHOUSE'
        Svc-->>API: HTTP 409 Dao chua san sang
        API-->>UI: Bao loi trang thai dao
    else Dao san sang & hop le
        Svc->>DB: INSERT tt_production_scans (SHA-256 token_hash, expires_at=now+120s)
        DB-->>Svc: OK
        Svc-->>API: HTTP 200 scan_token (hieu luc 120s)
        API-->>UI: Luu tam scan_token
    end

    Op->>UI: Nhan Xac nhan nhan dao
    UI->>API: POST production_self_checkout (scan_token, tool_code, drawing_code)
    API->>Svc: write('production_self_checkout', payload, key)
    Svc->>DB: BEGIN + lock tt_users (check session_version) + check Idempotency
    Svc->>DB: Check tt_production_scans (chua consume, chua het 120s, khop actor/tool/drawing)
    Svc->>DB: INSERT tt_tool_movements (is_self_checkout=1, issued_at)
    Svc->>DB: UPDATE tt_tool_instances SET location='CNC_SHOP', total_uses=total_uses+1
    Svc->>DB: INSERT tt_production_audit + tt_production_requests + COMMIT
    Svc-->>UI: HTTP 200 movement_id (Da ghi nhan cap dao)

    Note over Op,DB: Giai doan 2: Bao tra 2 buoc & Kiem dinh mon me VB (QC)
    Op->>UI: Nhan Bao tra
    UI->>API: POST production_return_request (movement_id)
    API->>Svc: write -> UPDATE return_requested_at = now
    Svc-->>UI: HTTP 200 Cho thu kho xac nhan

    WH->>UI: Doi chieu ma khac laser tren can & bam Nhan vao kiem dinh
    UI->>API: POST production_tool_checkin (movement_id)
    API->>Svc: write -> UPDATE returned_at = now, location = 'INSPECTOR_QUEUE'
    Svc-->>UI: HTTP 200 Cho QC kiem dinh

    QC->>UI: Do kinh hien vi & nhap Tinh trang + VB (mm)
    UI->>API: POST production_tool_inspect (movement_id, returned_status, flank_wear_vb_mm)
    API->>Svc: write -> UPDATE returned_status, inspected_by, inspected_at
    Svc->>DB: UPDATE tt_tool_instances SET current_status=?, location=(SCRAPPED?'SCRAP_BIN':'WAREHOUSE')
    Svc-->>UI: HTTP 200 Hoan tat vong doi muon-tra
```

---

## 2. Luồng 2: Ngoại lệ — CAM Poka-Yoke (`409`), Tra cứu 3 số (`081`/`018`), Trả hộ `BT` & Batch Rollback

```mermaid
sequenceDiagram
    autonumber
    actor Op as "Tho CNC / Tho dung may"
    actor WH as "Thu kho (Chi Diep)"
    participant UI as "Workbench UI"
    participant Svc as "ProductionService"
    participant DB as "MariaDB (prod2e4e_db)"

    Note over Op,DB: [Phase B] Kiem soat Ban ve CAM (Poka-Yoke) & Tra cuu 3 so khi mat hop
    Op->>UI: Go 3 so khac tren can khi mat hop ("081" hoac "018")
    UI->>Svc: [Phase B] GET production_tool_lookup?suffix=018
    Svc->>DB: SELECT cac ca the co ma ket thuc -018 kem quy cach & vi tri
    DB-->>UI: Danh sach ung vien (TN D2x4x50-018, CFN D2x4x50-018...)
    Op->>UI: Chon dung loai dao theo quy cach & bam Xac nhan

    UI->>Svc: [Phase B] POST production_self_checkout / production_tool_checkout (drawing_code)
    Svc->>DB: Truy van tt_drawing_tool_specs WHERE drawing_code=?
    alt Co khai bao BOM dao CAM nhung ma dao khong thuoc ban ve
        Svc-->>UI: HTTP 409 Dao khong nam trong danh sach CAM cua ban ve
    else Khop BOM CAM hoac ban ve chua khai bao (Canh bao mem)
        Svc->>DB: Cho phep xuat & ghi co canh bao vao tt_production_audit
    end

    Note over Op,DB: [Phase B] Tra ho dao lap BT cuoi ca (Nguoi tra != Nguoi lay)
    Op->>UI: Chon phieu dao gan BT tren may CNC-009 (machine_code) & quet hoac chon
    UI->>Svc: [Phase B] POST production_return_request (movement_id, machine_code, returned_by_user_id)
    Svc->>DB: Cho phep tra ho neu la dao lap BT & luu returned_by_user_id != holder_user_id

    Note over WH,DB: Nhan tra hang loat cuoi ca ("tich - tich") - Live Rollback Atomic
    WH->>UI: Quet lien tiep N dao (<=100 phieu) hoac tich chon nhieu dong
    UI->>Svc: POST production_tool_batch_checkin (items[])
    Svc->>DB: BEGIN + sap xep movement_id tang dan tranh deadlock
    loop Tung movement_id trong items[]
        Svc->>DB: Kiem tra ton tai & returned_at IS NULL
    end
    alt Co 1 phieu khong hop le (404 / 409)
        Svc->>DB: ROLLBACK toan bo lo (khong cap nhat phieu nao do dang)
        Svc-->>UI: HTTP 404/409 Bao loi & giu nguyen trang thai DB
    else 100% phieu hop le
        Svc->>DB: COMMIT toan bo lo vao INSPECTOR_QUEUE
        Svc-->>UI: HTTP 200 processed_count
    end
```

---

## 3. Luồng 3: Quản trị Nhân sự Web Admin & Đảo phiếu cấp nhầm (`Phase A` đã triển khai)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as "Admin / Quan ly"
    actor WH as "Thu kho"
    participant UI as "Workbench UI (#staff-section)"
    participant API as "office/api.php"
    participant Svc as "ProductionService"
    participant DB as "MariaDB (prod2e4e_db)"

    Note over Admin,DB: Tao & Khoa tai khoan xuong truc tiep tren Web (khong can SSH/CLI)
    Admin->>UI: Mo khoan tai khoan xuong (employee_code, full_name, workshop_role, initial_password >= 12)
    UI->>API: POST production_staff_create (X-CSRF-Token, Idempotency-Key)
    API->>Svc: write('production_staff_create') -> allow(ADMIN)
    Svc->>DB: Validate role (cam tao ADMIN), check trung employee_code/email, PASSWORD_BCRYPT
    Svc->>DB: INSERT tt_users (role='SALES', must_change_password=1) + tt_production_audit (khong log password)
    Svc-->>UI: HTTP 200 user_id -> reload bang #staff-list

    Admin->>UI: Bam "Khoa & Ban giao" + nhap ly do
    UI->>API: POST production_staff_disable (user_id, reason)
    API->>Svc: write('production_staff_disable') -> cam tu khoa Admin dang dang nhap
    Svc->>DB: UPDATE tt_users SET status=0, session_version=session_version+1
    Svc->>DB: SELECT dao & WIP dang mo cua nhan su (handover list) + ghi audit
    Svc-->>UI: HTTP 200 disabled=true + danh sach dao/WIP can ban giao
    Note right of DB: Phien dang nhap cu cua nhan vien bi thu hoi ngay o request ke tiep (HTTP 401)

    Note over Admin,DB: Dao but toan phieu cap nham (giu nguyen lich su bat bien)
    WH-->>Admin: Phat hien cap nham hoac bam nham tren thiet bi
    Admin->>UI: Bam Dao phieu cap nham + xac nhan physical_return_confirmed + reason
    UI->>API: POST production_tool_issue_reverse (movement_id, reason, physical_return_confirmed=true)
    API->>Svc: write -> INSERT tt_production_corrections (snapshot original_json)
    Svc->>DB: UPDATE tt_tool_movements SET voided_at=now, returned_at=now
    Svc->>DB: UPDATE tt_tool_instances SET location='WAREHOUSE', total_uses=GREATEST(total_uses-1, 0)
    Svc-->>UI: HTTP 200 Da lap but toan dao
```

---

## 4. Quy tắc Bất biến & Kiểm toán Dữ liệu (Data & Audit Invariants)

1. **Idempotency + Replay:** Mọi thao tác ghi bắt buộc đi qua `ProductionService::write()` kèm header `Idempotency-Key` (`16-100` ký tự); khóa trùng nội dung trả nguyên kết quả cũ (`200`), khóa trùng khác nội dung chặn `409`.
2. **Bảo vệ trạng thái đơn luồng:** Một `tool_instance_id` tại cùng thời điểm chỉ được phép tồn tại tối đa 1 dòng mở (`returned_at IS NULL`) trong `tt_tool_movements`.
3. **Không xóa lịch sử (Append-Only Audit):** Đảo phiếu cấp nhầm chỉ đóng dấu `voided_at` và chép bản chụp nguyên trạng vào `tt_production_corrections`, không bao giờ `DELETE` dòng lịch sử.
4. **An toàn mật khẩu & phiên:** Mật khẩu tạm tạo từ Web bắt buộc dài `12-72` byte, lưu bằng `PASSWORD_BCRYPT`, đặt `must_change_password = 1`, không bao giờ ghi mật khẩu thô vào `tt_production_audit`, và khóa nhân sự lập tức tăng `session_version` để thu hồi cookie phiên đang mở.
5. **Tách biệt file Excel gốc:** File `.xlsx` chỉ đọc cục bộ qua `scripts/export_cnc_checklist_review.py`, tuyệt đối không upload lên `/public_html/`.
