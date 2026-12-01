# SOP: Chu kỳ công việc ERP, bán hàng và phát hành

**Trạng thái:** Quy trình đề xuất, đóng gói từ bằng chứng trong checkout ngày 2026-11-30.  
**Phạm vi:** React catalog/RFQ, Office Production Tool Crib, `/kho/` WMS, kiểm thử, dữ liệu và release.  
**Nguyên tắc:** Tài liệu này chuẩn hóa cách làm; không thay thế quyền phê duyệt, test thực địa, staging hay quy trình release hiện hành.

## 1. Các mẫu lặp đã thấy

1. **Vòng fix có regression trước/sau:** WMS-015–023 lần lượt thêm kiểm tra journal, fault injection, khóa đọc/ghi và test đồng thời; D005 lặp vòng tái hiện scan retry cũ, sửa, kiểm tra service/client và ghi addendum. Nguồn: `specs/002-wms-batch-sapo-handover/tasks.md`; `specs/001-production-tool-crib/tasks.md`.
2. **Local PASS thường bị nhầm với nghiệm thu vận hành:** WMS-009/010, T032/T039–T041, D005 và TASK-002/003/004 đều có các cổng browser, thiết bị, dữ liệu thật, staging hoặc vai trò/Sapo riêng. Local fixture không đóng các cổng đó.
3. **Nguồn dữ liệu thiếu lặp lại trong catalog:** TASK-002 chờ facet có nguồn; TASK-003 chỉ mới có dữ liệu dimension cho nhóm biến thể có nhãn; TASK-004 còn nghiệm thu workbook/browser sau thay đổi. Không suy đoán thuộc tính để đóng backlog.
4. **Lịch sử append-only có thể giữ trạng thái cũ:** task có checkbox kế hoạch cũ và addendum mới hơn. Luôn đọc addendum có ngày mới nhất để xác định trạng thái hiện thời; giữ nguyên lịch sử và chỉ nối thêm điều chỉnh.
5. **Release lặp lại phụ thuộc backup, phạm vi và rollback:** các quy tắc deploy/backup và checklist T037/WMS-010 yêu cầu xác định target, backup, xác minh sau thao tác và người chịu trách nhiệm rollback trước khi phát hành.
6. **Handoff cũ là bối cảnh, không phải trạng thái live:** đối chiếu ngày, Git, snapshot mới nhất, task/status và evidence; không dùng handoff cũ để khẳng định trạng thái hiện tại.

## 2. Quy trình chuẩn cho từng work item

### Gate 0 — Tiếp nhận và bảo toàn checkout

- Đọc `AGENTS.md` → `.project/snapshot.md` → task/backlog liên quan → spec/ADR/contract → handoff cần thiết → code/test.
- Ghi `git status`, nhánh và commit gần nhất. Phân loại thay đổi có sẵn thành committed, modified và untracked; không reset/clean hay ghi đè thay đổi chưa phân loại.
- Mỗi work item có mã, phạm vi, vai trò owner, phụ thuộc, acceptance, mức rủi ro, môi trường dự kiến và đường dẫn evidence.

### Gate 1 — Nghiệp vụ, dữ liệu và kiến trúc

- BA xác nhận luồng, trạng thái, vai trò và nguồn dữ liệu. CTO/Dev xác nhận boundary kiến trúc và tác động ngược.
- Dữ liệu catalog, tồn, giá vốn, chứng từ và vai trò thật phải có nguồn/owner. Không biến mô tả tự do thành facet/kích thước hoặc xác nhận tồn.
- Phân loại việc: **LOCAL FIXTURE**, **BROWSER/DEVICE**, **STAGING**, **HOST/PRODUCTION**. Chỉ dùng môi trường thấp nhất đáp ứng acceptance.

### Gate 2 — Test-first và cô lập

- QA viết regression nhỏ nhất tái hiện lỗi hoặc acceptance thiếu trước khi Dev sửa.
- Dữ liệu ghi chỉ ở fixture/sandbox đã xác nhận; giữ seed và dữ liệu thật ở chế độ chỉ đọc. Với WMS, không tự post dữ liệu `/kho/` vào `/office/`.
- Ghi trạng thái test trước thay đổi và tiêu chí đỏ/xanh mong đợi; kiểm soát mọi file tạm và dọn đúng fixture đã tạo.

### Gate 3 — Dev và security review

- Dev sửa phạm vi nhỏ nhất, giữ contract tương thích và trace `requirement → task → code → test`.
- Security Officer rà auth, role, CSRF, SQL prepared statements, path, secret, XSS/formula injection, idempotency, lock order, audit và rollback khi liên quan.
- Không thêm failpoint/test hook vào production path nếu fixture-only instrumentation đáp ứng được.

### Gate 4 — QA và giới hạn kết luận

- Chạy suite liên quan, syntax/lint/build phù hợp phạm vi; browser/device chỉ khi môi trường cho phép. Ghi lệnh, exit code, assertions, ngày, commit/diff và môi trường.
- Mọi nhận định dùng một nhãn: **ĐÃ XÁC MINH LOCAL**, **ĐÃ XÁC MINH STAGING/LIVE** kèm môi trường/evidence, **CHƯA XÁC MINH**, hoặc **SUY LUẬN**.
- Không đổi test fixture thành tuyên bố production, không dùng UI emulation làm nghiệm thu thiết bị thật.

### Gate 5 — Cập nhật hồ sơ và trạng thái

- Nối dated addendum vào task/status/snapshot phù hợp; không sửa/xóa lịch sử cũ. Nếu checkbox cũ còn mở nhưng addendum mới ghi hoàn thành, nêu rõ checkbox nào là kế hoạch cũ và trạng thái hiện hành dựa trên addendum.
- Ghi blocker và dependency cụ thể: người cung cấp dữ liệu, target staging, role test, thiết bị hoặc người duyệt; không thay chỗ trống bằng giả định.
- Mỗi handoff chỉ chuyển work item có acceptance, bằng chứng, phần chưa xác minh và bước tiếp theo.

### Gate 6 — Nghiệm thu vận hành và release

- WMS: theo trình tự **WMS-010 staging backup/restore/rollback → WMS-009 role thật và Sapo target được ủy quyền**. Không tạo thêm phase WMS local chỉ để tăng số assertion.
- Tool Crib/scanner: hoàn tất protocol T032/T033/T039–T041 bằng nhãn/hộp/thiết bị thật, kèm log, camera, browser, người xác nhận và ngưỡng trong spec.
- Chỉ xem xét release sau backup, target allowlist, quyền, smoke check, rollback owner và checklist có ký duyệt. Không dùng tunnel SQL web hay lệnh deploy ngoài quy định dự án.

## 3. Nhịp công việc định kỳ

- **Mỗi thứ Sáu 09:00 giờ địa phương:** automation tuần đọc 7 ngày Git/task/evidence; rà các mẫu lặp trong 30 ngày; so trạng thái với SOP và kế hoạch; nêu blocker, quyết định và đúng 3 ưu tiên.
- Nếu một lỗi/việc lặp lại chưa có SOP, đề xuất bổ sung append-only cùng nguồn và exit criteria. Không tự mở task trùng, không tự thay đổi automation, không chạy staging/host/production từ báo cáo tuần.
- Task được coi là hoàn tất local khi code + regression + hồ sơ có bằng chứng. Task vận hành chỉ hoàn tất sau acceptance của đúng môi trường và owner.

## 4. Mẫu evidence bắt buộc

```text
Task / ngày / owner-role:
Phạm vi và môi trường:
Source-of-truth / dữ liệu / approval:
Commit hoặc file diff:
Lệnh / suite / exit code / số assertion:
ĐÃ XÁC MINH:
CHƯA XÁC MINH:
SUY LUẬN (nếu có):
Blocker / người hoặc môi trường cần:
Rollback / cleanup:
Quyết định / bước kế:
```

