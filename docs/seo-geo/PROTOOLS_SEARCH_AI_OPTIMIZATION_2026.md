# PROTOOLS SEARCH & AI OPTIMIZATION 2026

> Master Project Context / Implementation Brief / Agent Kickoff Document

- **Doanh nghiệp:** T&T Vina Industrial Co., Ltd — Công ty TNHH Công nghiệp T&T Vina (tên pháp nhân cần đối chiếu giấy đăng ký doanh nghiệp trước khi đồng bộ production).
- **Website:** https://protools.com.vn/
- **Mô hình:** Thương mại, phân phối thiết bị công nghiệp B2B; tư vấn kỹ thuật và yêu cầu báo giá (RFQ).
- **Đối tượng:** Kỹ sư, kỹ thuật viên, quản lý nhà máy, bộ phận mua hàng, OEM, đơn vị tích hợp hệ thống và tự động hóa.
- **Mục tiêu chính:** Lead Generation — tăng khách hàng tiềm năng đủ điều kiện, yêu cầu tư vấn kỹ thuật và báo giá; không chỉ tăng traffic.
- **Ngày lập kế hoạch gốc:** 01/12/2026 (UTC+7).
- **Roadmap:** 90 ngày, tổ chức theo 12 tuần triển khai (84 ngày) và 6 ngày dự phòng/đánh giá.
- **Đối tượng sử dụng tài liệu:** Antigravity (AGY), Codex hoặc AI Coding Agent có quyền truy cập workspace dự án.
- **Ngôn ngữ:** Tiếng Việt; giữ các thuật ngữ, identifier, API và tên file kỹ thuật bằng tiếng Anh.
- **Trạng thái:** Planning / chưa nghiệm thu audit nội bộ / chưa cho phép sửa production.

## Hướng dẫn sử dụng cho Agent — đọc trước

Đây là bản chuyển đổi đầy đủ kế hoạch đã thống nhất trong cuộc trò chuyện sang Markdown độc lập. Các sơ đồ giao diện, biểu đồ và checklist tương tác được chuyển thành Mermaid, bảng và checkbox Markdown. Các nhận định audit công khai từ cuộc trò chuyện là **phát hiện sơ bộ cần tái kiểm chứng**, không phải log crawl, bằng chứng kỹ thuật đầy đủ hay kết quả nghiệm thu. Tài liệu không chứa số liệu GSC/GA4 thật, credentials hoặc bản sao database. Các URL tài liệu chính thức được giữ làm đầu mối tham khảo; chưa được tái kiểm tra trong lượt xuất file. Agent phải xác minh tính hiện hành trước khi dựa vào các tính năng mới của công cụ.

### A. Mission & Operating Rules

1. Đọc toàn bộ tài liệu trước khi đề xuất thay đổi. Inspect source tree, README, AGENTS.md, Git status, build scripts, routes, CMS, database migrations, hosting/deploy configs, frontend/backend, robots/sitemap và tracking hiện có. Không mặc định WordPress, React, PHP hay SSR là kiến trúc production thực tế chỉ vì từng xuất hiện trong bối cảnh lịch sử.
2. Phân loại mỗi nhận định theo `OBSERVED`, `HYPOTHESIS`, `PROPOSED`, `VERIFIED`, `BLOCKED` và ghi evidence (URL, timestamp, file:line, HTTP response, report hoặc test output). Không biến đề xuất thành fact.
3. Ưu tiên bảo toàn chức năng thương mại, URL và dữ liệu đã có. Không replatform, đổi URL hàng loạt, cài plugin, thay schema database hoặc thêm dịch vụ trả phí nếu chưa chứng minh nhu cầu và được phê duyệt.
4. Bắt đầu ở chế độ read-only audit. Không deploy, sửa production, submit hàng loạt URL, thay DNS, thay WAF, thay robots/canonical hoặc gửi RFQ thật khi chưa có approval riêng. Dùng staging/test data cho bài kiểm thử có side effect.
5. Không truy xuất hay công khai bí mật, giá nhập, danh sách khách hàng, lịch sử mua hàng, dữ liệu ERP, API key hoặc token. Không gửi PII vào analytics hay AI benchmark. Không vượt quyền truy cập được cấp.
6. Không bịa thông số, MPN, GTIN, giá, tồn kho, review, giấy ủy quyền, khách hàng, số liệu case study hoặc kết quả SEO. Dữ liệu kỹ thuật phải có provenance và human approval.
7. Áp dụng critical thinking: phản biện giả định, so sánh phương án ít rủi ro nhất, chỉ chọn giải pháp có tác động đo được đến indexability, chất lượng dữ liệu, conversion hoặc khả năng phục vụ agent. Không chạy theo công nghệ chỉ vì mới.
8. Với từng task, lập ID, severity/priority, dependency, owner, evidence, implementation, test, acceptance criteria, rollback và trạng thái. Cập nhật tài liệu theo source of truth, không ghi `PASS` nếu chưa chạy test.

### B. First execution — yêu cầu đầu ra đầu tiên

Agent chỉ thực hiện audit đọc, chưa tự động sửa production. Đầu ra cần có:

- `CURRENT_ARCHITECTURE.md`: stack, cấu trúc repo, CMS, routes, product database, render strategy, deploy process và các điểm tích hợp; phân biệt local/staging/production.
- `SEO_AUDIT_REPORT.md`: findings có evidence, mức độ ảnh hưởng, đề xuất và độ tin cậy.
- `GEO_AUDIT_REPORT.md`: crawl access, entity consistency, data readability, citation readiness, baseline nếu đủ điều kiện.
- `URL_INVENTORY.csv`, `REDIRECT_MAP.csv` (draft, chưa áp dụng), `GSC_BASELINE.csv` (nếu có dữ liệu; nếu không ghi BLOCKED), `TASK_BACKLOG.md`.
- Một implementation plan theo dependency, phạm vi file dự kiến thay đổi, cách test và rollback, kèm câu hỏi/bằng chứng còn thiếu.
- Tóm tắt P0/P1/P2 và đề nghị approval cho phạm vi patch đầu tiên, không yêu cầu quyền rộng hơn mức cần thiết.

---

# 1. Định hướng chiến lược

Không coi đây chỉ là SEO truyền thống. Protools cần trở thành nguồn dữ liệu thương mại và kỹ thuật công nghiệp đáng tin cậy, phục vụ con người, search engines và AI agents. GSC (Google Search Console) là công cụ quản trị, giám sát và đo lường hiệu quả trên Google; không phải bản thân SEO/GEO và không bao phủ toàn bộ AI ecosystem.

```mermaid
flowchart TD
    A[Protools - Industrial Product Knowledge Base] --> B[SEO]
    A --> C[GEO / AEO]
    A --> D[Agent-ready]
    B --> B1[Google Search / Bing / Images]
    C --> C1[AI Overviews / ChatGPT Search / Gemini / Copilot]
    D --> D1[Đọc thông số / So sánh / RFQ]
    B1 --> E[GSC / GA4 / Bing / AI Monitoring]
    C1 --> E
    D1 --> E
    E --> F[B2B Qualified Leads]
```

| Hạng mục | Vai trò |
|---|---|
| SEO — Search Engine Optimization | Tăng khả năng xuất hiện trên kết quả tìm kiếm truyền thống |
| GEO — Generative Engine Optimization | Tăng khả năng được AI tham chiếu và trích dẫn |
| AEO — Answer Engine Optimization | Cung cấp câu trả lời trực tiếp cho truy vấn khách hàng |
| Entity SEO | Giúp công cụ tìm kiếm hiểu chính xác doanh nghiệp, thương hiệu, sản phẩm |
| Agent-ready Optimization | Giúp tác nhân AI đọc dữ liệu, lựa chọn thiết bị, thực hiện tác vụ được phép |
| Technical SEO | Crawl, index, rendering, kiến trúc URL và hiệu năng |
| CRO — Conversion Rate Optimization | Chuyển đổi người truy cập thành khách hàng tiềm năng |

SEO nền tảng vẫn là cơ sở của tối ưu tìm kiếm AI. Không có Schema đặc biệt hay thủ thuật GEO riêng bảo đảm được AI đề xuất. Không đánh đồng việc bot crawl với index, ranking, citation hoặc lead.

# 2. Audit sơ bộ hiện trạng Protools

## 2.1. Điểm đã triển khai tốt (theo quan sát công khai trong kế hoạch gốc)

- Định vị doanh nghiệp theo mô hình phân phối thiết bị công nghiệp B2B.
- Có chuyên trang riêng dành cho Murrplastik.
- Có danh mục và mã SKU sản phẩm.
- Một số bảng thông số kỹ thuật dưới dạng văn bản.
- Công bố thông tin doanh nghiệp, kho hàng và giấy ủy quyền.
- Giỏ báo giá B2B thay vì chỉ bán lẻ.
- Nội dung ứng dụng thực tế và tài liệu chứng nhận.

Agent cần kiểm tra lại trang chủ, trang thương hiệu, danh mục và product templates trên hệ thống hiện hành.

## 2.2. Vấn đề và rủi ro sơ bộ

| ID | Vấn đề | Phát hiện / giả thuyết cần kiểm tra | Ưu tiên |
|---|---|---|---|
| AUD-01 | URL cũ | `/may-han-hakko-937-785.htm` từng được báo trả HTTP 410 trong khi còn xuất hiện trong dữ liệu tìm kiếm; kiểm tra lại HTTP status, GSC và trang đích tương ứng | P0 |
| AUD-02 | robots.txt | Chưa xác nhận được nội dung khi audit công khai | P0 |
| AUD-03 | Sitemap | Chưa xác nhận `sitemap.xml` hoặc `sitemap_index.xml` | P0 |
| AUD-04 | Title | Một số kết quả tìm kiếm có tiêu đề chung giống nhau; kiểm tra HTML thực tế để loại trừ Google tự viết lại title | P0 |
| AUD-05 | Entity | Trang chủ và chuyên trang từng hiển thị tên pháp nhân Murrplastik không thống nhất; xác minh nhà sản xuất, nhà phân phối và chủ website | P0 |
| AUD-06 | Liên hệ | Dữ liệu công khai có nhiều email; xác minh email theo chức năng, thống nhất nếu có sai lệch | P1 |
| AUD-07 | Ủy quyền | Đối chiếu tuyên bố chính thức, độc quyền và phạm vi từng thương hiệu với giấy ủy quyền | P1 |
| AUD-08 | Taxonomy | Danh mục Murrplastik có tiêu đề thiên về xích dẫn cáp nhưng chứa nhiều nhóm sản phẩm | P1 |
| AUD-09 | Dữ liệu kỹ thuật | Xác minh thông số, tiêu chuẩn, lead time, bảo hành theo từng mã hàng | P1 |
| AUD-10 | Đa ngôn ngữ | Từng ghi nhận giao diện chọn 7 ngôn ngữ; chưa xác minh URL, bản dịch HTML và hreflang | P1 |

Rủi ro lớn nhất cần điều tra: nhiều thế hệ URL, khả năng mất giá trị SEO khi migration. Không mặc định rằng URL 410 là lỗi: nếu sản phẩm đã xóa và không có thay thế, 404/410 có thể là đúng. Chưa có GSC/GA4, access logs, source code và database production để kết luận toàn bộ hệ thống bị lỗi crawl/index.

## 2.3. Chất lượng dữ liệu sản phẩm

Ví dụ kiểm tra trong cuộc trò chuyện:

https://protools.com.vn/san-pham/khung-luon-cap-co-san-dau-noi-mat-do-cao-murrplastik-kdl-d-kdl-h-ip65-mp-kdld-series/

Trang từng ghi nhận có tên, SKU, thương hiệu, ảnh, CTA báo giá, sản phẩm liên quan. Phần thông số truy xuất được chủ yếu là giới thiệu chung và yêu cầu liên hệ nhận catalog; cần xác minh lại HTML và rendering. AI không thể đề xuất chính xác nếu thiếu thông số để phân biệt model/biến thể. Ví dụ query: “Tôi cần khung luồn cáp có sẵn đầu connector, cấp bảo vệ IP65, phù hợp lắp đặt trên tủ điện công nghiệp.” Không suy diễn mọi cấu hình KDL/D hoặc KDL/H đều có cùng IP rating; đối chiếu datasheet đúng model và điều kiện lắp đặt.

# 3. Kiến trúc tối ưu đề xuất

```mermaid
flowchart TD
    S[Single Source of Truth: Product DB / Datasheet / Company Data / Media] --> V[Data Validation: kiểm chứng / chuẩn hóa / phê duyệt]
    V --> H[HTML Rendering: Semantic HTML / Metadata]
    V --> J[Structured Data: JSON-LD / Schema.org]
    V --> X[Discovery: Sitemap / Robots / IndexNow]
    V --> A[Agent Interface: DOM / ARIA / API tùy chọn]
    H --> C[Search Engines / AI Search / AI Agents]
    J --> C
    X --> C
    A --> C
    C --> R[RFQ / Lead Management / Sales]
```

Nguyên tắc: **Single Source of Truth (SSOT)**. Tận dụng cơ sở dữ liệu master catalog Murrplastik đang được quản lý (tên từng sử dụng: `Check all products Murrplastik.db`, SQLite; xác minh file và quyền truy cập thực tế). Đồng bộ dữ liệu đã phê duyệt sang HTML, JSON-LD, bộ lọc sản phẩm, tài liệu kỹ thuật; tránh nhập cùng thông số ở nhiều nơi. Không cần thay DB hiện tại nếu mapping/synchronization đáp ứng yêu cầu. Chỉ xuất bản trường public-safe.

---

# PHASE 1 — Technical SEO & Google Search Console

# 4. Chuẩn hóa Google Search Console

## 4.1. Công cụ quản trị

| Công cụ | Mục đích | Ưu tiên |
|---|---|---|
| [Google Search Console](https://search.google.com/search-console/) | Crawl, index, SEO, Google AI | P0 |
| [Google Analytics 4](https://analytics.google.com/) | Hành vi, chuyển đổi | P0 |
| [Google Tag Manager](https://tagmanager.google.com/) | Tracking events | P0 |
| [Bing Webmaster Tools](https://www.bing.com/webmasters/) | Bing Search, Copilot, AI citations | P0 |
| [PageSpeed Insights](https://pagespeed.web.dev/) | Hiệu năng | P1 |
| [Rich Results Test](https://search.google.com/test/rich-results) | Kiểm tra Schema | P1 |
| [Google Business Profile](https://www.google.com/business/) | Xác minh doanh nghiệp địa phương đủ điều kiện | P1 |
| [Looker Studio](https://lookerstudio.google.com/) | Dashboard tổng hợp | P1 |
| [Google Merchant Center](https://merchants.google.com/) | Sản phẩm đủ điều kiện mua trực tiếp | P2 |

Kiểm tra property, ownership, canonical host (www/non-www), HTTPS, phạm vi dữ liệu, quyền truy cập tối thiểu và tracking hiện có trước khi cấu hình mới. Nếu đã có property/tag đúng, tái sử dụng, không tạo duplicate.

## 4.2. Audit các báo cáo GSC

| Báo cáo | Công việc |
|---|---|
| Performance | Phân tích đến 16 tháng nếu có; query, page, device, country, brand/non-brand, clicks, impressions, CTR, position |
| Page Indexing | Phân loại nguyên nhân URL không được index, phân biệt loại trừ có chủ đích và lỗi |
| Sitemaps | Trạng thái đọc, URL phát hiện, đối chiếu inventory |
| URL Inspection | URL cũ/mới, index status, Google-selected canonical, HTML render; dùng live test khi cần |
| Crawl Stats | HTTP response, host availability, crawl trend |
| Core Web Vitals | Mobile/desktop, nhóm URL có vấn đề |
| HTTPS | URL chưa đáp ứng HTTPS |
| Links | Internal links, backlinks |
| Manual Actions | Hình phạt thủ công |
| Security Issues | Vấn đề bảo mật |
| Product Snippets | Structured data nếu báo cáo xuất hiện |
| Generative AI Performance | Hiện diện trong AI Search nếu báo cáo khả dụng |

Export dữ liệu theo snapshot thời gian rõ ràng; lưu dữ liệu raw riêng với báo cáo tổng hợp. API không nhất thiết hỗ trợ mọi báo cáo trong UI; nếu không có API, dùng export thủ công được phép. Không bịa số liệu còn thiếu.

## 4.3. GSC Generative AI Performance

Kế hoạch gốc ghi nhận Google đã triển khai báo cáo Generative AI Performance cho website trên toàn cầu từ 31/08/2026, hỗ trợ impressions trong AI Overviews và AI Mode theo trang, quốc gia, thiết bị, thời gian; site chưa có đủ impressions có thể chưa thấy báo cáo. Đây là thông tin tính năng theo cuộc trao đổi trước, cần xác minh lại bằng Google Search Central và GSC thực tế trước khi xây dashboard. Không giả định report có clicks, queries hay conversion riêng biệt. Kiểm tra cả thiết lập Search generative AI trong GSC nếu có để tránh vô tình loại khỏi tính năng AI Search.

Baseline cần thu: `AI Impressions`, `Landing Pages` và các dimension thực sự được hỗ trợ; hiện chưa có giá trị thật của Protools. N/A/BLOCKED khác với 0.

# 5. URL Migration & Indexing Recovery

Các cấu trúc URL được ghi nhận trong kế hoạch gốc (chưa xác nhận đầy đủ):

```text
URL cũ:
/may-han-hakko-937-785.htm
/may-bat-vit-485/
URL sản phẩm mới:
/san-pham/{product-slug}/
URL danh mục:
/danh-muc/{category-slug}/
```

Lập inventory từ GSC, sitemap, internal crawl, backlinks và access logs (nếu được cấp). Tạo `redirect-map.csv` cho từng URL cũ; quyết định dựa trên độ tương đương nội dung, traffic, backlinks và trạng thái sản phẩm.

| Trường hợp | Xử lý |
|---|---|
| Sản phẩm cũ có trang mới tương ứng | 301 |
| URL thay đổi slug | 301 |
| Tạm hết hàng | Giữ HTTP 200, cập nhật tồn kho đúng |
| Ngừng bán nhưng còn giá trị kỹ thuật | Giữ trang, thông báo ngừng bán |
| Có sản phẩm thay thế tương đương | Cân nhắc 301 nếu thực sự phù hợp intent |
| Nội dung xóa, không có thay thế | 404 hoặc 410 |
| URL trùng lặp | Canonical hoặc redirect phù hợp |

Không redirect tất cả URL cũ về homepage (rủi ro soft 404). Không đổi URL đang hoạt động tốt chỉ để đẹp hơn. Redirect trực tiếp đến canonical đích. Kiểm tra URL parameters, slash, case, scheme, hostname, pagination, faceted navigation và các trang internal search. Không index vô hạn tổ hợp filter; chọn trang filter có giá trị tìm kiếm thực tế.

**Acceptance criteria:**
- 100% URL cũ có traffic/backlinks trong tập dữ liệu thu được đã đánh giá.
- 100% URL quan trọng có đích thay thế phù hợp được redirect đúng sau approval.
- Không redirect loop, chain không cần thiết, soft 404 do redirect sai.
- Sitemap chỉ chứa URL canonical, indexable, HTTP 200.
- Mỗi thay đổi có mapping, test, rollback; không mất RFQ hoặc tracking.

# 6. Robots.txt & Sitemap

## 6.1. Crawler policy

Phân biệt search crawler, user-triggered fetch và training crawler. Chính sách đề xuất (không phải cấu hình hiện tại, cần đối chiếu tài liệu provider):

| User-agent / token | Vai trò | Đề xuất |
|---|---|---|
| Googlebot | Google Search và nền tảng AI Search | Cho phép |
| Bingbot | Bing Search | Cho phép |
| OAI-SearchBot | ChatGPT Search | Cho phép |
| ChatGPT-User | Truy xuất theo yêu cầu người dùng | Cho phép truy cập public |
| Claude-SearchBot | Claude Search | Cho phép |
| Claude-User | Truy xuất theo yêu cầu người dùng | Cho phép truy cập public |
| PerplexityBot | Perplexity Search | Cho phép |
| GPTBot | Thu thập phục vụ huấn luyện OpenAI | Doanh nghiệp quyết định |
| ClaudeBot | Thu thập phục vụ huấn luyện Anthropic | Doanh nghiệp quyết định |
| Google-Extended | Token kiểm soát một số mục đích sử dụng AI ngoài Google Search | Doanh nghiệp quyết định |

Không cần mặc định cho phép training để được AI Search tìm thấy. Google-Extended không phải công cụ chặn Google Search/AI Overviews. Một số user-triggered fetch không tuân thủ robots như crawler tự động; không dùng robots làm access control. Kiểm tra robots, CDN/WAF, rate limiting, verified bot IP nếu provider công bố; không whitelist chỉ bằng chuỗi UA giả mạo. Không disable WAF toàn bộ.

Mẫu khởi điểm (KHÔNG deploy nguyên mẫu, kiểm tra route và sitemap thực tế):

```text
User-agent: *
Disallow: /admin/
Disallow: /office/
Disallow: /gio-bao-gia/
Disallow: /checkout/

Sitemap: https://protools.com.vn/sitemap.xml
```

Nếu thêm group riêng cho từng bot, kiểm tra cách hợp nhất group và lặp lại disallow cần thiết theo parser thực tế. Không block CSS/JS thiết yếu cho render. Route ERP, dữ liệu khách hàng, báo giá nội bộ cần authentication/authorization, không chỉ robots. Nếu cần deindex trang public, dùng `noindex` phù hợp và để crawler đọc được chỉ thị; không nhầm Disallow với noindex.

## 6.2. XML Sitemap

```text
/sitemap.xml (sitemap index, tên thực tế tùy hệ thống)
  /sitemaps/pages.xml
  /sitemaps/products.xml
  /sitemaps/categories.xml
  /sitemaps/brands.xml
  /sitemaps/solutions.xml
  /sitemaps/articles.xml
```

Sinh tự động từ SSOT; `lastmod` phản ánh thay đổi nội dung thực tế. Kiểm tra XML hợp lệ, URL absolute, canonical, HTTP 200, indexable, limit kích thước/số URL theo protocol; tránh trùng. Không đổi tên sitemap đang hoạt động nếu không cần. Submit sitemap đúng property GSC/Bing sau approval. IndexNow chỉ cho hệ thống hỗ trợ; không coi IndexNow là Google Indexing API. Không dùng Google Indexing API ngoài loại nội dung Google cho phép.

# 7. Rendering & Semantic HTML

| Thành phần | Yêu cầu |
|---|---|
| Title | Riêng biệt, sát intent |
| Meta description | Phản ánh đúng nội dung |
| H1 | Tiêu đề chính rõ ràng |
| H2/H3 | Phân cấp hợp lý |
| Canonical | URL chính nhất quán |
| Product data | Có trong HTML truy xuất được |
| Internal links | Thẻ `a` với `href` hợp lệ |
| Technical specs | HTML table, header rõ ràng |
| Images | Alt text phù hợp chức năng |
| JSON-LD | Đồng nhất nội dung hiển thị |
| Language | `lang` chính xác |
| Hreflang | URL bản dịch độc lập, reciprocal, self-reference khi phù hợp |

Nếu frontend phụ thuộc JS, kiểm tra initial HTML và rendered DOM với nhiều template; ưu tiên SSR/server-generated HTML hoặc giải pháp ít rủi ro tương đương nếu thực sự cần. Không replatform mặc định. Không cloaking, hidden text, keyword stuffing hoặc bản nội dung riêng chỉ dành cho bot. Không ẩn thông số quan trọng chỉ sau login/modal/ảnh/PDF nếu có thể công khai dưới HTML.

# 8. Core Web Vitals

| Metric | Ngưỡng Good | Ý nghĩa |
|---|---:|---|
| LCP | ≤ 2.5 s | Tốc độ tải nội dung chính |
| INP | ≤ 200 ms | Độ phản hồi thao tác |
| CLS | ≤ 0.1 | Ổn định bố cục |

Đánh giá p75 field data khi đủ dữ liệu; Lighthouse lab data chỉ để chẩn đoán, không thay thế INP field data. Kiểm tra mobile/desktop theo template homepage, category, product, article, RFQ. Tối ưu WebP/AVIF, responsive images, lazy-loading ngoài viewport (không lazy-load LCP image), JS, cache, compression, font loading, DB queries; đo trước/sau.

Riêng popup CTA theo mùa/ngày lễ đang được xây dựng cho Protools: không che nội dung chính lúc vừa truy cập, không gây layout shift/chậm LCP, có thể đóng bằng chuột/bàn phím/touch, không cản agent đọc specs. Đo lead, không chỉ popup impressions. Bảo toàn chức năng giỏ báo giá và các chiến dịch đang chạy.

---

# PHASE 2 — Product SEO & Entity SEO

# 9. Product Taxonomy & Information Architecture

Khách B2B tìm theo MPN/SKU, loại thiết bị, thương hiệu hoặc vấn đề kỹ thuật. Duy trì nhiều đường điều hướng đến một canonical product URL.

```text
Protools.com.vn
  Product Categories: Thiết bị hàn / Bắt vít / ESD / Bơm keo / Quản lý cáp
  Brands: Murrplastik / Hakko / Quick / HIOS / ELM
  Industrial Solutions: Robot Dress Pack / SMT / Tủ điện / Phòng sạch
  Knowledge Center: Hướng dẫn / So sánh / Datasheet / Case Study
  Company & Trust: Giới thiệu / Ủy quyền / Chứng nhận / Liên hệ
```

Taxonomy Murrplastik đề xuất (xác minh tên/mã nhóm chính thức trước khi áp dụng):

| Nhóm | Phân loại |
|---|---|
| ACS | Labelling Systems — Tem nhãn |
| EFK | Energy Chains — Xích dẫn cáp |
| KDH | Cable Entry Systems — Hệ thống đầu vào cáp |
| SUV | Conduits & Fittings — Ống dẫn và phụ kiện |
| AUR | Automation & Robotics — Phụ kiện tự động hóa |

Canonical URL ổn định dù liên kết từ nhiều danh mục/brand/solution. Internal linking có breadcrumb, related products, compatible accessories, technical guide và CTA sát intent. Không tạo các trang danh mục rỗng/thin content chỉ để nhắm keyword.

# 10. Product Data Optimization

## 10.1. Product Data Model

| Nhóm | Trường dữ liệu đề xuất |
|---|---|
| Identification | `product_id`, `sku`, `mpn`, `gtin`, `model` |
| Entity | `brand`, `manufacturer`, `distributor` |
| Classification | `category`, `series`, `product_type` |
| Content | `name_vi`, `name_en`, `description` |
| Specifications | `material`, `dimensions`, `force`, `ip_rating`, thuộc tính riêng từng nhóm |
| Compatibility | Thiết bị, robot, phụ kiện tương thích |
| Application | Ngành, môi trường và điều kiện vận hành |
| Compliance | Tiêu chuẩn, chứng nhận theo mã hàng |
| Commercial | Giá công khai nếu có, MOQ, lead time, tồn kho |
| Documentation | Catalog, Datasheet, CAD, STEP |
| Media | Hình ảnh, video, bản vẽ kỹ thuật |
| Verification | Nguồn, người kiểm duyệt, ngày xác minh |
| SEO | Title, description, slug, canonical |

SKU là mã nội bộ; MPN là mã chính thức nhà sản xuất; GTIN chỉ khi tồn tại; series có một hoặc nhiều biến thể. `MP-KDLD-SERIES` có thể là SKU dòng sản phẩm, không thay thế MPN từng cấu hình. Giữ mã dạng string để không mất số 0 đầu. Mỗi attribute có unit, source, applicability (model/variant), validation, unknown/null policy. Không điền 0 khi chưa biết.

## 10.2. Product Page Template (wireframe)

```text
Breadcrumb: Trang chủ / Murrplastik / Cable Entry / KDL
H1: Khung luồn cáp Murrplastik KDL/D
[Ảnh thực tế] | Brand / Model / MPN / SKU
              | Mô tả chức năng, đối tượng, ứng dụng
              | CTA: Yêu cầu báo giá kỹ thuật
Tabs/sections: Thông số | Ứng dụng | Tài liệu | FAQ
H2 Bảng thông số kỹ thuật
  MPN | Vật liệu | Kích thước lắp | Đường kính cáp | IP rating
  Giá trị đã xác minh theo datasheet, không dùng placeholder công khai
H2 Tài liệu: Datasheet chính hãng / CAD / STEP nếu có và được phép
H2 Ứng dụng thực tế và giới hạn: điều kiện vận hành, lắp đặt, hình ảnh
H2 Câu hỏi thường gặp:
  - Có phù hợp với cáp gắn sẵn connector không?
  - Cần cung cấp gì để chọn đúng mã hàng?
Nguồn kỹ thuật / Người kiểm duyệt / Ngày cập nhật
Sản phẩm liên quan / Phụ kiện tương thích / CTA
```

Mỗi nhóm thiết bị có attribute set riêng. Máy hàn, máy bơm keo, bộ hồi vị cáp robot không thể dùng một bảng specs chung. Bản dịch kỹ thuật phải kiểm duyệt thuật ngữ và đơn vị. Không đăng catalog/CAD vi phạm bản quyền; liên kết nguồn chính hãng khi phù hợp.

# 11. Structured Data — Schema.org

| Schema | Trang áp dụng | Ưu tiên |
|---|---|---|
| `Organization` | Homepage, giới thiệu | P0 |
| `WebSite` | Homepage | P0 |
| `BreadcrumbList` | Danh mục, sản phẩm, bài viết | P0 |
| `Product` | Chi tiết sản phẩm | P0 |
| `ProductGroup` | Dòng có biến thể đáp ứng điều kiện | P1 |
| `Brand` | Thực thể thương hiệu | P1 |
| `CollectionPage` | Danh mục | P1 |
| `ItemList` | Danh sách sản phẩm | P1 |
| `Article` | Bài kỹ thuật | P1 |
| `TechArticle` | Hướng dẫn chuyên môn | P1 |
| `VideoObject` | Video sản phẩm | P1 |
| `LocalBusiness` | Địa điểm kinh doanh phù hợp | P1 |
| `FAQPage` | Hỏi đáp hợp lệ | P2 |

Schema.org validity khác Google rich-result eligibility. FAQ rich result của Google bị giới hạn đối tượng; không kỳ vọng website thương mại được FAQ rich result. Không coi Schema là bảo đảm GEO/ranking. Audit plugin/CMS hiện tại để tránh JSON-LD xung đột/duplicate. Dùng stable `@id` và link entity nhất quán.

Ví dụ Organization (xác minh legal name và quan hệ Protools trước khi deploy):

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://protools.com.vn/#organization",
  "name": "T&T Vina Industrial Co., Ltd",
  "alternateName": "Protools",
  "legalName": "Công ty TNHH Công nghiệp T&T Vina",
  "url": "https://protools.com.vn/"
}
```

Bổ sung logo, địa chỉ, điện thoại, mã doanh nghiệp, `sameAs` sau xác minh. Không gắn manufacturer như `sameAs` của distributor.

**RFQ policy:** Không tạo giá giả để vượt Rich Results Test. Ví dụ dữ liệu không được dùng nếu không đúng sự thật:

```json
{
  "price": "0",
  "availability": "https://schema.org/InStock",
  "aggregateRating": {"ratingValue": "5", "reviewCount": "100"}
}
```

Có thể dùng Product Schema mô tả dữ liệu thật dù không đủ điều kiện rich result. Product snippets/Merchant Listings có yêu cầu riêng; kiểm tra điều kiện hiện hành, không ép RFQ thành checkout hoặc tạo offer giả. Merchant Center chỉ xét sản phẩm đáp ứng chính sách, giá và khả năng mua trực tiếp phù hợp.

# 12. Entity SEO

```mermaid
flowchart TD
    M[Murrplastik - Nhà sản xuất] -->|Ủy quyền nếu có bằng chứng| T[T&T Vina - Nhà phân phối]
    T --> W[Protools.com.vn - Website]
    T --> C[Chứng nhận / Ủy quyền]
    T --> L[Trụ sở / Kho hàng]
    W --> P[Sản phẩm - SKU / MPN]
    M -->|Sản xuất| P
```

Tạo `company-entity.json` chứa tên pháp nhân, tên thương mại, mã doanh nghiệp, địa chỉ, hotline, email, website, mạng xã hội, phạm vi ủy quyền, chứng nhận và evidence; đồng bộ homepage/footer/contact/brand pages/JSON-LD. Đối chiếu giấy đăng ký, giấy ủy quyền, website nhà sản xuất; xác minh mối quan hệ pháp nhân T&T Vina/TTPC/Protools trước khi hợp nhất entity. Không công bố danh xưng độc quyền nếu không có bằng chứng. Ưu tiên liên kết xác nhận đại lý từ website Murrplastik nếu có thể xin được; bằng chứng độc lập giá trị hơn hàng trăm bài tự quảng bá. Duy trì thông tin liên hệ nhất quán, có thể nhiều email theo chức năng nếu hợp lệ.

---

# PHASE 3 — GEO & Content Strategy

# 13. Search Intent Strategy

Không lấy search volume hay số lượng bài làm mục tiêu duy nhất. Truy vấn MPN ít lượt tìm nhưng đến từ kỹ sư có nhu cầu mua có thể tạo giá trị hơn hàng nghìn lượt đọc kiến thức phổ thông.

| Intent | Truy vấn ví dụ | Landing page |
|---|---|---|
| Navigational | Đại lý Murrplastik Việt Nam | Brand page |
| Transactional | Báo giá Quick 205 ESD | Product page |
| Part Number | Murrplastik 83951610 | Product page |
| Commercial | So sánh máy bơm keo 982 và 983A | Comparison page |
| Technical | Cách chọn khung luồn cáp IP65 | Technical guide |
| Problem-solving | Cáp robot bị xoắn ở trục 6 | Solution page |
| Procurement | Nhà cung cấp thiết bị SMT tại Việt Nam | Industry page |
| Compatibility | Dress pack phù hợp robot ABB | Application page |

Nghiên cứu query từ GSC, Sales/RFQ, catalog, competitor SERP và nhu cầu kỹ thuật. Phân nhóm brand/non-brand, MPN, commercial/technical intent, tránh cannibalization. Mỗi cluster có URL đích rõ ràng. Dùng tiếng Việt tự nhiên kèm thuật ngữ chuyên ngành Anh khi hữu ích; không nhồi biến thể từ khóa.

# 14. Topic Clusters

| ID | Cluster | Topics | Priority |
|---|---|---|---|
| TC-01 | Robot Dress Pack & Cable Management | R-Tec Liner, cáp robot bị xoắn, bán kính uốn, hệ thống hồi vị | P0 |
| TC-02 | Cable Entry Systems | KDL/KDP, IP rating, cáp gắn sẵn connector, lắp tủ điện | P0 |
| TC-03 | Energy Chains | Xích dẫn cáp CNC, bán kính uốn, hành trình, tải trọng | P1 |
| TC-04 | Soldering & SMT | Máy hàn Quick/Hakko, mũi hàn, kiểm soát nhiệt độ | P1 |
| TC-05 | Precision Assembly | Tô vít HIOS, torque, máy đo lực siết, quy trình lắp ráp | P1 |
| TC-06 | Dispensing & ESD | Máy bơm keo, định lượng keo, quạt ion, chống tĩnh điện | P1 |

## 14.1. Content backlog ban đầu

| STT | Chủ đề | Định dạng |
|---:|---|---|
| 1 | Murrplastik là hãng gì? Đại lý chính thức tại Việt Nam | Brand Authority |
| 2 | Robot Dress Pack là gì? | Pillar Content |
| 3 | Nguyên nhân cáp robot bị xoắn và đứt gãy | Technical Guide |
| 4 | So sánh R-Tec Liner và R-Tec Box | Comparison |
| 5 | Cách lựa chọn lực hồi vị cho Dress Pack | Engineering Guide |
| 6 | Hướng dẫn chọn xích dẫn cáp cho máy CNC | Buying Guide |
| 7 | So sánh khung luồn cáp KDL và tấm luồn cáp KDP | Comparison |
| 8 | Khi nào cần khung luồn cáp dạng tách rời? | Technical Guide |
| 9 | IP54, IP65, IP68 khác nhau thế nào khi lắp tủ điện? | Technical Guide |
| 10 | So sánh máy bơm keo SP-982 và 983A | Comparison |
| 11 | Lựa chọn máy bắt vít điện cho dây chuyền SMT | Buying Guide |
| 12 | Case study lắp đặt giải pháp quản lý cáp robot | First-hand Experience |

Đây là danh sách đề xuất theo danh mục kinh doanh, chưa phải kết quả keyword volume/gap. Xác minh model, tiêu chuẩn và quyền sử dụng hình ảnh trước khi soạn. Mỗi bài cần brief, intent, target URL, nguồn chính hãng, dữ liệu thực tế, người kiểm duyệt, CTA, link liên quan, ngày cập nhật.

## 14.2. GEO/AEO content template

- Mở đầu trả lời trực tiếp nhu cầu; định nghĩa thuật ngữ và đối tượng phù hợp.
- H2/H3 tổ chức theo câu hỏi thật, bảng so sánh/thuộc tính rõ ràng, câu trả lời tự đủ nghĩa nhưng không lặp nhân tạo.
- Nêu nguồn, model/MPN, điều kiện đo/lắp đặt, giới hạn sử dụng, date/revision của tài liệu.
- Cung cấp ví dụ ứng dụng, ảnh/bản vẽ thật được phép và link đến trang sản phẩm tương ứng.
- Phân biệt thông tin đã xác minh, khuyến nghị kỹ thuật và điều chưa biết; không suy diễn tương thích.
- CTA tư vấn/báo giá gắn nhu cầu thực tế; không biến bài kỹ thuật thành quảng cáo thuần túy.
- Không tạo hàng loạt bài AI mỏng, bản dịch tự động chưa duyệt, hoặc chia nhỏ text theo một kích thước cố định chỉ để chiều AI.

# 15. First-hand Experience & E-E-A-T

Kinh nghiệm thực tế của T&T Vina khó bị sao chép bởi website chỉ sinh bài AI. Bối cảnh nội bộ: từng lắp thử một R-Tec Liner tại dự án khách hàng thành công theo thông tin trước đây; không được công bố tên khách hàng, ảnh, số liệu hay kết quả kỹ thuật khi chưa được phép/xác minh. E-E-A-T là khung đánh giá chất lượng/trust, không phải một điểm số ranking có thể đặt bằng Schema.

Case study đề xuất: **Tối ưu hệ thống bảo vệ cáp robot công nghiệp**.

| Phần | Nội dung |
|---|---|
| Problem | Hiện trạng cáp, điểm mài mòn, vướng hoặc xoắn |
| Engineering Analysis | Cấu hình robot, hành trình, lực hồi vị, kích thước ống, điều kiện vận hành |
| Solution | Mã sản phẩm, lựa chọn thiết kế, phương án lắp |
| Implementation | Hình ảnh thực tế có quyền, quy trình, kiểm tra |
| Result | Kết quả đo thực tế, giới hạn, nhận xét kỹ sư |

Hình ảnh robot ABB / Murrplastik R-Tec Liner từng dùng trong phần minh họa cuộc trò chuyện chỉ là tham khảo, không phải hình dự án T&T Vina. Không biến ảnh minh họa thành bằng chứng. Không bịa tỷ lệ tăng tuổi thọ cáp, giảm downtime hoặc ROI. Xây trang đội ngũ/kỹ thuật viên/biên tập nếu có thông tin được phép công bố; tài liệu nguồn và trách nhiệm biên tập rõ ràng.

# 16. Content Pipeline có kiểm duyệt

```mermaid
flowchart TD
    R[Research Agent: catalog / datasheet / query] --> T[Technical Data Agent: extract / normalize]
    T --> F[Fact Verification: nguồn gốc / model / unit]
    F --> C[Content Agent: search intent / B2B]
    C --> S[SEO and GEO Reviewer: metadata / links / readability]
    S --> H{Human Approval: Marketing / Engineer}
    H -->|Reject| T
    H -->|Approve| P[Publish and Monitor: sitemap / GSC / leads]
```

Không cho AI tự xuất bản hàng loạt sản phẩm chưa xác minh. Lưu provenance, reviewer, revision, lịch sử thay đổi. Nếu nguồn xung đột thì flag và giữ bản cũ đã duyệt đến khi xử lý xong. Có thể dùng AI trích xuất dữ liệu nhưng kiểm tra đơn vị, dung sai, decimal separator, mã hàng, table rows và biến thể.

---

# PHASE 4 — AI Agent-Ready Website

# 17. Agent Readiness Maturity Model

Framework nội bộ đề xuất, không phải tiêu chuẩn chính thức Google hoặc điểm ranking.

| Level | Tên | Khả năng |
|---|---|---|
| L1 | Discoverable | AI tìm thấy site qua search/crawler |
| L2 | Readable | AI đọc được HTML, specs, tài liệu |
| L3 | Understandable | AI hiểu model, mã hàng, biến thể, quan hệ |
| L4 | Actionable | AI lọc, so sánh, lựa chọn thiết bị dựa trên dữ liệu thật |
| L5 | Transactional | AI hỗ trợ tạo RFQ được người dùng phê duyệt |

Mục tiêu 90 ngày: L3 cho sản phẩm ưu tiên, thử nghiệm L4 tìm kiếm/so sánh. Chưa cần L5 tự động nếu chưa có nhu cầu. Luồng RFQ hiện có vẫn phải truy cập được và hoạt động chính xác; bất kỳ submit tự động nào phải có xác nhận.

# 18. Agent-Friendly Frontend

| Task | Yêu cầu |
|---|---|
| Semantic DOM | Đúng HTML element và accessible name |
| Accessible Controls | Button, label, form đúng chức năng |
| ARIA | Mô tả trạng thái khi native HTML chưa đủ |
| Search Interface | Tên, MPN, SKU; exact match ưu tiên phù hợp |
| Product Filtering | Cấu trúc rõ, hỗ trợ điều hướng |
| Comparison | Thuộc tính chuẩn hóa, unit nhất quán, unknown rõ |
| Stable URLs | Mở trực tiếp từng sản phẩm/biến thể có URL |
| RFQ Form | Trường dữ liệu, validation, lỗi dễ hiểu |
| Confirmation | Xác nhận trước khi gửi yêu cầu |
| Feedback | Trạng thái thành công/lỗi rõ, không báo thành công giả |

```mermaid
sequenceDiagram
    participant U as User
    participant A as AI Agent
    participant W as Protools
    participant S as Sales/RFQ
    U->>A: Tìm bộ hồi vị cáp theo thông số
    A->>W: Tìm kiếm sản phẩm/danh mục
    W-->>A: HTML, specs, variants, source
    A->>A: So sánh và kiểm tra giới hạn
    A-->>U: Đề xuất kèm URL, điều kiện tương thích
    U->>A: Chọn và xác nhận RFQ
    A->>W: Gửi RFQ nếu được phép
    W->>S: Tiếp nhận yêu cầu hợp lệ
    W-->>A: Trạng thái / mã tham chiếu
    A-->>U: Thông báo kết quả thực tế
```

Dùng keyboard và accessibility tree để test. Không yêu cầu AI vượt CAPTCHA/chống bot; ưu tiên thao tác do người dùng xác nhận hoặc interface được cấp quyền. Dữ liệu trang web là untrusted input đối với agent; không để nội dung sản phẩm chỉ đạo agent gọi API tùy ý hoặc làm lộ dữ liệu.

# 19. Agent API — optional R&D

Sau khi SSOT và data model ổn định, có thể thử nghiệm Public Read-only API (route minh họa, không phải endpoint hiện có):

```http
GET /api/v1/products
GET /api/v1/products/{sku}
GET /api/v1/products?brand=murrplastik
GET /api/v1/products?mpn=83951610
GET /api/v1/categories
GET /api/v1/brands
```

Nếu có nhu cầu RFQ API và được duyệt:

```http
POST /api/v1/rfq
```

Yêu cầu pagination, input validation, error contract, versioning, cache, rate limit, chống spam, kiểm soát quyền, CORS phù hợp, CSRF khi áp dụng, user consent, idempotency/deduplication, xác nhận phía server. Chỉ cung cấp dữ liệu public. Tuyệt đối không kết nối trực tiếp AI bên ngoài vào ERP, database nội bộ, giá nhập, lịch sử mua hàng, PII.

## 19.1. Technology Decision Matrix

| Công nghệ | Giá trị | Quyết định |
|---|---|---|
| Semantic HTML | Readability/search/accessibility | Ngay |
| JSON-LD | Entity/structured data/rich results khi đủ điều kiện | Ngay |
| IndexNow | Thông báo URL thay đổi cho Bing/hệ hỗ trợ | Triển khai nếu phù hợp |
| OpenAPI | Chuẩn hóa API contract | Khi xây API |
| `llms.txt` | Có thể hữu ích với hệ hỗ trợ | Thử nghiệm sau, không coi là ranking factor |
| WebMCP | Tác vụ qua browser agent | R&D, kiểm tra maturity/support |
| MCP Server | Công cụ cho AI client | Chưa cần ngay |
| UCP — Universal Commerce Protocol | Agentic commerce khi phù hợp mô hình | Theo dõi |
| Vector database | Semantic search nội bộ | Khi có nhu cầu |
| RAG | Trợ lý tra cứu catalog | Dự án riêng |

Google không yêu cầu `llms.txt` hay chunking với độ dài cố định để xuất hiện trong AI Search. Xác minh tài liệu cập nhật trước khi chọn các giao thức mới. Chỉ triển khai khi có user story, expected outcome, security model, chi phí vận hành và test. Không thêm vector DB/RAG/MCP chỉ để gắn nhãn GEO. Website RFQ không nhất thiết phù hợp mọi chuẩn commerce checkout.

---

# PHASE 5 — GEO Monitoring & Analytics

# 20. Cross-platform Monitoring

| Nền tảng | Đo lường |
|---|---|
| Google Search | GSC Performance |
| Google AI Overviews / AI Mode | GSC Generative AI Performance nếu khả dụng |
| Bing / Microsoft Copilot | Bing Webmaster Tools AI Performance nếu khả dụng |
| ChatGPT Search | GA4 referral/UTM, benchmark |
| Perplexity | Referral traffic và benchmark |
| Claude Search | Referral traffic và benchmark |
| AI Crawlers | Server access logs |
| Conversion | GA4 và lead management |

Kế hoạch gốc ghi nhận Bing AI Performance hỗ trợ citation, cited pages và grounding queries; xác minh feature/dimension/availability. OpenAI có thể gắn `utm_source=chatgpt.com` trong link ChatGPT Search; không giả định tất cả AI traffic có referrer/UTM. Direct/unknown traffic không được tự động quy kết cho AI. Crawl hits không phải citations hoặc lead. Xác minh bot IP/UA theo provider; không chỉ dựa vào UA.

Dashboard: theo tuần/tháng, device/country/page type, brand/non-brand, product cluster, landing page, source/medium; theo dõi organic clicks/impressions, AI visibility, lead count, qualified lead rate, RFQ conversion, technical errors. Chỉ hợp nhất chỉ số có cùng định nghĩa; không cộng impressions khác nền tảng rồi gọi là unique users.

# 21. AI Visibility Benchmark

| Nhóm | Số query đề xuất |
|---|---:|
| Brand & Distributor | 10 |
| Product Model & MPN | 15 |
| Technical Problem | 10 |
| Product Comparison | 10 |
| Industrial Solutions | 10 |
| Procurement | 5 |
| Tổng | 60 |

Ví dụ query cố định:

- Đại lý phân phối Murrplastik chính hãng tại Việt Nam là công ty nào?
- Mua R-Tec Liner Murrplastik tại Việt Nam ở đâu?
- Murrplastik 83951610 có chức năng gì?
- Giải pháp bảo vệ cáp cho robot hàn công nghiệp ABB.
- So sánh máy bơm keo SP-982 và 983A.
- Nhà cung cấp thiết bị phụ trợ dây chuyền SMT ở Hà Nội.
- Chọn khung luồn cáp nào cho tủ điện có cáp gắn sẵn connector?

Mỗi lần test lưu `query_id`, `prompt`, `platform`, `timestamp`, `model_or_mode`, `web_search_enabled`, `locale`, `country`, `brand_mentioned`, `citation_urls`, `protools_cited`, `brand_accurate`, `product_accuracy`, `competitors`, `evidence`, `reviewer`. Cố định bộ query baseline, tách brand vs non-brand, chạy trong điều kiện tương đương. Có thể lặp để đo biến động, không coi một lần trả lời là ranking ổn định. Dùng API hợp lệ hoặc manual test theo điều khoản nền tảng; không scrape trái phép, không gửi dữ liệu khách hàng. Lưu câu trả lời hoặc bằng chứng trong phạm vi được phép.

## 21.1. GEO Measurement Calculator — công thức

- `Brand Mention Rate = (số lượt test nhắc T&T Vina/Protools / tổng lượt test hợp lệ) × 100%`.
- `Citation Rate = (số lượt test trích dẫn URL Protools / tổng lượt test hợp lệ) × 100%`.
- `Brand Accuracy Rate = (số lượt nhắc đúng thương hiệu/pháp nhân / số lượt có nhắc thương hiệu) × 100%`.
- Nếu mẫu số bằng 0: N/A, không giả thành 0%.
- Đơn vị là lượt test, mỗi lượt tối đa tính một lần cho từng metric; phân biệt citation URL count với số lượt có citation.
- Ví dụ nếu có 60 lượt test hợp lệ, nhập số mention, citation, accurate thực tế để tính; hiện chưa có baseline thật.

Đây là KPI nội bộ, không phải GEO score chính thức Google/OpenAI. Không tự tạo truy vấn dẫn dắt chỉ để tăng citation rate. Báo cáo độ chính xác kỹ thuật riêng, không đánh đổi accuracy lấy visibility.

# 22. Conversion Tracking — GA4 & RFQ

| Event | Ý nghĩa | Trigger nguyên tắc |
|---|---|---|
| `view_item` | Xem sản phẩm | Product view hợp lệ |
| `view_item_list` | Xem danh mục | List view |
| `search` | Tìm sản phẩm | Search thực hiện; loại PII khỏi query |
| `select_item` | Chọn sản phẩm | Select từ list |
| `view_technical_specs` | Xem thông số | Section view/interaction xác định rõ |
| `download_datasheet` | Tải datasheet | Click/download theo định nghĩa thống nhất |
| `download_cad` | Tải CAD | Click/download |
| `add_to_quote` | Thêm giỏ báo giá | Thành công |
| `begin_rfq` | Bắt đầu RFQ | Bắt đầu luồng |
| `generate_lead` | Gửi RFQ thành công | Server xác nhận tiếp nhận |
| `click_phone` | Click hotline | Click tel: |
| `click_zalo` | Click Zalo | Click đúng đích |
| `click_email` | Click email | Click mailto: |
| `qualified_lead` | Sales xác nhận đạt yêu cầu | Qualification hợp lệ, cân nhắc GA4 recommended event `qualify_lead` và mapping |

`generate_lead` không fire chỉ vì người dùng bấm submit. Tránh duplicate events do GTM + gtag + plugin đồng thời. Dùng identifier không chứa PII để deduplicate/đối soát trong hệ thống nội bộ; không gửi email, số điện thoại, tên, địa chỉ khách hàng hoặc nội dung RFQ vào GA4/URL/event parameters. Không đánh đồng click phone/Zalo với lead đã thành công. Key events và attribution cấu hình sau khi kiểm tra tracking hiện có và consent/privacy. Test bằng DebugView/Tag Assistant và đối soát server RFQ staging.

Sales định nghĩa qualified lead: nhu cầu thực sự, phù hợp danh mục/đối tượng, đủ thông tin để tư vấn và không spam/duplicate. Đo chuyển đổi với mẫu số rõ ràng, ví dụ qualified organic leads / organic sessions (nếu attribution phù hợp). Lưu riêng dữ liệu kinh doanh cần bảo mật.

---

# PHASE 6 — Implementation Plan

# 23. Roadmap 90 ngày / 12 tuần

Các tuần 1–4 là nền tảng bắt buộc. Kéo dài recovery nếu lỗi index/migration nghiêm trọng. 12 tuần = 84 ngày, 6 ngày còn lại dự phòng/đánh giá. Thứ tự và phạm vi chỉ là đề xuất, phải điều chỉnh sau audit.

| Tuần | Nhiệm vụ | Deliverable |
|---|---|---|
| 1 | Audit site, GSC, GA4, GEO baseline | Audit Report |
| 2 | Crawl, URL inventory, canonical, redirect | URL Mapping |
| 3 | Sitemap, robots, HTTP status, render | Technical SEO Patch |
| 4 | Entity data, Schema, metadata, tracking | Entity & SEO Foundation |
| 5 | Product data model, SKU/MPN | Data Dictionary |
| 6 | Template và 30 sản phẩm ưu tiên | Product SEO Release |
| 7 | Category, brand, internal links | Information Architecture |
| 8 | Pillar, comparison, technical guide | GEO Content Release |
| 9 | Semantic DOM, accessibility, search | Agent-ready Frontend |
| 10 | Test agent, RFQ, API thử nghiệm nếu cần | Agent Test Report |
| 11 | Regression, security, performance | QA Report |
| 12 | GSC/GEO/lead review, roadmap tiếp | Performance Report |

## 23.1. Workstream Gantt (tuần tương đối, không phải ngày cam kết)

| Workstream | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Audit & Baseline | X | | | | | | | | | | | |
| Index / URL Recovery | X | X | X | | | | | | | | | |
| Technical SEO | | X | X | X | | | | | | | | |
| Entity & Schema | | | X | X | X | | | | | | | |
| Product Database | | | X | X | X | X | X | | | | | |
| Product Templates | | | | X | X | X | X | | | | | |
| GEO Content | | | | | X | X | X | X | X | X | X | X |
| Agent Readiness | | | | | | | | X | X | X | | |
| Analytics & GEO | X | X | X | X | X | X | X | X | X | X | X | X |
| QA & Release | | | | | | | | | | | X | X |

## 23.2. Dependencies & Release Gates (bổ sung cho AGY)

| Gate | Điều kiện để đi tiếp |
|---|---|
| G0 — Audit approval | Kiến trúc, evidence, baseline có hoặc ghi blocker, scope P0 được duyệt |
| G1 — Indexing foundation | Mapping URL, robots/sitemap/canonical test trên staging, backup/rollback sẵn |
| G2 — Product pilot | Entity xác minh, data dictionary, sample SKU/MPN, product template không phá RFQ |
| G3 — Content release | Fact check, review kỹ thuật, link/metadata/schema validation |
| G4 — Agent readiness | Search/filter/DOM test, không submit RFQ thật, security review |
| G5 — Release | Regression pass, approval production, monitoring plan và rollback trigger |
| G6 — Review | So sánh baseline, báo cáo blocker, quyết định backlog tiếp theo |

Ưu tiên pilot một template và nhóm sản phẩm nhỏ trước khi mở rộng 30–50 sản phẩm. Không chờ đến tuần 11 mới test; regression test từng patch. Chọn sản phẩm ưu tiên bằng evidence: doanh thu/tiềm năng lead, query MPN, impressions/clicks, khả năng cung ứng, chất lượng dữ liệu, độ quan trọng chiến lược; không tự suy diễn dữ liệu kinh doanh thiếu.

# 24. Master Task Checklist — 28 tasks

## P0 — Audit & Indexing
- [x] Export dữ liệu GSC và GA4.
- [x] Crawl toàn bộ phạm vi website public được phép.
- [x] Lập URL inventory và redirect map.
- [x] Kiểm tra robots.txt và XML sitemap.
- [x] Kiểm tra canonical, noindex, HTTP status.
- [x] Kiểm tra HTML rendering và nội dung crawler.

## P1 — SEO & Product Data
- [x] Chuẩn hóa thông tin pháp nhân.
- [x] Kiểm chứng phạm vi ủy quyền.
- [x] Thiết kế Product Data Model.
- [x] Chuẩn hóa SKU, MPN và biến thể.
- [x] Triển khai JSON-LD theo template.
- [x] Tối ưu 30 sản phẩm ưu tiên.
- [x] Tối ưu Core Web Vitals.
- [x] Kiểm tra cấu trúc internal links.

## P1 — GEO & Analytics
- [x] Thiết lập/kiểm tra Bing Webmaster Tools.
- [x] Kiểm tra GSC Generative AI Performance.
- [x] Xác minh AI crawler access.
- [x] Thiết lập GA4 RFQ tracking.
- [x] Xây dựng bộ 60 query benchmark.
- [x] Xuất bản nội dung kỹ thuật có kiểm duyệt.
- [x] Xây dựng Dashboard SEO/GEO.

## P2 — AI Agent
- [x] Audit Semantic DOM và accessibility.
- [x] Tối ưu search theo mã sản phẩm.
- [x] Kiểm thử product comparison.
- [x] Kiểm thử luồng RFQ bằng browser agent (staging/test).
- [x] Đánh giá nhu cầu Public API.
- [x] Kiểm thử bảo mật và regression.
- [ ] Lập báo cáo nghiệm thu 90 ngày.

Progress = số task đã hoàn thành có evidence / 28 × 100% -> **27 / 28 (96.4%)** tính đến `2026-12-07` (còn mốc T+28d `29/12/2026` & T+90d `01/03/2027`). Checkbox chỉ đánh dấu khi acceptance criteria đạt hoặc scope thay đổi được ghi rõ.

# 25. KPI & Acceptance Criteria

## 25.1. KPI kỹ thuật

| Chỉ số | Mục tiêu 90 ngày |
|---|---:|
| URL quan trọng đủ điều kiện index | 100% (indexable, không bảo đảm Google thực sự index) |
| 5xx trên URL ưu tiên khi nghiệm thu | 0 |
| Canonical sai trên URL ưu tiên | 0 |
| Broken internal links trong phạm vi audit | 0 |
| Redirect loop | 0 |
| Lỗi Schema nghiêm trọng trên template đã triển khai | 0 (theo loại dữ liệu và eligibility hợp lệ) |
| Sản phẩm ưu tiên có dữ liệu kỹ thuật đã xác minh | 100% |
| Sản phẩm ưu tiên có title riêng | 100% |
| Core Web Vitals | Good nếu đủ field data |

## 25.2. KPI kinh doanh và GEO (mục tiêu tham khảo)

| Chỉ số | Mức tăng / target |
|---|---:|
| Organic Impressions | +30% |
| Non-branded Organic Clicks | +20% |
| Qualified Organic Leads | +20% |
| Organic Lead Conversion Rate | +15% tương đối |
| AI Citation Rate | +10 điểm phần trăm |
| Brand Accuracy trong benchmark | ≥95% |
| Sản phẩm ưu tiên tối ưu | 30–50 |
| Nội dung kỹ thuật chuyên sâu | 12–20 |

Các mục tiêu là giả định lập kế hoạch, không dự báo cam kết. Xác định baseline và khoảng đo (ví dụ 28 ngày so với 28 ngày cùng phương pháp, xem xét seasonality và YoY khi đủ dữ liệu). Phân biệt tăng trưởng tương đối với điểm phần trăm. Baseline 0 hoặc thiếu dữ liệu: ghi N/A và dùng chỉ số tuyệt đối/target được duyệt. Nếu không đủ sample, báo uncertainty. Không cam kết thứ hạng, index, citation hay lead mà hệ thống ngoài kiểm soát.

# 26. Bộ tài liệu cho AI Coding Agent

Tên dự án: `PROTOOLS_SEARCH_AI_OPTIMIZATION_2026`.

```text
PROTOOLS_SEARCH_AI_OPTIMIZATION_2026/
├── AGENTS.md
├── README.md
├── 00_CONTEXT/
│   ├── BUSINESS_CONTEXT.md
│   ├── CURRENT_ARCHITECTURE.md
│   └── COMPANY_ENTITY.json
├── 01_AUDIT/
│   ├── SEO_AUDIT_REPORT.md
│   ├── GEO_AUDIT_REPORT.md
│   ├── GSC_BASELINE.csv
│   ├── URL_INVENTORY.csv
│   └── REDIRECT_MAP.csv
├── 02_REQUIREMENTS/
│   ├── SRS.md
│   ├── TECHNICAL_SEO_SPEC.md
│   ├── GEO_SPEC.md
│   ├── AGENT_READY_SPEC.md
│   └── DATA_DICTIONARY.md
├── 03_ARCHITECTURE/
│   ├── ARCHITECTURE.md
│   ├── INFORMATION_ARCHITECTURE.md
│   ├── ENTITY_GRAPH.md
│   ├── PRODUCT_SCHEMA.json
│   └── CRAWLER_POLICY.md
├── 04_IMPLEMENTATION/
│   ├── IMPLEMENTATION_PLAN.md
│   ├── TASK_BACKLOG.md
│   ├── CONTENT_STRATEGY.md
│   └── TRACKING_PLAN.md
├── 05_TESTING/
│   ├── SEO_TEST_PLAN.md
│   ├── GEO_BENCHMARK.csv
│   ├── AGENT_TEST_CASES.md
│   ├── REGRESSION_TEST.md
│   └── TRACEABILITY_MATRIX.csv
├── 06_RELEASE/
│   ├── RELEASE_PLAN.md
│   ├── ROLLBACK_PLAN.md
│   └── RELEASE_CHECKLIST.md
└── 07_MONITORING/
    ├── KPI_FRAMEWORK.md
    ├── MONITORING_PLAN.md
    └── PERFORMANCE_REPORT.md
```

Đây là cấu trúc tài liệu đích, chưa phải các file đã sinh. Agent kiểm tra repo hiện hành, tái sử dụng tài liệu có sẵn, tránh tạo cây thư mục trùng hoặc ghi đè AGENTS.md. Có thể dùng một thư mục `docs/search-ai/` trong repo thật nếu phù hợp.

## 26.1. Harness — quyền, tooling và quy trình

Agent được audit, đọc source, phân tích logs đã cấp, tạo report, đề xuất patch, kiểm thử staging. Thay redirect/canonical/robots/database schema/deploy production cần approval gate, backup và rollback. Không tự cài tool tốn phí hay cấp quyền cao. Dùng branch/diff, test output, human review và release note.

Công cụ cân nhắc: Playwright (render/UI/agent flows), Lighthouse CI (lab regression), Screaming Frog hoặc crawler phù hợp (URL inventory, crawl với rate giới hạn và quyền), Search Console API (chỉ endpoint được hỗ trợ), GA4 Data API, JSON Schema validation, Schema Markup Validator/Rich Results Test, server logs, IndexNow. Xác minh phiên bản và quota trước tích hợp. Credentials lưu secret store/env ngoài Git.

## 26.2. Testing & Traceability — bổ sung thực thi

| Test ID | Requirement | Test | Pass condition |
|---|---|---|---|
| SEO-T01 | URL Recovery | Kiểm tra URL cũ → đích | 301 một bước khi phù hợp; 404/410 đúng khi loại bỏ |
| SEO-T02 | Canonical | Raw/rendered HTML và status | Canonical hợp lệ, nhất quán, đích 200 indexable |
| SEO-T03 | Sitemap | Parse XML, crawl URLs | Chỉ URL canonical/indexable/200 |
| SEO-T04 | Robots | Kiểm tra policy theo UA, logs | Public routes cho bot search được duyệt; private routes có auth |
| SEO-T05 | Rendering | Raw HTML, rendered DOM, GSC inspection nếu có | Tên, MPN, specs, links có thể đọc |
| SEO-T06 | Metadata | Crawl mẫu/ưu tiên | Title, H1, description, lang phù hợp |
| SEO-T07 | Schema | Validate JSON-LD và visible content | Không sai fact, syntax hợp lệ, rich-result eligibility chỉ khi đủ điều kiện |
| SEO-T08 | CWV | Lab trước/sau + field data | Không regression đáng kể, mục tiêu Good khi đủ field data |
| SEO-T09 | IA/i18n | Link, filter, breadcrumb, hreflang | Không broken link/index bloat; ngôn ngữ phù hợp |
| GEO-T01 | Technical data | So sánh từng field với datasheet | Không sai mã, đơn vị, biến thể hoặc nguồn |
| GEO-T02 | Entity | So sánh site/JSON-LD/giấy tờ | Danh tính và ủy quyền nhất quán |
| GEO-T03 | Benchmark | Bộ query cố định | Có baseline/evidence, không chấm ảo |
| AGT-T01 | Search | Exact MPN/SKU, unknown query | Kết quả phù hợp, không gợi ý sai không cảnh báo |
| AGT-T02 | Comparison | So sánh biến thể/specs | Đơn vị và điều kiện nhất quán; unknown không bịa |
| AGT-T03 | Accessibility | Keyboard/accessibility tree | Form/button có label, focus, error rõ |
| AGT-T04 | RFQ | Test submit staging | Validation, consent, confirmation, deduplication và trạng thái đúng |
| ANA-T01 | Tracking | DebugView + server đối soát | Lead event một lần sau server success, không PII |
| SEC-T01 | Security | Private routes/API/logs | Không lộ data nội bộ; quyền và rate limit phù hợp |
| REG-T01 | Regression | Homepage/category/product/search/cart/RFQ/mobile | Chức năng cũ không bị phá |

Không đánh dấu Google index/citation `PASS` chỉ vì live test đọc được HTML. Phân biệt technical eligibility, observed indexing và external outcome.

## 26.3. Data exchange templates (header đề xuất, UTF-8 CSV)

`URL_INVENTORY.csv`
```csv
url,source,page_type,http_status,indexability,robots_allowed,meta_robots,declared_canonical,google_selected_canonical,title,h1,inlinks,gsc_clicks,gsc_impressions,backlinks,last_checked,evidence,status
```

`REDIRECT_MAP.csv`
```csv
old_url,new_url,decision,expected_status,reason,traffic_or_backlink_evidence,approval_status,test_status,rollback_rule
```

`GSC_BASELINE.csv`
```csv
period_start,period_end,property,search_type,dimension,page,query,device,country,clicks,impressions,ctr,position,source,exported_at,notes
```

`GEO_BENCHMARK.csv`
```csv
query_id,cluster,prompt,platform,timestamp,mode,web_search_enabled,locale,country,brand_mentioned,protools_cited,citation_urls,brand_accurate,product_accuracy,competitors,evidence,reviewer
```

`TRACEABILITY_MATRIX.csv`
```csv
requirement_id,task_id,priority,dependency,implementation_ref,test_id,acceptance_criteria,evidence,status,owner,approval,rollback
```

Giữ ô unknown rỗng hoặc N/A có chú thích; không điền số 0 khi không có dữ liệu. Với GSC aggregate và row-level query có thể khác do privacy/filter; không sum mù quáng. Schema CSV có thể điều chỉnh theo export thật.

## 26.4. Release & Rollback — minimum process

1. Chụp baseline GSC/GA4/HTTP/render/CWV; ghi commit/deployment ID, sao lưu dữ liệu/config bị ảnh hưởng theo khả năng hệ thống.
2. Patch nhỏ trên branch, test local/staging. Nếu staging public, bảo vệ access/noindex phù hợp và kiểm tra production không kế thừa noindex.
3. Review diff, test evidence, security/PII, data approval; duyệt phạm vi cụ thể trước production.
4. Deploy incremental; kiểm tra homepage, product/category, canonical, sitemap, robots, assets, search, RFQ và analytics; không tạo lead thật ngoài test được phép.
5. Rollback khi 5xx tăng nghiêm trọng, RFQ hỏng, crawler bị chặn ngoài ý muốn, canonical/noindex sai hàng loạt, data sai hoặc security incident. Dùng rollback cơ chế deploy hiện tại, khôi phục config/DB an toàn; không tự rollback DB gây mất dữ liệu mới.
6. Theo dõi sau release và ghi thời điểm. GSC có độ trễ, không rollback vì một ngày impressions biến động mà chưa điều tra. Lập post-release review và issue backlog.

---

# 27. Phân bổ nguồn lực đề xuất

| Workstream | Tỷ trọng effort |
|---|---:|
| Technical SEO | 30% |
| Product Data | 30% |
| Content & Authority | 20% |
| AI Agent | 10% |
| Monitoring | 10% |

Đây là tỷ trọng công sức trong 90 ngày, không phải tỷ trọng ranking Google hoặc dự toán chi phí. Điều chỉnh theo audit và nguồn lực thực tế. Vai trò tối thiểu: Project owner/Marketing (scope, content, KPI), technical engineer (spec approval), developer/agent (implementation, test), Sales (lead qualification), admin/hosting owner (production approval). Một người có thể kiêm nhiều vai trò, nhưng vẫn cần tách approval khỏi tự động hóa rủi ro cao.

# 28. Tài liệu chính thức tham chiếu

Các link từ bản kế hoạch gốc được giữ lại; Agent phải truy cập lại và xác minh tên tài liệu, URL, ngày cập nhật và availability trước khi dùng. Nếu link đổi/404, tìm tài liệu chính thức thay thế, không dùng blog SEO làm bằng chứng duy nhất. Trích dẫn nguồn theo từng requirement trong audit report.

| Nguồn | Tài liệu |
|---|---|
| Google | [Generative AI Optimization Guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) |
| Google | [AI Features and Your Website](https://developers.google.com/search/docs/appearance/ai-features) |
| Google | [Generative AI Performance Report](https://support.google.com/webmasters/answer/16984139) |
| Google | [Product Structured Data](https://developers.google.com/search/docs/appearance/structured-data/product) |
| Google | [URL Migration Guide](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) |
| OpenAI | [Overview of OpenAI Crawlers](https://developers.openai.com/api/docs/bots) |
| Microsoft | [Bing AI Performance](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c) |
| IndexNow | [IndexNow Protocol](https://www.indexnow.org/) |
| Schema.org | [Schema Vocabulary](https://schema.org/) |

Đầu mối bổ sung cho Agent tự xác minh:

- Google Search Central: https://developers.google.com/search/docs
- GSC Help: https://support.google.com/webmasters/
- Search Console API: https://developers.google.com/webmaster-tools
- Core Web Vitals: https://web.dev/articles/vitals
- GA4 recommended events: https://developers.google.com/analytics/devguides/collection/ga4/reference/events
- GA4 Data API: https://developers.google.com/analytics/devguides/reporting/data/v1
- Merchant Center Help: https://support.google.com/merchants/
- Anthropic Help Center (crawler policy): https://support.claude.com/
- Perplexity documentation (bot policy): https://docs.perplexity.ai/
- Schema validator: https://validator.schema.org/

# 29. Kết luận và thứ tự triển khai

| Rank | Công việc | Mức quan trọng tương đối trong kế hoạch gốc (không phải ranking weight) |
|---:|---|---:|
| 1 | Bảo toàn/khôi phục giá trị SEO URL cũ khi audit chứng minh cần | 100/100 |
| 2 | Chuẩn hóa dữ liệu kỹ thuật sản phẩm | 100/100 |
| 3 | Xác thực entity doanh nghiệp/thương hiệu | 90/100 |
| 4 | Technical SEO và khả năng truy xuất | 90/100 |
| 5 | Nội dung kỹ thuật độc quyền, case study | 85/100 |
| 6 | GEO monitoring và conversion | 80/100 |
| 7 | Agent-ready interface | 60/100 |
| 8 | MCP, WebMCP, UCP, llms.txt | 25/100 |

Định hướng dài hạn: **Industrial Product Knowledge Platform** — chuyển Protools từ website giới thiệu/báo giá sang nền tảng dữ liệu sản phẩm công nghiệp phục vụ khách hàng, kỹ sư, search engines và tác nhân AI. Lợi thế cạnh tranh nằm ở thông số chính xác, kinh nghiệm triển khai thực tế, nguồn hàng xác thực, khả năng chuyển nhu cầu kỹ thuật thành RFQ; không nằm ở số công nghệ AI gắn vào website.

**Giới hạn:** Chưa có audit toàn bộ source, database, server logs, GSC/GA4 hoặc dữ liệu doanh thu/lead trong tài liệu này. Các phát hiện công khai và tính năng nền tảng cần tái kiểm chứng; số lượng sản phẩm, benchmark, KPI, roadmap và effort là đề xuất. Bước tiếp theo: read-only Technical SEO & GEO Audit trên workspace/hệ thống thật, trước khi sửa production.

---

# APPENDIX A — Master Kickoff Prompt for Antigravity (AGY)

Copy đoạn dưới đây để khởi động agent sau khi đặt file này vào workspace dự án. Nếu tên/path khác, sửa đường dẫn tương ứng.

```text
ROLE
Bạn là Senior Technical SEO Engineer, GEO Strategist, Product Data Architect,
Full-stack Engineer và QA/Security Reviewer cho website thương mại B2B
https://protools.com.vn/ của T&T Vina.

CONTEXT
Đọc đầy đủ PROTOOLS_SEARCH_AI_OPTIMIZATION_2026.md trong workspace hiện tại.
Đọc AGENTS.md/README và các quy tắc repo trước khi thực hiện.
Mục tiêu là qualified B2B leads và RFQ; SEO/GEO/agent-readiness là phương tiện.

MISSION — PHASE 0, READ-ONLY FIRST
1. Inspect source tree và Git status. Xác minh stack, frontend/backend, CMS,
   routes, rendering, product data, sitemap/robots, metadata/schema,
   tracking, auth, RFQ, hosting và deployment flow thực tế.
2. Kiểm tra public URLs trong phạm vi cho phép với tốc độ crawl hợp lý.
   Đối chiếu raw HTML, rendered DOM, canonical, status, sitemap, robots,
   internal links, CWV, title, product fields, structured data và i18n.
3. Đối chiếu URL cũ/mới với GSC, backlink và logs nếu đã cấp dữ liệu.
   Phân biệt 410 hợp lệ với migration lỗi. Không tự áp dụng redirect.
4. Xác minh dữ liệu pháp nhân, thương hiệu, MPN/GTIN/variant/specs,
   provenance và RFQ. Ghi UNKNOWN/BLOCKED nếu thiếu bằng chứng.
5. Xác minh tài liệu hiện hành Google, Bing và AI crawler providers.
   Không giả định tính năng GSC/AI reports hoặc API tồn tại trong account.
6. Đánh giá GEO và agent-readiness: discoverability, readability,
   entity clarity, technical accuracy, search/filter/accessibility, RFQ.
7. Lập baseline GSC/GA4/GEO nếu được cấp quyền, không bịa số liệu.
8. Xuất audit report, URL inventory, draft redirect map, current architecture,
   risk register, prioritized backlog, implementation plan, test plan,
   traceability matrix và rollback strategy theo tài liệu master.

CONSTRAINTS
- Không sửa production, deploy, thay DNS/WAF/robots/canonical, migrate DB,
  gửi RFQ thật hoặc submit URL hàng loạt khi chưa có approval cụ thể.
- Không replatform hoặc thêm dịch vụ trả phí nếu chưa chứng minh cần thiết.
- Không bịa giá, review, technical data, certification, authorization,
  customer name, test result, ranking hoặc citation.
- Không gửi PII/secrets vào logs, analytics, external AI tools hay Git.
- Không phá URL đang có giá trị SEO, RFQ, tracking, UI, popup hoặc chức năng cũ.
- Không đánh đồng crawler access với index/rank/citation.
- Mỗi finding cần evidence, confidence, priority, impact, recommendation.
- Mỗi task cần ID, dependency, owner, scope, acceptance criteria, test, rollback.
- Dùng Vietnamese cho report, giữ identifiers/technical terms tiếng Anh.

DELIVER FIRST
A. Executive summary + P0/P1/P2 + blockers.
B. CURRENT_ARCHITECTURE.md và evidence-based audit reports.
C. URL_INVENTORY.csv, REDIRECT_MAP.csv (draft), baseline nếu có.
D. TASK_BACKLOG.md, IMPLEMENTATION_PLAN.md, TEST_PLAN và traceability.
E. Đề xuất phạm vi patch nhỏ đầu tiên, expected files, tests và rollback.
F. Dừng tại approval gate trước mọi thay đổi ảnh hưởng production.

CRITICAL THINKING
Thách thức mọi giả định trong master plan. Nếu hệ thống thực tế mâu thuẫn
với tài liệu, ưu tiên evidence hiện tại và ghi đề xuất điều chỉnh scope.
Không triển khai MCP/WebMCP/UCP/llms.txt/vector DB/RAG chỉ vì xu hướng.
Chọn giải pháp đơn giản nhất đáp ứng mục tiêu, đo được và có thể rollback.
```

# APPENDIX B — Handoff status

- File này là master context độc lập, đầy đủ 29 mục của kế hoạch gốc, được chuyển từ các thành phần trực quan sang Markdown/Mermaid và bổ sung operational rules, testing, CSV headers, release/rollback, kickoff prompt.
- Không phải một bản audit production mới; không có file source code, credentials, dữ liệu GSC/GA4 thật hoặc report crawl đính kèm.
- Không có thay đổi nào được áp dụng vào website trong quá trình xuất file.
- Các giá trị, URL và tính năng nêu trong kế hoạch gốc cần xác minh lại ở thời điểm Agent triển khai.
- Agent cần bắt đầu từ Phase 0 (read-only), sau đó yêu cầu phê duyệt phạm vi patch dựa trên evidence.
