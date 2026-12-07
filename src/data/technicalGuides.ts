export interface TechnicalGuideSpecRow {
  parameter: string;
  value: string;
  note: string;
}

export interface TechnicalGuideContent {
  slug: string;
  code: 'TC-01' | 'TC-02' | 'TC-03' | 'TC-04';
  groupCode: 'AUR' | 'KDH' | 'SMT' | 'SUV';
  guideBadge?: string;
  title: string;
  subtitle: string;
  description: string;
  canonicalUrl: string;
  directAnswer: string;
  updatedAt: string;
  specsTableTitle: string;
  specsHeaders: [string, string, string];
  specsRows: TechnicalGuideSpecRow[];
  checklistTitle: string;
  checklistSteps: string[];
  configurators: Array<{ label: string; href: string; tab: string }>;
  relatedSkus: string[];
  pdfDocs: Array<{ label: string; href: string }>;
  caseStudySummary: {
    heading: string;
    body: string;
    docLabel: string;
    docHref: string;
  };
}

export const TECHNICAL_GUIDES: TechnicalGuideContent[] = [
  {
    slug: 'huong-dan-chon-robot-dresspack',
    code: 'TC-01',
    groupCode: 'AUR',
    title: 'Hướng Dẫn Chọn Robot Dresspack & Bộ Hồi Vị R-Tec Liner (Murrplastik AUR/EFK)',
    subtitle: 'Tiêu chuẩn bảo vệ bó cáp trục 3-6 cho ABB, Fanuc, KUKA, Yaskawa & Universal Robots',
    description:
      'Hướng dẫn kỹ thuật chọn hệ thống Robot Dresspack R-Tec Liner Murrplastik Đức: vật liệu PA 12 chống cháy UL 94 V2, hành trình hồi vị 350-600 mm, >17.7 triệu chu kỳ uốn mỏi, kèm liên kết 3D CAD.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-chon-robot-dresspack/',
    directAnswer:
      'Để tránh xoắn đứt cáp nguồn, cáp tín hiệu và ống khí trên tay robot 6 trục, đội ngũ kỹ thuật T&T Vina Industrial (Protools.com.vn) khuyến nghị tính đúng bán kính uốn tối thiểu, chọn ống luồn Polyamide PA 12 kết hợp bộ hồi vị R-Tec Liner (MP-1081, vỏ nhôm dẫn hướng tuyến tính 350 / 400 / 600 mm đạt >17,7 triệu chu kỳ) cho hành trình dài hoặc R-Tec Box (MP-1080, vỏ hộp nhựa PP) khi cần tiết kiệm không gian cánh tay robot.',
    updatedAt: '2026-12-03',
    specsTableTitle: 'Thông Số R-Tec Liner (MP-1081) vs R-Tec Box (MP-1080) - T&T Vina (Protools.com.vn)',
    specsHeaders: ['Thông số kỹ thuật', 'Giá trị kiểm chứng (Protools / Murrplastik)', 'Ý nghĩa vận hành'],
    specsRows: [
      {
        parameter: 'So sánh R-Tec Liner MP-1081 vs R-Tec Box MP-1080',
        value: 'MP-1081: Thanh nhôm tuyến tính 350-600 mm | MP-1080: Hộp nhựa PP gọn nhẹ',
        note: 'Phân phối chính hãng & cấu hình 3D CAD tại VN bởi T&T Vina (Protools.com.vn)'
      },
      {
        parameter: 'Vật liệu ống luồn cáp',
        value: 'Mod. Polyamide PA 12 (không Halogen)',
        note: 'Chịu dầu mỡ công nghiệp, hóa chất tẩy rửa và tia lửa hàn xói mòn'
      },
      {
        parameter: 'Độ bền chu kỳ uốn mỏi',
        value: '> 17.700.000 chu kỳ (219 ngày kiểm thử lab)',
        note: 'Giảm dừng máy ngoài kế hoạch ở các trạm hàn và gắp phôi liên tục'
      },
      {
        parameter: 'Hành trình hồi vị lò xo',
        value: '350 mm / 400 mm / 600 mm (hộp kín)',
        note: 'Triệt tiêu hiện tượng văng võng cáp khi robot xoay vặn trục 5 và trục 6'
      },
      {
        parameter: 'Cấp chống cháy & An toàn điện',
        value: 'UL 94: V2 tự dập tắt | DIN EN 60204-1',
        note: 'Đáp ứng tiêu chuẩn PCCC và an toàn tủ/máy tự động hóa FDI'
      },
      {
        parameter: 'Dải nhiệt độ làm việc',
        value: '-40°C đến +110°C (ngắn hạn +140°C)',
        note: 'Vận hành ổn định trong xưởng hàn Body Shop và đúc áp lực'
      }
    ],
    checklistTitle: 'Quy Trình 4 Bước Bóc Tách Bộ Dresspack Robot Chuẩn Xác',
    checklistSteps: [
      'Xác định model robot và tải trọng (ví dụ ABB IRB 6700, Fanuc M-710iC, Yaskawa GP50, UR20).',
      'Liệt kê đường kính ngoài (OD) toàn bộ dây nguồn motor, dây tín hiệu encoder và ống khí đi trong bó cáp.',
      'Chọn đường kính ống bảo vệ EW/EWX sao cho hệ số điền đầy <= 70% tiết diện lòng ống để cáp trượt tự do.',
      'Chạy công cụ Cấu hình Robot Dresspack 3D CAD để kiểm tra mặt bích gá trục 3, đai kẹp FHS-C và xuất danh sách mã đặt hàng.'
    ],
    configurators: [
      {
        label: 'Mở Cấu Hình Robot Dresspack 3D CAD',
        href: '/robot-dresspack/',
        tab: 'robot-dresspack'
      }
    ],
    relatedSkus: ['MP-FHS-SERIES', 'MP-UHS-SERIES'],
    pdfDocs: [
      { label: 'Báo cáo thử nghiệm R-Tec Liner (>17.7M chu kỳ)', href: '/murrplastik/assets/docs/Internal%20Test%20Report%20R-Tec%20Liner.pdf' },
      { label: 'CAD PDF - ABB IRB 6700', href: '/documents/cad/abb_irb6700_cad.pdf' },
      { label: 'CAD PDF - Fanuc M-710iC', href: '/documents/cad/fanuc_m710ic_cad.pdf' },
      { label: 'CAD PDF - Universal Robots UR20', href: '/documents/cad/ur_ur20_cad.pdf' },
      { label: 'CAD PDF - Yaskawa GP50 Full Set', href: '/documents/cad/yaskawa_gp50_full_cad.pdf' }
    ],
    caseStudySummary: {
      heading: 'Dữ Liệu Kiểm Chứng Độ Bền R-Tec Liner Từ Phòng Lab Murrplastik',
      body: 'Theo tài liệu Internal Test Report R-Tec Liner, cụm ống dẫn hướng và cơ cấu hồi vị hộp kín hoàn thành hơn 17,7 triệu chu kỳ chuyển động xoắn/gập trong 219 ngày kiểm thử liên tục, hạn chế ma sát mài mòn vỏ cáp so với phương án treo lò xo hở.',
      docLabel: 'Tải Internal Test Report R-Tec Liner (PDF 181 KB)',
      docHref: '/murrplastik/assets/docs/Internal%20Test%20Report%20R-Tec%20Liner.pdf'
    }
  },
  {
    slug: 'huong-dan-chon-khung-tam-luon-cap-kdl-kdp',
    code: 'TC-02',
    groupCode: 'KDH',
    title: 'Hướng Dẫn Chọn Khung KDL & Tấm Màng Luồn Cáp KDP Tủ Điện (Murrplastik KDH)',
    subtitle: 'So sánh kỹ thuật giải pháp luồn cáp có đầu jack (KDL) và cáp trần mật độ cao (KDP IP65/IP69K)',
    description:
      'So sánh chi tiết khung luồn cáp chia đôi KDL/E, KDL/D và tấm màng KDP On-Demand của Murrplastik Đức: lựa chọn theo loại đầu jack, IP65/IP69K, đường kính cáp 2-35 mm và chuẩn FDA ngành thực phẩm.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp/',
    directAnswer:
      'Khi đưa cáp đã bấm sẵn đầu jack cắm (Profinet, Encoder, Servo Siemens/Fanuc/SEW) vào tủ điện mà vẫn cần giữ bảo hành cáp của hãng, kỹ sư chọn khung chia đôi KDL kết hợp grommet KT. Ngược lại, với cáp trần chưa bấm đầu cần mật độ đi dây cao và chống xịt rửa IP65/IP69K, tấm màng KDP On-Demand tiết kiệm đến 60% diện tích mặt bích.',
    updatedAt: '2026-12-01',
    specsTableTitle: 'Ma Trận So Sánh Khung KDL vs Tấm Màng KDP On-Demand',
    specsHeaders: ['Tiêu chí thiết kế', 'Khung chia đôi KDL (KDL/E, KDL/D, KDL/H)', 'Tấm màng KDP On-Demand (KDP/Z, KDP/ZR)'],
    specsRows: [
      {
        parameter: 'Trạng thái đầu cáp',
        value: 'Cáp đã bấm sẵn đầu connector / jack lớn',
        note: 'Cáp trần không đầu jack (đâm xuyên màng định hình)'
      },
      {
        parameter: 'Dải đường kính cáp',
        value: 'Theo từng cỡ grommet KT tương ứng',
        note: '2 mm - 35 mm trên cùng một mặt bích KDP'
      },
      {
        parameter: 'Cấp bảo vệ chống bụi nước',
        value: 'IP54 / IP65 (tùy biến dòng khung KDL/E+, KDL/D)',
        note: 'IP65 / IP69K chịu tia nước áp lực cao'
      },
      {
        parameter: 'Mật độ đi dây & Tiết kiệm không gian',
        value: 'Gọn hơn ốc siết cáp cable gland truyền thống',
        note: 'Tiết kiệm tới 60% diện tích khoét lỗ mặt bích tủ điện'
      },
      {
        parameter: 'Tùy chọn ngành thực phẩm (F&B)',
        value: 'Phiên bản nhựa kỹ thuật chịu hóa chất tẩy rửa',
        note: 'Dòng KDP/Z FDA & Ecolab kháng khuẩn cho dây chuyền đồ uống'
      }
    ],
    checklistTitle: 'Quy Trình 4 Bước Chọn KDL/KDP Cho Tủ Điều Khiển',
    checklistSteps: [
      'Phân nhóm dây: tách riêng cáp có sẵn đầu jack lớn (dùng KDL + grommet KT) và cáp điều khiển/cảm biến trần (dùng KDP).',
      'Đo kích thước lỗ khoét (cut-out) tiêu chuẩn 24-pole / 16-pole hoặc lỗ tròn M32 / M50 / M63 trên vách tủ.',
      'Chặn sẵn các vị trí grommet dự phòng bằng nút bịt BSP / BS-KDP-Z để đảm bảo kín IP65 và mở rộng sau này.',
      'Sử dụng Cấu hình KDL 2D CAD hoặc Cấu hình KDP On-Demand để chọn ma trận lỗ và xuất danh mục mã SKU sang giỏ báo giá.'
    ],
    configurators: [
      { label: 'Mở Cấu Hình Khung KDL 2D CAD', href: '/kdl/', tab: 'kdl-configurator' },
      { label: 'Mở Cấu Hình Tấm KDP On-Demand', href: '/kdp/', tab: 'kdp-configurator' }
    ],
    relatedSkus: ['MP-KDLD-SERIES', 'MP-KDLE-SERIES', 'MP-KDPZ-SERIES', 'MP-KDPZR-SERIES', 'MP-KDT-SERIES', 'MP-BSP-SERIES'],
    pdfDocs: [
      { label: 'Brochure Hệ thống luồn cáp chuẩn FDA (Tiếng Việt)', href: '/murrplastik/industries/thuc-pham-va-do-uong/Catalog/cable_entry_systems_FDA_broshure_murrplastik_vn.pdf' },
      { label: 'Poster Giải pháp bảo vệ cáp F&B IP69K (Tiếng Việt)', href: '/murrplastik/industries/thuc-pham-va-do-uong/Catalog/Poster_A2_FoodBeverage_murrplastik_preview_VN.pdf' }
    ],
    caseStudySummary: {
      heading: 'Tài Liệu Ứng Dụng Quốc Tế: Bảo Vệ Cáp Chuẩn Vệ Sinh F&B',
      body: 'Trong tài liệu công bố của Murrplastik cho dây chuyền chiết rót và đóng gói thực phẩm, việc chuẩn hóa hệ thống luồn cáp kháng hóa chất chuẩn FDA/IP69K giúp rửa trôi vòi xịt trực tiếp mà không đọng cặn bẩn hay xâm nhập ẩm vào tủ điều khiển.',
      docLabel: 'Tải Case Study F&B Murrplastik (PDF 7.5 MB)',
      docHref: '/murrplastik/industries/thuc-pham-va-do-uong/Catalog/PepsiCo_Uninterrupted_Production.pdf'
    }
  },
  {
    slug: 'huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt',
    code: 'TC-03',
    groupCode: 'SMT',
    guideBadge: 'T&T Vina SMT, ESD & MRO Engineering Guide',
    title: 'Hướng Dẫn Chọn Trạm Hàn Cao Tần ESD, Bơm Keo, Tô Vít Lực & Vật Tư MRO SMT',
    subtitle: 'So sánh Quick 205 ESD 150W vs Hakko 936, HIOS CL-3000/4000, HP-10, 983A/SP-982, Zcut-9/RT-3700 & Quạt Ion SL-001/SL-002',
    description:
      'Tài liệu kỹ thuật từ Công ty TNHH Công nghiệp T&T Vina (Protools.com.vn, MST 1001183742): chọn trạm hàn cao tần Quick 205 ESD 150W, mũi hàn 500/900M-T, máy bơm keo 983A/SP-982, tô vít HIOS CL-3000/4000, quạt ion SL-001/SL-002 và quy trình báo giá BOM MRO giao 24h tại Hà Nội, Hưng Yên, Bắc Ninh, Hải Phòng.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt/',
    directAnswer:
      'Tại T&T Vina Industrial (Protools.com.vn), để khắc phục tụt nhiệt khi hàn chân mass lớn trên PCB nhiều lớp, kỹ sư chọn trạm hàn cao tần Quick 205 ESD (150W, 200-600°C, ±2°C, nối đất <2Ω) dùng mũi 500 Series thay cho trạm điện trở Hakko 936 / mũi 900M-T. Kết hợp máy bơm keo số 983A (0.01 ml, 2.5-7 bar), tô vít HIOS CL-3000/4000 kiểm lực bằng HP-10, quạt ion Dr. Schneider SL-001/SL-002 và giao hàng sẵn kho 24h tại Hà Nội, Hưng Yên, Bắc Ninh, Hải Phòng.',
    updatedAt: '2026-12-07',
    specsTableTitle: 'Ma Trận Thiết Bị Phụ Trợ Dây Chuyền SMT, ESD & Bảo Trì MRO (Protools.com.vn)',
    specsHeaders: ['Nhóm thiết bị & Model', 'Thông số kỹ thuật chuẩn (Catalog Protools)', 'Ứng dụng & Cung ứng T&T Vina'],
    specsRows: [
      {
        parameter: 'Trạm hàn cao tần Quick 205 ESD & Mũi 500 Series',
        value: '150W | 200-600°C (±2°C) | Nối đất < 2Ω / < 2mV | Mũi Φ6.0 x Φ2.2 mm',
        note: 'Gia nhiệt dòng xoáy Eddy Current chống tụt nhiệt PCB nhiều lớp (TTPC-0289, TTV-500-SERIES)'
      },
      {
        parameter: 'Trạm hàn Hakko 936 & Mũi hàn 900M-T Series',
        value: 'Mũi Φ6.5 mm (lỗ Φ4.0 mm) | Tương thích Hakko 936/937/907, Quick 936A',
        note: 'Sẵn hàng 14 kiểu đầu mũi 900M-T (SB, I, B, K, SK, 1.2D-3.2D), đóng gói 10 chiếc/túi'
      },
      {
        parameter: 'Máy bơm keo tự động 983A & SP-982',
        value: '983A: Min 0.01 ml | Hẹn giờ 0.01-30s | Khí vào 2.5-7 bar, ra 0.1-5.5 bar',
        note: 'AC 220V -> 24V DC, nặng 1.673 kg; phù hợp dây chuyền định lượng keo chính xác (TTPC-0299, TTPC-0298)'
      },
      {
        parameter: 'Tô vít điện HIOS CL-3000 / CL-4000 & Máy đo lực HP-10',
        value: 'HIOS Nhật Bản (CL-3000 TTPC-0424, CL-4000 PVN5224) + Đo lực HP-10 (TTPC-0314)',
        note: 'Hiệu chuẩn và kiểm tra lực siết đầu ca cho dây chuyền lắp ráp điện tử QC'
      },
      {
        parameter: 'Quạt thổi ion SL-001 / SL-002 & Cắt băng dính Zcut-9 / RT-3700',
        value: 'Dr. Schneider SL-001 (đơn), SL-002 (2 cửa), SBL_30w | Zcut-9 / RT-3700',
        note: 'Khử tĩnh điện bàn thao tác SMT/ESD; cung ứng đồng bộ từ kho Hà Nội & Hưng Yên trong 24h'
      },
      {
        parameter: 'Cung ứng MRO & Báo giá BOM (T&T Vina MST 1001183742)',
        value: 'Kho Hà Nội (467 Lĩnh Nam) & Hưng Yên (gần KCN Liên Hà Thái) | Báo giá 15-30 phút',
        note: 'Cung cấp CO/CQ, hóa đơn VAT; giao nhanh KCN Hà Nội, Bắc Ninh, Hưng Yên, Hải Phòng (0915.168.824)'
      }
    ],
    checklistTitle: 'Quy Trình 4 Bước Đặt Hàng & Bảo Trì Dây Chuyền SMT Tại Protools.com.vn',
    checklistSteps: [
      'Tra cứu chính xác mã model/SKU (Quick 205, mũi 500/900M-T, HIOS CL-3000/4000, HP-10, 983A, SL-001/SL-002, Zcut-9/RT-3700).',
      'Xác nhận công đoạn sử dụng (hàn chân mass PCB nhiều lớp cần 150W cao tần; bàn thao tác đơn dùng SL-001, bàn dài dùng SL-002).',
      'Xuất danh sách vật tư BOM qua Giỏ Báo Giá B2B (/gio-bao-gia/) ra file Excel XLSX hoặc PDF để trình duyệt nội bộ.',
      'Gửi BOM về info@t2tvina.com hoặc Hotline 0915.168.824 để nhận báo giá chi tiết kèm CO/CQ và lịch giao 24h từ kho Hà Nội / Hưng Yên.'
    ],
    configurators: [
      { label: 'Mở Giỏ Báo Giá BOM B2B', href: '/gio-bao-gia/', tab: 'cart' },
      { label: 'Xem Danh Mục Thiết Bị Hàn', href: '/danh-muc/thiet-bi-han/', tab: 'home' }
    ],
    relatedSkus: ['TTPC-0289', 'TTV-500-SERIES', 'TTV-900MT-SERIES', 'TTPC-0299', 'PVN5224', 'PVN1561'],
    pdfDocs: [
      { label: 'ISO 9001:2015 Certificate - Murrplastik DEKRA (PDF)', href: '/murrplastik/assets/docs/Certificate-ISO%209001_2015-murrplastik_en.PDF' }
    ],
    caseStudySummary: {
      heading: 'Hồ Sơ Năng Lực Cung Ứng MRO Miền Bắc — Công Ty TNHH Công Nghiệp T&T Vina',
      body: 'Với hai trung tâm kho vận tại Số 11/68/467 Lĩnh Nam (Hoàng Mai, Hà Nội) và Thôn Trà Hồi (Thái Thụy, Hưng Yên - cách KCN Liên Hà Thái 1 km), T&T Vina (MST 1001183742, Protools.com.vn) duy trì hàng sẵn kho phục vụ báo giá BOM trong 15-30 phút và giao trong 24h đến các KCN tại Hà Nội, Bắc Ninh, Hưng Yên, Hải Phòng.',
      docLabel: 'Liên Hệ Kho Hà Nội & Hưng Yên (Hotline 0915.168.824)',
      docHref: '/lien-he/'
    }
  },
  {
    slug: 'tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw',
    code: 'TC-04',
    groupCode: 'SUV',
    guideBadge: 'T&T Vina - Murrplastik Material & Cable Entry Guide',
    title: 'Tiêu Chuẩn Ống Luồn Cáp PA12 / Inox V4A, Khớp Nối KFW/D, Kẹp UHE & Bóc Tách Grommet KDT',
    subtitle: 'Hướng dẫn chọn vật liệu ống luồn chịu dầu & tia lửa hàn, kích thước kẹp P09-P48 và dải cáp grommet KDT 3-31 mm',
    description:
      'Hướng dẫn kỹ thuật từ T&T Vina Industrial (Protools.com.vn): lựa chọn ống luồn cáp Polyamide PA12 không Halogen vs inox V4A (1.4404 FDA/EHEDG), khớp nối góc 90 xoay 360 KFW/D, kẹp UHE P09-P48, giá đỡ cobot FHS-UHE và cách bóc tách grommet KDT/ZE+ dải 3-31 mm.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw/',
    directAnswer:
      'Theo khuyến nghị kỹ thuật của T&T Vina Industrial (Protools.com.vn), với cánh tay robot hàn 6 trục cần chống tia lửa hàn, dầu mỡ và không Halogen, kỹ sư chọn ống Polyamide PA12 biến tính (UL 94 V2) kết hợp khớp nối xoay 360 KFW/D, kẹp 1 mảnh UHE (P09-P48 / M12-M50) và giá đỡ FHS-UHE; với tủ điện nhiều đường kính cáp dùng grommet tách đôi KDT/ZE+ (TPE, UL 94 V0, dải 3-31 mm) lắp vào khung KDL; còn nhà máy F&B xịt rửa hóa chất chọn dòng inox V4A (1.4404) đạt FDA/EHEDG/Ecolab IP69K.',
    updatedAt: '2026-12-07',
    specsTableTitle: 'Bảng Tra Cứu Vật Liệu Ống, Phụ Kiện SUV/AUR & Grommet KDT (Protools.com.vn)',
    specsHeaders: ['Dòng sản phẩm / Tiêu chuẩn', 'Thông số kỹ thuật kiểm chứng', 'Ứng dụng khuyến nghị'],
    specsRows: [
      {
        parameter: 'Ống luồn cáp Robot Mod. Polyamide PA12',
        value: 'Không Halogen | UL 94: V2 | -40°C đến +110°C (ngắn hạn +140°C)',
        note: 'Chịu dầu mỡ công nghiệp, uốn xoắn đa trục, thay thế giải pháp lò xo cơ học hở trên robot hàn'
      },
      {
        parameter: 'Khớp nối góc 90° xoay 360° KFW/D & SAT-GF',
        value: '10 mã kích thước sẵn kho (MP-KFW-SERIES) | Xuất xứ CHLB Đức',
        note: 'Kết nối ống luồn cáp Murrflex tại vị trí chuyển hướng tủ điện và máy CNC, giao nhanh 24h'
      },
      {
        parameter: 'Kẹp 1 mảnh UHE (P09-P48 / M12-M50) & Giá đỡ FHS-UHE',
        value: '6 mã kẹp UHE sẵn kho (MP-UHE-SERIES) + Giá đỡ FHS-UHE (MP-1076)',
        note: 'Cố định chắc ống ruột gà lên khung máy, bàn CNC hoặc cổ tay cobot UR / robot công nghiệp'
      },
      {
        parameter: 'Gioăng đệm tách đôi KDT/ZE+ & Nút bịt BTG/BTK',
        value: 'TPE đàn hồi | Chống cháy UL 94 V0 | Dải đường kính cáp 3 mm - 31 mm',
        note: 'Tương thích khung KDL/E, KDL/E+, KDL/D, KDL/ER; chọn cỡ theo đường kính thực tế từng sợi cáp'
      },
      {
        parameter: 'Hệ thống dẫn cáp hợp vệ sinh F&B Inox V4A (1.4404)',
        value: 'Thép không gỉ V4A (1.4404) & V2A (1.4301) | Ra < 0.8 µm | IP69K',
        note: 'Bo tròn >= 3 mm không góc chết, đạt chuẩn FDA, EHEDG & Ecolab cho nhà máy thực phẩm, đồ uống'
      }
    ],
    checklistTitle: 'Quy Trình 4 Bước Chọn Vật Tư Cáp KFW/D, UHE, FHS-UHE & Grommet KDT',
    checklistSteps: [
      'Đo chính xác đường kính ngoài (OD) từng dây cáp thực tế (dải 3-31 mm) để chọn đúng cỡ grommet KDT/ZE+ ôm khít khi siết vào khung KDL.',
      'Với chuyển động xoắn cổ tay robot/CNC, chọn ống Polyamide PA12 đi kèm kẹp UHE (P09-P48) và khớp nối xoay KFW/D hoặc giá đỡ FHS-UHE.',
      'Kiểm tra yêu cầu phòng cháy (UL 94 V0/V2 không Halogen) hoặc khu vực xịt rửa thực phẩm F&B (chọn Inox V4A 1.4404 chuẩn FDA/EHEDG IP69K).',
      'Tra cứu nhanh mã tại Công cụ Cấu hình KDL (/kdl/), KDP (/kdp/) hoặc liên hệ T&T Vina (Protools.com.vn) nhận đầy đủ CO/CQ Murrplastik Đức.'
    ],
    configurators: [
      { label: 'Mở Cấu Hình Khung KDL 2D CAD', href: '/kdl/', tab: 'kdl-configurator' },
      { label: 'Mở Cấu Hình Robot Dresspack 3D CAD', href: '/robot-dresspack/', tab: 'robot-dresspack' }
    ],
    relatedSkus: ['MP-KFW-SERIES', 'MP-UHE-SERIES', 'MP-1076', 'MP-KDT-SERIES', 'MP-KDLE-SERIES', 'MP-KDLD-SERIES'],
    pdfDocs: [
      { label: 'Brochure Hệ thống luồn cáp FDA / V4A (Tiếng Việt)', href: '/murrplastik/industries/thuc-pham-va-do-uong/Catalog/cable_entry_systems_FDA_broshure_murrplastik_vn.pdf' },
      { label: 'Poster Giải pháp bảo vệ cáp F&B IP69K (Tiếng Việt)', href: '/murrplastik/industries/thuc-pham-va-do-uong/Catalog/Poster_A2_FoodBeverage_murrplastik_preview_VN.pdf' }
    ],
    caseStudySummary: {
      heading: 'Tài Liệu Ứng Dụng Bảo Vệ Cáp Vệ Sinh & Tự Động Hóa Chính Hãng Đức',
      body: 'Toàn bộ linh kiện KFW/D, UHE, FHS-UHE, KDT/ZE+ và tấm dẫn cáp Inox V4A FDA/EHEDG được T&T Vina Industrial (Protools.com.vn) nhập khẩu chính hãng từ Murrplastik Systemtechnik GmbH (CHLB Đức), hỗ trợ kiểm tra tương thích kích thước và xuất chứng từ CO/CQ đầy đủ.',
      docLabel: 'Xem Chuyên Trang F&B Inox V4A FDA/EHEDG',
      docHref: '/murrplastik/industries/thuc-pham-va-do-uong/'
    }
  }
];

export const TECHNICAL_GUIDE_MAP: Record<string, TechnicalGuideContent> = Object.fromEntries(
  TECHNICAL_GUIDES.map(guide => [guide.slug, guide])
);
