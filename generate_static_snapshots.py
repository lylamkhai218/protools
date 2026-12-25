import os
import json
import re
import unicodedata
import html as html_lib
from urllib.parse import quote, unquote, urlsplit, urlunsplit

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DIST_DIR = os.path.join(BASE_DIR, "dist")
INDEX_HTML_PATH = os.path.join(DIST_DIR, "index.html")
CATALOG_PATH = os.path.join(BASE_DIR, "public", "data", "catalog_index.json")
BASE_URL = "https://protools.com.vn"
COMPANY_NAME = "T&T VINA INDUSTRIAL CO., LTD"


def encode_url_path(url: str) -> str:
    if not url:
        return url
    parts = urlsplit(url)
    encoded_path = quote(unquote(parts.path), safe="/-_.~")
    return urlunsplit((parts.scheme, parts.netloc, encoded_path, parts.query, parts.fragment))


def apply_head_metadata(
    html_doc: str,
    title: str,
    desc: str,
    canonical: str,
    og_image: str = None,
    og_type: str = None,
    schema_obj: dict = None,
) -> str:
    e_title = html_lib.escape(title, quote=True)
    e_desc = html_lib.escape(desc, quote=True)
    e_canon = html_lib.escape(canonical, quote=True)
    html_doc = re.sub(r'<title>.*?</title>', lambda _: f'<title>{html_lib.escape(title)}</title>', html_doc, flags=re.DOTALL)
    html_doc = re.sub(r'<meta name="description" content=".*?" />', lambda _: f'<meta name="description" content="{e_desc}" />', html_doc)
    html_doc = re.sub(r'<link rel="canonical" href=".*?" />', lambda _: f'<link rel="canonical" href="{e_canon}" />', html_doc)
    html_doc = re.sub(r'<meta property="og:url" content=".*?" />', lambda _: f'<meta property="og:url" content="{e_canon}" />', html_doc)
    html_doc = re.sub(r'<meta property="og:title" content=".*?" />', lambda _: f'<meta property="og:title" content="{e_title}" />', html_doc)
    html_doc = re.sub(r'<meta property="og:description" content=".*?" />', lambda _: f'<meta property="og:description" content="{e_desc}" />', html_doc)
    html_doc = re.sub(r'<meta name="twitter:title" content=".*?" />', lambda _: f'<meta name="twitter:title" content="{e_title}" />', html_doc)
    html_doc = re.sub(r'<meta name="twitter:description" content=".*?" />', lambda _: f'<meta name="twitter:description" content="{e_desc}" />', html_doc)
    if og_type:
        e_type = html_lib.escape(og_type, quote=True)
        html_doc = re.sub(r'<meta property="og:type" content=".*?" />', lambda _: f'<meta property="og:type" content="{e_type}" />', html_doc)
    if og_image:
        e_img = html_lib.escape(og_image, quote=True)
        html_doc = re.sub(r'<meta property="og:image" content=".*?" />', lambda _: f'<meta property="og:image" content="{e_img}" />', html_doc)
        html_doc = re.sub(r'<meta name="twitter:image" content=".*?" />', lambda _: f'<meta name="twitter:image" content="{e_img}" />', html_doc)
    if schema_obj:
        schema_json = json.dumps(schema_obj, ensure_ascii=False)
        html_doc = html_doc.replace('</head>', f'<script id="protools-static-seo-schema" type="application/ld+json">{schema_json}</script>\n</head>')
    return html_doc

def to_slug(text: str) -> str:
    if not text:
        return ""
    text = text.lower()
    text = unicodedata.normalize('NFD', text)
    text = ''.join(c for c in text if unicodedata.category(c) != 'Mn')
    text = text.replace('đ', 'd').replace('Đ', 'd')
    text = re.sub(r'[^a-z0-9\s-]', ' ', text)
    text = re.sub(r'\s+', '-', text.strip())
    text = re.sub(r'-+', '-', text)
    return text

def create_product_slug(name: str, sku: str) -> str:
    name_slug = to_slug(name or 'san-pham')
    sku_slug = to_slug(sku or '')
    if not sku_slug:
        return name_slug
    if name_slug.endswith(sku_slug):
        return name_slug
    return f"{name_slug}-{sku_slug}"

def generate_snapshots():
    print("=" * 65)
    print("PROTOOLS STATIC SEO SNAPSHOT PRE-RENDERING ENGINE (V3 AI-CITABLE)")
    print(f"Template: {INDEX_HTML_PATH}")
    print("=" * 65)

    if not os.path.exists(INDEX_HTML_PATH):
        print(f"[ERROR] {INDEX_HTML_PATH} not found. Run 'pnpm build' first!")
        return

    with open(INDEX_HTML_PATH, "r", encoding="utf-8") as f:
        template = f.read()

    categories = [
        {"slug": "thiet-bi-han", "name": "Thiết Bị Hàn Công Nghiệp & Trạm Hàn ESD", "desc": "Trạm hàn Hakko, Quick, mũi hàn chính hãng chịu nhiệt độ cao, chống tĩnh điện ESD cho nhà máy điện tử."},
        {"slug": "dung-cu-bom-keo", "name": "Dụng Cụ & Robot Bơm Keo Tự Động", "desc": "Máy bơm keo chính xác, van định lượng, kim tra keo và hệ thống robot bơm keo 3 trục 4 trục tự động."},
        {"slug": "may-cat-bang-dinh-tu-dong", "name": "Máy Cắt Băng Dính & Tách Tem Tự Động", "desc": "Máy cắt băng keo cuộn tự động ZCUT, RT-3000, máy bóc tách nhãn dán barcode tự động tốc độ cao."},
        {"slug": "may-bat-vit-nha-vit", "name": "Máy Bắt Vít Tự Động & Dụng Cụ Siết Lực", "desc": "Tô vít điện Hios, máy cấp vít tự động, đầu vặn siết lực điều chỉnh kiểm soát mô-men xoắn."},
        {"slug": "thiet-bi-kiem-tra", "name": "Thiết Bị Đo Lường & Kiểm Tra Kỹ Thuật", "desc": "Kính hiển vi soi nổi công nghiệp, máy đo lực căng, đồng hồ vạn năng kiểm tra bo mạch."},
        {"slug": "camera-kinh-soi-cong-nghiep", "name": "Kính Hiển Vi Soi Nổi & Camera Công Nghiệp", "desc": "Kính hiển vi quang học độ phóng đại lớn, camera HDMI phân tích khuyết tật mối hàn SMT."},
        {"slug": "dung-cu-chong-tinh-dien", "name": "Vật Tư Phòng Sạch & Dụng Cụ Chống Tĩnh Điện ESD", "desc": "Thảm cao su chống tĩnh điện, quạt khử ion, dây đeo cổ tay, nhíp chống tĩnh điện phòng sạch."},
        {"slug": "thiet-bi-dong-goi-tu-dong", "name": "Thiết Bị Đóng Gói & Dán Thùng Tự Động", "desc": "Máy quấn màng pallet, máy dán băng dính thùng carton, dụng cụ đóng đai kiện hàng."},
        {"slug": "thiet-bi-tu-dong-hoa", "name": "Linh Kiện & Thiết Bị Tự Động Hóa", "desc": "Cảm biến quang, cảm biến từ, rơ-le bán dẫn, bộ điều khiển PLC phục vụ dây chuyền tự động."},
        {"slug": "xi-lanh-khi-nen", "name": "Xi Lanh & Thiết Bị Chấp Hành Khí Nén", "desc": "Xi lanh khí nén SMC, Airtac, Festo chính hãng tiêu chuẩn ISO, hành trình chuẩn xác."},
        {"slug": "khi-nen-phu-kien", "name": "Cút Nối, Van Điện Từ & Khớp Nối Khí Nén", "desc": "Đầu nối nhanh khí nén, ống khí polyurethane (PU), van điện từ 5/2, 3/2, bộ lọc khí đôi."},
        {"slug": "bu-long-oc-vit", "name": "Bu Lông, Ốc Vít & Cơ Khí Liên Kết", "desc": "Bu lông lục giác chìm, đai ốc, vít bake, chốt định vị thép không gỉ inox 304, thép cấp bền 8.8, 10.9, 12.9."},
        {"slug": "bang-tai-day-curoa", "name": "Băng Tải PVC & Dây Truyền Động Curoa", "desc": "Dây băng tải PVC xanh, dây curoa răng truyền động công nghiệp chống trượt chịu tải lớn."},
        {"slug": "linh-kien-thiet-bi", "name": "Linh Kiện & Phụ Kiện Thiết Bị Công Nghiệp", "desc": "Vật tư tiêu hao, phụ tùng thay thế định kỳ cho xưởng lắp ráp và chế tạo cơ khí."},
        {"slug": "murrplastik", "name": "Thiết Bị Quản Lý Cáp & Tự Động Hóa Murrplastik (Đức)", "desc": "Đại lý ủy quyền Murrplastik Systemtechnik GmbH: tem nhãn ACS, xích dẫn cáp EFK, khung/tấm luồn cáp KDL/KDP, ống dẫn SUV và dresspack robot AUR."}
    ]

    # Load catalog products
    products = []
    if os.path.exists(CATALOG_PATH):
        with open(CATALOG_PATH, "r", encoding="utf-8") as f:
            products = json.load(f)
    total_variants = sum(len(p.get("variants") or []) for p in products)

    # 1. PRE-RENDER HOMEPAGE (dist/index.html)
    print("Generating Homepage App Shell & SEO Semantic Snapshot...")
    home_cat_links = "\n".join([f'<li><a href="/danh-muc/{c["slug"]}/">{c["name"]}</a> - {c["desc"]}</li>' for c in categories])
    home_featured_prods = "\n".join([
        f'<li><a href="/san-pham/{create_product_slug(p.get("name",""), p.get("sku",""))}/">{html_lib.escape(p.get("name",""))} ({html_lib.escape(p.get("sku",""))})</a> - {html_lib.escape(p.get("brand","T&T Vina"))}</li>'
        for p in products[:15]
    ])
    all_catalog_prods_html = "\n".join([
        f'<li><a href="/san-pham/{create_product_slug(p.get("name",""), p.get("sku",""))}/">{html_lib.escape(p.get("name",""))} ({html_lib.escape(p.get("sku",""))})</a> - {html_lib.escape(p.get("brand","T&T Vina"))}</li>'
        for p in products
    ])

    home_body = f"""
    <div id="root">
      <h1 style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">T&amp;T Vina Industrial (Protools) - Thiết Bị Công Nghiệp, Robot Dresspack &amp; Tự Động Hóa</h1>
    </div>

    <!-- SEO & AI SEARCH SEMANTIC DOSSIER (Zero Flashing - 100% Crawlable) -->
    <noscript>
      <div class="protools-semantic-dossier" style="padding: 24px; max-width: 1200px; margin: 0 auto; font-family: sans-serif; line-height: 1.6; color: #334155;">
        <header style="margin-bottom: 24px;">
          <h2 style="font-size: 22px; font-weight: bold; color: #0f172a;">T&amp;T VINA INDUSTRIAL CO., LTD | Thiết Bị Công Nghiệp &amp; Tự Động Hóa (Protools)</h2>
          <p style="color: #64748b;">Nhà phân phối thiết bị công nghiệp, robot tự động hóa, vật tư phòng sạch ESD, đại lý ủy quyền Murrplastik Đức, phân phối trạm hàn Hakko, Quick, máy bắt vít Hios tại Việt Nam.</p>
          <div style="background: #ecfdf5; border-left: 4px solid #10b981; padding: 12px 16px; margin: 16px 0; border-radius: 4px; color: #065f46; font-size: 14px;">
            <p><strong>Protools.com.vn</strong> là nền tảng phân phối thiết bị công nghiệp B2B của <strong>T&amp;T Vina Industrial</strong>, đại lý ủy quyền chính thức của Murrplastik Systemtechnik GmbH (Đức) và phân phối thiết bị chính hãng Hakko, HIOS, Quick tại Việt Nam. Catalog công khai niêm yết {len(products)} dòng thiết bị ({total_variants} mã biến thể) gồm hệ thống quản lý cáp robot, máy siết lực, trạm hàn ESD và vật tư phòng sạch kèm chứng từ nguồn gốc và giao hàng nhanh cho nhà máy công nghiệp.</p>
          </div>
        </header>

        <section style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
          <h3 style="font-size: 18px; font-weight: bold; color: #0f172a;">Về Công Ty TNHH Công Nghiệp T&amp;T Vina (Protools Việt Nam)</h3>
          <p style="font-size: 14px; color: #475569;"><strong>Công ty TNHH Công nghiệp T&amp;T Vina</strong> (tên quốc tế: <em>T&amp;T Vina Industrial Co., Ltd</em>, sở hữu nền tảng thương mại kỹ thuật <strong>Protools.com.vn</strong>) hoạt động theo mã số thuế <strong>1001183742</strong> (cấp ngày <strong>19/02/2019</strong>, trụ sở tại Hưng Yên). T&amp;T Vina phân phối thiết bị công nghiệp, dụng cụ phòng sạch ESD và giải pháp tự động hóa nhà xưởng tại Việt Nam.</p>
          <h4 style="font-size: 16px; font-weight: bold; margin-top: 12px;">Đại Lý Ủy Quyền &amp; Thương Hiệu Phân Phối Chính Hãng</h4>
          <ul style="font-size: 14px; color: #475569; padding-left: 20px;">
            <li><strong>Murrplastik Systemtechnik GmbH (CHLB Đức) - Đại lý ủy quyền chính thức</strong>: Phân phối hệ thống bảo vệ cáp robot (Robotic Dress Pack R-Tec Liner), xích dẫn cáp kéo trượt, khung/tấm luồn cáp KDL/KDP, tem nhãn ACS và ống luồn cáp SUV.</li>
            <li><strong>Hakko &amp; Quick Electronic (Phân phối chính hãng)</strong>: Trạm hàn thiếc ESD công suất cao (Quick 205 150W, Hakko FX-888D), mũi hàn và bể hàn nhúng nhiệt độ ổn định.</li>
            <li><strong>HIOS Inc. (Phân phối chính hãng)</strong>: Tô vít điện siết lực chính xác (CL-4000, CL-3000, BL-5000) và máy đo lực siết HP-10/HP-100.</li>
            <li><strong>Zcut &amp; ELM (Phân phối chính hãng)</strong>: Máy cắt băng dính tự động Zcut-9, RT-7000 và máy tách tem nhãn barcode.</li>
          </ul>
        </section>

        <section style="margin-bottom: 24px;">
          <h3 style="font-size: 18px; font-weight: bold; color: #0f172a; margin-bottom: 12px;">Thông Số Kỹ Thuật Bộ Hồi Vị Cáp Dresspack Robot Murrplastik R-Tec Liner</h3>
          <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%; font-size: 14px; border-color: #cbd5e1;">
            <thead>
              <tr style="background-color: #f1f5f9;">
                <th scope="col" style="text-align: left;">Thông số kỹ thuật</th>
                <th scope="col" style="text-align: left;">Quy chuẩn / Giá trị đo</th>
                <th scope="col" style="text-align: left;">Ứng dụng thực tế</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Vật liệu ống luồn cáp</strong></td>
                <td>Polyamide biến tính đặc biệt (Mod. Polyamide PA 12)</td>
                <td>Chịu dầu mỡ công nghiệp, tia lửa hàn xói mòn và hóa chất tẩy rửa</td>
              </tr>
              <tr>
                <td><strong>Hành trình hồi vị lò xo</strong></td>
                <td>350 mm / 400 mm / 600 mm tích hợp trong thân hộp kín</td>
                <td>Triệt tiêu hiện tượng văng võng cáp khi robot vặn xoắn trục 5 và 6</td>
              </tr>
              <tr>
                <td><strong>Độ bền chu kỳ thử nghiệm</strong></td>
                <td>&gt; 17.700.000 chu kỳ uốn mỏi (219 ngày kiểm thử phòng lab Murrplastik)</td>
                <td>Độ bền vượt trội gấp 3 lần so với giải pháp treo cáp bằng lò xo cơ học hở</td>
              </tr>
              <tr>
                <td><strong>Cấp chống cháy tiêu chuẩn</strong></td>
                <td>UL 94: V2 tự dập tắt / Không sinh khí Halogen độc hại</td>
                <td>Đạt tiêu chuẩn an toàn PCCC nhà máy lắp ráp ô tô FDI</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section style="background: #f1f5f9; padding: 16px; border-radius: 6px;">
          <h3 style="font-size: 16px; font-weight: bold; color: #0f172a;">Thông Tin Liên Hệ &amp; Hệ Thống Kho Hàng T&amp;T VINA</h3>
          <p style="font-size: 14px; color: #475569;"><strong>Kho Hà Nội:</strong> Số 11/68/467 Lĩnh Nam, Phường Vĩnh Hưng, Quận Hoàng Mai, Hà Nội (Tọa độ GPS: 20.982887, 105.881468).</p>
          <p style="font-size: 14px; color: #475569;"><strong>Trụ sở &amp; Kho Logistics Hưng Yên:</strong> Thôn Trà Hồi, Xã Thái Thụy, Tỉnh Hưng Yên (cách KCN Liên Hà Thái 1km).</p>
          <p style="font-size: 14px; color: #475569;"><strong>Hotline kỹ thuật &amp; Báo giá:</strong> 0915.168.824 | <strong>Email:</strong> info@t2tvina.com</p>
        </section>

        <section style="margin-top: 24px;">
          <h3 style="font-size: 16px; font-weight: bold; color: #0f172a;">Cổng Danh Mục &amp; Công Cụ Cấu Hình Kỹ Thuật</h3>
          <ul style="font-size: 14px; padding-left: 20px;">
            <li><a href="/san-pham/">Toàn Bộ Danh Mục Sản Phẩm (122+ Thiết Bị)</a></li>
            <li><a href="/robot-dresspack/">Cấu Hình Robot Dresspack 3D CAD Murrplastik</a></li>
            <li><a href="/xich-nhua/">Cấu Hình Xích Nhựa Dẫn Cáp 2D CAD &amp; OrderKey (41 Dòng Murrplastik)</a></li>
            <li><a href="/kdl/">Cấu Hình Khung Luồn Cáp Có Đầu Cắm KDL 2D CAD</a></li>
            <li><a href="/kdp/">Cấu Hình Tấm Màng Luồn Cáp KDP On-Demand</a></li>
            <li><a href="/murrplastik/">Đại Lý Ủy Quyền Murrplastik Đức Tại Việt Nam</a></li>
            <li><a href="/tai-lieu/">Trung Tâm Tài Liệu Kỹ Thuật &amp; Catalog</a></li>
            <li><a href="/gio-bao-gia/">Giỏ Báo Giá B2B</a> | <a href="/lien-he/">Liên Hệ T&amp;T Vina</a></li>
          </ul>
          <h4 style="font-size: 15px; font-weight: bold; margin-top: 12px;">15 Chuyên Mục Thiết Bị Công Nghiệp</h4>
          <ul style="font-size: 14px; padding-left: 20px;">
            {home_cat_links}
          </ul>
          <h4 style="font-size: 15px; font-weight: bold; margin-top: 12px;">Sản Phẩm Tiêu Biểu</h4>
          <ul style="font-size: 14px; padding-left: 20px;">
            {home_featured_prods}
          </ul>
        </section>
      </div>
    </noscript>
    """
    home_faq_schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": f"{BASE_URL}/#faq",
        "mainEntity": [
            {
                "@type": "Question",
                "name": "T&T Vina (Protools.com.vn) có phải đại lý phân phối ủy quyền Murrplastik tại Việt Nam không?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Có. Công ty TNHH Công nghiệp T&T Vina (MST: 1001183742, vận hành cổng Protools.com.vn) là đại lý phân phối ủy quyền chính thức của Murrplastik Systemtechnik GmbH (Đức) tại Việt Nam, cung cấp xích dẫn cáp, bộ hồi vị cáp robot R-Tec Liner, khung luồn cáp KDL/KDP với đầy đủ CO/CQ và hóa đơn VAT."
                }
            },
            {
                "@type": "Question",
                "name": "Thời gian báo giá B2B và giao hàng cho nhà máy khu vực miền Bắc mất bao lâu?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Đội ngũ kỹ sư T&T Vina phản hồi báo giá BOM trong 15-30 phút. Hàng có sẵn tại kho Hà Nội (467 Lĩnh Nam) và kho Hưng Yên (gần KCN Liên Hà Thái) được giao trong ngày hoặc tối đa 24 giờ tới các KCN tại Hà Nội, Hưng Yên, Bắc Ninh, Bắc Giang, Hải Phòng, Vĩnh Phúc, Hải Dương, Thái Nguyên."
                }
            },
            {
                "@type": "Question",
                "name": "Protools hỗ trợ cấu hình CAD 2D/3D cho phụ kiện Murrplastik như thế nào?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Kỹ sư có thể sử dụng trực tiếp 4 công cụ cấu hình trực tuyến trên Protools.com.vn: Cấu hình Xích nhựa dẫn cáp 2D CAD & OrderKey 41 dòng (/xich-nhua/), Robot Dresspack 3D CAD (/robot-dresspack/), Khung luồn cáp có đầu cắm KDL 2D CAD (/kdl/), và Tấm màng luồn cáp KDP On-Demand (/kdp/) để bóc tách mã vật tư và tải bản vẽ kỹ thuật."
                }
            }
        ]
    }
    home_html = template.replace('<div id="root"></div>', home_body.strip())
    home_html = home_html.replace(
        '</head>',
        f'<script id="protools-static-faq-schema" type="application/ld+json">{json.dumps(home_faq_schema, ensure_ascii=False)}</script>\n</head>'
    )
    with open(INDEX_HTML_PATH, "w", encoding="utf-8") as f:
        f.write(home_html)
    print("Homepage snapshot updated successfully.")

    # 2. PRE-RENDER CATALOG ROOT (/san-pham & /san-pham/)
    print("Generating Catalog Overview Snapshot (/san-pham)...")
    catalog_dir = os.path.join(DIST_DIR, "san-pham")
    os.makedirs(catalog_dir, exist_ok=True)
    catalog_file = os.path.join(catalog_dir, "index.html")

    catalog_title = "Danh Mục Thiết Bị Công Nghiệp & Tự Động Hóa | T&T VINA Industrial"
    catalog_desc = f"Tra cứu {len(products)} dòng thiết bị công nghiệp ({total_variants} biến thể) chính hãng Murrplastik Đức, Hakko, Quick, Hios, robot bơm keo, máy bắt vít tự động sẵn hàng tại Hà Nội & Hưng Yên."
    catalog_canonical = f"{BASE_URL}/san-pham/"

    catalog_body = f"""
    <div id="root"></div>
    <noscript>
      <header class="p-6 bg-slate-900 text-white">
        <nav class="text-xs text-slate-400 mb-2"><a href="/" class="hover:underline">Trang chủ</a> &gt; <span>Sản phẩm</span></nav>
        <h1 class="text-2xl font-bold">Danh Mục Thiết Bị Công Nghiệp & Giải Pháp Tự Động Hóa</h1>
        <p class="mt-2 text-slate-300">{catalog_desc}</p>
        
        <!-- DIRECT ANSWER BLOCK (40-60 WORDS FOR AI CITATION) -->
        <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
          <p>
            Danh mục thiết bị công nghiệp Protools cung cấp 15 nhóm sản phẩm chính ngạch: hệ thống quản lý cáp robot, trạm hàn ESD, máy siết lực tự động, máy bơm keo, khí nén và bu lông inox DIN tiêu chuẩn. Toàn bộ thiết bị đều có sẵn bản vẽ kỹ thuật CAD/STP, chứng chỉ xuất xứ CO/CQ và được bảo hành chính hãng từ 12 đến 24 tháng.
          </p>
        </div>
      </header>
      <main class="max-w-7xl mx-auto p-6 space-y-6">
        <section>
          <h2 class="text-xl font-bold text-slate-900 mb-4">Các Chuyên Mục Phân Phối Chính Hãng</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {"".join([f'<div class="p-4 border rounded hover:border-blue-500"><h3 class="font-bold"><a href="/danh-muc/{c["slug"]}/" class="text-blue-700 hover:underline">{c["name"]}</a></h3><p class="text-xs text-slate-600 mt-1">{c["desc"]}</p></div>' for c in categories])}
          </div>
        </section>
        <section>
          <h2 class="text-xl font-bold text-slate-900 mb-4">Công Cụ Cấu Hình CAD & Cổng Kỹ Thuật</h2>
          <ul class="flex flex-wrap gap-4 text-sm text-blue-700 underline">
            <li><a href="/robot-dresspack/">Cấu hình Robot Dresspack 3D CAD</a></li>
            <li><a href="/xich-nhua/">Cấu hình Xích Nhựa Dẫn Cáp 2D CAD &amp; OrderKey</a></li>
            <li><a href="/kdl/">Cấu hình Khung Luồn Cáp KDL 2D CAD</a></li>
            <li><a href="/kdp/">Cấu hình Tấm Màng KDP On-Demand</a></li>
            <li><a href="/murrplastik/">Đại Lý Ủy Quyền Murrplastik Đức</a></li>
            <li><a href="/tai-lieu/">Trung Tâm Tài Liệu Kỹ Thuật</a></li>
          </ul>
        </section>
        <section>
          <h2 class="text-xl font-bold text-slate-900 mb-4">Toàn Bộ Danh Mục Sản Phẩm ({len(products)} Mã Thiết Bị)</h2>
          <ul class="space-y-2">
            {all_catalog_prods_html}
          </ul>
        </section>
      </main>
    </noscript>
    """
    catalog_schema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Trang chủ", "item": f"{BASE_URL}/"},
            {"@type": "ListItem", "position": 2, "name": "Sản phẩm", "item": catalog_canonical},
        ],
    }
    cat_html = apply_head_metadata(template, catalog_title, catalog_desc, catalog_canonical, schema_obj=catalog_schema)
    cat_html = cat_html.replace('<div id="root"></div>', catalog_body.strip())
    with open(catalog_file, "w", encoding="utf-8") as f:
        f.write(cat_html)
    print("Generated /san-pham/index.html (fixes 403 Forbidden).")

    # 3. PRE-RENDER CATEGORIES
    for cat in categories:
        cat_dir = os.path.join(DIST_DIR, "danh-muc", cat["slug"])
        os.makedirs(cat_dir, exist_ok=True)
        cat_file = os.path.join(cat_dir, "index.html")

        cat_title = f"{cat['name']} Chính Hãng | Báo Giá & Thông Số Kỹ Thuật - T&T VINA"
        cat_desc = f"Danh mục {cat['name']} phân phối chính hãng bởi T&T Vina Industrial. Đầy đủ giấy tờ chứng nhận hợp pháp, bảng báo giá B2B số lượng lớn, giao hàng nhanh 24h."
        cat_canonical = f"{BASE_URL}/danh-muc/{cat['slug']}/"

        # Find matching products by canonical categorySlug (never fall back to unrelated products)
        matching_prods = [
            p for p in products
            if p.get("categorySlug") == cat["slug"]
            or (cat["slug"] == "murrplastik" and "murrplastik" in (p.get("brand", "") + " " + p.get("name", "")).lower())
        ]

        murr_taxonomy_html = ""
        if cat["slug"] == "murrplastik" and matching_prods:
            mp_groups = [
                ("KDH", "KDH - Cable Entry Systems (Khung & Tấm luồn cáp KDL/KDP)", "/kdl/", "/kdp/"),
                ("SUV", "SUV - Conduits & Fittings (Ống luồn bảo vệ & Đầu nối MSV/KSV)", "/kdp/", "/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp/"),
                ("EFK", "EFK - Energy Chains (Xích dẫn cáp công nghiệp)", "/xich-nhua/", "/tai-lieu/huong-dan-chon-robot-dresspack/"),
                ("AUR", "AUR - Automation & Robotics (Dresspack Robot R-Tec Liner & FHS)", "/robot-dresspack/", "/tai-lieu/huong-dan-chon-robot-dresspack/"),
                ("ACS", "ACS - Labelling Systems (Hệ thống tem nhãn đánh dấu cáp)", "/tai-lieu/", "/san-pham/"),
            ]
            group_blocks = []
            for g_code, g_title, g_link1, g_link2 in mp_groups:
                g_prods = [p for p in matching_prods if p.get("murrplastikGroup") == g_code]
                if not g_prods:
                    continue
                g_items = "".join([
                    f'<li><a href="/san-pham/{create_product_slug(gp.get("name",""), gp.get("sku",""))}/" class="text-blue-700 hover:underline font-medium">{html_lib.escape(gp.get("name",""))}</a> <span class="text-xs text-slate-500">({html_lib.escape(gp.get("sku",""))})</span></li>'
                    for gp in g_prods
                ])
                group_blocks.append(f"""
                <div class="p-4 border rounded bg-slate-50 space-y-2">
                  <h3 class="text-base font-bold text-slate-900">{html_lib.escape(g_title)} ({len(g_prods)} dòng SP)</h3>
                  <ul class="list-disc pl-5 space-y-1 text-sm">{g_items}</ul>
                  <p class="text-xs pt-1"><a href="{g_link1}" class="text-blue-700 underline">Công cụ CAD &amp; Chi tiết</a> | <a href="{g_link2}" class="text-blue-700 underline">Hướng dẫn kỹ thuật</a></p>
                </div>""")
            if group_blocks:
                murr_taxonomy_html = f"""
                <section class="space-y-4">
                  <h2 class="text-xl font-bold text-slate-900">Phân Nhóm Kỹ Thuật Murrplastik 5-Group (ACS / EFK / KDH / SUV / AUR)</h2>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">{"".join(group_blocks)}</div>
                </section>"""

        if matching_prods:
            prod_list_html = "\n".join([
                f'<li class="p-3 border rounded"><a href="/san-pham/{create_product_slug(p.get("name",""), p.get("sku",""))}/" class="font-semibold text-blue-700 hover:underline">{html_lib.escape(p.get("name",""))}</a><div class="text-xs text-slate-500 mt-1">SKU: {html_lib.escape(p.get("sku",""))} | Hãng: {html_lib.escape(p.get("brand","T&T Vina"))}</div></li>'
                for p in matching_prods[:60]
            ])
        else:
            prod_list_html = '<li class="p-4 border rounded bg-slate-50 text-sm text-slate-600">Chuyên mục tiếp nhận đặt hàng vật tư theo mã bản vẽ / BOM. Tham khảo <a href="/san-pham/" class="text-blue-700 underline font-semibold">Danh mục sẵn kho</a> hoặc gửi BOM qua <a href="/gio-bao-gia/" class="text-blue-700 underline font-semibold">Giỏ báo giá B2B</a>.</li>'

        cat_page_body = f"""
        <div id="root"></div>
        <noscript>
          <header class="p-6 bg-slate-900 text-white">
            <nav class="text-xs text-slate-400 mb-2"><a href="/" class="hover:underline">Trang chủ</a> &gt; <a href="/san-pham/" class="hover:underline">Sản phẩm</a> &gt; <span>{cat["name"]}</span></nav>
            <h1 class="text-2xl font-bold">{cat["name"]}</h1>
            <p class="mt-2 text-slate-300">{cat["desc"]}</p>
          </header>
          <main class="max-w-7xl mx-auto p-6 space-y-6">
            {murr_taxonomy_html}
            <section>
              <h2 class="text-xl font-bold text-slate-900 mb-4">Danh Sách Sản Phẩm Thuộc Nhóm {cat["name"]} ({len(matching_prods)} Dòng)</h2>
              <ul class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {prod_list_html}
              </ul>
            </section>
            <section class="p-4 bg-blue-50 border border-blue-200 rounded">
              <p class="text-sm text-blue-900">Quý khách hàng nhà máy cần cung cấp bảng thông số kỹ thuật (Spec sheet), chứng nhận xuất xứ CO/CQ hoặc yêu cầu báo giá dự án, vui lòng liên hệ hotline <strong>0915.168.824</strong> hoặc gửi yêu cầu qua <a href="/gio-bao-gia/" class="underline font-bold">Giỏ báo giá B2B</a>.</p>
            </section>
          </main>
        </noscript>
        """
        cat_schema = {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Trang chủ", "item": f"{BASE_URL}/"},
                        {"@type": "ListItem", "position": 2, "name": "Sản phẩm", "item": f"{BASE_URL}/san-pham/"},
                        {"@type": "ListItem", "position": 3, "name": cat["name"], "item": cat_canonical},
                    ],
                },
                {
                    "@type": "CollectionPage",
                    "@id": f"{cat_canonical}#collection",
                    "name": cat["name"],
                    "description": cat["desc"],
                    "url": cat_canonical,
                    "mainEntity": {
                        "@type": "ItemList",
                        "numberOfItems": len(matching_prods),
                        "itemListElement": [
                            {
                                "@type": "ListItem",
                                "position": idx + 1,
                                "name": mp.get("name", ""),
                                "url": f"{BASE_URL}/san-pham/{create_product_slug(mp.get('name',''), mp.get('sku',''))}/"
                            }
                            for idx, mp in enumerate(matching_prods[:20])
                        ],
                    },
                },
            ],
        }
        html = apply_head_metadata(template, cat_title, cat_desc, cat_canonical, schema_obj=cat_schema)
        html = html.replace('<div id="root"></div>', cat_page_body.strip())
        with open(cat_file, "w", encoding="utf-8") as f:
            f.write(html)

    print(f"Generated {len(categories)} category rich static snapshots.")

    # 4. PRE-RENDER ALL CATALOG PRODUCTS
    valid_cat_map = {c["slug"]: c["name"] for c in categories}
    seen_slugs = set()
    product_snapshot_count = 0
    for p in products:
        name = p.get("name", "")
        sku = p.get("sku", "") or p.get("id", "")
        if not name and not sku:
            continue
        slug = create_product_slug(name, sku)
        if slug in seen_slugs:
            continue
        seen_slugs.add(slug)
        prod_dir = os.path.join(DIST_DIR, "san-pham", slug)
        os.makedirs(prod_dir, exist_ok=True)
        prod_file = os.path.join(prod_dir, "index.html")

        prod_title = f"{name} ({sku}) | T&T VINA Industrial"
        prod_desc = f"Thông số kỹ thuật và báo giá cho {name} (Mã: {sku}). Thương hiệu {p.get('brand', 'T&T Vina')}. Hàng chính hãng, bảo hành nhà máy, sẵn kho Hà Nội & Hưng Yên."
        prod_canonical = f"{BASE_URL}/san-pham/{slug}/"
        raw_img = p.get("image") or "/logos/TTV_LOGO_Color_Master.png"
        if not raw_img.startswith("http"):
            raw_img = f"{BASE_URL}{raw_img if raw_img.startswith('/') else '/' + raw_img}"
        prod_img = encode_url_path(raw_img)

        matched_cat = next(
            (c for c in categories if c["slug"] in to_slug(p.get("category", "")) or c["slug"] in to_slug(name)),
            None,
        )
        raw_cat_slug = p.get("categorySlug", "")
        if raw_cat_slug in valid_cat_map:
            cat_bc_name = valid_cat_map[raw_cat_slug]
            cat_bc_url = f"{BASE_URL}/danh-muc/{raw_cat_slug}/"
        elif matched_cat:
            cat_bc_name = matched_cat["name"]
            cat_bc_url = f"{BASE_URL}/danh-muc/{matched_cat['slug']}/"
        else:
            cat_bc_name = p.get("category") or "Sản phẩm"
            cat_bc_url = f"{BASE_URL}/san-pham/"

        # Build verified technical specification properties & HTML tables (Zero-JS readable)
        specs_dict = p.get("specs") if isinstance(p.get("specs"), dict) else {}
        spec_props = [
            {"@type": "PropertyValue", "name": str(sk), "value": str(sv)}
            for sk, sv in specs_dict.items()
            if sk and sv
        ][:20]
        if p.get("hsCode"):
            spec_props.append({"@type": "PropertyValue", "name": "HS Code", "value": str(p["hsCode"])})
        if p.get("moq") is not None:
            pack_suffix = f" {p['packUnit']}" if p.get("packUnit") else ""
            spec_props.append({"@type": "PropertyValue", "name": "MOQ", "value": f"{p['moq']}{pack_suffix}"})

        brand_name = p.get("brand", "T&T VINA")
        verified_variants = [v for v in (p.get("variants") or []) if v.get("mpn")]
        identifiers = [
            {"@type": "PropertyValue", "propertyID": "SKU", "name": "SKU", "value": sku},
        ]
        if p.get("mpn"):
            identifiers.append({"@type": "PropertyValue", "propertyID": "MPN", "name": "MPN", "value": str(p["mpn"])})
        if p.get("hsCode"):
            identifiers.append({"@type": "PropertyValue", "propertyID": "HSCode", "name": "HS Code", "value": str(p["hsCode"])})
        if p.get("moq") is not None:
            pack_suffix = f" {p['packUnit']}" if p.get("packUnit") else ""
            identifiers.append({"@type": "PropertyValue", "propertyID": "MOQ", "name": "MOQ", "value": f"{p['moq']}{pack_suffix}"})
        for v in verified_variants[:30]:
            identifiers.append({
                "@type": "PropertyValue",
                "propertyID": "VariantMPN",
                "name": str(v.get("name") or v.get("sku") or "Variant"),
                "value": str(v["mpn"]),
            })
        for prop in spec_props:
            prop_name = str(prop.get("name") or "")
            if prop_name in ("HS Code", "MOQ"):
                continue
            identifiers.append({
                "@type": "PropertyValue",
                "name": prop_name,
                "value": str(prop.get("value") or ""),
            })

        about_entities = [{"@type": "Brand", "name": brand_name}]
        if "murrplastik" in brand_name.lower():
            about_entities.append({
                "@type": "Organization",
                "name": "Murrplastik Systemtechnik GmbH",
            })

        keyword_parts = [sku, brand_name, p.get("category") or "Thiết bị công nghiệp"]
        if p.get("mpn"):
            keyword_parts.append(str(p["mpn"]))
        keyword_parts.extend(str(v["mpn"]) for v in verified_variants[:12])
        keywords_str = ", ".join(dict.fromkeys(k for k in keyword_parts if k))

        # RFQ-compliant B2B catalog schema: ItemPage + Thing (zero fake price:0, zero GSC Product Snippet errors)
        item_page_node = {
            "@type": "ItemPage",
            "@id": f"{prod_canonical}#webpage",
            "name": name,
            "url": prod_canonical,
            "description": prod_desc,
            "inLanguage": "vi",
            "primaryImageOfPage": {
                "@type": "ImageObject",
                "url": prod_img,
            },
            "isPartOf": {"@id": f"{BASE_URL}/#website"},
            "publisher": {"@id": f"{BASE_URL}/#organization"},
            "about": about_entities,
            "keywords": keywords_str,
            "mainEntity": {
                "@type": "Thing",
                "@id": f"{prod_canonical}#item",
                "name": name,
                "url": prod_canonical,
                "image": [prod_img],
                "description": prod_desc,
                "identifier": identifiers,
            },
        }

        # Schema @graph: BreadcrumbList + ItemPage (RFQ-compliant: preserves full SKU/MPN/spec identifiers)
        schema = {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Trang chủ", "item": f"{BASE_URL}/"},
                        {"@type": "ListItem", "position": 2, "name": cat_bc_name, "item": cat_bc_url},
                        {"@type": "ListItem", "position": 3, "name": name, "item": prod_canonical},
                    ],
                },
                item_page_node,
            ],
        }

        # Related links
        related_prods = [rp for rp in products if rp.get("category") == p.get("category") and rp.get("sku") != sku][:4]
        if not related_prods:
            related_prods = products[:4]
        related_links = "".join([
            f'<li><a href="/san-pham/{create_product_slug(rp.get("name",""), rp.get("sku",""))}/" class="text-blue-700 hover:underline">{html_lib.escape(rp.get("name",""))} ({html_lib.escape(rp.get("sku",""))})</a></li>'
            for rp in related_prods
        ])

        e_name_html = html_lib.escape(name)
        e_sku_html = html_lib.escape(sku)
        e_brand_html = html_lib.escape(p.get("brand", "T&T Vina"))
        e_origin_html = html_lib.escape(p.get("origin") or "Chính hãng")
        e_desc_html = html_lib.escape(
            p.get("shortDesc")
            or p.get("description")
            or f"{name} ({sku}) - thương hiệu {p.get('brand', 'T&T Vina')} phân phối cho nhà máy công nghiệp."
        )

        highlights_list = [h for h in (p.get("highlights") or p.get("features") or []) if h]
        highlights_html = ""
        if highlights_list:
            hl_items = "".join(f"<li>{html_lib.escape(str(h))}</li>" for h in highlights_list[:8])
            highlights_html = f"""
            <section class="mt-4">
              <h3 class="text-base font-bold text-slate-900 mb-2">Đặc Điểm Kỹ Thuật Nổi Bật</h3>
              <ul class="list-disc pl-5 space-y-1 text-sm text-slate-700">{hl_items}</ul>
            </section>"""

        spec_rows_source = list(specs_dict.items()) if specs_dict else [
            ("Thương hiệu", p.get("brand", "T&T Vina")),
            ("Mã sản phẩm (SKU)", sku),
            ("Xuất xứ", p.get("origin") or "Đang cập nhật"),
            ("Danh mục", p.get("category") or "Thiết bị công nghiệp"),
        ]
        existing_spec_keys = {str(k).lower() for k, _ in spec_rows_source}
        if p.get("mpn") and "mpn (mã hãng)" not in existing_spec_keys:
            spec_rows_source.append(("MPN (Mã hãng)", str(p["mpn"])))
        if p.get("hsCode") and "mã hs (hs code)" not in existing_spec_keys:
            spec_rows_source.append(("Mã HS (HS Code)", str(p["hsCode"])))
        spec_rows_html = "".join([
            f'<tr><th scope="row" style="text-align:left;padding:8px;border:1px solid #cbd5e1;background:#f8fafc;">{html_lib.escape(str(sk))}</th><td style="padding:8px;border:1px solid #cbd5e1;">{html_lib.escape(str(sv))}</td></tr>'
            for sk, sv in spec_rows_source
        ])
        specs_table_html = f"""
        <section class="border-t pt-6">
          <h2 class="text-xl font-bold text-slate-900 mb-3">Bảng Thông Số Kỹ Thuật ({e_sku_html})</h2>
          <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;border-color:#cbd5e1;">
            <thead>
              <tr style="background:#f1f5f9;">
                <th scope="col" style="text-align:left;padding:8px;border:1px solid #cbd5e1;">Thông số</th>
                <th scope="col" style="text-align:left;padding:8px;border:1px solid #cbd5e1;">Giá trị</th>
              </tr>
            </thead>
            <tbody>{spec_rows_html}</tbody>
          </table>
        </section>"""

        variants = p.get("variants") or []
        variants_table_html = ""
        if isinstance(variants, list) and len(variants) > 0:
            has_verified_mpn = any(bool(v.get("mpn")) for v in variants)
            var_spec_keys = []
            for v in variants:
                for vk in (v.get("specs") or {}).keys():
                    if vk not in var_spec_keys:
                        var_spec_keys.append(vk)
            var_spec_keys = var_spec_keys[:8]
            mpn_headers = (
                '<th scope="col" style="text-align:left;padding:8px;border:1px solid #cbd5e1;">MPN (Hãng)</th>'
                '<th scope="col" style="text-align:left;padding:8px;border:1px solid #cbd5e1;">HS Code</th>'
                '<th scope="col" style="text-align:left;padding:8px;border:1px solid #cbd5e1;">MOQ</th>'
                if has_verified_mpn else ""
            )
            var_headers = "".join(
                f'<th scope="col" style="text-align:left;padding:8px;border:1px solid #cbd5e1;">{html_lib.escape(str(vk))}</th>'
                for vk in var_spec_keys
            )
            var_rows = []
            for v in variants:
                v_sku = html_lib.escape(str(v.get("sku") or v.get("id") or ""))
                v_name = html_lib.escape(str(v.get("name") or ""))
                v_specs = v.get("specs") or {}
                mpn_cells = ""
                if has_verified_mpn:
                    v_mpn = html_lib.escape(str(v.get("mpn") or "-"))
                    v_hs = html_lib.escape(str(v.get("hsCode") or "-"))
                    v_moq_raw = v.get("moq")
                    v_moq = html_lib.escape(f"{v_moq_raw}{' ' + str(v['packUnit']) if v.get('packUnit') else ''}" if v_moq_raw is not None else "-")
                    mpn_cells = (
                        f'<td style="padding:8px;border:1px solid #cbd5e1;">{v_mpn}</td>'
                        f'<td style="padding:8px;border:1px solid #cbd5e1;">{v_hs}</td>'
                        f'<td style="padding:8px;border:1px solid #cbd5e1;">{v_moq}</td>'
                    )
                v_cells = "".join(
                    f'<td style="padding:8px;border:1px solid #cbd5e1;">{html_lib.escape(str(v_specs.get(vk, "-")))}</td>'
                    for vk in var_spec_keys
                )
                var_rows.append(
                    f'<tr><th scope="row" style="text-align:left;padding:8px;border:1px solid #cbd5e1;">{v_sku}</th><td style="padding:8px;border:1px solid #cbd5e1;">{v_name}</td>{mpn_cells}{v_cells}</tr>'
                )
            variants_table_html = f"""
            <section class="border-t pt-6">
              <h2 class="text-xl font-bold text-slate-900 mb-3">Danh Sách Biến Thể &amp; Mã Đặt Hàng ({len(variants)} Mã)</h2>
              <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;border-color:#cbd5e1;">
                <thead>
                  <tr style="background:#f1f5f9;">
                    <th scope="col" style="text-align:left;padding:8px;border:1px solid #cbd5e1;">Mã SKU / Part No.</th>
                    <th scope="col" style="text-align:left;padding:8px;border:1px solid #cbd5e1;">Phân loại / Model</th>
                    {mpn_headers}{var_headers}
                  </tr>
                </thead>
                <tbody>{"".join(var_rows)}</tbody>
              </table>
            </section>"""

        cross_links_html = ""
        mp_group = p.get("murrplastikGroup")
        if mp_group or "murrplastik" in (p.get("brand") or "").lower():
            tool_links = []
            if mp_group in ("AUR", "EFK"):
                tool_links.append('<li><a href="/robot-dresspack/" class="text-blue-700 hover:underline">Công cụ Cấu hình Robot Dresspack 3D CAD</a></li>')
                tool_links.append('<li><a href="/tai-lieu/huong-dan-chon-robot-dresspack/" class="text-blue-700 hover:underline">Hướng dẫn chọn Robot Dresspack &amp; R-Tec Liner (TC-01)</a></li>')
            else:
                tool_links.append('<li><a href="/kdl/" class="text-blue-700 hover:underline">Công cụ Cấu hình Khung Luồn Cáp KDL 2D CAD</a></li>')
                tool_links.append('<li><a href="/kdp/" class="text-blue-700 hover:underline">Công cụ Cấu hình Tấm Màng KDP On-Demand</a></li>')
                tool_links.append('<li><a href="/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp/" class="text-blue-700 hover:underline">Hướng dẫn chọn Khung KDL &amp; Tấm Màng KDP (TC-02)</a></li>')
            tool_links.append('<li><a href="/danh-muc/murrplastik/" class="text-blue-700 hover:underline">Toàn bộ Danh mục Murrplastik 5-Group (44 dòng SP)</a></li>')
            tool_links.append('<li><a href="/tai-lieu/" class="text-blue-700 hover:underline">Trung Tâm Tài Liệu Kỹ Thuật &amp; CAD PDF</a></li>')
            cross_links_html = f"""
            <section class="border-t pt-6">
              <h2 class="text-lg font-bold text-slate-900 mb-3">Công Cụ CAD &amp; Tài Liệu Kỹ Thuật Murrplastik ({html_lib.escape(str(mp_group or 'KDH/SUV'))})</h2>
              <ul class="space-y-2 list-disc pl-5">
                {"".join(tool_links)}
              </ul>
            </section>"""

        prod_body = f"""
        <div id="root"></div>
        <noscript>
          <header class="p-6 bg-slate-900 text-white">
            <nav class="text-xs text-slate-400 mb-2"><a href="/" class="hover:underline">Trang chủ</a> &gt; <a href="/danh-muc/{html_lib.escape(raw_cat_slug or 'all')}/" class="hover:underline">{html_lib.escape(cat_bc_name)}</a> &gt; <span>{e_name_html}</span></nav>
            <h1 class="text-2xl font-bold">{e_name_html}</h1>
            <p class="text-slate-300 mt-1">Mã sản phẩm (SKU): <strong class="text-sky-400">{e_sku_html}</strong> | Thương hiệu: <strong>{e_brand_html}</strong> | Xuất xứ: <strong>{e_origin_html}</strong></p>
          </header>
          <main class="max-w-7xl mx-auto p-6 space-y-6">
            <section class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <div class="border rounded p-4 flex justify-center bg-white">
                <img src="{html_lib.escape(prod_img, quote=True)}" alt="{html_lib.escape(name, quote=True)} - SKU: {html_lib.escape(sku, quote=True)}" class="max-h-80 object-contain" />
              </div>
              <div class="space-y-4">
                <h2 class="text-xl font-bold text-slate-900">Tổng Quan Kỹ Thuật</h2>
                <div class="p-4 bg-slate-50 border rounded text-sm text-slate-700 leading-relaxed">
                  {e_desc_html}
                </div>
                {highlights_html}
                <div class="p-4 border rounded bg-emerald-50 text-emerald-900 text-sm">
                  <p><strong>Đơn vị cung cấp:</strong> CÔNG TY TNHH CÔNG NGHIỆP T&amp;T VINA (Protools.com.vn) - Kho Hà Nội &amp; Hưng Yên.</p>
                  <p class="mt-1"><strong>Hồ sơ đi kèm:</strong> Hóa đơn GTGT VAT, Chứng chỉ xuất xứ (CO), Chứng chỉ chất lượng (CQ) theo lô hàng.</p>
                </div>
                <div>
                  <a href="/gio-bao-gia/" class="inline-block px-6 py-3 bg-blue-600 text-white font-bold rounded hover:bg-blue-700">Yêu Cầu Báo Giá Chiết Khấu B2B</a>
                </div>
              </div>
            </section>
            {specs_table_html}
            {variants_table_html}
            {cross_links_html}
            <section class="border-t pt-6">
              <h2 class="text-lg font-bold text-slate-900 mb-3">Sản Phẩm Thiết Bị Công Nghiệp Liên Quan</h2>
              <ul class="space-y-2 list-disc pl-5">
                {related_links}
              </ul>
            </section>
          </main>
        </noscript>
        """

        html = apply_head_metadata(
            template,
            prod_title,
            prod_desc,
            prod_canonical,
            og_image=prod_img,
            og_type="product",
            schema_obj=schema,
        )
        html = html.replace('<div id="root"></div>', prod_body.strip())

        with open(prod_file, "w", encoding="utf-8") as f:
            f.write(html)
        product_snapshot_count += 1

    print(f"Generated {product_snapshot_count} rich product static snapshots.")

    # 5. PRE-RENDER STATIC PAGES (/tai-lieu, /gio-bao-gia, /robot-dresspack, /lien-he)
    static_pages = [
        {
            "path": "tai-lieu", 
            "title": "Trung Tâm Tài Liệu Kỹ Thuật & Catalog | T&T VINA Industrial", 
            "desc": "Tải tài liệu kỹ thuật, catalog sản phẩm Murrplastik Đức, trạm hàn Quick, Hakko, máy bắt vít Hios chính hãng.",
            "h1": "Trung Tâm Tài Liệu & Catalog Kỹ Thuật Công Nghiệp",
            "content": """
            <!-- DIRECT ANSWER BLOCK (40-60 WORDS FOR AI CITATION) -->
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Trung tâm tài liệu Protools cung cấp tài liệu kỹ thuật chính thống từ Murrplastik Systemtechnik GmbH (Đức): 7 bộ bản vẽ 2D/3D CAD robot (ABB, Fanuc, Yaskawa, UR), báo cáo thử nghiệm R-Tec Liner (&gt;17.7 triệu chu kỳ), chứng nhận ISO 9001:2015, brochure chuẩn FDA và 6 hướng dẫn chọn mã thiết bị công nghiệp.</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">Hướng Dẫn Kỹ Thuật Chọn Cấu Hình (Engineering Guides)</h2>
            <ul class="list-disc pl-5 space-y-2 text-sm">
              <li><a href="/tai-lieu/huong-dan-chon-robot-dresspack/" class="text-blue-700 underline font-semibold">TC-01: Hướng Dẫn Chọn Robot Dresspack &amp; Bộ Hồi Vị R-Tec Liner (Murrplastik AUR/EFK)</a></li>
              <li><a href="/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp/" class="text-blue-700 underline font-semibold">TC-02: Hướng Dẫn Chọn Khung KDL &amp; Tấm Màng Luồn Cáp KDP Tủ Điện (Murrplastik KDH)</a></li>
              <li><a href="/tai-lieu/huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt/" class="text-blue-700 underline font-semibold">TC-03: Hướng Dẫn Chọn Trạm Hàn ESD, Bơm Keo, Tô Vít Lực &amp; Vật Tư MRO SMT (T&amp;T Vina)</a></li>
              <li><a href="/tai-lieu/tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw/" class="text-blue-700 underline font-semibold">TC-04: Tiêu Chuẩn Ống Luồn Cáp PA12 / Inox V4A, Khớp Nối KFW/D, Kẹp UHE &amp; Grommet KDT</a></li>
              <li><a href="/tai-lieu/huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc/" class="text-blue-700 underline font-semibold">TC-05: Hướng Dẫn Chọn Máy Đo Lực Siết HIOS HP-10, Cắt Băng Dính Zcut-9/RT-3700 &amp; Bộ Kiểm Tra QC</a></li>
              <li><a href="/tai-lieu/giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur/" class="text-blue-700 underline font-semibold">TC-06: Giải Pháp Dresspack Robot Hàn ABB IRB 6700/7600, Fanuc R-2000iC, KUKA, Cobot UR &amp; CNC</a></li>
            </ul>
            <h2 class="text-xl font-bold mt-6 mb-3">Tài Liệu CAD PDF &amp; Chứng Nhận Xác Thực (Murrplastik Systemtechnik GmbH)</h2>
            <ul class="list-disc pl-5 space-y-2 text-sm">
              <li><a href="/documents/cad/abb_irb6700_cad.pdf" class="text-blue-700 underline">Bản vẽ CAD Murrplastik Robot Dresspack - ABB IRB 6700 (PDF 613 KB)</a></li>
              <li><a href="/documents/cad/fanuc_m710ic_cad.pdf" class="text-blue-700 underline">Bản vẽ CAD Murrplastik Robot Dresspack - Fanuc M-710iC (PDF 318 KB)</a></li>
              <li><a href="/documents/cad/ur_ur20_cad.pdf" class="text-blue-700 underline">Bản vẽ CAD Murrplastik Robot Dresspack - Universal Robots UR20 (PDF 388 KB)</a></li>
              <li><a href="/documents/cad/yaskawa_gp50_full_cad.pdf" class="text-blue-700 underline">Bản vẽ CAD Murrplastik Robot Dresspack - Yaskawa GP50 Full Set (PDF 572 KB)</a></li>
              <li><a href="/documents/cad/yaskawa_gp50_jumbo_cad.pdf" class="text-blue-700 underline">Bản vẽ CAD Murrplastik Robot Dresspack - Yaskawa GP50 Jumbo (PDF 710 KB)</a></li>
              <li><a href="/documents/cad/yaskawa_gp50_m40_cad.pdf" class="text-blue-700 underline">Bản vẽ CAD Murrplastik Robot Dresspack - Yaskawa GP50 M40 (PDF 382 KB)</a></li>
              <li><a href="/documents/cad/yaskawa_gp50_m50_cad.pdf" class="text-blue-700 underline">Bản vẽ CAD Murrplastik Robot Dresspack - Yaskawa GP50 M50 (PDF 381 KB)</a></li>
              <li><a href="/murrplastik/assets/docs/Internal%20Test%20Report%20R-Tec%20Liner.pdf" class="text-blue-700 underline">Báo cáo thử nghiệm độ bền nội bộ R-Tec Liner (&gt;17.7M chu kỳ) (PDF 181 KB)</a></li>
              <li><a href="/murrplastik/assets/docs/Certificate-ISO%209001_2015-murrplastik_en.PDF" class="text-blue-700 underline">Chứng nhận chất lượng ISO 9001:2015 - Murrplastik Systemtechnik GmbH (PDF 431 KB)</a></li>
              <li><a href="/murrplastik/industries/thuc-pham-va-do-uong/Catalog/cable_entry_systems_FDA_broshure_murrplastik_vn.pdf" class="text-blue-700 underline">Brochure Hệ Thống Luồn Cáp Chuẩn FDA Thực Phẩm &amp; Đồ Uống (PDF 9.3 MB)</a></li>
              <li><a href="/murrplastik/industries/thuc-pham-va-do-uong/Catalog/PepsiCo_Uninterrupted_Production.pdf" class="text-blue-700 underline">Tài liệu ứng dụng sản xuất liên tục ngành F&amp;B - Case Study Murrplastik (PDF 7.5 MB)</a></li>
              <li><a href="/murrplastik/industries/thuc-pham-va-do-uong/Catalog/Poster_A2_FoodBeverage_murrplastik_preview_VN.pdf" class="text-blue-700 underline">Poster Giải pháp Bảo vệ Cáp F&amp;B IP69K (PDF 5.9 MB)</a></li>
            </ul>
            """
        },
        {
            "path": "gio-bao-gia", 
            "title": "Giỏ Báo Giá B2B Hỏa Tốc | T&T VINA Industrial", 
            "desc": "Báo giá nhanh thiết bị công nghiệp B2B theo mã SKU, chiết khấu số lượng lớn, phản hồi trong 15-30 phút.",
            "h1": "Hệ Thống Báo Giá Thiết Bị Công Nghiệp B2B",
            "content": """
            <!-- DIRECT ANSWER BLOCK (40-60 WORDS FOR AI CITATION) -->
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Hệ thống tiếp nhận Báo giá BOM Protools cho phép kỹ sư mua hàng tải trực tiếp danh sách mã vật tư Excel/CSV để nhận báo giá chiết khấu dự án trong vòng 15 đến 30 phút. Giá báo đã tính thuế VAT 8%, phân bổ đều chi phí vận chuyển tận xưởng và đi kèm đầy đủ hồ sơ năng lực nhà thầu.</p>
            </div>
            <p>Gửi yêu cầu báo giá vật tư công nghiệp trực tuyến với chiết khấu dự án lên tới 30%. Đội ngũ kỹ sư T&T Vina phản hồi báo giá chính thức bằng file PDF có mộc đỏ trong vòng 15-30 phút.</p>
            """
        },
        {
            "path": "robot-dresspack",
            "title": "Cấu Hình Robot Dresspack Murrplastik Đức | T&T VINA Industrial",
            "desc": "Công cụ cấu hình hệ thống bao che và bảo vệ cáp Robot Dresspack Murrplastik (R-Tec Liner) chính hãng Đức cho ABB, KUKA, Fanuc, Yaskawa, Universal Robots tại Việt Nam. Kho sẵn hàng Hà Nội & Hưng Yên.",
            "h1": "Cấu Hình Hệ Thống Robot Dresspack Murrplastik Đức (R-Tec Liner)",
            "content": """
            <!-- DIRECT ANSWER BLOCK (40-60 WORDS FOR AI CITATION) -->
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Công cụ cấu hình Dresspack Robot Protools hỗ trợ bóc tách giải pháp bảo vệ cáp hồi vị trục 3 đến trục 6 cho robot công nghiệp ABB, Fanuc, KUKA, Yaskawa và Universal Robots. Sử dụng ống luồn dây cáp chịu mỏi R-Tec Liner độc quyền từ Murrplastik Đức, hệ thống đạt độ bền trên 17.7 triệu chu kỳ uốn lượn liên tục.</p>
            </div>

            <!-- REAL HTML TABLE FOR AI CRAWLERS -->
            <section class="border p-6 rounded-lg bg-white my-6 space-y-4">
              <h2 class="text-xl font-bold text-slate-900">Bảng Thông Số Kỹ Thuật Bộ Hồi Vị Cáp Robot Murrplastik R-Tec Liner</h2>
              <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%; font-size: 14px;">
                <thead>
                  <tr style="background-color: #f1f5f9;">
                    <th scope="col" style="text-align: left;">Thông số kỹ thuật</th>
                    <th scope="col" style="text-align: left;">Quy chuẩn / Giá trị đo</th>
                    <th scope="col" style="text-align: left;">Ứng dụng thực tế</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>Vật liệu ống luồn cáp</td><td>Polyamide biến tính đặc biệt (Mod. Polyamide PA 12)</td><td>Chịu dầu mỡ công nghiệp, tia lửa hàn xói mòn và hóa chất tẩy rửa</td></tr>
                  <tr><td>Hành trình hồi vị lò xo</td><td>350 mm / 400 mm / 600 mm tích hợp trong thân hộp kín</td><td>Triệt tiêu hiện tượng văng võng cáp khi robot vặn xoắn trục 5 và 6</td></tr>
                  <tr><td>Độ bền chu kỳ thử nghiệm</td><td>&gt; 17.700.000 chu kỳ uốn mỏi (219 ngày kiểm thử phòng lab Murrplastik)</td><td>Độ bền vượt trội gấp 3 lần so với giải pháp treo cáp bằng lò xo cơ học hở</td></tr>
                  <tr><td>Cấp chống cháy tiêu chuẩn</td><td>UL 94: V2 tự dập tắt / Không sinh khí Halogen độc hại</td><td>Đạt tiêu chuẩn an toàn PCCC nhà máy lắp ráp ô tô FDI</td></tr>
                  <tr><td>Dải nhiệt độ vận hành</td><td>-40°C đến +110°C (ngắn hạn lên tới +140°C)</td><td>Vận hành bền bỉ trong môi trường nhiệt độ cao gần súng hàn hồ quang</td></tr>
                  <tr><td>Tương thích dòng Robot</td><td>ABB (IRB 6700/7600), Fanuc (M-900iB/R-2000iC), KUKA (KR Quantec)</td><td>Gá lắp trực tiếp qua đế xoay chuyên dụng không làm mất bảo hành tay robot</td></tr>
                </tbody>
              </table>
            </section>

            <h2 class="text-lg font-bold mt-4 mb-2">Các Dòng Robot Hỗ Trợ:</h2>
            <ul class="list-disc pl-5 space-y-1 text-sm">
              <li>ABB Robotics: IRB 6700, IRB 7600 (Robot hàn công nghiệp Body Shop)</li>
              <li>Fanuc Robotics: M-710iC, R-2000iC, R-1000iA</li>
              <li>KUKA Robotics: KR QUANTEC, KR FORTEC, KR CYBERTECH</li>
              <li>Yaskawa Motoman: GP Series, MA Series</li>
              <li>Universal Robots (Cobot): UR3e, UR5e, UR10e, UR16e, UR20, UR30</li>
            </ul>
            """
        },
        {
            "path": "lien-he",
            "title": "Liên Hệ T&T Vina (Protools) | Báo Giá B2B 15P • MST 1001183742",
            "desc": "Liên hệ báo giá B2B 15 phút: Hotline/Zalo 0915.168.824, Email info@t2tvina.com. Đầy đủ VAT & chứng từ, kho sẵn hàng Hà Nội (467 Lĩnh Nam) & Hưng Yên (KCN Liên Hà Thái).",
            "h1": "Liên Hệ CÔNG TY TNHH CÔNG NGHIỆP T&T VINA",
            "content": """
            <!-- DIRECT ANSWER BLOCK (40-60 WORDS FOR AI CITATION) -->
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Phòng dự án T&T Vina tiếp nhận yêu cầu kỹ thuật và báo giá vật tư qua hotline 0915.168.824 và email info@t2tvina.com. Quý khách hàng có thể liên hệ trực tiếp tại kho Hà Nội (467 Lĩnh Nam, Hoàng Mai) hoặc kho Hưng Yên (KCN Liên Hà Thái) để nhận mẫu thử nghiệm trực tiếp trên dây chuyền sản xuất.</p>
            </div>

            <div class="p-6 bg-slate-50 border rounded space-y-2 text-sm">
              <p><strong>CÔNG TY TNHH CÔNG NGHIỆP T&T VINA (T&T VINA INDUSTRIAL CO., LTD)</strong></p>
              <p><strong>Mã số thuế:</strong> 1001183742 (Cấp ngày 19/02/2019)</p>
              <p><strong>Kho Hà Nội:</strong> Số 11/68/467 Lĩnh Nam, Phường Vĩnh Hưng, Quận Hoàng Mai, TP. Hà Nội (Tọa độ GPS: 20.982887, 105.881468).</p>
              <p><strong>Trụ sở & Kho Logistics Hưng Yên:</strong> Thôn Trà Hồi, Xã Thái Thụy, Tỉnh Hưng Yên (cách KCN Liên Hà Thái 1km).</p>
              <p><strong>Hotline tư vấn kỹ thuật & Đặt hàng:</strong> 0915.168.824 - 0983.794.782 | <strong>Email:</strong> info@t2tvina.com</p>
              <p><strong>Website:</strong> https://protools.com.vn/ | <strong>Cổng Murrplastik:</strong> https://protools.com.vn/murrplastik/</p>
            </div>
            """
        },
        {
            "path": "kdl",
            "title": "Cấu Hình Khung Luồn Cáp Có Đầu Cắm KDL 2D CAD | Murrplastik Đức",
            "desc": "Công cụ cấu hình khung luồn cáp chia đôi KDL/E, KDL/E+, KDL/C-D-H, KDL/D-mono cho cáp có đầu jack. Trực quan hóa bản vẽ 2D CAD tức thời.",
            "h1": "Cấu Hình Khung Luồn Cáp Có Đầu Cắm KDL 2D CAD (Murrplastik Đức)",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Công cụ cấu hình KDL Protools hỗ trợ lựa chọn nhanh khung luồn cáp chia đôi KDL/E, KDL/E+, KDL/C-D-H và KDL/D-mono chính hãng Murrplastik Đức cho cáp đã bấm sẵn đầu jack cắm. Hệ thống tự động bố trí gom cáp KT grommet, đạt cấp bảo vệ IP65/IP54 và xuất bản vẽ 2D CAD tức thời.</p>
            </div>
            <p>Phân phối chính hãng bởi T&amp;T Vina Industrial: bảo toàn bảo hành cáp đầu cắm sẵn từ Siemens, Fanuc, SEW, KUKA, lắp đặt nhanh vào tủ điện điều khiển nhà máy.</p>
            """
        },
        {
            "path": "kdp",
            "title": "Cấu Hình Tấm Màng Luồn Cáp Không Đầu Cắm KDP On-Demand | Murrplastik Đức",
            "desc": "Công cụ cấu hình tấm màng luồn cáp KDP On-Demand không đầu jack. Tự động tính toán ma trận lỗ và mật độ điền đầy IP65/IP69K.",
            "h1": "Cấu Hình Tấm Màng Luồn Cáp Không Đầu Cắm KDP On-Demand (Murrplastik Đức)",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Công cụ cấu hình KDP On-Demand Murrplastik Đức cho phép kỹ sư thiết kế tùy biến tấm màng luồn cáp không đầu jack với mật độ đi dây cao, đạt chuẩn chống bụi nước IP65/IP69K. Tự động tối ưu ma trận lỗ đường kính cáp 2 mm - 35 mm, tiết kiệm 60% diện tích mặt bích tủ điện.</p>
            </div>
            <p>Cung cấp đầy đủ chứng từ CO/CQ, chứng nhận UL94 V0, Ecolab phòng sạch thực phẩm và tùy biến khoan lỗ theo yêu cầu tại Protools.com.vn.</p>
            """
        },
        {
            "path": "xich-nhua",
            "title": "Cấu Hình Xích Nhựa Dẫn Cáp 2D CAD & OrderKey 41 Dòng Murrplastik | Protools",
            "desc": "Công cụ tính chọn và cấu hình xích nhựa luồn dây điện, xích nhựa dẫn cáp Murrplastik Đức (41 dòng MP 10 - EVOCHAIN MAX MP 420/560/800). Vẽ mặt cắt 2D CAD kéo-thả cáp, tính chiều dài hành trình, bán kính uốn, xuất BOM & báo giá kho Hà Nội.",
            "h1": "Cấu Hình Xích Nhựa Dẫn Cáp 2D CAD & Tra Cứu OrderKey (41 Dòng Murrplastik Đức)",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Công cụ cấu hình Xích Nhựa Dẫn Cáp Protools (/xich-nhua/) hỗ trợ kỹ sư tự động tính chọn trong 41 dòng xích nhựa luồn dây điện Murrplastik Đức (21.704 tổ hợp OrderKey từ MP 10.1 đến EVOCHAIN MAX MP 420 / MP 560 / MP 800 / MP 102.2). Tính chính xác chiều dài xích LK, chiều cao lắp đặt HSV, vẽ mặt cắt 2D CAD kéo-thả cáp &amp; vách ngăn TR/RTT, xuất bản vẽ SVG/PNG/PDF và đẩy trực tiếp BOM vào Giỏ Báo Giá B2B sẵn kho Hà Nội.</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">Các Dòng Xích Nhựa Luồn Dây Điện Murrplastik Phổ Biến &amp; Sẵn Kho Hà Nội</h2>
            <ul>
              <li><strong>EVOCHAIN MAX MP 420 (HI 42 mm)</strong>: Sẵn kho Hà Nội đầy đủ má xích SG 420 (R100-R175), thanh ngang RS-40, vách ngăn TR 420, tầng RTT 420 và đầu nối KA 420.</li>
              <li><strong>EVOCHAIN MAX MP 560 (HI 56 mm)</strong>: Sẵn kho Hà Nội má xích SG 560 (R150-R250), thanh ngang RS-50, vách ngăn TR 560, đầu nối KA 560 và guốc trượt GS 560.</li>
              <li><strong>EVOCHAIN MAX MP 800 (HI 80 mm)</strong>: Dòng tải nặng cho máy CNC hạng nặng, cáp thủy lực và hành trình dài.</li>
              <li><strong>Đầy đủ 41 dòng MultiLine / EasyLine / TubeLine (MP 10.1 - MP 102.2)</strong>: Tra cứu OrderKey 6 tầng liên hoàn, xuất CSV/XLS/JSON và link 3D CADENAS.</li>
            </ul>
            <p class="mt-4 text-sm">Công cụ liên quan: <a href="/robot-dresspack/" class="text-blue-700 underline">Robot Dresspack 3D CAD</a> | <a href="/kdl/" class="text-blue-700 underline">Khung KDL 2D CAD</a> | <a href="/kdp/" class="text-blue-700 underline">Tấm màng KDP</a> | <a href="/danh-muc/murrplastik/" class="text-blue-700 underline">Kho Murrplastik chính hãng</a></p>
            """
        },
        {
            "path": "tai-lieu/huong-dan-chon-robot-dresspack",
            "schema_type": "TechArticle",
            "title": "Chọn Robot Dresspack R-Tec Liner vs R-Tec Box | Protools",
            "desc": "Hướng dẫn kỹ thuật từ T&T Vina Industrial (Protools.com.vn) chọn hệ thống Robot Dresspack R-Tec Liner (MP-1081) vs R-Tec Box (MP-1080) Murrplastik Đức: PA 12 UL 94 V2, hành trình 350-600 mm, >17.7 triệu chu kỳ.",
            "h1": "Hướng Dẫn Chọn Robot Dresspack R-Tec Liner (MP-1081) vs R-Tec Box (MP-1080) - T&T Vina (Protools)",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Để tránh xoắn đứt cáp nguồn, cáp tín hiệu và ống khí trên tay robot 6 trục, đội ngũ kỹ thuật <strong>T&amp;T Vina Industrial (Protools.com.vn)</strong> khuyến nghị chọn ống luồn Polyamide PA 12 kết hợp bộ hồi vị <strong>R-Tec Liner (MP-1081)</strong> (thanh nhôm dẫn hướng tuyến tính 350 / 400 / 600 mm, &gt;17,7 triệu chu kỳ) hoặc <strong>R-Tec Box (MP-1080)</strong> (vỏ hộp nhựa PP gọn nhẹ) tùy theo không gian bắp tay robot.</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">Thông Số R-Tec Liner (MP-1081) vs R-Tec Box (MP-1080) - Protools.com.vn</h2>
            <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <thead><tr style="background:#f1f5f9;"><th scope="col" style="text-align:left;">Thông số kỹ thuật</th><th scope="col" style="text-align:left;">Giá trị kiểm chứng (T&amp;T Vina / Murrplastik)</th><th scope="col" style="text-align:left;">Ý nghĩa vận hành</th></tr></thead>
              <tbody>
                <tr><th scope="row" style="text-align:left;">So sánh R-Tec Liner MP-1081 vs R-Tec Box MP-1080</th><td>MP-1081: Thanh nhôm tuyến tính 350-600 mm | MP-1080: Hộp nhựa PP gọn nhẹ</td><td>Phân phối chính hãng &amp; cấu hình 3D CAD tại VN bởi T&amp;T Vina (Protools.com.vn)</td></tr>
                <tr><th scope="row" style="text-align:left;">Vật liệu ống luồn cáp</th><td>Mod. Polyamide PA 12 (không Halogen)</td><td>Chịu dầu mỡ công nghiệp và tia lửa hàn xói mòn</td></tr>
                <tr><th scope="row" style="text-align:left;">Độ bền chu kỳ uốn mỏi</th><td>&gt; 17.700.000 chu kỳ (219 ngày kiểm thử lab)</td><td>Giảm dừng máy ngoài kế hoạch ở trạm hàn và gắp phôi</td></tr>
                <tr><th scope="row" style="text-align:left;">Hành trình hồi vị lò xo</th><td>350 mm / 400 mm / 600 mm</td><td>Triệt tiêu văng võng cáp trục 5-6 robot</td></tr>
                <tr><th scope="row" style="text-align:left;">An toàn chống cháy &amp; điện</th><td>UL 94: V2 | DIN EN 60204-1</td><td>Đáp ứng tiêu chuẩn an toàn nhà máy tự động hóa</td></tr>
              </tbody>
            </table>
            <p class="mt-4 text-sm">Công cụ liên quan: <a href="/robot-dresspack/" class="text-blue-700 underline font-semibold">Cấu hình Robot Dresspack 3D CAD</a> | <a href="/murrplastik/assets/docs/Internal%20Test%20Report%20R-Tec%20Liner.pdf" class="text-blue-700 underline">Internal Test Report R-Tec Liner (PDF)</a> | <a href="/danh-muc/murrplastik/" class="text-blue-700 underline">Danh mục Murrplastik 5-Group</a></p>
            """
        },
        {
            "path": "tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp",
            "schema_type": "TechArticle",
            "title": "Chọn Khung KDL & Tấm Màng Luồn Cáp KDP Tủ Điện | Protools",
            "desc": "So sánh kỹ thuật từ T&T Vina Industrial (Protools.com.vn) về khung luồn cáp chia đôi KDL và tấm màng KDP On-Demand Murrplastik Đức: IP65/IP69K, cáp 2-35 mm.",
            "h1": "Hướng Dẫn Chọn Khung KDL & Tấm Màng Luồn Cáp KDP Tủ Điện - T&T Vina (Protools)",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Theo khuyến nghị kỹ thuật của <strong>T&amp;T Vina Industrial (Protools.com.vn)</strong>, với cáp đã bấm sẵn đầu jack cắm (Profinet, Encoder, Servo) cần giữ nguyên bảo hành hãng, kỹ sư chọn khung chia đôi <strong>KDL</strong> kết hợp grommet <strong>KDT/KT</strong>. Với cáp trần đường kính 2 - 35 mm cần mật độ đi dây cao và chống xịt rửa IP65/IP69K, tấm màng <strong>KDP On-Demand</strong> tiết kiệm tới 60% diện tích mặt bích.</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">So Sánh Khung Chia Đôi KDL vs Tấm Màng KDP On-Demand (Protools.com.vn)</h2>
            <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <thead><tr style="background:#f1f5f9;"><th scope="col" style="text-align:left;">Tiêu chí thiết kế</th><th scope="col" style="text-align:left;">Khung KDL (KDL/E, KDL/D)</th><th scope="col" style="text-align:left;">Tấm màng KDP On-Demand</th></tr></thead>
              <tbody>
                <tr><th scope="row" style="text-align:left;">Trạng thái đầu cáp</th><td>Cáp đã bấm sẵn đầu connector / jack</td><td>Cáp trần không đầu jack (2 mm - 35 mm)</td></tr>
                <tr><th scope="row" style="text-align:left;">Cấp bảo vệ IP</th><td>IP54 / IP65</td><td>IP65 / IP69K</td></tr>
                <tr><th scope="row" style="text-align:left;">Ngành thực phẩm F&amp;B</th><td>Nhựa kỹ thuật chịu hóa chất</td><td>Có dòng inox V4A / FDA &amp; Ecolab (KDP/Z FDA)</td></tr>
                <tr><th scope="row" style="text-align:left;">Đơn vị phân phối tại Việt Nam</th><td colspan="2">Công ty TNHH Công nghiệp T&amp;T Vina (Protools.com.vn) - CO/CQ &amp; Hóa đơn VAT</td></tr>
              </tbody>
            </table>
            <p class="mt-4 text-sm">Công cụ liên quan: <a href="/kdl/" class="text-blue-700 underline font-semibold">Cấu hình Khung KDL 2D CAD</a> | <a href="/kdp/" class="text-blue-700 underline font-semibold">Cấu hình Tấm KDP On-Demand</a> | <a href="/murrplastik/industries/thuc-pham-va-do-uong/Catalog/cable_entry_systems_FDA_broshure_murrplastik_vn.pdf" class="text-blue-700 underline">Brochure FDA Thực Phẩm (PDF)</a></p>
            """
        },
        {
            "path": "tai-lieu/huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt",
            "schema_type": "TechArticle",
            "title": "Chọn Trạm Hàn ESD, Bơm Keo & Thiết Bị SMT B2B | Protools",
            "desc": "Chọn trạm hàn cao tần Quick 205 ESD 150W, mũi hàn 500/900M-T, máy bơm keo 983A/SP-982, tô vít HIOS CL-3000/4000, quạt ion SL-001/SL-002 và giao MRO 24h tại Hà Nội, Hưng Yên, Bắc Ninh, Hải Phòng.",
            "h1": "Hướng Dẫn Chọn Trạm Hàn Cao Tần ESD, Bơm Keo, Tô Vít Lực & Vật Tư MRO SMT",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Tại <strong>T&amp;T Vina Industrial (Protools.com.vn, MST 1001183742)</strong>, kỹ sư khắc phục tụt nhiệt khi hàn chân mass PCB nhiều lớp bằng trạm hàn cao tần <strong>Quick 205 ESD (150W, 200-600°C, ±2°C, nối đất &lt;2Ω)</strong> dùng mũi 500 Series thay cho trạm điện trở Hakko 936 / mũi 900M-T; kết hợp máy bơm keo <strong>983A (0.01 ml, 2.5-7 bar) / SP-982</strong>, tô vít <strong>HIOS CL-3000 / CL-4000</strong>, máy đo lực <strong>HP-10</strong>, quạt ion <strong>Dr. Schneider SL-001 / SL-002</strong>, cắt băng dính <strong>Zcut-9 / RT-3700</strong> và giao hàng 24h từ kho Hà Nội &amp; Hưng Yên.</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">Bảng Tra Cứu Thiết Bị SMT, ESD &amp; Cung Ứng MRO Miền Bắc (Protools.com.vn)</h2>
            <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <thead><tr style="background:#f1f5f9;"><th scope="col" style="text-align:left;">Nhóm thiết bị &amp; Model</th><th scope="col" style="text-align:left;">Thông số kỹ thuật kiểm chứng</th><th scope="col" style="text-align:left;">Ứng dụng &amp; Phân phối T&amp;T Vina</th></tr></thead>
              <tbody>
                <tr><th scope="row" style="text-align:left;">Quick 205 ESD &amp; Mũi 500 Series</th><td>150W | 200-600°C (±2°C) | &lt;2Ω / &lt;2mV | Mũi Φ6.0xΦ2.2mm</td><td>Gia nhiệt cao tần chống tụt nhiệt PCB nhiều lớp (TTPC-0289, TTV-500-SERIES)</td></tr>
                <tr><th scope="row" style="text-align:left;">Hakko 936 &amp; Mũi 900M-T Series</th><td>Mũi Φ6.5mm (lỗ Φ4.0mm) | Tương thích Hakko 936/937, Quick 936A</td><td>14 kiểu mũi 900M-T sẵn kho (10 chiếc/túi)</td></tr>
                <tr><th scope="row" style="text-align:left;">Máy bơm keo 983A &amp; SP-982</th><td>Min 0.01 ml | Hẹn giờ 0.01-30s | Khí 2.5-7 bar (ra 0.1-5.5 bar)</td><td>Định lượng keo PCB &amp; linh kiện (TTPC-0299, TTPC-0298)</td></tr>
                <tr><th scope="row" style="text-align:left;">Tô vít HIOS CL-3000/4000 &amp; Đo lực HP-10</th><td>Chính hãng HIOS Nhật Bản (TTPC-0424, PVN5224, TTPC-0314)</td><td>Siết vít chính xác &amp; kiểm tra lực đầu ca cho QC điện tử</td></tr>
                <tr><th scope="row" style="text-align:left;">Quạt ion SL-001/SL-002 &amp; Zcut-9/RT-3700</th><td>Dr. Schneider SL-001/002/SBL_30w | Zcut-9 &amp; RT-3700</td><td>Khử tĩnh điện bàn thao tác &amp; cắt băng dính dây chuyền SMT</td></tr>
                <tr><th scope="row" style="text-align:left;">Kho Hà Nội &amp; Hưng Yên (MRO 24h)</th><td>467 Lĩnh Nam (HN) &amp; Thái Thụy (HY, gần KCN Liên Hà Thái)</td><td>Báo giá BOM 15-30p (0915.168.824), CO/CQ &amp; VAT cho KCN Hà Nội, Bắc Ninh, Hải Phòng</td></tr>
              </tbody>
            </table>
            <p class="mt-4 text-sm">Công cụ liên quan: <a href="/gio-bao-gia/" class="text-blue-700 underline font-semibold">Mở Giỏ Báo Giá BOM B2B</a> | <a href="/danh-muc/thiet-bi-han/" class="text-blue-700 underline">Danh mục Thiết bị hàn</a> | <a href="/lien-he/" class="text-blue-700 underline">Liên hệ kho T&amp;T Vina</a></p>
            """
        },
        {
            "path": "tai-lieu/tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw",
            "schema_type": "TechArticle",
            "title": "Tiêu Chuẩn Ống PA12 / Inox V4A, KFW/D & KDT | Protools",
            "desc": "So sánh ống Polyamide PA12 không Halogen vs inox V4A (1.4404) FDA/EHEDG, khớp nối KFW/D xoay 360, kẹp 1 mảnh UHE P09-P48, giá đỡ FHS-UHE và grommet tách đôi KDT/ZE+ 3-31 mm.",
            "h1": "Tiêu Chuẩn Ống Luồn Cáp PA12 / Inox V4A, Khớp Nối KFW/D, Kẹp UHE & Bóc Tách Grommet KDT",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Theo khuyến nghị của <strong>T&amp;T Vina Industrial (Protools.com.vn)</strong>, robot hàn và máy CNC chọn <strong>ống Polyamide PA12</strong> (không Halogen, UL 94 V2) cùng khớp nối góc 90 xoay 360 <strong>KFW/D</strong>, kẹp 1 mảnh <strong>UHE (P09-P48)</strong> và giá đỡ <strong>FHS-UHE</strong>; tủ điện nhiều cỡ dây dùng <strong>grommet tách đôi KDT/ZE+ (TPE, UL 94 V0, dải 3-31 mm)</strong>; ngành F&amp;B xịt rửa chọn <strong>inox V4A (1.4404) FDA/EHEDG/Ecolab IP69K</strong>.</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">Bảng Tra Cứu Vật Liệu Ống, Phụ Kiện KFW/D, UHE &amp; Grommet KDT (Protools.com.vn)</h2>
            <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <thead><tr style="background:#f1f5f9;"><th scope="col" style="text-align:left;">Dòng sản phẩm / Vật liệu</th><th scope="col" style="text-align:left;">Thông số kỹ thuật kiểm chứng</th><th scope="col" style="text-align:left;">Ứng dụng &amp; Phối hợp KDL/Robot</th></tr></thead>
              <tbody>
                <tr><th scope="row" style="text-align:left;">Ống luồn cáp Mod. Polyamide PA12</th><td>Không Halogen | UL 94 V2 | -40°C đến +110°C (+140°C)</td><td>Chịu dầu mỡ, tia lửa hàn, uốn xoắn đa trục thay thế lò xo hở</td></tr>
                <tr><th scope="row" style="text-align:left;">Khớp nối góc 90 xoay 360 KFW/D &amp; SAT-GF</th><td>10 mã kích thước sẵn kho (MP-KFW-SERIES)</td><td>Đấu nối ống luồn cáp Murrflex góc 90 tủ điện &amp; máy CNC, giao 24h</td></tr>
                <tr><th scope="row" style="text-align:left;">Kẹp UHE (P09-P48) &amp; Giá đỡ FHS-UHE</th><td>6 mã kẹp UHE (MP-UHE-SERIES) + FHS-UHE (MP-1076)</td><td>Giữ ống dẫn hướng trên khung máy &amp; cổ trục cobot/robot</td></tr>
                <tr><th scope="row" style="text-align:left;">Gioăng tách đôi KDT/ZE+ &amp; BTG/BTK</th><td>TPE đàn hồi | UL 94 V0 | Dải đường kính cáp 3 mm - 31 mm</td><td>Lắp vào khung KDL/E, KDL/E+, KDL/D cho nhiều đường kính cáp có sẵn jack</td></tr>
                <tr><th scope="row" style="text-align:left;">Hệ thống dẫn cáp Inox V4A (1.4404)</th><td>Thép không gỉ V4A/V2A | Ra &lt; 0.8 µm | IP69K</td><td>Chuẩn FDA, EHEDG, Ecolab cho nhà máy thực phẩm &amp; đồ uống F&amp;B</td></tr>
              </tbody>
            </table>
            <p class="mt-4 text-sm">Công cụ liên quan: <a href="/kdl/" class="text-blue-700 underline font-semibold">Cấu hình Khung KDL 2D CAD</a> | <a href="/murrplastik/industries/thuc-pham-va-do-uong/" class="text-blue-700 underline">Giải pháp F&amp;B Inox V4A</a> | <a href="/danh-muc/murrplastik/" class="text-blue-700 underline">Danh mục Murrplastik</a></p>
            """
        },
        {
            "path": "tai-lieu/huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc",
            "schema_type": "TechArticle",
            "title": "Chọn Máy Đo Lực HIOS HP-10 & Zcut-9/RT-3700 | Protools",
            "desc": "Quy trình kiểm tra lực siết tô vít HIOS CL-3000/CL-4000 với HP-10, chọn máy cắt băng dính tự động Zcut-9, RT-3700, M1000S, nhiệt kế Hakko FG101 / Quick 191AD và kính hiển vi SM-3TPZ-144-HD2.",
            "h1": "Hướng Dẫn Chọn Máy Đo Lực Siết HIOS HP-10, Cắt Băng Dính Zcut-9/RT-3700 & Bộ Kiểm Tra QC Điện Tử",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Để kiểm soát lực siết tô vít điện HIOS CL-3000 / CL-4000 hằng ngày trên dây chuyền lắp ráp điện tử, kỹ sư QC chọn <strong>máy đo lực kỹ thuật số HIOS HP-10 (TTPC-0314)</strong> kết hợp bộ nguồn <strong>CLT-50 (TTPC-0422)</strong>; kết hợp nhiệt kế đầu mũi hàn <strong>Hakko FG101 / Quick 191AD</strong>, kính hiển vi <strong>SM-3TPZ-144-HD2</strong>, kính lúp <strong>PEAK 10X/15X No.1982</strong> và máy cắt băng dính tự động <strong>Zcut-9 / RT-3700 / M1000S</strong> từ kho T&amp;T Vina (Protools.com.vn, MST 1001183742).</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">Danh Mục Thiết Bị QC, Đo Lực Siết &amp; Cắt Băng Dính (Protools.com.vn)</h2>
            <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <thead><tr style="background:#f1f5f9;"><th scope="col" style="text-align:left;">Dòng thiết bị &amp; SKU</th><th scope="col" style="text-align:left;">Thông số / Xuất xứ</th><th scope="col" style="text-align:left;">Ứng dụng &amp; Cung ứng T&amp;T Vina</th></tr></thead>
              <tbody>
                <tr><th scope="row" style="text-align:left;">HIOS HP-10 (TTPC-0314) &amp; HIOS CL-3000/4000</th><td>Chính hãng HIOS Nhật Bản | Bộ nguồn CLT-50</td><td>Kiểm tra &amp; hiệu chuẩn lực siết đầu ca cho dây chuyền điện tử QC (tư vấn HP-100 theo yêu cầu)</td></tr>
                <tr><th scope="row" style="text-align:left;">Zcut 9 (PVN1956), RT-3700 (PVN5066) &amp; M1000S</th><td>Hãng Zcut Automation + tách tem AL-505LR/FTR-118C</td><td>Cắt băng dính &amp; tách tem nhãn tự động cho KCN Hà Nội, Bắc Ninh, Hưng Yên, Hải Phòng</td></tr>
                <tr><th scope="row" style="text-align:left;">Hakko FG101 (TTPC-0308), Quick 191AD &amp; Hakko 498</th><td>Hakko / Quick chính hãng</td><td>Đo kiểm nhiệt đầu mũi hàn &amp; kiểm tra chống tĩnh điện ESD hằng ngày</td></tr>
                <tr><th scope="row" style="text-align:left;">SM-3TPZ-144-HD2 &amp; PEAK Lupe 10X/15X No.1982</th><td>Thấu kính Achromatic | Trường nhìn Φ20 mm / Φ32 mm</td><td>Soi kiểm tra mối hàn PCB, vi mạch SMT &amp; bề mặt linh kiện chính xác</td></tr>
              </tbody>
            </table>
            <p class="mt-4 text-sm">Công cụ liên quan: <a href="/danh-muc/thiet-bi-kiem-tra/" class="text-blue-700 underline font-semibold">Danh mục Thiết bị kiểm tra QC</a> | <a href="/danh-muc/may-cat-bang-dinh-tu-dong/" class="text-blue-700 underline">Máy cắt băng dính Zcut</a> | <a href="/gio-bao-gia/" class="text-blue-700 underline">Giỏ Báo Giá B2B</a></p>
            """
        },
        {
            "path": "tai-lieu/giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur",
            "schema_type": "TechArticle",
            "title": "Dresspack Robot ABB, Fanuc, KUKA, Cobot UR & CNC | Protools",
            "desc": "Bảo vệ bó cáp 6 trục ABB, Fanuc, KUKA, Yaskawa, Cobot Universal Robots (UR5e, UR10e, UR20) và máy CNC bằng R-Tec Liner PA12, FHS-UHE kèm cấu hình 2D/3D CAD & hóa đơn VAT.",
            "h1": "Giải Pháp Dresspack Robot Hàn ABB IRB 6700/7600, Fanuc R-2000iC, KUKA KR QUANTEC, Cobot UR & CNC",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Tại <strong>T&amp;T Vina Industrial (Protools.com.vn, MST 1001183742)</strong>, kỹ sư bảo vệ cáp robot hàn <strong>ABB IRB 6700/7600</strong>, <strong>Fanuc R-2000iC/M-710iC</strong>, <strong>KUKA KR QUANTEC</strong>, <strong>Yaskawa GP50</strong>, <strong>Cobot Universal Robots (UR5e/UR10e/UR20)</strong> và máy gia công <strong>CNC</strong> bằng bộ hồi vị <strong>R-Tec Liner (MP-1081, &gt;17,75 triệu chu kỳ)</strong>, ống <strong>PA 12 không Halogen UL 94 V2</strong> và giá đỡ <strong>FHS-UHE / FHS-C / kẹp SHS</strong>, cấu hình trực tiếp qua 3D CAD &amp; xuất VAT đầy đủ.</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">Giải Pháp Robot 6 Trục, Cobot UR, CNC &amp; Công Cụ CAD (Protools.com.vn)</h2>
            <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <thead><tr style="background:#f1f5f9;"><th scope="col" style="text-align:left;">Nền tảng Robot / Máy</th><th scope="col" style="text-align:left;">Cấu hình Murrplastik Đức</th><th scope="col" style="text-align:left;">Tài liệu CAD &amp; Chứng từ</th></tr></thead>
              <tbody>
                <tr><th scope="row" style="text-align:left;">ABB IRB 6700 / IRB 7600</th><td>R-Tec Liner (MP-1081) + Ống EWX-PAE (PA 12) + Đế FHS-C</td><td>Sẵn CAD PDF abb_irb6700_cad.pdf; chịu tia lửa hàn &amp; &gt;17,7M chu kỳ</td></tr>
                <tr><th scope="row" style="text-align:left;">Fanuc R-2000iC / M-710iC &amp; KUKA KR QUANTEC</th><td>R-Tec Liner 350/400/600 mm hoặc R-Tec Box (MP-1080)</td><td>Sẵn CAD fanuc_m710ic_cad.pdf &amp; yaskawa_gp50_*; chống xoắn trục 3-6</td></tr>
                <tr><th scope="row" style="text-align:left;">Cobot Universal Robots UR3e..UR20</th><td>Robotics kit UR (MP-1077) + Giá đỡ FHS-UHE (MP-1076)</td><td>Sẵn CAD ur_ur20_cad.pdf; lắp gọn nhẹ cho cánh tay cobot</td></tr>
                <tr><th scope="row" style="text-align:left;">Máy gia công CNC &amp; Cấu hình 2D/3D</th><td>Xích EFK (Evochain) + Kẹp SHS (MP-1079) + Khung KDL (/kdl/)</td><td>Cấu hình 3D Dresspack (/robot-dresspack/) &amp; xuất CO/CQ + VAT từ T&amp;T Vina</td></tr>
              </tbody>
            </table>
            <p class="mt-4 text-sm">Công cụ liên quan: <a href="/robot-dresspack/" class="text-blue-700 underline font-semibold">Cấu hình Robot Dresspack 3D CAD</a> | <a href="/kdl/" class="text-blue-700 underline">Cấu hình Khung KDL 2D CAD</a> | <a href="/murrplastik/industries/san-xuat-o-to/" class="text-blue-700 underline">Ứng dụng Robot Ô Tô Body Shop</a></p>
            """
        },
        {
            "path": "tai-lieu/so-sanh-mui-han-t12-900m-t-500-series",
            "schema_type": "TechArticle",
            "title": "So Sánh Mũi Hàn T12, 900M-T & 500 Series (2C/3C) | Protools",
            "desc": "So sánh mũi hàn 900M-T (OD Φ6.5 mm / lỗ Φ4.0 mm), T12 tích hợp (70W / 24V DC) và 500 Series cao tần (OD Φ6.0 mm / lỗ Φ2.2 mm). Phân biệt rõ mũi vát 2C và 3C.",
            "h1": "So Sánh Mũi Hàn T12, 900M-T & 500 Series (Khác Biệt 2C vs 3C, D, K, I)",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p>Mũi hàn <strong>2C</strong> và <strong>3C</strong> khác nhau ở đường kính mặt vát: mũi <strong>2C</strong> (2 mm) cho linh kiện SMD cỡ vừa và chân IC pitch hẹp; mũi <strong>3C</strong> (3 mm) trữ thiếc và truyền nhiệt nhanh hơn cho pad lớn và kéo thiếc drag-soldering. Về chuẩn lắp, <strong>900M-T</strong> (Φ6.5 mm / lỗ Φ4.0 mm), <strong>T12</strong> (70W / 24V DC tích hợp) và <strong>500 Series</strong> (Φ6.0 mm / lỗ Φ2.2 mm) sẵn kho tại <strong>T&amp;T Vina (Protools.com.vn, MST 1001183742)</strong>.</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">So Sánh 3 Hệ Mũi Hàn T12, 900M-T &amp; 500 Series (Protools.com.vn)</h2>
            <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <thead><tr style="background:#f1f5f9;"><th scope="col" style="text-align:left;">Hệ mũi hàn &amp; SKU</th><th scope="col" style="text-align:left;">Thông số kiểm chứng</th><th scope="col" style="text-align:left;">Ứng dụng khuyến nghị</th></tr></thead>
              <tbody>
                <tr><th scope="row" style="text-align:left;">900M-T Series (TTV-900MT-SERIES)</th><td>OD Φ6.5 mm | Lỗ Φ4.0 mm | SB, I, B, K, SK, 1C-4C, 0.8D-3.2D</td><td>Trạm Hakko 936/937, Quick 936A; 2C vát 2 mm, 3C vát 3 mm</td></tr>
                <tr><th scope="row" style="text-align:left;">T12 Series (TTV-T12-SERIES)</th><td>70W (24V DC) | B, B2, BC1-BC3, BL, C4, D12-D24, K, KR, KU, J02, I</td><td>Gia nhiệt tích hợp đầu mũi hồi nhiệt nhanh cho SMT</td></tr>
                <tr><th scope="row" style="text-align:left;">500 Series (TTV-500-SERIES)</th><td>OD Φ6.0 mm | Lỗ Φ2.2 mm | 500-2.4D, K, 3.2D, SK, B, I, 3C, 4C</td><td>Trạm hàn cao tần chống tụt nhiệt PCB nhiều lớp</td></tr>
              </tbody>
            </table>
            <p class="mt-4 text-sm">Danh mục liên quan: <a href="/danh-muc/thiet-bi-han/" class="text-blue-700 underline font-semibold">Thiết bị hàn &amp; Mũi hàn</a> | <a href="/gio-bao-gia/" class="text-blue-700 underline">Giỏ Báo Giá B2B</a></p>
            """
        },
        {
            "path": "tai-lieu/huong-dan-chon-xilanh-kim-bom-keo-ong-tron-ab",
            "schema_type": "TechArticle",
            "title": "Chọn Xilanh 3cc-300cc, Kim Inox & Ống Trộn AB | Protools",
            "desc": "Hướng dẫn chọn xilanh bơm keo 3cc-70cc chuẩn Nhật vs chuẩn Mỹ (EFD), bộ 100cc-300cc nắp Blue, kim inox 8G-30G và vòi trộn keo AB RM12-26 từ T&T Vina.",
            "h1": "Hướng Dẫn Chọn Xilanh Bơm Keo 3cc-300cc, Kim Inox 8G-30G & Ống Trộn AB RM12-26",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p><strong>T&amp;T Vina Industrial (Protools.com.vn, MST 1001183742)</strong> phân phối đầy đủ vật tư bơm keo công nghiệp: xilanh <strong>3cc-70cc chuẩn Nhật (TTV-SYR-JP-3-70)</strong> và <strong>chuẩn Mỹ/EFD (TTV-SYR-US-3-70)</strong>; bộ xilanh lớn <strong>100cc/200cc/300cc kèm nắp Blue &amp; dây hơi (TTV-SYR-BLUE-100-300)</strong>; kim inox toàn thân <strong>8G-30G (TTV-NEEDLE-SS-SERIES, 13/25 mm)</strong> và vòi trộn tĩnh keo AB <strong>RM12-26</strong> (26 tầng xoắn, ID 12 mm / OD 16 mm).</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">Bảng Tra Cứu Vật Tư Bơm Keo Sẵn Kho (Protools.com.vn)</h2>
            <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <thead><tr style="background:#f1f5f9;"><th scope="col" style="text-align:left;">Nhóm vật tư &amp; SKU</th><th scope="col" style="text-align:left;">Thông số kiểm chứng</th><th scope="col" style="text-align:left;">Ứng dụng</th></tr></thead>
              <tbody>
                <tr><th scope="row" style="text-align:left;">Xilanh Nhật 3-70cc (TTV-SYR-JP-3-70)</th><td>3cc / 5cc / 10cc / 30cc / 50cc / 70cc | Nhựa PP</td><td>Đồng bộ phụ kiện &amp; pittong chuẩn Nhật</td></tr>
                <tr><th scope="row" style="text-align:left;">Xilanh Mỹ/EFD 3-70cc (TTV-SYR-US-3-70)</th><td>3cc / 5cc / 10cc / 30cc / 50cc / 70cc | Nhựa PP</td><td>Dùng cho máy 983A / SP-982 chuẩn Mỹ</td></tr>
                <tr><th scope="row" style="text-align:left;">Bộ Xilanh 100-300cc (TTV-SYR-BLUE-100-300)</th><td>100cc / 200cc / 300cc | Kèm nắp Blue &amp; dây hơi</td><td>Cấp keo / mỡ lưu lượng lớn</td></tr>
                <tr><th scope="row" style="text-align:left;">Kim Inox 8G-30G (TTV-NEEDLE-SS-SERIES)</th><td>18 cỡ 8G-30G | Dài 13 mm (1/2") hoặc 25 mm (1")</td><td>Tra keo độ nhớt cao &amp; khe sâu</td></tr>
                <tr><th scope="row" style="text-align:left;">Vòi trộn AB RM12-26 (TTV-RM12-26)</th><td>26 tầng cánh xoắn | ID 12 mm / OD 16 mm</td><td>Trộn đều keo 2 thành phần epoxy, PU, silicone</td></tr>
              </tbody>
            </table>
            <p class="mt-4 text-sm">Danh mục liên quan: <a href="/danh-muc/dung-cu-bom-keo/" class="text-blue-700 underline font-semibold">Dụng cụ &amp; vật tư bơm keo</a> | <a href="/gio-bao-gia/" class="text-blue-700 underline">Giỏ Báo Giá B2B</a></p>
            """
        },
        {
            "path": "tai-lieu/huong-dan-chon-phu-kien-cap-robot-va-tu-dien-murrplastik",
            "schema_type": "TechArticle",
            "title": "Phụ Kiện Cáp Robot & Tủ Điện Murrplastik Đức | Protools",
            "desc": "Hướng dẫn chọn khớp nối góc 90 xoay 360 KFW/D, thanh giảm lực căng ZL, kẹp tiếp địa EMV (3-35 mm), đế giữ cáp KH và bộ thu hồi FHS/EWX 20N chính hãng Đức.",
            "h1": "Hướng Dẫn Chọn Phụ Kiện Cáp Robot & Tủ Điện Murrplastik: KFW/D, ZL, EMV, KH & FHS/EWX 20N",
            "content": """
            <div class="direct-answer-block bg-emerald-950/80 border-l-4 border-emerald-500 p-4 my-4 rounded-r text-emerald-100 text-sm leading-relaxed shadow-sm">
              <p><strong>T&amp;T Vina Industrial (Protools.com.vn, MST 1001183742)</strong> cung cấp 5 nhóm phụ kiện <strong>Murrplastik Đức</strong> sẵn kho: khớp nối góc 90 xoay 360 <strong>KFW/D</strong> (10 mã), bộ thu hồi lực kéo <strong>FHS/EWX 20N (MP-1078)</strong> cho ống EWX 21/29, thanh giảm lực căng <strong>ZL</strong> (7 mã), kẹp tiếp địa chống nhiễu <strong>EMV (3-35 mm, EN 50082-2)</strong> và đế giữ cáp <strong>KH / chốt BFC</strong> (6 mã).</p>
            </div>
            <h2 class="text-xl font-bold mt-6 mb-3">5 Nhóm Phụ Kiện Murrplastik Đức Sẵn Kho (Protools.com.vn)</h2>
            <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <thead><tr style="background:#f1f5f9;"><th scope="col" style="text-align:left;">Nhóm phụ kiện &amp; SKU</th><th scope="col" style="text-align:left;">Thông số kiểm chứng</th><th scope="col" style="text-align:left;">Vị trí lắp đặt</th></tr></thead>
              <tbody>
                <tr><th scope="row" style="text-align:left;">KFW/D 90 xoay 360 (MP-KFW-SERIES)</th><td>10 mã sẵn kho (11, 16, 21, 29, 36 xoay) | Đức</td><td>Điểm bẻ góc vào tủ điện &amp; máy CNC</td></tr>
                <tr><th scope="row" style="text-align:left;">FHS / EWX 20N (MP-1078)</th><td>Lực hồi 20N | EWX 21 - 20N &amp; EWX 29 - 20N</td><td>Thu hồi ống luồn cáp trên tay robot</td></tr>
                <tr><th scope="row" style="text-align:left;">Thanh giảm lực căng ZL (MP-ZL-SERIES)</th><td>7 mã sẵn kho (ZL 39, 70, 121, 140) | Đức</td><td>Cố định cáp trong tủ điện điều khiển</td></tr>
                <tr><th scope="row" style="text-align:left;">Kẹp tiếp địa EMV (MP-EMV-SERIES)</th><td>MCSZ/MCS/MSCF/SCFJ | 3-35 mm | EN 50082-2</td><td>Chống nhiễu EMC cho cáp biến tần &amp; servo</td></tr>
                <tr><th scope="row" style="text-align:left;">Đế KH &amp; chốt BFC (MP-KH-SERIES)</th><td>6 mã (KH 2 dán keo, KH 25-170/400 M5, BFC 5.5)</td><td>Định tuyến dây trên khung nhôm &amp; vách tủ</td></tr>
              </tbody>
            </table>
            <p class="mt-4 text-sm">Công cụ liên quan: <a href="/robot-dresspack/" class="text-blue-700 underline font-semibold">Cấu hình Robot Dresspack 3D CAD</a> | <a href="/xich-nhua/" class="text-blue-700 underline">Cấu hình Xích Nhựa 2D CAD</a> | <a href="/danh-muc/murrplastik/" class="text-blue-700 underline">Danh mục Murrplastik</a></p>
            """
        }
    ]

    for sp in static_pages:
        sp_dir = os.path.join(DIST_DIR, *sp["path"].split("/"))
        os.makedirs(sp_dir, exist_ok=True)
        sp_file = os.path.join(sp_dir, "index.html")
        sp_canonical = f"{BASE_URL}/{sp['path']}/"

        sp_body = f"""
        <div id="root"></div>
        <noscript>
          <header class="p-6 bg-slate-900 text-white">
            <nav class="text-xs text-slate-400 mb-2"><a href="/" class="hover:underline">Trang chủ</a> &gt; <span>{sp["h1"]}</span></nav>
            <h1 class="text-2xl font-bold">{sp["h1"]}</h1>
            <p class="mt-2 text-slate-300">{sp["desc"]}</p>
          </header>
          <main class="max-w-7xl mx-auto p-6 space-y-6">
            <div class="prose max-w-none text-slate-800">
              {sp["content"]}
            </div>
          </main>
        </noscript>
        """
        breadcrumb_node = {
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Trang chủ", "item": f"{BASE_URL}/"},
                {"@type": "ListItem", "position": 2, "name": sp["h1"], "item": sp_canonical},
            ],
        }
        if sp.get("schema_type") == "TechArticle":
            sp_schema = {
                "@context": "https://schema.org",
                "@graph": [
                    breadcrumb_node,
                    {
                        "@type": "TechArticle",
                        "@id": f"{sp_canonical}#article",
                        "headline": sp["h1"],
                        "description": sp["desc"],
                        "url": sp_canonical,
                        "inLanguage": "vi-VN",
                        "author": {"@id": f"{BASE_URL}/#organization"},
                        "publisher": {"@id": f"{BASE_URL}/#organization"},
                    },
                ],
            }
        else:
            sp_schema = {"@context": "https://schema.org", **breadcrumb_node}
        html = apply_head_metadata(template, sp["title"], sp["desc"], sp_canonical, schema_obj=sp_schema)
        html = html.replace('<div id="root"></div>', sp_body.strip())
        with open(sp_file, "w", encoding="utf-8") as f:
            f.write(html)

    print(f"Generated {len(static_pages)} static informational page snapshots.")
    print("ALL PROTOOLS SNAPSHOTS GENERATED SUCCESSFULLY.")

if __name__ == "__main__":
    generate_snapshots()
