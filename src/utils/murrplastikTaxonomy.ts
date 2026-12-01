import { MurrplastikGroupCode, Product } from '../types';

export interface MurrplastikGroupInfo {
  code: MurrplastikGroupCode;
  nameEn: string;
  nameVi: string;
  description: string;
  configurators: Array<{ label: string; href: string }>;
  guide?: { label: string; href: string };
}

export const MURRPLASTIK_GROUPS: Record<MurrplastikGroupCode, MurrplastikGroupInfo> = {
  ACS: {
    code: 'ACS',
    nameEn: 'Labelling Systems',
    nameVi: 'Hệ Thống Tem Nhãn Công Nghiệp',
    description: 'Nhãn đánh dấu dây dẫn, thiết bị đầu cuối, bảng tên tủ điện và vật tư in nhãn chuẩn công nghiệp.',
    configurators: [{ label: 'Danh mục Murrplastik', href: '/danh-muc/murrplastik/' }],
    guide: { label: 'Trung tâm tài liệu kỹ thuật', href: '/tai-lieu/' }
  },
  EFK: {
    code: 'EFK',
    nameEn: 'Energy Chains',
    nameVi: 'Xích Dẫn Cáp Công Nghiệp',
    description: 'Xích dẫn cáp nhựa kỹ thuật chịu uốn mỏi liên tục (MP/MPE/EasyTrax) cho trục chuyển động máy CNC và tự động hóa.',
    configurators: [{ label: 'Cấu hình Robot Dresspack 3D CAD', href: '/robot-dresspack/' }],
    guide: { label: 'Hướng dẫn chọn Robot Dresspack & Xích dẫn cáp', href: '/tai-lieu/huong-dan-chon-robot-dresspack/' }
  },
  KDH: {
    code: 'KDH',
    nameEn: 'Cable Entry Systems',
    nameVi: 'Hệ Thống Đầu Vào Cáp Tủ Điện (KDL/KDP)',
    description: 'Khung luồn cáp chia đôi KDL cho cáp gắn sẵn đầu jack và tấm màng KDP On-Demand mật độ cao IP65/IP69K.',
    configurators: [
      { label: 'Cấu hình Khung KDL 2D CAD', href: '/kdl/' },
      { label: 'Cấu hình Tấm KDP On-Demand', href: '/kdp/' }
    ],
    guide: { label: 'Hướng dẫn chọn khung KDL & tấm KDP', href: '/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp/' }
  },
  SUV: {
    code: 'SUV',
    nameEn: 'Conduits & Fittings',
    nameVi: 'Ống Luồn Bảo Vệ Cáp & Đầu Nối MSV/KSV',
    description: 'Ống luồn cáp đàn hồi PA6/PA12, đầu nối ren hệ Mét/PG chịu lực (MSV, KSV, P-VG, KFW) và kẹp gá UHE/UH-S.',
    configurators: [
      { label: 'Cấu hình Tấm KDP On-Demand', href: '/kdp/' },
      { label: 'Cấu hình Khung KDL 2D CAD', href: '/kdl/' }
    ],
    guide: { label: 'Hướng dẫn chọn khung KDL & tấm KDP', href: '/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp/' }
  },
  AUR: {
    code: 'AUR',
    nameEn: 'Automation & Robotics',
    nameVi: 'Giải Pháp Cáp Robot Dresspack & FHS/R-Tec',
    description: 'Hệ thống hồi vị R-Tec Liner (>17.7 triệu chu kỳ), vòng kẹp FHS-C, giá đỡ robot và phụ kiện bảo vệ bó cáp đa trục.',
    configurators: [{ label: 'Cấu hình Robot Dresspack 3D CAD', href: '/robot-dresspack/' }],
    guide: { label: 'Hướng dẫn chọn Robot Dresspack R-Tec Liner', href: '/tai-lieu/huong-dan-chon-robot-dresspack/' }
  }
};

export const MURRPLASTIK_GROUP_ORDER: MurrplastikGroupCode[] = ['KDH', 'SUV', 'EFK', 'AUR', 'ACS'];

export function isMurrplastikProduct(product: Pick<Product, 'brand' | 'name' | 'categorySlug'>): boolean {
  const brand = (product.brand || '').toLowerCase();
  const name = (product.name || '').toLowerCase();
  return brand.includes('murrplastik') || name.includes('murrplastik') || product.categorySlug === 'murrplastik';
}

export function classifyMurrplastikGroup(
  product: Pick<Product, 'sku' | 'name' | 'category' | 'brand' | 'categorySlug'>
): MurrplastikGroupCode | undefined {
  if (!isMurrplastikProduct(product)) return undefined;

  const sku = (product.sku || '').toUpperCase();
  const text = `${product.sku || ''} ${product.category || ''} ${product.name || ''}`.toLowerCase();

  if (text.includes('label') || text.includes('nhãn') || text.includes('đánh dấu cáp') || sku.includes('LPC') || sku === 'MP-1069') {
    return 'ACS';
  }
  if (text.includes('xích dẫn cáp') || text.includes('energy chain') || sku.includes('SG420') || sku.includes('SG560')) {
    return 'EFK';
  }
  if (
    text.includes('fhs') ||
    text.includes('r-tec') ||
    text.includes('rtec') ||
    text.includes('dresspack') ||
    text.includes('bộ dụng cụ robot') ||
    text.includes('co giãn robot') ||
    sku === 'MP-1082' ||
    sku === 'MP-1083'
  ) {
    return 'AUR';
  }
  if (
    /(kdl|kdp|kdt|bsp|emv)/i.test(sku) ||
    sku === 'MP-ZL-SERIES' ||
    sku === 'MP-KH-SERIES' ||
    text.includes('grommet') ||
    text.includes('khung định tuyến') ||
    text.includes('khung luồn cáp') ||
    text.includes('tấm luồn cáp') ||
    text.includes('tấm giảm lực') ||
    text.includes('đế giữ cáp') ||
    text.includes('lỗ chờ')
  ) {
    return 'KDH';
  }
  return 'SUV';
}

export function getRelatedEngineeringLinks(product: Product): {
  group?: MurrplastikGroupInfo;
  links: Array<{ label: string; href: string; badge: string }>;
} {
  const groupCode = product.murrplastikGroup || classifyMurrplastikGroup(product);
  if (!groupCode) {
    return { links: [] };
  }
  const group = MURRPLASTIK_GROUPS[groupCode];
  const links: Array<{ label: string; href: string; badge: string }> = [
    ...group.configurators.map(item => ({ ...item, badge: 'CAD Tool' }))
  ];
  if (group.guide) {
    links.push({ ...group.guide, badge: 'Guide' });
  }
  links.push({
    label: 'Cổng thiết bị Murrplastik (44 dòng SP)',
    href: '/danh-muc/murrplastik/',
    badge: 'Taxonomy'
  });
  return { group, links };
}
