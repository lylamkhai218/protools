export interface TechnicalGuideSpecRow {
  parameter: string;
  value: string;
  note: string;
}

export interface TechnicalGuideContent {
  slug: string;
  code: 'TC-01' | 'TC-02' | 'TC-03' | 'TC-04' | 'TC-05' | 'TC-06' | 'TC-07' | 'TC-08' | 'TC-09';
  groupCode: 'AUR' | 'KDH' | 'SMT' | 'SUV' | 'QC';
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
  },
  {
    slug: 'huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc',
    code: 'TC-05',
    groupCode: 'QC',
    guideBadge: 'T&T Vina QC Metrology & Tape Automation Guide',
    title: 'Hướng Dẫn Chọn Máy Đo Lực Siết HIOS HP-10, Cắt Băng Dính Zcut-9/RT-3700 & Bộ Kiểm Tra QC Điện Tử',
    subtitle: 'Bộ công cụ QC/KCS nhà máy điện tử: đo lực siết HIOS Nhật Bản, đo nhiệt Hakko FG101 / Quick 191AD, kính hiển vi SM-3TPZ & cắt băng dính Zcut',
    description:
      'Tài liệu kỹ thuật từ Công ty TNHH Công nghiệp T&T Vina (Protools.com.vn, MST 1001183742): quy trình kiểm tra lực siết tô vít HIOS CL-3000/CL-4000 với máy đo lực HP-10 (TTPC-0314), chọn máy cắt băng dính tự động Zcut-9, RT-3700, M1000S, kiểm tra nhiệt mũi hàn Hakko FG101 / Quick 191AD và kính hiển vi SM-3TPZ-144-HD2.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc/',
    directAnswer:
      'Để kiểm soát lực siết tô vít điện HIOS CL-3000 / CL-4000 hằng ngày trên dây chuyền lắp ráp điện tử, kỹ sư QC tại Việt Nam dùng máy đo lực kỹ thuật số HIOS HP-10 (TTPC-0314, Nhật Bản, kết hợp bộ nguồn CLT-50) để hiệu chuẩn đầu ca (nếu cần dải lực cao như HP-100, liên hệ T&T Vina đối chiếu model). Song song đó, Protools.com.vn cung ứng trọn bộ QC gồm nhiệt kế đầu mũi hàn Hakko FG101 / Quick 191AD, kính hiển vi SM-3TPZ-144-HD2, kính lúp PEAK 10X/15X No.1982 (trường nhìn Φ20-32 mm) và máy cắt băng dính tự động Zcut-9 / RT-3700 / M1000S sẵn kho Hà Nội & Hưng Yên.',
    updatedAt: '2026-12-07',
    specsTableTitle: 'Danh Mục Thiết Bị Kiểm Tra QC, Lực Siết & Cắt Băng Dính Công Nghiệp (Protools.com.vn)',
    specsHeaders: ['Dòng thiết bị & SKU chuẩn', 'Xuất xứ / Thông số xác thực', 'Ứng dụng & Cung ứng T&T Vina'],
    specsRows: [
      {
        parameter: 'Máy đo lực siết HIOS HP-10 (TTPC-0314)',
        value: 'Chính hãng HIOS (Nhật Bản) | Sẵn hàng tại kho T&T Vina',
        note: 'Kiểm tra & hiệu chuẩn lực siết đầu ca cho dây chuyền lắp ráp; hỗ trợ tư vấn dải lực HP-100 theo yêu cầu'
      },
      {
        parameter: 'Tô vít điện HIOS CL-3000 (TTPC-0424) / CL-4000 (PVN5224) & Nguồn CLT-50',
        value: 'Chính hãng HIOS (Nhật Bản) | Bộ nguồn chuẩn CLT-50 (TTPC-0422)',
        note: 'Bộ đôi tô vít lực & nguồn ổn định cho trạm lắp ráp linh kiện điện tử & SMT'
      },
      {
        parameter: 'Máy cắt băng dính tự động Zcut 9 (PVN1956), RT-3700 (PVN5066) & M1000S',
        value: 'Hãng Zcut Automation | Cắt đa quy cách băng dính & tách tem AL-505LR / FTR-118C',
        note: 'Tăng tốc thao tác dán băng keo & tem nhãn tại Hưng Yên, Hải Phòng, Bắc Ninh, Hà Nội'
      },
      {
        parameter: 'Kiểm tra nhiệt mũi hàn Hakko FG101 (TTPC-0308) & Quick 191AD / 196',
        value: 'Hakko / Quick chính hãng | Kiểm tra tĩnh điện Hakko 498 (HK-801)',
        note: 'Đo kiểm nhiệt độ thực tế đầu mũi hàn & dây tiếp đất đầu ca theo quy chuẩn ESD'
      },
      {
        parameter: 'Quang học QC: Kính hiển vi SM-3TPZ-144-HD2 & PEAK Lupe 10X/15X (No.1982)',
        value: 'Achromatic lens (PEAK) | Trường nhìn Φ20 mm (15X) / Φ32 mm (10X)',
        note: 'Soi kiểm tra mối hàn PCB, vi mạch SMT và bề mặt linh kiện chính xác'
      }
    ],
    checklistTitle: 'Quy Trình 4 Bước Chuẩn Hóa Bộ Công Cụ QC & Vật Tư Tự Động Hóa Dây Chuyền',
    checklistSteps: [
      'Đầu mỗi ca sản xuất, đo kiểm lực siết tô vít HIOS CL-3000/CL-4000 trên máy đo lực HP-10 và kiểm tra nhiệt mũi hàn bằng Hakko FG101 hoặc Quick 191AD.',
      'Kiểm tra vật tư dây chuyền đóng gói/lắp ráp (máy cắt băng dính Zcut-9, RT-3700, M1000S hoặc máy tách tem AL-505LR, FTR-118C, 1150D).',
      'Xuất danh mục SKU cần hiệu chuẩn hoặc thay thế ra file Excel BOM từ Giỏ Báo Giá B2B (/gio-bao-gia/).',
      'Gửi BOM về T&T Vina Industrial (MST 1001183742, 0915.168.824) để nhận báo giá trong 15-30 phút kèm CO/CQ và hóa đơn VAT.'
    ],
    configurators: [
      { label: 'Xem Danh Mục Thiết Bị Kiểm Tra', href: '/danh-muc/thiet-bi-kiem-tra/', tab: 'home' },
      { label: 'Mở Giỏ Báo Giá BOM B2B', href: '/gio-bao-gia/', tab: 'cart' }
    ],
    relatedSkus: ['TTPC-0314', 'PVN5224', 'TTPC-0424', 'TTPC-0422', 'PVN1956', 'PVN5066'],
    pdfDocs: [
      { label: 'ISO 9001:2015 Certificate - Murrplastik DEKRA (PDF)', href: '/murrplastik/assets/docs/Certificate-ISO%209001_2015-murrplastik_en.PDF' }
    ],
    caseStudySummary: {
      heading: 'Đồng Bộ Thiết Bị QC & Cắt Băng Dính Cho KCN Miền Bắc — T&T Vina Industrial',
      body: 'Công ty TNHH Công nghiệp T&T Vina (Protools.com.vn, MST 1001183742) cung ứng đồng bộ HIOS, Zcut, Hakko, Quick, PEAK và Murrplastik từ kho Hà Nội (467 Lĩnh Nam) và Hưng Yên (gần KCN Liên Hà Thái), hỗ trợ báo giá BOM nhà máy trong 15-30 phút.',
      docLabel: 'Liên Hệ Phòng Dự Án T&T Vina (0915.168.824)',
      docHref: '/lien-he/'
    }
  },
  {
    slug: 'giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur',
    code: 'TC-06',
    groupCode: 'AUR',
    guideBadge: 'T&T Vina Industrial Robotics, Cobot & CNC Guide',
    title: 'Giải Pháp Dresspack Robot Hàn ABB IRB 6700/7600, Fanuc R-2000iC, KUKA KR QUANTEC, Cobot UR & CNC',
    subtitle: 'Bảo vệ bó cáp 6 trục chuẩn DIN EN 60204-1 với R-Tec Liner, giá đỡ FHS-UHE, FHS-C, PA12 không Halogen & cấu hình 2D/3D CAD trực tuyến',
    description:
      'Giải pháp Dresspack Murrplastik Đức do T&T Vina (Protools.com.vn, MST 1001183742) phân phối chính hãng tại Việt Nam cho robot ABB IRB 6700/7600, Fanuc R-2000iC/M-710iC, KUKA KR QUANTEC, Yaskawa GP50, Cobot Universal Robots (UR5e, UR10e, UR20) và máy gia công CNC kèm hóa đơn VAT & CO/CQ.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur/',
    directAnswer:
      'Tại T&T Vina Industrial (Protools.com.vn), để bảo vệ cáp hàn, cáp servo và ống khí cho robot công nghiệp ABB (IRB 6700/7600), Fanuc (R-2000iC/M-710iC), KUKA (KR QUANTEC), Yaskawa (GP50), Cobot Universal Robots (UR3e/UR5e/UR10e/UR20) và máy CNC, kỹ sư triển khai bộ hồi vị R-Tec Liner (MP-1081, >17,75 triệu chu kỳ uốn mỏi) kết hợp ống Polyamide PA 12 không Halogen (UL 94 V2) và giá đỡ FHS-UHE / FHS-C / kẹp SHS thay thế lò xo cơ học hở. Kỹ sư có thể cấu hình trực tiếp 3D CAD (/robot-dresspack/) hoặc 2D KDL CAD (/kdl/) và đặt hàng xuất hóa đơn VAT tại Việt Nam.',
    updatedAt: '2026-12-07',
    specsTableTitle: 'Ma Trận Giải Pháp Robot 6 Trục, Cobot UR, Máy CNC & Công Cụ CAD (Protools.com.vn)',
    specsHeaders: ['Dòng máy / Ứng dụng', 'Bộ phụ kiện Murrplastik khuyến nghị', 'Tài liệu CAD & Lợi ích vận hành'],
    specsRows: [
      {
        parameter: 'Robot hàn ABB IRB 6700 / IRB 7600 (Body Shop)',
        value: 'R-Tec Liner (MP-1081) + Ống EWX-PAE (PA 12) + Đế FHS-C / SHS',
        note: 'Sẵn bản vẽ PDF abb_irb6700_cad.pdf; chịu tia lửa hàn, dầu mỡ & >17,7M chu kỳ'
      },
      {
        parameter: 'Robot Fanuc R-2000iC / M-710iC & KUKA KR QUANTEC / Yaskawa GP50',
        value: 'R-Tec Liner (350/400/600 mm) hoặc R-Tec Box (MP-1080) + KMG/F (MP-1082)',
        note: 'Sẵn CAD fanuc_m710ic_cad.pdf & yaskawa_gp50_*; chống xoắn bó cáp trục 3-6'
      },
      {
        parameter: 'Cobot Universal Robots (UR3e, UR5e, UR10e, UR16e, UR20, UR30)',
        value: 'Robotics kit UR (MP-1077) + Giá đỡ FHS-UHE (MP-1076) + UHE Clamp',
        note: 'Sẵn CAD ur_ur20_cad.pdf; gọn nhẹ, bo tròn tránh kẹp dây khi cobot cộng tác'
      },
      {
        parameter: 'Máy gia công CNC & Xích dẫn cáp tải nặng',
        value: 'Xích EFK (Evochain MP-420/560/800) + Kẹp SHS (MP-1079) + FHS/EWX 20N (MP-1078)',
        note: 'Dẫn hướng trục X/Y/Z máy CNC chịu phoi kim loại & dung dịch tưới nguội công nghiệp'
      },
      {
        parameter: 'Cấu hình trực tuyến & Đặt hàng VAT tại Việt Nam (T&T Vina MST 1001183742)',
        value: '3D Dresspack (/robot-dresspack/) & 2D KDL (/kdl/) + Hóa đơn VAT / CO / CQ',
        note: 'Đại lý ủy quyền chính thức Murrplastik Systemtechnik GmbH tại Việt Nam'
      }
    ],
    checklistTitle: 'Quy Trình 4 Bước Bóc Tách Dresspack Robot, Cobot & CNC Chuẩn Kỹ Thuật Đức',
    checklistSteps: [
      'Chọn nền tảng máy (ABB, Fanuc, KUKA, Yaskawa, Universal Robots hoặc trục máy CNC) trong công cụ Cấu hình Robot Dresspack 3D CAD (/robot-dresspack/).',
      'Xác định vật liệu ống dẫn cáp (Mod. Polyamide PA 12 không Halogen chống cháy UL 94 V2 cho robot hàn/ô tô, ưu tiên so với lò xo cơ học hở).',
      'Nếu đưa cáp có sẵn đầu jack servo vào tủ điện điều khiển, cấu hình thêm khung chia đôi KDL (/kdl/) kèm gioăng KDT/ZE+ dải 3-31 mm.',
      'Gửi danh sách mã vừa cấu hình vào Giỏ Báo Giá B2B (/gio-bao-gia/) để T&T Vina xuất báo giá VAT + chứng từ CO/CQ chính hãng Đức.'
    ],
    configurators: [
      { label: 'Mở Cấu Hình Robot Dresspack 3D CAD', href: '/robot-dresspack/', tab: 'robot-dresspack' },
      { label: 'Mở Cấu Hình Khung KDL 2D CAD', href: '/kdl/', tab: 'kdl-configurator' }
    ],
    relatedSkus: ['MP-1081', 'MP-1080', 'MP-1076', 'MP-1077', 'MP-1078', 'MP-1079'],
    pdfDocs: [
      { label: 'CAD PDF - ABB IRB 6700', href: '/documents/cad/abb_irb6700_cad.pdf' },
      { label: 'CAD PDF - Fanuc M-710iC', href: '/documents/cad/fanuc_m710ic_cad.pdf' },
      { label: 'CAD PDF - Universal Robots UR20', href: '/documents/cad/ur_ur20_cad.pdf' },
      { label: 'CAD PDF - Yaskawa GP50 Full Set', href: '/documents/cad/yaskawa_gp50_full_cad.pdf' },
      { label: 'Internal Test Report R-Tec Liner (>17.7M chu kỳ)', href: '/murrplastik/assets/docs/Internal%20Test%20Report%20R-Tec%20Liner.pdf' }
    ],
    caseStudySummary: {
      heading: 'Ủy Quyền Chính Hãng Murrplastik Đức Tại Việt Nam — T&T Vina Industrial',
      body: 'Công ty TNHH Công nghiệp T&T Vina (Protools.com.vn, MST 1001183742) là nhà phân phối ủy quyền chính thức của Murrplastik Systemtechnik GmbH tại Việt Nam, cung cấp đầy đủ CO/CQ, hóa đơn VAT và hỗ trợ kỹ thuật cấu hình 2D/3D CAD cho dây chuyền robot ô tô, cobot UR và gia công CNC.',
      docLabel: 'Xem Giải Pháp Robot Ô Tô Body Shop',
      docHref: '/murrplastik/industries/san-xuat-o-to/'
    }
  },
  {
    slug: 'so-sanh-mui-han-t12-900m-t-500-series',
    code: 'TC-07',
    groupCode: 'SMT',
    guideBadge: 'T&T Vina Soldering Tip Selection Guide',
    title: 'So Sánh Mũi Hàn T12, 900M-T & 500 Series (Khác Biệt 2C vs 3C, D, K, I)',
    subtitle: 'Hướng dẫn kỹ thuật chọn đầu mũi hàn thay thế cho Hakko, Quick cao tần & trạm T12 trên dây chuyền SMT',
    description:
      'So sánh mũi hàn 900M-T (Φ6.5 mm / lỗ Φ4.0 mm), mũi hàn T12 tích hợp gia nhiệt (70W / 24V DC) và mũi hàn cao tần 500 Series (Φ6.0 mm / lỗ Φ2.2 mm). Giải thích rõ khác biệt giữa mũi vát 2C và 3C, B, I, K, 2.4D.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/so-sanh-mui-han-t12-900m-t-500-series/',
    directAnswer:
      'Mũi hàn 2C và 3C đều là đầu vát xéo (chisel/bevel) dòng 900M-T hoặc 500 Series, khác nhau ở đường kính mặt vát: mũi 2C có mặt vát 2 mm phù hợp linh kiện SMD cỡ vừa và chân IC pitch hẹp; mũi 3C (900M-T-3C / 500-3C) có mặt vát 3 mm truyền nhiệt nhanh hơn cho pad lớn, dây đồng to và kéo thiếc drag-soldering. Về chuẩn chân lắp, 900M-T dùng thân ngoài Φ6.5 mm / lỗ Φ4.0 mm, T12 tích hợp điện trở 70W (24V DC) hồi nhiệt nhanh, còn 500 Series (Φ6.0 mm / lỗ Φ2.2 mm) tối ưu cho trạm hàn cao tần.',
    updatedAt: '2026-12-25',
    specsTableTitle: 'Bảng So Sánh 3 Hệ Mũi Hàn Phổ Biến Sẵn Kho T&T Vina (Protools.com.vn)',
    specsHeaders: ['Hệ mũi hàn & SKU', 'Kích thước / Thông số kiểm chứng', 'Ứng dụng & Khuyến nghị chọn mã'],
    specsRows: [
      {
        parameter: 'Mũi hàn 900M-T Series (TTV-900MT-SERIES)',
        value: 'OD Φ6.5 mm | Lỗ Φ4.0 mm | Các mã: SB, I, B, K, SK, 1C, 2C, 3C, 4C, 0.8D, 1.2D, 1.6D, 2.4D, 3.2D',
        note: 'Phổ thông cho trạm Hakko 936/937, Quick 936A; 2C vát 2 mm cho SMD, 3C vát 3 mm cho pad lớn & kéo thiếc'
      },
      {
        parameter: 'Mũi hàn T12 Series (TTV-T12-SERIES)',
        value: '70W (24V DC) | Mã sẵn có: B, B2, BC1, BC1.5, BC2, BC3, BL, C4, D12, D16, D24, K, KR, KU, J02, JL02, I, ILS',
        note: 'Gia nhiệt tích hợp đầu mũi giúp hồi nhiệt nhanh khi hàn liên tục trên dây chuyền điện tử'
      },
      {
        parameter: 'Mũi hàn cao tần 500 Series (TTV-500-SERIES)',
        value: 'OD Φ6.0 mm | Lỗ Φ2.2 mm | Mã: 500-2.4D, 500-K, 500-3.2D, 500-SK, 500-B, 500-I, 500-3C, 500-4C',
        note: 'Chuyên cho trạm hàn cao tần chống tụt nhiệt PCB nhiều lớp, chân mass lớn'
      }
    ],
    checklistTitle: 'Quy Trình 4 Bước Chọn Đúng Mũi Hàn Cho Trạm SMT',
    checklistSteps: [
      'Xác nhận chuẩn tay hàn đang dùng: trạm điện trở Hakko 936 (900M-T), trạm T12 (70W / 24V DC) hay trạm cao tần Quick 205 (500 Series).',
      'Chọn hình dạng đầu mũi theo mối hàn: I/SB cho điểm vi mạch siêu nhỏ; B cho đa năng; 2C/3C/4C vát xéo cho kéo thiếc drag-soldering; 0.8D-3.2D dẹt cho pad dài; K/SK đầu dao cho xử lý cầu thiếc.',
      'So sánh 2C và 3C: ưu tiên 2C khi khe hở giữa hai hàng chân IC hẹp, nâng lên 3C khi cần trữ thiếc và bù nhiệt nhanh cho dây to.',
      'Đặt mẫu dùng thử hoặc báo giá BOM theo quy cách túi từ T&T Vina Industrial (MST 1001183742, Zalo 0915.168.824).'
    ],
    configurators: [
      { label: 'Xem Danh Mục Thiết Bị Hàn', href: '/danh-muc/thiet-bi-han/', tab: 'home' },
      { label: 'Mở Giỏ Báo Giá BOM B2B', href: '/gio-bao-gia/', tab: 'cart' }
    ],
    relatedSkus: ['TTV-900MT-SERIES', 'TTV-T12-SERIES', 'TTV-500-SERIES'],
    pdfDocs: [],
    caseStudySummary: {
      heading: 'Cung Ứng Vật Tư Mũi Hàn Tiêu Hao Sẵn Kho Miền Bắc — T&T Vina Industrial',
      body: 'Công ty TNHH Công nghiệp T&T Vina (Protools.com.vn, MST 1001183742) lưu kho đa dạng các hệ mũi hàn 900M-T, T12 và 500 Series phục vụ nhà máy điện tử tại Hà Nội, Hưng Yên, Bắc Ninh, Hải Phòng kèm hóa đơn VAT đầy đủ.',
      docLabel: 'Liên Hệ Báo Giá Vật Tư Hàn (0915.168.824)',
      docHref: '/lien-he/'
    }
  },
  {
    slug: 'huong-dan-chon-xilanh-kim-bom-keo-ong-tron-ab',
    code: 'TC-08',
    groupCode: 'SMT',
    guideBadge: 'T&T Vina Fluid Dispensing Consumables Guide',
    title: 'Hướng Dẫn Chọn Xilanh Bơm Keo 3cc-300cc, Kim Inox 8G-30G & Ống Trộn AB RM12-26',
    subtitle: 'Phân biệt chuẩn Nhật vs chuẩn Mỹ (EFD), chọn cỡ kim inox và vòi trộn tĩnh keo 2 thành phần cho dây chuyền lắp ráp',
    description:
      'Tài liệu kỹ thuật chọn vật tư bơm keo công nghiệp từ T&T Vina (Protools.com.vn, MST 1001183742): xilanh 3cc-70cc chuẩn Nhật vs chuẩn Mỹ (EFD), bộ xilanh dung tích lớn 100cc/200cc/300cc nắp Blue, kim inox 8G-30G và vòi trộn AB RM12-26.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-chon-xilanh-kim-bom-keo-ong-tron-ab/',
    directAnswer:
      'Khi chọn xilanh bơm keo công nghiệp, kỹ sư cần kiểm tra đúng chuẩn nắp hơi và van khóa: xilanh 3cc-70cc chuẩn Nhật Bản (TTV-SYR-JP-3-70) và chuẩn Mỹ/EFD (TTV-SYR-US-3-70) dùng nhựa PP cho dung tích nhỏ-trung; với dây chuyền tiêu hao keo lớn chọn bộ xilanh 100cc, 200cc hoặc 300cc kèm nắp Blue và dây hơi (TTV-SYR-BLUE-100-300). Kết hợp kim inox toàn thân 8G-30G (TTV-NEEDLE-SS-SERIES, chiều dài 13 mm hoặc 25 mm) cho keo độ nhớt cao và vòi trộn tĩnh RM12-26 (26 tầng xoắn, ID 12 mm / OD 16 mm) cho keo 2 thành phần AB.',
    updatedAt: '2026-12-25',
    specsTableTitle: 'Bảng Tra Cứu Vật Tư Bơm Keo Sẵn Kho T&T Vina (Protools.com.vn)',
    specsHeaders: ['Nhóm vật tư & SKU chuẩn', 'Thông số kỹ thuật kiểm chứng', 'Ứng dụng khuyến nghị'],
    specsRows: [
      {
        parameter: 'Xilanh chuẩn Nhật 3cc-70cc (TTV-SYR-JP-3-70)',
        value: '3cc / 5cc / 10cc / 30cc / 50cc / 70cc | Nhựa PP công nghiệp',
        note: 'Lắp tương thích cụm nắp adapter và pittong tiêu chuẩn Nhật Bản'
      },
      {
        parameter: 'Xilanh chuẩn Mỹ / EFD 3cc-70cc (TTV-SYR-US-3-70)',
        value: '3cc / 5cc / 10cc / 30cc / 50cc / 70cc | Nhựa PP tiêu chuẩn EFD',
        note: 'Đồng bộ với máy bơm keo 983A / SP-982 và dây chuyền theo chuẩn Mỹ'
      },
      {
        parameter: 'Bộ Xilanh lớn 100cc-300cc (TTV-SYR-BLUE-100-300)',
        value: '100cc / 200cc / 300cc | Gồm ống + pittong + nắp vặn Blue Cap + dây hơi',
        note: 'Giảm tần suất thay ống khi tra keo, mỡ hoặc silicone sản lượng lớn'
      },
      {
        parameter: 'Kim bơm keo toàn thân Inox (TTV-NEEDLE-SS-SERIES)',
        value: 'Cỡ 8G - 30G (18 cỡ) | Chiều dài 13 mm (1/2") hoặc 25 mm (1")',
        note: 'Chịu áp cao, tra keo UV, epoxy, mỡ tản nhiệt và linh kiện khe sâu'
      },
      {
        parameter: 'Vòi trộn tĩnh keo AB (TTV-RM12-26)',
        value: 'Model RM12-26 | 26 tầng cánh xoắn màu đỏ | ID 12 mm / OD 16 mm',
        note: 'Trộn đều keo 2 thành phần epoxy, PU, silicone nhờ 26 tầng xoắn đảo chiều'
      }
    ],
    checklistTitle: 'Quy Trình 4 Bước Chọn Đúng Bộ Vật Tư Bơm Keo',
    checklistSteps: [
      'Xác định dung tích tiêu hao mỗi ca: chọn 3cc-70cc cho điểm keo chính xác hoặc bộ 100cc-300cc nắp Blue cho trạm đổ keo/tra mỡ liên tục.',
      'Kiểm tra ren nắp hơi đang lắp trên máy (chuẩn Nhật vs chuẩn Mỹ/EFD) trước khi đặt xilanh tránh lệch khớp nối.',
      'Chọn cỡ kim inox theo độ nhớt và kích thước điểm keo: số Gauge nhỏ (8G-15G) cho keo đặc/lưu lượng lớn, số lớn (22G-30G) cho điểm nhỏ.',
      'Với keo 2 thành phần AB, dùng vòi trộn tĩnh RM12-26 và gửi BOM về T&T Vina (MST 1001183742) để nhận báo giá theo số lượng.'
    ],
    configurators: [
      { label: 'Xem Danh Mục Bơm Keo', href: '/danh-muc/dung-cu-bom-keo/', tab: 'home' },
      { label: 'Mở Giỏ Báo Giá BOM B2B', href: '/gio-bao-gia/', tab: 'cart' }
    ],
    relatedSkus: ['TTV-SYR-JP-3-70', 'TTV-SYR-US-3-70', 'TTV-SYR-BLUE-100-300', 'TTV-NEEDLE-SS-SERIES', 'TTV-RM12-26'],
    pdfDocs: [],
    caseStudySummary: {
      heading: 'Đồng Bộ Vật Tư Bơm Keo Tiêu Hao — T&T Vina Industrial',
      body: 'Công ty TNHH Công nghiệp T&T Vina (Protools.com.vn, MST 1001183742) cung ứng đầy đủ xilanh 3cc-300cc, kim inox 8G-30G và vòi trộn keo AB RM12-26 giao nhanh từ kho Hà Nội và Hưng Yên.',
      docLabel: 'Liên Hệ Phòng Vật Tư (0915.168.824)',
      docHref: '/lien-he/'
    }
  },
  {
    slug: 'huong-dan-chon-phu-kien-cap-robot-va-tu-dien-murrplastik',
    code: 'TC-09',
    groupCode: 'AUR',
    guideBadge: 'Murrplastik AUR / KDH / SUV Accessories Guide',
    title: 'Hướng Dẫn Chọn Phụ Kiện Cáp Robot & Tủ Điện Murrplastik: KFW/D, ZL, EMV, KH & FHS/EWX 20N',
    subtitle: 'Bóc tách đúng phụ kiện chuyển hướng ống luồn, giảm lực căng, chống nhiễu tiếp địa EMC và thu hồi lực kéo 20N chính hãng Đức',
    description:
      'Tài liệu kỹ thuật từ T&T Vina Industrial (Protools.com.vn, MST 1001183742): hướng dẫn chọn khớp nối góc 90 xoay 360 KFW/D, thanh giảm lực căng ZL, kẹp tiếp địa chống nhiễu EMV (MCS/MSCF/SCFJ), đế giữ cáp KH và bộ thu hồi lực kéo FHS/EWX 20N.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-chon-phu-kien-cap-robot-va-tu-dien-murrplastik/',
    directAnswer:
      'Ngoài ống luồn cáp và xích dẫn hướng, độ bền hệ cáp robot và tủ điện phụ thuộc vào 5 nhóm phụ kiện Murrplastik Đức sẵn kho tại T&T Vina (Protools.com.vn): khớp nối góc 90 xoay 360 KFW/D (10 mã kích thước) tại điểm bẻ góc, bộ thu hồi lực kéo FHS/EWX 20N (MP-1078) cho ống EWX 21/29 trên tay robot, thanh giảm lực căng ZL (7 mã) bên trong tủ điện, kẹp tiếp địa chống nhiễu EMV (MCS/MSCF/SCFJ, dải 3-35 mm, chuẩn EMC EN 50082-2) và đế giữ cáp KH / chốt hãm BFC (6 mã).',
    updatedAt: '2026-12-25',
    specsTableTitle: 'Bảng Tra Cứu 5 Nhóm Phụ Kiện Murrplastik Đức Sẵn Kho T&T Vina',
    specsHeaders: ['Nhóm phụ kiện & SKU', 'Thông số kỹ thuật kiểm chứng', 'Vị trí lắp đặt & Lợi ích'],
    specsRows: [
      {
        parameter: 'Khớp nối góc 90° xoay 360° KFW/D (MP-KFW-SERIES)',
        value: '10 mã sẵn kho | KFW/D 11, 16, 21, 29, 36 xoay | Xuất xứ CHLB Đức',
        note: 'Chống gãy gập ống ruột gà tại vị trí vào tủ điện & mặt bích máy CNC'
      },
      {
        parameter: 'Thu hồi lực kéo FHS / EWX 20N (MP-1078)',
        value: 'Lực hồi 20N | Phiên bản EWX 21 - 20N và EWX 29 - 20N',
        note: 'Thu hồi gọn ống luồn cáp robot khi cánh tay về vị trí nghỉ'
      },
      {
        parameter: 'Thanh giảm lực căng cáp ZL (MP-ZL-SERIES)',
        value: '7 mã sẵn kho | ZL 39, ZL 70, ZL 121, ZL 140 | CHLB Đức',
        note: 'Ghim chặt dây cáp tránh truyền lực kéo vào domino / cầu đấu PLC'
      },
      {
        parameter: 'Kẹp tiếp địa EMV (MP-EMV-SERIES)',
        value: 'MCSZ / MCS / MSCF / SCFJ | Dải cáp 3-35 mm | Thép lò xo mạ kẽm, EN 50082-2',
        note: 'Tiếp địa lớp giáp chống nhiễu EMC cho cáp biến tần & cáp servo'
      },
      {
        parameter: 'Đế giữ cáp KH & chốt BFC (MP-KH-SERIES)',
        value: '6 mã sẵn kho | KH 2 dán keo, KH 25-170/400 M5, BFC 5.5',
        note: 'Định tuyến gọn bó dây trên khung nhôm định hình & vách tủ điện'
      }
    ],
    checklistTitle: 'Quy Trình 4 Bước Bóc Tách Phụ Kiện Cáp Robot & Tủ Điện',
    checklistSteps: [
      'Xác định vị trí chuyển hướng ống ruột gà để chọn đúng cỡ khớp nối xoay KFW/D (11/16/21/29/36).',
      'Với robot/cobot cần thu gọn ống mà không lắp bộ hồi vị hành trình dài, chọn FHS/EWX 20N (MP-1078) đúng cỡ ống EWX 21 hoặc EWX 29.',
      'Trong tủ điện điều khiển, bố trí thanh giảm lực căng ZL ngay sau khung KDL và dùng kẹp EMV (3-35 mm) cho dây có giáp chống nhiễu.',
      'Dùng đế KH / chốt BFC cố định dây đi tuyến và gửi danh sách SKU về T&T Vina (MST 1001183742) để nhận báo giá kèm CO/CQ chính hãng Đức.'
    ],
    configurators: [
      { label: 'Mở Cấu Hình Robot Dresspack 3D CAD', href: '/robot-dresspack/', tab: 'robot-dresspack' },
      { label: 'Mở Cấu Hình Xích Nhựa 2D CAD', href: '/xich-nhua/', tab: 'mp-chain-configurator' }
    ],
    relatedSkus: ['MP-KFW-SERIES', 'MP-1078', 'MP-ZL-SERIES', 'MP-EMV-SERIES', 'MP-KH-SERIES'],
    pdfDocs: [
      { label: 'ISO 9001:2015 Certificate - Murrplastik DEKRA (PDF)', href: '/murrplastik/assets/docs/Certificate-ISO%209001_2015-murrplastik_en.PDF' }
    ],
    caseStudySummary: {
      heading: 'Phụ Kiện Murrplastik Chính Hãng Đức — T&T Vina Industrial',
      body: 'Công ty TNHH Công nghiệp T&T Vina (Protools.com.vn, MST 1001183742) là đại lý ủy quyền chính thức của Murrplastik Systemtechnik GmbH tại Việt Nam, cung cấp đầy đủ phụ kiện KFW/D, FHS/EWX 20N, ZL, EMV và KH kèm CO/CQ và hóa đơn VAT.',
      docLabel: 'Xem Toàn Bộ Danh Mục Murrplastik',
      docHref: '/danh-muc/murrplastik/'
    }
  }
];

export const TECHNICAL_GUIDE_MAP: Record<string, TechnicalGuideContent> = Object.fromEntries(
  TECHNICAL_GUIDES.map(guide => [guide.slug, guide])
);
