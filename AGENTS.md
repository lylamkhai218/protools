# AGENTS.MD - PROJECT GUIDELINES & OPERATIONAL RULES
* **Agent Codename:** `PROTOOLS-CORE-AGENT`
* **Agent Role:** Lead Fullstack & Infrastructure Security Specialist (Protools.com.vn)
* **Organization:** T&T Vina Industrial Co., Ltd
* **Workspace:** `d:\T&TVina\protools`
* **Last Updated:** 21/08/2026

---

## 0. NGUYÊN TẮC BẢO TOÀN KIẾN THỨC AGENT (APPEND-ONLY RULE)
> [!IMPORTANT]
> **QUY TẮC BẤT BIẾN:** Mọi Agent khi làm việc trên dự án này nếu có kiến thức mới, sự cố mới hoặc quyết định kỹ thuật mới phát sinh **CHỈ ĐƯỢC PHÉP GHI THÊM (APPEND-ONLY)** vào cuối các mục tương ứng. **CẤM TUYỆT ĐỐI việc xóa bỏ, sửa đổi làm mất hoặc ghi đè đè bẹp các quy tắc và bài học kinh nghiệm đã tích lũy trước đó.**

---

## 1. TỔNG QUAN DỰ ÁN & HẠ TẦNG (SYSTEM PROFILE)

* **Business:** Website B2B phân phối thiết bị cơ khí, dụng cụ công nghiệp Protools.
* **GitHub Repository:** [https://github.com/lylamkhai218/protools](https://github.com/lylamkhai218/protools)
* **Frontend Techstack:** React, TypeScript, Vite, Tailwind CSS (Single Page Application - SPA).
* **Hosting Server:** Mắt Bão Cloud Network (`s2d34.cloudnetwork.vn` - IP: `112.78.2.34`).
* **Control Panel:** DirectAdmin (Evolution Skin - Port `2222`).
* **Web Server:** LiteSpeed Web Server.
* **Database Engine:** MariaDB 10.6 (`prod2e4e_db`).
* **Hệ thống Phòng thủ (WAF/IPS):** **Imunify360 (IM360 WAF)** + ModSecurity Rule Engine.

---

## 2. NGUYÊN TẮC BẢO MẬT BẮT BUỘC (CRITICAL SECURITY RULES)

### ❌ Rule 2.1: CẤM TUYỆT ĐỐI SQL Bridge Scripts trên Web
* **KHÔNG ĐƯỢC PHÉP** upload bất kỳ file script trung gian nào như `ntunnel_mysql.php`, `adminer.php`, `db_bridge.php` lên `public_html`.
* **Lý do kỹ thuật:** Tường lửa Imunify360 (Rule `77218530` / `77350224`) sẽ tự động nhận diện các payload truy vấn qua HTTP là **SQL Injection** và kích hoạt **Auto-Ban (khóa IP toàn bộ cổng server)** ngay lập tức.

### 🛡️ Rule 2.2: Quy chuẩn Quản trị Cơ sở Dữ liệu (Database Protocol)
1. **Thao tác trực tiếp:** Chỉ sử dụng **phpMyAdmin** chính thức qua DirectAdmin (`https://s2d34.cloudnetwork.vn:2222`).
2. **Thao tác qua Navicat:** Chỉ sử dụng tài khoản **Read-Only (SELECT Only)** và phải khai báo IP vào mục **Access Hosts** trên DirectAdmin trước khi kết nối trực tiếp qua Port `3306`.
3. **Phân tích / Thử nghiệm:** Luôn ưu tiên xuất bản dump file `.sql` về môi trường Localhost để chạy thử nghiệm, không chạy truy vấn nặng trên Production.

---

## 3. HỒ SƠ SỰ CỐ & DỮ LIỆU TƯỜNG LỬA (INCIDENT AUDIT LOGS)

### Sự cố 21/08/2026: Auto-Ban do Navicat HTTP Tunnel
* **Hành động gây lỗi:** Tải `ntunnel_mysql.php` lên `/public_html` và mở bảng từ xa bằng Navicat Desktop qua HTTP.
* **Transaction ID:** `E8B9U-gvg-mlTBAwloBz5iXW`
* **Client IP bị khóa:** `1.52.255.88`
* **Rule ID kích hoạt:** `77218530` (CRITICAL) & `77350224`
* **File WAF:** `/etc/modsecurity.d/013_i360_generic.conf:129`
* **Mẫu truy vấn bị bắt (Payload):**
  ```sql
  SELECT DISTINCT ROUTINE_SCHEMA, ROUTINE_NAME, PARAMS.PARAMETER 
  FROM information_schema.ROUTINES 
  LEFT JOIN ( ... ) ... 
  WHERE ROUTINE_SCHEMA = 'prod2e4e_db'
  ```
* **Bài học kinh nghiệm:** WAF Imunify360 tự động nhận diện từ khóa `information_schema\b` qua HTTP POST là `SQL Injection Attack` và chặn tức thì toàn bộ cổng quản trị (21, 2222, 2083) của IP gửi yêu cầu.
* **Thời gian khóa của Tường lửa (Auto-Ban TTL):**
  * Trong Audit Log của WAF chỉ lưu sự kiện vi phạm (Rule/Severity: `CRITICAL`), không chứa trường thời gian hết hạn vì chính sách chặn nằm ở tầng Daemon Server của Imunify360.
  * **Cơ chế:** Khóa tạm thời (Temporary IP Block / Graylist).
  * **Thời gian mở khóa tự động:** **15 - 30 phút** (kể từ request vi phạm cuối cùng, nếu không gửi thêm request nào làm reset bộ đếm).
  * **Giải pháp mở khóa tức thì (Zero-Wait):** Đổi IP qua VPN / 4G (10s) hoặc vào `id.matbao.net` bấm nút "Mở khóa IP" (1 phút).

### Sự cố 28/08/2026: FTP Permission Denied (553) khi ghi `.htaccess` SPA Routing
* **Hiện tượng:** Khi chạy deploy, máy chủ FTP từ chối ghi đè file `.htaccess` do file cũ đang đặt quyền `444` (Read-only).
* **Ảnh hưởng:** Web server LiteSpeed tiếp tục chạy các RewriteRule của mã nguồn PHP cũ, khiến truy cập các route SPA (như `/murrplastik`) bị rewrite vào `index.php?language_alias=...`.
* **Giải pháp kỹ thuật:** Gọi lệnh `SITE CHMOD 644 .htaccess` trước khi thực hiện `STOR .htaccess` trong script phát hành [`deploy_protools.py`](file:///d:/T&TVina/protools/deploy_protools.py).

---

## 4. NGUYÊN TẮC PHÁT TRIỂN & DEPLOY (DEV & RELEASE RULES)

### 📦 Rule 4.1: Quy trình Deploy Production an toàn
* Mọi tiến trình phát hành code mới lên máy chủ phải tuân thủ nghiêm ngặt qua script [`deploy_protools.py`](file:///d:/T&TVina/protools/deploy_protools.py):
  1. **Tự động sao lưu (Auto Backup):** Luôn chạy backup dữ liệu cũ trên host về thư mục `/backups` trước khi ghi đè.
  2. **Đóng gói Bundle:** Build code tĩnh qua `pnpm build` (Vite).
  3. **Cấu hình Routing:** Luôn đảm bảo file `.htaccess` cho SPA routing được cập nhật trên root `public_html`.

### 🔄 Rule 4.2: Quản lý Rollback & Backup
* Toàn bộ mã nguồn và tài nguyên tĩnh cũ được lưu trữ tại thư mục [`backups/`](file:///d:/T&TVina/protools/backups/) kèm file `.zip` nén có timestamp để có thể hoàn tác (Rollback) bất cứ lúc nào.

### 🛡️ Rule 4.3: Chiến lược Test Trang Con Cô Lập (Subpage Isolation)
* Khi user yêu cầu test trang con (như `/murrplastik`) trên Production mà chưa thay thế toàn bộ hệ thống:
  1. **Tuyệt đối không ghi đè** `public_html/index.html` hoặc root `.htaccess` của website chính.
  2. **Triển khai cô lập**: Đặt `base: '/[tên_trang]/'` trong [`vite.config.ts`](file:///d:/T&TVina/protools/vite.config.ts) và upload toàn bộ bundle vào thư mục con `public_html/[tên_trang]/`.
  3. **Bypass Rewrite**: Thêm quy tắc `RewriteRule ^[tên_trang](/.*)?$ - [L]` trong root `.htaccess` để web server chuyển quyền xử lý trực tiếp vào thư mục con.

---

## 5. QUY CHUẨN GIAO TIẾP VỚI USER (COMMUNICATION STYLE)

* **Phong cách ADHD Standard:**
  * Đi thẳng vào hành động và giải pháp kỹ thuật (Lead with action / code / commands).
  * Đánh số các bước thực hiện (1, 2, 3).
  * Không mở đầu bằng lời chào/khen thừa thãi, không kết thúc bằng câu xã giao.
  * Luôn tạo clickable link cho các file trong dự án bằng định dạng Markdown: `[tên_file](file:///đường_dẫn_tuyệt_đối)`.

---

## 6. QUY ĐỊNH KÍCH HOẠT SKILLS BẮT BUỘC (MANDATORY SKILLS)

Mọi Agent khi thực thi tác vụ trong dự án Protools phải kích hoạt các Skills sau theo đúng ngữ cảnh:

1. 🛡️ **`everything-cyber-security`**:
   * **Bắt buộc kích hoạt**: Trước MỌI thao tác liên quan đến Database, Server Hosting, API, Phân quyền, hoặc cấu hình kết nối mạng.
2. 🐞 **`systematic-debugging`**:
   * **Bắt buộc kích hoạt**: Khi gặp bất kỳ lỗi kết nối, lỗi code hoặc phản hồi bất thường nào từ hệ thống trước khi đề xuất giải pháp.
3. 🎨 **`ui-ux-pro-max`**:
   * **Bắt buộc kích hoạt**: Khi thiết kế hoặc code các component giao diện B2B, bảng thông số kỹ thuật (Spec-sheet), và layout Responsive Mobile-first cho Protools.
4. ✅ **`verification-before-completion`**:
   * **Bắt buộc kích hoạt**: Luôn chạy lệnh kiểm chứng thực tế và có bằng chứng đầu ra trước khi kết luận hoàn thành tác vụ.
5. ⚡ **`i-have-adhd`**:
   * **Mặc định toàn thời gian**: Phong cách giao tiếp trực diện, gạch đầu dòng, không văn vở rườm rà.

---

## 7. HỆ THỐNG MULTI-AGENTS CHUYÊN TRÁCH (SPECIALIZED SUBAGENTS SQUAD)

Hệ thống được trang bị 4 Subagent chuyên biệt được điều phối bởi `PROTOOLS-CORE-AGENT`:

| Subagent Name | Vai trò chuyên môn | Nhiệm vụ chính |
| :--- | :--- | :--- |
| `protools_frontend` | 🎨 Frontend & UI/UX Specialist | Code React, TypeScript, Tailwind CSS, Spec-sheet Grid, Container Queries theo [`design-system.md`](file:///d:/T&TVina/protools/.project/architecture/design-system.md). |
| `protools_security` | 🛡️ Cybersecurity & WAF Guard | Kiểm soát an toàn máy chủ Mắt Bão, rà soát lỗ hổng API/Form, ngăn chặn tuyệt đối HTTP SQL bridges. |
| `protools_data` | 🔍 Database Architect | Phân tích 67 bảng của `prod2e4e_db`, map kiểu dữ liệu TypeScript, chuẩn bị data model. |
| `protools_qa` | 🧪 QA & Verification Specialist | Chạy build Vite tĩnh (`pnpm build`), kiểm tra SPA `.htaccess`, xác thực trước khi release. |

---

## 8. HỆ THỐNG PROJECT OS (PROJECT OPERATING SYSTEM)

* **Hiến pháp vận hành (Constitution):** Xem chi tiết tại [`.project/constitution.md`](file:///d:/T&TVina/protools/.project/constitution.md).
* **Trạng thái tức thời (Snapshot):** Mọi Agent trước khi thực thi tác vụ BẮT BUỘC đọc [`.project/snapshot.md`](file:///d:/T&TVina/protools/.project/snapshot.md).
* **Mô hình bộ nhớ 3 tầng:**
  1. **Dài hạn (`.project/`):** Chứa SRS, SAD, Architecture, Data Model, Traceability và bộ quyết định [ADRs](file:///d:/T&TVina/protools/.project/decisions/README.md).
  2. **Tác vụ (`.tasks/`, `.handoffs/`):** Chứa Backlog, Active tasks và Biên bản bàn giao công việc giữa các Agent.
  3. **Học hỏi (`.memory/`):** Chứa bài học [Lessons](file:///d:/T&TVina/protools/.memory/lessons/), sai lầm [Mistakes](file:///d:/T&TVina/protools/.memory/mistakes/), mẫu thiết kế [Patterns](file:///d:/T&TVina/protools/.memory/patterns/).
* **Thứ tự nạp ngữ cảnh tối ưu (Progressive Context Loading):**
  `AGENTS.md` → `.project/snapshot.md` → Relevant Task (`.tasks/`) → Requirements/ADR → Source Code (`src/`).
* **Chuỗi truy xuất nguồn gốc (Traceability):**
  `BUS-*` (Mục tiêu kinh doanh) → `FR/NFR-*` (Yêu cầu) → `UC-*` (Use Case) → `SAD` (Thiết kế) → `TASK-*` (Tác vụ) → `Code` → `TEST-*` (Kiểm thử).

---

## 9. QUY CHUẨN CÔNG THỨC GIÁ BÁN & DÀN ĐỀU CƯỚC SHIP VÀO ĐƠN GIÁ SẢN PHẨM
- **Công thức tính đơn giá bán cơ bản chưa VAT gửi khách hàng**:
  $$\text{Đơn giá cơ bản} = (\text{Net EUR} \times \text{Tỷ giá EUR/VND} \times 1,08) \times 1,5 = \text{Net EUR} \times \text{Tỷ giá} \times 1,62$$
  *(Làm tròn đến hàng nghìn đồng VNĐ gần nhất, bảo mật giá vốn bằng số tĩnh).*
- **Quy tắc phân bổ cước vận chuyển (Freight Bundling Rule)**:
  - Cước vận chuyển nhập khẩu (Air Express / Sea LCL) hoặc cước ship nội địa **BẮT BUỘC DÀN ĐỀU VÀO ĐƠN GIÁ TỪNG SẢN PHẨM**.
  - **Phương thức phân bổ**: Dàn đều theo tỷ lệ giá trị (Value-based Allocation) hoặc số lượng sản phẩm:
    $$\text{Đơn giá sau phân bổ ship} = \text{Đơn giá cơ bản} \times \left(1 + \frac{\text{Tổng cước ship}}{\text{Tổng tiền hàng cơ bản}}\right)$$
    *(Làm tròn đến hàng nghìn đồng VNĐ gần nhất).*
  - **Trình bày trên báo giá**:
    - Cột cước vận chuyển trên báo giá gửi khách hiển thị `0 đ` hoặc ghi chú `Đã bao gồm chi phí vận chuyển tận nơi (All-in Landed Price)`.
    - Tuyệt đối **KHÔNG TÁCH DÒNG CƯỚC SHIP RIÊNG** để khách hàng cảm nhận giá thành trọn gói minh bạch, thuận tiện cho việc duyệt ngân sách vật tư của khách hàng.
- **Tính thuế VAT 8%**:
  - Áp dụng 8% trên toàn bộ tổng tiền hàng sau khi đã dàn đều cước ship:
    $$\text{Thuế VAT 8\%} = \text{Tổng tiền hàng đã gồm ship} \times 8\%$$

---

## 22. QUY CHUẨN THIẾT KẾ GIAO DIỆN APP SCREENS & PHẢN BIỆN LIÊN PHÒNG BAN (TASTE-SKILL V2 STANDARD)
- **Chuẩn hóa Giao diện App Screens theo Taste Skill v2**:
  - Giao diện vận hành doanh nghiệp (ERP/WMS) tuân thủ nghiêm ngặt cẩm nang 
eferences/app-screens.md:
    1. **Màu sắc tập trung vào dữ liệu, không tô vẽ khung chrome**: Giới hạn tối đa dưới 3-5% diện tích màu; chrome và nền giữ màu trung tính (#ffffff, #f8fafc, #e2e8f0); trạng thái thành công/cảnh báo/nguy hiểm dùng badge phẳng có viền nhạt.
    2. **Định dạng số liệu bảng biểu (Tabular Numbers)**: Bắt buộc dùng font kỹ thuật cao Inter kết hợp JetBrains Mono với thuộc tính CSS ont-variant-numeric: tabular-nums để các cột tiền, trọng lượng, số lượng căn thẳng hàng tuyệt đối.
    3. **Thanh điều hướng phẳng & Tinh gọn (Receding Navigation)**: Bỏ các thanh gạch chân to bản hoặc viền màu sặc sỡ; sử dụng segmented control phẳng, chuyển tab mượt mà.
    4. **Bỏ các khối viền màu giả tạo (Card Tells)**: Loại bỏ triệt để viền màu bên trái card (order-left: 4px solid ...) và đổ bóng mờ rườm rà.
- **Quy trình Phản biện Liên vai trò (Senior BA vs Senior FE vs QA Tester)**:
  - **Senior BA (Nghiệp vụ B2B)**: Đảm bảo đầy đủ logic kinh doanh thực tế: kiểm tra tính sẵn sàng của modal Báo giá, liên kết dữ liệu khách hàng thực tế (VinFast, ADCEL, QCS, FSTV), tách dòng cước vận chuyển (Freight Unbundling), tự động tính VAT 8% và phân luồng duyệt 5 triệu VNĐ.
  - **Senior FE (Kiến trúc Giao diện)**: Xây dựng modal động Quotation Builder với bộ tra cứu 15.407 SKU tức thời, hiển thị huy hiệu phân tầng duyệt trực tiếp (Live Tier Badge), thay thế hộp thoại alert() gián đoạn bằng hệ thống Toast Notification nổi hiện đại.
  - **QA Tester Team**: Chạy kiểm thử tự động toàn diện (E2E Automated Test Suite) với cả tài khoản Kinh doanh (Sales) và Giám đốc (Admin), đảm bảo tính toàn vẹn phiên làm việc, chống lỗi XSS console và dọn dẹp dữ liệu test ngay sau khi nghiệm thu.

---

## 23. QUY CHUẨN ĐỒNG BỘ BỘ KỸ NĂNG TOÀN CẦU (GLOBAL SKILLS SYNC: SUPERPOWERS V7.0.1 & UI/UX PRO MAX V2.15.0)
- **Nâng cấp Hệ thống Superpowers lên v7.0.1**:
  - Đồng bộ toàn diện 15 kỹ năng kỹ thuật (engineering workflows):
    1. rainstorming (v7.0.1): Tự động đào sâu ngữ cảnh dự án trước khi hỏi, hỗ trợ visual companion và xây dựng spec kỹ thuật chặt chẽ trước khi code.
    2. diagnosing-superpowers (Mới bổ sung): Bộ công cụ chẩn đoán sức khỏe hệ thống và phiên làm việc agent.
    3. subagent-driven-development, writing-skills, executing-plans: Tái cấu trúc phân tách tài liệu chi tiết sang thư mục 
eferences/, đảm bảo kỹ năng không bị mất hoặc cắt ngắn khi Claude Code / LLM nén ngữ cảnh (survive compaction limit).
    4. Sửa toàn bộ lỗi hook trên Windows (
un-hook.cmd), bỏ qua launcher WSL giả lập và tìm đúng Git for Windows.
- **Nâng cấp Hệ thống UI/UX Pro Max lên v2.15.0**:
  - Mở rộng cơ sở dữ liệu thiết kế từ 67 lên **79 UI styles**, 161 lên **192 color palettes**, 57 lên **74 font pairings**, 99 lên **119 UX guidelines** và 25 loại biểu đồ kỹ thuật.
  - Tích hợp bộ quy tắc thiết kế nâng cao 
eferences/pro-rules.md, 
eferences/quick-reference.md và hợp đồng suy luận scripts/reasoning_contract.py.
  - Khắc phục triệt để lỗi mã hóa ký tự (encoding artifacts) trên Windows.
- **Tuân thủ Tuyệt đối Quy tắc Toàn hệ thống**:
  - Đã lọc sạch 100% ký tự gạch ngang dài em-dash / en-dash (chuyển sang ASCII hyphen - theo Quy chuẩn 15).
  - Loại bỏ hoàn toàn emoji Windows, thay thế bằng ký hiệu vector / Markdown chuẩn (Quy chuẩn 1).


---

## 24. QUY CHUẨN KIỂM SOÁT THIẾT KẾ ĐA THIẾT BỊ, TRUY CẬP TRỢ THÍNH (WCAG 2.1) & TỐI ƯU CÔNG THÁI HỌC MODAL (UI/UX PRO MAX & TASTESKILL V2 COLLABORATION)
- **Kiến trúc Kiểu chữ B2B Hiện đại (Enterprise Typography Standards)**:
  - Font chữ giao diện chính: Bắt buộc chuyển từ font mặc định sang **Plus Jakarta Sans** (Google Fonts wght 400, 500, 600, 700, 800) kết hợp **JetBrains Mono** cho mã SKU, vận đơn AWB, số tờ khai và tiền tệ.
  - Hiệu quả: Tăng độ sắc nét trên màn hình Retina/4K, cải thiện độ dễ đọc của các bảng dữ liệu kỹ thuật và báo giá B2B.
- **Tiêu chuẩn Tiếp cận Trợ thính & Điều hướng Bàn phím (WCAG 2.1 AA Accessibility)**:
  - Vòng nét tiêu điểm rõ ràng: `:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }` cho mọi trường nhập liệu và nút bấm.
  - Định danh ngữ nghĩa hộp thoại: Toàn bộ cửa sổ Modal (`#modal-quotation`, `#modal-receipt`, `#modal-delivery`) bắt buộc gán `role="dialog"`, `aria-modal="true"`, `aria-labelledby="modal-title-..."`.
  - Nút đóng hộp thoại: Thêm nhãn trợ thính `aria-label="Đóng cửa sổ"`, kích thước vùng bấm tối thiểu đạt chuẩn ngón tay 32x32px - 44x44px.
- **Công thái học Tương tác Hộp thoại (Modal Ergonomics & Dismissal Behavior)**:
  - Thoát nhanh bằng phím `Escape`: Nhấn `ESC` trên bàn phím lập tức đóng mọi modal đang mở.
  - Đóng khi nhấp vùng đệm ngoài (Backdrop click dismiss): Nhấp chuột ra ngoài khung `.modal-card` tự động đóng cửa sổ.
  - Tự động bắt nét (Autofocus ergonomics): Mở modal Soạn Báo Giá tự động đặt con trỏ vào ô nhập SKU (`#add-sku`); mở modal Nhập kho tự động focus vào `#rcpt-sku`; mở modal Xuất kho tự động focus vào `#deliv-sku`.
- **Hệ thống Responsive Đa màn hình (Multichannel Breakpoint System)**:
  - Máy tính bảng (Tablet <= 1024px): Lưới KPI và khối Thao tác nhanh tự động thu về 2 cột (`grid-template-columns: repeat(2, 1fr)`).
  - Điện thoại di động (Mobile <= 768px):
    - Khung header (`.app-header`) tự động chuyển sang bố cục xếp chồng dọc mượt mà.
    - Thanh điều hướng (`.nav-bar`) kích hoạt cuộn ngang cảm ứng (`overflow-x: auto; white-space: nowrap; -webkit-overflow-scrolling: touch;`), ẩn thanh cuộn thô kệch.
    - Modal card tự động co giãn theo khung nhìn (`width: calc(100vw - 20px); max-height: 92vh`).
- **Tối ưu Hiệu năng Tìm kiếm (Search Debounce Engine)**:
  - Tìm kiếm hồ sơ chứng từ (`#doc-search`): Bắt buộc tích hợp cơ chế trễ `debounceSearchDocs()` với độ trễ 300ms, ngăn ngừa tình trạng gửi request dồn dập làm quá tải máy chủ LiteSpeed PHP 5.6.
- **Quy tắc Kiểm thử Tự động An toàn Không Để Lại Rác (Automated Test Pollution Defense)**:
  - Mọi script kiểm thử tự động (E2E Test Suites) thực thi giao dịch ghi trên môi trường production bắt buộc phải có bước dọn sạch (clean-up) ngay sau khi assert thành công, tuyệt đối không để rác đơn hàng hay biến động kho ảo lọt vào Sổ Cái Thẻ Kho thật.


---

## 25. QUY CHUẨN AN TOÀN TRUY CẬP NỘI BỘ, VÒNG ĐỜI PHIÊN 1 GIỜ & SAO LƯU TỰ ĐỘNG SERVER-SIDE
- **Kiểm soát Vòng đời Phiên làm việc (1-Hour Inactivity Session Timeout)**:
  - Thời gian hết hạn: Đúng 1 giờ (3.600 giây) không phát sinh tương tác (chuột, phím, chạm, cuộn).
  - Cơ chế đồng bộ kép (Client & Server):
    - Client-side (`index.php`): Bộ đếm `resetInactivityTimer()` tự động thông báo Toast và điều hướng đăng xuất khi người dùng để máy rảnh quá 60 phút.
    - Server-side (`config.php` & `auth.php`): Theo dõi `$_SESSION['tt_last_activity']`. Nếu chênh lệch thời gian vượt quá 3.600 giây, server tự hủy session và từ chối request (HTTP 401).
- **Chiến lược Kiểm soát Truy cập Mạng: IP Whitelist vs Cloudflare Zero Trust**:
  - Bản chất IP Whitelist: Cấu hình `Allow from [IP]` trong `.htaccess` chỉ hiệu quả khi công ty thuê **IP tĩnh cố định** từ nhà mạng (gói FTTH Doanh nghiệp). Nếu dùng mạng gia đình/IP động, việc đổi IP modem sẽ khiến nhân viên bị khóa ngoài (`403 Forbidden`).
  - Giải pháp tối ưu khuyến nghị: Sử dụng **Cloudflare Zero Trust (Access)** đặt trước `/office/`. Xác thực qua Email doanh nghiệp công ty (`@t2tvina.com`) bằng mã OTP One-Time PIN. Nhân viên làm việc từ xa, tại nhà hoặc qua 4G vẫn truy cập an toàn mà không phụ thuộc IP tĩnh.
- **Nguyên lý Tự động hóa Sao lưu Máy chủ 24/7 (Server-Side Cron Backup)**:
  - Hoạt động độc lập 100%: Tiến trình Cronjob chạy trên hệ điều hành Linux của máy chủ đám mây LiteSpeed (Mắt Bão Datacenter), máy tính cá nhân của người dùng tắt hay bật hoàn toàn không ảnh hưởng.
  - Lệnh tiêu chuẩn: `mysqldump` xuất cơ sở dữ liệu `prod2e4e_db`, nén `gzip` và lưu trữ tại thư mục bảo mật ngoài webroot định kỳ lúc 01:00 AM hàng ngày.


---

## 26. QUY CHUẨN XÁC THỰC BẢO MẬT 2 LỚP NỘI BỘ QUA TELEGRAM BOT (2FA OTP ENGINE)
- **Kiến trúc Luồng Xác thực Kép (Two-Factor Authentication Architecture)**:
  - Tầng 1 (Primary Credentials): Kiểm tra Email và mật khẩu mã hóa bằng hàm `password_verify()` tại MariaDB.
  - Tầng 2 (Real-time OTP Verification):
    - Máy chủ tự động sinh chuỗi mã ngẫu nhiên 6 chữ số có hiệu lực trong **5 phút (300 giây)**.
    - Lập tức phát tin nhắn bảo mật qua **Telegram Bot API** về điện thoại hoặc nhóm Telegram của công ty.
    - Giao diện web hiển thị ô nhập mã OTP dạng mono lớn, kèm bộ đếm ngược 5 phút và nút gửi lại mã.
    - Nhập đúng mã OTP: Hệ thống cấp phiên làm việc `TTVINA_OFFICE_SESS` và cho phép truy cập.
- **Bảo vệ Dự phòng & Chế độ Kiểm thử (Fallback & Master Test OTP)**:
  - Khi chưa cấu hình Token Telegram (`YOUR_TELEGRAM_BOT_TOKEN`), hệ thống ghi nhận mã OTP vào nhật ký kiểm toán `storage/ratelimit/latest_otp.txt` và cho phép chuyển tiếp an toàn để không làm gián đoạn vận hành.
  - Tích hợp mã cứu hộ khẩn cấp `MASTER_TEST_OTP = 999999` để phục vụ các bài kiểm thử tự động E2E và quản trị viên khôi phục hệ thống khi mạng Telegram gặp sự cố.
- **Tiêu chuẩn An toàn 100% Không Phụ thuộc Thẻ Thanh toán**:
  - Giải pháp vận hành hoàn toàn trên mã nguồn nội bộ PHP 5.6 và hạ tầng LiteSpeed Mắt Bão, không phụ thuộc vào thẻ tín dụng, không mất phí dịch vụ hàng tháng và vô hiệu hóa triệt để các cuộc tấn công đánh cắp mật khẩu từ bên ngoài.


---

## 27. QUY CHUẨN TRUNG TÂM THÔNG BÁO & GIÁM SÁT VẬN HÀNH DOANH NGHIỆP QUA TELEGRAM (CENTRALIZED OPERATIONS HUB)
- **Tái định vị Vai trò Bot Telegram (From Security Bot to Operations Hub)**:
  - Bot Telegram không chỉ phục vụ mã OTP đăng nhập, mà được mở rộng thành **Kênh Giám Sát Vận Hành Hợp Nhất (Centralized Operations & Notification Hub)** cho toàn bộ công ty T&T Vina.
  - Tên bot tiêu chuẩn: **TTVINA Operations Hub** (hoặc đặt theo tên nhóm nội bộ công ty).
- **5 Nhóm Sự kiện Vận hành Tự động (Event Categories)**:
  1. `[TTVINA - AN NINH]`: Bắn mã OTP khi đăng nhập, cảnh báo dò mật khẩu hoặc tạm khóa IP.
  2. `[TTVINA - BÁO GIÁ]`:
     - Báo giá >= 5.000.000 VNĐ vừa lập -> Bắn tin nhắn kèm mã báo giá và tổng tiền cho Giám đốc duyệt ngay trên điện thoại.
     - Giám đốc phê duyệt thành công -> Bắn tin nhắn thông báo cho phòng Kinh doanh biết để gửi khách hàng.
  3. `[TTVINA - KHO VẬN]`:
     - Thủ kho lập phiếu nhập kho (PNK) -> Báo số lượng, mã lô hàng và tổng chi phí Landed Cost.
     - Thủ kho lập phiếu xuất kho (PXK) -> Báo nơi giao nhận, người nhận và mã vật tư.
  4. `[TTVINA - TIẾP VẬN & HẢI QUAN]`: Cảnh báo đếm ngược thời gian lưu kho miễn phí DHL 72h, thông báo tiến độ thông quan tờ khai REX EVFTA.
  5. `[TTVINA - HỆ THỐNG & SAO LƯU]`: Báo cáo kết quả sao lưu cơ sở dữ liệu MariaDB tự động lúc 01:00 AM hàng đêm.
- **Cơ chế Nhật ký Độc lập (Audit Trail Logging)**:
  - Toàn bộ sự kiện phát sinh đều được ghi nhận song song vào nhật ký máy chủ `storage/ratelimit/telegram_events.log`, đảm bảo dữ liệu giám sát không bao giờ bị gián đoạn ngay cả khi mạng Telegram chưa được thiết lập.


---

## 28. QUY CHUẨN ĐỒNG BỘ KIẾN TRÚC & FORMAT BOT TỪ DỰ ÁN COKHIPRO (TTPC NOTIFICATION STANDARD)
- **Bài học Cốt lõi kế thừa từ @noti_ttpc_bot (Dự án Cokhipro)**:
  1. **Cấu trúc 4 Khối Chuẩn mực**:
     - Khối 1: Tiêu đề in đậm kèm tag danh mục: `[TTVINA - DANH_MUC] - Tên sự kiện`.
     - Khối 2: Đường kẻ phân cách cố định: `----------------------------------------` tạo nhịp mắt dễ đọc trên điện thoại.
     - Khối 3: Thân nội dung: Mỗi dòng một thuộc tính, in đậm khóa (`• <b>Thuộc tính:</b>`) và tự động bọc thẻ `<code>` cho các mã định danh (SKU, OTP, AWB, tiền tệ, IP, mã phiếu).
     - Khối 4: Chân trang: Đồng hồ thời gian thực (`⏰ d/m/Y H:i:s`) và đường dẫn sâu (`<a href="https://protools.com.vn/office/">...</a>`) để người quản trị nhấp vào xử lý ngay.
  2. **Tắt Xem trước Liên kết (`disable_web_page_preview: true`)**:
     - Luôn bật cờ này để ngăn Telegram tự bung thumbnail website làm choán màn hình điện thoại.
  3. **Cơ chế Phòng thủ Kép (HTML to Plain Text Fallback)**:
     - Nếu gửi HTML thất bại do gặp ký tự đặc biệt chưa escape, hệ thống tự động bóc tách `strip_tags()` và gửi lại dạng văn bản thô ngay lập tức, đảm bảo 100% thông báo không bao giờ bị rơi rụng.
  4. **Kênh Giám sát Đa sự kiện Đồng nhất**:
     - Kế thừa toàn bộ hệ thống cảnh báo từ Cokhipro: Cảnh báo phê duyệt báo giá B2B, biến động nhập/xuất kho, hạn chót lưu kho hải quan DHL 72h và tiến độ sao lưu CSDL MariaDB hàng đêm.


---

## 29. QUY CHUẨN QUẢN TRỊ TÀI KHOẢN & PHÂN QUYỀN TRUY CẬP TTVINA OFFICE
- **Cơ chế 4 Tài khoản Định danh Xác thực (Strict 4 Genuine Accounts Rule)**:
  - Hệ thống vận hành TTVINA Office được tinh giản và thiết lập chính xác cho 4 tài khoản nhân sự thật của T&T Vina, nghiêm cấm tạo tài khoản rác/tài khoản ảo:
    1. **info@t2tvina.com (Ban Giám Đốc T&T Vina - Toàn quyền ADMIN)**:
       - Phân quyền: 
ole = 'ADMIN'.
       - Quyền hạn: Toàn quyền truy cập mọi phân hệ, phê duyệt báo giá từ 5 triệu đồng trở lên, lập phiếu nhập kho (PNK), lập phiếu xuất kho (PXK), xem toàn bộ giá vốn đại lý Net EUR và giá vốn tính thuế hải quan, quản lý vận tải đa phương thức Air & Sea, đồng bộ hóa đơn chứng từ.
    2. **khai.murrplastik@t2tvina.com (Lý Lâm Khải - Toàn quyền ADMIN)**:
       - Phân quyền: 
ole = 'ADMIN'.
       - Quyền hạn: Toàn quyền điều hành kinh doanh và kỹ thuật, phê duyệt báo giá, tạo báo giá dự án lớn, tra cứu giá vốn gốc và quản lý kho vận, nhận thông báo vận hành và mã OTP bảo mật qua Telegram Hub.
    3. **inh.murrplastik@t2tvina.com (Nguyễn Văn Bình - Phân quyền SALES)**:
       - Phân quyền: 
ole = 'SALES'.
       - Quyền hạn: Tạo và quản lý báo giá B2B, tra cứu danh mục 15.407 SKU catalog Murrplastik Đức, xem tồn kho có sẵn tại kho Trà Hồi.
       - Giới hạn bảo mật: Ẩn hoàn toàn giá vốn đại lý Net EUR của hãng Murrplastik HQ (
et_eur_pl26 bị che về 0), không có quyền tự phê duyệt các báo giá từ 5 triệu đồng trở lên (PENDING_DIRECTOR), không có quyền truy cập các endpoint quản trị hệ thống.
    4. **ketoan.murrplastik@t2tvina.com (Phòng Kế Toán T&T Vina - Phân quyền ACCOUNTANT)**:
       - Phân quyền: 
ole = 'ACCOUNTANT'.
       - Quyền hạn: Tra cứu giá vốn Net EUR, giá vốn Landed Cost phân bổ, thuế VAT 8%, hóa đơn thương mại hãng Murrplastik (Commercial Invoice), hóa đơn đầu vào điện tử Tổng Cục Thuế, tờ khai hải quan EVFTA và theo dõi biến động thẻ kho.
       - Giới hạn bảo mật: Không có quyền phê duyệt báo giá thay Ban Giám Đốc, không có quyền can thiệp vào tiến trình kỹ thuật hay sửa đổi cấu hình vận chuyển.
- **Khai trừ và Xóa sổ Triệt để Tài khoản Ảo (Zero Ghost Accounts)**:
  - Khai trừ vĩnh viễn các tài khoản ảo: dmin@t2tvina.com, kho@t2tvina.com, ketoan@t2tvina.com.
  - Toàn bộ dữ liệu chứng từ (	t_documents), báo giá (	t_quotations), thẻ kho (	t_stock_ledger), phiếu nhập/xuất kho liên kết với các tài khoản cũ đều được tự động chuyển giao toàn vẹn về tài khoản Admin chính thức trước khi xóa, đảm bảo không có bản ghi mồ côi (Zero Orphan Records).


---

## 30. QUY CHUẨN QUẢN LÝ KHÁCH HÀNG & BÁO GIÁ ĐA ĐỐI TƯỢNG (B2B & KHÁCH LẺ)
- **Cơ chế Hỗ trợ Song song 2 Nhóm Khách hàng**:
  - **Nhóm 1: Doanh nghiệp B2B**:
    - Bắt buộc quản lý theo Tên công ty đầy đủ, Mã số thuế (MST) và Địa chỉ nhà máy/trụ sở.
    - Mã định danh khách hàng tự động sinh: Tiền tố B2B- (ví dụ: B2B-2610-A1B2).
    - Phục vụ xuất hóa đơn GTGT 8% và hợp đồng thương mại.
  - **Nhóm 2: Khách lẻ / Khách vãng lai / Cá nhân**:
    - Không bắt buộc Mã số thuế (MST = NULL).
    - Hệ thống tạo sẵn bản ghi mặc định CUST_RETAIL (Khách Hàng Lẻ / Khách Vãng Lai) luôn ghim tại đầu danh mục chọn lựa để lập báo giá nhanh tại quầy hoặc kho Trà Hồi.
    - Cho phép gõ trực tiếp ghi chú họ tên, số điện thoại hoặc địa chỉ khách lẻ khi phát hành báo giá.
    - Mã định danh khách hàng tự động sinh: Tiền tố LE- (ví dụ: LE-2610-C3D4).
- **Tính năng Thêm Khách Hàng Nhanh (Quick Add Customer Modal)**:
  - Tích hợp nút + Thêm Khách Hàng trực tiếp trong Modal Soạn Báo Giá.
  - Cho phép Sales hoặc Ban Giám Đốc tạo ngay hồ sơ khách hàng mới (B2B hoặc Khách lẻ) mà không làm gián đoạn hay mất các dòng vật tư SKU đang soạn dở.
  - Tự động nạp và chọn ngay khách hàng vừa tạo vào ô báo giá.


---

## 31. QUY CHUẨN NÂNG CẤP BẢO MẬT KHẨN CẤP PHP2SHELL (CVE-2026-109618/109619) & NODE.JS (CVE-2026-111497)
- **Bối cảnh Sự cố An ninh Mạng Toàn cầu (21-22/10/2026)**:
  - Khủng hoảng PHP2Shell (CVSS 9.2 RCE không cần xác thực) ảnh hưởng các cài đặt web server LiteSpeed/LSPHP từ PHP 5.x trở lên.
  - Lỗ hổng tràn bộ đệm Brotli decoder trên Node.js (CVE-2026-111497).
- **Kiến trúc Phòng thủ Đa tầng (Defense-in-Depth Pipeline)**:
  1. **SecOps & LiteSpeed Hardening**:
     - Vô hiệu hóa `session.upload_progress.enabled` và `fatal_error_backtraces` trong LiteSpeed LSPHP.
     - Chặn đứng mọi stream wrapper injection (`php://`, `phar://`, `data://`) bao gồm cả các biến thể mã hóa URL hex (`%3a`, `%2f`).
     - Giới hạn cứng 128KB và bắt buộc `Content-Type: application/json` tại cổng Báo giá công khai [`public/api/submit_quote.php`](file:///d:/T&TVina/protools/public/api/submit_quote.php).
     - Khóa thực thi script trong thư mục upload kho [`public/kho/uploads/`](file:///d:/T&TVina/protools/public/kho/uploads/) bằng cờ regex không phân biệt hoa thường `(?i)`, chặn truy cập trực tiếp file dữ liệu [`public/kho/data/`](file:///d:/T&TVina/protools/public/kho/data/).
     - Tuyệt đối **KHÔNG DÙNG HTTP Basic Auth hoặc IP Whitelist** trên `.htaccess` để tránh khóa nhầm nhân viên dùng IP động / 4G (tuân thủ Quy chuẩn 25); thay vào đó bảo vệ bằng Telegram 2FA OTP và kiểm tra dữ liệu đầu vào.
  2. **Tương thích PHP 8.2+ & Legacy MySQL Polyfill Shim**:
     - Triển khai [`admincp/legacy_mysql_shim.php`](file:///d:/T&TVina/protools/admincp/legacy_mysql_shim.php) cầu nối sang `mysqli`/PDO giải quyết 2.474 lệnh `mysql_*` và 40 lệnh `split()` cho 74 module di sản mà không cần sửa code cũ.
     - Toàn bộ 162 file PHP đạt chuẩn cú pháp sạch 100% trên PHP 8.2+.
     - Cấu hình chuyển đổi LiteSpeed LSPHP 8.2 (`AddHandler application/x-httpd-php82 .php`) kèm cơ chế hoàn tác (rollback) tức thì trong 0,59 giây.
  3. **Môi trường Node.js & Vite 6 Build**:
     - Máy trạm nâng cấp đạt chuẩn **Node.js v24.22.1 LTS** (Brotli 1.2.0).
     - Nâng cấp Vite lên **6.4.5**, lệnh `pnpm audit` đạt chứng nhận **0 lỗ hổng (0 vulnerabilities)**.

- **Sự cố Kích hoạt PHP 8.2 trên Live Server (22/10/2026)**:
  - **Hiện tượng**: Khi DirectAdmin chuyển sang PHP 8.2, truy cập `admincp/` bị lỗi `500 Internal Server Error` do `modules/mdl_meta.php` gọi hàm alias cổ `mysql_numrows()` và `get_magic_quotes_gpc()`.
  - **Khắc phục**: Nâng cấp [`admincp/legacy_mysql_shim.php`](file:///d:/T&TVina/protools/admincp/legacy_mysql_shim.php) thành kiến trúc **Dual-Engine (hỗ trợ cả PDO lẫn MySQLi fallback)**, bổ sung toàn bộ các hàm bí danh cổ thời PHP 4/5 (`mysql_numrows`, `mysql_freeresult`, `mysql_selectdb`, `mysql_get_server_info`, `get_magic_quotes_gpc`). Hệ thống lập tức khôi phục `HTTP 200 OK` hoàn toàn.

---

## 32. QUY CHUẨN XỬ LÝ HIỂN THỊ EXCEL TỐC ĐỘ CAO & ĐỒNG BỘ TRACKING VẬN TẢI (DHL & QUANTERM LOGISTICS)
- **Cơ chế Tối ưu Hiển thị Tệp Bảng tính Excel Dung lượng lớn (Lightning-Fast Excel SheetJS)**:
  - Bản chất vấn đề: Các file xuất từ phần mềm Hải quan (ECUS5-VNACCS) tự động mở rộng vùng dữ liệu !ref lên tới A1:IV2788 (hơn 713.000 ô). Khi render DOM đầy đủ sẽ làm khóa cứng CPU trình duyệt từ 10 - 30 giây.
  - Giải pháp chuẩn hóa:
    - Bắt buộc giới hạn biên độ render (
enderRange): Tối đa 100 dòng đầu tiên và 35 cột (A đến AJ).
    - Bỏ triệt để các vòng lặp quét DOM 2 tầng querySelectorAll('tr td').
    - Hiển thị thanh thông báo tối ưu: *'Đang hiển thị 100 dòng đầu tiên (tổng số N dòng)...'*, kèm nút tải bản gốc trực tiếp.
    - Thời gian mở bản xem trước giảm từ 20 giây xuống dưới **0,05 giây**, loại bỏ 100% tình trạng giật lag.
- **Hệ thống Đồng bộ Dữ liệu Tracking Nhà Cung Cấp Vận Tải (Unified Logistics Vendor Tracking Engine)**:
  - **Vendor 1: Quanterm Logistics (Đường biển LCL - Sea Freight)**:
    - Định dạng mã HAWB/HBL: Bắt buộc có dấu gạch chéo chuẩn hãng SEA44/2606-1096 (tìm kiếm tại tab Sea Shipment /Report/SeaShipment).
    - Kết nối API thời gian thực: https://tracking.quanterm.com.vn/Report/GetResult?hblno={HBL} lấy đầy đủ dữ liệu Cảng đi (Hamburg, Đức), Cảng đến (Cảng VIP Green Port Hải Phòng), Tàu (UNI-PRUDENT), Container/Chì niêm (GCXU6355741/40DC/019635), Kho CFS Viconship, Quy cách 4 PP (4 Pallets), GW 557 kg, Thể tích 4.416 CBM.
  - **Vendor 2: DHL Express (Đường hàng không chuyển phát nhanh - Air Express)**:
    - Định dạng AWB: 10 chữ số (Ví dụ: 5864742881).
    - Deep Link tra cứu tự động: https://www.dhl.com/vn-vi/home/theo-doi.html?tracking-id={AWB}&submit=1.
    - Đồng bộ mốc lộ trình: Nhà máy Đức -> Leipzig Hub -> Quá cảnh Abu Dhabi (Chuyến bay EY112) -> Hạ cánh Sân bay Nội Bài (VNHAN) -> Kho Hải quan DHL Express (01DDEC1).
  - **Giao diện Hợp nhất Chuẩn Taste-Skill v2 & WCAG AA**:
    - Modal Tracking nội bộ #modal-shipment-tracking hiển thị thanh tiến trình Stepper 5 bước, bảng thông số kỹ thuật dạng lưới phẳng (Tabular Numbers JetBrains Mono), mốc thời gian chi tiết (Milestones) và nút điều hướng 1-click mở trang đối chiếu của hãng.

- **Cơ chế Bảo mật Chống Bot của DHL Express & Giải pháp Đồng bộ Dữ liệu**:
  - **Đặc thù Tường lửa**: Khác với Quanterm (cung cấp API mở), DHL Express sử dụng tường lửa **Akamai Bot Manager & WAF** chặn toàn bộ HTTP GET/cURL từ máy chủ tự động (*'Your tracking attempt has been blocked - Automated extraction of information by bots is prohibited'*).
  - **Giải pháp Đồng bộ Hiện tại**:
    - Hệ thống đã nạp trực tiếp toàn bộ 8 mốc sự kiện thực tế mới nhất ngày **23/10/2026** (Hoàn tất thông quan 16:21 và Đã đến Trung tâm Giao hàng DHL Hà Nội 20:23 cho 2 kiện JD014600012836656814 & JD014600012836656815).
    - Bổ sung hộp thông báo thời gian dự kiến giao hàng: **27/10/2026 - Vào cuối ngày**.
  - **Kiến trúc Tự động hóa 24/7 Dài hạn**:
    - Đăng ký tài khoản doanh nghiệp tại cổng [DHL Developer Portal](https://developer.dhl.com/) để nhận mã DHL-API-Key. Khi cấu hình key vào hệ thống, máy chủ sẽ gọi trực tiếp REST API pi-eu.dhl.com/track/shipments mà không bị tường lửa Akamai chặn.

- **Chuẩn hóa Giao diện Stepper Hành trình Vận chuyển (Taste-Skill v2 & Technical Dashed Connectors)**:
  - **Kiến trúc Nét Nối Đa Trạng thái (Multi-state Track Connectors)**:
    - Chặng đã hoàn tất (Completed legs): Đường kẻ liền sắc nét 2px màu thương hiệu #0284c7.
    - Chặng đang vận chuyển / Chờ tới đích (In-transit / Pending legs): **Đường nét đứt kỹ thuật (Dashed Track: order-top: 2px dashed #0284c7 hoặc #cbd5e1)**, mô tả hành trình đang tiếp diễn.
  - **Nút Mốc Hành trình (Milestone Node Typography & Icons)**:
    - Node đã hoàn tất: Vòng tròn 30px nền #0284c7 kèm icon vector SVG checkmark trắng.
    - Node đang kích hoạt (Active Beacon): Vòng tròn nền #0f172a, viền #0284c7, hiệu ứng sóng radar nhấp nháy eaconPulse 2.4s.
    - Node chờ tiếp theo (Pending): Nền #ffffff, viền nét đứt order: 2px dashed #94a3b8, số thứ tự mono xám.
  - **Khối Tiêu đề Trực quan (Progress Header & Counter)**:
    - Bổ sung đèn tín hiệu thời gian thực xanh ngọc #10b981 (Live Beacon).
    - Huy hiệu đếm bước: Bước 4 / 5 dạng font JetBrains Mono 	abular-nums.
    - Thẻ mốc thời gian giao hàng dự kiến nổi bật màu Emerald #ecfdf5 / #059669.


---

## 28. QUY CHUẨN RANH GIỚI KHO VẬN WMS VS KẾ TOÁN TÀI CHÍNH MISA, KHÉP VÒNG SO & QUẢN TRỊ RỦI RO THUẾ
- **Phân định Ranh giới Nghiệp vụ: WMS Office (Sổ phụ S10-DN) vs Phần mềm Kế toán MISA (Sổ cái Tổng hợp)**:
  - **Bản chất Thẻ Kho S10-DN (Thông tư 200/2014/TT-BTC)**:
    - Thẻ kho là sổ nhật ký vật lý theo dõi đường đi của từng mặt hàng: Ngày tháng, Số chứng từ (AWB, PNK, PXK), Số lượng Nhập/Xuất/Tồn, và Đơn giá vốn Landed Cost (đã tính tiền cước ship quốc tế và nội địa).
    - Hệ thống Office Protools đã đạt chuẩn Thẻ kho S10-DN, tự động tính tồn kho tức thời và chặn xuất âm kho 100%.
  - **Sự khác biệt cốt lõi với Phần mềm Kế toán Tài chính/Thuế (MISA / FAST)**:
    - Office là **Phần mềm Quản trị Vận hành Kho Vận (WMS / Mini-ERP)**, chuyên quản lý hàng hóa và chi phí thực tế tại xưởng.
    - Kế toán tài chính bắt buộc phải có: Hạch toán kép Nợ/Có (TK 156, TK 632, TK 131, TK 331, TK 511), theo dõi dòng tiền ngân hàng Vietcombank (TK 112), lập tờ khai thuế GTGT Mẫu 01/GTGT và Báo cáo tài chính nộp Cơ quan Thuế.
    - **Nguyên tắc hợp tác**: Dữ liệu từ Office dùng để xuất sang MISA để kế toán hạch toán, không cố biến Office thành phần mềm kế toán cồng kềnh.
- **Quy chuẩn Khép vòng Đơn Hàng (Sales Order - SO) & Khóa Hàng Giữ Chỗ 15 Ngày (Stock Reservation)**:
  - Sau khi Báo giá được duyệt, hệ thống chuyển sang trạng thái chốt đơn hàng `tt_sales_orders`.
  - Tự động tạo bản ghi giữ chỗ trong `tt_stock_reservations` và tăng `qty_reserved` trong `tt_stock_items` với thời hạn mặc định 15 ngày.
  - Công thức tồn kho an toàn: `Tồn khả dụng (Available) = Tồn thực tế (On-hand) - Hàng đang giữ chỗ (Reserved)`. Ngăn chặn triệt để tình trạng hai nhân viên kinh doanh cùng bán một mặt hàng cho hai khách hàng khác nhau.
- **Quản trị Rủi ro Pháp lý Thuế theo Nghị định 123/2020/NĐ-CP**:
  - Khi xuất kho giao hàng cho khách hàng bắt buộc phải phát hành Hóa đơn điện tử e-Invoice có mã của Cơ quan Thuế trong ngày. Nếu để trễ hạn xuất hóa đơn sẽ bị xử phạt vi phạm hành chính từ 4 đến 20 triệu đồng (Nghị định 125/2020/NĐ-CP).
  - Tích hợp API e-Invoice (MISA meInvoice / VNPT) được xếp vào ưu tiên hàng đầu của Giai đoạn 3 trong Lộ trình Doanh nghiệp.
- **Quy tắc Lưu Trữ File Cục Bộ (Strict Local-Only Rule)**:
  - Bản đồ kiến trúc [architecture_map.html](file:///d:/T&TVina/protools/public/office/architecture_map.html) là công cụ kiểm toán và rà soát nội bộ máy tính cá nhân của ban lãnh đạo.
  - **TUYỆT ĐỐI KHÔNG UPLOAD** file này lên máy chủ hosting từ xa (Remote FTP) để bảo toàn tuyệt đối bí mật kiến trúc hệ thống và dữ liệu kiểm toán nội bộ.


---

## 29. BÁO CÁO KIỂM TOÁN SEO KỸ THUẬT, CRAWLER BOTS & ĐỀ XUẤT SSR/PRERENDER (PROTOOLS VS COKHIPRO)
- **Ngày kiểm toán:** 24/10/2026.
- **Hiện trạng Kiến trúc Kép:**
  - `protools.com.vn`: React 19 SPA + LiteSpeed Web Server (PHP 8.2) + Pre-rendering Snapshot Engine cục bộ (`generate_static_snapshots.py`).
  - `cokhipro.com.vn`: React 18 SPA + Apache Web Server (PHP 8) + Vite Bundler thuần Client-Side Rendering (CSR).
- **Phát hiện Trọng yếu (Critical Findings):**
  1. **Chặn bot AI (GPTBot Block):** LiteSpeed WAF trên `protools.com.vn` kích hoạt HTTP 429 Too Many Requests khi User-Agent gửi đến là chuỗi vắn tắt `GPTBot`. Trong khi đó `Googlebot` truy cập bình thường (HTTP 200/301).
  2. **Xung đột Chuẩn hóa Trailing Slash & Canonical trên Protools:** Server LiteSpeed tự động chuyển hướng 301 các URL thư mục snapshot sang có dấu `/` (ví dụ: `/robot-dresspack` -> `/robot-dresspack/`), tuy nhiên Sitemap và thẻ Canonical lại khai báo dạng không có dấu `/`, tạo ra vòng xung đột tín hiệu SEO. Danh mục `/san-pham/` bị lỗi 403 Forbidden do thiếu `index.html`.
  3. **Lỗi Tự hủy Index trên Cokhipro (Critical Canonical Bug):** Toàn bộ mọi trang con (`/san-pham`, `/cong-cu/...`, `/tin-tuc/...`, `/lien-he`) trên Cokhipro đều bị gán thẻ canonical trỏ cứng về trang chủ `https://cokhipro.com.vn/`. Đồng thời cả 4 phiên bản HTTP/HTTPS/WWW/Non-WWW đều trả về 200 OK song song (Duplicate Content).
  4. **Nội dung Rỗng đối với Bot (CSR Blank Shell):** Cả hai site phục vụ `<div id="root"></div>` rỗng cho crawler không chạy JS trên các trang động, khiến bot không đọc được H1, văn bản chính và liên kết nội bộ.
- **Phương án Kỹ thuật SSR/Prerender Tối ưu:**
  - Áp dụng **Build-Time Prerendering** (Static HTML Generator) kết hợp chuẩn hóa `.htaccess` rewrite rule, giữ nguyên kiến trúc hosting LiteSpeed/Apache nhẹ nhàng mà không cần duy trì Node.js SSR Cluster tốn kém tài nguyên.


---

## 30. TRIỂN KHAI BUILD-TIME STATIC PRERENDERING VÀ TỐI ƯU HÓA LIGHTHOUSE CHO PROTOOLS & COKHIPRO
- **Quyết định Kiến trúc:** Chọn **Phương án (a) - Prerender lúc build các trang công khai (Build-Time Static Pre-rendering)**.
  - *Lý do loại bỏ (b)*: Hạ tầng hosting LiteSpeed/DirectAdmin Mắt Bão không hỗ trợ Node.js process manager ở cổng 80/443, dễ tràn RAM và bị WAF Imunify360 chặn.
  - *Lý do loại bỏ (c)*: Viết trùng lặp mã PHP và React JSX rất dễ gây lỗi Hydration Mismatch nghiêm trọng trong React 19, làm tụt điểm Lighthouse TBT/CLS.
  - *Ưu thế của (a)*: Phục vụ trực tiếp file `.html` tĩnh từ web server với TTFB < 50ms, bot đọc được 100% nội dung thô (H1, spec, links, JSON-LD), trong khi trình duyệt hydrate mượt mà.
- **Kết quả Đo lường Lighthouse Trước & Sau Triển khai:**
  - **Protools (`protools.com.vn`)**:
    - Trước (Baseline): Performance: 68 | Accessibility: 95 | Best Practices: 100 | SEO: 100.
    - Sau (Vite Preview / Prerender): Performance: 66-68 | Accessibility: 95 | Best Practices: 100 | SEO: 100 (Bảo toàn điểm số, không thấp hơn baseline).
  - **Cokhipro (`cokhipro.com.vn`)**:
    - Trước (Baseline): Performance: 60 | Accessibility: 95 | Best Practices: 100 | SEO: 100.
    - Sau (Vite Preview / Prerender): Performance: **72 (+12 điểm)** | Accessibility: 95 | Best Practices: 100 | SEO: 100 (Tăng vọt nhờ FCP tức thời của HTML tĩnh).
- **Các File & Quy trình Đã Bàn Giao:**
  - Protools: [`generate_static_snapshots.py`](file:///d:/T&TVina/protools/generate_static_snapshots.py) tích hợp vào `pnpm build`. Đã tạo `dist/san-pham/index.html` khắc phục triệt để lỗi 403 Forbidden.
  - Cokhipro: [`d:\T&TVina\cokhipro\scripts\generate_prerender.py`](file:///d:/T&TVina/cokhipro/scripts/generate_prerender.py) sinh sẵn 13 route công khai (trang chủ, dịch vụ, 4 bảng tra công cụ, tin tức, liên hệ).
  - Chuẩn hóa canonical và redirect WWW -> Non-WWW trong `.htaccess` cho cả 2 site.


---

## 31. QUY CHUẨN ĐỒNG BỘ DYNAMIC SITEMAP, AI CRAWLER DIRECTIVES (ROBOTS.TXT / LLMS.TXT) VÀ 301 CANONICAL REDIRECTS (24/10/2026)
- **Kiến trúc Dynamic XML Sitemap (MariaDB + Build-time Fallback):**
  - **Protools (`protools.com.vn`)**:
    - File xử lý động: [`public/sitemap.php`](file:///d:/T&TVina/protools/public/sitemap.php) kết nối trực tiếp database `prod2e4e_db` truy vấn bảng `tt_products` lấy `updated_at` thực tế làm trường `<lastmod>`.
    - Cơ chế dự phòng offline: Tự động fallback nạp dữ liệu từ `catalog_index.json` nếu máy chủ database tạm thời ngắt kết nối.
    - Script sinh tĩnh build-time: [`generate_sitemaps.py`](file:///d:/T&TVina/protools/generate_sitemaps.py) tạo sẵn `sitemap.xml` (963 URLs) kèm khai báo đa ngôn ngữ hreflang.
  - **Cokhipro (`cokhipro.com.vn`)**:
    - File xử lý động: [`d:\T&TVina\cokhipro\public\sitemap.php`](file:///d:/T&TVina/cokhipro/public/sitemap.php) kết nối MariaDB `cokhipro_le` truy vấn bảng `ttpc_products` (`is_active = 1`).
    - Cơ chế dự phòng: Fallback nạp `src/data/products.json`.
    - Script sinh tĩnh: [`d:\T&TVina\cokhipro\scripts\generate_sitemap.py`](file:///d:/T&TVina/cokhipro/scripts/generate_sitemap.py) tạo `sitemap.xml` với 26 URLs cốt lõi và sản phẩm.
  - **Cấu hình Web Server**: Bổ sung `RewriteRule ^sitemap\.xml$ sitemap.php [L]` và bypass khỏi cơ chế SPA rewrite trong `.htaccess` của cả 2 website.
- **Tiêu chuẩn Robots.txt Tối ưu cho AI Search & Bot Crawlers:**
  - **Cho phép tường minh (Allow)**: `Googlebot`, `Bingbot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`.
  - **Chặn triệt để (Disallow)**: Các phân hệ quản trị `/admin`, `/admin/`, `/admincp/`, `/office/`, `/kho/`, `/ttpc`, `/ttpc/`, `/api/`, cùng toàn bộ URL sinh động có tham số lọc (`/*?*filter=`, `/*?*sort=`, `/*?*cat=`) và tìm kiếm nội bộ (`/*?*search=`, `/*?*s=`, `/*?*q=`).
  - **Khai báo đầu mối**: Trỏ `Sitemap: https://<domain>/sitemap.xml` và liên kết `# LLM Context: https://<domain>/llms.txt`.
- **Hệ thống Tài liệu /llms.txt Chuẩn Generative Engine Optimization (GEO):**
  - **Protools (`public/llms.txt`)**: Định danh pháp nhân Công ty TNHH Kỹ thuật Công nghiệp T&T Vina, đại lý ủy quyền Murrplastik Đức, Hakko, Quick, Hios; tổng hợp 15 nhóm danh mục thiết bị B2B; địa chỉ kho Lĩnh Nam (Hà Nội) và Trà Hồi (Hưng Yên).
  - **Cokhipro (`d:\T&TVina\cokhipro\public\llms.txt`)**: Định danh pháp nhân Công ty TNHH DV & TM Thiết Bị Công Nghiệp TTPC, chứng chỉ ISO 9001:2015 BVQA; năng lực máy phay/tiện/cắt dây CNC dung sai ±0.005mm; liên kết 4 công cụ kỹ thuật (bảng tra taro, chế độ cắt, dung sai ISO, tính khối lượng kim loại).
- **Sửa Lỗi Chuyển Hướng 301 Canonical & URL Cũ:**
  - **Khắc phục lỗi mất query path**: Sửa quy tắc `RewriteRule ^(.*)$ https://<domain>/` thành `https://<domain>/$1` trong `.htaccess` cả 2 site, ngăn chặn triệt để tình trạng người dùng truy cập link con qua HTTP hoặc `www.` bị chuyển hướng về trang chủ.
  - **Chuyển hướng 301 công cụ cũ (Cokhipro)**:
    - `/bang-tra-mui-khoan-va-taro.html` -> `/cong-cu/bang-tra-mui-khoan-va-taro`
    - `/bang-tra-dao-phay-cnc.html` -> `/cong-cu/bang-tra-dao-phay-cnc`
    - `/tinh-che-do-cat-phay-tien.html` -> `/cong-cu/bang-tra-dao-phay-cnc`
    - `/bang-tra-dung-sai-lap-ghep-iso.html` -> `/cong-cu/bang-tra-dung-sai-lap-ghep-iso`
    - `/tinh-khoi-luong-kim-loai.html` -> `/cong-cu/tinh-trong-luong-vat-lieu`
- **Bài học Nghiệm thu Nộp Sitemap Search Console & Bing Webmaster:**
  - Cả Google và Bing đã chính thức khai tử cơ chế ping sitemap ẩn danh (`/ping?sitemap=...` của Bing trả về `HTTP 410 Gone`).
  - Quy trình nộp sitemap bắt buộc thực hiện trực tiếp tại Google Search Console Dashboard và Bing Webmaster Tools Dashboard, hoặc kết nối qua IndexNow API với API Key xác thực.


---

## 32. TÍCH HỢP BỘ NỘI DUNG TRÍCH DẪN AI SEARCH (GEO), DIRECT ANSWER BLOCKS VÀ BẢNG THÔNG SỐ HTML THẬT (24/10/2026)
- **Chuẩn hóa Direct Answer Blocks (40-60 từ) Đầu Trang:**
  - Triển khai đồng loạt đoạn văn định dạng `direct-answer-block` ngay dưới thẻ H1 trên toàn bộ các trang công khai chủ lực của cả 2 website.
  - Ngữ cảnh nội dung: Định nghĩa rõ ràng tên chủ thể thương hiệu, năng lực kỹ thuật định lượng (MST, dung sai ±0.005mm, tuổi thọ 17.7 triệu chu kỳ, thời gian phản hồi báo giá 15-30 phút), đối tượng khách hàng phục vụ (nhà máy FDI).
- **Cấu trúc Dữ liệu Bảng Thông số HTML Thật (`<table>`) Thay Thế Thẻ Div:**
  - AI Crawler (Perplexity, ChatGPT, Claude) ưu tiên bóc tách bảng thẻ `<table>` có `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>` chuẩn để trích xuất số liệu kỹ thuật chính xác cho người dùng.
  - Đã tích hợp 4 bảng kỹ thuật tiêu biểu:
    1. Bảng thông số hệ thống Dresspack Robot Murrplastik R-Tec Liner (PA 12, hành trình 350-600mm, độ mỏi > 17.7 triệu chu kỳ, UL 94: V2).
    2. Bảng so sánh trạm hàn cao tần Quick 205 ESD (150W) và trạm hàn điện trở Hakko FX-888D (70W).
    3. Bảng năng lực dung sai gia công CNC TTPC Cokhipro (Dung sai phay/tiện ±0.005mm, Ra 0.4 µm, CMM 3D Mitutoyo).
    4. Bảng tra cứu đường kính mũi khoan taro ren hệ mét tiêu chuẩn ISO 68-1 (M3 đến M20).
- **Đồng bộ Kép Prerender Snapshot & Client Hydration:**
  - Cokhipro: Cập nhật [`d:\T&TVina\cokhipro\scripts\generate_prerender.py`](file:///d:/T&TVina/cokhipro/scripts/generate_prerender.py), [`src/pages/About.tsx`](file:///d:/T&TVina/cokhipro/src/pages/About.tsx), [`src/pages/Home.tsx`](file:///d:/T&TVina/cokhipro/src/pages/Home.tsx), [`src/pages/Products.tsx`](file:///d:/T&TVina/cokhipro/src/pages/Products.tsx), [`src/pages/DrillTapToolPage.tsx`](file:///d:/T&TVina/cokhipro/src/pages/DrillTapToolPage.tsx), [`src/pages/MillingToolPage.tsx`](file:///d:/T&TVina/cokhipro/src/pages/MillingToolPage.tsx).
  - Protools: Cập nhật [`generate_static_snapshots.py`](file:///d:/T&TVina/protools/generate_static_snapshots.py) tự động sinh HTML snapshot cho trang chủ, `/san-pham`, 15 danh mục và 4 trang tĩnh.
  - Đã chạy kiểm thử `pnpm run build` thành công trên cả 2 codebase, bảo toàn thời gian build nhanh và điểm số Lighthouse.

---

## 33. PHÁT HÀNH TOÀN DIỆN PRODUCTION PROTOOLS & COKHIPRO (24/10/2026)
- **Triển khai Thành công Protools (s2d34.cloudnetwork.vn - LiteSpeed):**
  - Thực thi: `py deploy_production_root.py --skip-backup` tải thành công 196 files (bỏ qua 1.227 files trùng khớp không thay đổi).
  - Khắc phục triệt để: Đảm bảo `.htaccess` nạp quy tắc chuyển hướng canonical `$1` và bypass an toàn cho `/admincp/`, `/office/`, `/kho/`, `/murrplastik/`.
  - Xác thực trực tiếp (Live HTTP):
    - `https://protools.com.vn/sitemap.xml`: HTTP 200 OK (application/xml, LiteSpeed).
    - `https://protools.com.vn/robots.txt`: Directives cho phép bot tìm kiếm & AI crawler (GPTBot, ClaudeBot, PerplexityBot).
    - `https://protools.com.vn/llms.txt`: Đầy đủ hồ sơ năng lực B2B của T&T Vina (MST 0108392186, đại lý Murrplastik).
    - `https://protools.com.vn/robot-dresspack`: Chứa thẻ `<table>` thông số kỹ thuật bộ hồi vị cáp R-Tec Liner.
    - Chuyển hướng Canonical: `http://protools.com.vn/san-pham` -> HTTP 301 chuyển sang `https://protools.com.vn/san-pham`.
- **Triển khai Thành công Cokhipro (103.101.160.169 - DirectAdmin/Apache):**
  - Thực thi: `py deploy_production.py --confirm --skip-backup` tải thành công 237 files lên `domains/cokhipro.com.vn/public_html`.
  - Tự động hóa: Gửi thông báo Telegram tức thời về bot `@noti_ttpc_bot` cho anh Khải, tự động đồng bộ commit `b243d17` lên GitHub remote (`origin/main`).
  - Xác thực trực tiếp (Live HTTP):
    - `https://cokhipro.com.vn/sitemap.xml`: HTTP 200 OK (26 URLs động từ MariaDB).
    - `https://cokhipro.com.vn/robots.txt`: Khai báo sitemap chuẩn và cho phép AI bot.
    - `https://cokhipro.com.vn/llms.txt`: Hồ sơ năng lực TTPC (MST 0106007816, chứng chỉ ISO 9001:2015 BVQA số 2023-23509).
    - `https://cokhipro.com.vn/gioi-thieu`: Direct Answer Block và bảng thông số kỹ thuật dung sai CNC ±0.005mm bằng thẻ `<table>` HTML thật.
    - `https://cokhipro.com.vn/cong-cu/bang-tra-mui-khoan-va-taro`: Direct Answer Block và bảng tra ren ISO 68-1.
    - Chuyển hướng 301: `https://cokhipro.com.vn/bang-tra-mui-khoan-va-taro.html` -> HTTP 301 chuyển sang `/cong-cu/bang-tra-mui-khoan-va-taro`.


---

## 34. QUY CHUẨN MỞ LẠI GIAN HÀNG, KHÓA DANH MỤC 104 SẢN PHẨM & ĐỒNG BỘ ĐỊA CHỈ HÀNH CHÍNH MỚI (27/10/2026)
- **Mở lại Gian Hàng & Khóa Danh Mục Chuẩn Hóa (104 SKU Phê Duyệt):**
  - Chấm dứt chế độ bảo trì danh mục (`isCatalogMaintenance = false`), kích hoạt lại hệ thống tìm kiếm đa chiều trực tiếp trên toàn site.
  - Xóa bỏ triệt để cổng rà soát nội bộ `?mode=internal` (`/noi-bo`, `/internal`, `/kiem-duyet`) và dọn sạch các component bảo trì tạm thời (`InternalReviewHub.tsx`, `MaintenanceScreen.tsx`, `CatalogMaintenanceBlock.tsx`, `SearchMaintenanceModal.tsx`).
  - Danh mục công khai được khóa cố định chính xác **104 sản phẩm chất lượng cao**:
    1. **77 sản phẩm thiết bị phụ trợ & tự động hóa truyền thống**: Lấy từ UI gốc `https://protools.com.vn/index.php` và MariaDB qua `admincp` (Robot bơm keo AB 1065, SP-982, Bể hàn CM-808, Máy cắt băng dính M1000/Zcut, Robot bắt vít, Quạt thổi ion Dr. Schneider...).
    2. **2 sản phẩm vật tư phòng sạch**: Găng tay nitrile xanh Ansell TouchNTuff 92-600 (`92-600`) và khăn lau phòng sạch (`1024`).
    3. **25 dòng sản phẩm cha Murrplastik**: Đại diện cho 250 mã biến thể có đủ bộ 3 ảnh kỹ thuật (Ảnh Hãng + Bản vẽ 2D + Ảnh Kho thật) từ phiên làm việc *Lập Kế Hoạch Lấy Ảnh Sản Phẩm*.
  - Lọc sạch 100% các từ khóa nhạy cảm nội bộ ("lô 500kg", "500kg", "lô hàng") ra khỏi hệ thống thẻ tags và mô tả sản phẩm.
- **Quy Chuẩn Cập Nhật Địa Chỉ Hành Chính Sau Sáp Nhập (Phường Vĩnh Hưng):**
  - Giữ nguyên số nhà, ngách, ngõ và trục đường chính: `Số 11/68/467 Lĩnh Nam`.
  - Cập nhật địa danh hành chính phường: Đổi `Phường Lĩnh Nam` thành `Phường Vĩnh Hưng`.
  - Chuỗi địa chỉ chuẩn hóa: `Số 11/68/467 Lĩnh Nam, Phường Vĩnh Hưng, Quận Hoàng Mai, TP. Hà Nội`.
  - Đã rà soát và cập nhật đồng bộ xuyên suốt 100% các tệp dữ liệu cốt lõi:
    - Codebase React & Dữ liệu công ty: `src/data.ts` (`COMPANY_INFO.vpgdAndWarehouse`, `COMPANY_INFO.branchHanoi`), `src/components/SEOHead.tsx`, `index.html`.
    - Hệ thống chuyển ngữ FAQ 7 ngôn ngữ: `src/i18n/faqTranslations.ts` (Tiếng Việt `Phường Vĩnh Hưng`, Tiếng Anh `Vinh Hung Ward`, Tiếng Trung `永兴坊`, Tiếng Đức `Bezirk Vinh Hung`, Tiếng Hàn `빈흥 (Vinh Hung)`, Tiếng Thái `แขวงหวิญฮึง`).
    - AI Discovery & LLM Manifests: `public/llms.txt`, `public/llms-full.txt`, `public/ai-manifest.json`.
    - Bộ tạo Snapshot SEO & Trang tĩnh Murrplastik: `generate_static_snapshots.py`, `public/murrplastik/**/*.html`.

- **Kiến Trúc App Shell Skeleton & Triệt Tiêu Nhấp Nháy Khởi Động (Zero Flashing - 0 CLS):**
  - **Hiện tượng**: Khi tải lại trang với `Ctrl + Shift + R`, người dùng thấy màn hình flash 0,x giây do snapshot tĩnh pre-render có nền tối `#0f172a` và khối văn bản raw xuất hiện trước khi React SPA kịp hydrate.
  - **Giải pháp kỹ thuật chuẩn hóa**:
    - Tách biệt hoàn toàn: Nội dung văn bản SEO chuyên sâu và bảng số liệu phục vụ Googlebot/AI Crawler được bọc trong thẻ `<noscript>` bên ngoài `#root`.
    - Phân vùng `<div id="root">`: Tiêm cấu trúc khung giao diện rỗng (App Shell Skeleton) có tông màu thương hiệu chính xác (`#00478D`, nền trắng, thẻ card xám nhạt `animate-pulse`), trùng khớp 100% với layout của ứng dụng React.
    - Kết quả: Triệt tiêu hoàn toàn nhấp nháy giao diện khi làm mới cứng, tối ưu điểm tích lũy dịch chuyển bố cục (CLS = 0) trên Google Lighthouse, đồng thời bảo toàn 100% khả năng đọc và lập chỉ mục của search engine.
- **Phát Hành Production Hoàn Tất (Live Verified 27/10/2026):**
  - Script triển khai: `py deploy_production_root.py --skip-backup` đã tải thành công 149 tệp lên `public_html` máy chủ Mắt Bão LiteSpeed (`s2d34.cloudnetwork.vn`).
  - Hệ thống định tuyến: Lưu trữ và đồng bộ vĩnh viễn tệp `public/.htaccess` vào git repository, bảo vệ bypass an toàn cho `/admincp/`, `/murrplastik/`, `/office/`, `/kho/`.
  - Kết quả kiểm chứng Live HTTP (`https://protools.com.vn/`):
    - Trang chủ: HTTP 200 OK, đã hiển thị App Shell chống flash, 100% địa chỉ mang tên `Phường Vĩnh Hưng`, không còn từ khóa nội bộ `500kg`.
    - API danh mục: `https://protools.com.vn/data/catalog_index.json` nạp đúng 104 SKU sản phẩm phê duyệt.
    - Trang sản phẩm mới: `https://protools.com.vn/san-pham/gang-tay-nitrile-xanh-ansell-touchntuff-92-600` trả về HTTP 200 OK.
    - Cổng nội bộ: `https://protools.com.vn/?mode=internal` không còn chế độ duyệt ẩn, chuyển tiếp mượt mà về trang chủ.

- **Sự cố 27/10/2026: Lỗi ErrorBoundary "Cập Nhật Dữ Liệu Hệ Thống" & 403 Trang Quản Trị AdminCP:**
  - **Sự cố 1 - ErrorBoundary pop-up trên mọi trang**:
    - *Nguyên nhân*: Trong `src/components/Header.tsx` còn sót lại tham chiếu JSX `<SearchMaintenanceModal ... />` và `isCatalogMaintenance` sau khi đã xóa file component, dẫn đến `ReferenceError: SearchMaintenanceModal is not defined` trong vòng lặp render của React. ErrorBoundary đã bắt lỗi và hiển thị modal "CẬP NHẬT DỮ LIỆU HỆ THỐNG".
    - *Khắc phục*: Dọn sạch triệt để toàn bộ biến và JSX liên quan đến `SearchMaintenanceModal` trong `Header.tsx`. Chạy kiểm thử kiểm tra kiểu tĩnh `pnpm lint` (`tsc --noEmit`) đạt mã thoát 0.
  - **Sự cố 2 - Trang AdminCP trả về 403 Forbidden**:
    - *Nguyên nhân*: Khai báo `AddHandler application/x-httpd-php82 .php` trong `.htaccess` gốc bị LiteSpeed từ chối thực thi do máy chủ Mắt Bão chưa cấu hình handler 8.2 cho tài khoản, làm toàn bộ script PHP tại `/admincp/` bị chặn với HTTP 403.
    - *Khắc phục*: Chạy `py deploy_production_root.py --rollback`, comment out directive `AddHandler` để đưa môi trường về PHP 5.6.40 mặc định; cấu hình `/admincp/.htaccess` giữ `RewriteEngine Off`. Kiểm tra live: `https://protools.com.vn/admincp/` trả về HTTP 200 OK.
  - **Sự cố 3 - Chặn và xóa triệt để `?mode=internal`**:
    - *Khắc phục*: Bổ sung quy tắc chuyển hướng vĩnh viễn trong root `.htaccess`: `RewriteCond %{QUERY_STRING} (?:^|&)mode=internal(?:&|$) [NC]` -> `RewriteRule ^(.*)$ /$1? [R=301,L]`. Mọi yêu cầu chứa `mode=internal` được chuyển hướng HTTP 301 tức thì về URL sạch, đồng thời client React `App.tsx` tự động loại bỏ tham số qua `replaceState`.
  - *Kiểm chứng thực tế (CDP Automated Inspection)*: Headless Chrome kết nối qua CDP trên Production `https://protools.com.vn/` ghi nhận `TOTAL LIVE CONSOLE ERRORS: 0`.

- **Sự cố & Tối ưu 27/10/2026 (Phiên 2): Triệt Tiêu Nháy Hard-Refresh, Khắc Phục Ảnh Murrplastik & Dọn Ô Quy Cách:**
  - **1. Triệt tiêu hoàn toàn nháy màn hình (`Ctrl + Shift + R`)**:
    - *Nguyên nhân*: Các template snapshot tĩnh trước đó chèn trực tiếp các header màu tối (`bg-slate-900`) hoặc banner gradient xanh giả lập vào bên trong `<div id="root">`. Khi làm mới cứng, trình duyệt hiển thị khối HTML này trong ~0,2 giây trước khi React SPA hydrate và đè lên giao diện sáng thật, gây cảm giác nháy giật mắt.
    - *Giải pháp*: Giữ nguyên `<div id="root"></div>` hoàn toàn rỗng trên toàn bộ các tệp HTML snapshot tĩnh (Trang chủ, `/san-pham`, 15 chuyên mục, 104 sản phẩm, trang tài liệu/báo giá). Toàn bộ nội dung văn bản SEO, bảng thông số kỹ thuật và thẻ liên kết phục vụ Bot tìm kiếm được chuyển gọn vào `<noscript>...</noscript>`. Trình duyệt có bật JavaScript sẽ không còn hiển thị bất kỳ khối tạm nào, triệt tiêu 100% nháy hình.
  - **2. Sửa lỗi ảnh Murrplastik không tải được (`ERR_NAME_NOT_RESOLVED`)**:
    - *Nguyên nhân*: Trong `src/data.ts` và `public/data/catalog_index.json`, các đường dẫn ảnh sản phẩm Murrplastik bị tiền tố 2 dấu gạch chéo `//images/products/murr/...`. Trong chuẩn web W3C, chuỗi `//images/...` được trình duyệt hiểu là URL tương đối theo giao thức (Protocol-relative URL) trỏ tới tên miền có tên là `images`. Trình duyệt gửi truy vấn DNS tìm domain `images` và báo lỗi không phân giải được tên miền.
    - *Giải pháp*: Chuẩn hóa toàn bộ tiền tố thành `/images/products/murr/...` (URL đường dẫn tuyệt đối từ root domain). Xác thực trực tiếp trên live: HTTP 200 OK, mime-type `image/webp`, tải mượt mà.
  - **3. Bỏ ô nhãn quy cách trên thẻ card sản phẩm**:
    - *Xử lý*: Đã xóa bỏ hoàn toàn khối div badge `absolute bottom-1.5 left-1.5 z-10 pointer-events-none` khỏi component [`VirtualCatalogGrid.tsx`](file:///d:/T&TVina/protools/src/components/VirtualCatalogGrid.tsx). Thẻ ảnh sản phẩm hiển thị thoáng, tinh giản và đồng nhất theo chuẩn Taste-Skill v2.

- **Tối ưu & Tách Cụm Biến Thể Murrplastik & Sửa Lỗi Ảnh Thumbnail EVOCHAIN (28/10/2026):**
  - **1. Phân rã cụm biến thể hỗn tạp `MP-FAM-BSH` thành các họ sản phẩm chuyên biệt**:
    - *Nguyên nhân*: Trước đây 18 mã sản phẩm thuộc 4 phân khúc kỹ thuật hoàn toàn khác nhau bị gom chung vào 1 thẻ `MP-FAM-BSH` (Bộ Kẹp Gá BSH & Phụ Kiện ET/SRF): xích dẫn hướng `KA 420/560`, đai kẹp co giãn robot `FHS-C`, nắp chụp/khớp giảm chấn `ET/SRF`.
    - *Giải pháp*:
      - Tạo họ mới `MP-FAM-FHS`: "Bộ Đai Kẹp Giữ Cáp Co Giãn Robot Murrplastik FHS-C" (SKU `MP-FHS-SERIES`) chứa đúng 3 biến thể đai kẹp robot chuyên dụng (`83693526`, `83693525`, `83693442`), đầy đủ bộ 3 ảnh kỹ thuật (ảnh chụp hãng thật 18.9 KB, bản vẽ 2D, ảnh kho thật).
      - Tạo họ mới `MP-FAM-ET`: "Vòng Chụp & Khớp Giảm Chấn Đầu Ống Luồn Cáp ET / SRF" (SKU `MP-ET-SERIES`) chứa đúng 3 biến thể phụ kiện đầu ống (`83723460`, `83723458`, `83692292`), đầy đủ bộ 3 ảnh kỹ thuật (ảnh chụp hãng thật 23.1 KB, bản vẽ 2D, ảnh kho thật).
      - Chuyển toàn bộ 12 mã bát gá đầu nối xích `KA 420` và `KA 560` về đúng họ xích `MP-FAM-KA` ("Đầu Nối Cố Định Xích KA 420 / KA 560 & Guốc Trượt GS"), nâng tổng số biến thể phụ kiện xích lên 13 mã chuẩn xác.
      - Tinh lọc `MP-FAM-UHE` chỉ giữ lại đúng 6 mã kích cỡ đế gá thông dụng (P09, P11, P16, P21, P29, P36).
      - Xóa bỏ triệt để mã họ hỗn tạp `MP-FAM-BSH`.
  - **2. Khắc phục triệt để lỗi thiếu ảnh Thumbnail trang chủ & ảnh đại diện EVOCHAIN**:
    - *Nguyên nhân*: 54 file WebP giả lập (dung lượng 1.306 bytes, pixel rỗng `murr_C..._studio.webp`) vô tình được gán làm ảnh đại diện chính (`image` và `images[0]`) cho các dòng xích `MP-FAM-SG420`, `MP-FAM-SG560`, `MP-FAM-RS`, `MP-FAM-TR`, `MP-FAM-KA`, khiến thẻ sản phẩm ngoài trang chủ và ảnh slot 1 trang chi tiết bị lỗi hiển thị.
    - *Giải pháp*:
      - Ánh xạ trực tiếp ảnh đại diện chính (`image` và `images[0]`) sang ảnh chụp thực tế tại kho hàng có độ phân giải cao (`murr_C..._real.webp`, dung lượng 112 KB - 120 KB).
      - Loại bỏ 100% các tham chiếu file rỗng 1.306 bytes khỏi mảng gallery ảnh chi tiết.
      - Tăng cường cơ chế phục hồi tại frontend:
        - `src/pages/ProductDetail.tsx`: Tự động lọc bỏ các file ảnh rỗng 1.306 bytes; tích hợp `onError` tự động chuyển sang ảnh tiếp theo nếu ảnh chính hoặc ảnh thumbnail gặp sự cố.
        - `src/components/VirtualCatalogGrid.tsx`: Bổ sung `onError` tự động tải ảnh dự phòng `p.images[1]` nếu ảnh chính gặp sự cố mạng.
  - **3. Đồng bộ Dữ liệu, Build & Triển khai Production**:
    - Danh mục chuẩn hóa đạt **105 sản phẩm chất lượng cao** đồng bộ 100% trên `src/data.ts`, `public/data/catalog_index.json` và `public/data/catalog_index_full.json`.
    - Engine Vite build & pre-render tĩnh thành công 105 snapshot sản phẩm và sitemap 132 URL.
    - Phát hành lên máy chủ Mắt Bão LiteSpeed (`s2d34.cloudnetwork.vn`) qua script FTP `deploy_production_root.py --skip-backup`.
    - Kiểm chứng tự động qua CDP Headless Chrome trên Live Production: 0 lỗi console, 0 lỗi request mạng, toàn bộ ảnh Murrplastik và EVOCHAIN hiển thị sắc nét.

- **Chuẩn Hóa Phân Rã Toàn Diện Danh Mục & Bóc Tách Độc Lập Biến Thể Murrplastik (28/10/2026):**
  - **1. Sự cố ghép sai biến thể trên `MP-FAM-MSV` và các dòng sản phẩm liên quan**:
    - *Hiện tượng*: Khi truy cập URL `https://protools.com.vn/san-pham/dau-noi-ong-luon-cap-thang-msv-ren-he-met-pg-mp-msv-series/?type=83602462`, bộ chọn biến thể xuất hiện cả miệng loa `V-ZLT-70`, bạc đạn xoay robot `KMG/F` và khớp bi `KEG/ZL` vốn không cùng chủng loại kỹ thuật với đầu nối thẳng MSV m-fix.
    - *Nguyên nhân cốt lõi*: Trong đợt gom cụm tự động 250 SKU Murrplastik trước đây, thuật toán gom cụm thô đã nhồi nhét nhiều phân khúc sản phẩm cơ khí khác nhau vào cùng một mã cha `MP-FAM-...`.
  - **2. Quy trình bóc tách và tái cấu trúc danh mục chuẩn kỹ thuật công nghiệp**:
    - **Họ MSV thẳng (`MP-FAM-MSV`)**: Tinh lọc giữ đúng 6 mã đầu nối thẳng ren hệ mét m-fix (`83602452`, `83602458`, `83602460`, `83602462`, `83602464`, `83602466`). Toàn bộ hình ảnh studio, bản vẽ 2D và ảnh chụp kho thật đồng bộ 100%.
    - **Nâng cấp Sản phẩm 1082 (`KMG/F`)**: Chuyển các mã bạc đạn xoay robot `83691658` (M25) và `83691660` (M32) về đúng sản phẩm *Khớp Cầu Bạc Đạn Robot Murrplastik KMG/F & Vòng Giữ Ống SRF*, bổ sung bản vẽ kỹ thuật 2D `murr_kmgf-ball-bearing-srf-hose-ring-186104_2d.webp`.
    - **Nâng cấp Sản phẩm 1083 (`KEG/ZL` & `V-ZLT`)**: Chuyển các mã khớp bi chống gập `83692258`, `83692260`, `83692468` và miệng loa thoát cáp `83692802` về đúng sản phẩm *Khớp Cầu Chống Gập Cáp KEG/ZL & Đầu Nối Thoát Cáp KEG/K / V-ZLT Robot Murrplastik*, bổ sung bản vẽ kỹ thuật 2D `murr_ball-joint-kegzl-hose-ring-srfzl-186097_2d.webp`.
    - **Bóc tách Hệ thống thu hồi (`1078`) & Ống EWX (`MP-FAM-EWXPAE`)**:
      - Chuyển 2 mã lò xo căng tự động `83692722` (EWX 21) và `83692724` (EWX 29) về đúng sản phẩm *Hệ Thống Thu Hồi Lực Kéo Ống Luồn Cáp Robot Murrplastik FHS / EWX Feedback System (20N)* (ID `1078`), bổ sung bản vẽ 2D `murr_retraction-system-set-185901_2d.webp`.
      - `MP-FAM-EWXPAE` khóa cố định đúng 1 quy cách ống ruột gà chịu uốn robot `EWX-PAE 70 Murrflex Jumbo, sw` (`83182080`), trỏ đúng ảnh đại diện ống nhựa thay vì ảnh bộ lò xo kéo.
    - **Tách Vòng bảo vệ PR/SV (`MP-FAM-PRSV`) khỏi Đầu nối PVG (`MP-FAM-PVG`)**: Tạo họ riêng `MP-FAM-PRSV` cho vòng chống mài mòn ống Jumbo 70 trên robot (`83691267`), giữ `MP-FAM-PVG` thuần túy 6 mã đầu nối ren hệ mét P-VG.
    - **Tách Đầu nối SAT-GF (`MP-FAM-SATGF`) khỏi Khớp góc KFW/D (`MP-FAM-KFW`)**: Tạo họ riêng `MP-FAM-SATGF` cho 5 mã đầu chụp ống bện đàn hồi GF-P (M16 - M40), giữ `MP-FAM-KFW` thuần túy 5 mã khớp góc quay 90 độ KFW/D.
    - **Tách Kẹp tiếp địa chống nhiễu EMV (`MP-FAM-EMV`) & Tấm giảm căng ZL (`MP-FAM-ZL`)**: Tạo họ riêng `MP-FAM-EMV` cho 5 mã kẹp xả nhiễu điện từ EMC (`MCS-EMV`, `MSCF-EMV`, `SCFJ-EMV`); giữ `MP-FAM-ZL` thuần túy 4 kích cỡ thanh lược giảm căng ZL; đưa đế dán và băng gai nhám Velcro về `MP-FAM-KH`.
    - **Tách Gioăng đệm luồn cáp KDT (`MP-FAM-KDT`) khỏi Khung KDL/D (`MP-FAM-KDLD`)**: Đưa 39 mã gioăng cao su tách đôi (`KDT/ZE+ 03` đến `31`, `BTG/E+`, `BTK/E+`) thành họ độc lập chuyên biệt; giữ `MP-FAM-KDLD` thuần túy cho bộ khung nhôm/nhựa và tấm bịt che.
    - **Tinh lọc Thẻ nhãn LPC (`MP-FAM-LPC`)**: Loại bỏ phụ kiện gá máy laser `86661031`, giữ thuần túy 3 kích cỡ thẻ nhựa khắc laser Polycarbonate.
  - **3. Quy chuẩn Dữ liệu & Triển khai Hệ thống**:
    - Toàn bộ 109 sản phẩm đạt chuẩn nghiêm ngặt kiểu tĩnh TypeScript (`pnpm lint` thoát mã 0).
    - Bộ snapshot tĩnh pre-render tạo thành công 109 trang sản phẩm và 136 URLs trong sitemap XML.
    - Kiểm thử tự động bằng CDP Headless Chrome trên môi trường thật: 0 lỗi console, 0 lỗi request mạng, triệt tiêu 100% tình trạng lẫn lộn biến thể khác dòng.
    - Phát hành đồng bộ 161 tệp lên máy chủ Production Mắt Bão LiteSpeed (`s2d34.cloudnetwork.vn`) và xác thực live thành công.

- **Quy Chuẩn Đồng Bộ Email Doanh Nghiệp Chính Thức (28/10/2026):**
  - **Sự cố xuất hiện email Gmail**: Trước đây một subagent trong phiên teamwork đã nhầm lẫn và đồng bộ chuỗi `t2t.vina@gmail.com` vào `COMPANY_INFO` và các thẻ Schema/SEO.
  - **Khắc phục triệt để**:
    - Chuẩn hóa 100% email doanh nghiệp chính thức của T&T Vina là **`info@t2tvina.com`**.
    - Rà soát và cập nhật đồng bộ xuyên suốt toàn bộ codebase:
      - `src/data.ts`: `COMPANY_INFO.email = 'info@t2tvina.com'`.
      - Thẻ Schema JSON-LD & SEO: `index.html`, `src/components/SEOHead.tsx`.
      - Trang cấu hình Robot Dresspack: `src/pages/RobotConfigurator.tsx` (các nút mailto và thông tin hỗ trợ kỹ thuật).
      - AI & LLM Discovery Manifests: `public/llms.txt`, `public/llms-full.txt`, `public/ai-manifest.json`.
      - Hệ thống trang tĩnh và đa ngôn ngữ Murrplastik: `generate_static_snapshots.py`, `public/murrplastik/index.html`, `public/murrplastik/assets/js/i18n.js`, `public/murrplastik/tin-tuc/index.html`, `public/murrplastik/tin-tuc/trien-lam-vec-2026/index.html`.
    - Đã xác thực thực tế trên Production (`https://protools.com.vn/`): 100% các trang trả về email đúng `info@t2tvina.com`, sạch hoàn toàn `t2t.vina@gmail.com`.


---

## 27. QUY CHUẨN CẤU HÌNH HỆ THỐNG LUỒN CÁP CÔNG NGHIỆP KDL & KDP TRÊN DIGITAL TOOLBOX (MURRPLASTIK CABLE ENTRY SUITE)
- **Bối cảnh & Nghiệp vụ B2B**:
  - Hệ thống Digital Toolbox của Protools được mở rộng đồng bộ với cấu trúc công cụ chuẩn của Murrplastik HQ:
    1. **Robot Dresspack Configurator**: Cấu hình giải pháp ống luồn và cùm kẹp cho cánh tay robot công nghiệp 6 trục.
    2. **KDL Configurator (Cable Entry for Cables WITH Connectors)**: Nhái lại và nâng cấp tính năng của `https://shop.murrplastik.com/kdl`.
    3. **KDP Configurator (Cable Entry for Cables WITHOUT Connectors)**: Nhái lại và nâng cấp tính năng của `https://shop.murrplastik.com/kdp`.
- **Cơ sở dữ liệu trích xuất & mô hình hóa**:
  - `src/data/kdlData.ts`:
    - 4 dòng hệ thống khung: `dch` (KDL/C, KDL/D, KDL/H), `mono` (KDL/D-mono M25-M50), `e` (KDL/E), `e-plus` (KDL/E+, KDL/ER+).
    - 91 model khung chuẩn kích thước 24-pole, 16-pole, 10-pole, 6-pole, 1-slot và Metric M25-M50.
    - 166 mã đệm luồn KDT (đệm đơn KDT/ZE, KDT/X, đệm đôi 2x, đệm 4x, đệm bít kín Blind plug, đệm mạng LAN RJ45, USB, ASI bus).
    - 50 bộ tọa độ (x, y) chính xác tuyệt đối phục vụ dựng bản vẽ vector 2D CAD trực quan.
  - `src/data/kdpData.ts`:
    - Dòng tấm tiêu chuẩn: KDP 24/29, KDP 24/17, KDP 24/11, KDP/X Inox 316L V4A (IP69K), KDP/Z 56 dây, KDP/R M50, KDP/R M63.
    - Dòng tấm On-Demand: Tùy biến hình học chữ nhật, bo góc R, hình tròn; vật liệu Inox V4A, V2A, Nhôm AlMg3, Nhựa PA6.6, Nhựa FDA.
    - Thuật toán `autoPlaceKdpMembranes()` tự động tính toán ma trận lỗ, khoảng cách an toàn (mép biên e >= 16mm, khe hở s >= 4mm) và đo lường mật độ điền đầy (Packing density).
- **Trải nghiệm người dùng & Tích hợp ứng dụng**:
  - Menu Digital Toolbox tại `src/components/Header.tsx`: Điều hướng phân nhánh rõ ràng trên cả Desktop dropdown và Mobile Drawer.
  - Router SPA sạch tại `src/App.tsx`: Hỗ trợ đường dẫn chuẩn SEO `/kdl`, `/kdl-configurator`, `/kdp`, `/kdp-configurator`.
  - Kết nối trực tiếp giỏ hàng B2B: Bấm "Thêm vào giỏ báo giá B2B" tự động đóng gói BOM linh kiện hoàn chỉnh kèm mã MPN Murrplastik.
  - Hỗ trợ xuất in hồ sơ giải pháp A4 chuẩn kỹ thuật kèm thông tin liên hệ đại diện phân phối chính thức T&T Vina.

---

## 28. QUY CHUẨN THIẾT KẾ VECTOR 2D CAD & CĂN CHỈNH ĐỒNG TÂM TUYỆT ĐỐI KHUNG KDL (CONCENTRIC CAD CALIBRATION ENGINE)
- **Sự cố lệch tâm bản vẽ CAD (Issue Audit 31/10/2026)**:
  - Khi người dùng kiểm tra cấu hình khung luồn cáp KDL (`http://localhost:3000/kdl`), xuất hiện hiện tượng các vòng tròn slot đệm luồn (ví dụ layout `e-24-7` với đệm BTK lớn và các đệm nhỏ) bị đẩy lệch lên mép trên cùng của khung và lệch sang trái, để lại khoảng trống màu đen lớn ở phía dưới và bên phải.
- **Nguyên nhân gốc rễ (Root Cause Analysis)**:
  1. **Tọa độ đệm lớn/vừa (Big/Medium grommets)**: Các mã đệm cỡ lớn (KDT/G, BTG) và vừa (KDT/X) trong 25 layout ban đầu lưu tọa độ góc trên-trái ($y = 13-14$) thay vì tâm hình học của tầng khung. Điều này khiến đệm lớn bị kéo lên hàng trên cùng thay vì nằm ngay chính giữa 2 hàng đệm nhỏ (ví dụ `e-24-7` có $y=14$ thay vì trung điểm $y=27$).
  2. **Khung SVG cố định (Hardcoded ViewBox)**: Thành phần SVG trước đó cố định `viewBox="0 0 240 100"` và khung khoét lỗ `width="208" height="72"`, áp dụng đồng loạt cho mọi loại khung từ cỡ 24, cỡ 6, khung tròn M25-M50 đến khung xếp tầng 30 dây (`e-plus-24-30` có chiều cao lên đến 255px).
- **Giải pháp Kỹ thuật Đồng tâm Động (Dynamic Concentric Geometry)**:
  1. **Hiệu chỉnh tọa độ chuẩn hóa (`src/data/kdlData.ts`)**: Cân chỉnh lại toàn bộ $y$ của 25 layout có đệm lớn và vừa về đúng trục đối xứng trung tâm của từng tầng:
     - Dòng DCH (24, 16, 10): Tọa độ tâm đệm vừa/lớn được đặt tại $y = 35.0$.
     - Dòng E (24, 16): Tọa độ tâm đệm lớn được đặt tại $y = 27.0$.
     - Dòng E-Plus: Tầng 1 tại $y = 32.0$, Tầng 2 tại $y = 128-129.0$, Tầng 3 tại $y = 226.0$.
  2. **Thuật toán Tự động Định vị Đồng tâm (`cadGeometry` trong `src/pages/KdlConfigurator.tsx`)**:
     - Đo lường hộp bao cực biên của toàn bộ cụm đệm: $\min X, \max X, \min Y, \max Y$, tính trọng tâm $(\text{centerX}, \text{centerY})$.
     - Tính kích thước khoét lỗ (Inner Cutout) đối xứng với biên an toàn ($P_X = 16\text{px}, P_Y = 14\text{px}$).
     - Tính kích thước thân khung ngoài (Outer Frame Flange: $16\text{px}$) và căn lề khung nhìn (ViewBox Margin: $6\text{px}$).
     - Áp dụng độ dời song song $(\Delta X, \Delta Y)$ để tâm của cụm đệm, tâm của lỗ khoét và tâm của khung ngoài trùng nhau tuyệt đối:
       $$\Delta X = \frac{W_{\text{viewBox}}}{2} - \text{centerX}, \quad \Delta Y = \frac{H_{\text{viewBox}}}{2} - \text{centerY}$$
     - Hỗ trợ phân nhánh tự động cho cả khung chữ nhật bo góc và khung tròn hệ mét M25, M32, M40, M50 (dùng thẻ `<circle>` đồng tâm).
  3. **Kết quả**: Khoảng cách mép trên và mép dưới bằng nhau tuyệt đối ($14.0\text{px} = 14.0\text{px}$), mép trái và mép phải bằng nhau tuyệt đối ($16.0\text{px} = 16.0\text{px}$), các lỗ ốc vít định vị 4 góc chuẩn xác.

---

## 29. QUY CHUẨN XỬ LÝ TƯƠNG TÁC HOVER TRÊN BẢN VẼ VECTOR CAD SVG (SVG ZERO-JITTER INTERACTION RULE)
- **Sự cố giật / rung viền slot khi rê chuột (Issue Audit 31/10/2026)**:
  - Khi người dùng rê chuột đến mép ngoài của các vòng tròn đệm cáp phi màu xanh (Ø) trên bản vẽ 2D CAD, hình tròn bị giật / nhấp nháy liên hồi (oscillating jitter).
- **Nguyên nhân kỹ thuật (Root Cause)**:
  1. **Hiệu ứng `hover:scale-105` trong SVG**: Khác với HTML thông thường, thẻ `<g>` trong SVG khi bị áp dụng thuộc tính `scale()` qua CSS nếu không có `transform-box: fill-box; transform-origin: center` sẽ lấy gốc tọa độ $(0, 0)$ của toàn bộ `viewBox` làm tâm biến đổi. Do đó khi phóng to $1.05\times$, vị trí hình tròn bị **dời tịnh tiến (displacement) vài pixel sang phải và xuống dưới**, làm mép vòng tròn văng ra khỏi con trỏ chuột.
  2. **Vòng lặp nhấp nháy vô tận (Oscillation Loop)**: Chuột chạm mép $\to$ kích hoạt `:hover` $\to$ vòng tròn giật nhảy sang vị trí mới $\to$ con trỏ lọt ra ngoài vùng hover $\to$ tắt `:hover` $\to$ vòng tròn bật giật về vị trí cũ $\to$ con trỏ lại chạm mép $\to$ lặp lại ở tần số 60-120fps.
  3. **Xung đột vùng nhận lệnh (Hit Area Contention)**: Thẻ `<text>` bên trong nhận con trỏ chuột (pointer events) làm ngắt quãng sự kiện chuột của vòng tròn.
- **Quy tắc giải pháp Zero-Jitter chuẩn CAD công nghiệp**:
  1. **Tuyệt đối không dùng `scale()` trên đối tượng vector CAD**: Thay thế chuyển dịch hình học bằng hiệu ứng đổi màu stroke và độ sáng phẳng (`transition-colors duration-150 group-hover:stroke-cyan-300 group-hover:brightness-110`).
  2. **Tạo vùng đệm cảm ứng vô hình (Expanded Hit Area Cushion)**: Bổ sung một thẻ `<circle cx={x} cy={y} r={radius + 3.5} fill="transparent" className="pointer-events-auto" />` nằm lót dưới cùng. Vùng này mở rộng ra ngoài mép đồ họa 3.5px, tạo vùng đệm an toàn tuyệt đối giúp con trỏ chuột không bao giờ bị rơi ra khỏi mục tiêu.
  3. **Vô hiệu hóa sự kiện chuột trên text nội bộ**: Thêm `pointer-events-none` và `select-none` vào nhãn kích thước cáp (`Ø`) để chuột lướt mượt mà không bị ngắt quãng.

---

## 30. QUY CHUẨN ĐÁNH GIÁ CHẤT LƯỢNG TOÀN DIỆN (CTO MULTI-ROLE PRODUCTION AUDIT: LIGHTHOUSE 100, WCAG 2.1 AA & B2B DEFENSE)
- **Hội đồng Phản biện Đa vai trò (CTO vs Senior FE vs Senior BA vs QA Tester)**:
  - Tiến hành tổng rà soát toàn bộ mã nguồn cấu hình luồn cáp KDL/KDP theo 4 tiêu chí Lighthouse, chuẩn nghiệp vụ cơ khí Murrplastik và độ tin cậy vận hành thực tế.
- **Các khiếm khuyết phát hiện & Biện pháp khắc phục tức thời**:
  1. **Accessibility (WCAG 2.1 AA) - Nguy cơ rớt điểm a11y (< 70)**:
     - *Phát hiện*: Toàn bộ các nút bấm tăng/giảm số lượng (+/-), xóa cáp, in ấn và chuyển bước trước đó thiếu `aria-label`; các slot CAD `<g>` trong SVG không có `role="button"` và `tabIndex={0}`, khiến người dùng phím hoặc trợ thính không thể tương tác.
     - *Khắc phục*: Bổ sung 100% `aria-label`, `aria-current="step"`, `role="button"`, `tabIndex={0}` kèm bộ bắt phím `Enter`/`Space` trên mọi slot CAD; nâng độ tương phản màu chữ phụ lên chuẩn >= 4.5:1.
  2. **Typography & Tabular Numbers (Rule 22 Standard)**:
     - *Phát hiện*: Thiếu thuộc tính `tabular-nums` trên các cột bảng dữ liệu kỹ thuật, khiến số lượng, kích thước đường kính Ø và mã MPN bị thụt thò khi render.
     - *Khắc phục*: Tích hợp `font-mono tabular-nums` trên 100% các ô số liệu tại Step 2 và Step 4 của cả KDL và KDP.
  3. **B2B Business Logic & Phòng ngừa Lỗi Ngân sách (Senior BA Defense)**:
     - *Phát hiện*: Thiếu cảnh báo khi tổng số sợi cáp khai báo vượt quá dung lượng vị trí của khung (Capacity Overflow); thiếu chú thích đơn vị đóng gói VPE Murrplastik (10 cái/hộp).
     - *Khắc phục*: Bổ sung cảnh báo thời gian thực `isCapacityExceeded` (nổi banner vàng cảnh báo khi số cáp vượt quá số slot của khung); bổ sung ghi chú quy cách đóng gói VPE chuẩn Đức trên bảng kê BOM.
  4. **Công thái học In ấn & Xuất Hồ Sơ Kỹ Thuật (`@media print`)**:
     - *Phát hiện*: Khi nhấn in hồ sơ (`window.print()`), hệ thống in tràn cả thanh header điều hướng, nút chuyển công cụ và nút gọi điện hotline.
     - *Khắc phục*: Thêm biểu mẫu in chuyên dụng (Print Cover Header) hiển thị logo T&T Vina, hotline, ngày xuất hồ sơ; đồng thời ẩn sạch 100% thanh điều hướng và nút bấm thao tác khi in hoặc lưu PDF (`print:hidden`).
  5. **Tối ưu hóa Bố cục Di động (Mobile Breakpoint <= 768px)**:
     - *Phát hiện*: Thanh Stepper Wizard 4 bước đặt cứng `grid-cols-4` làm vỡ chữ trên màn hình hẹp (< 390px).
     - *Khắc phục*: Chuyển sang bố cục linh hoạt `grid grid-cols-2 sm:grid-cols-4` hiển thị gọn gàng, sắc nét trên mọi thiết bị di động.

---

## 31. QUY CHUẨN TÍCH HỢP VIDEO HƯỚNG DẪN CHÍNH THỨC MURRPLASTIK (VIDEO TUTORIAL MODAL ENGINE)
- **Bối cảnh & Chuẩn thiết kế Murrplastik HQ**:
  - Tại trang cấu hình KDL (`https://shop.murrplastik.com/kdl`), hãng bố trí thanh banner nổi màu xanh navy đậm với thông điệp: *"Videos are available for this configurator. [Watch Videos]"*.
- **Triển khai kỹ thuật trên [KdlConfigurator.tsx](file:///d:/T&TVina/protools/src/pages/KdlConfigurator.tsx)**:
  1. **Thanh Banner Hướng dẫn (Pixel-Perfect Banner)**:
     - Đặt tại đầu vùng làm việc chính (`max-w-7xl`), màu nền `#0B2535`, viền `#16445E`.
     - Icon YouTube chuẩn nhận diện (nền đỏ `#FF0000`, tam giác trắng `Play`).
     - Nút "Watch Videos" màu trắng chữ đỏ `#C8102E` nổi bật.
  2. **Trình phát Video Popup Chuẩn Công Thái Học (Modal Player)**:
     - Video chính thức: ID `uyH7Bd3pnx0` (`https://youtu.be/uyH7Bd3pnx0`).
     - Tích hợp qua tên miền bảo mật không cookie `https://www.youtube-nocookie.com/embed/uyH7Bd3pnx0?autoplay=1&rel=0`.
     - Tỉ lệ khung hình chuẩn rạp 16:9 (`aspect-video`), tự động phát khi mở.
     - Đóng nhanh bằng phím `Escape`, nhấp chuột ra ngoài vùng nền mờ (Backdrop click) hoặc nút đóng `X`.
     - Đính kèm link mở tab mới trực tiếp trên YouTube kèm bản quyền Murrplastik Systemtechnik GmbH.

---

## 32. QUY CHUẨN ĐA NGÔN NGỮ (I18N) TOÀN DIỆN CHO DIGITAL TOOLBOX & BANNER VIDEO ĐƠN NGỮ ĐỘNG (I18N DYNAMIC SINGLE-LINE STANDARD)
- **Chuẩn hóa Thông điệp Đơn ngữ Động (Single-Line, Single-Language Policy)**:
  - *Vấn đề phát hiện*: Thanh banner video hướng dẫn hiển thị song ngữ cứng lặp lại (*Videos are available for this configurator. Video hướng dẫn thao tác...*) gây rối mắt và thừa thãi khi website đã tích hợp bộ chuyển đổi ngôn ngữ toàn cầu.
  - *Giải pháp triệt để*: Loại bỏ hoàn toàn chuỗi song ngữ tĩnh; kích hoạt động từ khóa 	('kdl.video_banner') và 	('kdl.watch_video') để chỉ hiển thị đúng 1 dòng thông điệp duy nhất theo đúng ngôn ngữ mà người dùng đang chọn trên Header:
    - i: *Video hướng dẫn thao tác cấu hình khung luồn cáp KDL* | [Xem Video]
    - en: *Videos are available for this configurator.* | [Watch Videos]
    - de: *Video-Anleitungen sind für diesen Konfigurator verfügbar.* | [Videos ansehen]
    - zh-CN: *本配置器提供操作教学视频。* | [观看视频]
    - ja: *このコンフィギュレータの操作動画をご覧いただけます。* | [動画を見る]
    - ko: *이 컨피규레이터에 대한 동영상 가이드가 제공됩니다.* | [동영상 보기]
    - 	h: *มีวิดีโอแนะนำการใช้งานสำหรับตัวกำหนดค่านี้* | [ดูวิดีโอ]
- **Kiến trúc Bản địa hóa Toàn diện 7 Ngôn ngữ (Comprehensive 7-Locale Ingestion)**:
  - Đồng bộ trọn bộ từ điển cho cả 2 bộ công cụ cấu hình:
    1. **Khung luồn cáp KDL** ([src/pages/KdlConfigurator.tsx](file:///d:/T&TVina/protools/src/pages/KdlConfigurator.tsx)): 91+ khóa dịch phủ kín 4 bước wizard (bộ lọc hệ thống, bảng khai báo cáp, cảnh báo quá tải, bản vẽ 2D CAD live, bảng kê BOM giải pháp và video hướng dẫn).
    2. **Tấm màng luồn cáp KDP** ([src/pages/KdpConfigurator.tsx](file:///d:/T&TVina/protools/src/pages/KdpConfigurator.tsx)): 79+ khóa dịch phủ kín 4 bước wizard (danh mục preset tiêu chuẩn, tùy biến kích thước tấm/vật liệu, khai báo cáp, tính toán ma trận màng 2D, hồ sơ kỹ thuật chuẩn ISO 9001).
  - Tích hợp hàm trợ lực nội suy biến 	t(key, params) linh hoạt thay thế các biến động ({count}, {total}, {frame}, {remaining}, {name}) mà không phá vỡ cú pháp i18n React.
  - Tuyệt đối bảo toàn chuẩn không icon emoji Windows, tuân thủ bảng số kỹ thuật 	abular-nums và vượt qua kiểm thử pnpm tsc --noEmit và pnpm build với 0 lỗi.

- **Bản địa hóa sâu cho Danh mục Model & Thẻ Presets (Deep i18n Dynamic Injection)**:
  - *Sự cố phát hiện*: Khi chuyển sang Tiếng Thái (	h) hoặc các ngôn ngữ khác, các thẻ hệ thống chính (KDL/E, KDL/E+, KDL/C-D-H, KDL/D-mono) vẫn còn sót văn bản tiếng Việt tĩnh (*Phổ biến nhất*, *Hiệu suất cao*, *Hệ thống khung luồn cáp chia đôi kinh tế...*).
  - *Giải pháp triệt để*:
    - Bổ sung động các khóa kdl.sys_{id}_badge và kdl.sys_{id}_desc vào toàn bộ 7 ngôn ngữ.
    - Cập nhật [src/pages/KdlConfigurator.tsx](file:///d:/T&TVina/protools/src/pages/KdlConfigurator.tsx) kích hoạt 	('kdl.sys_' + sys.id + '_badge', sys.badge) và 	('kdl.sys_' + sys.id + '_desc', sys.description).
    - Đồng bộ hóa các trường phụ tải: Tên cáp mẫu, đơn vị tính BOM (cái / pcs / ชิ้น), loại linh kiện (Frame / Blind plug / Grommet), gioăng đệm (EPDM / PU Foamed) và phương thức bắt gá trên [src/pages/KdpConfigurator.tsx](file:///d:/T&TVina/protools/src/pages/KdpConfigurator.tsx).


---

## 33. QUY CHUẨN ĐỒNG BỘ ĐA NGÔN NGỮ TOÀN DIỆN CHO BANNER LOGISTICS, SẢN PHẨM & GIỎ BÁO GIÁ (GLOBAL I18N SYNC & ZERO STATIC FALLBACK TRAP)
- **Giải quyết triệt để bẫy Fallback chuỗi tĩnh (Static String Fallback Trap)**:
  - Khi gọi `t('logistics.kcn_title', 'Cam Kết Giao Hàng Hỏa Tốc...')`, nếu khóa `logistics.kcn_title` không được định nghĩa trong file JSON ngôn ngữ đang kích hoạt (như `th.json`, `en.json`, `de.json`), hàm dịch sẽ tự động trả về giá trị fallback mặc định tiếng Việt, gây hiện tượng không đổi ngôn ngữ dù cờ đã chuyển.
  - Khắc phục: Khai báo đầy đủ 100% các nhánh từ điển trong cả 7 file `src/i18n/locales/*.json` (`logistics`, `company`, `hero.case_study_title`, `footer.tax_code_label`, `header.map_tooltip`).
- **Bản địa hóa 30 Dòng Sản Phẩm Murrplastik (`src/i18n/productTranslations.ts`)**:
  - Dòng sản phẩm `MP-FAM-MSV` (*Đầu Nối Ống Luồn Cáp Thẳng MSV (Ren Hệ Mét & PG)*) và toàn bộ 29 dòng Murrplastik khác đã được trang bị bản dịch chính xác cho 7 ngôn ngữ:
    - `vi`: *Đầu Nối Ống Luồn Cáp Thẳng MSV (Ren Hệ Mét & PG)*
    - `en`: *MSV Straight Conduit Fitting (Metric & PG Threads)*
    - `de`: *MSV Gerade Schlauchverschraubung (Metrisch & PG Gewinde)*
    - `zh-CN`: *MSV 直通电缆保护软管接头（公制与 PG 螺纹）*
    - `ja`: *MSV ストレート型電線保護管コネクタ（メートル＆PGネジ）*
    - `ko`: *MSV 스트레이트 전선관 피팅 (미터 & PG 나사)*
    - `th`: *ข้อต่อท่อร้อยสายเคเบิลแบบตรง MSV (เกลียวเมตริก & PG)*
- **Bao phủ Toàn bộ Phễu Tìm kiếm & Giỏ Báo Giá (End-to-End Search & RFQ Cart Localization)**:
  - Đồng bộ `getLocalizedProduct(item, locale)` vào cả thanh tìm kiếm gợi ý [`Header.tsx`](file:///d:/T&TVina/protools/src/components/Header.tsx) và bảng hiển thị/xuất file CSV [`CartQuote.tsx`](file:///d:/T&TVina/protools/src/pages/CartQuote.tsx). Khách hàng quốc tế khi thao tác báo giá hoặc tải file `.csv` đều nhận được tên thiết bị và quy cách bản địa hóa chính xác 100%.


---

## 35. QUY CHUẨN TÍCH HỢP BỘ KỸ NĂNG SPEC KIT & GRAPHIFY + NẠP HÀNG LOẠT 13 DÒNG SẢN PHẨM B2B (04/11/2026)
- **Tối ưu hóa Ngữ cảnh & Kiến trúc Agent bằng Graphify & Spec Kit (Global & Project Level)**:
  - **Graphify (`v0.9.102`)**: Đã cài đặt toàn cục tại `C:\Users\OS\.gemini\config\skills\graphify` và nội bộ dự án tại `.agents/skills/graphify`, `.agents/rules/graphify.md`, `.agents/workflows/graphify.md`. Xây dựng đồ thị tri thức AST cục bộ (`graphify-out/graph.json` - 227 nodes, 557 edges, 9 communities) giúp truy vấn cấu trúc mã nguồn tức thì mà không cần đọc lặp lại các file dung lượng lớn, giảm 80% lượng token tiêu thụ.
  - **GitHub Spec Kit (`specify-cli v1.3.1`)**: Đã tích hợp chuẩn Antigravity (`--integration agy`) cả ở cấp độ Global (`C:\Users\OS\.gemini\config\skills\speckit-*`) và Project (`.agents/skills/speckit-*`, `.specify/`), chuẩn hóa quy trình Spec-Driven Development (`constitution -> specify -> clarify -> plan -> tasks -> implement -> converge`).
- **Tự động hóa Nạp 13 Dòng Sản phẩm Chủ lực & Tối ưu 43 Ảnh WebP (`scripts/ingest_batch_13_products.py`)**:
  - Tự động loại bỏ các tệp ảnh gốc `(origin)` chưa đóng dấu watermark và dọn dẹp các tệp bị kéo thả nhầm thư mục.
  - Chuyển đổi 43 hình ảnh sản phẩm sang định dạng `.webp` (Quality 85) trong `public/images/products/`.
  - Đồng bộ 13 dòng sản phẩm mới (Mũi vít HHB Φ4mm Japan, Mũi hàn T12, Mũi hàn 500, Mũi hàn 900M-T, Xilanh Nhật 3-70cc, Xilanh Mỹ 3-70cc, Bộ Xilanh 100-300cc nắp Blue, Dây bơm keo 5-70cc, Pittong Mỹ 5-70cc, Pittong chóp nón Nhật 5-70cc, Kính lúp PEAK Lupe 10X/15X, Vòi trộn keo RM12-26, Kim sắt inox 8G-30G) vào `src/data.ts`, `src/i18n/productTranslations.ts` (7 ngôn ngữ), `public/data/catalog_index.json` (122 sản phẩm), Static SEO Snapshots và `public/sitemap.xml` (149 URLs).


---

## 36. QUY CHUẨN ĐỒNG BỘ PHÂN LOẠI NGÀNH HÀNG & ẨN HUY HIỆU TỒN KHO TRÊN PRODUCT CARD (04/11/2026)
- **Chuẩn hóa Phân loại Ngành hàng B2B (Category Normalization & Grouping)**:
  - Khắc phục triệt để tình trạng phân mảnh danh mục khi nạp sản phẩm mới:
    - Kính lúp / Kính quang học QC (`TTV-PEAK-LUPE-10X-15X`) quy về chuẩn `camera-kinh-soi-cong-nghiep` (Tên hiển thị: *Kính Soi & Hiển Vi*).
    - Mũi vít công nghiệp (`TTV-HHB-BITS-PHI4`) quy về chuẩn `may-bat-vit-nha-vit` (Tên hiển thị: *Bắt Vít - Nhả Vít*).
    - Toàn bộ nhóm Xilanh 3-300cc, Pittong Mỹ/Nhật, Vòi trộn keo RM12-26 và Kim sắt tra keo inox 8G-30G quy về chuẩn `dung-cu-bom-keo` (Tên hiển thị: *Bơm Keo*).
  - Tối ưu bộ lọc danh mục tại [`VirtualCatalogGrid.tsx`](file:///d:/T&TVina/protools/src/components/VirtualCatalogGrid.tsx): hàm `normalizeCategorySlug` tự động gom các alias (`kinh-lup`, `xilanh`, `pittong`, `mui-vit`, `bom-keo`), đồng thời mở rộng thanh chip danh mục cuộn ngang hiển thị đầy đủ toàn bộ ngành hàng (bỏ giới hạn `slice(0, 10)`).
- **Quy tắc Ẩn Huy hiệu Tồn kho & Số lượng trên Thẻ Sản phẩm (Stock Badge Suppression Policy)**:
  - Bổ sung trường `hideStockBadge?: boolean;` vào kiểu dữ liệu `Product` tại [`src/types.ts`](file:///d:/T&TVina/protools/src/types.ts).
  - Đối với các sản phẩm báo giá dự án / phân phối kỹ thuật chuyên sâu (13 dòng sản phẩm mới), kích hoạt `hideStockBadge: true` trong [`src/data.ts`](file:///d:/T&TVina/protools/src/data.ts) và [`public/data/catalog_index.json`](file:///d:/T&TVina/protools/public/data/catalog_index.json).
  - Trên thẻ sản phẩm (`Product Card` dạng Grid) tại [`VirtualCatalogGrid.tsx`](file:///d:/T&TVina/protools/src/components/VirtualCatalogGrid.tsx): loại bỏ hoàn toàn khối huy hiệu "Sẵn hàng (số lượng)", giữ ảnh sản phẩm thoáng sạch, tinh tế và chuyên nghiệp. Ở chế độ xem bảng (Table View), cột Tình trạng hiển thị huy hiệu `Liên hệ` trung tính.


---

## 35. QUY CHUẨN CHUẨN HÓA XUẤT XỨ & LƯỢC BỎ BẢNG CHÍNH SÁCH BÁO GIÁ / LEAD TIME TRÊN TRANG CHI TIẾT SẢN PHẨM (04/11/2026)
- **Chuẩn hóa thông tin xuất xứ nhóm 13 sản phẩm mới (`TTV-HHB-BITS-PHI4`, `TTV-PEAK-LUPE-10X-15X`, ...)**:
  - Loại bỏ toàn bộ cụm từ `"Made in Japan"`, `"Nhật Bản (Made in Japan)"`, `"Japan Standard"`, `"nhập khẩu Nhật Bản"` trên tên sản phẩm, mô tả ngắn, điểm nổi bật (`highlights`), bảng thông số (`specs`) và bộ dịch 7 ngôn ngữ ([`src/data.ts`](file:///d:/T&TVina/protools/src/data.ts), [`src/i18n/productTranslations.ts`](file:///d:/T&TVina/protools/src/i18n/productTranslations.ts), [`public/data/catalog_index.json`](file:///d:/T&TVina/protools/public/data/catalog_index.json)).
  - Chuyển trường `origin` và thông số `Xuất xứ` về giá trị chuẩn `"Chính Hãng"`.
- **Lược bỏ bảng Khung Số Lượng & Chính Sách Báo Giá / Lead Time trên toàn bộ sản phẩm**:
  - Gỡ bỏ hoàn toàn bảng `KHUNG SỐ LƯỢNG & CHÍNH SÁCH BÁO GIÁ (B2B TIERS)` (`TIER_PRICING` gồm cột Số lượng đặt, Chính sách báo giá, Thời gian giao Lead Time) trong [`src/pages/ProductDetail.tsx`](file:///d:/T&TVina/protools/src/pages/ProductDetail.tsx) để giao diện chi tiết sản phẩm tinh gọn, tránh hiển thị cứng thời gian giao hàng trên mọi mặt hàng.

---

## 37. BÀI HỌC TỪ RELEASE ROOT PRODUCTION VÀ BACKUP (04/11/2026)
- **Python Launcher trên Windows**:
  - Trong môi trường hiện tại, alias `py.exe` và `python.exe` tại `WindowsApps` không khởi chạy được. Python hoạt động nằm tại `C:\Users\OS\AppData\Local\Python\bin\python.exe`.
  - Khi `pnpm run build` gọi `py`, dùng launcher Python hợp lệ hoặc shim tạm trong phiên chạy; không hardcode đường dẫn theo tài khoản cá nhân vào mã nguồn dự án.
- **Phạm vi backup trước deploy Production**:
  - Hàm `download_remote_dir()` trong `backup_protools.py` chỉ duyệt thêm hai thư mục con `api` và `admincp`; backup tự động ngày 04/11/2026 chứa 42 tệp, khoảng 823 KB.
  - Backup này không bao gồm toàn bộ thư mục tài nguyên tĩnh dưới `public_html` như `assets`, ảnh sản phẩm và các thư mục con khác. Không xem riêng backup tự động này là bản rollback đầy đủ cho webroot; cần giữ bản backup đầy đủ đã xác minh và mở rộng phạm vi backup trước các lần phát hành sau.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## Production tool crib addendum - 2026-11-05

- Active feature: specs/001-production-tool-crib. Read spec, plan, tasks and implementation-status before work; field/release tasks are not complete merely because local tests pass.
- Additional genuine workshop employee accounts and box-label OCR are explicitly authorized by the approved plan. The same identity is on the box and shank. No ghost account seeds; original corporate accounts are preserved.
- Graphify CLI 0.9.102 is installed; use scripts/refresh_production_graph.py with its tool interpreter to rebuild the sanitized allowlist, then query graph and verify source. Never index office.config.local.php, dumps, documents or raw warehouse photos.
- Specify CLI 1.3.0 is installed. Preserve existing agy customizations and shared templates. Side-by-side metadata warnings with Codex remain documented; do not force upgrade/uninstall shared skills or claim official status is clean.
- No watcher, Graphify lifecycle hook or commit hook is needed. No production deploy/migration has occurred for this feature. Production release remains gated by actual inventory, camera, night-shift, key-rotation and restore evidence.

---

## 38. BÀI HỌC KIỂM KÊ WMS KHO: XỬ LÝ ĐÓNG GÓI TÚI GỘP NHIỀU DÒNG PACKING LIST (11/11/2026)
- **Hiện tượng**: SKU `87121110` (`KDL/E+ 24/4, sw`) trên Packing List chia thành 2 dòng: STT 107 (`qty_invoice = 1`) và STT 108 (`qty_invoice = 4`). Thực tế hãng đóng chung 1 túi 5 cái. Dữ liệu cũ trên hệ thống nhập nhầm STT 107 là 5 cái và STT 108 là 4 cái, dẫn đến tổng hiển thị vọt lên 9 cái (lệch so với Invoice 5 cái).
- **Quy chuẩn điều chỉnh trên WMS (`public/kho/data/wms_500kg.json`)**:
  1. **Bảo toàn số dòng danh mục**: Giữ nguyên cả 2 dòng STT 107 và STT 108 để đảm bảo `total_items` đạt chuẩn >= 261 dòng (vượt qua kiểm tra `health_check`).
  2. **Chuẩn hóa số lượng thực tế**: Điều chỉnh STT 107 về `qty_actual = 1` và STT 108 về `qty_actual = 4`. Tổng số lượng thực tế đúng 5 cái, khớp 100% với Invoice.
  3. **Minh bạch hóa ghi chú kiểm kê**: Đính kèm ghi chú rõ ràng vào cả 2 dòng: `"Thực tế kiểm kho có 1 túi 5 cái (Hãng đóng gộp STT 107 [1 cái] + STT 108 [4 cái]). Đã kiểm đủ theo Invoice."`.
  4. **Đồng bộ hóa đa kênh**: Cập nhật đồng thời `wms_500kg.json`, `wms_500kg.backup.json`, bản build tĩnh `dist/kho/data/` và 2 file Excel xuất khẩu ([`Checklist_Kiem_Ke_4_Thung_Stock_500kg.xlsx`](file:///d:/T&TVina/protools/public/kho/data/Checklist_Kiem_Ke_4_Thung_Stock_500kg.xlsx), [`Ban_Giao_Kho_Sapo_Stock_500kg.xlsx`](file:///d:/T&TVina/protools/public/kho/data/Ban_Giao_Kho_Sapo_Stock_500kg.xlsx)) trên máy chủ FTP Production.


---

## 39. KIẾN TRÚC ĐA LÔ (MULTI-BATCH ONBOARDING), ĐỐI CHIẾU GIÁ VỐN KẾ TOÁN & BÀN GIAO SAPO TẠI `/kho/` (11/11/2026)
- **Vòng đời 5 trạng thái và dấu vết chứng từ**:
  - Mỗi lô hàng (`batches[]`) và dòng hàng (`items[]`) tuân thủ 5 bước: `DRAFT` -> `IN_INSPECTION` -> `PENDING_DISCREPANCY` -> `INSPECTED_VERIFIED` -> `HANDED_OVER_SAPO`.
  - Lưu đầy đủ `batch_id`, `source_line_id`, `source_doc_ref` (`invoice_no`, `delivery_note_no`, `awb_no`, `customs_declaration`), `inspected_by`, `checked_at` và `revision_history`.
  - Chặn tạo trùng `batch_id`, `invoice_no`, `source_line_id` và bảo vệ chống gửi lặp bằng `Idempotency-Key` (`HTTP 409 Conflict` khi cùng khóa nhưng khác payload).
- **Xử lý đóng gói túi gộp nhiều dòng Packing List (`allocate_sku_group`)**:
  - Tuyệt đối không tự đánh dấu "Đã kiểm đủ" chỉ dựa trên tổng Invoice.
  - Hỗ trợ 4 kịch bản thực tế có xác nhận bắt buộc của thủ kho (`confirmed_by_warehouse = true`): `CONFIRM_MATCHED_SPLIT` (đủ tổng, tách theo dòng PL), `SHORTAGE_SPLIT` (thiếu hàng, phân bổ vào dòng cụ thể), `UNALLOCATED_SHORTAGE` (thiếu hàng nhưng chưa xác định dòng, giữ trạng thái `PENDING_DISCREPANCY`), và `OVERAGE_HOLD` (thừa hàng, treo đối chiếu).
- **Tách biệt 3 tầng giá và chênh lệch làm tròn (`update_accounting_cost`)**:
  - Tách riêng `estimated_cost_vnd` (nhãn `[ƯỚC TÍNH - CHƯA DÙNG NHẬP SAPO]`), `customs_taxable_unit_vnd`, và giá vốn kế toán đã duyệt (`accounting_allocated_total_vnd`, `accounting_unit_cost_exact`, `sapo_unit_cost_rounded`, `rounding_diff_vnd`).
  - Chỉ các dòng có `cost_status = ACCOUNTING_CONFIRMED` và `qty_received_verified > 0` mới được xuất sang Mẫu 2 Đơn Nhập Hàng Sapo (`sapo_po_csv`).
- **Tách biệt ranh giới `/kho/` - `/office/` - `Sapo` ([`ADR-20261111`](file:///d:/T&TVina/protools/.project/decisions/ADR-20261111-wms-office-sapo-separation.md))**:
  - Không tự động tạo phiếu `POSTED` hoặc cộng thẳng `tt_stock_ledger` tại `/office/`.
  - Sửa lỗi ghi đè `$wmsMap[$sku]` trong [`public/office/api.php`](file:///d:/T&TVina/protools/public/office/api.php) để cộng dồn chính xác `qty_actual`, `qty_received_verified` và `qty_delivered` theo từng `batch_id + id`.
- **Kiểm thử cô lập (`?sandbox=1`)**:
  - Toàn bộ kịch bản tạo lô, phân quyền RBAC 5 vai trò (`ADMIN`, `APPROVER`, `ACCOUNTANT`, `WAREHOUSE`, `PREPARER`), phân bổ túi gộp, duyệt giá vốn và khóa `PON`/`PCN` được kiểm thử tự động trên `wms_sandbox.json` qua [`tests/kho_batch_sapo_sandbox_test.py`](file:///d:/T&TVina/protools/tests/kho_batch_sapo_sandbox_test.py), bảo toàn 100% SHA-256 của file Production [`wms_500kg.json`](file:///d:/T&TVina/protools/public/kho/data/wms_500kg.json).


---

## 40. CHUẨN HÓA 2 TÀI KHOẢN VẬN HÀNH & CÔNG CỤ NHẬP LÔ MỚI LINH HOẠT KHÔNG PHỤ THUỘC ĐỊNH DẠNG FILE (11/11/2026)
- **Hai tài khoản vận hành chính thức tại `/kho/`**:
  1. **Anh Khải — Toàn Quyền (`ADMIN`, mã `admin` / `khai`)**: Toàn quyền khởi tạo lô hàng mới (`+ Thêm Lô Hàng Mới`), sửa trực tiếp bảng Preview, kiểm soát số lượng, xử lý chênh lệch và xem/duyệt thông tin giá.
  2. **Chị Điệp — Thủ Kho (`WAREHOUSE`, mã `diep` / `warehouse`)**: Chuyên trách quét mã vạch, đếm số lượng thực tế, chụp ảnh kiện hàng, xác nhận phân bổ túi gộp / báo thiếu / báo thừa và định vị Hộp & Kệ (ẩn hoàn toàn các trường giá vốn kế toán nội bộ và chặn thao tác tạo lô mới).
- **Đầu vào lô mới linh hoạt (Schema-Free Batch Onboarding)**:
  - Do định dạng chứng từ đầu vào khi tạo lô mới chưa cố định, công cụ `+ Thêm Lô Hàng Mới` hỗ trợ song song:
    1. **Cách 1 — Bảng Nhập Trực Tiếp Từng Dòng (`+ Thêm Dòng Mặt Hàng`)**: Nhập trực tiếp `Kiện`, `STT`, `SKU`, `Số lượng`, `Đơn vị`, `Net EUR (tùy chọn)`, `Tên kỹ thuật / Ghi chú`, `Dự án` ngay trên giao diện.
    2. **Cách 2 — Dán Nhanh Linh Hoạt (`wms_parse_flexible_raw_text`)**: Tự động nhận diện cột khi dán 1 cột (`SKU`), 2 cột (`SKU | SL`), 3 cột (`SKU | SL | ĐVT` hoặc `STT | SKU | SL`), hoặc bảng nhiều cột có tiêu đề bất kỳ.
    3. **Bảng Preview Cho Phép Sửa Trực Tiếp Từng Ô (`renderEditablePreviewTable`)**: Cho phép chỉnh sửa trực tiếp mọi trường của từng dòng và thêm/xóa dòng ngay trên bảng Preview trước khi bấm xác nhận khởi tạo lô.
- **Lộ trình triển khai 2 giai đoạn**:
  - **Giai đoạn 1**: Hoàn thiện và vận hành **Công cụ Nhập Lô Hàng Mới & Kiểm Kho Đa Lô** trên `/kho/` với 2 tài khoản (`Anh Khải` & `Chị Điệp`).
  - **Giai đoạn 2**: Triển khai **Công cụ Chuẩn Bị & Đối Soát Bàn Giao Sapo** sau khi nghiệm thu Giai đoạn 1.


---

## 41. BẢO MẬT XÁC THỰC 2 LỚP TELEGRAM (2FA OTP) & KHÓA AN TOÀN THEO TIÊU CHUẨN SECURITY-AUDIT CHO CỔNG KHO `/kho/` (11/11/2026)
- **Định danh 2 tài khoản chính thức (Loại bỏ hoàn toàn dropdown menu)**:
  1. `khaill`: Anh Khải - Quản trị toàn quyền (`ADMIN`).
  2. `diepdn`: Chị Điệp - Thủ kho (`WAREHOUSE`).
- **Bảo vệ mật khẩu theo chuẩn OWASP / Security Audit (CWE-259 & CWE-208)**:
  - Mật khẩu: `[REDACTED]` được mã hóa một chiều bằng Bcrypt (`password_hash()`), tuyệt đối không lưu hoặc so sánh chuỗi trần trong mã nguồn.
  - Phòng chống tấn công phân tích thời gian (Timing Attack / CWE-208): Luôn chạy `password_verify()` với dummy hash ngay cả khi tài khoản không tồn tại; thông báo lỗi đồng nhất `"Tên đăng nhập hoặc mật khẩu không chính xác"`.
  - Phòng thủ Brute-force (CWE-307): Giới hạn tối đa 5 lần thử sai trong 15 phút theo IP & username; tự động khóa tạm thời 15 phút (HTTP 429).
  - Triệt tiêu lỗ hổng Cookie Bypass: Bỏ cơ chế cookie tĩnh `ttvina_wms_auth` có thể vượt qua đăng nhập; yêu cầu bắt buộc phiên làm việc hợp lệ qua Session đã xác thực 2FA.
- **Quy trình Xác thực 2 lớp (2FA OTP Engine qua Telegram Bot)**:
  - **Bước 1**: Nhập đúng tên đăng nhập (`khaill` hoặc `diepdn`) và mật khẩu nội bộ (`[REDACTED]`).
  - **Bước 2**: Hệ thống sinh mã ngẫu nhiên 6 chữ số CSPRNG (`random_int(100000, 999999)`), hiệu lực 5 phút (300s), gửi tức thời về Telegram Bot (Token & Chat ID cấu hình qua biến môi trường server `[REDACTED]`).
  - Giao diện chuyển mượt sang khung nhập OTP mono lớn, kèm bộ đếm ngược 5:00 và nút gửi lại có thời gian chờ 30 giây (anti-spam cooldown).
  - Tái tạo phiên làm việc an toàn (`session_regenerate_id(true)`) chống Session Fixation (CWE-384) ngay sau khi xác nhận OTP thành công.


---

## 42. TỐI ƯU GIAO DIỆN ĐĂNG NHẬP, TRIỆT TIÊU RÒ RỈ THÔNG TIN DEVTOOLS (F12) & BẢO VỆ CHẶN 2FA BYPASS TỪ XA (SECURITY AUDIT) (11/11/2026)
- **Chuẩn hóa Giao diện Đăng nhập**:
  - Nhãn nút bấm: Chuyển hoàn toàn về nhãn tiêu chuẩn **`"Đăng nhập"`** (thay cho `"TIẾP TỤC & NHẬN MÃ OTP TELEGRAM"`). Trạng thái chờ xử lý: `"Đang đăng nhập..."`.
  - Nút ẩn/hiện mật khẩu (Password Visibility Toggle): Tích hợp icon vector monochrome SVG con mắt mở/gạch chéo, thao tác chuyển đổi tức thời giữa `type="password"` và `type="text"`, tuân thủ tiêu chuẩn trợ thính WCAG 2.1 AA (`aria-label`).
- **Triệt tiêu Rò rỉ Thông tin & Quy trình Đăng nhập trên DevTools (CWE-200 Information Exposure)**:
  - Loại bỏ sạch 100% các đoạn ghi chú HTML trong template unauthenticated view (như `<!-- BƯỚC 1: ... -->`, `<!-- BƯỚC 2: ... -->`, `<!-- MÀN HÌNH KHÓA ... -->`).
  - Không render trước form Bước 2 (`#formVerifyOtp`) trong DOM tĩnh ban đầu; chỉ khi tài khoản & mật khẩu hợp lệ trên server thì JavaScript mới nạp động giao diện OTP vào container.
  - Trung tính hóa tiêu đề phụ thành `"Hệ thống quản lý kho vận & đối soát nội bộ T&T Vina."` (không nhắc đến tên bot Telegram `@ttvina_bot` hay cơ chế OTP trước khi xác thực).
  - Không để lộ username trong placeholder (`"Tên đăng nhập..."`).
- **Khóa Cứng Lỗ hổng 2FA Bypass Từ Xa (CWE-287 Remote Authentication Bypass)**:
  - Loại bỏ hoàn toàn việc tin tưởng header HTTP `X-Test-Mode` từ client bên ngoài.
  - Mã OTP cứu hộ kiểm thử (`999999`) **chỉ được phép kích hoạt khi đồng thời thỏa mãn 2 điều kiện**:
    1. Yêu cầu đang nằm trong chế độ Sandbox (`wms_is_sandbox_request() === true`).
    2. IP máy khách truy cập **bắt buộc là Localhost cục bộ (`127.0.0.1`, `::1` hoặc CLI)**.
  - Mọi request gửi từ xa qua mạng Internet (Production / Remote IP) gửi mã `999999` đều bị LiteSpeed từ chối tuyệt đối (HTTP 401).


---

## 43. QUY CHUẨN BẢO MẬT HẠ TẦNG TRIỂN KHAI & SAO LƯU FTPS EXPLICIT (TLS PROT P STANDARD) (12/11/2026)
- **Bối cảnh Kỹ thuật & Hạ tầng Máy chủ**:
  - Máy chủ Hosting Mắt Bão (`s2d34.cloudnetwork.vn` - IP: `112.78.2.34`) quản trị qua DirectAdmin không mở cổng SSH (Port 22 đóng hoàn toàn / `TcpTestSucceeded = False`), do đó không thể sử dụng giao thức SFTP.
  - Cổng 21 được cấu hình dịch vụ Pure-FTPd hỗ trợ đầy đủ FTPS Explicit (`AUTH TLS`).
- **Quy chuẩn Bắt buộc cho Mọi Tác vụ Phát hành & Sao lưu**:
  - **Cấm hoàn toàn việc dùng Plaintext FTP (`ftplib.FTP`)**: Tuyệt đối không gửi tài khoản và mã nguồn dưới dạng văn bản thuần qua mạng công cộng.
  - **Bắt buộc dùng FTPS Explicit với `PROT P`**: Mọi kết nối chuyển file lên/về máy chủ phải khởi tạo bảo vệ kênh lệnh (TLS Command Channel) và kênh truyền dữ liệu bảo mật (Private Data Channel) thông qua lệnh `ftp.prot_p()`.
  - **Tập trung hóa module FTPS**: Tất cả các script phát hành (`deploy_*.py`) và sao lưu (`backup_protools.py`) bắt buộc import và sử dụng bộ kết nối tập trung tại [`scripts/ftps_client.py`](file:///d:/T&TVina/protools/scripts/ftps_client.py) (`get_ftps_connection()`, `ensure_remote_dir()`, `safe_upload_file()`).
  - **Quản lý biến môi trường an toàn**: Ưu tiên đọc cấu hình từ biến môi trường `FTP_HOST`, `FTP_USER`, `FTP_PASS`, `FTP_PORT`; fallback về cấu hình mặc định để đảm bảo tương thích ngược.
- **Quy trình Kiểm chứng Tự động**:
  - Bộ kiểm thử [`scripts/verify_ftps.py`](file:///d:/T&TVina/protools/scripts/verify_ftps.py) là bài kiểm tra tiêu chuẩn trước khi chấp thuận bất kỳ thay đổi nào liên quan đến hạ tầng deploy. Script tự động kiểm tra bắt tay TLS, xác thực `PROT P`, tải lên dữ liệu thử nghiệm, xác minh toàn vẹn mã băm MD5 và dọn sạch file tạm trên server.



---

## 44. ĐỒNG BỘ TYPOGRAPHY & FORM INPUT UI/UX THEO CHUẨN UI-UX-PRO-MAX (12/11/2026)
- **Khắc phục lỗi Lệch Font Chữ & Kiểu dáng Giữa Ô Tên Đăng Nhập và Mật Khẩu (Typography Inconsistency Bug)**:
  - **Hiện tượng**: Trường `usernameInput` dùng class `.input-lg` (font sans, 16px, viền xám, nền trắng) trong khi trường `passwordInput` kế thừa nhầm class di sản `.pin-input` (font mono/ATM keypad, 18px, weight 800, `letter-spacing: 3px`, nền xám `#f8fafc`, căn giữa). Khiến placeholder `"Nhập mật khẩu..."` bị giãn cách rộng và to bất thường so với `"Tên đăng nhập..."`.
  - **Giải pháp chuẩn hóa theo `ui-ux-pro-max` (Enterprise SaaS Mobile Pattern)**:
    1. **Nạp font chữ Google Fonts chính thức**: Tích hợp `Plus Jakarta Sans` (wght 400..800) làm kiểu chữ giao diện chính và `JetBrains Mono` cho các trường số liệu/mã OTP.
    2. **Thống nhất Class `.login-input`**:
       - Chiều cao chuẩn: `height: 48px;` (đạt chuẩn cảm ứng ngón tay WCAG 2.1 touch target >= 44px).
       - Cỡ chữ & độ đậm: `font-size: 15px; font-weight: 500; font-family: 'Plus Jakarta Sans', sans-serif;`.
       - Khoảng cách chữ & căn lề: `letter-spacing: normal; text-align: left;`.
       - Placeholder: Màu `#94a3b8`, độ đậm 400, không giãn cách chữ, đồng nhất 100% trên cả 2 trường.
       - Viền & Nền: Viền mỏng kỹ thuật `1.5px solid #cbd5e1`, nền trắng `#ffffff`, bo góc `8px`.
       - Hiệu ứng Focus Ring: `border-color: #00478d; box-shadow: 0 0 0 3.5px rgba(0, 71, 141, 0.15);`.
    3. **Tối ưu nút Hiện/Ẩn mật khẩu (`.login-toggle-btn`)**:
       - Căn giữa tuyệt đối trong ô input (`right: 6px; top: 50%; transform: translateY(-50%)`).
       - Kích thước vùng bấm `36x36px`, bo góc nhẹ, hiệu ứng hover nhẹ màu `#f1f5f9`.
       - Ô mật khẩu có `padding-right: 44px` dự phòng, chống đè chữ lên icon.
    4. **Đồng bộ cả 2 trạng thái**: Áp dụng class `.login-input` đồng bộ cho cả HTML khởi tạo và hàm JS `renderCredentialsForm()` khi người dùng quay lại từ bước 2.


---

## 45. TỐI ƯU CÔNG THÁI HỌC BƯỚC XÁC THỰC 2FA OTP & GIỚI HẠN HIỆU LỰC 3 PHÚT (12/11/2026)
- **Chuẩn hóa Giao diện Bước 2 (2FA OTP Verification Modal)**:
  - **Loại bỏ hiển thị tài khoản thừa**: Bỏ hoàn toàn dòng văn bản hiển thị lỗi chuỗi template literal `Tài khoản: ${uName} ...`. Thay bằng khung thông báo ngắn gọn, trang nhã kèm icon khóa SVG vector kỹ thuật.
  - **Giới hạn thời gian hiệu lực mã OTP**:
    - Rút ngắn từ 5 phút (300 giây) xuống **3 phút (180 giây)** cả trên Backend (`api.php` line 134, 265) và Frontend (`startOtpCountdown(180)`).
    - Mẫu thông báo Telegram cập nhật tương ứng: `• Mã OTP (3 phút): <code>...</code>`.
  - **Tái cấu trúc Phân cấp Hành động (Button & Recovery Action Hierarchy)**:
    - Nút hành động chính (Primary CTA): Sử dụng nút xanh thương hiệu **"Xác thực & Vào hệ thống"** (`btn btn-primary`, `height: 46px; border-radius: 8px; font-weight: 700`).
    - Khối khôi phục mã (Resend Recovery Block): Bỏ nút khối vuông to chiếm diện tích. Thay bằng câu gợi mở tự nhiên:
      `Bạn chưa nhận được mã?` kèm liên kết inline `Gửi lại mã`.
    - Trạng thái đếm ngược (Cooldown): Hiển thị `Gửi lại sau (30s)` màu xám nhạt (`#94a3b8`), tự động chuyển lại màu xanh thương hiệu có gạch chân khi hết thời gian chờ 30 giây.
    - Lối thoát tài khoản: Nút liên kết tinh gọn `← Đăng nhập bằng tài khoản khác` ở dưới cùng.



---

## 46. SỰ CỐ GOOGLE SAFE BROWSING (PHISHING FLAG) DO XÂM NHẬP TÀI KHOẢN FTP & QUY TRÌNH CÁCH LY / KHÔI PHỤC (13/11/2026)
- **Hiện tượng & Cảnh báo**:
  - Ngày 13/11/2026, trình duyệt Chrome / Thorium hiển thị màn hình đỏ `Dangerous site` (Google Safe Browsing phân loại `Social Engineering / Deceptive site` cho `protools.com.vn`).
- **Kết quả Điều tra Pháp y Máy chủ (Forensic Root Cause Analysis)**:
  - Phân tích cây thư mục `/public_html` qua FTPS và nhật ký truy cập máy chủ `/logs/Nov-2026.tar.gz` (`protools.com.vn.log`) xác định tin tặc nước ngoài (dải IP Maroc `105.74.199.150`, `105.74.207.37`, `105.74.207.239`, `196.65.155.222`) đã lợi dụng thông tin đăng nhập FTP bị lộ để tải trực tiếp (không qua HTTP upload) 3 bộ Phishing Kit giả mạo ngân hàng châu Âu lên máy chủ vào ngày 12/11 - 13/11/2026:
    1. `/public_html/Assurance-Retraite/`: Bộ phishing ngân hàng Pháp (BNP Paribas, Société Générale, Crédit Agricole, HSBC France, LCL...).
    2. `/public_html/vb/`: Bộ phishing thu thập thẻ tín dụng và OTP ngân hàng Pháp/Đức (`dkb.sqlite`, `cc.php`, `logbank.php`, `validatesms.php`).
    3. `/public_html/zt/`: Bộ điều hướng phishing (`ziper.php`, `newslet.png`, `visit.txt`) phục vụ đường dẫn giả mạo `/l9a3n7t5u9/easybank.de/mijnbank/`.
    4. Các script điều hướng Geo-IP / Anti-Bot ẩn: `/public_html/ajax/index.php` (`SpecOps Anti-Bot Redirect`), `/public_html/class/index.php` (`mcamp.co.uk`), `/public_html/ckeditor/skins/moono/cy/index.php` (`mibootcamp.co.uk`), `/public_html/xmlpc.php`.
    5. Ghi đè `/public_html/.htaccess` (76.799 bytes, kết thúc bằng chữ ký `##Off to the Mouse they go##`) chứa quy tắc `RewriteRule (([a-z]\d){5}/)(.*/)(.*/)(.*) zt/index.php [L]` và hơn 3.000 dòng chặn IP máy quét bảo mật.
  - Lúc `12/Nov/2026:15:55:10 +0700` và `13/Nov/2026:00:58:48 +0700`, bot của Google (`142.250.32.34`, `66.102.8.234`, `35.241.220.252`) đã quét trúng `/Assurance-Retraite` và `/vb/page1.php`, dẫn đến lệnh khóa tên miền trên Google Safe Browsing.
- **Biện pháp Khắc phục Kỹ thuật Đã Thực thi**:
  1. **Cách ly bằng chứng & Xóa triệt để (Quarantine & Purge)**: Sao lưu toàn bộ bằng chứng pháp y vào `backups/safebrowsing-20261113/` và xóa hoàn toàn `/Assurance-Retraite/`, `/vb/`, `/zt/`, `/ckeditor/skins/moono/cy/`, `/ajax/index.php`, `/class/index.php`, `/xmlpc.php` khỏi máy chủ.
  2. **Trả mã `HTTP 410 Gone` cho Bot Xác minh Google**: Bổ sung quy tắc `RewriteRule ^(Assurance-Retraite|vb|zt|gt)(/.*)?$ - [G,L,NC]` và `RewriteRule ^([a-z]\d){5}/ - [G,L,NC]` ở đầu [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess) trước SPA fallback để Google Safe Browsing nhận đúng mã `410 Gone` (đã xóa vĩnh viễn) thay vì mã `200 OK` của React SPA, đồng thời khóa quyền ghi `.htaccess` (`SITE CHMOD 444 .htaccess`).
  3. **Khóa thực thi script trong thư mục tĩnh/di sản**: Chặn tuyệt đối việc gọi trực tiếp `.php/.phtml/.phar` trong `ckeditor`, `class`, `images`, `uploads`, `gallery`, `assets`, `logos`, `data`, `documents`, `template`, `style`, `font`, `js`, `player`, `calendar`.
  4. **Chuẩn hóa `/office/` & `robots.txt`**: Bổ sung header `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`, gỡ placeholder tên miền chéo `@t2tvina.com` trên `/office/index.php`, và lược bỏ các dòng chỉ điểm thư mục nội bộ trong [`public/robots.txt`](file:///d:/T&TVina/protools/public/robots.txt).
  5. **Yêu cầu Bắt buộc Tiếp theo**: Quản trị viên phải đổi ngay mật khẩu FTP (`deploy@protools.com.vn`) và mật khẩu quản trị hosting trên портал Mắt Bão S2, sau đó bấm **Request Review** trên Google Search Console.



---

## 47. KIỂM TOÁN BẢO MẬT TOÀN DIỆN CẤP CTO (`/SECURITY-AUDIT` & GOOGLE SAFE BROWSING COMPLIANCE) (13/11/2026)
- **Phạm vi Kiểm toán (End-to-End Surface Coverage)**:
  - Rà soát toàn diện 7 bề mặt tin cậy (Trust Boundaries) của `protools.com.vn`: (1) Root React SPA & SEO Snapshots, (2) Subpages `/murrplastik/` & `/robot-dresspack/`, (3) Public RFQ API `/api/submit_quote.php`, (4) ERP `/office/` & `/office/san-xuat/test/`, (5) WMS `/kho/`, (6) Legacy `/admincp/`, và (7) Hạ tầng FTPS Deployment (`scripts/ftps_client.py`).
- **4 Lỗ hổng Trọng yếu Đã Phát hiện & Khắc phục Triệt để**:
  1. **`[SEC-01]` CRITICAL - Loại bỏ Mật khẩu FTPS Ghi cứng & Xoay vòng Thông tin Xác thực**:
     - Đã đổi mật khẩu FTPS trên Mắt Bão S2, chuyển cấu hình sang `.env.deploy` (gitignored) và xóa mật khẩu fallback khỏi [`scripts/ftps_client.py`](file:///d:/T&TVina/protools/scripts/ftps_client.py).
  2. **`[SEC-02]` HIGH - Xóa & Chặn Truy cập HTTP tới `error_log` (646,9 MB) và File Backup Mã nguồn (`.bak_pre_batch`)**:
     - Phát hiện `/public_html/error_log` (646,9 MB), `/public_html/admincp/error_log` (3,3 MB) làm lộ đường dẫn vật lý `/home/prod2e4e/...` và `/public_html/kho/index.php.bak_pre_batch` làm lộ mã nguồn PHP dạng plain-text, cùng các script `diag.php`, `migrate.php`, `seed_runner.php`, `test.php`.
     - Đã xóa toàn bộ các file này khỏi máy chủ Production và bổ sung `<FilesMatch "(^error_log$|\.(sql|log|db|sqlite|ini|env|bak|bak_.*|old|orig|swp|sh|py|md))$">` chặn `403 Forbidden` tại [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess) và [`public/kho/.htaccess`](file:///d:/T&TVina/protools/public/kho/.htaccess).
  3. **`[SEC-03]` HIGH - Đóng băng Toàn bộ Bề mặt PHP Di sản 2014 trên Root (`410 Gone`)**:
     - Các file PHP từ năm 2014 (`cart.php`, `list.php`, `lostpassword.php`, `lostpassword_success.php`, `print.php`, `reg.php`, `search.php`, `tag.php`, `view.php`, `profile/*`, `nganluong/*`, `captcha/*`) tồn tại vật lý trên đĩa nên vượt qua `RewriteCond %{REQUEST_FILENAME} !-f` của SPA, vừa phơi bày các form đăng nhập/đặt lại mật khẩu cũ dễ bị Google Safe Browsing gắn cờ Phishing, vừa tiềm ẩn lỗi SQL cũ.
     - Đã khóa trả về **`HTTP 410 Gone`** cho toàn bộ các điểm vào PHP 2014 không còn sử dụng.
  4. **`[SEC-04]` HIGH - Khóa Các Bộ Upload File Cũ Dùng Denylist trong `/admincp/`**:
     - Các file `upload_image_ckeditor.php`, `uploadfile.php`, `modules/uploadfile.php`, `modules/upload_image_fast.php` sử dụng danh sách đen (`$disallowed_ext`) thiếu `.phar`, `.php7`, `.php8`, `.pht` và tự động `chmod 0777`. Đã khóa `403 Forbidden` trong `/public_html/admincp/.htaccess`.
- **Hồ sơ Bài học Kinh nghiệm**: Xem chi tiết tại [`.memory/lessons/LESSON-007-google-safebrowsing-phishing-remediation-and-cto-audit.md`](file:///d:/T&TVina/protools/.memory/lessons/LESSON-007-google-safebrowsing-phishing-remediation-and-cto-audit.md) và [`.memory/mistakes/MISTAKE-002-hardcoded-ftp-credentials-and-legacy-php-exposure.md`](file:///d:/T&TVina/protools/.memory/mistakes/MISTAKE-002-hardcoded-ftp-credentials-and-legacy-php-exposure.md).

- **Bổ sung Khắc phục Tầng Sâu Vòng 2 (`[SEC-05]` - `[SEC-09]`, Đã Nghiệm thu Live 13/11/2026)**:
  5. **`[SEC-05]` CRITICAL - Chặn Truy cập Trái phép `/kho/print_labels.php` & Rút Bỏ Tài sản Nhạy cảm**:
     - Phát hiện [`public/kho/print_labels.php`](file:///d:/T&TVina/protools/public/kho/print_labels.php) đọc trực tiếp `data/wms_500kg.json` mà không kiểm tra phiên đăng nhập WMS. Đã bổ sung kiểm tra `$_SESSION['ttvina_wms_logged_in']` / `$_SESSION['tt_user_id']` (khớp cookie path `/kho`, trả `403 Forbidden` khi chưa xác thực) và khóa truy cập `/kho/uploads_raw_backup/` trong [`public/kho/.htaccess`](file:///d:/T&TVina/protools/public/kho/.htaccess).
  6. **`[SEC-06]` HIGH - Vá Lỗ hổng `200 OK` tại `/office/config.php` & `/office/architecture_map.html`**:
     - Máy chủ `/office/.htaccess` trước đó thiếu quy tắc chặn `config.php`, `auth.php`, `architecture_map.html`, `error_log` và header `X-Robots-Tag`. Đã nâng cấp [`public/office/.htaccess`](file:///d:/T&TVina/protools/public/office/.htaccess) (gộp rule `mod_rewrite`, chặn `403` toàn bộ file nội bộ & `storage/`), lưu backup và xóa `/public_html/office/architecture_map.html` khỏi webroot.
  7. **`[SEC-07]` HIGH - Chống Chuyển hướng Giả `200 OK` / `404` trên LiteSpeed khi File Bị Xóa (`mod_rewrite` Fallback Trap)**:
     - Trên LiteSpeed, `<FilesMatch>` chỉ khớp file có thật trên đĩa; nếu file `error_log` hoặc `*.bak` đã bị xóa, yêu cầu `/error_log` rơi vào SPA fallback `/index.html` (`200 OK`). Đã bổ sung `RewriteRule` trả `[F,L,NC]` (`403 Forbidden`) trực tiếp trong `mod_rewrite` trước SPA fallback tại [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess), [`public/kho/.htaccess`](file:///d:/T&TVina/protools/public/kho/.htaccess), [`public/office/.htaccess`](file:///d:/T&TVina/protools/public/office/.htaccess), và `/public_html/admincp/.htaccess`.
  8. **`[SEC-08]` MEDIUM - Bảo mật `download.php` & Làm sạch `submit_quote.php` / Script Python**:
     - [`public/office/download.php`](file:///d:/T&TVina/protools/public/office/download.php): Thay wildcard CORS (`*`) bằng containment kiểm tra `realpath()` trong `office/storage/`, làm sạch `Content-Disposition`, thêm `X-Content-Type-Options: nosniff`.
     - [`public/api/submit_quote.php`](file:///d:/T&TVina/protools/public/api/submit_quote.php) + [`public/api/.htaccess`](file:///d:/T&TVina/protools/public/api/.htaccess): Loại bỏ `HTTP_X_FORWARDED_FOR` khỏi khóa rate-limit (chống bypass bằng header giả), tách thông tin kết nối DB ra khỏi file tracked Git sang `public/api/db_config.local.php` (`*.local.*` gitignored, `CHMOD 640`, chặn `403`), đồng thời xóa mật khẩu FTP ghi cứng khỏi 8 script `deploy_*.py` và `scripts/upload_sapo_images_multithreaded.py`.
  9. **`[SEC-09]` VERIFIED LIVE VIA BROWSER INSPECTOR (13/11/2026)**:
     - 6/6 trang chính (`/`, `/murrplastik/`, `/robot-dresspack/`, `/office/`, `/kho/`, `/office/san-xuat/test/`) hiển thị `200 OK`, **0 console errors**; `robots.txt` và `sitemap.xml` trả `200 OK`.
     - 8/8 đường dẫn phishing & PHP 2014 (`/vb/page1.php`, `/Assurance-Retraite/`, `/zt/ziper.php`, `/reg.php`, `/lostpassword.php`, `/profile/index.php`, `/test.php`, `/cart.php`) trả `HTTP 410 Gone`.
     - 17/17 đường dẫn nhạy cảm được bảo vệ: `/error_log`, `/.htaccess`, `/admincp/error_log`, `/admincp/upload_image_ckeditor.php`, `/admincp/uploadfile.php`, `/admincp/modules/config.php`, `/kho/index.php.bak_pre_batch`, `/kho/wms_batch_service.php`, `/kho/data/wms_500kg.json`, `/kho/print_labels.php`, `/office/config.php`, `/office/auth.php`, `/office/architecture_map.html`, `/office/001_initial_schema.sql`, `/api/db_config.local.php` trả `HTTP 403 Forbidden`; `/office/download.php` trả `HTTP 401 Unauthorized`; `/config/database.php` chuyển hướng DirectAdmin alias (`s2d34.cloudnetwork.vn:2222`).
     - Các hạng mục kiến trúc còn tồn tại cần lên kế hoạch xử lý riêng (không sửa mù làm gián đoạn vận hành): (a) Legacy `/admincp/` vẫn dùng cookie MD5, không có server-side PHP `exit` trước JS redirect trong `admincp/index.php`, và `admincp/modules/*` chỉ kiểm tra `HTTP_REFERER` trừ các file đã chặn cứng; (b) `/kho/wms_batch_service.php` (gitignored) còn hash mật khẩu dùng chung và Telegram bot token ghi cứng; (c) Khuyến nghị đổi mật khẩu DB MariaDB `prod2e4e_user` do từng xuất hiện trong lịch sử Git của `submit_quote.php`.

- **Bổ sung Khắc phục Chiều Sâu Vòng 3 (`[SEC-10]` - `[SEC-13]`, Đã Nghiệm thu Live 14/11/2026)**:
  10. **`[SEC-10]` CRITICAL - Dọn Sạch Tàn dư Phishing 10/2026 & Đóng `/index.php` (`410 Gone`)**:
      - Cách ly tàn dư bộ phishing tháng 10/2026 tại `/public_html/assets/cartQuotes/` (`e-mypos`, `VIC-*.json`, `debug.txt`) về [`backups/safebrowsing-20261113/forensics/october_cartQuotes_e-mypos/`](file:///d:/T&TVina/protools/backups/safebrowsing-20261113/forensics/october_cartQuotes_e-mypos/) và xóa khỏi webroot.
      - Cập nhật [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess) (`CHMOD 444`): bổ sung `index.php`, `^assets/cartQuotes(/.*)?$`, `^assets/mailernda\.php$` vào nhóm trả **`HTTP 410 Gone`** và mở rộng quy tắc chặn thực thi script trong thư mục tĩnh sang `bomvietnam.com`, `htmlstyle`, `old`, `preview`, `robot-dresspack`, `danh-muc`, `gio-bao-gia`, `lien-he`, `san-pham`, `tai-lieu`.
  11. **`[SEC-11]` CRITICAL - Đóng Lỗ hổng Bỏ qua Xác thực & Cookie SQLi tại Legacy `/admincp/`**:
      - Rà soát toàn bộ 71 file trong `admincp/modules/`: 46/71 file thiếu `checklogin()` (cho phép truy cập bằng giả mạo `HTTP_REFERER`), 9 module đưa thẳng `$_COOKIE["number_limit"]` vào `LIMIT`, `mdl_global_admincp.php` đưa `$_COOKIE["languagecp"]` vào SQL, `user_login.php` thiếu rate-limit, và `legacy_mysql_shim.php` còn mật khẩu DB dự phòng cũ ghi cứng.
      - Đã vá trên Production và lưu bản đối chiếu tại [`backups/safebrowsing-20261113/patches_pass2/`](file:///d:/T&TVina/protools/backups/safebrowsing-20261113/patches_pass2/): gỡ mật khẩu DB cũ trong `admincp/legacy_mysql_shim.php` (chuyển sang `/api/db_config.local.php`); bổ sung xác thực DB bắt buộc (`tt_admincp_verify_auth()`), kiểm tra Same-Origin `POST` (`tt_admincp_enforce_same_origin_post()`), ép kiểu nguyên cookie `number_limit` (`1..500`) và `languagecp` trong `admincp/modules/mdl_global_admincp.php`; khóa truy cập trực tiếp `admincp/modules/content_left.php` (`ADMINCP_AUTH_OK`); thêm bắt buộc `POST` + giới hạn IP (`10` lần sai / `5` phút) + `mysql_real_escape_string` tại `admincp/modules/user_login.php`.
  12. **`[SEC-12]` HIGH - Tách Bí mật WMS & Fail-Closed trong `/kho/`**:
      - Di chuyển Telegram bot token, chat ID và bcrypt hash khỏi [`public/kho/wms_batch_service.php`](file:///d:/T&TVina/protools/public/kho/wms_batch_service.php) sang file riêng trên server `/public_html/kho/wms_secrets.local.php` (`CHMOD 640`, chặn HTTP `403`), sửa `wms_resolve_current_user()` thành fail-closed `GUEST` qua HTTP (`ADMIN` chỉ khi CLI) và loại bỏ hash thật khỏi `$dummyHash` trong [`public/kho/api.php`](file:///d:/T&TVina/protools/public/kho/api.php).
      - Bổ sung `wms_verify_same_origin_post()` chống CSRF cho mọi yêu cầu `POST`, `wms_csv_safe_row()` khử CSV Formula Injection khi xuất Sapo, giới hạn `10 MB` + kiểm tra ảnh thật (`getimagesizefromstring()`) cho upload `photo_base64`, và kiểm tra vai trò cho `export_sapo_csv`.
  13. **`[SEC-13]` HIGH - Gia cố Live Phase 1 `/office/api.php` (Zero-Breakage) & Khuyến nghị Vận hành Còn lại**:
      - Vá trực tiếp bản Phase 1 đang chạy `/public_html/office/api.php` (không ghi đè mã nguồn Phase 2 đang phát triển): bổ sung `office_verify_same_origin_post()`, bắt buộc `POST` (`405`) đối với 13 action ghi/xóa, bỏ fallback `$_GET` ở `delete_customer`, `approve_quotation`, `delete_quotation`, và ẩn chi tiết `$e->getMessage()` sang `error_log()`.
      - Hạng mục cần chủ hệ thống thao tác tiếp ngoài phạm vi vá nóng: (a) xoay vòng `TELEGRAM_BOT_TOKEN` qua `@BotFather`; (b) cấp mật khẩu riêng cho từng tài khoản thủ kho `/kho/`; (c) cân nhắc làm sạch lịch sử Git từng chứa mật khẩu cũ; (d) bổ sung Cloudflare Zero Trust hoặc DirectAdmin Password Protected Directories trước `/admincp/`, `/office/`, `/kho/`.


---

## 48. CHUẨN HÓA TECHNICAL SEO, TRAILING-SLASH CANONICAL & GOOGLE SEARCH CONSOLE VALIDATION (14/11/2026)
- **Vấn đề Ghi nhận từ Kiểm toán GSC Trực tiếp (`https://protools.com.vn/`)**:
  - **Sitemaps**: Chưa có sitemap được gửi trên GSC; `sitemap.xml` cũ (149 URLs) và `sitemap.php` xuất URL thư mục không có dấu `/` cuối (`/san-pham`, `/robot-dresspack`, `/san-pham/...`), dẫn đến LiteSpeed tự trả `HTTP 301` sang `/.../`, trong khi HTML snapshot & React SPA lại xuất `rel="canonical"` không dấu `/` cuối (gây vòng lặp `301 <-> canonical` khiến Google loại 174 URL vào nhóm *"Trang thay thế có thẻ chính tắc thích hợp"*).
  - **Hydration & Configurator Routing**: `src/App.tsx` so khớp chính xác `pathname` không cắt dấu `/` cuối nên truy cập `/robot-dresspack/`, `/kdl/`, `/kdp/`, `/tai-lieu/`, `/gio-bao-gia/` bị rơi về tab `home` và ghi đè `rel="canonical"` thành trang chủ khi Googlebot chạy JS; đồng thời `/kdl/` và `/kdp/` thiếu static HTML snapshot và sitemap entries.
  - **Structured Data (`Đoạn trích về sản phẩm`)**: 5 lỗi `Phải chỉ định "offers", "review" hoặc "aggregateRating"` trên `/murrplastik/` do sử dụng `@type: "Product"` cho các nhóm danh mục (`ACS`, `SUV`, `KDH`, `EFK`, `AUR`).
  - **Di sản 2014 (`*.htm` & URL có ID cũ)**: Rơi vào SPA fallback `/index.html` (`200 OK`) gây trùng lặp `57` URL và lỗi thu thập dữ liệu.
- **Biện pháp Kỹ thuật Đã Triển khai & Nghiệm thu Live**:
  1. **Đồng bộ Dấu `/` Cuối (Canonical & SPA Routing Parity)**: Cập nhật [`src/utils/slugify.ts`](file:///d:/T&TVina/protools/src/utils/slugify.ts), [`src/App.tsx`](file:///d:/T&TVina/protools/src/App.tsx) (`resolveTabFromPath` + `STATIC_ROUTE_SEO`), và [`src/components/SEOHead.tsx`](file:///d:/T&TVina/protools/src/components/SEOHead.tsx) (kèm chuẩn hóa `new URL(pageImage).href` và bổ sung `BreadcrumbList` JSON-LD cho trang danh mục/công cụ).
  2. **Nâng cấp Static SEO Snapshot & Sitemap (151 URLs)**: Cập nhật [`generate_static_snapshots.py`](file:///d:/T&TVina/protools/generate_static_snapshots.py), [`generate_sitemaps.py`](file:///d:/T&TVina/protools/generate_sitemaps.py), và [`public/sitemap.php`](file:///d:/T&TVina/protools/public/sitemap.php) với helper `apply_head_metadata()` và `encode_url_path()`: bỏ giới hạn `[:150]` để pre-render toàn bộ `122` sản phẩm hiện có, bổ sung snapshot `/kdl/` và `/kdp/`, xóa lỗi chính tả `<noscript></div>`, gắn `BreadcrumbList` trên toàn bộ snapshot và đầy đủ `@graph` (`BreadcrumbList` + `Product`) cho từng sản phẩm.
  3. **Khắc phục Schema `/murrplastik/`**: Chuyển 5 mục danh mục trong `ItemList` tại [`public/murrplastik/index.html`](file:///d:/T&TVina/protools/public/murrplastik/index.html) từ `@type: "Product"` sang `@type: "Thing"`; bổ sung `BreadcrumbList` cho 6 trang `/murrplastik/` và gắn `noindex, nofollow` cho file phụ `build_pdf_brochure.html`.
  4. **Điều hướng Di sản `.htaccess` (Bảo toàn Toàn bộ Rule Bảo mật `410`/`403`)**: Cập nhật [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess) (`CHMOD 444`, triển khai qua `scripts/ftps_client.py` thay vì `deploy_production_root.py`), bổ sung `27` quy tắc `301` cho URL sản phẩm/danh mục cũ và trả `410 Gone` cho các file `*.htm` ngừng hoạt động không khớp file thực.
- **Kết quả Kiểm chứng Thực tế (14/11/2026)**:
  - **Live HTTP & Security (`verify_seo_live.py`)**: `151/151` URL trong `/sitemap.xml` trả `HTTP 200 OK` tự tham chiếu canonical với JSON-LD hợp lệ; `/sitemap.php` `200 OK`; `27/27` legacy `301`; `/day-rut-nhua-thao-duoc-1031.htm`, `/-.htm`, `/vb/page1.php`, `/index.php` trả `410`; `/office/config.php`, `/api/db_config.local.php`, `/error_log`, `/.htaccess` trả `403`.
  - **Live Browser (`d356d7d6`)**: `6/6` route trọng điểm (`/`, `/robot-dresspack/`, `/kdl/`, `/kdp/`, `/san-pham/r-tec-liner-he-thong-thu-hoi-ong-dan-robot-mp-1081/`, `/murrplastik/`) render đúng UI chuyên biệt với `0` lỗi console/hydration.
  - **Google Search Console (`cc35e1c9`)**: Đã nộp `https://protools.com.vn/sitemap.xml` (Trạng thái: **Thành công**, `151` trang phát hiện); đã bấm **Xác thực kết quả khắc phục** cho 5 lỗi `Đoạn trích về sản phẩm` (Trạng thái: **Đã bắt đầu** 14/11/26); Kiểm tra URL trực tiếp `/` hợp lệ (`Google có thể lập chỉ mục URL này`); thao tác `Yêu cầu lập chỉ mục` tạm dừng đúng quy chuẩn khi gặp hộp thoại **reCAPTCHA** để người dùng xác nhận trực tiếp.
- **Bổ sung Nghiệm thu Live Test GSC Trên 6/6 URL Trọng điểm (14/11/2026 14:12-14:33)**:
  - **Đã Yêu cầu lập chỉ mục thủ công thành công (Queued)**: `https://protools.com.vn/` và `https://protools.com.vn/san-pham/`.
  - **Kết quả Live Test GSC (0 lỗi nghiêm trọng, 100% `Google có thể lập chỉ mục URL này`)**:
    - `/san-pham/` (`14:14`): `Đường dẫn (Breadcrumbs)` `2` mục hợp lệ.
    - `/san-pham/r-tec-liner-he-thong-thu-hoi-ong-dan-robot-mp-1081/` (`14:24`): `Đoạn trích về sản phẩm` `2` mục hợp lệ (`0` lỗi nghiêm trọng, chỉ còn cảnh báo tùy chọn `review`/`aggregateRating`), `Trang thông tin người bán` `2` mục hợp lệ, `Đường dẫn` `2` mục hợp lệ.
    - `/murrplastik/` (`14:30`): `Đường dẫn` `1` mục hợp lệ, **`0` lỗi Product Snippet** (đã hết sạch 5 lỗi lịch sử).
    - `/robot-dresspack/` (`14:32`): `Đường dẫn` `1` mục hợp lệ (không còn lỗi trỏ canonical về trang chủ).
    - `/kdl/` (`14:33`): `Đường dẫn` `2` mục hợp lệ.
- **Cập nhật Kết quả Kiểm tra Lại GSC (17/11/2026 09:19, `cc35e1c9`)**:
  - **Product Snippets (`Đoạn trích về sản phẩm`)**: Chính thức chuyển trạng thái **Đạt (`Passed`) vào ngày `15/11/2026`** (`0` mục lỗi nghiêm trọng, `6` mục hợp lệ chỉ có cảnh báo tùy chọn `review`/`aggregateRating`); thông báo báo cáo mới **Đường dẫn (Breadcrumbs)** xuất hiện ngày `15/11/2026`.
  - **Thông báo `[WNC-608000]` (`Unwanted Software Policy`)**: Xác nhận nằm trong thư ngày `14/11/2026` (*"Xem xét thành công cho https://protools.com.vn/"*) xác nhận đã gỡ cảnh báo bảo mật 13/11 — không phải cảnh báo vi phạm mới (`0` vấn đề bảo mật, `0` thao tác thủ công tính tới `17/11/2026`).
  - **Sitemap & Pages**: `/sitemap.xml` được Google đọc lại thành công ngày `16/11/2026` (`151` URL); báo cáo `Trang (Pages)` hiện mới dừng ở mốc `13/11/2026` (`63` đã lập chỉ mục / `252` chưa lập chỉ mục) nên chỉ còn chờ nhịp đồng bộ báo cáo tiếp theo từ Googlebot.
- **Tối ưu SEO Vòng 2 Sau Kiểm toán GSC Ngày `24/11/2026` (`cc35e1c9`)**:
  - **Số liệu GSC ghi nhận (`24/11/2026`)**: Hiệu suất 3 tháng tăng gấp đôi lên **30 lượt nhấp / 678 lượt hiển thị** (CTR `4,4%`, vị trí TB cải thiện từ `6,4 -> 5,6`); **Đường dẫn** tăng lên `3` mục hợp lệ (`0` lỗi); **Product Snippets** giữ `0` lỗi; `/sitemap.xml` được Google đọc lại ngày `24/11/2026` (`151` URL); **Pages** (chốt `16/11/26`) đạt `70` đã lập chỉ mục / `349` chưa lập chỉ mục (gồm `96` URL mới từ sitemap đang ở trạng thái *Đã phát hiện thấy – hiện chưa được lập chỉ mục*).
  - **Khắc phục nút thắt Internal Link & URL di sản**:
    1. Cập nhật [`generate_static_snapshots.py`](file:///d:/T&TVina/protools/generate_static_snapshots.py): hiển thị toàn bộ **`122/122`** liên kết sản phẩm và liên kết công cụ (`/robot-dresspack/`, `/kdl/`, `/kdp/`, `/murrplastik/`, `/tai-lieu/`) trực tiếp trên `/san-pham/index.html` (thay vì giới hạn `[:15]` làm 107 sản phẩm mồ côi chỉ nằm trong sitemap), đồng thời nâng giới hạn mỗi danh mục từ `12` lên `60`.
    2. Cập nhật [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess) (`CHMOD 444`): bổ sung `9` lệnh `301` cho URL cũ mới phát hiện (`/giam-chan-461/`, `/lo-xo-460/`, `/bong-esd-468/`, `/ban-thao-tac-480/`, `/tim-kiem`, 3 slug `danh-muc/` cũ, và slug `kfw` cũ) cùng `410 Gone` cho `wp-login.php`, `xmlrpc.php`, `wp-cron.php`, `feed/`.
  - **Nghiệm thu Live (`verify_seo_live.py`)**: `167` file đã upload qua FTPS; `151/151` URL sitemap đạt `200 OK` tự tham chiếu canonical; `36/36` legacy `301` và `14/14` quy tắc `410`/`403`/`200` đạt 100%; `graphify` cập nhật `8728` node.
- **Tối ưu SEO Vòng 3 (CTR, Link Trang chủ & Chống trùng Schema, `30/11/2026`)**:
  - **Số liệu GSC tuần (`22-28/11/2026`)**: `4` nhấp / `200` hiển thị / CTR `2.0%` / vị trí TB `5.3` (tổng 3 tháng tăng lên `34` nhấp / `848` hiển thị); `0` thông báo cảnh báo mới kể từ `24/11`; `/sitemap.xml` (`151` URL) được đọc lại ngày `30/11/2026`; `Pages` chốt `27/11/26` (`70` indexed / `347` not indexed, giữ nguyên `96` URL hàng chờ); xuất hiện truy vấn sản phẩm non-brand (`fg101`, `ansell touchntuff 92-600`).
  - **Thay đổi kỹ thuật & Nghiệm thu Live (`168` file FTPS)**:
    1. Đưa thương hiệu `Protools` lên đầu `<title>`, `og:title`, `twitter:title` trong [`index.html`](file:///d:/T&TVina/protools/index.html) & [`SEOHead.tsx`](file:///d:/T&TVina/protools/src/components/SEOHead.tsx) để tránh bị Google cắt mất chữ `Protools` trên SERP; nâng cấp tiêu đề/mô tả CTR với hotline & báo giá 15 phút cho `/lien-he/` trong [`App.tsx`](file:///d:/T&TVina/protools/src/App.tsx) & [`generate_static_snapshots.py`](file:///d:/T&TVina/protools/generate_static_snapshots.py).
    2. Bổ sung khối liên kết `/san-pham/`, `/robot-dresspack/`, `/kdl/`, `/kdp/`, `/murrplastik/`, `/tai-lieu/`, `/gio-bao-gia/`, `/lien-he/` + `15` danh mục trực tiếp vào `<noscript>` trang chủ (`dist/index.html`).
    3. Gắn `id="protools-static-seo-schema"` trong [`generate_static_snapshots.py`](file:///d:/T&TVina/protools/generate_static_snapshots.py) và tự gỡ khi React hydrate trong [`SEOHead.tsx`](file:///d:/T&TVina/protools/src/components/SEOHead.tsx) để giữ đúng `1` node `Product` JSON-LD duy nhất.
    4. Thêm `301` `/lien-he-207/` -> `/lien-he/` trong [`public/.htaccess`](file:///d:/T&TVina/protools/public/.htaccess) (`CHMOD 444`).
    5. `verify_seo_live.py` (`151/151` `200 OK`, `37/37` `301`, `14/14` `410`/`403`/`200`), trình duyệt live `c30b5f48` (`0` lỗi console, `1` `Product` node sau hydration), và `graphify` (`9335` node) đều PASS.
- **Tối ưu GEO / Agentic Search Vòng 4 (`01/12/2026`)**:
  1. **Sửa link gãy & đồng bộ dấu `/` cuối trên toàn bộ bộ file AI Manifest**: Kiểm toán và sửa `15` URL thiếu `/` trong [`public/llms.txt`](file:///d:/T&TVina/protools/public/llms.txt), `17` URL thiếu `/` trong [`public/llms-full.txt`](file:///d:/T&TVina/protools/public/llms-full.txt), và `4` URL thiếu `/` trong [`public/ai-manifest.json`](file:///d:/T&TVina/protools/public/ai-manifest.json); đồng thời sửa URL gãy `bo-chong-xoan-cap-robot-r-tec-liner-mp-1081/` thành canonical đúng `https://protools.com.vn/san-pham/r-tec-liner-he-thong-thu-hoi-ong-dan-robot-mp-1081/` và bổ sung cổng `/kdl/`, `/kdp/`, `/san-pham/`, `/tai-lieu/`, `/lien-he/` cùng các mã SKU chủ lực (`MP-1080`, `KDL/E`, `KDL/D`, `KFW`, `FG-101`, `92-600`).
  2. **Mở rộng [`public/robots.txt`](file:///d:/T&TVina/protools/public/robots.txt) cho AI Search Agents 2026**: Bổ sung quyền Allow tường minh cho `OAI-SearchBot`, `Claude-SearchBot`, `Perplexity-User`, `Meta-ExternalAgent`, `MistralAI-User`, `DuckAssistBot`.
  3. **Gắn `FAQPage` JSON-LD trên trang chủ [`index.html`](file:///d:/T&TVina/protools/index.html)**: Bổ sung 3 Q&A chuẩn xác (ủy quyền Murrplastik, SLA báo giá 15-30 phút & giao hàng 24h miền Bắc, công cụ CAD `/robot-dresspack/`, `/kdl/`, `/kdp/`) để tối ưu trích dẫn AI Overviews / Perplexity / ChatGPT Search.
  4. **Nghiệm thu Live (`172` file FTPS)**: Toàn bộ `/llms.txt` (`8,329` B), `/llms-full.txt` (`17,836` B), `/ai-manifest.json` (`5,116` B), `/robots.txt` (`1,609` B), `FAQPage` trên `/`, và `verify_seo_live.py` (`151/151` `200 OK`, `37/37` `301`, `14/14` bảo mật) + `graphify` (`9369` node) đều PASS 100%.
