export interface TechnicalGuideSpecRow {
  parameter: string;
  value: string;
  note: string;
}

export interface TechnicalGuideContent {
  slug: string;
  code: 'TC-01' | 'TC-02';
  groupCode: 'AUR' | 'KDH';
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
  }
];

export const TECHNICAL_GUIDE_MAP: Record<string, TechnicalGuideContent> = Object.fromEntries(
  TECHNICAL_GUIDES.map(guide => [guide.slug, guide])
);
