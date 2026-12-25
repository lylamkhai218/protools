import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import { FloatingWidgets } from './components/FloatingWidgets';
import Home from './pages/Home';
const RobotConfigurator = React.lazy(() => import('./pages/RobotConfigurator'));
const ProductDetail = React.lazy(() => import('./pages/ProductDetail'));
const DocumentCenter = React.lazy(() => import('./pages/DocumentCenter'));
const TechnicalGuide = React.lazy(() => import('./pages/TechnicalGuide'));
const CartQuote = React.lazy(() => import('./pages/CartQuote'));
const KdlConfigurator = React.lazy(() => import('./pages/KdlConfigurator'));
const KdpConfigurator = React.lazy(() => import('./pages/KdpConfigurator'));
const MpChainConfigurator = React.lazy(() => import('./pages/MpChainConfigurator'));
import { PRODUCTS } from './data';
import { Product, CartItem } from './types';
import { CheckCircle2, X, AlertTriangle, RefreshCw } from 'lucide-react';
import SEOHead from './components/SEOHead';
import { extractSkuFromSlug, getProductPath, getCategoryPath } from './utils/slugify';
import { loadCatalogIndex } from './utils/catalogLoader';
import { isExcludedSku } from './utils/brandNormalizer';
import { InAppBrowserNotice } from './components/InAppBrowserNotice';
import { useTranslation } from './i18n/LanguageContext';
import { initAnalytics, trackAddToQuote, trackPageView } from './utils/analytics';
import { captureFirstTouch } from './utils/attribution';

const PromoPopup = React.lazy(() => import('./components/PromoPopup'));

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Protools UI Error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white p-8 rounded-sm border border-slate-200 shadow-xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-lg text-slate-900 uppercase">
              Cập nhật dữ liệu hệ thống
            </h2>
            <p className="text-xs text-slate-600">
              Hệ thống đang được làm mới dữ liệu. Quý khách vui lòng bấm nút bên dưới để tải lại trang.
            </p>
            <button
              onClick={() => {
                localStorage.removeItem('tt_vina_quote_cart_v2');
                localStorage.removeItem('tt_vina_quote_cart_v3');
                window.location.reload();
              }}
              className="px-6 py-2.5 bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase tracking-wider rounded-xs flex items-center justify-center gap-2 mx-auto cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Tải Lại Trang Ngay</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function resolveTabFromPath(pathname: string): string {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  if (cleanPath === '/robot-dresspack' || cleanPath === '/cau-hinh-dresspack') return 'robot-dresspack';
  if (cleanPath === '/kdl' || cleanPath === '/kdl-configurator' || cleanPath === '/cau-hinh-kdl') return 'kdl-configurator';
  if (cleanPath === '/kdp' || cleanPath === '/kdp-configurator' || cleanPath === '/cau-hinh-kdp') return 'kdp-configurator';
  if (cleanPath === '/xich-nhua' || cleanPath === '/xich-dan-cap' || cleanPath === '/mp-chain' || cleanPath === '/cau-hinh-xich-nhua') return 'mp-chain-configurator';
  if (cleanPath === '/gio-bao-gia' || cleanPath === '/cart') return 'cart';
  if (cleanPath === '/tai-lieu') return 'document-center';
  if (cleanPath === '/tai-lieu/huong-dan-chon-robot-dresspack') return 'guide-robot-dresspack';
  if (cleanPath === '/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp') return 'guide-kdl-kdp';
  if (cleanPath === '/tai-lieu/huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt') return 'guide-smt-mro';
  if (cleanPath === '/tai-lieu/tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw') return 'guide-pa12-kdt';
  if (cleanPath === '/tai-lieu/huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc') return 'guide-qc-hios-zcut';
  if (cleanPath === '/tai-lieu/giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur') return 'guide-robotics-cnc';
  if (cleanPath === '/tai-lieu/so-sanh-mui-han-t12-900m-t-500-series') return 'guide-soldering-tips';
  if (cleanPath === '/tai-lieu/huong-dan-chon-xilanh-kim-bom-keo-ong-tron-ab') return 'guide-dispensing-consumables';
  if (cleanPath === '/tai-lieu/huong-dan-chon-phu-kien-cap-robot-va-tu-dien-murrplastik') return 'guide-mp-cable-accessories';
  if (cleanPath.startsWith('/san-pham/')) return 'product-detail';
  return 'home';
}

const STATIC_ROUTE_SEO: Record<string, { title: string; description: string; canonicalUrl: string }> = {
  'robot-dresspack': {
    title: 'Cấu Hình Robot Dresspack & Bó Cáp 3D CAD Murrplastik | T&T VINA Industrial',
    description: 'Công cụ cấu hình robot dresspack 3D CAD chính hãng Murrplastik Đức cho 13 thương hiệu robot công nghiệp toàn cầu (ABB, Fanuc, KUKA, Yaskawa, UR...). Tải bản vẽ 2D/3D STEP, tính toán tiết diện bó cáp chuẩn DIN EN 60204-1.',
    canonicalUrl: 'https://protools.com.vn/robot-dresspack/'
  },
  'kdl-configurator': {
    title: 'Cấu Hình Khung Luồn Cáp Có Đầu Cắm KDL 2D CAD | Murrplastik Đức',
    description: 'Công cụ cấu hình khung luồn cáp chia đôi KDL/E, KDL/E+, KDL/C-D-H, KDL/D-mono cho cáp có đầu jack. Trực quan hóa bản vẽ 2D CAD tức thời.',
    canonicalUrl: 'https://protools.com.vn/kdl/'
  },
  'kdp-configurator': {
    title: 'Cấu Hình Tấm Màng Luồn Cáp Không Đầu Cắm KDP On-Demand | Murrplastik Đức',
    description: 'Công cụ cấu hình tấm màng luồn cáp KDP On-Demand không đầu jack. Tự động tính toán ma trận lỗ và mật độ điền đầy IP65/IP69K.',
    canonicalUrl: 'https://protools.com.vn/kdp/'
  },
  'mp-chain-configurator': {
    title: 'Cấu Hình Xích Nhựa Dẫn Cáp 2D CAD & OrderKey 41 Dòng Murrplastik | Protools',
    description: 'Công cụ tính chọn và cấu hình xích nhựa luồn dây điện, xích nhựa dẫn cáp Murrplastik Đức (41 dòng MP 10 - EVOCHAIN MAX MP 420/560/800). Vẽ mặt cắt 2D CAD kéo-thả cáp, tính chiều dài hành trình, bán kính uốn, xuất BOM & báo giá kho Hà Nội.',
    canonicalUrl: 'https://protools.com.vn/xich-nhua/'
  },
  'document-center': {
    title: 'Trung Tâm Tài Liệu Kỹ Thuật & Catalog | T&T VINA Industrial',
    description: 'Tải tài liệu kỹ thuật, catalog sản phẩm Murrplastik Đức, trạm hàn Quick, Hakko, máy bắt vít Hios chính hãng.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/'
  },
  'guide-robot-dresspack': {
    title: 'Hướng Dẫn Chọn Robot Dresspack & Bộ Hồi Vị R-Tec Liner | Murrplastik Đức',
    description: 'Hướng dẫn kỹ thuật chọn hệ thống Robot Dresspack R-Tec Liner Murrplastik Đức: vật liệu PA 12 chống cháy UL 94 V2, hành trình hồi vị 350-600 mm, >17.7 triệu chu kỳ uốn mỏi.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-chon-robot-dresspack/'
  },
  'guide-kdl-kdp': {
    title: 'Hướng Dẫn Chọn Khung KDL & Tấm Màng Luồn Cáp KDP Tủ Điện | Murrplastik Đức',
    description: 'So sánh kỹ thuật khung luồn cáp chia đôi KDL và tấm màng KDP On-Demand của Murrplastik Đức: lựa chọn theo loại đầu jack, IP65/IP69K, đường kính cáp 2-35 mm.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp/'
  },
  'guide-smt-mro': {
    title: 'Hướng Dẫn Chọn Trạm Hàn ESD, Bơm Keo & Thiết Bị Phụ Trợ SMT B2B | T&T Vina (Protools)',
    description: 'Chọn trạm hàn cao tần Quick 205 ESD 150W, mũi hàn 500/900M-T, máy bơm keo 983A/SP-982, tô vít HIOS CL-3000/4000, quạt ion SL-001/SL-002 và giao MRO 24h tại Hà Nội, Hưng Yên, Bắc Ninh, Hải Phòng.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt/'
  },
  'guide-pa12-kdt': {
    title: 'Tiêu Chuẩn Ống Luồn Cáp PA12 / Inox V4A, Khớp Nối KFW/D, Kẹp UHE & Grommet KDT | Protools',
    description: 'So sánh ống Polyamide PA12 không Halogen vs inox V4A (1.4404) FDA/EHEDG, khớp nối KFW/D xoay 360, kẹp 1 mảnh UHE P09-P48, giá đỡ FHS-UHE và grommet tách đôi KDT/ZE+ 3-31 mm.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw/'
  },
  'guide-qc-hios-zcut': {
    title: 'Hướng Dẫn Chọn Máy Đo Lực Siết HIOS HP-10, Cắt Băng Dính Zcut-9/RT-3700 & Bộ Kiểm Tra QC | Protools',
    description: 'Quy trình kiểm tra lực siết tô vít HIOS CL-3000/CL-4000 với HP-10, chọn máy cắt băng dính tự động Zcut-9, RT-3700, M1000S, nhiệt kế Hakko FG101 / Quick 191AD và kính hiển vi SM-3TPZ-144-HD2.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc/'
  },
  'guide-robotics-cnc': {
    title: 'Giải Pháp Dresspack Robot Hàn ABB IRB 6700/7600, Fanuc R-2000iC, KUKA, Cobot UR & CNC | Protools',
    description: 'Bảo vệ bó cáp 6 trục ABB, Fanuc, KUKA, Yaskawa, Cobot Universal Robots (UR5e, UR10e, UR20) và máy CNC bằng R-Tec Liner PA12, FHS-UHE kèm cấu hình 2D/3D CAD & hóa đơn VAT.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur/'
  },
  'guide-soldering-tips': {
    title: 'So Sánh Mũi Hàn T12, 900M-T & 500 Series (2C/3C) | Protools',
    description: 'So sánh mũi hàn 900M-T (OD Φ6.5 mm), T12 tích hợp (70W) và 500 Series cao tần (OD Φ6.0 mm). Phân biệt rõ mũi vát 2C vs 3C, B, I, K, 2.4D.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/so-sanh-mui-han-t12-900m-t-500-series/'
  },
  'guide-dispensing-consumables': {
    title: 'Chọn Xilanh 3cc-300cc, Kim Inox & Ống Trộn AB | Protools',
    description: 'Hướng dẫn chọn xilanh bơm keo 3cc-70cc chuẩn Nhật vs chuẩn Mỹ (EFD), bộ 100cc-300cc nắp Blue, kim inox 8G-30G và vòi trộn keo AB RM12-26.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-chon-xilanh-kim-bom-keo-ong-tron-ab/'
  },
  'guide-mp-cable-accessories': {
    title: 'Phụ Kiện Cáp Robot & Tủ Điện Murrplastik Đức | Protools',
    description: 'Hướng dẫn chọn khớp nối góc 90 xoay 360 KFW/D, thanh giảm lực căng ZL, kẹp tiếp địa EMV (3-35 mm), đế giữ cáp KH và bộ thu hồi FHS/EWX 20N.',
    canonicalUrl: 'https://protools.com.vn/tai-lieu/huong-dan-chon-phu-kien-cap-robot-va-tu-dien-murrplastik/'
  },
  'cart': {
    title: 'Giỏ Báo Giá B2B Hỏa Tốc | T&T VINA Industrial',
    description: 'Báo giá nhanh thiết bị công nghiệp B2B theo mã SKU, chiết khấu số lượng lớn, phản hồi trong 15-30 phút.',
    canonicalUrl: 'https://protools.com.vn/gio-bao-gia/'
  },
  'path:/san-pham': {
    title: 'Danh Mục Thiết Bị Công Nghiệp & Tự Động Hóa | T&T VINA Industrial',
    description: 'Tra cứu 122 dòng thiết bị công nghiệp chính hãng Murrplastik Đức, Hakko, Quick, Hios, robot bơm keo, máy bắt vít tự động sẵn hàng tại Hà Nội & Hưng Yên.',
    canonicalUrl: 'https://protools.com.vn/san-pham/'
  },
  'path:/lien-he': {
    title: 'Liên Hệ T&T Vina (Protools) | Báo Giá B2B 15P • MST 1001183742',
    description: 'Liên hệ báo giá B2B 15 phút: Hotline/Zalo 0915.168.824, Email info@t2tvina.com. Đầy đủ VAT & chứng từ, kho sẵn hàng Hà Nội (467 Lĩnh Nam) & Hưng Yên (KCN Liên Hà Thái).',
    canonicalUrl: 'https://protools.com.vn/lien-he/'
  }
};

export default function App() {
  const { locale } = useTranslation();
  const [currentTab, setCurrentTab] = useState<string>(() => {
    try {
      return resolveTabFromPath(window.location.pathname);
    } catch {
      return 'home';
    }
  });
  const [currentPath, setCurrentPath] = useState<string>(() => {
    try {
      return window.location.pathname.replace(/\/+$/, '') || '/';
    } catch {
      return '/';
    }
  });
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [activeSearchQuery, setActiveSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product>(PRODUCTS[0]);
  const [selectedVariantKey, setSelectedVariantKey] = useState<string>('');
  const [dresspackKey, setDresspackKey] = useState<number>(0);


  
  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persistent Quote basket with robust validation (starts empty for new visitors)
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem('tt_vina_quote_cart_v3');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.filter(item => item && item.product && item.product.id && item.product.name);
        }
      }
    } catch (e) {
      console.warn('Could not load cart:', e);
    }
    return [];
  });

  useEffect(() => {
    captureFirstTouch();
    initAnalytics();
  }, []);

  useEffect(() => {
    const normalizedPath = currentPath === '/' ? '/' : (currentPath.endsWith('/') ? currentPath : `${currentPath}/`);
    trackPageView(normalizedPath);
  }, [currentPath]);

  useEffect(() => {
    try {
      localStorage.setItem('tt_vina_quote_cart_v3', JSON.stringify(cartItems));
    } catch (e) {
      console.warn('Could not save cart:', e);
    }
  }, [cartItems]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleAddToCart = (product: Product, quantity: number = 1) => {
    if (!product || !product.id) return;
    setCartItems(prev => {
      const existing = prev.find(item => item.product?.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product?.id === product.id 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    trackAddToQuote(product, quantity);
    showToast(`Đã thêm ${quantity}x "${product.name}" vào Giỏ Báo Giá!`);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    setCartItems(prev => 
      prev.map(item => 
        item.product?.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems(prev => prev.filter(item => item.product?.id !== productId));
    showToast('Đã xóa thiết bị khỏi Giỏ Báo Giá');
  };

  const handleClearCart = () => {
    setCartItems([]);
    showToast('Đã làm trống Giỏ Báo Giá');
  };

  // Helper to sync state to browser URL with clean Semantic SEO Slugs
  const updateUrl = (tab: string, extra?: { product?: string; category?: string; productObj?: Product; variantId?: string }) => {
    try {
      let targetPath = '/';

      if (tab === 'product-detail') {
        const prod = extra?.productObj || selectedProduct;
        if (prod) {
          targetPath = getProductPath(prod);
        } else if (extra?.product) {
          targetPath = `/san-pham/${extra.product}/`;
        }
        if (extra?.variantId) {
          targetPath = `${targetPath}?type=${encodeURIComponent(extra.variantId)}`;
        }
      } else if (tab === 'home') {
        if (extra?.category && extra.category !== 'all') {
          targetPath = getCategoryPath(extra.category);
        } else {
          targetPath = '/';
        }
      } else if (tab === 'document-center') {
        targetPath = '/tai-lieu/';
      } else if (tab === 'guide-robot-dresspack') {
        targetPath = '/tai-lieu/huong-dan-chon-robot-dresspack/';
      } else if (tab === 'guide-kdl-kdp') {
        targetPath = '/tai-lieu/huong-dan-chon-khung-tam-luon-cap-kdl-kdp/';
      } else if (tab === 'guide-smt-mro') {
        targetPath = '/tai-lieu/huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt/';
      } else if (tab === 'guide-pa12-kdt') {
        targetPath = '/tai-lieu/tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw/';
      } else if (tab === 'guide-qc-hios-zcut') {
        targetPath = '/tai-lieu/huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc/';
      } else if (tab === 'guide-robotics-cnc') {
        targetPath = '/tai-lieu/giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur/';
      } else if (tab === 'guide-soldering-tips') {
        targetPath = '/tai-lieu/so-sanh-mui-han-t12-900m-t-500-series/';
      } else if (tab === 'guide-dispensing-consumables') {
        targetPath = '/tai-lieu/huong-dan-chon-xilanh-kim-bom-keo-ong-tron-ab/';
      } else if (tab === 'guide-mp-cable-accessories') {
        targetPath = '/tai-lieu/huong-dan-chon-phu-kien-cap-robot-va-tu-dien-murrplastik/';
      } else if (tab === 'cart') {
        targetPath = '/gio-bao-gia/';
      } else if (tab === 'robot-dresspack') {
        targetPath = '/robot-dresspack/';
      } else if (tab === 'kdl-configurator') {
        targetPath = '/kdl/';
      } else if (tab === 'kdp-configurator') {
        targetPath = '/kdp/';
      } else if (tab === 'mp-chain-configurator') {
        targetPath = '/xich-nhua/';
      }

      setCurrentPath(targetPath.replace(/\/+$/, '') || '/');
      window.history.pushState({ tab, extra }, '', targetPath);
    } catch (e) {
      console.warn('URL sync error:', e);
    }
  };

  // Sync state from URL on initial load and browser back/forward buttons (popstate)
  useEffect(() => {
    const handleUrlChange = () => {
      const pathname = window.location.pathname;
      const cleanPath = pathname.replace(/\/+$/, '') || '/';
      setCurrentPath(cleanPath);
      const params = new URLSearchParams(window.location.search);
      // Auto-purge legacy internal review parameter
      if (params.has('mode')) {
        params.delete('mode');
        const cleanQuery = params.toString() ? `?${params.toString()}` : '';
        window.history.replaceState(null, '', pathname + cleanQuery);
      }

      const productParam = params.get('product');
      const categoryParam = params.get('category');
      const tabParam = params.get('tab');

      // 1. Semantic Clean URL: /san-pham/:slug/
      if (cleanPath.startsWith('/san-pham/')) {
        const rawSlug = decodeURIComponent(cleanPath.slice('/san-pham/'.length));
        const extractedSku = extractSkuFromSlug(rawSlug);

        const matchProduct = (items: Product[]): Product | undefined => {
          if (isExcludedSku(extractedSku)) return undefined;
          return items.find(p => {
            if (isExcludedSku(p.sku) || isExcludedSku(p.id)) return false;
            const pSku = (p.sku || '').toLowerCase().trim();
            const pId = (p.id || '').toLowerCase().trim();
            const targetSku = (extractedSku || '').toLowerCase().trim();
            const targetRaw = rawSlug.toLowerCase().trim();

            if (targetSku && (pSku === targetSku || pId === targetSku)) return true;
            if (pSku && targetRaw.endsWith(`-${pSku}`)) return true;
            if (pId && targetRaw.endsWith(`-${pId}`)) return true;
            if (pSku && targetRaw === pSku) return true;
            if (pId && targetRaw === pId) return true;
            return false;
          });
        };

        const foundLocal = matchProduct(PRODUCTS);
        if (foundLocal) {
          setSelectedProduct(foundLocal);
          setCurrentTab('product-detail');
          return;
        }

        // Deep-link fallback: lookup across all 7,479 items in catalog_index.json (respects disabled status)
        loadCatalogIndex()
          .then((items: Product[]) => {
            const target = matchProduct(items);
            if (target) {
              setSelectedProduct(target);
              setCurrentTab('product-detail');
            } else {
              setCurrentTab('home');
            }
          })
          .catch(() => setCurrentTab('home'));
        return;
      }

      // 2. Semantic Clean URL: /danh-muc/:categorySlug/
      if (cleanPath.startsWith('/danh-muc/')) {
        const catSlug = decodeURIComponent(cleanPath.slice('/danh-muc/'.length));
        if (catSlug) {
          setActiveCategoryFilter(catSlug);
          setCurrentTab('home');
          return;
        }
      }

      // 3. Semantic Clean URL: /tai-lieu/, /gio-bao-gia/, /robot-dresspack/, /kdl/, /kdp/
      const resolvedTab = resolveTabFromPath(cleanPath);
      if (resolvedTab !== 'home' && resolvedTab !== 'product-detail') {
        setCurrentTab(resolvedTab);
        return;
      }

      // 4. Backward-compatible Query Params Check: ?product=...
      if (productParam && !isExcludedSku(productParam)) {
        const found = PRODUCTS.find(p => 
          !isExcludedSku(p.sku) && (
            p.sku === productParam || 
            p.id === productParam || 
            p.sku.toLowerCase() === productParam.toLowerCase() ||
            p.id.toLowerCase() === productParam.toLowerCase()
          )
        );
        if (found) {
          setSelectedProduct(found);
          setCurrentTab('product-detail');
          return;
        }

        fetch('/data/catalog_index.json')
          .then(res => res.json())
          .then((items: Product[]) => {
            const target = items.find(p => 
              !isExcludedSku(p.sku) && !isExcludedSku(p.id) && (
                p.sku === productParam || 
                p.id === productParam || 
                p.sku?.toLowerCase() === productParam.toLowerCase() ||
                p.id?.toLowerCase() === productParam.toLowerCase()
              )
            );
            if (target) {
              setSelectedProduct(target);
              setCurrentTab('product-detail');
            }
          })
          .catch(e => console.warn('Could not lookup product in catalog_index.json', e));
        return;
      }

      if (categoryParam) {
        setActiveCategoryFilter(categoryParam);
        setCurrentTab('home');
        return;
      }

      if (tabParam) {
        setCurrentTab(tabParam);
        return;
      }

      setCurrentTab('home');
    };

    handleUrlChange();
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);

  const handleSelectProduct = (prod: Product, variantId?: string) => {
    if (prod) {
      updateUrl('product-detail', { product: prod.sku || prod.id, productObj: prod, variantId });
      setSelectedVariantKey(variantId || '');
      setSelectedProduct(prod);
      setCurrentTab('product-detail');
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const handleNavigate = (tab: string, filter?: string, search?: string) => {
    if (tab === 'robot-dresspack') {
      setDresspackKey(prev => prev + 1);
    }
    setCurrentTab(tab);
    if (search !== undefined) {
      setActiveSearchQuery(search);
    }
    if (filter) {
      setActiveCategoryFilter(filter);
      updateUrl(tab, { category: filter });
      setTimeout(() => {
        const el = document.getElementById('product-catalog');
        if (el) {
          const yOffset = -75;
          const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 80);
    } else if (search) {
      setActiveCategoryFilter('all');
      setTimeout(() => {
        const el = document.getElementById('product-catalog');
        if (el) {
          const yOffset = -75;
          const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 80);
    } else {
      updateUrl(tab);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);



  return (
    <ErrorBoundary>
      <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-white text-slate-900 selection:bg-[#00478D] selection:text-white">
        
        {/* IN-APP BROWSER NOTICE (Zalo, Facebook, Messenger, TikTok) */}
        <InAppBrowserNotice />

        {/* DYNAMIC SEO HEAD CONTROLLER */}
        {(() => {
          const staticSeoMeta = STATIC_ROUTE_SEO[currentTab] || (currentTab === 'home' ? STATIC_ROUTE_SEO[`path:${currentPath}`] : undefined);
          return (
            <SEOHead
              product={currentTab === 'product-detail' ? selectedProduct : null}
              categorySlug={currentTab === 'home' ? activeCategoryFilter : undefined}
              title={staticSeoMeta?.title}
              description={staticSeoMeta?.description}
              canonicalUrl={staticSeoMeta?.canonicalUrl}
            />
          );
        })()}

        {/* 1. GLOBAL HEADER */}
        <Header
          currentTab={currentTab}
          cartCount={totalCartCount}
          onNavigate={handleNavigate}
          onSelectProduct={handleSelectProduct}
        />

        {/* 2. TOAST NOTIFICATION POPUP */}
        {toastMessage && (
          <div className="fixed top-24 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-sm shadow-2xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-top-3 duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">{toastMessage}</span>
            <button 
              onClick={() => setToastMessage(null)}
              className="text-slate-400 hover:text-white ml-2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* 3. MAIN PAGE ROUTING */}
        <main className="flex-1 flex flex-col">
          <React.Suspense fallback={
            <div className="min-h-[100dvh] bg-[#F8FAFC] flex items-center justify-center">
              <div className="w-8 h-8 border-3 border-[#00478D] border-t-transparent rounded-full animate-spin"></div>
            </div>
          }>
            {currentTab === 'home' && (
              <Home
                onNavigate={handleNavigate}
                onSelectProduct={handleSelectProduct}
                onAddToCart={handleAddToCart}
                initialFilter={activeCategoryFilter}
                initialSearch={activeSearchQuery}
                isRootHome={currentPath === '/'}
                    />
            )}

            {currentTab === 'product-detail' && selectedProduct && (
              <ProductDetail
                key={`${selectedProduct.id}-${selectedVariantKey}`}
                product={selectedProduct}
                onBack={() => handleNavigate('home')}
                onAddToCart={handleAddToCart}
                onSelectProduct={handleSelectProduct}
                onNavigate={handleNavigate}
              />
            )}

            {currentTab === 'document-center' && (
              <DocumentCenter
                onNavigate={handleNavigate}
              />
            )}

            {(currentTab === 'guide-robot-dresspack' || currentTab === 'guide-kdl-kdp' || currentTab === 'guide-smt-mro' || currentTab === 'guide-pa12-kdt' || currentTab === 'guide-qc-hios-zcut' || currentTab === 'guide-robotics-cnc' || currentTab === 'guide-soldering-tips' || currentTab === 'guide-dispensing-consumables' || currentTab === 'guide-mp-cable-accessories') && (
              <TechnicalGuide
                slug={
                  currentTab === 'guide-robot-dresspack'
                    ? 'huong-dan-chon-robot-dresspack'
                    : currentTab === 'guide-kdl-kdp'
                      ? 'huong-dan-chon-khung-tam-luon-cap-kdl-kdp'
                      : currentTab === 'guide-smt-mro'
                        ? 'huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt'
                        : currentTab === 'guide-pa12-kdt'
                          ? 'tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw'
                          : currentTab === 'guide-qc-hios-zcut'
                            ? 'huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc'
                            : currentTab === 'guide-robotics-cnc'
                              ? 'giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur'
                              : currentTab === 'guide-soldering-tips'
                                ? 'so-sanh-mui-han-t12-900m-t-500-series'
                                : currentTab === 'guide-dispensing-consumables'
                                  ? 'huong-dan-chon-xilanh-kim-bom-keo-ong-tron-ab'
                                  : 'huong-dan-chon-phu-kien-cap-robot-va-tu-dien-murrplastik'
                }
                onNavigate={handleNavigate}
                onSelectProduct={handleSelectProduct}
              />
            )}

            {currentTab === 'cart' && (
              <CartQuote
                cartItems={cartItems}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
                onNavigate={handleNavigate}
                onAddToCart={handleAddToCart}
              />
            )}

            {currentTab === 'robot-dresspack' && (
              <RobotConfigurator
                key={dresspackKey}
                onNavigate={handleNavigate}
                onAddToCart={handleAddToCart}
              />
            )}

            {currentTab === 'kdl-configurator' && (
              <KdlConfigurator
                onNavigate={handleNavigate}
                onAddToCart={handleAddToCart}
              />
            )}

            {currentTab === 'kdp-configurator' && (
              <KdpConfigurator
                onNavigate={handleNavigate}
                onAddToCart={handleAddToCart}
              />
            )}

            {currentTab === 'mp-chain-configurator' && (
              <MpChainConfigurator
                onNavigate={handleNavigate}
                onAddToCart={handleAddToCart}
              />
            )}
          </React.Suspense>
        </main>

        {/* 4. FLOATING ACTION WIDGETS (CONTACT HUB & BACK TO TOP >= 60%) */}
        <FloatingWidgets onOpenCart={() => handleNavigate('cart')} />

        {/* 4.5 SEASONAL PROMO POPUP (VIETNAMESE LOCALE ONLY, LAZY CHUNK + SINGLE CAMPAIGN) */}
        {locale === 'vi' && (
          <React.Suspense fallback={null}>
            <PromoPopup />
          </React.Suspense>
        )}

        {/* 5. GLOBAL FOOTER */}
        <Footer onNavigate={handleNavigate} />

      </div>
    </ErrorBoundary>
  );
}
