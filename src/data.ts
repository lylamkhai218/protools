import { Product, Document, Partner, Solution, IndustryApplication, SalesRepInfo, ProductVerification } from './types';
import { MURRPLASTIK_MPN_METADATA, MURRPLASTIK_VERIFICATION_PROVENANCE, MurrplastikSafeMetadata } from './data/murrplastikMpnMetadata';
import { classifyMurrplastikGroup, isMurrplastikProduct } from './utils/murrplastikTaxonomy';

// THÔNG TIN DOANH NGHIỆP CHÍNH XÁC 100% TỪ PROTOOLS.COM.VN
export const COMPANY_INFO = {
  name: 'CÔNG TY TNHH CÔNG NGHIỆP T&T VINA',
  fullNameEn: 'T&T VINA INDUSTRIAL CO., LTD',
  shortName: 'T&T VINA',
  brand: 'T&T VINA',
  websiteName: 'Protools.com.vn',
  slogan: 'Chuyên cung cấp các thiết bị công nghiệp, thiết bị phụ trợ cho các nhà máy lắp ráp & sản xuất linh kiện điện tử',
  taxId: '1001183742',
  headquarters: 'Thôn Trà Hồi - Xã Thái Thụy - Tỉnh Hưng Yên (cách khu công nghiệp Liên Hà Thái 1km)',
  headquartersFull: 'Thôn Trà Hồi - Xã Thái Thụy - Tỉnh Hưng Yên (cách khu công nghiệp Liên Hà Thái 1km)',
  vpgdAndWarehouse: 'Số 11/68/467 Lĩnh Nam, Phường Vĩnh Hưng, Quận Hoàng Mai, TP. Hà Nội',
  branchHanoi: 'Số 11/68/467 Lĩnh Nam, Phường Vĩnh Hưng, Quận Hoàng Mai, TP. Hà Nội',
  mapUrlLinhNam: 'https://maps.app.goo.gl/cMn6HEe4KqVGCpPV7',
  mapEmbedLinhNam: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d783.13591034401!2d105.88146848700326!3d20.982886742453424!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135af26d2bb1e0f%3A0x65f178554a3bb4aa!2zQ8O0bmcgdHkgVE5ISCBDw7RuZyBuZ2hp4buHcCBUJlQgVmluYQ!5e0!3m2!1svi!2s!4v1788060518008!5m2!1svi!2s',
  officeHungYen: 'Thôn Trà Hồi - Xã Thái Thụy - Tỉnh Hưng Yên (cách khu công nghiệp Liên Hà Thái 1km)',
  branch2: 'Thôn Trà Hồi - Xã Thái Thụy - Tỉnh Hưng Yên (cách khu công nghiệp Liên Hà Thái 1km)',
  hotline: '0915.168.824',
  hotlineRaw: '0915168824',
  hotlines: ['0915.168.824', '0929.938.368', '0365.366.455'],
  salesTeam: [
    { 
      name: 'Ms. Nhinh', 
      phone: '0964.920.025', 
      rawPhone: '0964920025', 
      intlPhone: '+84 964920025', 
      role: 'Bán Hàng / Sales Specialist',
      zaloUrl: 'https://zalo.me/0964920025' 
    },
    { 
      name: 'Ms. Hiền', 
      phone: '0929.938.368', 
      rawPhone: '0929938368', 
      intlPhone: '+84 929938368', 
      role: 'Nhân viên kinh doanh',
      zaloUrl: 'https://zalo.me/0929938368' 
    },
    { 
      name: 'Ms. Phương', 
      phone: '0365.366.455', 
      rawPhone: '0365366455', 
      intlPhone: '+84 365366455', 
      role: 'Nhân viên kinh doanh',
      zaloUrl: 'https://zalo.me/0365366455' 
    }
  ],
  murrSalesTeam: [
    { 
      name: 'Mr. Bình', 
      phone: '0868.822.409', 
      rawPhone: '0868822409', 
      intlPhone: '+84 868822409', 
      role: 'NVKD Murrplastik',
      zaloUrl: 'https://zalo.me/0868822409' 
    },
    { 
      name: 'Mr. Khải', 
      phone: '0968.597.131', 
      rawPhone: '0968597131', 
      intlPhone: '+84 968597131', 
      role: 'NVKD Murrplastik',
      zaloUrl: 'https://zalo.me/0968597131' 
    }
  ],
  projectDept: {
    name: 'Mr. Thanh',
    phone: '0943.301.886',
    rawPhone: '0943301886',
    role: 'Phòng Dự Án',
    zaloUrl: 'https://zalo.me/0943301886'
  },
  techTeam: [
    {
      name: 'Mr. Phong',
      phone: '0983.794.782',
      rawPhone: '0983794782',
      intlPhone: '+84 983794782',
      role: 'Kỹ Thuật / Technical Support',
      zaloUrl: 'https://zalo.me/0983794782'
    },
    {
      name: 'Mr. Hai',
      phone: '0981.919.590',
      rawPhone: '0981919590',
      intlPhone: '+84 981919590',
      role: 'Kỹ Thuật / Technical Support',
      zaloUrl: 'https://zalo.me/0981919590'
    }
  ],
  email: 'info@t2tvina.com',
  website: 'https://protools.com.vn'
};

/**
 * Phân luồng nhân viên phụ trách tư vấn & báo giá tự động theo Tags Sapo
 * Fallback mặc định: Mrs. Nhung (Hotline: 0915.168.824)
 */
export function getSalesRepForProduct(product?: Partial<Product> | null): SalesRepInfo {
  if (!product) {
    return {
      name: 'Mrs. Nhung (Hotline)',
      phone: COMPANY_INFO.hotline,
      rawPhone: COMPANY_INFO.hotlineRaw,
      role: 'Hotline Tổng Đài & Báo Giá',
      zaloUrl: `https://zalo.me/${COMPANY_INFO.hotlineRaw}`
    };
  }

  // 1. Nếu sản phẩm đã được gán sẵn thông tin salesRep
  if (product.salesRep && product.salesRep.phone) {
    return product.salesRep;
  }

  const tags = (product.tags || '').toLowerCase();
  const brand = (product.brand || '').toLowerCase();
  const categorySlug = (product.categorySlug || '').toLowerCase();
  const sku = (product.sku || '').toLowerCase();

  // 2. Chuyên ngành Murrplastik (Đức)
  if (brand.includes('murrplastik') || categorySlug === 'murrplastik' || sku.startsWith('mp-')) {
    const murrRep = COMPANY_INFO.murrSalesTeam[0] || {
      name: 'Mr. Bình',
      phone: '0868.822.409',
      rawPhone: '0868822409',
      zaloUrl: 'https://zalo.me/0868822409'
    };
    return {
      name: murrRep.name,
      phone: murrRep.phone,
      rawPhone: murrRep.rawPhone,
      role: 'Kinh doanh Murrplastik',
      zaloUrl: murrRep.zaloUrl
    };
  }

  // 3. Phân luồng theo Tags từ hệ thống Sapo
  if (tags.includes('phương') || tags.includes('phuong')) {
    return {
      name: 'Ms. Phương',
      phone: '0365.366.455',
      rawPhone: '0365366455',
      role: 'Tư vấn Bán hàng & Báo giá',
      zaloUrl: 'https://zalo.me/0365366455'
    };
  }
  if (tags.includes('hiền') || tags.includes('hien')) {
    return {
      name: 'Ms. Hiền',
      phone: '0929.938.368',
      rawPhone: '0929938368',
      role: 'Tư vấn Bán hàng & Báo giá',
      zaloUrl: 'https://zalo.me/0929938368'
    };
  }
  if (tags.includes('nhinh')) {
    return {
      name: 'Ms. Nhinh',
      phone: '0964.920.025',
      rawPhone: '0964920025',
      role: 'Phòng Bán Hàng',
      zaloUrl: 'https://zalo.me/0964920025'
    };
  }
  if (tags.includes('phong')) {
    return {
      name: 'Mr. Phong',
      phone: '0983.794.782',
      rawPhone: '0983794782',
      role: 'Hỗ trợ Kỹ thuật & Dự án',
      zaloUrl: 'https://zalo.me/0983794782'
    };
  }
  if (tags.includes('hai')) {
    return {
      name: 'Mr. Hai',
      phone: '0981.919.590',
      rawPhone: '0981919590',
      role: 'Hỗ trợ Kỹ thuật & Dự án',
      zaloUrl: 'https://zalo.me/0981919590'
    };
  }
  if (tags.includes('khải') || tags.includes('khai')) {
    return {
      name: 'Mr. Khải',
      phone: COMPANY_INFO.murrSalesTeam[1].phone,
      rawPhone: COMPANY_INFO.murrSalesTeam[1].rawPhone,
      role: 'NVKD Murrplastik',
      zaloUrl: COMPANY_INFO.murrSalesTeam[1].zaloUrl
    };
  }
  if (tags.includes('thanh')) {
    return {
      name: 'Mr. Thanh',
      phone: COMPANY_INFO.projectDept.phone,
      rawPhone: COMPANY_INFO.projectDept.rawPhone,
      role: 'Phòng Dự Án',
      zaloUrl: COMPANY_INFO.projectDept.zaloUrl
    };
  }

  // 4. Mặc định: Hotline Tổng Đài Mrs. Nhung
  return {
    name: 'Mrs. Nhung (Hotline)',
    phone: COMPANY_INFO.hotline,
    rawPhone: COMPANY_INFO.hotlineRaw,
    role: 'Hotline Tổng Đài & Báo Giá',
    zaloUrl: `https://zalo.me/${COMPANY_INFO.hotlineRaw}`
  };
}

export const PARTNERS: Partner[] = [
  { 
    name: 'Murrplastik', 
    logoText: 'MURRPLASTIK', 
    country: 'CHLB Đức', 
    category: 'Xích dẫn cáp, ống luồn dây & Giá đỡ Robot',
    description: 'Tập đoàn số 1 của Đức về xích dẫn cáp động lực, hệ thống giá đỡ robot FHS và đánh dấu công nghiệp.',
    url: 'https://protools.com.vn/murrplastik',
    brandColor: '#E30613',
    hoverBorderClass: 'hover:border-[#E30613]',
    hoverBgClass: 'hover:bg-red-50/60',
    hoverTextClass: 'group-hover:text-[#E30613]',
    categorySlug: 'murrplastik'
  },
  { 
    name: 'Hakko', 
    logoText: 'HAKKO', 
    country: 'Nhật Bản', 
    category: 'Thiết bị hàn & Kiểm tra chống tĩnh điện',
    description: 'Thương hiệu hàng đầu Nhật Bản về máy hàn thiếc, trạm hàn và máy kiểm tra nhiệt độ hàn.',
    brandColor: '#005BAC',
    hoverBorderClass: 'hover:border-[#005BAC]',
    hoverBgClass: 'hover:bg-blue-50/60',
    hoverTextClass: 'group-hover:text-[#005BAC]',
    categorySlug: 'thiet-bi-han'
  },
  { 
    name: 'HIOS', 
    logoText: 'HIOS', 
    country: 'Nhật Bản', 
    category: 'Máy bắt vít, nguồn cấp & máy đo lực siết',
    description: 'Thương hiệu nổi tiếng về tô vít điện tử, nguồn cấp CLT-50 và máy đo lực siết HP-10.',
    brandColor: '#C8102E',
    hoverBorderClass: 'hover:border-[#C8102E]',
    hoverBgClass: 'hover:bg-rose-50/60',
    hoverTextClass: 'group-hover:text-[#C8102E]',
    categorySlug: 'may-bat-vit-nha-vit'
  },
  { 
    name: 'Quick', 
    logoText: 'QUICK', 
    country: 'Chính Hãng', 
    category: 'Máy hàn & Thiết bị đo nhiệt độ mỏ hàn',
    description: 'Dòng máy hàn cao tần Quick 205 (150W), nhiệt kế đo mỏ hàn Quick 191AD/196 phổ biến trong các nhà máy SMT.',
    brandColor: '#FF6600',
    hoverBorderClass: 'hover:border-[#FF6600]',
    hoverBgClass: 'hover:bg-orange-50/60',
    hoverTextClass: 'group-hover:text-[#FF6600]',
    categorySlug: 'thiet-bi-han'
  },
  { 
    name: 'Loctite (Henkel)', 
    logoText: 'LOCTITE', 
    country: 'Đức / USA', 
    category: 'Keo khóa ren & hóa chất công nghiệp',
    description: 'Keo khóa ren, dán bề mặt kim loại chống rung động chịu nhiệt cho lắp ráp cơ khí.',
    brandColor: '#D32F2F',
    hoverBorderClass: 'hover:border-[#D32F2F]',
    hoverBgClass: 'hover:bg-red-50/60',
    hoverTextClass: 'group-hover:text-[#D32F2F]',
    categorySlug: 'dung-cu-bom-keo'
  },
  { 
    name: 'Samwon', 
    logoText: 'SAMWON', 
    country: 'Hàn Quốc', 
    category: 'Relay & Cầu đấu khối tự động hóa',
    description: 'Cung cấp Relay R4T-16P-S, cầu đấu XTB-20H, XTB-COM40 và cáp C20HH cho tủ điện tự động.',
    brandColor: '#003399',
    hoverBorderClass: 'hover:border-[#003399]',
    hoverBgClass: 'hover:bg-indigo-50/60',
    hoverTextClass: 'group-hover:text-[#003399]',
    categorySlug: 'may-bat-vit-nha-vit'
  },
  { 
    name: 'Ansell', 
    logoText: 'ANSELL', 
    country: 'Úc / USA', 
    category: 'Găng tay nitrile bảo hộ & phòng sạch',
    description: 'Thương hiệu bảo hộ lao động và phòng sạch số 1 thế giới, nổi tiếng với dòng găng tay nitrile TouchNTuff® 92-600 kháng hóa chất.',
    brandColor: '#00843D',
    hoverBorderClass: 'hover:border-[#00843D]',
    hoverBgClass: 'hover:bg-emerald-50/60',
    hoverTextClass: 'group-hover:text-[#00843D]',
    categorySlug: 'dung-cu-chong-tinh-dien'
  }
];

export const SOLUTIONS: Solution[] = [
  {
    id: 'murrplastik',
    title: 'MURRPLASTIK (CHÍNH HÃNG ĐỨC)',
    subtitle: 'Robotics Dresspack & Energy Chains',
    desc: 'Hệ thống xích dẫn cáp EVOCHAIN, khớp bi KEG/ZL, vòng ống SRF, hộp thu hồi R-Tec Box / Liner, giá đỡ robot FHS và máy khắc laser mp-LM 1.',
    iconName: 'Cpu',
    tag: 'Murrplastik Germany',
    badge: 'Made in Germany',
    bgGradient: 'from-blue-50 to-sky-50/40',
    featuredProductsCount: 14,
    standards: ['Đầy đủ chứng từ hàng hóa', 'Chịu uốn mỏi hàng triệu chu kỳ', 'Có bảo hành chính hãng']
  },
  {
    id: 'thiet-bi-han',
    title: 'THIẾT BỊ HÀN & BỂ HÀN THIẾC',
    subtitle: 'Soldering Stations & Robotic Soldering',
    desc: 'Robot hàn tự động 3-6 trục, trạm hàn cao tần Quick 205, máy hàn Hakko 936, bể hàn thiếc CM-508 / CM-808 và phụ kiện mũi hàn.',
    iconName: 'Zap',
    tag: 'Hakko / Quick / CM',
    badge: 'Chính Hãng',
    bgGradient: 'from-blue-50 to-indigo-50/40',
    featuredProductsCount: 16,
    standards: ['Đầy đủ chứng từ hàng hóa', 'Có bảo hành chính hãng', 'Sẵn hàng kho']
  },
  {
    id: 'may-bat-vit-nha-vit',
    title: 'MÁY BẮT VÍT & NHẢ VÍT TỰ ĐỘNG',
    subtitle: 'Electric Screwdrivers & Screw Feeders',
    desc: 'Robot bắt vít tự động 6 trục, máy bắt vít HIOS CL-3000 / CL-4000, nguồn CLT-50, máy nhả vít và máy đo lực siết HP-10.',
    iconName: 'Wrench',
    tag: 'HIOS / Samwon',
    badge: 'Độ chính xác cao',
    bgGradient: 'from-amber-50 to-orange-50/40',
    featuredProductsCount: 12,
    standards: ['Chuẩn lực siết ISO', 'Động cơ siêu bền', 'Hàng sẵn kho']
  },
  {
    id: 'dung-cu-bom-keo',
    title: 'DỤNG CỤ & ROBOT BƠM KEO TỰ ĐỘNG',
    subtitle: 'Dispensing Robots & Glue Accessories',
    desc: 'Robot bơm keo AB tự động, máy bơm keo SP-982, kim chóp nhựa, kim nhựa mũi sắt, xi lanh bơm keo và dây bơm keo.',
    iconName: 'PackageCheck',
    tag: 'SP-982 / Dispenser',
    badge: 'Chính xác từng giọt',
    bgGradient: 'from-emerald-50 to-teal-50/40',
    featuredProductsCount: 14,
    standards: ['Chống nghẽn keo', 'Dung tích đa dạng', 'Giao ngay']
  },
  {
    id: 'may-cat-bang-dinh-tu-dong',
    title: 'MÁY CẮT BĂNG DÍNH & TÁCH TEM NHÃN',
    subtitle: 'Tape Dispensers & Label Strippers',
    desc: 'Máy cắt băng dính tự động Zcut 9, Zcut 2, RT-3700, M1000/M1000S, máy tách tem nhãn decal AL-505LR, FTR-118C, 1150D.',
    iconName: 'Scissors',
    tag: 'Zcut / RT-3700 / AL-505',
    badge: 'Cắt tự động 100%',
    bgGradient: 'from-purple-50 to-pink-50/40',
    featuredProductsCount: 10,
    standards: ['Cảm biến quang tự động', 'Độ dài tùy chỉnh', 'Hàng sẵn']
  },
  {
    id: 'thiet-bi-kiem-tra',
    title: 'THIẾT BỊ ĐO LƯỜNG & KIỂM TRA',
    subtitle: 'Torque Meters, Temp Testers & ESD Checkers',
    desc: 'Máy đo lực siết HP-10, nhiệt kế đầu mỏ hàn Quick 191AD / 196, máy kiểm tra chống tĩnh điện Hakko 498, Hakko FG-101.',
    iconName: 'Activity',
    tag: 'HP-10 / Quick 191AD / Hakko',
    badge: 'Chuẩn QC Nhà Máy',
    bgGradient: 'from-cyan-50 to-sky-50/40',
    featuredProductsCount: 8,
    standards: ['Độ chính xác cao', 'Có kiểm định xuất xưởng']
  },
  {
    id: 'camera-kinh-soi-cong-nghiep',
    title: 'KÍNH HIỂN VI & KÍNH LÚP SOI BẢNG MẠCH',
    subtitle: 'Optical Microscopes & Magnifiers',
    desc: 'Kính hiển vi soi nổi SM-3TPZ-144-HD2 3 mắt kèm camera HDMI Full HD, kính lúp để bàn có đèn LED tròn LT-86A.',
    iconName: 'Eye',
    tag: 'SM-3TPZ / LT-86A',
    badge: 'Độ phóng đại 45X',
    bgGradient: 'from-teal-50 to-emerald-50/40',
    featuredProductsCount: 7,
    standards: ['Thấu kính quang học Nhật', 'Đèn LED 144 bóng']
  },
  {
    id: 'dung-cu-chong-tinh-dien',
    title: 'VẬT TƯ CHỐNG TĨNH ĐIỆN & PHÒNG SẠCH (ESD)',
    subtitle: 'Ion Blowers, ESD Tweezers & Grounding Wires',
    desc: 'Quạt thổi ion khử tĩnh điện SL-001, SL-002, SP-600, bộ nhíp chống tĩnh điện ESD, nhíp SA/ST, dây tiếp đất và vòng đeo tay.',
    iconName: 'ShieldCheck',
    tag: 'Dr. Schneider / ESD Safe',
    badge: 'Tiêu chuẩn ESD',
    bgGradient: 'from-amber-50 to-yellow-50/40',
    featuredProductsCount: 15,
    standards: ['Khử ion < 1.5s', 'Điện trở 10^6 - 10^9 Ω']
  },
  {
    id: 'thiet-bi-dong-goi-tu-dong',
    title: 'THIẾT BỊ ĐÓNG GÓI & DÂY CHUYỀN TỰ ĐỘNG',
    subtitle: 'Carton Sealers & Shrink Packaging',
    desc: 'Máy co màng đóng gói sản phẩm, máy dán mép thùng 4 cạnh, máy bóc tách đóng thùng tự động, dây chuyền đóng gói khép kín.',
    iconName: 'Package',
    tag: 'Packaging Automation',
    badge: 'Năng suất cao',
    bgGradient: 'from-slate-50 to-blue-50/40',
    featuredProductsCount: 6,
    standards: ['Tiết kiệm nhân công', 'Vận hành liên tục']
  },
  {
    id: 'thiet-bi-tu-dong-hoa',
    title: 'THIẾT BỊ TỰ ĐỘNG HÓA & KHÍ NÉN SAMWON',
    subtitle: 'Samwon Relays, Terminal Blocks & Cables',
    desc: 'Relay Samwon R4T-16P-S, cầu đấu khối XTB-20H, XTB-COM40, cáp tín hiệu C20HH-10SL-2 và phụ kiện tủ điện.',
    iconName: 'Cpu',
    tag: 'Samwon Korea',
    badge: 'Made in Korea',
    bgGradient: 'from-indigo-50 to-violet-50/40',
    featuredProductsCount: 8,
    standards: ['100% Chính hãng Hàn Quốc', 'Đạt chuẩn CE/UL']
  }
];

export const INDUSTRIES: IndustryApplication[] = [
  {
    id: 'electronics',
    name: 'Sản xuất Linh kiện Điện tử & SMT',
    enName: 'Electronics & SMT Assembly',
    iconName: 'CircuitBoard',
    desc: 'Thiết bị hàn, máy bắt vít HIOS, quạt ion khử tĩnh điện, kính hiển vi và nhíp gắp ESD cho phòng sạch nhà máy điện tử.',
    typicalTools: ['Máy hàn Hakko 936', 'Máy bắt vít Hios CL-4000', 'Quạt thổi Ion SL-001']
  },
  {
    id: 'robotics',
    name: 'Dây chuyền Tự động hóa & Đóng gói',
    enName: 'Automation & Packaging Lines',
    iconName: 'Cpu',
    desc: 'Robot hàn 6 trục, robot bơm keo, máy đóng dán mép thùng tự động, xích dẫn cáp và giá đỡ Murrplastik.',
    typicalTools: ['Robot hàn tự động 6 trục', 'Xích dẫn cáp Murrplastik', 'Máy đóng thùng tự động']
  },
  {
    id: 'qc_inspection',
    name: 'Phòng Lab QC & Soi Kiểm Kích Thước',
    enName: 'QC Lab & Optical Inspection',
    iconName: 'Eye',
    desc: 'Kính hiển vi soi nổi SM-3TPZ, kính lúp để bàn LT-86A, máy đo nhiệt độ Quick 191AD, máy đo lực HP-10.',
    typicalTools: ['Kính hiển vi SM-3TPZ-144-HD2', 'Kính lúp LT-86A', 'Máy đo lực HP-10']
  },
  {
    id: 'cleanroom',
    name: 'Vật tư Chống Tĩnh Điện & Phòng Sạch (ESD)',
    enName: 'ESD & Cleanroom Supplies',
    iconName: 'ShieldCheck',
    desc: 'Dây tiếp đất, vòng đeo tay/chân chống tĩnh điện, khăn lau phòng sạch, lọ đựng cồn và nhíp gắp chống tĩnh điện.',
    typicalTools: ['Khăn lau phòng sạch', 'Dây tiếp đất chống tĩnh điện', 'Nhíp ESD']
  }
];

export const PRODUCTS: Product[] = [
  {
      "id": "TTV-HHB-BITS-PHI4",
      "name": "Mũi Vít Chuôi Tròn HHB Driver Bits Φ4mm (Tiêu Chuẩn RoHS)",
      "sku": "TTV-HHB-PHI4-SERIES",
      "brand": "HHB",
      "category": "Bắt Vít - Nhả Vít",
      "categorySlug": "may-bat-vit-nha-vit",
      "origin": "Chính Hãng",
      "image": "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi2x20xt5.webp",
      "images": [
          "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40x1-ph1.webp",
          "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi1.4x20x00-ph00.webp",
          "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi2.0x20x0-ph0.webp",
          "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi2x20xt5.webp",
          "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi2x20xt6.webp",
          "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x80xphi1.7x30xt5.webp",
          "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x80xphi1.7x30x00-ph00.webp"
      ],
      "stock": 500,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "túi (10 mũi)",
      "shortDesc": "Dòng mũi vít công nghiệp chuôi tròn Φ4mm HHB Driver Bits tiêu chuẩn RoHS chuyên dụng cho tô vít điện tự động Kilews, Hios, Conos. Gia công từ thép hợp kim S2 tôi cứng HRC 58-62, độ đồng tâm tuyệt đối, từ tính mạnh, đầy đủ đầu Bake (PH00, PH0, PH1) và Sao Torx (T5, T6).",
      "highlights": [
          "100% Sản phẩm chính hãng HHB, đạt chuẩn RoHS Châu Âu",
          "Thép hợp kim S2 tôi cứng nhiệt luyện (HRC 58-62), chống mòn và chống tòe đầu ốc",
          "Thiết kế cổ hạ bậc thu nhỏ (Φ1.4mm - Φ2.0mm) luồn sâu vào các lỗ ốc hẹp trên bo mạch điện tử",
          "Chuôi tròn tiêu chuẩn Φ4mm có 2 rãnh bi gài tương thích mọi dòng máy vặn vít điện tử SMT"
      ],
      "features": [
          "Độ đồng tâm chuẩn xác cao: Loại bỏ hoàn toàn hiện tượng rung lắc đầu mũi khi quay ở tốc độ cao trên dây chuyền tự động.",
          "Đa dạng quy cách đầu mũi: Bao gồm đầu 4 cạnh Bake (+ PH00, PH0, PH1) và đầu hoa thị 6 cánh Torx (T5, T6) với chiều dài 40mm và 80mm.",
          "Từ tính bền bỉ: Nam châm hóa vĩnh cửu giúp hút giữ ốc vít M1.2 - M3 chắc chắn trong suốt thao tác lắp ráp."
      ],
      "specs": {
          "Hãng sản xuất": "HHB",
          "Mã sản phẩm (ID)": "TTV-HHB-PHI4-SERIES",
          "Chuyên mục": "Mũi vít & Đầu bắt vít công nghiệp",
          "Đường kính chuôi gá": "Chuôi tròn Φ4mm (Type C - 2 rãnh bi định vị)",
          "Chiều dài tổng (L)": "40 mm / 80 mm",
          "Đường kính cổ hạ bậc (d)": "Φ1.4 mm / Φ1.7 mm / Φ2.0 mm",
          "Kiểu đầu bắt vít": "Bake (+ PH00, PH0, PH1) & Sao Torx (T5, T6)",
          "Vật liệu chế tạo": "Thép hợp kim công cụ S2 cao cấp (HRC 58 - 62)",
          "Tiêu chuẩn môi trường": "RoHS Compliant",
          "Quy cách đóng gói": "10 mũi / túi vàng tiêu chuẩn",
          "Xuất xứ": "Chính Hãng",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Quy cách mũi vít (Chuôi x Dài x Cổ x Đầu)",
      "variants": [
          {
              "id": "HHB-4X40-2X20-T5",
              "sku": "TTPC-2868",
              "name": "Sao Torx T5 - Φ4x40xΦ2x20xT5",
              "badge": "Bán chạy",
              "image": "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi2x20xt5.webp",
              "images": [
                  "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi2x20xt5.webp"
              ],
              "stock": 120,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá",
              "specs": {
                  "Mã SKU": "TTPC-2868",
                  "Kiểu đầu vít": "Hoa thị Torx T5",
                  "Đường kính chuôi": "Φ4 mm",
                  "Tổng chiều dài": "40 mm",
                  "Cổ thu nhỏ": "Φ2.0 mm x dài 20 mm"
              },
              "dimensions": { "shankDiameterMm": 4, "overallLengthMm": 40 }
          },
          {
              "id": "HHB-4X40-2X20-T6",
              "sku": "TTPC-2037",
              "name": "Sao Torx T6 - Φ4x40xΦ2x20xT6",
              "badge": "Phổ thông",
              "image": "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi2x20xt6.webp",
              "images": [
                  "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi2x20xt6.webp"
              ],
              "stock": 100,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá",
              "specs": {
                  "Mã SKU": "TTPC-2037",
                  "Kiểu đầu vít": "Hoa thị Torx T6",
                  "Đường kính chuôi": "Φ4 mm",
                  "Tổng chiều dài": "40 mm",
                  "Cổ thu nhỏ": "Φ2.0 mm x dài 20 mm"
              },
              "dimensions": { "shankDiameterMm": 4, "overallLengthMm": 40 }
          },
          {
              "id": "HHB-4X80-1.7X30-T5",
              "sku": "TTPC-0429",
              "name": "Sao Torx T5 Dài - Φ4x80xΦ1.7x30xT5",
              "badge": "Loại dài 80mm",
              "image": "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x80xphi1.7x30xt5.webp",
              "images": [
                  "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x80xphi1.7x30xt5.webp"
              ],
              "stock": 80,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá",
              "specs": {
                  "Mã SKU": "TTPC-0429",
                  "Kiểu đầu vít": "Hoa thị Torx T5",
                  "Đường kính chuôi": "Φ4 mm",
                  "Tổng chiều dài": "80 mm",
                  "Cổ thu nhỏ": "Φ1.7 mm x dài 30 mm"
              },
              "dimensions": { "shankDiameterMm": 4, "overallLengthMm": 80 }
          },
          {
              "id": "HHB-4X40-1.4X20-PH00",
              "sku": "TTPC-0410",
              "name": "Bake (+) PH00 - Φ4x40xΦ1.4x20x00",
              "badge": "Cổ siêu nhỏ 1.4mm",
              "image": "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi1.4x20x00-ph00.webp",
              "images": [
                  "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi1.4x20x00-ph00.webp"
              ],
              "stock": 90,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá",
              "specs": {
                  "Mã SKU": "TTPC-0410",
                  "Kiểu đầu vít": "4 cạnh Bake (+) #00 (PH00)",
                  "Đường kính chuôi": "Φ4 mm",
                  "Tổng chiều dài": "40 mm",
                  "Cổ thu nhỏ": "Φ1.4 mm x dài 20 mm"
              },
              "dimensions": { "shankDiameterMm": 4, "overallLengthMm": 40 }
          },
          {
              "id": "HHB-4X40-2.0X20-PH0",
              "sku": "PVN-1732",
              "name": "Bake (+) PH0 - Φ4x40xΦ2.0x20x0",
              "badge": "",
              "image": "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi2.0x20x0-ph0.webp",
              "images": [
                  "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40xphi2.0x20x0-ph0.webp"
              ],
              "stock": 80,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá",
              "specs": {
                  "Mã SKU": "PVN-1732",
                  "Kiểu đầu vít": "4 cạnh Bake (+) #0 (PH0)",
                  "Đường kính chuôi": "Φ4 mm",
                  "Tổng chiều dài": "40 mm",
                  "Cổ thu nhỏ": "Φ2.0 mm x dài 20 mm"
              },
              "dimensions": { "shankDiameterMm": 4, "overallLengthMm": 40 }
          },
          {
              "id": "HHB-4X40-PH1",
              "sku": "TTPC-0430",
              "name": "Bake (+) PH1 - Φ4x40x1",
              "badge": "Thân liền",
              "image": "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40x1-ph1.webp",
              "images": [
                  "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x40x1-ph1.webp"
              ],
              "stock": 110,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá",
              "specs": {
                  "Mã SKU": "TTPC-0430",
                  "Kiểu đầu vít": "4 cạnh Bake (+) #1 (PH1)",
                  "Đường kính chuôi": "Φ4 mm",
                  "Tổng chiều dài": "40 mm",
                  "Cổ thu nhỏ": "Thân thẳng Φ4 mm"
              },
              "dimensions": { "shankDiameterMm": 4, "overallLengthMm": 40 }
          },
          {
              "id": "HHB-4X80-1.7X30-PH00",
              "sku": "PVN-8440",
              "name": "Bake (+) PH00 Dài - Φ4x80xΦ1.7x30x00#",
              "badge": "Loại dài 80mm",
              "image": "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x80xphi1.7x30x00-ph00.webp",
              "images": [
                  "/images/products/mui-vit-driver-bits/hhb-driver-bits-phi4x80xphi1.7x30x00-ph00.webp"
              ],
              "stock": 60,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá",
              "specs": {
                  "Mã SKU": "PVN-8440",
                  "Kiểu đầu vít": "4 cạnh Bake (+) #00 (PH00)",
                  "Đường kính chuôi": "Φ4 mm",
                  "Tổng chiều dài": "80 mm",
                  "Cổ thu nhỏ": "Φ1.7 mm x dài 30 mm"
              },
              "dimensions": { "shankDiameterMm": 4, "overallLengthMm": 80 }
          }
      ]
  },
  {
      "id": "TTV-T12-TIPS-SERIES",
      "name": "Mũi Hàn T12 Series Chuyên Nghiệp (Đủ Các Mã B, BC, C, D, K, J, I)",
      "sku": "TTV-T12-SERIES",
      "brand": "T&T Vina Industrial",
      "category": "Thiết Bị Hàn",
      "categorySlug": "thiet-bi-han",
      "origin": "Chính Hãng",
      "image": "/images/products/mui-han-t12/mui-han-t12-chuyen-nghiep.webp",
      "images": [
          "/images/products/mui-han-t12/mui-han-t12-chuyen-nghiep.webp"
      ],
      "stock": 350,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "cái",
      "shortDesc": "Dòng mũi hàn nhiệt tích hợp T12 Series cao cấp dành cho các trạm hàn Hakko FX-951, FX-952 và trạm hàn T12 công nghiệp. Cấu trúc 3-trong-1 tích hợp lõi gia nhiệt, cảm biến nhiệt và đầu mũi hàn giúp gia nhiệt siêu tốc trong 5 giây, bù nhiệt tức thì.",
      "highlights": [
          "Công nghệ gia nhiệt tích hợp 3-trong-1: Lõi nhiệt + Sensor cảm biến + Đầu hàn đúc liền khối",
          "Đầy đủ 18 kiểu đầu hàn chuẩn công nghiệp: B, B2, BC1, BC1.5, BC2, BC3, BL, C4, D12, D16, D24, K, KR, KU, J02, JL02, I, ILS",
          "Mạ hợp kim sắt - niken - crom đa lớp chống ăn mòn thiếc không chì (Lead-free), tuổi thọ vượt trội",
          "Tương thích hoàn hảo với trạm hàn Hakko FX-950, FX-951, FX-952, FM-202 và tay hàn FM-2027/2028"
      ],
      "features": [
          "Truyền nhiệt xuất sắc (Excellent Heat Transfer): Giảm tối đa thất thoát nhiệt, hồi nhiệt cực nhanh khi hàn liên tục các mối hàn mass lớn.",
          "Độ chính xác cao (High Precision): Đầu mũi định hình chuẩn xác phục vụ hàn SMD vi mạch, QFP, SOP và sửa chữa PCB mật độ cao."
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã sản phẩm (ID)": "TTV-T12-SERIES",
          "Chuyên mục": "Thiết bị hàn công nghiệp / Trạm hàn ESD",
          "Các mã đầu mũi sẵn có": "T12-B, B2, BC1, BC1.5, BC2, BC3, BL, C4, D12, D16, D24, K, KR, KU, J02, JL02, I, ILS",
          "Công suất định mức": "70W (24V DC)",
          "Dải nhiệt độ làm việc": "200°C ~ 450°C",
          "Thời gian lên nhiệt": "5 ~ 8 giây (từ 30°C lên 350°C)",
          "Tương thích tay hàn": "FX-9501, FM-2027, FM-2028, T12 Handle",
          "Tiêu chuẩn": "Lead-Free RoHS & ESD Safe",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Mã hình dạng đầu mũi hàn T12",
      "variants": [
          {
              "id": "T12-B",
              "sku": "TTV-T12-B",
              "name": "T12-B (Đầu nhọn tiêu chuẩn)",
              "image": "/images/products/mui-han-t12/mui-han-t12-chuyen-nghiep.webp",
              "stock": 50,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "T12-BC2",
              "sku": "TTV-T12-BC2",
              "name": "T12-BC2 (Đầu vát xéo 45° 2mm)",
              "image": "/images/products/mui-han-t12/mui-han-t12-chuyen-nghiep.webp",
              "stock": 40,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "T12-C4",
              "sku": "TTV-T12-C4",
              "name": "T12-C4 (Đầu vát trụ 4mm)",
              "image": "/images/products/mui-han-t12/mui-han-t12-chuyen-nghiep.webp",
              "stock": 35,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "T12-D24",
              "sku": "TTV-T12-D24",
              "name": "T12-D24 (Đầu dẹt tua vít 2.4mm)",
              "image": "/images/products/mui-han-t12/mui-han-t12-chuyen-nghiep.webp",
              "stock": 45,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "T12-K",
              "sku": "TTV-T12-K",
              "name": "T12-K (Đầu dao hàn đa năng)",
              "image": "/images/products/mui-han-t12/mui-han-t12-chuyen-nghiep.webp",
              "stock": 60,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "T12-JL02",
              "sku": "TTV-T12-JL02",
              "name": "T12-JL02 (Đầu cong nhọn gạt chân IC)",
              "image": "/images/products/mui-han-t12/mui-han-t12-chuyen-nghiep.webp",
              "stock": 40,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "T12-I",
              "sku": "TTV-T12-I",
              "name": "T12-I (Đầu kim siêu nhọn vi mạch)",
              "image": "/images/products/mui-han-t12/mui-han-t12-chuyen-nghiep.webp",
              "stock": 50,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
      "id": "TTV-500-TIPS-SERIES",
      "name": "Mũi Hàn Cao Tần 500 Series Chính Xác - Bền Bỉ (500-2.4D, 500-K, 500-3.2D, 500-SK)",
      "sku": "TTV-500-SERIES",
      "brand": "Quick / T&T Vina",
      "category": "Thiết Bị Hàn",
      "categorySlug": "thiet-bi-han",
      "origin": "Chính Hãng",
      "image": "/images/products/mui-han-500/mui-han-500-chinh-xac-ben-bi.webp",
      "images": [
          "/images/products/mui-han-500/mui-han-500-chinh-xac-ben-bi.webp"
      ],
      "stock": 280,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "cái",
      "shortDesc": "Dòng mũi hàn cao tần công suất lớn 500 Series (500-2.4D, 500-K, 500-3.2D, 500-SK, 500-I, 500-B, 500-C) chuyên dụng cho trạm hàn cao tần Quick 205 (150W) và tay hàn 20H. Lõi đồng nguyên chất dẫn nhiệt cực nhanh, chịu nhiệt độ cao liên tục trong dây chuyền sản xuất 24/7.",
      "highlights": [
          "Gia công chuẩn kích thước cơ khí: Đường kính ngoài Φ6.0mm, lỗ cảm biến Φ2.2mm truyền nhiệt tức thì",
          "Đa dạng kiểu dáng đầu hàn: 500-2.4D (vát nhỏ 2.4mm), 500-K (đầu dao 8.0mm), 500-3.2D (vát lớn 3.2mm), 500-SK (nhọn vát 5.0mm)",
          "Lớp mạ hợp kim chống oxy hóa dày dặn, bám thiếc cực nhạy, không bị đen đầu mũi khi hàn không chì",
          "Tương thích hoàn hảo với máy hàn cao tần Quick 205, Quick 373C và tay hàn công suất lớn"
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã sản phẩm (ID)": "TTV-500-SERIES",
          "Chuyên mục": "Thiết bị hàn công nghiệp / Trạm hàn ESD",
          "Các model tiêu biểu": "500-2.4D, 500-K, 500-3.2D, 500-SK, 500-B, 500-I, 500-3C, 500-4C",
          "Đường kính thân ngoài": "Φ6.0 mm",
          "Đường kính lỗ trong": "Φ2.2 mm",
          "Chiều dài chuẩn": "Chuôi 18mm + Gờ định vị 5mm + Đầu mũi 17~18mm",
          "Công nghệ tương thích": "Gia nhiệt dòng điện xoáy cao tần (High-Frequency Eddy Current)",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Mã đầu mũi hàn 500 Series",
      "variants": [
          {
              "id": "500-2.4D",
              "sku": "TTPC-2800",
              "name": "500-2.4D (Đầu cắt vát nhỏ 2.4mm)",
              "image": "/images/products/mui-han-500/mui-han-500-chinh-xac-ben-bi.webp",
              "stock": 80,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "500-K",
              "sku": "TTV-500-K",
              "name": "500-K (Đầu dao hàn 8.0mm)",
              "image": "/images/products/mui-han-500/mui-han-500-chinh-xac-ben-bi.webp",
              "stock": 75,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "500-3.2D",
              "sku": "TTV-500-3.2D",
              "name": "500-3.2D (Đầu cắt vát lớn 3.2mm)",
              "image": "/images/products/mui-han-500/mui-han-500-chinh-xac-ben-bi.webp",
              "stock": 65,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "500-SK",
              "sku": "TTV-500-SK",
              "name": "500-SK (Đầu nhọn vát 5.0mm)",
              "image": "/images/products/mui-han-500/mui-han-500-chinh-xac-ben-bi.webp",
              "stock": 60,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
      "id": "TTV-SYRINGE-JP-3-70CC",
      "name": "Xilanh Bơm Keo Công Nghiệp 3cc – 70cc Theo Tiêu Chuẩn Nhật Bản",
      "sku": "TTV-SYR-JP-3-70",
      "brand": "T&T Vina Industrial",
      "category": "Bơm Keo",
      "categorySlug": "dung-cu-bom-keo",
      "origin": "Chính Hãng",
      "image": "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-01.webp",
      "images": [
          "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-01.webp",
          "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-02.webp",
          "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-03.webp",
          "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-04.webp",
          "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-05.webp",
          "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-06.webp",
          "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-07.webp",
          "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-08.webp"
      ],
      "stock": 1000,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "cái",
      "shortDesc": "Xilanh bơm keo công nghiệp dung tích từ 3cc đến 70cc thiết kế theo tiêu chuẩn Nhật Bản (Musashi / Iwashita compatible). Nhựa Polypropylene (PP) công nghiệp đúc nguyên khối không bọt khí, lòng ống siêu nhẵn giúp dòng chảy keo ổn định tuyệt đối và không đọng keo.",
      "highlights": [
          "Thiết kế kích thước và tai gá chuẩn Nhật Bản (tương thích hoàn hảo adapter và robot bơm keo Nhật)",
          "Đầy đủ các dải dung tích: 3cc, 5cc, 10cc, 30cc, 50cc, 70cc đáp ứng mọi quy mô tra keo SMT/COB",
          "Thành ống dày chịu áp suất khí nén cao, không biến dạng hay nứt vỡ khi bơm keo độ nhớt lớn",
          "Đầu khóa ren Luer Lock chuẩn xác, kết nối kín khít với mọi loại kim sắt, kim nhựa và kim TTP"
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã sản phẩm (ID)": "TTV-SYR-JP-3-70",
          "Chuyên mục": "Thiết bị & Vật tư bơm keo công nghiệp",
          "Tiêu chuẩn thiết kế": "Tiêu chuẩn Nhật Bản (Japanese Standard)",
          "Dải dung tích": "3cc / 5cc / 10cc / 30cc / 50cc / 70cc",
          "Vật liệu chế tạo": "Nhựa PP công nghiệp tinh khiết kháng hóa chất (Silicone-free)",
          "Áp suất chịu đựng tối đa": "100 psi (6.9 bar)",
          "Kiểu đầu gắn kim": "Ren xoắn Luer Lock tiêu chuẩn",
          "Màu sắc": "Trong suốt tự nhiên (Natural Clear)",
          "Tình trạng": "Sẵn hàng số lượng lớn"
      },
      "variantLabel": "Dung tích Xilanh chuẩn Nhật",
      "variants": [
          {
              "id": "SYR-JP-3CC",
              "sku": "TTV-SYR-JP-3CC",
              "name": "Xilanh Nhật 3cc",
              "image": "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-01.webp",
              "stock": 200,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-JP-5CC",
              "sku": "TTV-SYR-JP-5CC",
              "name": "Xilanh Nhật 5cc",
              "image": "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-02.webp",
              "stock": 200,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-JP-10CC",
              "sku": "TTV-SYR-JP-10CC",
              "name": "Xilanh Nhật 10cc",
              "image": "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-03.webp",
              "stock": 200,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-JP-30CC",
              "sku": "TTV-SYR-JP-30CC",
              "name": "Xilanh Nhật 30cc",
              "image": "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-04.webp",
              "stock": 200,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-JP-50CC",
              "sku": "TTV-SYR-JP-50CC",
              "name": "Xilanh Nhật 50cc",
              "image": "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-05.webp",
              "stock": 100,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-JP-70CC",
              "sku": "TTV-SYR-JP-70CC",
              "name": "Xilanh Nhật 70cc",
              "image": "/images/products/xilanh-chuan-nhat-3-70cc/xilanh-nhat-3-70cc-06.webp",
              "stock": 100,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
      "id": "TTV-SYRINGE-US-3-70CC",
      "name": "Xilanh Bơm Keo Công Nghiệp 3cc – 70cc Theo Tiêu Chuẩn Mỹ (EFD Standard)",
      "sku": "TTV-SYR-US-3-70",
      "brand": "T&T Vina Industrial",
      "category": "Bơm Keo",
      "categorySlug": "dung-cu-bom-keo",
      "origin": "Chính Hãng",
      "image": "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-01.webp",
      "images": [
          "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-01.webp",
          "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-02.webp",
          "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-03.webp",
          "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-04.webp",
          "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-05.webp",
          "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-06.webp",
          "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-07.webp",
          "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-08.webp"
      ],
      "stock": 1200,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "cái",
      "shortDesc": "Xilanh bơm keo công nghiệp dung tích 3cc – 70cc theo tiêu chuẩn Mỹ (Nordson EFD Standard). Độ đồng tâm lòng ống chuẩn xác, thành ống thẳng đều không độ côn giúp pittong di chuyển mượt mà, kiểm soát định lượng giọt keo vi lượng chuẩn xác.",
      "highlights": [
          "Chuẩn kích thước Nordson EFD (Mỹ) thông dụng nhất trong các nhà máy FDI điện tử, ô tô",
          "Đầy đủ các cỡ: 3cc, 5cc, 10cc, 30cc, 50cc, 70cc dễ dàng lắp lẫn với đầu gá dây bơm keo Mỹ",
          "Sản xuất từ nhựa PP y tế công nghiệp không chứa Silicone và Clorua, không gây nhiễm bẩn keo",
          "Ren khóa Luer Lock chắc chắn, chống bung đầu kim khi bơm keo đặc ở áp suất cao"
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã sản phẩm (ID)": "TTV-SYR-US-3-70",
          "Chuyên mục": "Thiết bị & Vật tư bơm keo công nghiệp",
          "Tiêu chuẩn thiết kế": "Tiêu chuẩn Mỹ (US / EFD Standard)",
          "Dải dung tích": "3cc / 5cc / 10cc / 30cc / 50cc / 70cc",
          "Vật liệu": "Polypropylene (PP) công nghiệp chịu áp lực cao",
          "Màu sắc": "Trong suốt (Clear) / Hổ phách cản UV (Amber) / Đen",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Dung tích Xilanh chuẩn Mỹ",
      "variants": [
          {
              "id": "SYR-US-3CC",
              "sku": "TTV-SYR-US-3CC",
              "name": "Xilanh Mỹ 3cc",
              "image": "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-01.webp",
              "stock": 250,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-US-5CC",
              "sku": "TTV-SYR-US-5CC",
              "name": "Xilanh Mỹ 5cc",
              "image": "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-02.webp",
              "stock": 250,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-US-10CC",
              "sku": "TTV-SYR-US-10CC",
              "name": "Xilanh Mỹ 10cc",
              "image": "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-03.webp",
              "stock": 250,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-US-30CC",
              "sku": "TTV-SYR-US-30CC",
              "name": "Xilanh Mỹ 30cc",
              "image": "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-04.webp",
              "stock": 250,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-US-50CC",
              "sku": "TTV-SYR-US-50CC",
              "name": "Xilanh Mỹ 50cc",
              "image": "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-05.webp",
              "stock": 100,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-US-70CC",
              "sku": "TTV-SYR-US-70CC",
              "name": "Xilanh Mỹ 70cc",
              "image": "/images/products/xilanh-chuan-my-3-70cc/xilanh-my-3-70cc-06.webp",
              "stock": 100,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
      "id": "TTV-SYRINGE-BLUE-100-300CC",
      "name": "Bộ Xilanh Bơm Keo Dung Tích Lớn 100cc – 200cc – 300cc (Kèm Bộ Nắp Blue & Dây Hơi)",
      "sku": "TTV-SYR-BLUE-100-300",
      "brand": "T&T Vina Industrial",
      "category": "Bơm Keo",
      "categorySlug": "dung-cu-bom-keo",
      "origin": "Chính Hãng",
      "image": "/images/products/xilanh-100-300cc-nap-blue/xilanh-100-300cc-nap-blue-01.webp",
      "images": [
          "/images/products/xilanh-100-300cc-nap-blue/xilanh-100-300cc-nap-blue-01.webp",
          "/images/products/xilanh-100-300cc-nap-blue/xilanh-100-300cc-nap-blue-02.webp",
          "/images/products/xilanh-100-300cc-nap-blue/xilanh-100-300cc-nap-blue-03.webp",
          "/images/products/xilanh-100-300cc-nap-blue/xilanh-100-300cc-nap-blue-04.webp"
      ],
      "stock": 300,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "bộ",
      "shortDesc": "Bộ xilanh bơm keo công nghiệp dung tích lớn 100cc, 200cc, 300cc trọn bộ bao gồm thân ống xilanh ren cổ lớn, pittong gạt keo khít, nắp vặn chịu áp màu xanh (Blue Cap) có gioăng O-ring làm kín và dây dẫn khí nén.",
      "highlights": [
          "Dung tích chứa lớn 100cc / 200cc / 300cc giảm số lần dừng máy thay keo trên dây chuyền tự động",
          "Trọn bộ đồng bộ: Thân ống xilanh + Pittong trắng + Nắp vặn ren Blue chịu áp + Dây dẫn hơi",
          "Cơ cấu nắp ren xoáy có vòng đệm cao su O-ring chống rò rỉ khí tuyệt đối ở áp suất cao",
          "Nhựa HD-PE / PP dày dặn, tái sử dụng bền bỉ cho các ứng dụng đổ keo potting, tra mỡ bôi trơn, silicone"
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã sản phẩm (ID)": "TTV-SYR-BLUE-100-300",
          "Chuyên mục": "Thiết bị & Vật tư bơm keo công nghiệp",
          "Dung tích tùy chọn": "100cc / 200cc / 300cc",
          "Cấu hình bộ sản phẩm": "Ống xilanh + Pittong + Nắp vặn Blue Cap + Ống dẫn khí",
          "Kiểu kết nối nắp": "Ren xoáy chịu áp lực kèm gioăng O-ring làm kín",
          "Vật liệu ống": "Polypropylene (PP) công nghiệp thành dày",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Dung tích Bộ Xilanh Nắp Blue",
      "variants": [
          {
              "id": "SYR-BLUE-100CC",
              "sku": "TTV-SYR-BLUE-100",
              "name": "Bộ Xilanh 100cc + Nắp Blue",
              "image": "/images/products/xilanh-100-300cc-nap-blue/xilanh-100-300cc-nap-blue-01.webp",
              "stock": 100,
              "unit": "Bộ",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-BLUE-200CC",
              "sku": "TTV-SYR-BLUE-200",
              "name": "Bộ Xilanh 200cc + Nắp Blue",
              "image": "/images/products/xilanh-100-300cc-nap-blue/xilanh-100-300cc-nap-blue-02.webp",
              "stock": 100,
              "unit": "Bộ",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-BLUE-300CC",
              "sku": "TTV-SYR-BLUE-300",
              "name": "Bộ Xilanh 300cc + Nắp Blue",
              "image": "/images/products/xilanh-100-300cc-nap-blue/xilanh-100-300cc-nap-blue-03.webp",
              "stock": 100,
              "unit": "Bộ",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SYR-BLUE-CAP-ONLY",
              "sku": "TTV-SYR-BLUE-CAP",
              "name": "Cụm Nắp Blue + Dây Hơi Rời",
              "image": "/images/products/xilanh-100-300cc-nap-blue/xilanh-100-300cc-nap-blue-03.webp",
              "stock": 150,
              "unit": "Bộ",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
      "id": "TTV-DISP-ADAPTER-HOSE-5-70CC",
      "name": "Dây Bơm Keo / Đầu Gá Xilanh Không Đầu Cắm (5cc – 70cc)",
      "sku": "TTV-ADAPTER-5-70",
      "brand": "T&T Vina Industrial",
      "category": "Bơm Keo",
      "categorySlug": "dung-cu-bom-keo",
      "origin": "Chính Hãng",
      "image": "/images/products/day-bom-keo-khong-dau-cam-5-70cc/day-bom-keo-5-70cc-01.webp",
      "images": [
          "/images/products/day-bom-keo-khong-dau-cam-5-70cc/day-bom-keo-5-70cc-01.webp",
          "/images/products/day-bom-keo-khong-dau-cam-5-70cc/day-bom-keo-5-70cc-02.webp",
          "/images/products/day-bom-keo-khong-dau-cam-5-70cc/day-bom-keo-5-70cc-03.webp",
          "/images/products/day-bom-keo-khong-dau-cam-5-70cc/day-bom-keo-5-70cc-04.webp",
          "/images/products/day-bom-keo-khong-dau-cam-5-70cc/day-bom-keo-5-70cc-05.webp",
          "/images/products/day-bom-keo-khong-dau-cam-5-70cc/day-bom-keo-5-70cc-06.webp"
      ],
      "stock": 500,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "sợi",
      "shortDesc": "Dây dẫn khí bơm keo kèm đầu khóa gá xilanh (Syringe Adapter Assembly) cho các dòng xilanh từ 5cc đến 70cc (loại không đầu cắm hoặc kèm khớp nối nhanh kim loại). Gioăng cao su O-ring chịu áp cao, khóa ngàm xoay 90° thao tác tháo lắp nhanh chỉ trong 1 giây.",
      "highlights": [
          "Đầu gá khóa tai xoay chắc chắn, kèm vòng O-ring cao su NBR làm kín khí nén 100%",
          "Đầy đủ kích cỡ cổ gá cho xilanh 5cc, 10cc, 30cc, 50cc, 70cc",
          "Ống dẫn khí PU dẻo trong suốt chịu áp lực cao, chống gập gãy khi gắn trên cánh tay robot",
          "Tương thích với mọi máy bơm keo bán tự động 982, 983A và robot bơm keo tự động 3 trục"
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã sản phẩm (ID)": "TTV-ADAPTER-5-70",
          "Chuyên mục": "Thiết bị & Vật tư bơm keo công nghiệp",
          "Cỡ xilanh tương thích": "5cc / 10cc / 30cc / 50cc / 70cc",
          "Kiểu đầu dây": "Không đầu cắm (ống hơi chờ) / Có cút nối nhanh",
          "Chiều dài dây tiêu chuẩn": "1.0m / 1.5m",
          "Gioăng làm kín": "O-ring cao su chịu dầu & hóa chất",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Kích cỡ Đầu Gá Xilanh",
      "variants": [
          {
              "id": "ADP-5CC",
              "sku": "TTV-ADP-5CC",
              "name": "Dây bơm keo 5cc",
              "image": "/images/products/day-bom-keo-khong-dau-cam-5-70cc/day-bom-keo-5-70cc-01.webp",
              "stock": 150,
              "unit": "Sợi",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "ADP-10CC",
              "sku": "TTV-ADP-10CC",
              "name": "Dây bơm keo 10cc",
              "image": "/images/products/day-bom-keo-khong-dau-cam-5-70cc/day-bom-keo-5-70cc-02.webp",
              "stock": 150,
              "unit": "Sợi",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "ADP-30-50-70CC",
              "sku": "TTV-ADP-30-70CC",
              "name": "Dây bơm keo 30cc / 50cc / 70cc",
              "image": "/images/products/day-bom-keo-khong-dau-cam-5-70cc/day-bom-keo-5-70cc-03.webp",
              "stock": 200,
              "unit": "Sợi",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
      "id": "TTV-PISTON-US-5-70CC",
      "name": "Pittong Dùng Cho Xilanh Bơm Keo Tiêu Chuẩn Mỹ (5cc – 70cc)",
      "sku": "TTV-PISTON-US-5-70",
      "brand": "T&T Vina Industrial",
      "category": "Bơm Keo",
      "categorySlug": "dung-cu-bom-keo",
      "origin": "Chính Hãng",
      "image": "/images/products/pittong-xilanh-my-5-70cc/pittong-xilanh-my-5-70cc-01.webp",
      "images": [
          "/images/products/pittong-xilanh-my-5-70cc/pittong-xilanh-my-5-70cc-01.webp",
          "/images/products/pittong-xilanh-my-5-70cc/pittong-xilanh-my-5-70cc-02.webp",
          "/images/products/pittong-xilanh-my-5-70cc/pittong-xilanh-my-5-70cc-03.webp"
      ],
      "stock": 2000,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "cái",
      "shortDesc": "Pittong gạt keo (Wiper Piston) chuyên dụng cho xilanh bơm keo tiêu chuẩn Mỹ từ 5cc đến 70cc. Thiết kế 2 vành môi gạt đàn hồi kép giúp vét sạch keo trên thành ống xilanh, ngăn khí nén lọt vào keo và loại bỏ hiện tượng nhỏ giọt.",
      "highlights": [
          "Thiết kế vành gạt kép (Double Wiper Lip) ôm khít lòng ống xilanh chuẩn Mỹ (EFD)",
          "Vét sạch 99.9% lượng keo trong ống, tiết kiệm tối đa các loại keo công nghiệp đắt tiền",
          "Phân phối áp lực khí nén đồng đều trên bề mặt keo, chống tạo lỗ rỗng khí (tunneling)",
          "Chất liệu nhựa PE dẻo tự bôi trơn, kháng dung môi và hóa chất đóng rắn"
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã sản phẩm (ID)": "TTV-PISTON-US-5-70",
          "Chuyên mục": "Thiết bị & Vật tư bơm keo công nghiệp",
          "Tiêu chuẩn tương thích": "Xilanh bơm keo tiêu chuẩn Mỹ (US EFD Standard)",
          "Các kích cỡ": "5cc / 10cc / 30cc / 50cc / 70cc",
          "Vật liệu": "Polyethylene (PE) đàn hồi kháng hóa chất",
          "Màu sắc": "Trắng sữa (White)",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Kích cỡ Pittong Chuẩn Mỹ",
      "variants": [
          {
              "id": "PISTON-US-5CC",
              "sku": "TTV-PST-US-5CC",
              "name": "Pittong Mỹ 5cc",
              "image": "/images/products/pittong-xilanh-my-5-70cc/pittong-xilanh-my-5-70cc-01.webp",
              "stock": 500,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "PISTON-US-10CC",
              "sku": "TTV-PST-US-10CC",
              "name": "Pittong Mỹ 10cc",
              "image": "/images/products/pittong-xilanh-my-5-70cc/pittong-xilanh-my-5-70cc-02.webp",
              "stock": 500,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "PISTON-US-30-70CC",
              "sku": "TTV-PST-US-30-70CC",
              "name": "Pittong Mỹ 30cc / 50cc / 70cc",
              "image": "/images/products/pittong-xilanh-my-5-70cc/pittong-xilanh-my-5-70cc-03.webp",
              "stock": 1000,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
      "id": "TTV-PISTON-JP-5-70CC",
      "name": "Pittong Chóp Nón Dùng Cho Xilanh Tiêu Chuẩn Nhật (5cc – 70cc)",
      "sku": "TTV-PISTON-JP-5-70",
      "brand": "T&T Vina Industrial",
      "category": "Bơm Keo",
      "categorySlug": "dung-cu-bom-keo",
      "origin": "Chính Hãng",
      "image": "/images/products/pittong-xilanh-nhat-5-70cc/pittong-xilanh-nhat-5-70cc-01.webp",
      "images": [
          "/images/products/pittong-xilanh-nhat-5-70cc/pittong-xilanh-nhat-5-70cc-01.webp",
          "/images/products/pittong-xilanh-nhat-5-70cc/pittong-xilanh-nhat-5-70cc-02.webp"
      ],
      "stock": 2000,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "cái",
      "shortDesc": "Pittong đầu chóp nón nhọn (Conical Wiper Piston) thiết kế chuẩn cho xilanh bơm keo Nhật Bản từ 5cc đến 70cc. Hình dáng chóp nón khớp hoàn hảo với vòm đáy xilanh Nhật giúp đẩy kiệt lượng keo cuối cùng và triệt tiêu túi bọt khí.",
      "highlights": [
          "Đầu chóp nón khớp khít với đáy vòm xilanh chuẩn Nhật, không để lại keo thừa ở cổ xilanh",
          "Định hướng dòng chảy keo mượt mà vào tâm đầu kim, lý tưởng cho keo độ nhớt cao, kem hàn, epoxy",
          "Vành gạt đàn hồi kép giữ áp suất ổn định, ngăn khí nén xuyên qua lớp keo",
          "Đầy đủ các kích cỡ cho xilanh Nhật 5cc, 10cc, 30cc, 50cc, 70cc"
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã sản phẩm (ID)": "TTV-PISTON-JP-5-70",
          "Chuyên mục": "Thiết bị & Vật tư bơm keo công nghiệp",
          "Tiêu chuẩn tương thích": "Xilanh bơm keo tiêu chuẩn Nhật Bản (Japanese Standard)",
          "Kiểu dáng": "Đầu chóp nón nhọn (Conical Tip Piston)",
          "Các kích cỡ": "5cc / 10cc / 30cc / 50cc / 70cc",
          "Vật liệu": "Polyethylene (PE) tinh khiết",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Kích cỡ Pittong Chuẩn Nhật",
      "variants": [
          {
              "id": "PISTON-JP-5CC",
              "sku": "TTV-PST-JP-5CC",
              "name": "Pittong Nhật 5cc (Chóp nón)",
              "image": "/images/products/pittong-xilanh-nhat-5-70cc/pittong-xilanh-nhat-5-70cc-01.webp",
              "stock": 500,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "PISTON-JP-10CC",
              "sku": "TTV-PST-JP-10CC",
              "name": "Pittong Nhật 10cc (Chóp nón)",
              "image": "/images/products/pittong-xilanh-nhat-5-70cc/pittong-xilanh-nhat-5-70cc-02.webp",
              "stock": 500,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "PISTON-JP-30-70CC",
              "sku": "TTV-PST-JP-30-70CC",
              "name": "Pittong Nhật 30cc / 50cc / 70cc (Chóp nón)",
              "image": "/images/products/pittong-xilanh-nhat-5-70cc/pittong-xilanh-nhat-5-70cc-01.webp",
              "stock": 1000,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
      "id": "TTV-PEAK-LUPE-10X-15X",
      "name": "Kính Lúp Quang Học Cao Cấp PEAK Lupe (10X · 15X No.1982)",
      "sku": "TTV-PEAK-LUPE",
      "brand": "PEAK",
      "category": "Kính Soi & Hiển Vi",
      "categorySlug": "camera-kinh-soi-cong-nghiep",
      "origin": "Chính Hãng",
      "image": "/images/products/kinh-lup-peak-lupe-10x-15x.webp",
      "images": [
          "/images/products/kinh-lup-peak-lupe-10x-15x.webp"
      ],
      "stock": 45,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "cái",
      "shortDesc": "Kính lúp kiểm tra quang học chuẩn KCS/QA/QC PEAK Lupe (10X và 15X - No.1982) chính hãng. Trang bị hệ thấu kính tiêu sắc Achromat khử quang sai cầu, hình ảnh sắc nét từ tâm ra sát viền, chân đế Acrylic trong suốt 360° thu sáng tự nhiên.",
      "highlights": [
          "Chính hãng PEAK - Tiêu chuẩn vàng cho phòng QA/QC kiểm tra ngoại quan vi mạch, khuôn mẫu",
          "Thấu kính thủy tinh quang học đa lớp khử sắc sai, không gây mỏi mắt khi soi kiểm tra liên tục",
          "Đế chụp Acrylic trong suốt gom ánh sáng từ mọi hướng giúp bề mặt vật mẫu luôn sáng rõ",
          "Tùy chọn độ phóng đại 10X và 15X (Model No.1982 kèm thước đo vi lượng chính xác)"
      ],
      "specs": {
          "Hãng sản xuất": "PEAK",
          "Mã sản phẩm (ID)": "TTV-PEAK-LUPE",
          "Chuyên mục": "Kính lúp & Thiết bị quang học QC",
          "Độ phóng đại": "10X / 15X (No. 1982)",
          "Hệ thống thấu kính": "Thấu kính quang học Achromatic (2 nhóm 3-4 thấu kính)",
          "Trường nhìn (Field of View)": "Φ20 mm (15X) / Φ32 mm (10X)",
          "Thiết kế chân đế": "Vòng chụp Acrylic trong suốt lấy sáng 360 độ",
          "Ứng dụng": "Kiểm tra PCB, mối hàn SMT, bề mặt kim loại, bản in, dệt may",
          "Xuất xứ": "Chính Hãng",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Độ phóng đại Kính lúp PEAK",
      "variants": [
          {
              "id": "PEAK-LUPE-10X",
              "sku": "TTPC-0241",
              "name": "PEAK Lupe 10X (Tiêu chuẩn)",
              "image": "/images/products/kinh-lup-peak-lupe-10x-15x.webp",
              "stock": 25,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "PEAK-LUPE-15X",
              "sku": "PEAK-1982-15X",
              "name": "PEAK Lupe 15X (No.1982)",
              "image": "/images/products/kinh-lup-peak-lupe-10x-15x.webp",
              "stock": 20,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
      "id": "TTV-MIXING-NOZZLE-RM12-26",
      "name": "Vòi Trộn Keo Công Nghiệp RM12-26 (Ống Trộn Tĩnh Keo 2 Thành Phần AB)",
      "sku": "TTV-RM12-26",
      "brand": "T&T Vina Industrial",
      "category": "Bơm Keo",
      "categorySlug": "dung-cu-bom-keo",
      "origin": "Chính Hãng",
      "image": "/images/products/voi-tron-keo-cong-nghiep-rm12-26.webp",
      "images": [
          "/images/products/voi-tron-keo-cong-nghiep-rm12-26.webp"
      ],
      "stock": 1500,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "cái",
      "shortDesc": "Vòi trộn keo tĩnh 2 thành phần RM12-26 (Round Static Mixing Nozzle) với 26 tầng cánh xoắn đảo chiều bên trong. Tự động hòa trộn đồng nhất 100% hai thành phần keo AB (Epoxy, PU, Silicone, Acrylic) ngay khi đi qua ống mà không cần cơ cấu khuấy điện.",
      "highlights": [
          "Cấu trúc 26 tầng cánh xoắn ốc chia cắt và đảo trộn keo tới hơn 67 triệu lần phân tách",
          "Đầu chuông tròn lắp nhanh, chịu áp suất lớn cho súng bắn keo 2 thành phần và máy trộn keo tự động",
          "Vỏ ống PP trong suốt dễ dàng quan sát độ đồng nhất của keo trong suốt quá trình bơm",
          "Đầu vòi bậc thang cho phép cắt mở rộng đường kính dòng chảy tùy theo yêu cầu thực tế"
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã sản phẩm (ID)": "TTV-RM12-26",
          "Chuyên mục": "Thiết bị & Vật tư bơm keo công nghiệp",
          "Model": "RM12-26 (Round Mixer)",
          "Số tầng cánh trộn (Elements)": "26 tầng xoắn đảo chiều (Màu đỏ)",
          "Đường kính trong (ID)": "12 mm",
          "Đường kính ngoài (OD)": "16 mm",
          "Tỷ lệ trộn tương thích": "1:1 / 2:1 / 4:1 / 10:1",
          "Ứng dụng": "Lắp ráp ô tô (Automotive), điện tử, kết cấu công nghiệp, xây dựng",
          "Tình trạng": "Sẵn hàng số lượng lớn"
      }
  },
  {
      "id": "TTV-STAINLESS-STEEL-NEEDLES-8G-30G",
      "name": "Kim Sắt / Mũi Kim Tra Keo Toàn Thân Inox Chính Xác Công Nghiệp (8G – 30G)",
      "sku": "TTV-NEEDLE-SS-SERIES",
      "brand": "T&T Vina Industrial",
      "category": "Bơm Keo",
      "categorySlug": "dung-cu-bom-keo",
      "origin": "Chính Hãng",
      "image": "/images/products/kim-sat-chinh-xac-ben-bi-cong-nghiep.webp",
      "images": [
          "/images/products/kim-sat-chinh-xac-ben-bi-cong-nghiep.webp"
      ],
      "stock": 3000,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "hộp (12 cái)",
      "shortDesc": "Kim sắt tra keo công nghiệp độ chính xác cao (All-Metal Dispensing Needles) dải kích cỡ đầy đủ từ 8G đến 30G. Ống kim bằng thép không gỉ SUS 304 đánh bóng gương lòng trong, chuôi lục giác đồng thau mạ niken chịu áp suất cao, tái sử dụng bền bỉ.",
      "highlights": [
          "Toàn thân kim loại nguyên khối chống gãy gập, chịu áp lực nén và nhiệt độ cao vượt trội so với kim nhựa",
          "Đầu mũi kim cắt phẳng vuông góc 90° và mài nhẵn bavia cho giọt keo ngắt dứt khoát, dòng chảy ổn định",
          "Đầy đủ các cỡ Gauge từ 8G đến 30G khắc số rõ nét trên chuôi lục giác dễ dàng quản lý trên chuyền",
          "Ren khóa Luer Lock chuẩn xác, lắp vừa mọi loại xilanh bơm keo Mỹ, Nhật và van bơm keo tự động"
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã sản phẩm (ID)": "TTV-NEEDLE-SS-SERIES",
          "Chuyên mục": "Kim bơm keo công nghiệp",
          "Dải kích cỡ (Gauge)": "8G, 10G, 11G, 12G, 13G, 14G, 15G, 16G, 17G, 18G, 19G, 20G, 21G, 22G, 23G, 25G, 27G, 30G",
          "Chiều dài mũi kim": "13 mm (1/2 inch) / 25 mm (1 inch)",
          "Vật liệu ống kim": "Thép không gỉ SUS 304 (Stainless Steel)",
          "Vật liệu chuôi": "Đồng thau mạ Niken sáng bóng (Khắc chìm cỡ G)",
          "Quy cách đóng gói": "12 chiếc / vỉ hộp nhựa bảo vệ",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Kích cỡ Kim Sắt (Gauge)",
      "variants": [
          {
              "id": "SS-NEEDLE-10G",
              "sku": "TTPC-6321",
              "name": "Kim sắt 10G - 13mm",
              "image": "/images/products/kim-sat-chinh-xac-ben-bi-cong-nghiep.webp",
              "stock": 200,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SS-NEEDLE-15G",
              "sku": "TTPC-0216",
              "name": "Kim sắt 15G - 13mm",
              "image": "/images/products/kim-sat-chinh-xac-ben-bi-cong-nghiep.webp",
              "stock": 300,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SS-NEEDLE-18G",
              "sku": "TTPC-0218",
              "name": "Kim sắt 18G - 13mm",
              "image": "/images/products/kim-sat-chinh-xac-ben-bi-cong-nghiep.webp",
              "stock": 400,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SS-NEEDLE-19G",
              "sku": "TTPC-0219",
              "name": "Kim sắt 19G - 13mm",
              "image": "/images/products/kim-sat-chinh-xac-ben-bi-cong-nghiep.webp",
              "stock": 300,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SS-NEEDLE-22G",
              "sku": "TTV-SS-22G",
              "name": "Kim sắt 22G - 13mm",
              "image": "/images/products/kim-sat-chinh-xac-ben-bi-cong-nghiep.webp",
              "stock": 400,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SS-NEEDLE-25G",
              "sku": "TTV-SS-25G",
              "name": "Kim sắt 25G - 13mm",
              "image": "/images/products/kim-sat-chinh-xac-ben-bi-cong-nghiep.webp",
              "stock": 300,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SS-NEEDLE-27G",
              "sku": "TTPC-0227",
              "name": "Kim sắt 27G - 13mm",
              "image": "/images/products/kim-sat-chinh-xac-ben-bi-cong-nghiep.webp",
              "stock": 300,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "SS-NEEDLE-30G",
              "sku": "TTPC-0230",
              "name": "Kim sắt 30G - 13mm",
              "image": "/images/products/kim-sat-chinh-xac-ben-bi-cong-nghiep.webp",
              "stock": 200,
              "unit": "Chiếc",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
      "id": "TTV-900MT-TIPS-SERIES",
      "name": "Mũi Hàn 900M-T Các Loại (900M-T-SB, I, B, K, SK, 2C, 3C, 4C, 1.2D, 2.4D, 3.2D)",
      "sku": "TTV-900MT-SERIES",
      "brand": "Hakko / Quick Compatible",
      "category": "Thiết Bị Hàn",
      "categorySlug": "thiet-bi-han",
      "origin": "Chính Hãng",
      "image": "/images/products/mui-han-900mt-cac-loai.webp",
      "images": [
          "/images/products/mui-han-900mt-cac-loai.webp",
          "/images/products/sapo/TTPC-0362.webp",
          "/images/products/sapo/TTPC-0361.webp",
          "/images/products/sapo/TTPC-0357.webp",
          "/images/products/sapo/TTPC-0352.webp"
      ],
      "stock": 800,
      "stockStatus": "In Stock",
      "hideStockBadge": true,
      "stockLocation": "VPGD & Kho Hà Nội",
      "price": "Liên hệ Báo giá",
      "unit": "túi (10 cái)",
      "shortDesc": "Dòng mũi hàn 900M-T các loại (900M-T-SB, 900M-T-I, B, K, SK, 1C, 2C, 3C, 4C, 0.8D, 1.2D, 2.4D, 3.2D) chuyên dụng cho trạm hàn Hakko 936, 937, Quick 936A, tay hàn 907. Lõi đồng đỏ truyền nhiệt nhanh, lớp mạ hợp kim bền bỉ không chì.",
      "highlights": [
          "Đầy đủ mọi biên dạng đầu mũi: Nhọn (I, B, SB), Dao (K, SK), Vát xéo (1C, 2C, 3C, 4C), Dẹt (0.8D, 1.2D, 2.4D, 3.2D)",
          "Lõi đồng nguyên chất độ tinh khiết cao mạ Fe-Ni-Cr chống ăn mòn thiếc hàn không chì (Lead-Free)",
          "Lắp vừa khít với tất cả các dòng tay hàn 907, trạm hàn 936, 937, 939 thông dụng nhất nhà máy",
          "Đóng gói túi 10 mũi tiêu chuẩn, sẵn kho số lượng lớn phục vụ cung ứng vật tư tiêu hao nhà máy"
      ],
      "specs": {
          "Hãng sản xuất": "T&T Vina Industrial (Hakko / Quick Standard)",
          "Mã sản phẩm (ID)": "TTV-900MT-SERIES",
          "Chuyên mục": "Thiết bị hàn công nghiệp / Trạm hàn ESD",
          "Các mã sẵn kho": "900M-T-SB, I, B, K, SK, 1C, 2C, 3C, 4C, 0.8D, 1.2D, 1.6D, 2.4D, 3.2D",
          "Đường kính ngoài (OD)": "Φ6.5 mm",
          "Đường kính lỗ trong (ID)": "Φ4.0 mm",
          "Tương thích trạm hàn": "Hakko 936 / 937 / 907, Quick 936A / 903A",
          "Quy cách đóng gói": "10 chiếc / túi",
          "Tình trạng": "Sẵn hàng tại kho"
      },
      "variantLabel": "Mã đầu mũi hàn 900M-T",
      "variants": [
          {
              "id": "900M-T-SB",
              "sku": "TTV-900MT-SB",
              "name": "900M-T-SB (Đầu nhọn trung R0.2mm)",
              "image": "/images/products/mui-han-900mt-cac-loai.webp",
              "stock": 150,
              "unit": "Túi 10c",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "900M-T-I",
              "sku": "TTPC-0352",
              "name": "900M-T-I (Đầu kim siêu nhọn)",
              "image": "/images/products/sapo/TTPC-0352.webp",
              "stock": 150,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "900M-T-B",
              "sku": "PVN-4605",
              "name": "900M-T-B (Đầu nhọn tiêu chuẩn)",
              "image": "/images/products/mui-han-900mt-cac-loai.webp",
              "stock": 150,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "900M-T-K",
              "sku": "PVN-9564",
              "name": "900M-T-K (Đầu dao hàn)",
              "image": "/images/products/mui-han-900mt-cac-loai.webp",
              "stock": 150,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "900M-T-3C",
              "sku": "TTPC-0362",
              "name": "900M-T-3C (Đầu vát 3mm)",
              "image": "/images/products/sapo/TTPC-0362.webp",
              "stock": 100,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          },
          {
              "id": "900M-T-2.4D",
              "sku": "TTPC-0357",
              "name": "900M-T-2.4D (Đầu dẹt 2.4mm)",
              "image": "/images/products/sapo/TTPC-0357.webp",
              "stock": 100,
              "unit": "Cái",
              "price": "Liên hệ Báo giá"
          }
      ]
  },
  {
    "id": "MP-FAM-MSV",
    "name": "Đầu Nối Ống Luồn Cáp Thẳng MSV (Ren Hệ Mét & PG)",
    "sku": "MP-MSV-SERIES",
    "brand": "Murrplastik",
    "category": "Đầu nối / Khớp nối luồn cáp",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83602464_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83602464_studio.webp",
      "/images/products/murr/drawings/murr_type-msv-plug-in-fitting-183898_2d.webp",
      "/images/products/murr/warehouse/murr_83602464_real.webp"
    ],
    "stock": 277,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 27.000 đ",
    "unit": "cái",
    "shortDesc": "Đầu nối ống luồn dây cáp dạng thẳng Murrplastik MSV m-fix, làm từ Polyamide 6 biến tính chống cháy, ren kim loại bền bỉ, tiêu chuẩn bảo vệ IP65/IP68 cho tủ điện và máy móc tự động hóa.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 12 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Đầu Nối Ống Luồn Cáp Thẳng MSV (Ren Hệ Mét & PG)",
      "Số lượng quy cách": "12 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Kích cỡ ren / Đầu ống",
    "variants": [
      {
        "id": "83602464",
        "sku": "83602464",
        "name": "MSV M32x1,5/29 m-fix, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83602464_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83602464_studio.webp",
          "/images/products/murr/drawings/murr_type-msv-plug-in-fitting-183898_2d.webp",
          "/images/products/murr/warehouse/murr_83602464_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "58.000 đ",
        "specs": {
          "Mã sản phẩm": "83602464",
          "Quy cách kỹ thuật": "MSV M32x1,5/29 m-fix, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83602466",
        "sku": "83602466",
        "name": "MSV M40X1,5/36 m-fix, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83602466_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83602466_studio.webp",
          "/images/products/murr/drawings/murr_type-msv-plug-in-fitting-183898_2d.webp",
          "/images/products/murr/warehouse/murr_83602466_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "101.000 đ",
        "specs": {
          "Mã sản phẩm": "83602466",
          "Quy cách kỹ thuật": "MSV M40X1,5/36 m-fix, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83602462",
        "sku": "83602462",
        "name": "MSV M25X1,5/21 m-fix, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83602462_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83602462_studio.webp",
          "/images/products/murr/drawings/murr_type-msv-plug-in-fitting-183898_2d.webp",
          "/images/products/murr/warehouse/murr_83602462_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "45.000 đ",
        "specs": {
          "Mã sản phẩm": "83602462",
          "Quy cách kỹ thuật": "MSV M25X1,5/21 m-fix, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83602460",
        "sku": "83602460",
        "name": "MSV M20X1,5/16 m-fix, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83602460_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83602460_studio.webp",
          "/images/products/murr/drawings/murr_type-msv-plug-in-fitting-183898_2d.webp",
          "/images/products/murr/warehouse/murr_83602460_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "83602460",
          "Quy cách kỹ thuật": "MSV M20X1,5/16 m-fix, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83602458",
        "sku": "83602458",
        "name": "MSV M16X1,5/11 m-fix, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83602458_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83602458_studio.webp",
          "/images/products/murr/drawings/murr_type-msv-plug-in-fitting-183898_2d.webp",
          "/images/products/murr/warehouse/murr_83602458_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "83602458",
          "Quy cách kỹ thuật": "MSV M16X1,5/11 m-fix, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83602452",
        "sku": "83602452",
        "name": "MSV M12X1,5/09 m-fix, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83602452_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83602452_studio.webp",
          "/images/products/murr/drawings/murr_type-msv-plug-in-fitting-183898_2d.webp",
          "/images/products/murr/warehouse/murr_83602452_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "83602452",
          "Quy cách kỹ thuật": "MSV M12X1,5/09 m-fix, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-KSV",
    "name": "Đầu Nối Ống Luồn Cáp Chịu Lực KSV Tích Hợp Giảm Căng",
    "sku": "MP-KSV-SERIES",
    "brand": "Murrplastik",
    "category": "Đầu nối / Khớp nối luồn cáp",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83611456_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83611456_studio.webp",
      "/images/products/murr/drawings/murr_type-ksv-conduit-and-cable-fitting-183967_2d.webp",
      "/images/products/murr/warehouse/murr_83611456_real.webp"
    ],
    "stock": 175,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 57.000 đ",
    "unit": "cái",
    "shortDesc": "Đầu nối luồn cáp dòng KSV tích hợp cơ chế kẹp giữ cáp chống giật (Strain relief). Thân ren chịu lực cơ học cao, chống rung động tuyệt đối cho tủ điện và máy móc.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 4 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Đầu Nối Ống Luồn Cáp Chịu Lực KSV Tích Hợp Giảm Căng",
      "Số lượng quy cách": "4 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83611456",
        "sku": "83611456",
        "name": "KSV M20X1,5/16 m-fix, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83611456_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83611456_studio.webp",
          "/images/products/murr/drawings/murr_type-ksv-conduit-and-cable-fitting-183967_2d.webp",
          "/images/products/murr/warehouse/murr_83611456_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "72.000 đ",
        "specs": {
          "Mã sản phẩm": "83611456",
          "Quy cách kỹ thuật": "KSV M20X1,5/16 m-fix, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83611452",
        "sku": "83611452",
        "name": "KSV M16X1,5/11 m-fix, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83611452_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83611452_studio.webp",
          "/images/products/murr/drawings/murr_type-ksv-conduit-and-cable-fitting-183967_2d.webp",
          "/images/products/murr/warehouse/murr_83611452_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "57.000 đ",
        "specs": {
          "Mã sản phẩm": "83611452",
          "Quy cách kỹ thuật": "KSV M16X1,5/11 m-fix, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83611460",
        "sku": "83611460",
        "name": "KSV M32X1,5/29 m-fix, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83611460_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83611460_studio.webp",
          "/images/products/murr/drawings/murr_type-ksv-conduit-and-cable-fitting-183967_2d.webp",
          "/images/products/murr/warehouse/murr_83611460_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "129.000 đ",
        "specs": {
          "Mã sản phẩm": "83611460",
          "Quy cách kỹ thuật": "KSV M32X1,5/29 m-fix, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83611458",
        "sku": "83611458",
        "name": "KSV M25X1,5/21 m-fix, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83611458_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83611458_studio.webp",
          "/images/products/murr/drawings/murr_type-ksv-conduit-and-cable-fitting-183967_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "105.000 đ",
        "specs": {
          "Mã sản phẩm": "83611458",
          "Quy cách kỹ thuật": "KSV M25X1,5/21 m-fix, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-PVG",
    "name": "Đầu Nối Cáp Chịu Lực Hạng Nặng Murrplastik P-VG (M-PRO IP68)",
    "sku": "MP-PVG-SERIES",
    "brand": "Murrplastik",
    "category": "Đầu nối / Khớp nối luồn cáp",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83401082_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83401082_studio.webp",
      "/images/products/murr/drawings/murr_p-vg-k-184500_2d.webp",
      "/images/products/murr/warehouse/murr_83401082_real.webp"
    ],
    "stock": 78,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 50.000 đ",
    "unit": "cái",
    "shortDesc": "Đầu nối ống luồn dây cáp hạng nặng Murrplastik P-VG M-PRO ren hệ mét, tích hợp khóa kẹp chịu giật cáp cấp độ cao, chuẩn bảo vệ IP68 chống bụi nước ngập hoàn toàn.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 7 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Đầu Nối Cáp Chịu Lực Hạng Nặng P-VG & PR/SV Jumbo",
      "Số lượng quy cách": "7 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83401082",
        "sku": "83401082",
        "name": "P-VG/L M40/36-K M-PRO, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83401082_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83401082_studio.webp",
          "/images/products/murr/drawings/murr_p-vg-k-184500_2d.webp",
          "/images/products/murr/warehouse/murr_83401082_real.webp"
        ],
        "stock": 10,
        "unit": "Cái",
        "price": "196.000 đ",
        "specs": {
          "Mã sản phẩm": "83401082",
          "Quy cách kỹ thuật": "P-VG/L M40/36-K M-PRO, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83401068",
        "sku": "83401068",
        "name": "P-VG/L M20/16-K M-PRO, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83401068_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83401068_studio.webp",
          "/images/products/murr/drawings/murr_p-vg-k-184500_2d.webp",
          "/images/products/murr/warehouse/murr_83401068_real.webp"
        ],
        "stock": 12,
        "unit": "Cái",
        "price": "52.000 đ",
        "specs": {
          "Mã sản phẩm": "83401068",
          "Quy cách kỹ thuật": "P-VG/L M20/16-K M-PRO, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83401078",
        "sku": "83401078",
        "name": "P-VG/L M32/29-K M-PRO, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83401078_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83401078_studio.webp",
          "/images/products/murr/drawings/murr_p-vg-k-184500_2d.webp",
          "/images/products/murr/warehouse/murr_83401078_real.webp"
        ],
        "stock": 10,
        "unit": "Cái",
        "price": "118.000 đ",
        "specs": {
          "Mã sản phẩm": "83401078",
          "Quy cách kỹ thuật": "P-VG/L M32/29-K M-PRO, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83401056",
        "sku": "83401056",
        "name": "P-VG/L M12/09-K M-PRO, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83401056_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83401056_studio.webp",
          "/images/products/murr/drawings/murr_p-vg-k-184500_2d.webp",
          "/images/products/murr/warehouse/murr_83401056_real.webp"
        ],
        "stock": 12,
        "unit": "Cái",
        "price": "50.000 đ",
        "specs": {
          "Mã sản phẩm": "83401056",
          "Quy cách kỹ thuật": "P-VG/L M12/09-K M-PRO, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83401074",
        "sku": "83401074",
        "name": "P-VG/L M25/21-K M-PRO, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83401074_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83401074_studio.webp",
          "/images/products/murr/drawings/murr_p-vg-k-184500_2d.webp",
          "/images/products/murr/warehouse/murr_83401074_real.webp"
        ],
        "stock": 12,
        "unit": "Cái",
        "price": "89.000 đ",
        "specs": {
          "Mã sản phẩm": "83401074",
          "Quy cách kỹ thuật": "P-VG/L M25/21-K M-PRO, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83401062",
        "sku": "83401062",
        "name": "P-VG/L M16/11-K M-PRO, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83401062_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83401062_studio.webp",
          "/images/products/murr/drawings/murr_p-vg-k-184500_2d.webp",
          "/images/products/murr/warehouse/murr_83401062_real.webp"
        ],
        "stock": 12,
        "unit": "Cái",
        "price": "50.000 đ",
        "specs": {
          "Mã sản phẩm": "83401062",
          "Quy cách kỹ thuật": "P-VG/L M16/11-K M-PRO, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-KFW",
    "name": "Khớp Nối Góc 90° & Khớp Xoay 360° Luồn Cáp Murrplastik KFW/D",
    "sku": "MP-KFW-SERIES",
    "brand": "Murrplastik",
    "category": "Đầu nối / Khớp nối luồn cáp",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83561856_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83561856_studio.webp",
      "/images/products/murr/drawings/murr_type-kfwd-184075_2d.webp",
      "/images/products/murr/warehouse/murr_83561856_real.webp"
    ],
    "stock": 300,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 59.000 đ",
    "unit": "cái",
    "shortDesc": "Khớp nối góc 90 độ có khả năng tự do xoay 360 độ Murrplastik KFW/D, chuyên dụng gắn thành vách tủ điện và thân máy, cho phép ống dây uốn góc 90 độ mà không bị gập gãy.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 10 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Khớp Nối Góc 90° & Khớp Xoay 360° KFW/D & SAT-GF",
      "Số lượng quy cách": "10 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83561856",
        "sku": "83561856",
        "name": "KFW/D 29, rotating, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83561856_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83561856_studio.webp",
          "/images/products/murr/drawings/murr_type-kfwd-184075_2d.webp",
          "/images/products/murr/warehouse/murr_83561856_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "223.000 đ",
        "specs": {
          "Mã sản phẩm": "83561856",
          "Quy cách kỹ thuật": "KFW/D 29, rotating, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83561852",
        "sku": "83561852",
        "name": "KFW/D 16, rotating, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83561852_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83561852_studio.webp",
          "/images/products/murr/drawings/murr_type-kfwd-184075_2d.webp",
          "/images/products/murr/warehouse/murr_83561852_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "110.000 đ",
        "specs": {
          "Mã sản phẩm": "83561852",
          "Quy cách kỹ thuật": "KFW/D 16, rotating, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83561854",
        "sku": "83561854",
        "name": "KFW/D 21, rotating, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83561854_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83561854_studio.webp",
          "/images/products/murr/drawings/murr_type-kfwd-184075_2d.webp",
          "/images/products/murr/warehouse/murr_83561854_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "162.000 đ",
        "specs": {
          "Mã sản phẩm": "83561854",
          "Quy cách kỹ thuật": "KFW/D 21, rotating, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83561850",
        "sku": "83561850",
        "name": "KFW/D 11, rotating, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83561850_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83561850_studio.webp",
          "/images/products/murr/drawings/murr_type-kfwd-184075_2d.webp",
          "/images/products/murr/warehouse/murr_83561850_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "110.000 đ",
        "specs": {
          "Mã sản phẩm": "83561850",
          "Quy cách kỹ thuật": "KFW/D 11, rotating, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83561858",
        "sku": "83561858",
        "name": "KFW/D 36, rotating, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83561858_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83561858_studio.webp",
          "/images/products/murr/drawings/murr_type-kfwd-184075_2d.webp",
          "/images/products/murr/warehouse/murr_83561858_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "348.000 đ",
        "specs": {
          "Mã sản phẩm": "83561858",
          "Quy cách kỹ thuật": "KFW/D 36, rotating, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-KDPZ",
    "name": "Tấm Luồn Cáp Chữ Nhật KDP/Z (Chuẩn PA & Chuẩn FDA Thực Phẩm)",
    "sku": "MP-KDPZ-SERIES",
    "brand": "Murrplastik",
    "category": "Tấm / Khung & Đệm luồn cáp (KDP/KDL)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_87303084_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_87303084_studio.webp",
      "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
      "/images/products/murr/warehouse/murr_87303084_real.webp"
    ],
    "stock": 170,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 21.000 đ",
    "unit": "cái",
    "shortDesc": "Tấm luồn cáp chữ nhật KDP/Z cho phép luồn tới 56 dây cáp qua vách tủ điện với cấp bảo vệ IP65/IP66 mà không cần đầu cos rời, tiết kiệm 80% không gian và thời gian lắp đặt.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 16 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Tấm Luồn Cáp Chữ Nhật KDP/Z (Chuẩn PA & Chuẩn FDA Thực Phẩm)",
      "Số lượng quy cách": "16 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "87303084",
        "sku": "87303084",
        "name": "KDP/Z 10/15, sw, VE 5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303084_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303084_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303084_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "310.000 đ",
        "specs": {
          "Mã sản phẩm": "87303084",
          "Quy cách kỹ thuật": "KDP/Z 10/15, sw, VE 5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303056",
        "sku": "87303056",
        "name": "KDP/Z 16/12, sw, VE 5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303056_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303056_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303056_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "320.000 đ",
        "specs": {
          "Mã sản phẩm": "87303056",
          "Quy cách kỹ thuật": "KDP/Z 16/12, sw, VE 5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303062",
        "sku": "87303062",
        "name": "KDP/Z 16/40, sw, VE 5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303062_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303062_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303062_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "320.000 đ",
        "specs": {
          "Mã sản phẩm": "87303062",
          "Quy cách kỹ thuật": "KDP/Z 16/40, sw, VE 5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303010",
        "sku": "87303010",
        "name": "KDP/Z 24/14, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303010_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303010_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303010_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "367.000 đ",
        "specs": {
          "Mã sản phẩm": "87303010",
          "Quy cách kỹ thuật": "KDP/Z 24/14, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303050",
        "sku": "87303050",
        "name": "KDP/Z 24/48, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303050_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303050_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303050_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "367.000 đ",
        "specs": {
          "Mã sản phẩm": "87303050",
          "Quy cách kỹ thuật": "KDP/Z 24/48, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303054",
        "sku": "87303054",
        "name": "KDP/Z 16/10, sw, VE 5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303054_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303054_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303054_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "321.000 đ",
        "specs": {
          "Mã sản phẩm": "87303054",
          "Quy cách kỹ thuật": "KDP/Z 16/10, sw, VE 5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303058",
        "sku": "87303058",
        "name": "KDP/Z 16/17, sw, VE 5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303058_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303058_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303058_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "320.000 đ",
        "specs": {
          "Mã sản phẩm": "87303058",
          "Quy cách kỹ thuật": "KDP/Z 16/17, sw, VE 5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303060",
        "sku": "87303060",
        "name": "KDP/Z 16/24, sw, VE 5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303060_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303060_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303060_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "320.000 đ",
        "specs": {
          "Mã sản phẩm": "87303060",
          "Quy cách kỹ thuật": "KDP/Z 16/24, sw, VE 5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303030",
        "sku": "87303030",
        "name": "KDP/Z 24/23, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303030_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303030_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303030_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "367.000 đ",
        "specs": {
          "Mã sản phẩm": "87303030",
          "Quy cách kỹ thuật": "KDP/Z 24/23, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303020",
        "sku": "87303020",
        "name": "KDP/Z 24/14-1, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303020_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303020_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303020_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "367.000 đ",
        "specs": {
          "Mã sản phẩm": "87303020",
          "Quy cách kỹ thuật": "KDP/Z 24/14-1, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303040",
        "sku": "87303040",
        "name": "KDP/Z 24/30, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303040_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303040_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303040_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "367.000 đ",
        "specs": {
          "Mã sản phẩm": "87303040",
          "Quy cách kỹ thuật": "KDP/Z 24/30, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303258",
        "sku": "87303258",
        "name": "KDP/Z 16/17-FDA, WS/BL, VE 5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303258_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303258_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303258_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "481.000 đ",
        "specs": {
          "Mã sản phẩm": "87303258",
          "Quy cách kỹ thuật": "KDP/Z 16/17-FDA, WS/BL, VE 5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303230",
        "sku": "87303230",
        "name": "KDP/Z 24/23-FDA, WS/BL, VE 5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303230_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303230_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303230_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "548.000 đ",
        "specs": {
          "Mã sản phẩm": "87303230",
          "Quy cách kỹ thuật": "KDP/Z 24/23-FDA, WS/BL, VE 5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303074",
        "sku": "87303074",
        "name": "BS-KDP-Z 5-9mm, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303074_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303074_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303074_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "21.000 đ",
        "specs": {
          "Mã sản phẩm": "87303074",
          "Quy cách kỹ thuật": "BS-KDP-Z 5-9mm, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303076",
        "sku": "87303076",
        "name": "BS-KDP-Z 7,5-12mm, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303076_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303076_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303076_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "21.000 đ",
        "specs": {
          "Mã sản phẩm": "87303076",
          "Quy cách kỹ thuật": "BS-KDP-Z 7,5-12mm, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303095",
        "sku": "87303095",
        "name": "KDP/Z 72/Ri2, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303095_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303095_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-plastic-type-kdpz-208290_2d.webp",
          "/images/products/murr/warehouse/murr_87303095_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "584.000 đ",
        "specs": {
          "Mã sản phẩm": "87303095",
          "Quy cách kỹ thuật": "KDP/Z 72/Ri2, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-KDPZR",
    "name": "Tấm Luồn Cáp Tròn KDP/ZR & KDP/R Flex (Khoét Lỗ Tròn M50/M63)",
    "sku": "MP-KDPZR-SERIES",
    "brand": "Murrplastik",
    "category": "Tấm / Khung & Đệm luồn cáp (KDP/KDL)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_87303132_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_87303132_studio.webp",
      "/images/products/murr/drawings/murr_cable-entry-plate-round-type-kdpzr-181064_2d.webp",
      "/images/products/murr/warehouse/murr_87303132_real.webp"
    ],
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 143.000 đ",
    "unit": "cái",
    "shortDesc": "Tấm luồn cáp tròn KDP/ZR lắp đặt vừa khít lỗ khoét ren tròn tiêu chuẩn M50/M63, chống nước IP65, tối ưu cho vách máy compact và tủ điều khiển tự động hóa.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 8 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Tấm Luồn Cáp Tròn KDP/ZR & KDP/R Flex (Khoét Lỗ Tròn M50/M63)",
      "Số lượng quy cách": "8 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "87303132",
        "sku": "87303132",
        "name": "KDP/ZR 40/7, round, KG, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303132_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303132_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-round-type-kdpzr-181064_2d.webp",
          "/images/products/murr/warehouse/murr_87303132_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "205.000 đ",
        "specs": {
          "Mã sản phẩm": "87303132",
          "Quy cách kỹ thuật": "KDP/ZR 40/7, round, KG, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303150",
        "sku": "87303150",
        "name": "KDP/ZR 50/10, round, KG, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303150_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303150_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-round-type-kdpzr-181064_2d.webp",
          "/images/products/murr/warehouse/murr_87303150_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "224.000 đ",
        "specs": {
          "Mã sản phẩm": "87303150",
          "Quy cách kỹ thuật": "KDP/ZR 50/10, round, KG, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303152",
        "sku": "87303152",
        "name": "KDP/ZR 50/10-1, round, KG, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303152_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303152_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-round-type-kdpzr-181064_2d.webp",
          "/images/products/murr/warehouse/murr_87303152_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "224.000 đ",
        "specs": {
          "Mã sản phẩm": "87303152",
          "Quy cách kỹ thuật": "KDP/ZR 50/10-1, round, KG, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87301911",
        "sku": "87301911",
        "name": "KDP/R flex M25, SW",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87301911_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87301911_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-round-type-kdpzr-181064_2d.webp",
          "/images/products/murr/warehouse/murr_87301911_real.webp"
        ],
        "stock": 10,
        "unit": "Cái",
        "price": "143.000 đ",
        "specs": {
          "Mã sản phẩm": "87301911",
          "Quy cách kỹ thuật": "KDP/R flex M25, SW",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87301912",
        "sku": "87301912",
        "name": "KDP/R flex M32, SW",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87301912_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87301912_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-round-type-kdpzr-181064_2d.webp",
          "/images/products/murr/warehouse/murr_87301912_real.webp"
        ],
        "stock": 10,
        "unit": "Cái",
        "price": "157.000 đ",
        "specs": {
          "Mã sản phẩm": "87301912",
          "Quy cách kỹ thuật": "KDP/R flex M32, SW",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87301913",
        "sku": "87301913",
        "name": "KDP/R flex M40, SW",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87301913_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87301913_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-round-type-kdpzr-181064_2d.webp",
          "/images/products/murr/warehouse/murr_87301913_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "185.000 đ",
        "specs": {
          "Mã sản phẩm": "87301913",
          "Quy cách kỹ thuật": "KDP/R flex M40, SW",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87301914",
        "sku": "87301914",
        "name": "KDP/R flex M50, SW",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87301914_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87301914_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-round-type-kdpzr-181064_2d.webp",
          "/images/products/murr/warehouse/murr_87301914_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "221.000 đ",
        "specs": {
          "Mã sản phẩm": "87301914",
          "Quy cách kỹ thuật": "KDP/R flex M50, SW",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87303130",
        "sku": "87303130",
        "name": "KDP/ZR 40/6, round, KG, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87303130_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87303130_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-plate-round-type-kdpzr-181064_2d.webp",
          "/images/products/murr/warehouse/murr_87303130_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "205.000 đ",
        "specs": {
          "Mã sản phẩm": "87303130",
          "Quy cách kỹ thuật": "KDP/ZR 40/6, round, KG, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-KDLE",
    "name": "Khung Định Tuyến Luồn Cáp KDL/E & KDL/E+ (Cho Cáp Có Sẵn Jack)",
    "sku": "MP-KDLE-SERIES",
    "brand": "Murrplastik",
    "category": "Tấm / Khung & Đệm luồn cáp (KDP/KDL)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_87121110_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_87121110_studio.webp",
      "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
      "/images/products/murr/warehouse/murr_87121110_real.webp"
    ],
    "stock": 133,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 187.000 đ",
    "unit": "cái",
    "shortDesc": "Hệ thống khung luồn cáp tháo rời 2 nửa KDL/E cho phép luồn trực tiếp cáp đã bấm sẵn đầu Jack cắm (RJ45, D-Sub, Sensor, M12) mà không phải cắt dây làm mất bảo hành.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 16 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Khung Định Tuyến Luồn Cáp KDL/E & KDL/E+ (Cho Cáp Có Sẵn Jack)",
      "Số lượng quy cách": "16 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "87121110",
        "sku": "87121110",
        "name": "KDL/E+ 24/4, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121110_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121110_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121110_real.webp"
        ],
        "stock": 1,
        "unit": "Cái",
        "price": "356.000 đ",
        "specs": {
          "Mã sản phẩm": "87121110",
          "Quy cách kỹ thuật": "KDL/E+ 24/4, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121098",
        "sku": "87121098",
        "name": "KDL/E+ 1/2, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121098_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121098_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121098_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "263.000 đ",
        "specs": {
          "Mã sản phẩm": "87121098",
          "Quy cách kỹ thuật": "KDL/E+ 1/2, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121100",
        "sku": "87121100",
        "name": "KDL/E+ 1/3, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121100_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121100_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121100_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "289.000 đ",
        "specs": {
          "Mã sản phẩm": "87121100",
          "Quy cách kỹ thuật": "KDL/E+ 1/3, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121102",
        "sku": "87121102",
        "name": "KDL/E+ 1/4, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121102_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121102_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121102_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "317.000 đ",
        "specs": {
          "Mã sản phẩm": "87121102",
          "Quy cách kỹ thuật": "KDL/E+ 1/4, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121120",
        "sku": "87121120",
        "name": "KDL/E+ 24/7, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121120_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121120_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121120_real.webp"
        ],
        "stock": 15,
        "unit": "Cái",
        "price": "343.000 đ",
        "specs": {
          "Mã sản phẩm": "87121120",
          "Quy cách kỹ thuật": "KDL/E+ 24/7, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121130",
        "sku": "87121130",
        "name": "KDL/E+ 24/10, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121130_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121130_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121130_real.webp"
        ],
        "stock": 15,
        "unit": "Cái",
        "price": "343.000 đ",
        "specs": {
          "Mã sản phẩm": "87121130",
          "Quy cách kỹ thuật": "KDL/E+ 24/10, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121150",
        "sku": "87121150",
        "name": "KDL/E+ 10/6, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121150_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121150_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121150_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "289.000 đ",
        "specs": {
          "Mã sản phẩm": "87121150",
          "Quy cách kỹ thuật": "KDL/E+ 10/6, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121152",
        "sku": "87121152",
        "name": "KDL/E+ 10/3, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121152_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121152_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121152_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "289.000 đ",
        "specs": {
          "Mã sản phẩm": "87121152",
          "Quy cách kỹ thuật": "KDL/E+ 10/3, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121154",
        "sku": "87121154",
        "name": "KDL/E+ 6/4, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121154_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121154_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121154_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "263.000 đ",
        "specs": {
          "Mã sản phẩm": "87121154",
          "Quy cách kỹ thuật": "KDL/E+ 6/4, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121156",
        "sku": "87121156",
        "name": "KDL/E+ 6/1, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121156_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121156_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121156_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "263.000 đ",
        "specs": {
          "Mã sản phẩm": "87121156",
          "Quy cách kỹ thuật": "KDL/E+ 6/1, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121160",
        "sku": "87121160",
        "name": "KDL/E+ 16/8, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121160_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121160_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121160_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "315.000 đ",
        "specs": {
          "Mã sản phẩm": "87121160",
          "Quy cách kỹ thuật": "KDL/E+ 16/8, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121162",
        "sku": "87121162",
        "name": "KDL/E+ 16/5, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121162_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121162_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121162_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "315.000 đ",
        "specs": {
          "Mã sản phẩm": "87121162",
          "Quy cách kỹ thuật": "KDL/E+ 16/5, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121180",
        "sku": "87121180",
        "name": "KDL/ER+ 25/1, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121180_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121180_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121180_real.webp"
        ],
        "stock": 15,
        "unit": "Cái",
        "price": "187.000 đ",
        "specs": {
          "Mã sản phẩm": "87121180",
          "Quy cách kỹ thuật": "KDL/ER+ 25/1, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121184",
        "sku": "87121184",
        "name": "KDL/ER+ 50/2, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121184_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121184_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121184_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "250.000 đ",
        "specs": {
          "Mã sản phẩm": "87121184",
          "Quy cách kỹ thuật": "KDL/ER+ 50/2, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121186",
        "sku": "87121186",
        "name": "KDL/ER+ 50/4, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121186_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121186_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121186_real.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "250.000 đ",
        "specs": {
          "Mã sản phẩm": "87121186",
          "Quy cách kỹ thuật": "KDL/ER+ 50/4, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121020",
        "sku": "87121020",
        "name": "KDL/E 24/10, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121020_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121020_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdle-210857_2d.webp",
          "/images/products/murr/warehouse/murr_87121020_real.webp"
        ],
        "stock": 12,
        "unit": "Cái",
        "price": "317.000 đ",
        "specs": {
          "Mã sản phẩm": "87121020",
          "Quy cách kỹ thuật": "KDL/E 24/10, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-KDLD",
    "name": "Khung Luồn Cáp Có Sẵn Đầu Nối Mật Độ Cao Murrplastik KDL/D & KDL/H (IP65)",
    "sku": "MP-KDLD-SERIES",
    "brand": "Murrplastik",
    "category": "Tấm / Khung & Đệm luồn cáp (KDP/KDL)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_87141044_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_87141044_studio.webp",
      "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
      "/images/products/murr/warehouse/murr_87141044_real.webp"
    ],
    "stock": 1074,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 25.000 đ",
    "unit": "cái",
    "shortDesc": "Hệ thống khung luồn cáp chia đôi KDL/D và tấm che KDL/H Murrplastik cho cáp đã đúc sẵn đầu jack kết nối. Cho phép luồn và cố định hàng chục sợi cáp mà không cần cắt jack nối, đạt cấp bảo vệ IP65.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 41 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Khung Luồn Cáp Mật Độ Cao KDL/D & KDL/H Hạng Nặng",
      "Số lượng quy cách": "41 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "87171624",
        "sku": "87171624",
        "name": "BP/N 24",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87171624_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87171624_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87171624_real.webp"
        ],
        "stock": 2,
        "unit": "Cái",
        "price": "139.000 đ",
        "specs": {
          "Mã sản phẩm": "87171624",
          "Quy cách kỹ thuật": "BP/N 24",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87141044",
        "sku": "87141044",
        "name": "KDL/D 6/4, sw, Set",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87141044_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87141044_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87141044_real.webp"
        ],
        "stock": 2,
        "unit": "Cái",
        "price": "286.000 đ",
        "specs": {
          "Mã sản phẩm": "87141044",
          "Quy cách kỹ thuật": "KDL/D 6/4, sw, Set",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-ZL",
    "name": "Tấm Giảm Lực Căng Cáp ZL (Thanh Giữ Cố Định Cáp Tủ Điện)",
    "sku": "MP-ZL-SERIES",
    "brand": "Murrplastik",
    "category": "Tấm giảm lực kéo & Giữ cáp (ZL/KH)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_87621440_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_87621440_studio.webp",
      "/images/products/murr/drawings/murr_strain-relief-type-zl-181367_2d.webp",
      "/images/products/murr/warehouse/murr_87621440_real.webp"
    ],
    "stock": 300,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 4.000 đ",
    "unit": "cái",
    "shortDesc": "Thanh gá lược giảm lực căng cáp Murrplastik ZL, thiết kế răng cưa tối ưu cho dây thít định vị nhiều bó cáp tín hiệu song song trong tủ điện công nghiệp.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 7 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Tấm Giảm Lực Căng Cáp ZL (Thanh Giữ Cố Định Cáp Tủ Điện)",
      "Số lượng quy cách": "7 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "87701022",
        "sku": "87701022",
        "name": "ZL 121, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87701022_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87701022_studio.webp",
          "/images/products/murr/drawings/murr_strain-relief-type-zl-181367_2d.webp",
          "/images/products/murr/warehouse/murr_87701022_real.webp"
        ],
        "stock": 10,
        "unit": "Cái",
        "price": "55.000 đ",
        "specs": {
          "Mã sản phẩm": "87701022",
          "Quy cách kỹ thuật": "ZL 121, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87701024",
        "sku": "87701024",
        "name": "ZL 140, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87701024_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87701024_studio.webp",
          "/images/products/murr/drawings/murr_strain-relief-type-zl-181367_2d.webp",
          "/images/products/murr/warehouse/murr_87701024_real.webp"
        ],
        "stock": 10,
        "unit": "Cái",
        "price": "55.000 đ",
        "specs": {
          "Mã sản phẩm": "87701024",
          "Quy cách kỹ thuật": "ZL 140, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87701014",
        "sku": "87701014",
        "name": "ZL 39, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87701014_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87701014_studio.webp",
          "/images/products/murr/drawings/murr_strain-relief-type-zl-181367_2d.webp",
          "/images/products/murr/warehouse/murr_87701014_real.webp"
        ],
        "stock": 10,
        "unit": "Cái",
        "price": "48.000 đ",
        "specs": {
          "Mã sản phẩm": "87701014",
          "Quy cách kỹ thuật": "ZL 39, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87701017",
        "sku": "87701017",
        "name": "ZL 70, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87701017_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87701017_studio.webp",
          "/images/products/murr/drawings/murr_strain-relief-type-zl-181367_2d.webp",
          "/images/products/murr/warehouse/murr_87701017_real.webp"
        ],
        "stock": 10,
        "unit": "Cái",
        "price": "52.000 đ",
        "specs": {
          "Mã sản phẩm": "87701017",
          "Quy cách kỹ thuật": "ZL 70, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-KH",
    "name": "Đế Giữ Cáp Dán Keo & Băng Dính Gai Khóa Nhám Velcro Murrplastik KH",
    "sku": "MP-KH-SERIES",
    "brand": "Murrplastik",
    "category": "Tấm giảm lực kéo & Giữ cáp (ZL/KH)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_87681222_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_87681222_studio.webp",
      "/images/products/murr/studio/murr_87705404_studio.webp",
      "/images/products/murr/drawings/murr_screwed-and-adhesive-holders-type-kh-181635_2d.webp",
      "/images/products/murr/drawings/murr_strain-relief-type-kh-269486_2d.webp",
      "/images/products/murr/warehouse/murr_87681222_real.webp"
    ],
    "stock": 145,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 16.000 đ",
    "unit": "cái",
    "shortDesc": "Đế dán và thanh giữ cáp bằng khóa nhám Velcro Murrplastik KH, cho phép gom và giữ cố định các bó cáp nhạy cảm mà không làm bẹp vỏ bọc, tháo lắp tái sử dụng linh hoạt.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 6 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Đế Giữ Cáp Bắt Vít KH & Chốt Hãm Cố Định Dây BFC",
      "Số lượng quy cách": "6 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "87681222",
        "name": "KH 2 adhesive holder",
        "sku": "87681222",
        "price": "1.487.000 đ",
        "specs": {
          "Kiểu lắp": "Dán keo mặt lưng / Bắt vít",
          "Vật liệu": "Nhựa kỹ thuật"
        },
        "image": "/images/products/murr/studio/murr_87681222_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87681222_studio.webp",
          "/images/products/murr/warehouse/murr_87681222_real.webp"
        ]
      },
      {
        "id": "87705404",
        "name": "KH 25-170 M5",
        "sku": "87705404",
        "price": "6.945.000 đ",
        "specs": {
          "Chiều dài băng dán": "170mm",
          "Ren bắt vít": "M5",
          "Kiểu": "Băng gai Velcro"
        },
        "image": "/images/products/murr/studio/murr_87705404_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87705404_studio.webp",
          "/images/products/murr/warehouse/murr_87705404_real.webp"
        ]
      },
      {
        "id": "87705406",
        "name": "KH 25-400 M5",
        "sku": "87705406",
        "price": "12.948.000 đ",
        "specs": {
          "Chiều dài băng dán": "400mm",
          "Ren bắt vít": "M5",
          "Kiểu": "Băng gai Velcro"
        },
        "image": "/images/products/murr/studio/murr_87705406_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87705406_studio.webp",
          "/images/products/murr/warehouse/murr_87705406_real.webp"
        ]
      },
      {
        "id": "87621440",
        "name": "BFC 5.5, sw",
        "sku": "87621440",
        "price": "344.000 đ",
        "specs": {
          "Quy cách": "5.5mm",
          "Kiểu": "Chốt kẹp hãm gá thành tủ",
          "Màu sắc": "Đen (sw)"
        },
        "image": "/images/products/murr/studio/murr_87621440_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87621440_studio.webp",
          "/images/products/murr/warehouse/murr_87621440_real.webp"
        ]
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-BSP",
    "name": "Nút Bịt Chống Nước & Bịt Lỗ Chờ BSP / BS-KDP-Z",
    "sku": "MP-BSP-SERIES",
    "brand": "Murrplastik",
    "category": "Nút bịt chống nước / lỗ chờ (BSP)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_87822027_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_87822027_studio.webp",
      "/images/products/murr/drawings/murr_dummy-plug-type-bsp-253841_2d.webp",
      "/images/products/murr/warehouse/murr_87822027_real.webp"
    ],
    "stock": 370,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 30.000 đ",
    "unit": "cái",
    "shortDesc": "Nút bịt bít kín lỗ chờ ren hệ mét M12-M63 và các lỗ chờ tấm KDP/Z, đảm bảo tủ điện duy trì độ kín IP65 khi chưa lắp đủ thiết bị hoặc tháo bớt đường dây.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 8 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Nút Bịt Chống Nước & Bịt Lỗ Chờ BSP / BS-KDP-Z",
      "Số lượng quy cách": "8 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "87822027",
        "sku": "87822027",
        "name": "BSP 5, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87822027_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87822027_studio.webp",
          "/images/products/murr/drawings/murr_dummy-plug-type-bsp-253841_2d.webp",
          "/images/products/murr/warehouse/murr_87822027_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "30.000 đ",
        "specs": {
          "Mã sản phẩm": "87822027",
          "Quy cách kỹ thuật": "BSP 5, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87822028",
        "sku": "87822028",
        "name": "BSP 6, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87822028_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87822028_studio.webp",
          "/images/products/murr/drawings/murr_dummy-plug-type-bsp-253841_2d.webp",
          "/images/products/murr/warehouse/murr_87822028_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "30.000 đ",
        "specs": {
          "Mã sản phẩm": "87822028",
          "Quy cách kỹ thuật": "BSP 6, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87822029",
        "sku": "87822029",
        "name": "BSP 7, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87822029_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87822029_studio.webp",
          "/images/products/murr/drawings/murr_dummy-plug-type-bsp-253841_2d.webp",
          "/images/products/murr/warehouse/murr_87822029_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "30.000 đ",
        "specs": {
          "Mã sản phẩm": "87822029",
          "Quy cách kỹ thuật": "BSP 7, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87822030",
        "sku": "87822030",
        "name": "BSP 8, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87822030_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87822030_studio.webp",
          "/images/products/murr/drawings/murr_dummy-plug-type-bsp-253841_2d.webp",
          "/images/products/murr/warehouse/murr_87822030_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "30.000 đ",
        "specs": {
          "Mã sản phẩm": "87822030",
          "Quy cách kỹ thuật": "BSP 8, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87822031",
        "sku": "87822031",
        "name": "BSP 9, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87822031_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87822031_studio.webp",
          "/images/products/murr/drawings/murr_dummy-plug-type-bsp-253841_2d.webp",
          "/images/products/murr/warehouse/murr_87822031_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "30.000 đ",
        "specs": {
          "Mã sản phẩm": "87822031",
          "Quy cách kỹ thuật": "BSP 9, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87822032",
        "sku": "87822032",
        "name": "BSP 10, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87822032_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87822032_studio.webp",
          "/images/products/murr/drawings/murr_dummy-plug-type-bsp-253841_2d.webp",
          "/images/products/murr/warehouse/murr_87822032_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "30.000 đ",
        "specs": {
          "Mã sản phẩm": "87822032",
          "Quy cách kỹ thuật": "BSP 10, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87822033",
        "sku": "87822033",
        "name": "BSP 11, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87822033_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87822033_studio.webp",
          "/images/products/murr/drawings/murr_dummy-plug-type-bsp-253841_2d.webp",
          "/images/products/murr/warehouse/murr_87822033_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "30.000 đ",
        "specs": {
          "Mã sản phẩm": "87822033",
          "Quy cách kỹ thuật": "BSP 11, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87822034",
        "sku": "87822034",
        "name": "BSP 12, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87822034_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87822034_studio.webp",
          "/images/products/murr/drawings/murr_dummy-plug-type-bsp-253841_2d.webp",
          "/images/products/murr/warehouse/murr_87822034_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "30.000 đ",
        "specs": {
          "Mã sản phẩm": "87822034",
          "Quy cách kỹ thuật": "BSP 12, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-MSN",
    "name": "Đế Gá Rãnh Nhôm Định Hình Montagesockel MS-N (Profile 6, 8, 10)",
    "sku": "MP-MSN-SERIES",
    "brand": "Murrplastik",
    "category": "Kẹp gá / Đế giữ ống",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83728515_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83728515_studio.webp",
      "/images/products/murr/drawings/murr_mounting-socket-265148_2d.webp",
      "/images/products/murr/warehouse/murr_83728515_real.webp"
    ],
    "stock": 150,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 124.000 đ",
    "unit": "cái",
    "shortDesc": "Đế gá trượt nhanh vào rãnh nhôm định hình 20x20, 30x30, 40x40, 45x45 (Profile 6, 8, 10) giúp bắt kẹp ống hoặc tấm dẫn hướng trên khung máy cực kỳ tiện lợi.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 6 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Đế Gá Rãnh Nhôm Định Hình Montagesockel MS-N (Profile 6, 8, 10)",
      "Số lượng quy cách": "6 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83728515",
        "sku": "83728515",
        "name": "MS-N6/M5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83728515_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83728515_studio.webp",
          "/images/products/murr/drawings/murr_mounting-socket-265148_2d.webp",
          "/images/products/murr/warehouse/murr_83728515_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "124.000 đ",
        "specs": {
          "Mã sản phẩm": "83728515",
          "Quy cách kỹ thuật": "MS-N6/M5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83728529",
        "sku": "83728529",
        "name": "MS-N10/M6",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83728529_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83728529_studio.webp",
          "/images/products/murr/drawings/murr_mounting-socket-265148_2d.webp",
          "/images/products/murr/warehouse/murr_83728529_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "126.000 đ",
        "specs": {
          "Mã sản phẩm": "83728529",
          "Quy cách kỹ thuật": "MS-N10/M6",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83728521",
        "sku": "83728521",
        "name": "MS-N8/M5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83728521_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83728521_studio.webp",
          "/images/products/murr/drawings/murr_mounting-socket-265148_2d.webp",
          "/images/products/murr/warehouse/murr_83728521_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "126.000 đ",
        "specs": {
          "Mã sản phẩm": "83728521",
          "Quy cách kỹ thuật": "MS-N8/M5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83728519",
        "sku": "83728519",
        "name": "MS-N8/M4",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83728519_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83728519_studio.webp",
          "/images/products/murr/drawings/murr_mounting-socket-265148_2d.webp",
          "/images/products/murr/warehouse/murr_83728519_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "126.000 đ",
        "specs": {
          "Mã sản phẩm": "83728519",
          "Quy cách kỹ thuật": "MS-N8/M4",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83728523",
        "sku": "83728523",
        "name": "MS-N8/M6",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83728523_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83728523_studio.webp",
          "/images/products/murr/drawings/murr_mounting-socket-265148_2d.webp",
          "/images/products/murr/warehouse/murr_83728523_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "126.000 đ",
        "specs": {
          "Mã sản phẩm": "83728523",
          "Quy cách kỹ thuật": "MS-N8/M6",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83728527",
        "sku": "83728527",
        "name": "MS-N10/M5",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83728527_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83728527_studio.webp",
          "/images/products/murr/drawings/murr_mounting-socket-265148_2d.webp",
          "/images/products/murr/warehouse/murr_83728527_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "126.000 đ",
        "specs": {
          "Mã sản phẩm": "83728527",
          "Quy cách kỹ thuật": "MS-N10/M5",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-UHE",
    "name": "Kẹp Giữ Ống Luồn Cáp 1 Mảnh UHE (P09 Đến P48 / M12 Đến M50)",
    "sku": "MP-UHE-SERIES",
    "brand": "Murrplastik",
    "category": "Kẹp gá / Đế giữ ống",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83621858_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83621858_studio.webp",
      "/images/products/murr/drawings/murr_typ-uhe-183229_2d.webp",
      "/images/products/murr/warehouse/murr_83621858_real.webp"
    ],
    "stock": 699,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 15.000 đ",
    "unit": "cái",
    "shortDesc": "Kẹp giữ ống gập 1 mảnh UHE từ Murrplastik với cơ chế khóa lẫy tự giữ, chống bung tuột ống dưới rung động mạnh, lắp trực tiếp bằng 1 vít duy nhất.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 23 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Kẹp Giữ Ống Luồn Cáp 1 Mảnh UHE (P09 Đến P48 / M12 Đến M50)",
      "Số lượng quy cách": "6 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83621858",
        "sku": "83621858",
        "name": "UHE P21 universal holder, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83621858_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83621858_studio.webp",
          "/images/products/murr/drawings/murr_typ-uhe-183229_2d.webp",
          "/images/products/murr/warehouse/murr_83621858_real.webp"
        ],
        "stock": 100,
        "unit": "Cái",
        "price": "32.000 đ",
        "specs": {
          "Mã sản phẩm": "83621858",
          "Quy cách kỹ thuật": "UHE P21 universal holder, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83621860",
        "sku": "83621860",
        "name": "UHE P29 universal holder, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83621860_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83621860_studio.webp",
          "/images/products/murr/drawings/murr_typ-uhe-183229_2d.webp",
          "/images/products/murr/warehouse/murr_83621860_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "39.000 đ",
        "specs": {
          "Mã sản phẩm": "83621860",
          "Quy cách kỹ thuật": "UHE P29 universal holder, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83621852",
        "sku": "83621852",
        "name": "UHE P09 universal holder, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83621852_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83621852_studio.webp",
          "/images/products/murr/drawings/murr_typ-uhe-183229_2d.webp",
          "/images/products/murr/warehouse/murr_83621852_real.webp"
        ],
        "stock": 100,
        "unit": "Cái",
        "price": "15.000 đ",
        "specs": {
          "Mã sản phẩm": "83621852",
          "Quy cách kỹ thuật": "UHE P09 universal holder, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83621854",
        "sku": "83621854",
        "name": "UHE P11 universal holder, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83621854_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83621854_studio.webp",
          "/images/products/murr/drawings/murr_typ-uhe-183229_2d.webp",
          "/images/products/murr/warehouse/murr_83621854_real.webp"
        ],
        "stock": 100,
        "unit": "Cái",
        "price": "15.000 đ",
        "specs": {
          "Mã sản phẩm": "83621854",
          "Quy cách kỹ thuật": "UHE P11 universal holder, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83621862",
        "sku": "83621862",
        "name": "UHE P36 universal holder, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83621862_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83621862_studio.webp",
          "/images/products/murr/drawings/murr_typ-uhe-183229_2d.webp",
          "/images/products/murr/warehouse/murr_83621858_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "51.000 đ",
        "specs": {
          "Mã sản phẩm": "83621862",
          "Quy cách kỹ thuật": "UHE P36 universal holder, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83621856",
        "sku": "83621856",
        "name": "UHE P16 universal holder, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83621856_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83621856_studio.webp",
          "/images/products/murr/drawings/murr_typ-uhe-183229_2d.webp",
          "/images/products/murr/warehouse/murr_83621858_real.webp"
        ],
        "stock": 100,
        "unit": "Cái",
        "price": "17.000 đ",
        "specs": {
          "Mã sản phẩm": "83621856",
          "Quy cách kỹ thuật": "UHE P16 universal holder, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-UHS",
    "name": "Giá Đỡ Ống Luồn Cáp Hạng Nặng UH-S",
    "sku": "MP-UHS-SERIES",
    "brand": "Murrplastik",
    "category": "Kẹp gá / Đế giữ ống",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83641452_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83641452_studio.webp",
      "/images/products/murr/drawings/murr_type-uh-s-183218_2d.webp",
      "/images/products/murr/warehouse/murr_83641452_real.webp"
    ],
    "stock": 80,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 122.000 đ",
    "unit": "cái",
    "shortDesc": "Giá đỡ ống luồn cáp hạng nặng UH-S thiết kế thành dày chịu tải trọng uốn gập lớn, phù hợp cho dàn xích kéo và đường ống cấp nguồn động lực máy CNC.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 6 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Giá Đỡ Ống Luồn Cáp Hạng Nặng UH-S",
      "Số lượng quy cách": "6 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83641452",
        "sku": "83641452",
        "name": "UH-S M25/P21, stable holder",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83641452_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83641452_studio.webp",
          "/images/products/murr/drawings/murr_type-uh-s-183218_2d.webp",
          "/images/products/murr/warehouse/murr_83641452_real.webp"
        ],
        "stock": 15,
        "unit": "Cái",
        "price": "191.000 đ",
        "specs": {
          "Mã sản phẩm": "83641452",
          "Quy cách kỹ thuật": "UH-S M25/P21, stable holder",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83641450",
        "sku": "83641450",
        "name": "UH-S M20/P16, stable holder",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83641450_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83641450_studio.webp",
          "/images/products/murr/drawings/murr_type-uh-s-183218_2d.webp",
          "/images/products/murr/warehouse/murr_83641450_real.webp"
        ],
        "stock": 15,
        "unit": "Cái",
        "price": "197.000 đ",
        "specs": {
          "Mã sản phẩm": "83641450",
          "Quy cách kỹ thuật": "UH-S M20/P16, stable holder",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83641454",
        "sku": "83641454",
        "name": "UH-S M32/P29, stable holder",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83641454_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83641454_studio.webp",
          "/images/products/murr/drawings/murr_type-uh-s-183218_2d.webp",
          "/images/products/murr/warehouse/murr_83641454_real.webp"
        ],
        "stock": 10,
        "unit": "Cái",
        "price": "229.000 đ",
        "specs": {
          "Mã sản phẩm": "83641454",
          "Quy cách kỹ thuật": "UH-S M32/P29, stable holder",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83641456",
        "sku": "83641456",
        "name": "UH-S M40/P36, stable holder",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83641456_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83641456_studio.webp",
          "/images/products/murr/drawings/murr_type-uh-s-183218_2d.webp",
          "/images/products/murr/warehouse/murr_83641456_real.webp"
        ],
        "stock": 10,
        "unit": "Cái",
        "price": "222.000 đ",
        "specs": {
          "Mã sản phẩm": "83641456",
          "Quy cách kỹ thuật": "UH-S M40/P36, stable holder",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83641448",
        "sku": "83641448",
        "name": "UH-S M16/P11, stable holder",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83641448_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83641448_studio.webp",
          "/images/products/murr/drawings/murr_type-uh-s-183218_2d.webp",
          "/images/products/murr/warehouse/murr_83641452_real.webp"
        ],
        "stock": 15,
        "unit": "Cái",
        "price": "123.000 đ",
        "specs": {
          "Mã sản phẩm": "83641448",
          "Quy cách kỹ thuật": "UH-S M16/P11, stable holder",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83641446",
        "sku": "83641446",
        "name": "UH-S M12/P09, stable holder",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83641446_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83641446_studio.webp",
          "/images/products/murr/drawings/murr_type-uh-s-183218_2d.webp",
          "/images/products/murr/warehouse/murr_83641446_real.webp"
        ],
        "stock": 15,
        "unit": "Cái",
        "price": "122.000 đ",
        "specs": {
          "Mã sản phẩm": "83641446",
          "Quy cách kỹ thuật": "UH-S M12/P09, stable holder",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-FHS",
    "name": "Bộ Đai Kẹp Giữ Cáp Co Giãn Robot Murrplastik FHS-C",
    "sku": "MP-FHS-SERIES",
    "brand": "Murrplastik",
    "category": "Kẹp gá / Đế giữ ống",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83693526_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83693526_studio.webp",
      "/images/products/murr/drawings/murr_fhs-c-support-bracket-185970_2d.webp",
      "/images/products/murr/warehouse/murr_83693526_real.webp"
    ],
    "stock": 25,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 4.850.000 đ",
    "unit": "bộ",
    "shortDesc": "Bộ đai kẹp giữ cáp co giãn lò xo FHS-C Murrplastik Đức chuyên dụng cố định ống dẫn cáp tín hiệu trên cánh tay robot công nghiệp, triệt tiêu xoắn vặn và mài mòn ống khi robot xoay chuyển.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Bộ đai kẹp đàn hồi chịu tải cao, tích hợp ngàm kẹp giữ ống chuyên dụng cho cánh tay robot",
      "Sẵn hàng tại VPGD & Kho Hà Nội, giao hỏa tốc 24h"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "FHS-C-SET Robot Universal Cable Clamp",
      "Ứng dụng": "Kẹp giữ ống luồn cáp cho cánh tay robot công nghiệp",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83693526",
        "sku": "83693526",
        "name": "FHS-C-SET UNI-LS",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83693526_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83693526_studio.webp",
          "/images/products/murr/drawings/murr_fhs-c-support-bracket-185970_2d.webp",
          "/images/products/murr/warehouse/murr_83693526_real.webp"
        ],
        "stock": 4,
        "unit": "Cái",
        "price": "5.748.000 đ",
        "specs": {
          "Mã sản phẩm": "83693526",
          "Quy cách kỹ thuật": "FHS-C-SET UNI-LS",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83693442",
        "sku": "83693442",
        "name": "FHS-C Set (4x KKR-Fix)",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83693442_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83693442_studio.webp",
          "/images/products/murr/drawings/murr_fhs-c-support-bracket-185970_2d.webp",
          "/images/products/murr/warehouse/murr_83693442_real.webp"
        ],
        "stock": 1,
        "unit": "Cái",
        "price": "1.039.000 đ",
        "specs": {
          "Mã sản phẩm": "83693442",
          "Quy cách kỹ thuật": "FHS-C Set (4x KKR-Fix)",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83693525",
        "sku": "83693525",
        "name": "FHS-C-SET UNI",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83693525_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83693525_studio.webp",
          "/images/products/murr/drawings/murr_fhs-c-support-bracket-185970_2d.webp",
          "/images/products/murr/warehouse/murr_83693525_real.webp"
        ],
        "stock": 1,
        "unit": "Cái",
        "price": "5.657.000 đ",
        "specs": {
          "Mã sản phẩm": "83693525",
          "Quy cách kỹ thuật": "FHS-C-SET UNI",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, fhs-c, kẹp giữ ống robot, chính hãng đức, hàng sẵn kho"
  },
  {
    "id": "MP-FAM-ET",
    "name": "Vòng Chụp & Khớp Giảm Chấn Đầu Ống Luồn Cáp ET / SRF",
    "sku": "MP-ET-SERIES",
    "brand": "Murrplastik",
    "category": "Phụ kiện ống luồn cáp",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83723460_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83723460_studio.webp",
      "/images/products/murr/drawings/murr_type-et-end-grommet-185560_2d.webp",
      "/images/products/murr/warehouse/murr_83723460_real.webp"
    ],
    "stock": 85,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 68.000 đ",
    "unit": "cái",
    "shortDesc": "Vòng chụp bảo vệ đầu ống ET và khớp giảm chấn SRF Murrplastik Đức giúp bịt cạnh sắc ống dẫn luồn cáp, bảo vệ vỏ cáp tín hiệu không bị cứa rách trong quá trình uốn mỏi liên tục.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Vật liệu Polyamide PA biến tính chống ma sát và tia lửa điện",
      "Sẵn hàng tại VPGD & Kho Hà Nội, giao ngay trong 24h"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Vòng chụp đầu ống ET / Giảm chấn SRF",
      "Vật liệu": "Polyamide PA chống cháy UL 94: V2",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83723460",
        "sku": "83723460",
        "name": "ET P29 end sleeve, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83723460_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83723460_studio.webp",
          "/images/products/murr/drawings/murr_type-et-end-grommet-185560_2d.webp",
          "/images/products/murr/warehouse/murr_83723460_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "91.000 đ",
        "specs": {
          "Mã sản phẩm": "83723460",
          "Quy cách kỹ thuật": "ET P29 end sleeve, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83692292",
        "sku": "83692292",
        "name": "SRF-70 sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83692292_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83692292_studio.webp",
          "/images/products/murr/drawings/murr_type-et-end-grommet-185560_2d.webp",
          "/images/products/murr/warehouse/murr_83692292_real.webp"
        ],
        "stock": 2,
        "unit": "Cái",
        "price": "225.000 đ",
        "specs": {
          "Mã sản phẩm": "83692292",
          "Quy cách kỹ thuật": "SRF-70 sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83723458",
        "sku": "83723458",
        "name": "ET P21 end sleeve, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83723458_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83723458_studio.webp",
          "/images/products/murr/drawings/murr_type-et-end-grommet-185560_2d.webp",
          "/images/products/murr/warehouse/murr_83723458_real.webp"
        ],
        "stock": 25,
        "unit": "Cái",
        "price": "77.000 đ",
        "specs": {
          "Mã sản phẩm": "83723458",
          "Quy cách kỹ thuật": "ET P21 end sleeve, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, đầu bịt et, srf, phụ kiện ống luồn cáp, chính hãng đức, hàng sẵn kho"
  },
  {
    "id": "MP-FAM-SG420",
    "name": "Má Xích Dẫn Cáp EVOCHAIN SG 420 (Má Trong & Má Ngoài)",
    "sku": "MP-SG420-SERIES",
    "brand": "Murrplastik",
    "category": "Xích dẫn cáp & Phụ kiện xích",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/warehouse/murr_C042000012500_real.webp",
    "images": [
      "/images/products/murr/warehouse/murr_C042000012500_real.webp",
      "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
    ],
    "stock": 1000,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 47.000 đ",
    "unit": "cái",
    "shortDesc": "Mắt xích liên kết bên dòng EVOCHAIN MAX MP 420 (chiều cao trong 42mm), làm bằng vật liệu nhựa kỹ thuật siêu bền, chịu tải trọng lớn và hành trình di chuyển dài.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 6 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Má Xích Dẫn Cáp EVOCHAIN SG 420 (Má Trong & Má Ngoài)",
      "Số lượng quy cách": "6 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "C042000012500",
        "sku": "C042000012500",
        "name": "SG 420 inner plate R125",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000012500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000012500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "47.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000012500",
          "Quy cách kỹ thuật": "SG 420 inner plate R125",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C042000017500",
        "sku": "C042000017500",
        "name": "SG 420 inner plate R175",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "47.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000017500",
          "Quy cách kỹ thuật": "SG 420 inner plate R175",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C042000000000",
        "sku": "C042000000000",
        "name": "SG 420 outer plate RV",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000000000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000000000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "53.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000000000",
          "Quy cách kỹ thuật": "SG 420 outer plate RV",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C042000010000",
        "sku": "C042000010000",
        "name": "SG 420 inner plate R100",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000010000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000010000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "47.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000010000",
          "Quy cách kỹ thuật": "SG 420 inner plate R100",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C042000000010",
        "sku": "C042000000010",
        "name": "SG 420 outer plate RK",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000000010_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000000010_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "53.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000000010",
          "Quy cách kỹ thuật": "SG 420 outer plate RK",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C042000015000",
        "sku": "C042000015000",
        "name": "SG 420 inner plate R150",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000015000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000015000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "47.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000015000",
          "Quy cách kỹ thuật": "SG 420 inner plate R150",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-SG560",
    "name": "Má Xích Dẫn Cáp EVOCHAIN SG 560 (Má Trong & Má Ngoài)",
    "sku": "MP-SG560-SERIES",
    "brand": "Murrplastik",
    "category": "Xích dẫn cáp & Phụ kiện xích",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/warehouse/murr_C056000000010_real.webp",
    "images": [
      "/images/products/murr/warehouse/murr_C056000000010_real.webp",
      "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
    ],
    "stock": 850,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 84.000 đ",
    "unit": "cái",
    "shortDesc": "Mắt xích liên kết bên dòng EVOCHAIN MAX MP 560 (chiều cao trong 56mm) chuyên dụng cho cáp tải nặng, cáp động lực servo và đường ống thủy lực công nghiệp.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 5 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Má Xích Dẫn Cáp EVOCHAIN SG 560 (Má Trong & Má Ngoài)",
      "Số lượng quy cách": "5 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "C056000000010",
        "sku": "C056000000010",
        "name": "SG 560 outer plate RK",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C056000000010_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C056000000010_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "88.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000000010",
          "Quy cách kỹ thuật": "SG 560 outer plate RK",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C056000000000",
        "sku": "C056000000000",
        "name": "SG 560 outer plate RV",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C056000000000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C056000000000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "88.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000000000",
          "Quy cách kỹ thuật": "SG 560 outer plate RV",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C056000025000",
        "sku": "C056000025000",
        "name": "SG 560 inner plate R250",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C056000025000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C056000025000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "84.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000025000",
          "Quy cách kỹ thuật": "SG 560 inner plate R250",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C056000015000",
        "sku": "C056000015000",
        "name": "SG 560 inner plate R150",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C056000015000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C056000015000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "84.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000015000",
          "Quy cách kỹ thuật": "SG 560 inner plate R150",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C056000020000",
        "sku": "C056000020000",
        "name": "SG 560 inner plate R200",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C056000020000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C056000020000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "84.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000020000",
          "Quy cách kỹ thuật": "SG 560 inner plate R200",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-RS",
    "name": "Thanh Giằng Ngang Xích Dẫn Cáp RS-40 & RS-50 (Crossbar Bridge)",
    "sku": "MP-RS-SERIES",
    "brand": "Murrplastik",
    "category": "Xích dẫn cáp & Phụ kiện xích",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/warehouse/murr_C040000017500_real.webp",
    "images": [
      "/images/products/murr/warehouse/murr_C040000017500_real.webp",
      "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
    ],
    "stock": 5564,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 6.000 đ",
    "unit": "cái",
    "shortDesc": "Thanh ngang liên kết 2 má xích dòng RS-40 / RS-50 mở được cả 2 bên (trong và ngoài), giúp việc luồn và thay thế cáp diễn ra cực nhanh mà không cần tháo xích.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 20 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Thanh Giằng Ngang Xích Dẫn Cáp RS-40 & RS-50 (Crossbar Bridge)",
      "Số lượng quy cách": "20 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "C040000017500",
        "sku": "C040000017500",
        "name": "RS 175-40 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "34.000 đ",
        "specs": {
          "Mã sản phẩm": "C040000017500",
          "Quy cách kỹ thuật": "RS 175-40 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C040000020000",
        "sku": "C040000020000",
        "name": "RS 200-40 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000020000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000020000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "36.000 đ",
        "specs": {
          "Mã sản phẩm": "C040000020000",
          "Quy cách kỹ thuật": "RS 200-40 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C040000015000",
        "sku": "C040000015000",
        "name": "RS 150-40 bridge plece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000015000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000015000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "29.000 đ",
        "specs": {
          "Mã sản phẩm": "C040000015000",
          "Quy cách kỹ thuật": "RS 150-40 bridge plece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C040000007500",
        "sku": "C040000007500",
        "name": "RS 075-40 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000007500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000007500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "16.000 đ",
        "specs": {
          "Mã sản phẩm": "C040000007500",
          "Quy cách kỹ thuật": "RS 075-40 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C042000004871",
        "sku": "C042000004871",
        "name": "RS-420 S bolt smart, blue, RAL 5015",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000004871_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000004871_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "6.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000004871",
          "Quy cách kỹ thuật": "RS-420 S bolt smart, blue, RAL 5015",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C042000004872",
        "sku": "C042000004872",
        "name": "RS-420 S bolt smart, black, RAL 9005",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000004872_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000004872_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 300,
        "unit": "Cái",
        "price": "6.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000004872",
          "Quy cách kỹ thuật": "RS-420 S bolt smart, black, RAL 9005",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C040000008700",
        "sku": "C040000008700",
        "name": "RS 087-40 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "18.000 đ",
        "specs": {
          "Mã sản phẩm": "C040000008700",
          "Quy cách kỹ thuật": "RS 087-40 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C042000004870",
        "sku": "C042000004870",
        "name": "RS-420 S bolt smar, red,RAL3020",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 1000,
        "unit": "Cái",
        "price": "6.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000004870",
          "Quy cách kỹ thuật": "RS-420 S bolt smar, red,RAL3020",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C040000005000",
        "sku": "C040000005000",
        "name": "RS 050-40 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "14.000 đ",
        "specs": {
          "Mã sản phẩm": "C040000005000",
          "Quy cách kỹ thuật": "RS 050-40 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C040000010000",
        "sku": "C040000010000",
        "name": "RS 100-40 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "20.000 đ",
        "specs": {
          "Mã sản phẩm": "C040000010000",
          "Quy cách kỹ thuật": "RS 100-40 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C040000012500",
        "sku": "C040000012500",
        "name": "RS 125-40 brikdge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 200,
        "unit": "Cái",
        "price": "23.000 đ",
        "specs": {
          "Mã sản phẩm": "C040000012500",
          "Quy cách kỹ thuật": "RS 125-40 brikdge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C056000004870",
        "sku": "C056000004870",
        "name": "RS-560 S bolt smart, red, RAL 3020",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 1000,
        "unit": "Cái",
        "price": "7.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000004870",
          "Quy cách kỹ thuật": "RS-560 S bolt smart, red, RAL 3020",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C056000004872",
        "sku": "C056000004872",
        "name": "RS-560 S bolt smart, black, RAL 9005",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 300,
        "unit": "Cái",
        "price": "7.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000004872",
          "Quy cách kỹ thuật": "RS-560 S bolt smart, black, RAL 9005",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C056000004871",
        "sku": "C056000004871",
        "name": "RS-560 S bolt smart, blue, RAL 5015",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C040000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C040000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 300,
        "unit": "Cái",
        "price": "7.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000004871",
          "Quy cách kỹ thuật": "RS-560 S bolt smart, blue, RAL 5015",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C050000015000",
        "sku": "C050000015000",
        "name": "RS 150-50 bridge plece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C050000015000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C050000015000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "39.000 đ",
        "specs": {
          "Mã sản phẩm": "C050000015000",
          "Quy cách kỹ thuật": "RS 150-50 bridge plece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C050000016900",
        "sku": "C050000016900",
        "name": "RS 169-50 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C050000016900_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C050000016900_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "41.000 đ",
        "specs": {
          "Mã sản phẩm": "C050000016900",
          "Quy cách kỹ thuật": "RS 169-50 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C050000007500",
        "sku": "C050000007500",
        "name": "RS 075-50 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C050000007500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C050000007500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 132,
        "unit": "Cái",
        "price": "28.000 đ",
        "specs": {
          "Mã sản phẩm": "C050000007500",
          "Quy cách kỹ thuật": "RS 075-50 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C050000013700",
        "sku": "C050000013700",
        "name": "RS 137-50 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C050000013700_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C050000013700_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "C050000013700",
          "Quy cách kỹ thuật": "RS 137-50 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C050000017500",
        "sku": "C050000017500",
        "name": "RS 175-50 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C050000017500_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C050000017500_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "41.000 đ",
        "specs": {
          "Mã sản phẩm": "C050000017500",
          "Quy cách kỹ thuật": "RS 175-50 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C050000020000",
        "sku": "C050000020000",
        "name": "RS 200-50 bridge piece",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C050000020000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C050000020000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 132,
        "unit": "Cái",
        "price": "47.000 đ",
        "specs": {
          "Mã sản phẩm": "C050000020000",
          "Quy cách kỹ thuật": "RS 200-50 bridge piece",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-TR",
    "name": "Vách Ngăn Chia Khoang Xích TR 420 / TR 560 & Giá Đỡ RTT",
    "sku": "MP-TR-SERIES",
    "brand": "Murrplastik",
    "category": "Xích dẫn cáp & Phụ kiện xích",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/warehouse/murr_C042000004300_real.webp",
    "images": [
      "/images/products/murr/warehouse/murr_C042000004300_real.webp",
      "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
    ],
    "stock": 900,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 10.000 đ",
    "unit": "cái",
    "shortDesc": "Vách ngăn đứng TR và thanh chia tầng nằm ngang RTT giúp phân tách riêng biệt cáp động lực, cáp tín hiệu và ống khí, ngăn ngừa hiện tượng cọ sát gây nhiễu và đứt ngầm.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 6 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Vách Ngăn Chia Khoang Xích TR 420 / TR 560 & Giá Đỡ RTT",
      "Số lượng quy cách": "6 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "C042000004300",
        "sku": "C042000004300",
        "name": "TR 420.3 separator,fixed",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000004300_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000004300_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "10.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000004300",
          "Quy cách kỹ thuật": "TR 420.3 separator,fixed",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C042000004100",
        "sku": "C042000004100",
        "name": "TR 420.1 separator,open fixed",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000004300_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000004300_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "10.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000004100",
          "Quy cách kỹ thuật": "TR 420.1 separator,open fixed",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C042000004000",
        "sku": "C042000004000",
        "name": "RTT 420 shelf support, divisible, with",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000004300_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000004300_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "31.000 đ",
        "specs": {
          "Mã sản phẩm": "C042000004000",
          "Quy cách kỹ thuật": "RTT 420 shelf support, divisible, with",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C056000004300",
        "sku": "C056000004300",
        "name": "TR 560.3 separator.fxed",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C056000004300_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C056000004300_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "18.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000004300",
          "Quy cách kỹ thuật": "TR 560.3 separator.fxed",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C056000004000",
        "sku": "C056000004000",
        "name": "RTT 560 sheffsupport, divisible, with1",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C056000004000_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C056000004000_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "45.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000004000",
          "Quy cách kỹ thuật": "RTT 560 sheffsupport, divisible, with1",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C056000004100",
        "sku": "C056000004100",
        "name": "TR 560.1 separator,open,fixed",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C042000004300_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C042000004300_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 150,
        "unit": "Cái",
        "price": "18.000 đ",
        "specs": {
          "Mã sản phẩm": "C056000004100",
          "Quy cách kỹ thuật": "TR 560.1 separator,open,fixed",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-KA",
    "name": "Đầu Nối Cố Định Xích KA 420 / KA 560 & Guốc Trượt GS",
    "sku": "MP-KA-SERIES",
    "brand": "Murrplastik",
    "category": "Xích dẫn cáp & Phụ kiện xích",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
    "images": [
      "/images/products/murr/warehouse/murr_C0560000054_real.webp",
      "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
    ],
    "stock": 39,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 20.000 đ",
    "unit": "cái",
    "shortDesc": "Bộ bát gá đầu xích dẫn cáp KA và guốc trượt dẫn hướng GS giảm ma sát cho hành trình trượt dài, đảm bảo xích chạy êm ái, kéo dài tuổi thọ tối đa.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 1 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Đầu Nối Cố Định Xích KA 420 / KA 560 & Guốc Trượt GS",
      "Số lượng quy cách": "13 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "C0560000050",
        "sku": "C0560000050",
        "name": "KA 560-FB chain bracket female, complete",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "365.000 đ",
        "specs": {
          "Mã sản phẩm": "C0560000050",
          "Quy cách kỹ thuật": "KA 560-FB chain bracket female, complete",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0420000051",
        "sku": "C0420000051",
        "name": "KA 420-FB chain bracket male, complete",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "313.000 đ",
        "specs": {
          "Mã sản phẩm": "C0420000051",
          "Quy cách kỹ thuật": "KA 420-FB chain bracket male, complete",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0420000056",
        "sku": "C0420000056",
        "name": "KA 420-FB chain bracket female, swinged,",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "313.000 đ",
        "specs": {
          "Mã sản phẩm": "C0420000056",
          "Quy cách kỹ thuật": "KA 420-FB chain bracket female, swinged,",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0420000050",
        "sku": "C0420000050",
        "name": "KA 420-FB chain bracket female, complete",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "313.000 đ",
        "specs": {
          "Mã sản phẩm": "C0420000050",
          "Quy cách kỹ thuật": "KA 420-FB chain bracket female, complete",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0420000054",
        "sku": "C0420000054",
        "name": "KA 420-FG chain bracket maleo, complete",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 3,
        "unit": "Cái",
        "price": "485.000 đ",
        "specs": {
          "Mã sản phẩm": "C0420000054",
          "Quy cách kỹ thuật": "KA 420-FG chain bracket maleo, complete",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0420000053",
        "sku": "C0420000053",
        "name": "KA 420-FG chain bracket female, complete",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 3,
        "unit": "Cái",
        "price": "485.000 đ",
        "specs": {
          "Mã sản phẩm": "C0420000053",
          "Quy cách kỹ thuật": "KA 420-FG chain bracket female, complete",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0420000055",
        "sku": "C0420000055",
        "name": "KA 420-FG chain bracket female, swinged,",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 3,
        "unit": "Cái",
        "price": "485.000 đ",
        "specs": {
          "Mã sản phẩm": "C0420000055",
          "Quy cách kỹ thuật": "KA 420-FG chain bracket female, swinged,",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0560000055",
        "sku": "C0560000055",
        "name": "KA 560-FG chain bracket female, swinged,",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000055_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000055_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 3,
        "unit": "Cái",
        "price": "655.000 đ",
        "specs": {
          "Mã sản phẩm": "C0560000055",
          "Quy cách kỹ thuật": "KA 560-FG chain bracket female, swinged,",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0560000054",
        "sku": "C0560000054",
        "name": "KA 560-FG chain bracket male, complete",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 3,
        "unit": "Cái",
        "price": "655.000 đ",
        "specs": {
          "Mã sản phẩm": "C0560000054",
          "Quy cách kỹ thuật": "KA 560-FG chain bracket male, complete",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0560000056",
        "sku": "C0560000056",
        "name": "KA 560-FB chain bracket female, swinged,",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "365.000 đ",
        "specs": {
          "Mã sản phẩm": "C0560000056",
          "Quy cách kỹ thuật": "KA 560-FB chain bracket female, swinged,",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0560000051",
        "sku": "C0560000051",
        "name": "KA 560-FB chain bracket male, complete",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 5,
        "unit": "Cái",
        "price": "365.000 đ",
        "specs": {
          "Mã sản phẩm": "C0560000051",
          "Quy cách kỹ thuật": "KA 560-FB chain bracket male, complete",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0560000053",
        "sku": "C0560000053",
        "name": "KA 560-FG chain bracket female, complete",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000053_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000053_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 3,
        "unit": "Cái",
        "price": "655.000 đ",
        "specs": {
          "Mã sản phẩm": "C0560000053",
          "Quy cách kỹ thuật": "KA 560-FG chain bracket female, complete",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "C0560400350",
        "sku": "C0560400350",
        "name": "GS 560 glide shoe EVOCONTROL",
        "badge": "",
        "image": "/images/products/murr/warehouse/murr_C0560000054_real.webp",
        "images": [
          "/images/products/murr/warehouse/murr_C0560000054_real.webp",
          "/images/products/murr/drawings/murr_sh-system-holder-186030_2d.webp"
        ],
        "stock": 39,
        "unit": "Cái",
        "price": "20.000 đ",
        "specs": {
          "Mã sản phẩm": "C0560400350",
          "Quy cách kỹ thuật": "GS 560 glide shoe EVOCONTROL",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-EWRPP",
    "name": "Ống Luồn Bảo Vệ Cáp Tiêu Chuẩn EW-R-PP (Chống Hóa Chất & Va Đập)",
    "sku": "MP-EWRPP-SERIES",
    "brand": "Murrplastik",
    "category": "Ống luồn bảo vệ cáp (Conduit)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83201208_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83201208_studio.webp",
      "/images/products/murr/drawings/murr_type-ew-r-pp-241568_2d.webp",
      "/images/products/murr/warehouse/murr_83611458_real.webp"
    ],
    "stock": 475,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 15.000 đ",
    "unit": "cái",
    "shortDesc": "Ống ruột gà nhựa Polypropylene cải tiến EW-R-PP, không chứa Halogen, chống chịu hóa chất, axit, dầu bôi trơn và tia UV cực tốt trong nhà máy.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 6 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Ống Luồn Bảo Vệ Cáp Tiêu Chuẩn EW-R-PP (Chống Hóa Chất & Va Đập)",
      "Số lượng quy cách": "6 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83201208",
        "sku": "83201208",
        "name": "EW-R-PP M12/P09 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83201208_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83201208_studio.webp",
          "/images/products/murr/drawings/murr_type-ew-r-pp-241568_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "15.000 đ",
        "specs": {
          "Mã sản phẩm": "83201208",
          "Quy cách kỹ thuật": "EW-R-PP M12/P09 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83201216",
        "sku": "83201216",
        "name": "EW-R-PP M20/P16 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83201216_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83201216_studio.webp",
          "/images/products/murr/drawings/murr_type-ew-r-pp-241568_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "29.000 đ",
        "specs": {
          "Mã sản phẩm": "83201216",
          "Quy cách kỹ thuật": "EW-R-PP M20/P16 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83201220",
        "sku": "83201220",
        "name": "EW-R-PP M25/P21 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83201220_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83201220_studio.webp",
          "/images/products/murr/drawings/murr_type-ew-r-pp-241568_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "45.000 đ",
        "specs": {
          "Mã sản phẩm": "83201220",
          "Quy cách kỹ thuật": "EW-R-PP M25/P21 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83201230",
        "sku": "83201230",
        "name": "EW-R-PP M40/P36 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83201230_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83201230_studio.webp",
          "/images/products/murr/drawings/murr_type-ew-r-pp-241568_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 25,
        "unit": "Mét",
        "price": "77.000 đ",
        "specs": {
          "Mã sản phẩm": "83201230",
          "Quy cách kỹ thuật": "EW-R-PP M40/P36 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83201226",
        "sku": "83201226",
        "name": "EW-R-PP M32/P29 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83201226_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83201226_studio.webp",
          "/images/products/murr/drawings/murr_type-ew-r-pp-241568_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 50,
        "unit": "Mét",
        "price": "56.000 đ",
        "specs": {
          "Mã sản phẩm": "83201226",
          "Quy cách kỹ thuật": "EW-R-PP M32/P29 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83201210",
        "sku": "83201210",
        "name": "EW-R-PP M16/P11 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83201210_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83201210_studio.webp",
          "/images/products/murr/drawings/murr_type-ew-r-pp-241568_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "19.000 đ",
        "specs": {
          "Mã sản phẩm": "83201210",
          "Quy cách kỹ thuật": "EW-R-PP M16/P11 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-EWLPAB",
    "name": "Ống Luồn Cáp Dẻo Chống Cháy EWL-PAB (PA6 Tiêu Chuẩn V0)",
    "sku": "MP-EWLPAB-SERIES",
    "brand": "Murrplastik",
    "category": "Ống luồn bảo vệ cáp (Conduit)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83164162_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83164162_studio.webp",
      "/images/products/murr/drawings/murr_type-ewl-pab-182127_2d.webp",
      "/images/products/murr/warehouse/murr_83611458_real.webp"
    ],
    "stock": 475,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 22.000 đ",
    "unit": "cái",
    "shortDesc": "Ống ruột gà Polyamide 6 tự dập tắt lửa đạt cấp chống cháy UL 94 V0, độ uốn dẻo xuất sắc, chuyên dụng cho tủ điện công nghiệp và phương tiện giao thông.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 6 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Ống Luồn Cáp Dẻo Chống Cháy EWL-PAB (PA6 Tiêu Chuẩn V0)",
      "Số lượng quy cách": "6 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83164162",
        "sku": "83164162",
        "name": "EWL-PAB M20/P16 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83164162_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83164162_studio.webp",
          "/images/products/murr/drawings/murr_type-ewl-pab-182127_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "42.000 đ",
        "specs": {
          "Mã sản phẩm": "83164162",
          "Quy cách kỹ thuật": "EWL-PAB M20/P16 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83164170",
        "sku": "83164170",
        "name": "EWL-PAB M40/P36 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83164170_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83164170_studio.webp",
          "/images/products/murr/drawings/murr_type-ewl-pab-182127_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 25,
        "unit": "Mét",
        "price": "123.000 đ",
        "specs": {
          "Mã sản phẩm": "83164170",
          "Quy cách kỹ thuật": "EWL-PAB M40/P36 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83164168",
        "sku": "83164168",
        "name": "EWL-PAB M32/P29 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83164168_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83164168_studio.webp",
          "/images/products/murr/drawings/murr_type-ewl-pab-182127_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 50,
        "unit": "Mét",
        "price": "87.000 đ",
        "specs": {
          "Mã sản phẩm": "83164168",
          "Quy cách kỹ thuật": "EWL-PAB M32/P29 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83164158",
        "sku": "83164158",
        "name": "EWL-PAB M16/P11 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83164158_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83164158_studio.webp",
          "/images/products/murr/drawings/murr_type-ewl-pab-182127_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "83164158",
          "Quy cách kỹ thuật": "EWL-PAB M16/P11 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83164156",
        "sku": "83164156",
        "name": "EWL-PAB M12/P09 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83164156_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83164156_studio.webp",
          "/images/products/murr/drawings/murr_type-ewl-pab-182127_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "22.000 đ",
        "specs": {
          "Mã sản phẩm": "83164156",
          "Quy cách kỹ thuật": "EWL-PAB M12/P09 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83164166",
        "sku": "83164166",
        "name": "EWL-PAB M25/P21 Murrflex, sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83164166_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83164166_studio.webp",
          "/images/products/murr/drawings/murr_type-ewl-pab-182127_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "68.000 đ",
        "specs": {
          "Mã sản phẩm": "83164166",
          "Quy cách kỹ thuật": "EWL-PAB M25/P21 Murrflex, sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-EWXPAE",
    "name": "Ống Luồn Cáp Chịu Lực Uốn Cong Cao Robot Murrplastik EWX-PAE Jumbo 70",
    "sku": "MP-EWXPAE-SERIES",
    "brand": "Murrplastik",
    "category": "Ống luồn bảo vệ cáp (Conduit)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83182080_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83182080_studio.webp",
      "/images/products/murr/drawings/murr_type-ewx-pae-high-corrugation-182066_2d.webp"
    ],
    "stock": 29,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 980.000 đ",
    "unit": "cái",
    "shortDesc": "Ống bước ren cao (High Corrugation) Polyamide 12 chuyên dụng cho cánh tay Robot công nghiệp (ABB, Fanuc, KUKA, Yaskawa), chịu uốn xoắn mỏi hơn 10 triệu chu kỳ.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 3 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Ống Luồn Cáp Động Lực Robot EWX-PAE (Uốn Mỏi Hàng Triệu Chu Kỳ)",
      "Số lượng quy cách": "3 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83182080",
        "name": "EWX-PAE 70 Murrflex Jumbo, sw",
        "sku": "83182080",
        "price": "89.239.000 đ",
        "specs": {
          "Đường kính danh nghĩa": "70mm Jumbo",
          "Vật liệu": "Polyamide 12 cao cấp",
          "Đặc tính": "Uốn mỏi động học hàng triệu chu kỳ"
        },
        "image": "/images/products/murr/studio/murr_83182080_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83182080_studio.webp"
        ]
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-GFP",
    "name": "Ống Bện Bảo Vệ Bó Dây Đàn Hồi GF-P (Polyester Braided)",
    "sku": "MP-GFP-SERIES",
    "brand": "Murrplastik",
    "category": "Ống luồn bảo vệ cáp (Conduit)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_83342026_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83342026_studio.webp",
      "/images/products/murr/drawings/murr_type-gf-p-braided-conduit-182402_2d.webp",
      "/images/products/murr/warehouse/murr_83611458_real.webp"
    ],
    "stock": 550,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 27.000 đ",
    "unit": "cái",
    "shortDesc": "Ống bện lưới Polyester đàn hồi GF-P co giãn linh hoạt, gom gọn nhiều bó dây cáp điện, chịu mài mòn cao và tản nhiệt thông thoáng.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 5 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Ống Bện Bảo Vệ Bó Dây Đàn Hồi GF-P (Polyester Braided)",
      "Số lượng quy cách": "5 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "83342026",
        "sku": "83342026",
        "name": "GF-P-30 sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83342026_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83342026_studio.webp",
          "/images/products/murr/drawings/murr_type-gf-p-braided-conduit-182402_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "85.000 đ",
        "specs": {
          "Mã sản phẩm": "83342026",
          "Quy cách kỹ thuật": "GF-P-30 sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83342024",
        "sku": "83342024",
        "name": "GF-P-22 sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83342024_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83342024_studio.webp",
          "/images/products/murr/drawings/murr_type-gf-p-braided-conduit-182402_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "60.000 đ",
        "specs": {
          "Mã sản phẩm": "83342024",
          "Quy cách kỹ thuật": "GF-P-22 sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83342020",
        "sku": "83342020",
        "name": "GF-P-16 sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83342020_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83342020_studio.webp",
          "/images/products/murr/drawings/murr_type-gf-p-braided-conduit-182402_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 100,
        "unit": "Mét",
        "price": "43.000 đ",
        "specs": {
          "Mã sản phẩm": "83342020",
          "Quy cách kỹ thuật": "GF-P-16 sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83342028",
        "sku": "83342028",
        "name": "GF-P-40 sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83342028_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83342028_studio.webp",
          "/images/products/murr/drawings/murr_type-gf-p-braided-conduit-182402_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 50,
        "unit": "Mét",
        "price": "118.000 đ",
        "specs": {
          "Mã sản phẩm": "83342028",
          "Quy cách kỹ thuật": "GF-P-40 sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "83342016",
        "sku": "83342016",
        "name": "GF-P-10 sw",
        "badge": "",
        "image": "/images/products/murr/studio/murr_83342016_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83342016_studio.webp",
          "/images/products/murr/drawings/murr_type-gf-p-braided-conduit-182402_2d.webp",
          "/images/products/murr/warehouse/murr_83611458_real.webp"
        ],
        "stock": 200,
        "unit": "Mét",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "83342016",
          "Quy cách kỹ thuật": "GF-P-10 sw",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "MP-FAM-LPC",
    "name": "Thẻ Nhãn Đánh Dấu In Laser Polycarbonate Murrplastik LPC",
    "sku": "MP-LPC-SERIES",
    "brand": "Murrplastik",
    "category": "Nhãn thẻ đánh dấu cáp (Labelling)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "/images/products/murr/studio/murr_8610280030_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_8610280030_studio.webp",
      "/images/products/murr/drawings/murr_lpc-rectangular-with-radius-1x-hole-268869_2d.webp",
      "/images/products/murr/warehouse/murr_8610280030_real.webp"
    ],
    "stock": 77,
    "stockStatus": "In Stock",
    "stockLocation": "VPGD & Kho Hà Nội",
    "price": "Từ 33.000 đ",
    "unit": "cái",
    "shortDesc": "Thẻ nhãn đánh dấu thiết bị và tủ điện Polycarbonate khắc laser Murrplastik LPC, chịu nhiệt độ cao và kháng hóa chất, chữ in sắc nét không phai mờ trong môi trường công nghiệp khắc nghiệt.",
    "highlights": [
      "100% Chính hãng Murrplastik (CHLB Đức) - Đầy đủ giấy tờ chứng nhận xuất xứ & chất lượng",
      "Sẵn hàng tại VPGD & Kho Hà Nội với 4 quy cách kích thước khác nhau",
      "Tiêu chuẩn công nghiệp độ bền cao, chống chịu mài mòn, hóa chất và dầu mỡ"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Dòng sản phẩm": "Thẻ Nhãn Đánh Dấu In Laser Polycarbonate LPC & Đế Gá GP 3M",
      "Số lượng quy cách": "4 mã kích thước sẵn kho",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Chứng chỉ chất lượng": "Đầy đủ giấy tờ, chứng từ xuất xứ & chất lượng nhập khẩu chính ngạch",
      "Tình trạng giao hàng": "Giao ngay trong 24h trên toàn quốc",
      "Kho hàng sẵn có": "VPGD & Kho Hà Nội"
    },
    "variantLabel": "Quy Cách / Kích Thước (Mã SKU)",
    "variants": [
      {
        "id": "8610280030",
        "sku": "8610280030",
        "name": "LPC laserpolycarbonate 84x54mm white R3",
        "badge": "",
        "image": "/images/products/murr/studio/murr_8610280030_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_8610280030_studio.webp",
          "/images/products/murr/drawings/murr_lpc-rectangular-with-radius-1x-hole-268869_2d.webp",
          "/images/products/murr/warehouse/murr_8610280030_real.webp"
        ],
        "stock": 16,
        "unit": "Cái",
        "price": "125.000 đ",
        "specs": {
          "Mã sản phẩm": "8610280030",
          "Quy cách kỹ thuật": "LPC laserpolycarbonate 84x54mm white R3",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "8610280015",
        "sku": "8610280015",
        "name": "LPC laser polycarbonate 60x15mm yellow R",
        "badge": "",
        "image": "/images/products/murr/studio/murr_8610280015_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_8610280015_studio.webp",
          "/images/products/murr/drawings/murr_lpc-rectangular-with-radius-1x-hole-268869_2d.webp",
          "/images/products/murr/warehouse/murr_8610280015_real.webp"
        ],
        "stock": 28,
        "unit": "Cái",
        "price": "38.000 đ",
        "specs": {
          "Mã sản phẩm": "8610280015",
          "Quy cách kỹ thuật": "LPC laser polycarbonate 60x15mm yellow R",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "8610280003",
        "sku": "8610280003",
        "name": "LPC Laserpolycarbonat 45x25mm white R2 c",
        "badge": "",
        "image": "/images/products/murr/studio/murr_8610280003_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_8610280003_studio.webp",
          "/images/products/murr/drawings/murr_lpc-rectangular-with-radius-1x-hole-268869_2d.webp",
          "/images/products/murr/warehouse/murr_8610280003_real.webp"
        ],
        "stock": 32,
        "unit": "Cái",
        "price": "33.000 đ",
        "specs": {
          "Mã sản phẩm": "8610280003",
          "Quy cách kỹ thuật": "LPC Laserpolycarbonat 45x25mm white R2 c",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "murrplastik, chính hãng đức, hàng sẵn kho, bản vẽ 2d, ảnh kho thực tế"
  },
  {
    "id": "1083",
    "name": "Khớp Cầu Chống Gập Cáp KEG/ZL & Đầu Nối Thoát Cáp KEG/K / V-ZLT Robot Murrplastik",
    "sku": "MP-1083",
    "brand": "Murrplastik",
    "category": "Đầu nối / Khớp nối luồn cáp",
    "categorySlug": "dau-noi-ong-luon-cap",
    "origin": "Đức (Germany)",
    "image": "/images/products/murr/studio/murr_83692258_studio.webp",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Khớp nối bi cầu chống gập KEG/ZL tích hợp giảm căng cáp ZL và đầu nối thoát cáp KEG/K, V-ZLT cho robot. Bảo vệ tuyệt đối cáp tín hiệu và dây hàn khi uốn gập với góc linh hoạt.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1083",
      "Chuyên mục": "FHS components (Các thành phần FHS)",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "images": [
      "/images/products/murr/studio/murr_83692258_studio.webp",
      "/images/products/murr/drawings/murr_ball-joint-kegzl-hose-ring-srfzl-186097_2d.webp",
      "/images/products/murr/drawings/murr_kegk-ball-bearing-186059_2d.webp",
      "/images/products/murr/warehouse/murr_83692258_real.webp"
    ],
    "variants": [
      {
        "id": "83692258",
        "name": "KEG/ZL-M25 sw",
        "sku": "83692258",
        "price": "21.677.000 đ",
        "specs": {
          "Quy cách": "M25",
          "Tính năng": "Tích hợp giảm căng ZL",
          "Màu sắc": "Đen (sw)"
        },
        "image": "/images/products/murr/studio/murr_83692258_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83692258_studio.webp",
          "/images/products/murr/warehouse/murr_83692258_real.webp"
        ]
      },
      {
        "id": "83692260",
        "name": "KEG/ZL-M32 sw",
        "sku": "83692260",
        "price": "21.093.000 đ",
        "specs": {
          "Quy cách": "M32",
          "Tính năng": "Tích hợp giảm căng ZL",
          "Màu sắc": "Đen (sw)"
        },
        "image": "/images/products/murr/studio/murr_83692260_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83692260_studio.webp",
          "/images/products/murr/warehouse/murr_83692260_real.webp"
        ]
      },
      {
        "id": "83692468",
        "name": "KEG/K-70 sw",
        "sku": "83692468",
        "price": "29.152.000 đ",
        "specs": {
          "Quy cách": "Phi 70 Jumbo",
          "Loại": "Khớp cầu KEG/K",
          "Màu sắc": "Đen (sw)"
        },
        "image": "/images/products/murr/studio/murr_83692468_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83692468_studio.webp",
          "/images/products/murr/warehouse/murr_83692468_real.webp"
        ]
      },
      {
        "id": "83692802",
        "name": "V-ZLT-70",
        "sku": "83692802",
        "price": "330.000 đ",
        "specs": {
          "Quy cách": "Phi 70 Jumbo",
          "Loại": "Khớp chia miệng loa V-ZLT",
          "Màu sắc": "Đen (sw)"
        },
        "image": "/images/products/murr/studio/murr_83692802_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83692802_studio.webp"
        ]
      }
    ],
    "variantLabel": "Mã Biến Thể / Kích Cỡ",
    "tags": ""
  },
  {
    "id": "1082",
    "name": "Khớp Cầu Bạc Đạn Robot Murrplastik KMG/F & Vòng Giữ Ống SRF",
    "sku": "MP-1082",
    "brand": "Murrplastik",
    "category": "Đầu nối / Khớp nối luồn cáp",
    "categorySlug": "dau-noi-ong-luon-cap",
    "origin": "Đức (Germany)",
    "image": "/images/products/murr/studio/murr_83691658_studio.webp",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Khớp cầu bạc đạn KMG/F và vòng giữ ống SRF chuyên dụng cho robot công nghiệp và thiết bị gắp chuyển động đa trục. Giúp ống luồn cáp tự do xoay chuyển hướng, triệt tiêu xoắn gập cáp trên các cổ tay robot.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1082",
      "Chuyên mục": "FHS components (Các thành phần FHS)",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "images": [
      "/images/products/murr/studio/murr_83691658_studio.webp",
      "/images/products/murr/drawings/murr_kmgf-ball-bearing-srf-hose-ring-186104_2d.webp",
      "/images/products/murr/warehouse/murr_83691658_real.webp"
    ],
    "variants": [
      {
        "id": "83691658",
        "name": "KMG/F-M25 sw",
        "sku": "83691658",
        "price": "12.894.000 đ",
        "specs": {
          "Quy cách": "M25",
          "Màu sắc": "Đen (sw)",
          "Dòng": "KMG/F"
        },
        "image": "/images/products/murr/studio/murr_83691658_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83691658_studio.webp",
          "/images/products/murr/warehouse/murr_83691658_real.webp"
        ]
      },
      {
        "id": "83691660",
        "name": "KMG/F-M32 sw",
        "sku": "83691660",
        "price": "12.303.000 đ",
        "specs": {
          "Quy cách": "M32",
          "Màu sắc": "Đen (sw)",
          "Dòng": "KMG/F"
        },
        "image": "/images/products/murr/studio/murr_83691660_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83691660_studio.webp",
          "/images/products/murr/warehouse/murr_83691660_real.webp"
        ]
      }
    ],
    "variantLabel": "Kích cỡ / Quy cách",
    "tags": ""
  },
  {
    "id": "1081",
    "name": "R-Tec Liner (Hệ Thống Thu Hồi Ống Dẫn Robot)",
    "sku": "MP-1081",
    "brand": "Murrplastik",
    "category": "FHS components (Các thành phần FHS)",
    "categorySlug": "murrplastik",
    "origin": "CHLB Đức (Made in Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/15/0-image%20(19).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "R-Tec Liner (MP-1081) là bộ thu hồi ống dẫn cáp robot dạng thanh dẫn hướng nhôm tuyến tính (hành trình 350-600 mm, đạt >17,7 triệu chu kỳ), khác biệt với vỏ hộp nhựa PP của dòng R-Tec Box (MP-1080). Sản phẩm chính hãng Murrplastik Đức được phân phối và hỗ trợ bóc tách 3D CAD tại Việt Nam bởi T&T Vina Industrial (Protools.com.vn).",
    "highlights": [
      "Case Study thực tế: Đã lắp đặt và hoạt động ổn định trên dàn Robot hàn ABB tại xưởng Body Shop dây chuyền sản xuất ô tô.",
      "Khác biệt với R-Tec Box (MP-1080 vỏ hộp PP nhỏ gọn): R-Tec Liner (MP-1081) dùng thanh nhôm định hình chịu tải nặng và hành trình thu hồi dài 350/400/600 mm.",
      "100% Chính hãng Murrplastik CHLB Đức do T&T Vina Industrial (Protools.com.vn) phân phối, đầy đủ CO/CQ và hóa đơn VAT."
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Nhà phân phối tại VN": "Công ty TNHH Công nghiệp T&T Vina (Protools.com.vn)",
      "Mã sản phẩm (ID)": "1081 (R-Tec Liner MP-1081)",
      "Cấu tạo & So sánh": "Thanh nhôm dẫn hướng tuyến tính 350-600 mm (so với R-Tec Box MP-1080 vỏ nhựa PP)",
      "Ứng dụng Robot": "Robot hàn ABB, KUKA, FANUC, YASKAWA 6 trục",
      "Dự án tiêu biểu": "Xưởng Hàn Thân Xe (Body Shop) - Dây Chuyền Ô Tô",
      "Chức năng": "Thu hồi & chống xoắn gập ống dẫn khí/điện",
      "Độ bền uốn": "> 17.755.473 chu kỳ (219 ngày kiểm thử lab)",
      "Xuất xứ": "CHLB Đức (Made in Germany)",
      "Tình trạng": "Sẵn hàng tại kho Hà Nội & Hưng Yên"
    },
    "tags": ""
  },
  {
    "id": "1080",
    "name": "R-Tec Box",
    "sku": "MP-1080",
    "brand": "Murrplastik",
    "category": "FHS components (Các thành phần FHS)",
    "categorySlug": "murrplastik",
    "origin": "Đức (Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/15/image%20(16).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "R-Tec Box (MP-1080) là bộ hồi vị lò xo vỏ nhựa Polypropylene (PP) nhỏ gọn cho bắp tay robot (khác với R-Tec Liner MP-1081 vỏ thanh nhôm dẫn hướng hành trình dài). Phân phối chính hãng bởi T&T Vina Industrial (Protools.com.vn), đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng Murrplastik Đức do T&T Vina (Protools.com.vn) cung cấp, đầy đủ CO/CQ và VAT",
      "Vỏ nhựa PP nhẹ giảm tải cổ tay robot, khác biệt rõ với khung nhôm trượt tuyến tính của R-Tec Liner MP-1081",
      "Hỗ trợ kỹ thuật cấu hình 3D CAD và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik (CHLB Đức)",
      "Nhà phân phối tại VN": "Công ty TNHH Công nghiệp T&T Vina (Protools.com.vn)",
      "Mã sản phẩm (ID)": "1080 (R-Tec Box MP-1080)",
      "Vật liệu & So sánh": "Vỏ hộp nhựa PP nhỏ gọn (so với R-Tec Liner MP-1081 thanh nhôm tuyến tính)",
      "Chuyên mục": "FHS components (Các thành phần FHS)",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho Hà Nội & Hưng Yên"
    },
    "tags": ""
  },
  {
    "id": "1079",
    "name": "System holder clamp SHS (Kẹp giữ hệ thống SHS)",
    "sku": "MP-1079",
    "brand": "Murrplastik",
    "category": "FHS fasteners (Chốt FHS)",
    "categorySlug": "murrplastik",
    "origin": "Đức (Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/14/0-image%20(12).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "System holder clamp SHS (Kẹp giữ hệ thống SHS) chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1079",
      "Chuyên mục": "FHS fasteners (Chốt FHS)",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1065",
    "name": "Robot bơm keo AB tự động",
    "sku": "TTPC 1409",
    "brand": "T&T Vina Industrial",
    "category": "Robot bơm keo tự động",
    "categorySlug": "dung-cu-bom-keo",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/bơm keo 2.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Robot bơm keo AB tự động chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1065",
      "Chuyên mục": "Robot bơm keo tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1055",
    "name": "Robot bơm keo tự động",
    "sku": "PVN9523",
    "brand": "T&T Vina Industrial",
    "category": "Robot bơm keo tự động",
    "categorySlug": "dung-cu-bom-keo",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/Robot bơm keo tự động.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Robot bơm keo tự động chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1055",
      "Chuyên mục": "Robot bơm keo tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1032",
    "name": "Máy bơm keo SP-982",
    "sku": "TTPC-0298",
    "brand": "T&T Vina Industrial",
    "category": "Máy bơm keo",
    "categorySlug": "dung-cu-bom-keo",
    "origin": "Chính Hãng",
    "image": "/images/products/sp-982-main.png",
    "images": [
      "/images/products/sp-982-main.png",
      "/images/products/sp-982-sub.png"
    ],
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy bơm keo SP-982 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1032",
      "Chuyên mục": "Máy bơm keo",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "983A",
    "name": "Máy bơm keo tự động 983A",
    "sku": "TTPC-0299",
    "brand": "T&T Vina Industrial",
    "category": "Máy bơm keo",
    "categorySlug": "dung-cu-bom-keo",
    "origin": "Chính Hãng",
    "image": "/images/products/983a-main.png",
    "images": [
      "/images/products/983a-main.png",
      "/images/products/983a-accessories.png",
      "/images/products/983a-panel.png"
    ],
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy bơm keo tự động 983A định lượng kỹ thuật số chính xác đến 0.01 ml, tích hợp 2 chế độ nhả keo tự động và bán tự động đạp chân, có chức năng hút chân không chống nhỏ giọt.",
    "highlights": [
      "Điều khiển chính xác: Trang bị bộ hẹn giờ kỹ thuật số hỗ trợ lập trình thời gian bơm cực kỳ linh hoạt, cho phép định lượng lượng keo tối thiểu chính xác đến 0.01 ml.",
      "Tích hợp hai chế độ hoạt động: Chế độ tự động (nhả keo theo thời gian cài đặt) & Chế độ thủ công / Bán tự động (người vận hành điều khiển chủ động bằng bàn dậm chân).",
      "Hệ thống điều áp chuẩn xác: Tích hợp đồng hồ hiển thị áp suất khí nén và núm điều chỉnh, giúp dễ dàng kiểm soát lực đẩy keo tùy theo độ quánh của chất liệu.",
      "Chức năng hút chân không chống nhỏ giọt: Ngăn hiện tượng rò rỉ hay đọng keo ở đầu kim sau khi ngắt lệnh, đảm bảo vệ sinh sản phẩm và hạn chế lãng phí.",
      "Trang bị chân đế đỡ xilanh tiện lợi: Thiết kế giá treo xilanh chuyên dụng giữ cho ống keo luôn thẳng đứng, gọn gàng và an toàn trên bàn thao tác."
    ],
    "specs": {
      "Model": "983A",
      "Điện áp đầu vào": "AC 220 ~ 240V, 50Hz",
      "Điện áp đầu ra": "24V DC",
      "Chương trình lập trình hẹn giờ": "0.01–1s; 0.1–10s; 0.2–20s; 0.3–30s",
      "Lượng keo tối thiểu": "0.01 ml",
      "Áp suất khí vào (Đầu vào không khí)": "2.5 – 7 bar (35 – 100 psi)",
      "Áp suất khí ra (Đầu ra không khí)": "0.1 – 5.5 bar (1 – 78 psi)",
      "Kích thước (D x R x C)": "23.8 x 15.5 x 6 cm",
      "Trọng lượng": "1673 g (~1.67 kg)",
      "Hãng sản xuất": "T&T Vina Industrial",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho Hà Nội & Hưng Yên"
    },
    "tags": ""
  },
  {
    "id": "736",
    "name": "Kim nhựa mũi sắt",
    "sku": "TTPC-0161",
    "brand": "T&T Vina Industrial",
    "category": "Kim bơm keo",
    "categorySlug": "dung-cu-bom-keo",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/08/04/z717937115673_69b530314931c59f1030aefdb79cac6e.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Kim nhựa mũi sắt chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "736",
      "Chuyên mục": "Kim bơm keo",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "735",
    "name": "Kim chóp nhựa",
    "sku": "TTPC 1009",
    "brand": "T&T Vina Industrial",
    "category": "Kim bơm keo",
    "categorySlug": "dung-cu-bom-keo",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/05/kim chóp nhựa.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Kim chóp nhựa chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "735",
      "Chuyên mục": "Kim bơm keo",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1064",
    "name": "Robot hàn tự động 6 trục",
    "sku": "TTPC-0323",
    "brand": "T&T Vina Industrial",
    "category": "Robot hàn tự động",
    "categorySlug": "thiet-bi-han",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/0-robot hàn tự động.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Robot hàn tự động 6 trục chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1064",
      "Chuyên mục": "Robot hàn tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1063",
    "name": "Robot hàn tự động 3 trục",
    "sku": "TTPC-0594",
    "brand": "T&T Vina Industrial",
    "category": "Robot hàn tự động",
    "categorySlug": "thiet-bi-han",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/z2652052227434_692f44e1de5fa2f52208fd9483984690.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Robot hàn tự động 3 trục chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1063",
      "Chuyên mục": "Robot hàn tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1044",
    "name": "Bể hàn thiếc CM-808",
    "sku": "TTPC-0017",
    "brand": "CM Solder",
    "category": "Bể hàn thiếc",
    "categorySlug": "thiet-bi-han",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/07/CM-808.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Bể hàn thiếc CM-808 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "CM Solder",
      "Mã sản phẩm (ID)": "1044",
      "Chuyên mục": "Bể hàn thiếc",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1043",
    "name": "Bể hàn thiếc CM-508",
    "sku": "TTPC-0015",
    "brand": "CM Solder",
    "category": "Bể hàn thiếc",
    "categorySlug": "thiet-bi-han",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/07/CM508.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Bể hàn thiếc CM-508 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "CM Solder",
      "Mã sản phẩm (ID)": "1043",
      "Chuyên mục": "Bể hàn thiếc",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "QUICK-205",
    "name": "Trạm hàn cao tần QUICK 205 ESD (150W)",
    "sku": "TTPC-0289",
    "brand": "Quick",
    "category": "Thiết bị hàn công nghiệp / Trạm hàn ESD",
    "categorySlug": "thiet-bi-han",
    "origin": "Chính Hãng",
    "image": "/images/products/quick-205.png",
    "images": [
      "/images/products/quick-205.png",
      "/images/products/quick-205.webp"
    ],
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Trạm hàn cao tần QUICK 205 công suất 150W chuyên dụng cho dây chuyền SMT và sản xuất điện tử công nghiệp. Ứng dụng công nghệ gia nhiệt xoáy cao tần (Eddy Current) bù nhiệt tức thì, dải nhiệt 200°C ~ 600°C, khóa nhiệt bảo vệ mật khẩu và chế độ ngủ Auto Sleep đạt chuẩn ESD Safe.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa: Đầy đủ giấy tờ thủ tục, hóa đơn, cam kết bảo vệ dây chuyền lắp ráp điện tử đạt chuẩn xuất khẩu.",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7: Gia nhiệt cao tần tốc độ cao, khả năng bù nhiệt tức thì khi tiếp xúc mối hàn lớn/mối hàn không chì (Lead-free).",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc: Hỗ trợ kiểm tra điện áp rò/nối đất định kỳ, sẵn linh kiện thay thế (đầu tip, sensor nhiệt).",
      "Kiểm soát nhiệt chuẩn xác & Khóa nhiệt an toàn: Hỗ trợ khóa thông số cài đặt bằng mật khẩu, tránh công nhân tự ý thay đổi dải nhiệt trên dây chuyền.",
      "Chế độ ngủ thông minh (Auto Sleep / Auto Power-off): Tự động hạ nhiệt khi đặt tay hàn vào giá đỡ, kéo dài tuổi thọ đầu mút hàn và tiết kiệm điện năng."
    ],
    "features": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa: Đầy đủ giấy tờ thủ tục, hóa đơn, cam kết bảo vệ dây chuyền lắp ráp điện tử đạt chuẩn xuất khẩu.",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7: Gia nhiệt cao tần tốc độ cao, khả năng bù nhiệt tức thì khi tiếp xúc mối hàn lớn/mối hàn không chì (Lead-free).",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc: Hỗ trợ kiểm tra điện áp rò/nối đất định kỳ, sẵn linh kiện thay thế (đầu tip, sensor nhiệt).",
      "Kiểm soát nhiệt chuẩn xác & Khóa nhiệt an toàn: Hỗ trợ khóa thông số cài đặt bằng mật khẩu, tránh công nhân tự ý thay đổi dải nhiệt trên dây chuyền.",
      "Chế độ ngủ thông minh (Auto Sleep / Auto Power-off): Tự động hạ nhiệt khi đặt tay hàn vào giá đỡ, kéo dài tuổi thọ đầu mút hàn và tiết kiệm điện năng."
    ],
    "includedAccessories": [
      "Thân máy trạm hàn QUICK 205 ESD (150W)",
      "Tay hàn cao tần kèm dây chịu nhiệt khóa xoay 5 chân",
      "Mũi hàn cao tần tiêu chuẩn chính hãng",
      "Giá để tay hàn chống tĩnh điện bằng hợp kim đúc",
      "Miếng bọt biển chịu nhiệt làm sạch đầu mũi hàn (Clean Sponge)",
      "Dây nối đất tiếp địa an toàn chống tĩnh điện",
      "Sách hướng dẫn vận hành & Chứng từ chứng nhận chính hãng"
    ],
    "specs": {
      "Hãng sản xuất": "QUICK (Phân phối chính hãng)",
      "Mã sản phẩm (ID)": "QUICK 205",
      "Chuyên mục": "Thiết bị hàn công nghiệp / Trạm hàn ESD",
      "Công suất định mức": "150W",
      "Công nghệ gia nhiệt": "Gia nhiệt cao tần (High-Frequency Eddy Current Heating)",
      "Dải nhiệt độ cài đặt": "200°C ~ 600°C",
      "Độ ổn định nhiệt độ": "±2°C (ở trạng thái không tải)",
      "Điện áp hoạt động": "220V AC / 50Hz",
      "Điện trở nối đất đầu mỏ hàn": "< 2Ω",
      "Điện áp rò đầu mỏ hàn": "< 2mV",
      "Tiêu chuẩn chống tĩnh điện": "ESD Safe (Bảo vệ an toàn linh kiện nhạy cảm)",
      "Xuất xứ": "Chính hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1039",
    "name": "Máy hàn Hakko 936",
    "sku": "TTPC-0320",
    "brand": "Hakko",
    "category": "Máy hàn Hakko",
    "categorySlug": "thiet-bi-han",
    "origin": "Nhật Bản (Japan)",
    "image": "https://protools.com.vn/images/stores/2019/10/07/0-hakko 936.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy hàn Hakko 936 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Hakko",
      "Mã sản phẩm (ID)": "1039",
      "Chuyên mục": "Máy hàn Hakko",
      "Xuất xứ": "Nhật Bản (Japan)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "811",
    "name": "Kính lúp LT-86A",
    "sku": "TTPC-0532",
    "brand": "T&T Vina Industrial",
    "category": "Kính lúp",
    "categorySlug": "camera-kinh-soi-cong-nghiep",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/08/04/z722302975774_e086e5e1885861ad3b9b846928c749e9.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Kính lúp LT-86A chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "811",
      "Chuyên mục": "Kính lúp",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "947",
    "name": "Camera VGA",
    "sku": "PVN9934",
    "brand": "T&T Vina Industrial",
    "category": "Camera",
    "categorySlug": "camera-kinh-soi-cong-nghiep",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/11/25/Electron-Th-K-nh-Zoom-Video-Microscope-Magnifier-FKE-208A-CCD-h-th-ng-camera-v.jpg_640x640.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Camera VGA chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "947",
      "Chuyên mục": "Camera",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "999",
    "name": "Kính hiển vi SM-3TPZ-144-HD2",
    "sku": "PVN7764",
    "brand": "T&T Vina Industrial",
    "category": "Kính hiển vi",
    "categorySlug": "camera-kinh-soi-cong-nghiep",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/12/14/0-stereo-microscope-sm-3t-144-hd2 (1).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Kính hiển vi SM-3TPZ-144-HD2 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "999",
      "Chuyên mục": "Kính hiển vi",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "998",
    "name": "Kính hiển vi SM-3TZZ-144-B",
    "sku": "PVN8625",
    "brand": "T&T Vina Industrial",
    "category": "Kính hiển vi",
    "categorySlug": "camera-kinh-soi-cong-nghiep",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/12/14/0-zoom-stereo-microscope-boom-sm-3tb-144.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Kính hiển vi SM-3TZZ-144-B chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "998",
      "Chuyên mục": "Kính hiển vi",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "997",
    "name": "Kính hiển vi",
    "sku": "TTV-T&T-997",
    "brand": "T&T Vina Industrial",
    "category": "Kính hiển vi",
    "categorySlug": "camera-kinh-soi-cong-nghiep",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/12/14/microscope-sm-1ts-6w-m-6_4_2_1_2.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Kính hiển vi chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "997",
      "Chuyên mục": "Kính hiển vi",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1067",
    "name": "Máy co màng đóng gói sản phẩm",
    "sku": "PVN7215",
    "brand": "T&T Vina Industrial",
    "category": "Thiết bị đóng gói tự động",
    "categorySlug": "thiet-bi-dong-goi-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/z2791846877797_6ca4bf6f39de57ff850c17f613e17669.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy co màng đóng gói sản phẩm chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1067",
      "Chuyên mục": "Thiết bị đóng gói tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1062",
    "name": "Máy đóng dán mép thùng 4 cạnh ngang",
    "sku": "PVN1552",
    "brand": "T&T Vina Industrial",
    "category": "Thiết bị đóng gói tự động",
    "categorySlug": "thiet-bi-dong-goi-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/0-máy đóng thùng 4 cạnh.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy đóng dán mép thùng 4 cạnh ngang chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1062",
      "Chuyên mục": "Thiết bị đóng gói tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1061",
    "name": "Máy đóng dán mép thùng cạnh dọc",
    "sku": "PVN8398",
    "brand": "T&T Vina Industrial",
    "category": "Thiết bị đóng gói tự động",
    "categorySlug": "thiet-bi-dong-goi-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/0-z2791733746366_54ed3ee9a9c3209eda6abd42966d4499.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy đóng dán mép thùng cạnh dọc chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1061",
      "Chuyên mục": "Thiết bị đóng gói tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1060",
    "name": "Máy bóc tách đóng thùng tự động",
    "sku": "TTPC 3837",
    "brand": "T&T Vina Industrial",
    "category": "Thiết bị đóng gói tự động",
    "categorySlug": "thiet-bi-dong-goi-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/2-Máy đóng thùng tự động.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy bóc tách đóng thùng tự động chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1060",
      "Chuyên mục": "Thiết bị đóng gói tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1059",
    "name": "Dây truyền đóng gói khép kín",
    "sku": "PVN6174",
    "brand": "T&T Vina Industrial",
    "category": "Thiết bị đóng gói tự động",
    "categorySlug": "thiet-bi-dong-goi-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/2-Dây truyền đóng gói khép kín.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Dây truyền đóng gói khép kín chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1059",
      "Chuyên mục": "Thiết bị đóng gói tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "801",
    "name": "Hakko 498",
    "sku": "HK-801",
    "brand": "Hakko",
    "category": "Máy kiểm tra chống tĩnh điện",
    "categorySlug": "thiet-bi-han",
    "origin": "Nhật Bản (Japan)",
    "image": "https://protools.com.vn/images/stores/2017/09/22/hakko-498.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Hakko 498 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Hakko",
      "Mã sản phẩm (ID)": "801",
      "Chuyên mục": "Máy kiểm tra chống tĩnh điện",
      "Xuất xứ": "Nhật Bản (Japan)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "804",
    "name": "Hakko FG101",
    "sku": "TTPC-0308",
    "brand": "Hakko",
    "category": "Máy kiểm tra nhiệt độ hàn",
    "categorySlug": "thiet-bi-han",
    "origin": "Nhật Bản (Japan)",
    "image": "https://protools.com.vn/images/stores/2019/10/05/Hakko FG101.png",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Hakko FG101 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Hakko",
      "Mã sản phẩm (ID)": "804",
      "Chuyên mục": "Máy kiểm tra nhiệt độ hàn",
      "Xuất xứ": "Nhật Bản (Japan)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "996",
    "name": "Máy đo lực HP-10",
    "sku": "TTPC-0314",
    "brand": "T&T Vina Industrial",
    "category": "Máy đo lực",
    "categorySlug": "thiet-bi-kiem-tra",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/05/HP-10.png",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy đo lực HP-10 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "996",
      "Chuyên mục": "Máy đo lực",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1031",
    "name": "Máy đo nhiệt độ Quick 191AD",
    "sku": "PVN7871",
    "brand": "Quick",
    "category": "Máy kiểm tra nhiệt độ hàn",
    "categorySlug": "thiet-bi-han",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/12/27/Quick191ad-Large.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy đo nhiệt độ Quick 191AD chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Quick",
      "Mã sản phẩm (ID)": "1031",
      "Chuyên mục": "Máy kiểm tra nhiệt độ hàn",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1030",
    "name": "Máy đo nhiệt độ Quick 196",
    "sku": "TTV-QUI-1030",
    "brand": "Quick",
    "category": "Máy kiểm tra nhiệt độ hàn",
    "categorySlug": "thiet-bi-han",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/12/27/HTB1wMR0KXXXXXXoXpXXq6xXFXXXA.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy đo nhiệt độ Quick 196 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Quick",
      "Mã sản phẩm (ID)": "1030",
      "Chuyên mục": "Máy kiểm tra nhiệt độ hàn",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1073",
    "name": "EVOCHAIN® MAX MP 420 (42mm)",
    "sku": "MP-1073",
    "brand": "Murrplastik",
    "category": "Energy chains",
    "categorySlug": "murrplastik",
    "origin": "Đức (Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/13/1-image%20(3).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "EVOCHAIN® MAX MP 420 (42mm) chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1073",
      "Chuyên mục": "Energy chains",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1072",
    "name": "EVOCHAIN® MAX MP 800 (80mm)",
    "sku": "MP-1072",
    "brand": "Murrplastik",
    "category": "Energy chains",
    "categorySlug": "murrplastik",
    "origin": "Đức (Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/14/image%20(2)%20(1).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "EVOCHAIN® MAX MP 800 (80mm) chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1072",
      "Chuyên mục": "Energy chains",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1071",
    "name": "EVOCHAIN® MAX MP 560 (56mm)",
    "sku": "MP-1071",
    "brand": "Murrplastik",
    "category": "Energy chains",
    "categorySlug": "murrplastik",
    "origin": "Đức (Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/14/image%20(1)%20(2).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "EVOCHAIN® MAX MP 560 (56mm) chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1071",
      "Chuyên mục": "Energy chains",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1037",
    "name": "Máy cắt băng dính RT-3700",
    "sku": "PVN5066",
    "brand": "Zcut Automation",
    "category": "Máy cắt băng dính tự động",
    "categorySlug": "may-cat-bang-dinh-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/05/RT3700.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy cắt băng dính RT-3700 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Zcut Automation",
      "Mã sản phẩm (ID)": "1037",
      "Chuyên mục": "Máy cắt băng dính tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1036",
    "name": "Máy cắt băng dính Zcut 9",
    "sku": "PVN1956",
    "brand": "Zcut Automation",
    "category": "Máy cắt băng dính tự động",
    "categorySlug": "may-cat-bang-dinh-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/05/Zcut 9.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy cắt băng dính Zcut 9 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Zcut Automation",
      "Mã sản phẩm (ID)": "1036",
      "Chuyên mục": "Máy cắt băng dính tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1035",
    "name": "Máy cắt băng dính Zcut 2",
    "sku": "TTPC-0310",
    "brand": "Zcut Automation",
    "category": "Máy cắt băng dính tự động",
    "categorySlug": "may-cat-bang-dinh-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/05/Zcut 2.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy cắt băng dính Zcut 2 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Zcut Automation",
      "Mã sản phẩm (ID)": "1035",
      "Chuyên mục": "Máy cắt băng dính tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1034",
    "name": "Máy cắt băng dính M1000S",
    "sku": "TTPC-0303",
    "brand": "Zcut Automation",
    "category": "Máy cắt băng dính tự động",
    "categorySlug": "may-cat-bang-dinh-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/05/M1000S.png",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy cắt băng dính M1000S chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Zcut Automation",
      "Mã sản phẩm (ID)": "1034",
      "Chuyên mục": "Máy cắt băng dính tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1033",
    "name": "Máy cắt băng dính M1000",
    "sku": "TTPC-0302",
    "brand": "Zcut Automation",
    "category": "Máy cắt băng dính tự động",
    "categorySlug": "may-cat-bang-dinh-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/05/M1000.png",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy cắt băng dính M1000 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Zcut Automation",
      "Mã sản phẩm (ID)": "1033",
      "Chuyên mục": "Máy cắt băng dính tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1066",
    "name": "Robot bắt vít tự động 6 trục",
    "sku": "TTPC-07030",
    "brand": "T&T Vina Industrial",
    "category": "Robot bắt vít tự động",
    "categorySlug": "may-bat-vit-nha-vit",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/z2652052179913_debbf040c69e55470229265dade811da.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Robot bắt vít tự động 6 trục chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1066",
      "Chuyên mục": "Robot bắt vít tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1053",
    "name": "Robot bắt vít tự động",
    "sku": "PVN6627",
    "brand": "T&T Vina Industrial",
    "category": "Robot bắt vít tự động",
    "categorySlug": "may-bat-vit-nha-vit",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2021/09/25/robot bắt vít.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Robot bắt vít tự động chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1053",
      "Chuyên mục": "Robot bắt vít tự động",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1042",
    "name": "Nguồn máy bắt vít Hios CLT-50",
    "sku": "TTPC-0422",
    "brand": "HIOS",
    "category": "Máy bắt vít",
    "categorySlug": "may-bat-vit-nha-vit",
    "origin": "Nhật Bản (Japan)",
    "image": "https://protools.com.vn/images/stores/2019/10/07/CLT-50.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Nguồn máy bắt vít Hios CLT-50 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "HIOS",
      "Mã sản phẩm (ID)": "1042",
      "Chuyên mục": "Máy bắt vít",
      "Xuất xứ": "Nhật Bản (Japan)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1041",
    "name": "Máy bắt vít Hios CL-4000",
    "sku": "PVN5224",
    "brand": "HIOS",
    "category": "Máy bắt vít",
    "categorySlug": "may-bat-vit-nha-vit",
    "origin": "Nhật Bản (Japan)",
    "image": "https://protools.com.vn/images/stores/2019/10/07/0-CL-4000.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy bắt vít Hios CL-4000 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "HIOS",
      "Mã sản phẩm (ID)": "1041",
      "Chuyên mục": "Máy bắt vít",
      "Xuất xứ": "Nhật Bản (Japan)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1040",
    "name": "Máy bắt vít Hios CL-3000",
    "sku": "TTPC-0424",
    "brand": "HIOS",
    "category": "Máy bắt vít",
    "categorySlug": "may-bat-vit-nha-vit",
    "origin": "Nhật Bản (Japan)",
    "image": "https://protools.com.vn/images/stores/2019/10/07/0-CL-3000.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy bắt vít Hios CL-3000 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "HIOS",
      "Mã sản phẩm (ID)": "1040",
      "Chuyên mục": "Máy bắt vít",
      "Xuất xứ": "Nhật Bản (Japan)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "974",
    "name": "Nhíp SA Series",
    "sku": "TTPC-0446",
    "brand": "T&T Vina Industrial",
    "category": "Nhíp SA Series",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/09/nhíp.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Nhíp SA Series chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "974",
      "Chuyên mục": "Nhíp SA Series",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "973",
    "name": "Nhíp Aaa Series",
    "sku": "PVN9736",
    "brand": "T&T Vina Industrial",
    "category": "Nhíp gắp sản phẩm",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/08/18/TB29TGIXA7myKJjSZFgXXcT9XXa_!!2864331523.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Nhíp Aaa Series chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "973",
      "Chuyên mục": "Nhíp gắp sản phẩm",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "928",
    "name": "Nhíp ST Series",
    "sku": "TTPC-0447",
    "brand": "T&T Vina Industrial",
    "category": "Nhíp ST Series",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/09/nhíp ST.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Nhíp ST Series chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "928",
      "Chuyên mục": "Nhíp ST Series",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "927",
    "name": "Nhíp ESD",
    "sku": "TTPC-0435",
    "brand": "T&T Vina Industrial",
    "category": "Nhíp ESD",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/09/nhip ESD.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Nhíp ESD chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "927",
      "Chuyên mục": "Nhíp ESD",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "926",
    "name": "Nhíp nhựa 93302-93308",
    "sku": "TTPC-0456",
    "brand": "T&T Vina Industrial",
    "category": "Nhíp nhựa",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/09/0-nhíp nhựa.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Nhíp nhựa 93302-93308 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "926",
      "Chuyên mục": "Nhíp nhựa",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1048",
    "name": "Quạt thổi Ion SL-001",
    "sku": "PVN1561",
    "brand": "Dr. Schneider",
    "category": "Quạt thổi ion",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/09/SL-001.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Quạt thổi Ion SL-001 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Dr. Schneider",
      "Mã sản phẩm (ID)": "1048",
      "Chuyên mục": "Quạt thổi ion",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "938",
    "name": "Quạt thổi Ion  SL-002",
    "sku": "PVN10448",
    "brand": "Dr. Schneider",
    "category": "Quạt thổi ion",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/09/SL-002.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Quạt thổi Ion  SL-002 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Dr. Schneider",
      "Mã sản phẩm (ID)": "938",
      "Chuyên mục": "Quạt thổi ion",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "936",
    "name": "Quạt thổi Ion SBL_30w",
    "sku": "TTV-DR.-936",
    "brand": "Dr. Schneider",
    "category": "Quạt thổi ion",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2016/12/07/SBL_30w_(1).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Quạt thổi Ion SBL_30w chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Dr. Schneider",
      "Mã sản phẩm (ID)": "936",
      "Chuyên mục": "Quạt thổi ion",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "935",
    "name": "Quạt thổi Ion BK 5600",
    "sku": "TTV-DR.-935",
    "brand": "Dr. Schneider",
    "category": "Quạt thổi ion",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/08/17/1595565004_28393935.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Quạt thổi Ion BK 5600 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Dr. Schneider",
      "Mã sản phẩm (ID)": "935",
      "Chuyên mục": "Quạt thổi ion",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "934",
    "name": "Quạt thổi Ion SP-600",
    "sku": "TTPC 22354",
    "brand": "Dr. Schneider",
    "category": "Quạt thổi ion",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/09/SP-600.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Quạt thổi Ion SP-600 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Dr. Schneider",
      "Mã sản phẩm (ID)": "934",
      "Chuyên mục": "Quạt thổi ion",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1047",
    "name": "Máy tách tem nhãn AL- 505 LR",
    "sku": "TTV-T&T-1047",
    "brand": "T&T Vina Industrial",
    "category": "Máy tách tem nhãn",
    "categorySlug": "may-cat-bang-dinh-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/07/AL-505LR.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy tách tem nhãn AL- 505 LR chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1047",
      "Chuyên mục": "Máy tách tem nhãn",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1046",
    "name": "Máy tách tem nhãn FTR-118C",
    "sku": "TTV-T&T-1046",
    "brand": "T&T Vina Industrial",
    "category": "Máy tách tem nhãn",
    "categorySlug": "may-cat-bang-dinh-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/07/FTR-118C.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy tách tem nhãn FTR-118C chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1046",
      "Chuyên mục": "Máy tách tem nhãn",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1045",
    "name": "Máy tách tem nhãn 1150D",
    "sku": "TTPC 0107",
    "brand": "T&T Vina Industrial",
    "category": "Máy tách tem nhãn",
    "categorySlug": "may-cat-bang-dinh-tu-dong",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/07/1150D.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Máy tách tem nhãn 1150D chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1045",
      "Chuyên mục": "Máy tách tem nhãn",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1023",
    "name": "Dây tiếp đất chống tĩnh điện",
    "sku": "TTPC-0658",
    "brand": "T&T Vina Industrial",
    "category": "Dung cụ chống tĩnh điện",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/12/dây tiếp đất.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Dây tiếp đất chống tĩnh điện chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1023",
      "Chuyên mục": "Dung cụ chống tĩnh điện",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "943",
    "name": "Dây chống tĩnh điện",
    "sku": "TTPC 2354",
    "brand": "T&T Vina Industrial",
    "category": "Dung cụ chống tĩnh điện",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2016/11/05/Day tiep dat.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Dây chống tĩnh điện chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "943",
      "Chuyên mục": "Dung cụ chống tĩnh điện",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "897",
    "name": "Vòng đeo chân chống tĩnh điện",
    "sku": "TTPC-0512",
    "brand": "T&T Vina Industrial",
    "category": "Dung cụ chống tĩnh điện",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2019/10/12/vòng đeo chân.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Vòng đeo chân chống tĩnh điện chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "897",
      "Chuyên mục": "Dung cụ chống tĩnh điện",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "942",
    "name": "Ổ cắm tiếp đất",
    "sku": "TTPC-0470",
    "brand": "T&T Vina Industrial",
    "category": "Dung cụ chống tĩnh điện",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2016/12/07/dây tiếp đất ổ cắm.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Ổ cắm tiếp đất chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "942",
      "Chuyên mục": "Dung cụ chống tĩnh điện",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "895",
    "name": "Vòng đeo tay chống tĩnh điện",
    "sku": "TTPC-0513",
    "brand": "T&T Vina Industrial",
    "category": "Dung cụ chống tĩnh điện",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/08/04/z722310551625_45d31378a84e02d4ccebea998ad6a5f1.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Vòng đeo tay chống tĩnh điện chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "895",
      "Chuyên mục": "Dung cụ chống tĩnh điện",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1052",
    "name": "RELAY SAMWON R4T-16P-S",
    "sku": "PVN10052",
    "brand": "Samwon",
    "category": "Thiết bị tự động hóa",
    "categorySlug": "thiet-bi-tu-dong-hoa",
    "origin": "Hàn Quốc (Korea)",
    "image": "https://protools.com.vn/images/stores/2019/10/12/0-R4T-16P-S.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "RELAY SAMWON R4T-16P-S chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Samwon",
      "Mã sản phẩm (ID)": "1052",
      "Chuyên mục": "Thiết bị tự động hóa",
      "Xuất xứ": "Hàn Quốc (Korea)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1051",
    "name": "Cầu đấu XTB-20H",
    "sku": "PVN6277",
    "brand": "Samwon",
    "category": "Thiết bị tự động hóa",
    "categorySlug": "thiet-bi-tu-dong-hoa",
    "origin": "Hàn Quốc (Korea)",
    "image": "https://protools.com.vn/images/stores/2019/10/12/0-XTB-20H.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Cầu đấu XTB-20H chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Samwon",
      "Mã sản phẩm (ID)": "1051",
      "Chuyên mục": "Thiết bị tự động hóa",
      "Xuất xứ": "Hàn Quốc (Korea)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1050",
    "name": "Dây cable C20HH-10SL-2",
    "sku": "PVN6834",
    "brand": "Samwon",
    "category": "Thiết bị tự động hóa",
    "categorySlug": "thiet-bi-tu-dong-hoa",
    "origin": "Hàn Quốc (Korea)",
    "image": "https://protools.com.vn/images/stores/2019/10/12/0-C20HH-10SL-2.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Dây cable C20HH-10SL-2 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Samwon",
      "Mã sản phẩm (ID)": "1050",
      "Chuyên mục": "Thiết bị tự động hóa",
      "Xuất xứ": "Hàn Quốc (Korea)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1049",
    "name": "CẦU ĐẤU XTB-COM40",
    "sku": "PVN5440",
    "brand": "Samwon",
    "category": "Thiết bị tự động hóa",
    "categorySlug": "thiet-bi-tu-dong-hoa",
    "origin": "Hàn Quốc (Korea)",
    "image": "https://protools.com.vn/images/stores/2019/10/09/XTB.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "CẦU ĐẤU XTB-COM40 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Samwon",
      "Mã sản phẩm (ID)": "1049",
      "Chuyên mục": "Thiết bị tự động hóa",
      "Xuất xứ": "Hàn Quốc (Korea)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1068",
    "name": "Dây chun, dây thun",
    "sku": "PVN4637",
    "brand": "T&T Vina Industrial",
    "category": "Thiết bị phụ trợ khác",
    "categorySlug": "thiet-bi-tu-dong-hoa",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2023/11/16/Dây chun.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Dây chun, dây thun chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1068",
      "Chuyên mục": "Thiết bị phụ trợ khác",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1027",
    "name": "Ống hút mùi - hút khói",
    "sku": "PVN6631",
    "brand": "T&T Vina Industrial",
    "category": "Thiết bị phụ trợ khác",
    "categorySlug": "thiet-bi-tu-dong-hoa",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/12/25/TB136oyKVXXXXaJXXXXXXXXXXXX_!!0-item_pic.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Ống hút mùi - hút khói chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1027",
      "Chuyên mục": "Thiết bị phụ trợ khác",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1024",
    "name": "Khăn lau phòng sạch",
    "sku": "PVN8044",
    "brand": "T&T Vina Industrial",
    "category": "Vật tư Chống Tĩnh Điện & Phòng Sạch (ESD)",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng",
    "image": "/images/products/sapo/PVN8044.webp",
    "images": [
      "/images/products/sapo/PVN8044.webp"
    ],
    "stock": 500,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "unit": "Túi",
    "shortDesc": "Khăn lau phòng sạch chuyên dụng chuẩn Class 10 – Class 1000 cho nhà máy lắp ráp SMT, quang học và vi mạch điện tử. Tùy chọn 2 dòng chất liệu cao cấp: Microfiber siêu mịn chống xước và 100% Polyester dệt kép bền dai.",
    "highlights": [
      "Đạt tiêu chuẩn phòng sạch Cleanroom Class 10 – Class 1000 (ISO Class 4 – 6)",
      "Cắt viền công nghệ Laser nhiệt & Siêu âm ngăn ngừa tối đa phát sinh tưa xơ sợi",
      "Độ phát sinh hạt bụi và hàm lượng ion cực thấp, kháng cồn IPA và dung môi mạnh",
      "Đóng gói 2 lớp túi hút chân không phòng sạch, sẵn hàng số lượng lớn tại kho Hà Nội & Hưng Yên"
    ],
    "variantLabel": "Phân loại chất liệu",
    "variants": [
      {
        "id": "microfiber",
        "name": "Loại Microfiber",
        "sku": "PVN8044-MF",
        "badge": "Sợi siêu mịn - Chống xước",
        "shortDesc": "Khăn lau phòng sạch Microfiber cấu tạo sợi siêu mịn (80% Polyester + 20% Polyamide), hấp thụ nước và cồn IPA gấp 5 lần trọng lượng khăn, chuyên lau bề mặt nhạy cảm, màn hình LCD/OLED, chip bán dẫn và thấu kính quang học không để lại vết xước.",
        "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã SKU": "PVN8044-MF",
          "Phân loại chất liệu": "Microfiber (80% Polyester + 20% Polyamide / Nylon)",
          "Cấu trúc sợi": "Sợi siêu mảnh dạng nêm bẫy bụi vi mô & dầu mỡ",
          "Cấp độ phòng sạch": "Class 10 – Class 1000 (ISO Class 4 – 6)",
          "Kỹ thuật cắt mép": "Cắt Laser / Siêu âm (Ultrasonic Sealed Edge)",
          "Kích thước tiêu chuẩn": "9\" x 9\" (22.5cm x 22.5cm)",
          "Khả năng hấp thụ chất lỏng": "> 450 ml/m² (Hấp thụ nước & cồn IPA gấp 5 lần trọng lượng)",
          "Độ giải phóng hạt bụi": "Cực thấp (LPC ≤ 600 counts/m² đối với hạt ≥ 0.5µm)",
          "Độ bền dung môi": "Không phản ứng với cồn IPA, Ethanol, Acetone",
          "Quy cách đóng gói": "100 tờ/túi (Đóng gói 2 lớp hút chân không Cleanroom)",
          "Ứng dụng khuyên dùng": "Lau màn hình cảm ứng, thấu kính camera, chip bán dẫn, cảm biến quang học",
          "Tình trạng kho": "Sẵn hàng tại Kho Hà Nội & Hưng Yên"
        },
        "highlights": [
          "Sợi Microfiber siêu mềm mịn, hoàn toàn không gây trầy xước bề mặt kính & quang học",
          "Hấp thụ dầu mỡ và dung môi IPA cực nhanh, gom giữ hạt bụi vi mô vào khe sợi",
          "Viền hàn siêu âm 4 cạnh ngăn chặn tuyệt đối tình trạng rơi rụng xơ sợi",
          "Phù hợp cho phòng sạch Class 10 - Class 1000 nhà máy SMT và sản xuất màn hình điện tử"
        ],
        "price": "Liên hệ"
      },
      {
        "id": "polyester",
        "name": "Loại Polyester",
        "sku": "PVN8044-PE",
        "badge": "100% Sợi dệt kép - Bền dai",
        "shortDesc": "Khăn lau phòng sạch 100% Polyester dệt kép liên tục (Double knit continuous filament), độ dai cơ học cao, chống mài mòn, chịu hóa chất mạnh, chuyên vệ sinh khuôn in thiếc SMT, bàn thao tác và dây chuyền lắp ráp.",
        "specs": {
          "Hãng sản xuất": "T&T Vina Industrial",
          "Mã SKU": "PVN8044-PE",
          "Phân loại chất liệu": "100% Continuous Filament Polyester",
          "Cấu trúc dệt": "Dệt kim sợi kép liên tục (Double Knit Interlock)",
          "Cấp độ phòng sạch": "Class 100 – Class 1000 (ISO Class 5 – 6)",
          "Kỹ thuật cắt mép": "Cắt nhiệt Laser 4 cạnh (Laser Sealed Border)",
          "Kích thước tiêu chuẩn": "9\" x 9\" (22.5cm x 22.5cm)",
          "Trọng lượng định lượng": "110 – 140 g/m²",
          "Khả năng chịu lực kéo": "Độ dai cơ học cao, chịu ma sát mạnh không xơ rách",
          "Độ bền hóa chất": "Chịu cồn công nghiệp, IPA, MEK, Acetone, dầu máy",
          "Độ giải phóng hạt bụi": "Mức độ cực thấp, không chứa silicon và tạp chất ion",
          "Quy cách đóng gói": "150 tờ/túi (Đóng gói 2 lớp phòng sạch tiệt trùng)",
          "Ứng dụng khuyên dùng": "Lau khuôn in Stencil SMT, gạt kem hàn, vệ sinh máy móc & bàn thao tác",
          "Tình trạng kho": "Sẵn hàng tại Kho Hà Nội & Hưng Yên"
        },
        "highlights": [
          "100% Sợi Polyester dệt kép liên tục, độ bền cơ học cao, không bị xơ rách khi cọ sát mạnh",
          "Cắt nhiệt Laser phong kín 4 viền giúp mép khăn không bị tưa khi lau chùi",
          "Kháng dung môi công nghiệp và hóa chất tẩy rửa bản mạch chuyên dụng",
          "Lựa chọn kinh tế tối ưu cho dây chuyền SMT, gạt thiếc hàn và vệ sinh thiết bị phòng sạch"
        ],
        "price": "Liên hệ"
      }
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã SKU": "PVN8044",
      "Phân loại chất liệu": "Tùy chọn: Microfiber (80/20) hoặc 100% Polyester",
      "Cấp độ phòng sạch": "Class 10 – Class 1000 (ISO Class 4 – 6)",
      "Kích thước tiêu chuẩn": "9\" x 9\" (22.5cm x 22.5cm)",
      "Kỹ thuật xử lý viền": "Cắt viền Laser nhiệt & Cắt siêu âm (Ultrasonic seal)",
      "Đóng gói": "Túi hút chân không 2 lớp (100 - 150 tờ/túi)",
      "Tình trạng kho": "Sẵn hàng tại Kho Hà Nội & Hưng Yên"
    },
    "tags": ""
  },
  {
    "id": "92-600",
    "name": "Găng tay nitrile xanh Ansell TouchNTuff® 92-600",
    "sku": "92-600",
    "brand": "Ansell",
    "category": "Vật tư Chống Tĩnh Điện & Phòng Sạch (ESD)",
    "categorySlug": "dung-cu-chong-tinh-dien",
    "origin": "Chính Hãng Ansell (Thái Lan / Malaysia)",
    "image": "/images/products/touchntuff-92-600.webp",
    "images": [
      "/images/products/touchntuff-92-600.webp",
      "/images/products/touchntuff-92-600.png"
    ],
    "stock": 1000,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "unit": "Hộp (100 chiếc)",
    "shortDesc": "Găng tay bảo hộ nitrile dùng một lần hàng đầu thế giới Ansell TouchNTuff® 92-600. Công nghệ độc quyền TNT™ kháng văng bắn hóa chất nguy hiểm, 100% Nitrile không bột, chống tĩnh điện ESD, độ bền chống đâm thủng vượt trội gấp 4 lần so với găng cao su tự nhiên.",
    "highlights": [
      "Công nghệ độc quyền Ansell TNT™ Chemical Splash Resistance bảo vệ chống văng bắn nhiều loại hóa chất",
      "Chất liệu 100% Nitrile cao cấp, không bột (Powder-Free), không silicon, chống dị ứng da Latex-Free",
      "Độ bền chống đâm thủng vượt trội gấp 4 lần găng cao su tự nhiên và gấp 3 lần găng neoprene",
      "Đầu ngón tay tạo nhám (Textured fingers) bám dính chắc chắn khi thao tác linh kiện và dung môi trơn ướt",
      "Đạt chuẩn quốc tế EN ISO 374-1 Type B (JKPT), EN ISO 374-5 (Virus), EN 1149 (Antistatic), FDA 21 CFR 177.2600"
    ],
    "variantLabel": "Kích cỡ găng tay (Size)",
    "variants": [
      {
        "id": "size-s",
        "name": "Size S (6.5 – 7.0)",
        "sku": "92-600-S",
        "badge": "Chiều dài 240mm - Dày 0.12mm",
        "price": "Liên hệ"
      },
      {
        "id": "size-m",
        "name": "Size M (7.5 – 8.0)",
        "sku": "92-600-M",
        "badge": "Kích cỡ thông dụng nhất",
        "price": "Liên hệ"
      },
      {
        "id": "size-l",
        "name": "Size L (8.5 – 9.0)",
        "sku": "92-600-L",
        "badge": "Chiều dài 240mm - Dày 0.12mm",
        "price": "Liên hệ"
      },
      {
        "id": "size-xl",
        "name": "Size XL (9.5 – 10.0)",
        "sku": "92-600-XL",
        "badge": "Chiều dài 240mm - Dày 0.12mm",
        "price": "Liên hệ"
      }
    ],
    "specs": {
      "Hãng sản xuất": "Ansell (Thương hiệu bảo hộ lao động số 1 thế giới)",
      "Model / Dòng sản phẩm": "TouchNTuff® 92-600",
      "Mã SKU": "92-600",
      "Chất liệu": "100% Nitrile cao cấp (Không chứa protein cao su tự nhiên - Latex Free)",
      "Màu sắc": "Xanh lục đặc trưng (Green)",
      "Bề mặt tiếp xúc": "Nhám đầu ngón tay (Textured Fingers)",
      "Độ dày lòng bàn tay": "0.12 mm (5.0 mil)",
      "Độ dày ngón tay": "0.14 mm (5.5 mil)",
      "Chiều dài găng": "240 mm (9.5 inch)",
      "Kiểu cổ tay": "Se viền tròn (Beaded cuff)",
      "Đặc tính bột": "Không bột (Powder-Free), không silicone",
      "Tiêu chuẩn chống hóa chất": "EN ISO 374-1:2016 Type B (JKPT)",
      "Tiêu chuẩn chống vi sinh vật": "EN ISO 374-5:2016 (Bảo vệ chống Virus / Vi khuẩn)",
      "Tiêu chuẩn chống tĩnh điện": "EN 1149-1/2/3 (Antistatic ESD Safe)",
      "Tiêu chuẩn tiếp xúc thực phẩm": "FDA 21 CFR 177.2600 & European Food Contact",
      "Chỉ số chất lượng (AQL)": "1.5 (Chuẩn kiểm định lỗ kim y tế & công nghiệp)",
      "Quy cách đóng gói": "100 chiếc/hộp, 10 hộp/thùng carton (1.000 chiếc/thùng)",
      "Ứng dụng tiêu biểu": "Sản xuất SMT, bán dẫn, pha chế hóa chất, phòng lab, bảo trì cơ khí chính xác, chế biến thực phẩm",
      "Tình trạng kho": "Sẵn hàng tại kho Hà Nội & Hưng Yên"
    },
    "features": [
      "Kháng hóa chất vượt trội: Bảo vệ an toàn trước sự văng bắn ngẫu nhiên của các dung môi, bazơ và axit loãng.",
      "Cảm giác xúc giác tuyệt vời: Mềm dẻo và ôm sát bàn tay, giảm mỏi cơ khi thao tác liên tục trong ca làm việc dài.",
      "Đầu ngón tay tạo nhám: Thao tác linh hoạt, cầm nắm chính xác các linh kiện điện tử nhỏ và dụng cụ dính dầu mỡ.",
      "An toàn cho làn da: Không chứa protein mủ cao su, loại trừ nguy cơ dị ứng da Type I cho người sử dụng.",
      "Độ tinh sạch cao: Không chứa silicone và không bột, loại trừ rủi ro gây nhiễm bẩn lên bề mặt sản phẩm và phòng sạch."
    ],
    "applications": [
      {
        "name": "Điện tử & Bán dẫn SMT",
        "desc": "Thao tác gắn chip, gắp linh kiện nhạy cảm, lắp ráp thiết bị điện tử chính xác."
      },
      {
        "name": "Phòng thí nghiệm & Pha chế",
        "desc": "Pha chế dung môi, kiểm nghiệm mẫu hóa học, phân tích sinh học và nghiên cứu dược phẩm."
      },
      {
        "name": "Chế biến Thực phẩm (F&B)",
        "desc": "Đạt chuẩn FDA tiếp xúc an toàn với mọi loại thực phẩm tươi sống và chế biến."
      },
      {
        "name": "Bảo dưỡng Cơ khí & Ô tô",
        "desc": "Lắp ráp động cơ, lau chùi chi tiết máy dính dầu nhờn và chất tẩy rửa cơ khí."
      }
    ],
    "tags": ""
  },
  {
    "id": "1016",
    "name": "Lọ đựng cồn",
    "sku": "TTPC-0701",
    "brand": "T&T Vina Industrial",
    "category": "Thiết bị phụ trợ khác",
    "categorySlug": "thiet-bi-tu-dong-hoa",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/12/20/2016053152371661.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Lọ đựng cồn chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1016",
      "Chuyên mục": "Thiết bị phụ trợ khác",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1000",
    "name": "Bộ máy khoan mài mini",
    "sku": "PVN8199",
    "brand": "T&T Vina Industrial",
    "category": "Thiết bị phụ trợ khác",
    "categorySlug": "thiet-bi-tu-dong-hoa",
    "origin": "Chính Hãng",
    "image": "https://protools.com.vn/images/stores/2017/12/14/2115_b____m__y_khoan_m__i_kh___c___a_n__ng_100_m__n_tpc_8258_4_.jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Bộ máy khoan mài mini chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "T&T Vina Industrial",
      "Mã sản phẩm (ID)": "1000",
      "Chuyên mục": "Thiết bị phụ trợ khác",
      "Xuất xứ": "Chính Hãng",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1078",
    "name": "Hệ Thống Thu Hồi Lực Kéo Ống Luồn Cáp Robot Murrplastik FHS / EWX Feedback System (20N)",
    "sku": "MP-1078",
    "brand": "Murrplastik",
    "category": "Phụ kiện & Hệ thống giá đỡ FHS",
    "categorySlug": "phu-kien-fhs",
    "origin": "Đức (Germany)",
    "image": "/images/products/murr/studio/murr_83692722_studio.webp",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Hệ thống hồi lưu lò xo kéo căng tự động cho ống luồn cáp robot Murrplastik EWX 21 / EWX 29 với lực kéo 20N. Giúp bù trừ độ võng của ống dẫn khi cánh tay robot vươn dài và tự động thu hồi khi co về.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1078",
      "Chuyên mục": "FHS components (Các thành phần FHS)",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "images": [
      "/images/products/murr/studio/murr_83692722_studio.webp",
      "/images/products/murr/drawings/murr_retraction-system-set-185901_2d.webp",
      "/images/products/murr/warehouse/murr_83692722_real.webp",
      "/images/products/murr/warehouse/murr_83692724_real.webp"
    ],
    "variants": [
      {
        "id": "83692722",
        "name": "feedback system EWX 21 - 20N",
        "sku": "83692722",
        "price": "4.190.000 đ",
        "specs": {
          "Quy cách ống": "EWX 21",
          "Lực kéo căng": "20N",
          "Ứng dụng": "Robot cỡ nhỏ / Cobot"
        },
        "image": "/images/products/murr/studio/murr_83692722_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83692722_studio.webp",
          "/images/products/murr/warehouse/murr_83692722_real.webp"
        ]
      },
      {
        "id": "83692724",
        "name": "feedback system EWX 29 - 20N",
        "sku": "83692724",
        "price": "4.767.000 đ",
        "specs": {
          "Quy cách ống": "EWX 29",
          "Lực kéo căng": "20N",
          "Ứng dụng": "Robot công nghiệp"
        },
        "image": "/images/products/murr/studio/murr_83692724_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83692724_studio.webp",
          "/images/products/murr/warehouse/murr_83692724_real.webp"
        ]
      }
    ],
    "variantLabel": "Kích cỡ ống / Lực kéo",
    "tags": ""
  },
  {
    "id": "1077",
    "name": "Robotics kit UR (Bộ dụng cụ robot UR)",
    "sku": "MP-1077",
    "brand": "Murrplastik",
    "category": "FHS Robotics Kits (Bộ dụng cụ robot FHS)",
    "categorySlug": "murrplastik",
    "origin": "Đức (Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/14/1-image%20(4).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Robotics kit UR (Bộ dụng cụ robot UR) chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1077",
      "Chuyên mục": "FHS Robotics Kits (Bộ dụng cụ robot FHS)",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1076",
    "name": "FHS-UHE support bracket (Giá đỡ FHS-UHE)",
    "sku": "MP-1076",
    "brand": "Murrplastik",
    "category": "FHS components (Các thành phần FHS)",
    "categorySlug": "murrplastik",
    "origin": "Đức (Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/14/0-image%20(8).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "FHS-UHE support bracket (Giá đỡ FHS-UHE) chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1076",
      "Chuyên mục": "FHS components (Các thành phần FHS)",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1075",
    "name": "FHS-C support bracket (Giá đỡ FHS-C)",
    "sku": "MP-1075",
    "brand": "Murrplastik",
    "category": "FHS components (Các thành phần FHS)",
    "categorySlug": "murrplastik",
    "origin": "Đức (Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/14/0-image%20(6).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "FHS-C support bracket (Giá đỡ FHS-C) chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1075",
      "Chuyên mục": "FHS components (Các thành phần FHS)",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1074",
    "name": "FHS-SH support bracket (Giá đỡ FHS-SH)",
    "sku": "MP-1074",
    "brand": "Murrplastik",
    "category": "FHS components (Các thành phần FHS)",
    "categorySlug": "murrplastik",
    "origin": "Đức (Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/14/image%20(3).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "FHS-SH support bracket (Giá đỡ FHS-SH) chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1074",
      "Chuyên mục": "FHS components (Các thành phần FHS)",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "1069",
    "name": "Hệ thống laser mp-LM 1",
    "sku": "MP-1069",
    "brand": "Murrplastik",
    "category": "Labeling",
    "categorySlug": "murrplastik",
    "origin": "Đức (Germany)",
    "image": "https://protools.com.vn/images/stores/2025/10/11/0-image%20(1).jpg",
    "stock": 50,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội & Hưng Yên",
    "price": "Liên hệ Báo giá",
    "shortDesc": "Hệ thống laser mp-LM 1 chính hãng phân phối bởi T&T Vina Industrial Co., Ltd, đáp ứng tiêu chuẩn nhà máy lắp ráp & SMT.",
    "highlights": [
      "100% Chính hãng, có đầy đủ chứng từ hàng hóa",
      "Độ bền cao, hoạt động ổn định trong dây chuyền sản xuất công nghiệp 24/7",
      "Hỗ trợ kỹ thuật lắp đặt và giao hàng nhanh tại các KCN trên toàn quốc"
    ],
    "specs": {
      "Hãng sản xuất": "Murrplastik",
      "Mã sản phẩm (ID)": "1069",
      "Chuyên mục": "Labeling",
      "Xuất xứ": "Đức (Germany)",
      "Tình trạng": "Sẵn hàng tại kho"
    },
    "tags": ""
  },
  {
    "id": "MP-FAM-PRSV",
    "name": "Vòng Đệm Bảo Vệ Chống Mài Mòn Ống Robot Murrplastik PR/SV Jumbo (P70)",
    "sku": "MP-PRSV-SERIES",
    "brand": "Murrplastik",
    "category": "Ống luồn bảo vệ cáp (Conduit)",
    "categorySlug": "ong-luon-bao-ve-cap",
    "origin": "Đức (Germany)",
    "image": "/images/products/murr/studio/murr_83691267_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83691267_studio.webp",
      "/images/products/murr/drawings/murr_type-prsv-182965_2d.webp",
      "/images/products/murr/warehouse/murr_83691267_real.webp"
    ],
    "stock": 100,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội (Vĩnh Hưng)",
    "price": "32.172.000 đ",
    "unit": "Cái",
    "shortDesc": "Vòng bảo vệ chống ma sát PR/SV Murrplastik dạng nửa gá kẹp cho ống luồn cáp cỡ lớn Jumbo 70. Giúp bảo vệ bề mặt ống không bị mài mòn thủng khi cọ xát với thân robot hoặc mặt sàn bê tông.",
    "highlights": [
      "Bảo vệ chống mài mòn ống Jumbo 70",
      "Vật liệu Polyamide 6 biến tính chống va đập",
      "Lắp đặt bổ sung nhanh chóng mà không cần tháo dây"
    ],
    "specs": {
      "Quy cách tương thích": "Ống Jumbo Murrflex P70 / M70",
      "Vật liệu": "Polyamide 6 biến tính (PA 6)",
      "Nhiệt độ làm việc": "-40°C đến +110°C",
      "Màu sắc": "Đen (sw)"
    },
    "variantLabel": "Quy cách",
    "variants": [
      {
        "id": "83691267",
        "name": "PR/SV-UNI P70 Jumbo Protektor, sw",
        "sku": "83691267",
        "price": "32.172.000 đ",
        "specs": {
          "Đường kính": "P70 Jumbo",
          "Màu sắc": "Đen (sw)"
        },
        "image": "/images/products/murr/studio/murr_83691267_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83691267_studio.webp",
          "/images/products/murr/warehouse/murr_83691267_real.webp"
        ]
      }
    ],
    "tags": "Murrplastik, PR/SV, Protektor, Jumbo 70, Bảo vệ mài mòn"
  },
  {
    "id": "MP-FAM-SATGF",
    "name": "Đầu Nối & Khớp Giữ Ống Bện Đàn Hồi Murrplastik SAT-GF (Ren Hệ Mét M16 - M40)",
    "sku": "MP-SATGF-SERIES",
    "brand": "Murrplastik",
    "category": "Đầu nối / Khớp nối luồn cáp",
    "categorySlug": "dau-noi-ong-luon-cap",
    "origin": "Đức (Germany)",
    "image": "/images/products/murr/studio/murr_83651606_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_83651606_studio.webp",
      "/images/products/murr/drawings/murr_type-sat-gf-233598_2d.webp",
      "/images/products/murr/warehouse/murr_83651606_real.webp"
    ],
    "stock": 100,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội (Vĩnh Hưng)",
    "price": "5.389.000 đ",
    "unit": "Cái",
    "shortDesc": "Đầu nối chuyên dụng SAT-GF dùng làm đầu khóa cố định cho ống bện đàn hồi GF-P. Gồm thân ngoài và ống bọc ren hệ mét, giữ chắc ống bện không bị tưa mép và kẹp chặt vào thành tủ điện.",
    "highlights": [
      "Khóa chắc chắn ống bện GF-P không tưa mép",
      "Ren hệ mét M16 đến M40 kèm tán khóa",
      "Vật liệu Polyamide chống cháy chuẩn V0"
    ],
    "specs": {
      "Quy cách ren": "M16x1.5 đến M40x1.5",
      "Tương thích ống bện": "GF-P-10 đến GF-P-30",
      "Vật liệu": "Polyamide biến tính",
      "Màu sắc": "Đen (sw)"
    },
    "variantLabel": "Kích cỡ ren hệ mét",
    "variants": [
      {
        "id": "83651606",
        "name": "SAT-GF M16/P11, sw",
        "sku": "83651606",
        "price": "5.389.000 đ",
        "specs": {
          "Ren kết nối": "M16x1.5",
          "Cỡ ống bện tương thích": "P11 / GF-P-10"
        },
        "image": "/images/products/murr/studio/murr_83651606_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83651606_studio.webp",
          "/images/products/murr/warehouse/murr_83651606_real.webp"
        ]
      },
      {
        "id": "83651608",
        "name": "SAT-GF M20/P16, sw",
        "sku": "83651608",
        "price": "5.824.000 đ",
        "specs": {
          "Ren kết nối": "M20x1.5",
          "Cỡ ống bện tương thích": "P16 / GF-P-16"
        },
        "image": "/images/products/murr/studio/murr_83651608_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83651608_studio.webp",
          "/images/products/murr/warehouse/murr_83651608_real.webp"
        ]
      },
      {
        "id": "83651610",
        "name": "SAT-GF M25/P21, sw",
        "sku": "83651610",
        "price": "6.415.000 đ",
        "specs": {
          "Ren kết nối": "M25x1.5",
          "Cỡ ống bện tương thích": "P21 / GF-P-22"
        },
        "image": "/images/products/murr/studio/murr_83651610_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83651610_studio.webp",
          "/images/products/murr/warehouse/murr_83651610_real.webp"
        ]
      },
      {
        "id": "83651612",
        "name": "SAT-GF M32/P29, sw",
        "sku": "83651612",
        "price": "7.453.000 đ",
        "specs": {
          "Ren kết nối": "M32x1.5",
          "Cỡ ống bện tương thích": "P29 / GF-P-30"
        },
        "image": "/images/products/murr/studio/murr_83651612_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83651612_studio.webp",
          "/images/products/murr/warehouse/murr_83651612_real.webp"
        ]
      },
      {
        "id": "83651614",
        "name": "SAT-GF M40/P36, sw",
        "sku": "83651614",
        "price": "8.543.000 đ",
        "specs": {
          "Ren kết nối": "M40x1.5",
          "Cỡ ống bện tương thích": "P36 / GF-P-40"
        },
        "image": "/images/products/murr/studio/murr_83651614_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_83651614_studio.webp",
          "/images/products/murr/warehouse/murr_83651614_real.webp"
        ]
      }
    ],
    "tags": "Murrplastik, SAT-GF, Ống bện, GF-P, Đầu nối"
  },
  {
    "id": "MP-FAM-EMV",
    "name": "Kẹp Tiếp Địa & Chống Nhiễu Điện Từ Tủ Điện Murrplastik EMV (MCS / MSCF / SCFJ)",
    "sku": "MP-EMV-SERIES",
    "brand": "Murrplastik",
    "category": "Phụ kiện tủ điện & Giảm căng cáp",
    "categorySlug": "phu-kien-tu-dien-giam-cang-cap",
    "origin": "Đức (Germany)",
    "image": "/images/products/murr/studio/murr_87601045_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_87601045_studio.webp",
      "/images/products/murr/studio/murr_87601070_studio.webp",
      "/images/products/murr/studio/murr_87601067_studio.webp"
    ],
    "stock": 100,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội (Vĩnh Hưng)",
    "price": "11.557.000 đ",
    "unit": "Cái",
    "shortDesc": "Kẹp tiếp địa chống nhiễu điện từ EMC/EMV Murrplastik dòng MCS, MSCF, SCFJ bắt thanh cái hoặc thanh ray C-rail. Đảm bảo bề mặt tiếp xúc 360 độ xả nhiễu cao tần cho cáp biến tần, servo và encoder.",
    "highlights": [
      "Tiếp địa 360 độ xả nhiễu điện từ tối ưu",
      "Lắp đặt nhanh không cần hàn bấm cos tiếp địa",
      "Lực kẹp đàn hồi không làm biến dạng ruột cáp"
    ],
    "specs": {
      "Dải kẹp đường kính cáp": "3mm đến 35mm",
      "Vật liệu": "Thép lò xo mạ kẽm chất lượng cao",
      "Tiêu chuẩn": "Chống sét và triệt nhiễu EMC theo EN 50082-2"
    },
    "variantLabel": "Quy cách kẹp / Dải đường kính",
    "variants": [
      {
        "id": "87601045",
        "name": "MCSZ-EMV 3 - 12",
        "sku": "87601045",
        "price": "11.922.000 đ",
        "specs": {
          "Đường kính cáp": "3 - 12mm",
          "Kiểu gá": "Thanh cái Busbar 10x3mm",
          "Tích hợp": "Giảm căng cáp"
        },
        "image": "/images/products/murr/studio/murr_87601045_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87601045_studio.webp"
        ]
      },
      {
        "id": "87601046",
        "name": "MCS-EMV 7 - 18",
        "sku": "87601046",
        "price": "12.060.000 đ",
        "specs": {
          "Đường kính cáp": "7 - 18mm",
          "Kiểu gá": "Thanh cái Busbar 10x3mm"
        },
        "image": "/images/products/murr/studio/murr_87601046_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87601046_studio.webp"
        ]
      },
      {
        "id": "87601070",
        "name": "MSCF-EMV 3 - 12",
        "sku": "87601070",
        "price": "11.557.000 đ",
        "specs": {
          "Đường kính cáp": "3 - 12mm",
          "Kiểu gá": "Chân kẹp thanh ray C-rail"
        },
        "image": "/images/products/murr/studio/murr_87601070_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87601070_studio.webp"
        ]
      },
      {
        "id": "87601072",
        "name": "MSCF-EMV 7 - 18",
        "sku": "87601072",
        "price": "13.427.000 đ",
        "specs": {
          "Đường kính cáp": "7 - 18mm",
          "Kiểu gá": "Chân kẹp thanh ray C-rail"
        },
        "image": "/images/products/murr/studio/murr_87601072_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87601072_studio.webp"
        ]
      },
      {
        "id": "87601067",
        "name": "SCFJ-EMV 16 - 35",
        "sku": "87601067",
        "price": "352.000 đ",
        "specs": {
          "Đường kính cáp": "16 - 35mm",
          "Kiểu gá": "Chân kẹp thanh ray C-rail cỡ lớn"
        },
        "image": "/images/products/murr/studio/murr_87601067_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87601067_studio.webp"
        ]
      }
    ],
    "tags": "Murrplastik, EMV, EMC, Tiếp địa, Chống nhiễu, Tủ điện"
  },
  {
    "id": "MP-FAM-KDT",
    "name": "Gioăng Đệm Luồn Cáp Tách Đôi Murrplastik KDT/ZE+ & Gioăng Bịt BTG / BTK (Dùng Cho Khung KDL)",
    "sku": "MP-KDT-SERIES",
    "brand": "Murrplastik",
    "category": "Tấm / Khung & Đệm luồn cáp (KDP/KDL)",
    "categorySlug": "tam-khung-dem-luon-cap",
    "origin": "Đức (Germany)",
    "image": "/images/products/murr/studio/murr_87121310_studio.webp",
    "images": [
      "/images/products/murr/studio/murr_87121310_studio.webp",
      "/images/products/murr/drawings/murr_cable-entry-grommet-type-kdtze-268740_2d.webp",
      "/images/products/murr/warehouse/murr_87121310_real.webp"
    ],
    "stock": 500,
    "stockStatus": "In Stock",
    "stockLocation": "Kho Hà Nội (Vĩnh Hưng)",
    "price": "2.448.000 đ",
    "unit": "Cái",
    "shortDesc": "Gioăng cao su luồn cáp tách đôi Murrplastik KDT/ZE+ và gioăng bịt kín BTK/BTG, sử dụng đồng bộ trong các hệ thống khung luồn cáp KDL/E, KDL/D, KDL/H. Dải đường kính kẹp từ 3mm đến 31mm, tích hợp giảm căng cáp.",
    "highlights": [
      "Thiết kế tách đôi luồn cáp đúc sẵn đầu jack dễ dàng",
      "Đạt chuẩn làm kín nước và chống bụi IP65",
      "Chống dầu mỡ và hóa chất công nghiệp theo tiêu chuẩn Đức"
    ],
    "specs": {
      "Dải đường kính cáp kẹp": "3mm đến 31mm (size nhỏ & lớn)",
      "Vật liệu": "TPE (Thermoplastic Elastomer) đàn hồi cao",
      "Cấp chống cháy": "UL 94 V0",
      "Khung tương thích": "KDL/E, KDL/E+, KDL/D, KDL/ER"
    },
    "variantLabel": "Quy cách đường kính cáp (mm)",
    "variants": [
      {
        "id": "87121310",
        "sku": "87121310",
        "name": "KDT/ZE+ 03",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121310_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121310_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121310_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121310",
          "Quy cách kỹ thuật": "KDT/ZE+ 03",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121312",
        "sku": "87121312",
        "name": "KDT/ZE+ 04",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121312_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121312_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121312_real.webp"
        ],
        "stock": 30,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121312",
          "Quy cách kỹ thuật": "KDT/ZE+ 04",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121316",
        "sku": "87121316",
        "name": "KDT/ZE+ 06",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121316_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121316_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121316_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121316",
          "Quy cách kỹ thuật": "KDT/ZE+ 06",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121318",
        "sku": "87121318",
        "name": "KDT/ZE+ 07",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121318_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121318_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121318_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121318",
          "Quy cách kỹ thuật": "KDT/ZE+ 07",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121320",
        "sku": "87121320",
        "name": "KDT/ZE+ 08",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121320_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121320_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121320_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121320",
          "Quy cách kỹ thuật": "KDT/ZE+ 08",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121322",
        "sku": "87121322",
        "name": "KDT/ZE+ 09",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121322_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121322_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121322_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121322",
          "Quy cách kỹ thuật": "KDT/ZE+ 09",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121324",
        "sku": "87121324",
        "name": "KDT/ZE+ 10",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121324_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121324_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121324_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121324",
          "Quy cách kỹ thuật": "KDT/ZE+ 10",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121326",
        "sku": "87121326",
        "name": "KDT/ZE+ 11",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121326_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121326_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121326_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121326",
          "Quy cách kỹ thuật": "KDT/ZE+ 11",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121328",
        "sku": "87121328",
        "name": "KDT/ZE+ 12",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121328_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121328_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121328_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121328",
          "Quy cách kỹ thuật": "KDT/ZE+ 12",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121330",
        "sku": "87121330",
        "name": "KDT/ZE+ 13",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121330_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121330_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121330_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121330",
          "Quy cách kỹ thuật": "KDT/ZE+ 13",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121332",
        "sku": "87121332",
        "name": "KDT/ZE+ 14",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121332_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121332_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121332_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121332",
          "Quy cách kỹ thuật": "KDT/ZE+ 14",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121334",
        "sku": "87121334",
        "name": "KDT/ZE+ 15",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121334_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121334_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121334_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121334",
          "Quy cách kỹ thuật": "KDT/ZE+ 15",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121336",
        "sku": "87121336",
        "name": "KDT/ZE+ 16",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121336_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121336_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121336_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121336",
          "Quy cách kỹ thuật": "KDT/ZE+ 16",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121338",
        "sku": "87121338",
        "name": "KDT/ZE+ 17",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121338_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121338_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121338_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121338",
          "Quy cách kỹ thuật": "KDT/ZE+ 17",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121340",
        "sku": "87121340",
        "name": "KDT/ZE+ 18",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121340_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121340_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121340_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121340",
          "Quy cách kỹ thuật": "KDT/ZE+ 18",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121342",
        "sku": "87121342",
        "name": "KDT/ZE+ 19",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121342_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121342_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121342_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121342",
          "Quy cách kỹ thuật": "KDT/ZE+ 19",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121344",
        "sku": "87121344",
        "name": "KDT/ZE+ 20",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121344_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121344_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121344_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121344",
          "Quy cách kỹ thuật": "KDT/ZE+ 20",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121346",
        "sku": "87121346",
        "name": "KDT/ZE+ 21",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121346_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121346_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121346_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121346",
          "Quy cách kỹ thuật": "KDT/ZE+ 21",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121348",
        "sku": "87121348",
        "name": "KDT/ZE+ 22",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121348_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121348_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121348_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121348",
          "Quy cách kỹ thuật": "KDT/ZE+ 22",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121350",
        "sku": "87121350",
        "name": "KDT/ZE+ 23",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121350_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121350_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121350_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121350",
          "Quy cách kỹ thuật": "KDT/ZE+ 23",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121352",
        "sku": "87121352",
        "name": "KDT/ZE+ 24",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121352_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121352_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121352_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121352",
          "Quy cách kỹ thuật": "KDT/ZE+ 24",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121354",
        "sku": "87121354",
        "name": "KDT/ZE+ 25",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121354_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121354_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121354_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121354",
          "Quy cách kỹ thuật": "KDT/ZE+ 25",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121356",
        "sku": "87121356",
        "name": "KDT/ZE+ 26",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121356_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121356_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121356_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121356",
          "Quy cách kỹ thuật": "KDT/ZE+ 26",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121358",
        "sku": "87121358",
        "name": "KDT/ZE+ 27",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121358_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121358_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121358_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121358",
          "Quy cách kỹ thuật": "KDT/ZE+ 27",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121360",
        "sku": "87121360",
        "name": "KDT/ZE+ 28",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121360_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121360_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121360_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121360",
          "Quy cách kỹ thuật": "KDT/ZE+ 28",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121362",
        "sku": "87121362",
        "name": "KDT/ZE+ 29",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121362_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121362_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121362_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121362",
          "Quy cách kỹ thuật": "KDT/ZE+ 29",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121364",
        "sku": "87121364",
        "name": "KDT/ZE+ 30",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121364_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121364_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121364_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121364",
          "Quy cách kỹ thuật": "KDT/ZE+ 30",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121366",
        "sku": "87121366",
        "name": "KDT/ZE+ 31",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121366_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121366_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121366_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "36.000 đ",
        "specs": {
          "Mã sản phẩm": "87121366",
          "Quy cách kỹ thuật": "KDT/ZE+ 31",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121370",
        "sku": "87121370",
        "name": "BTG/E+ blanket grommet big",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121370_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121370_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121370_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "37.000 đ",
        "specs": {
          "Mã sản phẩm": "87121370",
          "Quy cách kỹ thuật": "BTG/E+ blanket grommet big",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121372",
        "sku": "87121372",
        "name": "KDT/ZE+ flex 03-13",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121372_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121372_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121372_real.webp"
        ],
        "stock": 16,
        "unit": "Cái",
        "price": "109.000 đ",
        "specs": {
          "Mã sản phẩm": "87121372",
          "Quy cách kỹ thuật": "KDT/ZE+ flex 03-13",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121374",
        "sku": "87121374",
        "name": "KDT/ZE+ flex 13-30",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121374_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121374_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121374_real.webp"
        ],
        "stock": 16,
        "unit": "Cái",
        "price": "134.000 đ",
        "specs": {
          "Mã sản phẩm": "87121374",
          "Quy cách kỹ thuật": "KDT/ZE+ flex 13-30",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121380",
        "sku": "87121380",
        "name": "BTK/E+ blanket grommet small",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121380_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121380_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121380_real.webp"
        ],
        "stock": 100,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121380",
          "Quy cách kỹ thuật": "BTK/E+ blanket grommet small",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121382",
        "sku": "87121382",
        "name": "KDT/ZE+ M12",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121382_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121382_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121382_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "46.000 đ",
        "specs": {
          "Mã sản phẩm": "87121382",
          "Quy cách kỹ thuật": "KDT/ZE+ M12",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121384",
        "sku": "87121384",
        "name": "KDT/ZE+ M8",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121384_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121384_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121384_real.webp"
        ],
        "stock": 20,
        "unit": "Cái",
        "price": "46.000 đ",
        "specs": {
          "Mã sản phẩm": "87121384",
          "Quy cách kỹ thuật": "KDT/ZE+ M8",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87141214",
        "sku": "87141214",
        "name": "KDT/X 04, 04-05",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87141214_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87141214_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87141214_real.webp"
        ],
        "stock": 12,
        "unit": "Cái",
        "price": "29.000 đ",
        "specs": {
          "Mã sản phẩm": "87141214",
          "Quy cách kỹ thuật": "KDT/X 04, 04-05",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87141218",
        "sku": "87141218",
        "name": "KDT/X 06, 06-07",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87141218_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87141218_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87141218_real.webp"
        ],
        "stock": 12,
        "unit": "Cái",
        "price": "29.000 đ",
        "specs": {
          "Mã sản phẩm": "87141218",
          "Quy cách kỹ thuật": "KDT/X 06, 06-07",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87141220",
        "sku": "87141220",
        "name": "KDT/X 07, 07-08",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87141220_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87141220_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87141220_real.webp"
        ],
        "stock": 12,
        "unit": "Cái",
        "price": "29.000 đ",
        "specs": {
          "Mã sản phẩm": "87141220",
          "Quy cách kỹ thuật": "KDT/X 07, 07-08",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87141270",
        "sku": "87141270",
        "name": "BTK/X Vario grommet",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87141270_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87141270_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87141270_real.webp"
        ],
        "stock": 12,
        "unit": "Cái",
        "price": "25.000 đ",
        "specs": {
          "Mã sản phẩm": "87141270",
          "Quy cách kỹ thuật": "BTK/X Vario grommet",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      },
      {
        "id": "87121314",
        "sku": "87121314",
        "name": "KDT/ZE+ 05",
        "badge": "",
        "image": "/images/products/murr/studio/murr_87121314_studio.webp",
        "images": [
          "/images/products/murr/studio/murr_87121314_studio.webp",
          "/images/products/murr/drawings/murr_cable-entry-system-type-kdld-246447_2d.webp",
          "/images/products/murr/warehouse/murr_87121314_real.webp"
        ],
        "stock": 50,
        "unit": "Cái",
        "price": "27.000 đ",
        "specs": {
          "Mã sản phẩm": "87121314",
          "Quy cách kỹ thuật": "KDT/ZE+ 05",
          "Xuất xứ": "CHLB Đức (Made in Germany)",
          "Tiêu chuẩn": "100% Chính Hãng Murrplastik",
          "Tình trạng kho": "Sẵn sàng cung cấp tại VPGD & Kho Hà Nội"
        }
      }
    ],
    "tags": "Murrplastik, KDT/ZE+, Grommet, Gioăng đệm, KDL, Luồn cáp"
  }
];

function applySafeMpnMetadata(
  target: {
    mpn?: string;
    hsCode?: string;
    countryOfOrigin?: string;
    grossWeight?: number;
    weightUnit?: string;
    moq?: number;
    packagingUnit?: number;
    packUnit?: string;
    verification?: ProductVerification;
  },
  meta: MurrplastikSafeMetadata
): void {
  const matchedFields: string[] = ['mpn'];
  target.mpn = meta.mpn;
  if (meta.hsCode) {
    target.hsCode = meta.hsCode;
    matchedFields.push('hsCode');
  }
  if (meta.countryOfOrigin) {
    target.countryOfOrigin = meta.countryOfOrigin;
    matchedFields.push('countryOfOrigin');
  }
  if (meta.grossWeight !== undefined) {
    target.grossWeight = meta.grossWeight;
    matchedFields.push('grossWeight');
    if (meta.weightUnit) {
      target.weightUnit = meta.weightUnit;
      matchedFields.push('weightUnit');
    }
  }
  if (meta.moq !== undefined) {
    target.moq = meta.moq;
    matchedFields.push('moq');
  }
  if (meta.packagingUnit !== undefined) {
    target.packagingUnit = meta.packagingUnit;
    matchedFields.push('packagingUnit');
  }
  if (meta.packUnit) {
    target.packUnit = meta.packUnit;
    matchedFields.push('packUnit');
  }
  target.verification = {
    ...MURRPLASTIK_VERIFICATION_PROVENANCE,
    matchedFields,
  };
}

for (const product of PRODUCTS) {
  if (isMurrplastikProduct(product)) {
    product.categorySlug = 'murrplastik';
    const mpGroup = classifyMurrplastikGroup(product);
    if (mpGroup) {
      product.murrplastikGroup = mpGroup;
    }
  }

  const parentMeta = MURRPLASTIK_MPN_METADATA[String(product.sku || '').trim()];
  if (parentMeta) {
    applySafeMpnMetadata(product, parentMeta);
  }

  const variants = product.variants || [];
  const matchedVariants: MurrplastikSafeMetadata[] = [];
  for (const variant of variants) {
    const meta = MURRPLASTIK_MPN_METADATA[String(variant.sku || '').trim()];
    if (!meta) continue;
    applySafeMpnMetadata(variant, meta);
    matchedVariants.push(meta);
  }

  if (matchedVariants.length > 0 && !parentMeta) {
    const productMatchedFields: string[] = ['variants.mpn'];
    if (variants.length === 1 && matchedVariants.length === 1) {
      applySafeMpnMetadata(product, matchedVariants[0]);
      continue;
    }
    const uniqueHs = new Set(matchedVariants.map(m => m.hsCode).filter(Boolean));
    const uniqueOrigins = new Set(matchedVariants.map(m => m.countryOfOrigin).filter(Boolean));
    if (uniqueHs.size === 1) {
      product.hsCode = Array.from(uniqueHs)[0];
      productMatchedFields.push('hsCode');
    }
    if (uniqueOrigins.size === 1) {
      product.countryOfOrigin = Array.from(uniqueOrigins)[0];
      productMatchedFields.push('countryOfOrigin');
    }
    product.verification = {
      ...MURRPLASTIK_VERIFICATION_PROVENANCE,
      matchedFields: productMatchedFields,
    };
  }
}

export const TECHNICAL_DOCUMENTS: Document[] = [
  {
    id: 'doc-mp-abb-irb6700-cad',
    title: 'Bản vẽ 2D/3D CAD Murrplastik Robot Dresspack - ABB IRB 6700',
    sku: 'MP-CAD-ABB-IRB6700',
    brand: 'Murrplastik',
    size: '613 KB',
    category: 'AUR - Robot Dresspack CAD',
    type: 'CAD',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/documents/cad/abb_irb6700_cad.pdf'
  },
  {
    id: 'doc-mp-fanuc-m710ic-cad',
    title: 'Bản vẽ 2D/3D CAD Murrplastik Robot Dresspack - Fanuc M-710iC',
    sku: 'MP-CAD-FANUC-M710IC',
    brand: 'Murrplastik',
    size: '318 KB',
    category: 'AUR - Robot Dresspack CAD',
    type: 'CAD',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/documents/cad/fanuc_m710ic_cad.pdf'
  },
  {
    id: 'doc-mp-ur-ur20-cad',
    title: 'Bản vẽ 2D/3D CAD Murrplastik Robot Dresspack - Universal Robots UR20',
    sku: 'MP-CAD-UR-UR20',
    brand: 'Murrplastik',
    size: '388 KB',
    category: 'AUR - Robot Dresspack CAD',
    type: 'CAD',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/documents/cad/ur_ur20_cad.pdf'
  },
  {
    id: 'doc-mp-yaskawa-gp50-full-cad',
    title: 'Bản vẽ CAD Murrplastik Robot Dresspack - Yaskawa GP50 (Full Set)',
    sku: 'MP-CAD-YASKAWA-GP50-FULL',
    brand: 'Murrplastik',
    size: '572 KB',
    category: 'AUR - Robot Dresspack CAD',
    type: 'CAD',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/documents/cad/yaskawa_gp50_full_cad.pdf'
  },
  {
    id: 'doc-mp-yaskawa-gp50-jumbo-cad',
    title: 'Bản vẽ CAD Murrplastik Robot Dresspack - Yaskawa GP50 (Jumbo)',
    sku: 'MP-CAD-YASKAWA-GP50-JUMBO',
    brand: 'Murrplastik',
    size: '710 KB',
    category: 'AUR - Robot Dresspack CAD',
    type: 'CAD',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/documents/cad/yaskawa_gp50_jumbo_cad.pdf'
  },
  {
    id: 'doc-mp-yaskawa-gp50-m40-cad',
    title: 'Bản vẽ CAD Murrplastik Robot Dresspack - Yaskawa GP50 (M40)',
    sku: 'MP-CAD-YASKAWA-GP50-M40',
    brand: 'Murrplastik',
    size: '382 KB',
    category: 'AUR - Robot Dresspack CAD',
    type: 'CAD',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/documents/cad/yaskawa_gp50_m40_cad.pdf'
  },
  {
    id: 'doc-mp-yaskawa-gp50-m50-cad',
    title: 'Bản vẽ CAD Murrplastik Robot Dresspack - Yaskawa GP50 (M50)',
    sku: 'MP-CAD-YASKAWA-GP50-M50',
    brand: 'Murrplastik',
    size: '381 KB',
    category: 'AUR - Robot Dresspack CAD',
    type: 'CAD',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/documents/cad/yaskawa_gp50_m50_cad.pdf'
  },
  {
    id: 'doc-mp-rtec-test-report',
    title: 'Báo cáo thử nghiệm độ bền nội bộ Murrplastik R-Tec Liner (>17.7M chu kỳ)',
    sku: 'MP-REPORT-RTEC-LINER',
    brand: 'Murrplastik',
    size: '181 KB',
    category: 'AUR - Báo cáo thử nghiệm R-Tec Liner',
    type: 'Cert',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/murrplastik/assets/docs/Internal%20Test%20Report%20R-Tec%20Liner.pdf'
  },
  {
    id: 'doc-mp-iso-9001-2015',
    title: 'Chứng nhận chất lượng ISO 9001:2015 - Murrplastik Systemtechnik GmbH',
    sku: 'MP-CERT-ISO9001-2015',
    brand: 'Murrplastik',
    size: '431 KB',
    category: 'Chứng nhận chất lượng hãng',
    type: 'Cert',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/murrplastik/assets/docs/Certificate-ISO%209001_2015-murrplastik_en.PDF'
  },
  {
    id: 'doc-mp-fda-cable-entry-vn',
    title: 'Brochure Hệ Thống Luồn Cáp Chuẩn FDA Thực Phẩm & Đồ Uống (Tiếng Việt)',
    sku: 'MP-BROCHURE-KDH-FDA-VN',
    brand: 'Murrplastik',
    size: '9.3 MB',
    category: 'KDH - Hệ thống đầu vào cáp tủ điện',
    type: 'PDF',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/murrplastik/industries/thuc-pham-va-do-uong/Catalog/cable_entry_systems_FDA_broshure_murrplastik_vn.pdf'
  },
  {
    id: 'doc-mp-pepsico-case-study',
    title: 'Tài liệu ứng dụng sản xuất liên tục ngành F&B - Murrplastik Case Study',
    sku: 'MP-CASE-FB-PRODUCTION',
    brand: 'Murrplastik',
    size: '7.5 MB',
    category: 'KDH / SUV - Tài liệu ứng dụng ngành F&B',
    type: 'PDF',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/murrplastik/industries/thuc-pham-va-do-uong/Catalog/PepsiCo_Uninterrupted_Production.pdf'
  },
  {
    id: 'doc-mp-fb-poster-vn',
    title: 'Tổng quan Giải pháp Bảo vệ Cáp Ngành Thực Phẩm & Đồ Uống (Poster A2 Tiếng Việt)',
    sku: 'MP-POSTER-FB-VN',
    brand: 'Murrplastik',
    size: '5.9 MB',
    category: 'SUV / KDH - Giải pháp vệ sinh IP69K',
    type: 'PDF',
    updatedAt: '2026-12-01',
    downloadCount: 0,
    url: '/murrplastik/industries/thuc-pham-va-do-uong/Catalog/Poster_A2_FoodBeverage_murrplastik_preview_VN.pdf'
  }
];
