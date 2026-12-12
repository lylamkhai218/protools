import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowLeft, 
  ShoppingCart, 
  ShieldCheck, 
  Building2, 
  CheckCircle2, 
  Check, 
  Copy, 
  PhoneCall, 
  Package, 
  ChevronRight,
  Sparkles,
  Truck,
  Tag,
  Plus,
  ArrowRight,
  ExternalLink,
  Layers,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X
} from 'lucide-react';
import { Product, SalesRepInfo, ProductVariant } from '../types';
import { PRODUCTS, COMPANY_INFO, getSalesRepForProduct } from '../data';
import { useTranslation } from '../i18n/LanguageContext';
import { getLocalizedProduct } from '../i18n/productTranslations';
import { generateProductSEODescription } from '../utils/seoDescription';
import { getRelatedEngineeringLinks } from '../utils/murrplastikTaxonomy';
import { getProductPath } from '../utils/slugify';
import { getSafeBrand, cleanProductName } from '../utils/brandNormalizer';
import { getVariantSpecColumns, getVariantSpecValue } from '../utils/variantSpecGrid';
import { trackContactClick, trackViewItem, trackViewTechnicalSpecs } from '../utils/analytics';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onSelectProduct: (product: Product) => void;
  onNavigate: (tab: string, filter?: string) => void;
}

export default function ProductDetail({ 
  product, 
  onBack, 
  onAddToCart, 
  onSelectProduct, 
  onNavigate 
}: ProductDetailProps) {
  const { t, locale } = useTranslation();
  const p = product ? getLocalizedProduct(product, locale) : product;
  const seoData = p ? generateProductSEODescription(p) : null;

  const defaultImage = product?.image || (PRODUCTS[0]?.image || '');
  const [selectedImage, setSelectedImage] = useState<string>(defaultImage);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [variantQuantities, setVariantQuantities] = useState<Record<string, number>>({});
  const [copiedSku, setCopiedSku] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'specs' | 'features' | 'docs'>('specs');

  const [copiedZaloQuote, setCopiedZaloQuote] = useState<boolean>(false);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // Close Lightbox on ESC key press
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen]);

  // Initialize and sync variant from URL query (?type= or ?variant=)
  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      const searchParams = new URLSearchParams(window.location.search);
      const param = (searchParams.get('type') || searchParams.get('variant') || '').toLowerCase().trim();
      
      const matched = product.variants.find(v => 
        v.id.toLowerCase() === param || 
        v.name.toLowerCase().includes(param) ||
        (v.sku && v.sku.toLowerCase() === param) ||
        (v.mpn && v.mpn.toLowerCase() === param)
      );

      setSelectedVariant(matched || product.variants[0]);
    } else {
      setSelectedVariant(null);
    }
  }, [product?.id, product?.variants]);

  const handleSelectVariant = (variant: ProductVariant) => {
    setSelectedVariant(variant);
    const initialImg = (variant.images && variant.images.length > 0)
      ? variant.images[0]
      : (variant.image || product.image);
    setSelectedImage(initialImg);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('type', variant.id);
      window.history.replaceState({}, '', url.toString());
    } catch (e) {
      console.warn('URL variant update failed:', e);
    }
  };

  const effectiveSku = selectedVariant?.sku || p?.sku || '';
  const effectiveMpn = selectedVariant?.mpn || p?.mpn;
  const effectiveName = selectedVariant ? `${cleanProductName(p?.name)} (${cleanProductName(selectedVariant.name)})` : cleanProductName(p?.name || '');
  const effectiveBrand = getSafeBrand(p?.brand || product.brand, effectiveName);
  const effectiveShortDesc = selectedVariant?.shortDesc || p?.shortDesc || seoData?.richDescription;
  const effectiveHighlights = selectedVariant?.highlights || p?.highlights;
  const effectiveSpecs = selectedVariant?.specs ? { ...p?.specs, ...selectedVariant.specs } : (p?.specs || {});
  const activeMeta = selectedVariant || p;
  const variantSpecColumns = useMemo(() => getVariantSpecColumns(product?.variants || []), [product?.id, product?.variants]);

  const productForVariant = (variant: ProductVariant | null): Product => variant ? {
    ...product,
    id: `${product.id}-${variant.id}`,
    name: `${product.name} (${variant.name})`,
    sku: variant.sku || product.sku,
    mpn: variant.mpn || product.mpn,
    hsCode: variant.hsCode || product.hsCode,
    countryOfOrigin: variant.countryOfOrigin || product.countryOfOrigin,
    grossWeight: variant.grossWeight ?? product.grossWeight,
    weightUnit: variant.weightUnit || product.weightUnit,
    moq: variant.moq ?? product.moq,
    packagingUnit: variant.packagingUnit ?? product.packagingUnit,
    packUnit: variant.packUnit || product.packUnit,
    verification: variant.verification || product.verification,
    variants: [variant],
    image: variant.image || product.image,
    specs: variant.specs ? { ...product.specs, ...variant.specs } : product.specs,
    shortDesc: variant.shortDesc || product.shortDesc,
    highlights: variant.highlights || product.highlights,
    unit: variant.unit || product.unit
  } : product;

  const handleCopy = (text: string, key: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(prev => prev === key ? null : prev);
    }, 2000);
  };

  const handleZaloFastQuote = (rep: SalesRepInfo) => {
    const canonicalLink = product ? `https://protools.com.vn${getProductPath(product)}` : window.location.href;
    const variantLine = selectedVariant ? `\n- Phân loại: ${selectedVariant.name} (SKU: ${effectiveSku})` : '';
    const inquiryText = `Chào T&T Vina, tôi cần báo giá thiết bị sau:\n- Tên sản phẩm: ${p?.name || product.name}${variantLine}\n- Mã SKU: ${effectiveSku}\n- Thương hiệu: ${effectiveBrand}\n- Số lượng dự kiến: ${quantity} ${selectedVariant?.unit || product.unit || 'cái/hộp'}\n- Link tham khảo: ${canonicalLink}\nNhờ Quý công ty phản hồi báo giá và tồn kho sớm giúp tôi. Xin cảm ơn!`;
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(inquiryText).catch(() => {});
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = inquiryText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
    } catch (err) {
      console.warn('Clipboard write fallback error:', err);
    }

    setCopiedZaloQuote(true);
    setTimeout(() => setCopiedZaloQuote(false), 3000);
    trackContactClick('zalo', 'product_detail_fast_quote');
    const targetUrl = rep.zaloUrl || `https://zalo.me/${rep.rawPhone}`;
    window.open(targetUrl, '_blank');
  };

  const handleAddToCartWithVariant = () => {
    onAddToCart(productForVariant(selectedVariant), quantity);
    onNavigate('cart');
  };

  const handleAddVariantRow = (variant: ProductVariant) => {
    const rowQuantity = Math.min(999, Math.max(1, Math.floor(variantQuantities[variant.id] || 1)));
    setVariantQuantities(current => ({ ...current, [variant.id]: rowQuantity }));
    handleSelectVariant(variant);
    onAddToCart(productForVariant(variant), rowQuantity);
    onNavigate('cart');
  };

  useEffect(() => {
    if (product) {
      setSelectedImage(product.image || '');
      setQuantity(1);
      setVariantQuantities({});
      setActiveTab('specs');
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      trackViewItem(product);
    }
  }, [product?.id, product?.image]);

  if (!product || !p) {
    return (
      <div className="flex-1 p-12 text-center">
        <p className="text-slate-500 text-sm">Không tìm thấy thông tin thiết bị.</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 bg-[#00478D] text-white rounded-xs text-xs font-bold">
          Quay lại danh mục
        </button>
      </div>
    );
  }

  const rawImages = (selectedVariant?.images && selectedVariant.images.length > 0)
    ? selectedVariant.images
    : (p.images && p.images.length > 0 ? p.images : [selectedVariant?.image || p.image]);

  // Robustly filter out known dummy/empty studio files
  const allImages = rawImages.filter(img => {
    if (!img) return false;
    // Exclude EVOCHAIN dummy studio images that are 1KB blanks
    if (img.includes('_studio.webp') && (img.includes('murr_C0') || img.includes('murr_C04') || img.includes('murr_C05'))) {
      return false;
    }
    return true;
  });

  const handleCopySku = () => {
    if (effectiveSku) {
      navigator.clipboard.writeText(effectiveSku);
      setCopiedSku(true);
      setTimeout(() => setCopiedSku(false), 2000);
    }
  };

  const relatedProducts = PRODUCTS.filter(item => item.id !== p.id && (item.categorySlug === p.categorySlug || item.category === product.category)).slice(0, 3);

  return (
    <div className="flex-1 bg-slate-50/60 pb-20">
      
      {/* 1. BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto whitespace-nowrap py-0.5">
            <button 
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#00478D] font-semibold text-slate-700 flex items-center gap-1 cursor-pointer transition-colors px-1.5 py-0.5 rounded-xs hover:bg-slate-100"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
              <span>{t('product_detail.breadcrumb_home')}</span>
            </button>

            <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />

            <button 
              type="button"
              onClick={() => onNavigate('home', p.categorySlug || 'all')}
              className="hover:text-[#00478D] font-medium text-slate-600 hover:underline cursor-pointer transition-colors px-1.5 py-0.5 rounded-xs hover:bg-slate-100 truncate max-w-[200px]"
              title={`Xem danh mục ${p.category}`}
            >
              {p.category}
            </button>

            <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />

            <button 
              type="button"
              onClick={() => onNavigate('home', effectiveBrand.toLowerCase().includes('murrplastik') ? 'murrplastik' : (p.categorySlug || 'all'))}
              className="hover:text-[#00478D] font-mono text-slate-500 hover:underline cursor-pointer transition-colors px-1.5 py-0.5 rounded-xs hover:bg-slate-100"
              title={`Lọc theo hãng ${effectiveBrand}`}
            >
              {effectiveBrand}
            </button>

            <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />

            <span className="font-bold text-slate-900 truncate max-w-[200px] sm:max-w-xs md:max-w-md" title={effectiveName}>
              {effectiveName}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={handleCopySku}
              className="flex items-center gap-1 text-[11px] text-slate-600 hover:text-[#00478D] bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-xs transition-colors cursor-pointer"
            >
              {copiedSku ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              <span>{copiedSku ? t('product_detail.sku_copied') : t('product_detail.copy_sku')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. PRODUCT HERO & STUDIO OVERVIEW */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-white rounded-sm border border-slate-200 shadow-[0_4px_25px_-5px_rgba(0,31,63,0.05)] p-6 sm:p-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            
            {/* Left: Studio Product Gallery */}
            <div className="lg:col-span-6 space-y-4">
              
              <div className="relative aspect-4/3 rounded-xs bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center p-6 group">
                {selectedImage || p.image ? (
                  <img 
                    src={selectedImage || p.image} 
                    alt={effectiveName}
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      const fallback = allImages.find(im => im && im !== (selectedImage || p.image));
                      if (fallback) {
                        setSelectedImage(fallback);
                      } else {
                        (e.target as HTMLElement).style.display = 'none';
                      }
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-6 text-slate-400">
                    <Package className="w-16 h-16 text-slate-300 mb-2" />
                    <span className="text-sm font-semibold text-slate-500">Hình ảnh thiết bị đang cập nhật</span>
                    <span className="text-xs text-slate-400 mt-1 max-w-xs">Liên hệ nhân sự phụ trách để nhận hình ảnh thực tế & catalog kỹ thuật</span>
                  </div>
                )}
                
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                  <span className="px-2.5 py-1 rounded-xs bg-[#00478D] text-white font-display font-bold text-xs uppercase tracking-wider">
                    {effectiveBrand}
                  </span>
                  <span className="px-2 py-0.5 rounded-xs bg-white/90 text-slate-800 text-[11px] font-mono border border-slate-200 font-bold">
                    SKU: {effectiveSku}
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <span className="px-2.5 py-1 rounded-xs bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>{p.stockLocation || t('catalog.in_stock')}</span>
                  </span>
                </div>

                {/* Lightbox Zoom Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    setZoomLevel(1);
                    setLightboxOpen(true);
                  }}
                  className="absolute bottom-3 right-3 z-10 px-2 py-1 rounded-xs bg-white/95 hover:bg-white text-slate-700 hover:text-[#00478D] text-[11px] font-bold border border-slate-200 shadow-xs flex items-center gap-1 cursor-pointer transition-colors"
                  title="Phóng to xem chi tiết"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Phóng to</span>
                </button>
              </div>

              {/* Technical Image Switcher (Clean Image-Only Thumbnails) */}
              {allImages.length > 1 && (
                <div className="grid grid-cols-3 gap-2">
                  {allImages.slice(0, 3).map((img, idx) => {
                    const isSelected = selectedImage === img || (!selectedImage && idx === 0);

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedImage(img)}
                        aria-label={`Hình ảnh ${idx + 1}`}
                        className={`h-16 sm:h-20 rounded-xs border transition-all cursor-pointer flex items-center justify-center p-1.5 overflow-hidden ${
                          isSelected 
                            ? 'border-[#00478D] bg-blue-50/40 ring-2 ring-[#00478D] shadow-xs' 
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img 
                          src={img} 
                          alt="" 
                          className="w-full h-full object-contain" 
                          onError={(e) => {
                            (e.target as HTMLElement).closest('button')?.remove();
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Fast Dispatch & Warehouse Commitment Banner */}
              <div className="p-3.5 rounded-xs bg-blue-50/70 border border-blue-200/80 text-xs space-y-1.5">
                <div className="flex items-center gap-2 text-[#00478D] font-bold">
                  <Truck className="w-4 h-4 text-[#00478D] shrink-0" />
                  <span>{t('product_detail.delivery_title')}</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px] pl-6">
                  • {t('product_detail.delivery_desc_1')}<br />
                  • {t('product_detail.delivery_desc_2')}
                </p>
              </div>

              {/* Trust Badge Grid */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center text-xs">
                <div className="p-2.5 rounded-xs bg-slate-50 border border-slate-100">
                  <ShieldCheck className="w-4 h-4 text-[#00478D] mx-auto mb-1" />
                  <span className="font-bold text-slate-800 block text-[11px]">{t('product_detail.co_cq_title')}</span>
                  <span className="text-slate-600 text-[10px]">{t('product_detail.co_cq_sub')}</span>
                </div>
                <div className="p-2.5 rounded-xs bg-slate-50 border border-slate-100">
                  <Building2 className="w-4 h-4 text-[#D97706] mx-auto mb-1" />
                  <span className="font-bold text-slate-800 block text-[11px]">{t('product_detail.warranty_title')}</span>
                  <span className="text-slate-600 text-[10px]">{t('product_detail.warranty_sub')}</span>
                </div>
                <div className="p-2.5 rounded-xs bg-slate-50 border border-slate-100">
                  <Package className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                  <span className="font-bold text-slate-800 block text-[11px]">{t('product_detail.nationwide_title')}</span>
                  <span className="text-slate-600 text-[10px]">{t('product_detail.nationwide_sub')}</span>
                </div>
              </div>

              {/* Core Highlights */}
              <div className="space-y-2 bg-slate-50 p-3.5 rounded-xs border border-slate-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  {t('product_detail.highlights_title')}
                </span>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {(effectiveHighlights || [
                    'Sản phẩm công nghiệp chính xác cao tiêu chuẩn nhà máy',
                    'Có đầy đủ chứng từ hàng hóa và bảo hành chính hãng',
                    'Hỗ trợ kỹ thuật lắp đặt & hướng dẫn vận hành'
                  ])
                  .filter((hl: string) => !hl.toLowerCase().includes('3 ảnh'))
                  .map((hl, idx) => {
                    let text = hl;
                    if (/co[\/, ]*cq/i.test(text)) {
                      text = text.replace(/đầy đủ co[\/, ]*cq[^\.,]*/gi, 'Đầy đủ giấy tờ chứng nhận');
                    }
                    return (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#00478D] shrink-0 mt-0.5" />
                        <span className="leading-snug">
                          {text.includes(': ') ? (
                            <>
                              <strong className="font-semibold text-slate-900">{text.split(': ')[0]}:</strong>{' '}
                              <span>{text.split(': ').slice(1).join(': ')}</span>
                            </>
                          ) : (
                            text
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Automotive Body Shop Case Study & Link for R-Tec Liner / Murrplastik */}
              {(product.id === '1081' || product.categorySlug === 'murrplastik' || product.brand === 'Murrplastik') && (
                <div className="p-4 rounded-xs bg-gradient-to-r from-slate-900 via-slate-800 to-[#00478D] text-white space-y-2.5 shadow-sm border border-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Ứng Dụng Ngành Sản Xuất Ô Tô (Automotive Body Shop)</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-xs bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-500/40">
                      Verified Case Study
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {t('product_detail.automotive_case_study')}
                  </p>
                  <div className="pt-1">
                    <a
                      href="https://protools.com.vn/murrplastik/industries/san-xuat-o-to/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xs bg-white text-[#00478D] hover:bg-amber-50 font-display font-bold text-xs uppercase tracking-wider transition-colors shadow-2xs cursor-pointer"
                    >
                      <span>{t('product_detail.view_auto_solution')}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#00478D]" />
                    </a>
                  </div>
                </div>
              )}

            </div>

            {/* Right: Product Technical Meta & B2B Volume Pricing */}
            <div className="lg:col-span-6 space-y-5">
              
              <div className="space-y-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#00478D] uppercase tracking-wider">
                    {p.category}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs text-slate-500 font-medium">{t('product_detail.origin_prefix')} {p.origin || 'Chính Hãng'}</span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  {effectiveName}
                </h1>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                  {effectiveShortDesc}
                </p>
              </div>

              {/* 2.1 VARIANT SELECTION (LOẠI MICROFIBER / LOẠI POLYESTER / KÍCH CỠ) */}
              {product.variants && product.variants.length > 0 && (
                <div className="p-3.5 sm:p-4 rounded-xs bg-slate-50 border border-slate-200/90 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#00478D]" />
                      <span>{product.variantLabel || 'Lựa chọn phân loại'}:</span>
                    </span>
                    {selectedVariant && (
                      <span className="text-[11px] font-mono font-bold text-[#00478D] bg-blue-100/70 px-2 py-0.5 rounded-xs border border-blue-200">
                        SKU: {effectiveSku}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {product.variants.map((v) => {
                      const isSelected = selectedVariant?.id === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleSelectVariant(v)}
                          className={`p-2.5 rounded-xs border text-left transition-all cursor-pointer relative flex items-center justify-between gap-2 ${
                            isSelected 
                              ? 'border-[#00478D] bg-white text-[#00478D] shadow-xs ring-1 ring-[#00478D]' 
                              : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected ? 'border-[#00478D] bg-[#00478D] text-white' : 'border-slate-300 bg-white'
                            }`}>
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </span>
                            <span className="text-xs font-bold font-display truncate">
                              {v.name}
                            </span>
                          </div>
                          {v.sku && (
                            <span className="text-[10px] font-mono text-slate-400 shrink-0">
                              {v.sku}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {product.variants && product.variants.length > 0 && (
                <section aria-labelledby="variant-spec-grid-title" className="space-y-3 pt-1">
                  <div>
                    <h3 id="variant-spec-grid-title" className="font-display text-sm font-bold text-slate-900">
                      {locale === 'vi' ? 'Thông số và số lượng theo SKU' : 'Specifications and quantity by SKU'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {variantSpecColumns.length > 0
                        ? (locale === 'vi' ? 'Chỉ hiển thị các thông số có giá trị khác nhau giữa các biến thể.' : 'Only specifications that differ between variants are shown.')
                        : (locale === 'vi' ? 'Chưa có thông số khác nhau được khai báo; vẫn có thể chọn số lượng theo từng SKU.' : 'No varying specifications are available; quantity selection by SKU is still available.')}
                    </p>
                  </div>
                  <div className="variant-spec-grid-scroll max-w-full overflow-x-auto rounded-xs border border-slate-200">
                    <table className="variant-spec-grid-table w-full min-w-[760px] text-left border-collapse text-xs">
                      <caption className="sr-only">{locale === 'vi' ? 'Bảng thông số và chọn số lượng theo SKU' : 'Variant specifications and quantity by SKU'}</caption>
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th scope="col" className="px-3 py-3 font-bold">SKU</th>
                          <th scope="col" className="px-3 py-3 font-bold">{locale === 'vi' ? 'Biến thể' : 'Variant'}</th>
                          {variantSpecColumns.map(column => <th scope="col" key={column} className="px-3 py-3 font-bold whitespace-nowrap">{column}</th>)}
                          <th scope="col" className="px-3 py-3 font-bold">{locale === 'vi' ? 'Số lượng' : 'Quantity'}</th>
                          <th scope="col" className="px-3 py-3 font-bold">{locale === 'vi' ? 'Thao tác' : 'Action'}</th>
                        </tr>
                      </thead>
                        <tbody className="divide-y divide-slate-200">
                          {product.variants.map(variant => (
                            <tr key={variant.id} className="bg-white">
                              <th scope="row" className="px-3 py-2.5 font-mono font-bold text-slate-900 whitespace-nowrap">
                                <span>{variant.sku || variant.id}</span>
                                {variant.mpn && (
                                  <span className="ml-1.5 inline-block rounded-xs bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                                    MPN
                                  </span>
                                )}
                              </th>
                            <td className="px-3 py-2.5 text-slate-700">{variant.name}</td>
                            {variantSpecColumns.map(column => <td key={column} className="px-3 py-2.5 text-slate-700 whitespace-nowrap">{getVariantSpecValue(variant, column)}</td>)}
                            <td className="px-3 py-2.5">
                              <input
                                type="number"
                                min="1"
                                max="999"
                                step="1"
                                value={variantQuantities[variant.id] || 1}
                                onChange={event => setVariantQuantities(current => ({ ...current, [variant.id]: Math.min(999, Math.max(1, parseInt(event.target.value, 10) || 1)) }))}
                                aria-label={`${locale === 'vi' ? 'Số lượng cho SKU' : 'Quantity for SKU'} ${variant.sku || variant.name}`}
                                className="h-12 w-20 rounded-xs border border-slate-300 px-2 text-center font-mono text-sm tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00478D]"
                              />
                            </td>
                            <td className="px-3 py-2.5">
                              <button type="button" onClick={() => handleAddVariantRow(variant)} aria-label={`${locale === 'vi' ? 'Thêm SKU vào giỏ' : 'Add SKU to cart'} ${variant.sku || variant.name}`} className="min-h-12 whitespace-nowrap rounded-xs bg-[#00478D] px-4 font-bold text-white hover:bg-[#003B75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00478D]">
                                {locale === 'vi' ? 'Thêm vào giỏ' : 'Add to quote'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Quantity Selector & Action CTA */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-slate-300 rounded-xs bg-white h-12">
                    <button
                      type="button"
                      aria-label={locale === 'vi' ? 'Giảm số lượng' : 'Decrease quantity'}
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-full text-slate-700 hover:bg-slate-100 font-bold text-base transition-colors cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      aria-label={locale === 'vi' ? 'Số lượng sản phẩm' : 'Product quantity'}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-14 h-full text-center text-sm font-mono font-bold text-slate-900 focus:outline-none border-x border-slate-200"
                    />
                    <button
                      type="button"
                      aria-label={locale === 'vi' ? 'Tăng số lượng' : 'Increase quantity'}
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-full text-slate-700 hover:bg-slate-100 font-bold text-base transition-colors cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCartWithVariant}
                    className="flex-1 h-12 px-6 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white font-display font-bold text-sm uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4 text-amber-300" />
                    <span>{t('product_detail.add_to_quote_btn')} ({quantity})</span>
                  </button>
                </div>

                {/* 1-Click Zalo Fast Quote Direct CTA */}
                {(() => {
                  const assignedRep = getSalesRepForProduct(p);
                  return (
                    <button
                      type="button"
                      onClick={() => handleZaloFastQuote(assignedRep)}
                      className="w-full h-11 px-4 rounded-xs bg-[#0068FF] hover:bg-[#0055D4] text-white font-display font-bold text-xs uppercase tracking-wider shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span className="w-5 h-5 rounded-full bg-white text-[#0068FF] font-black text-[10px] flex items-center justify-center shrink-0 shadow-2xs">Z</span>
                      <span className="truncate">
                        {copiedZaloQuote 
                          ? (locale === 'vi' ? 'Đã sao chép & Đang mở Zalo...' : 'Inquiry copied! Opening Zalo...') 
                          : (locale === 'vi' ? (
                            <>
                              <span className="hidden sm:inline">Nhận Báo Giá Nhanh Qua Zalo</span>
                              <span className="sm:hidden">Báo Giá Nhanh Zalo</span> ({quantity} cái - 15-30P)
                            </>
                          ) : (
                            <>
                              <span className="hidden sm:inline">Quick Zalo Quote</span>
                              <span className="sm:hidden">Zalo Quote</span> ({quantity} pcs - 15m)
                            </>
                          ))}
                      </span>
                    </button>
                  );
                })()}

                {/* Sales Rep / Contact Routing based on Sapo Tag */}
                {(() => {
                  const assignedRep = getSalesRepForProduct(p);
                  const isHotlineRep = assignedRep.rawPhone === COMPANY_INFO.hotlineRaw;

                  return (
                    <div className="bg-slate-50 border border-slate-200/90 rounded-xs p-3 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                          <PhoneCall className="w-3.5 h-3.5 text-[#00478D]" />
                          <span>{assignedRep.role}: {assignedRep.name}</span>
                        </span>
                        {!isHotlineRep && (
                          <span className="text-[10px] text-slate-500 font-mono hidden sm:inline-block">
                            Hotline: {COMPANY_INFO.hotline} (Mrs. Nhung)
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {/* Call Button */}
                        <div className="flex items-center gap-1">
                          <a
                            href={`tel:${assignedRep.rawPhone}`}
                            onClick={() => trackContactClick('phone', 'product_detail_call')}
                            className="flex-1 h-10 px-3 rounded-xs bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-[11px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer truncate"
                          >
                            <PhoneCall className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span className="truncate">Gọi {assignedRep.name}: {assignedRep.phone}</span>
                          </a>
                          <button
                            type="button"
                            onClick={(e) => {
                              trackContactClick('phone', 'product_detail_copy_phone');
                              handleCopy(assignedRep.rawPhone, 'pd_rep_phone', e);
                            }}
                            title={`Sao chép số ${assignedRep.name}`}
                            className="h-10 px-2.5 rounded-xs bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 transition-colors flex items-center justify-center cursor-pointer shrink-0"
                          >
                            {copiedKey === 'pd_rep_phone' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        {/* Zalo Button */}
                        <div className="flex items-center gap-1">
                          <a
                            href={assignedRep.zaloUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => trackContactClick('zalo', 'product_detail_zalo_rep')}
                            className="flex-1 h-10 px-3 rounded-xs bg-[#0068FF] hover:bg-[#0055D4] text-white font-display font-bold text-[11px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer truncate shadow-2xs"
                          >
                            <span className="w-4 h-4 rounded-full bg-white text-[#0068FF] font-black text-[9px] flex items-center justify-center shrink-0">Z</span>
                            <span className="truncate">Zalo {assignedRep.name}: {assignedRep.phone}</span>
                          </a>
                          <button
                            type="button"
                            onClick={(e) => {
                              trackContactClick('zalo', 'product_detail_copy_zalo');
                              handleCopy(assignedRep.rawPhone, 'pd_rep_zalo', e);
                            }}
                            title={`Sao chép số Zalo ${assignedRep.name}`}
                            className="h-10 px-2.5 rounded-xs bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 transition-colors flex items-center justify-center cursor-pointer shrink-0"
                          >
                            {copiedKey === 'pd_rep_zalo' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* 3. DETAILED TECHNICAL TABS (Swiss Precision Grid) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-sm border border-slate-200 shadow-xs overflow-hidden">
          
          {/* Tab Headers */}
          <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto">
            <button
              onClick={() => {
                setActiveTab('specs');
                trackViewTechnicalSpecs(effectiveSku || p.id, 'specs');
              }}
              className={`px-6 py-4 text-xs font-bold uppercase tracking-wider font-display border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'specs'
                  ? 'border-[#00478D] bg-white text-[#00478D]'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('product_detail.tab_specs')}
            </button>

            <button
              onClick={() => {
                setActiveTab('features');
                trackViewTechnicalSpecs(effectiveSku || p.id, 'features');
              }}
              className={`px-6 py-4 text-xs font-bold uppercase tracking-wider font-display border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'features'
                  ? 'border-[#00478D] bg-white text-[#00478D]'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('product_detail.tab_features')}
            </button>

            <button
              onClick={() => {
                setActiveTab('docs');
                trackViewTechnicalSpecs(effectiveSku || p.id, 'docs');
              }}
              className={`px-6 py-4 text-xs font-bold uppercase tracking-wider font-display border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'docs'
                  ? 'border-[#00478D] bg-white text-[#00478D]'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('product_detail.tab_docs')}
            </button>
          </div>

          {/* Tab Body */}
          <div className="p-6 sm:p-10">
            
            {/* Tab 1: Full Technical Specifications Table */}
            {activeTab === 'specs' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold uppercase text-[#0F172A]">
                    {t('product_detail.spec_heading')} ({effectiveName})
                  </h2>
                  <span className="text-xs text-slate-600 font-mono">{t('product_detail.unit_standard')}</span>
                </div>

                <div className="border border-slate-200 rounded-xs overflow-x-auto">
                  <table className="w-full min-w-[340px] text-left border-collapse text-xs">
                    <tbody className="divide-y divide-slate-200">
                      {(() => {
                        const baseEntries: Array<[string, string]> = Object.entries((effectiveSpecs && Object.keys(effectiveSpecs).length > 0) ? effectiveSpecs : {
                          'Hãng sản xuất': effectiveBrand,
                          'Mã sản phẩm (SKU)': effectiveSku || p.id,
                          'Chuyên mục': p.category || 'Linh kiện & Thiết bị công nghiệp',
                          'Kho hàng': p.stockLocation || 'VPGD & Kho Hà Nội',
                          'Tình trạng': (p.stock || 0) > 0 ? 'Sẵn hàng' : 'Liên hệ đặt hàng'
                        }).map(([k, v]) => [k, String(v)]);
                        const existingKeys = new Set(baseEntries.map(([k]) => k.toLowerCase()));
                        if (effectiveMpn && !existingKeys.has('mpn (mã hãng)')) {
                          baseEntries.push(['MPN (Mã hãng)', effectiveMpn]);
                        }
                        if (activeMeta?.hsCode && !existingKeys.has('mã hs (hs code)')) {
                          baseEntries.push(['Mã HS (HS Code)', activeMeta.hsCode]);
                        }
                        if (activeMeta?.moq !== undefined) {
                          baseEntries.push(['MOQ đặt hàng tối thiểu', `${activeMeta.moq}${activeMeta.packUnit ? ` ${activeMeta.packUnit}` : ''}`]);
                        }
                        if (activeMeta?.packagingUnit !== undefined) {
                          baseEntries.push(['Quy cách đóng gói', `${activeMeta.packagingUnit}${activeMeta.packUnit ? ` ${activeMeta.packUnit}` : ''}`]);
                        }
                        if (activeMeta?.grossWeight !== undefined) {
                          baseEntries.push(['Trọng lượng đơn vị', `${activeMeta.grossWeight}${activeMeta.weightUnit ? ` ${activeMeta.weightUnit}` : ''}`]);
                        }
                        return baseEntries;
                      })().map(([specKey, specVal], idx) => {
                        let displayVal = specKey === 'Hãng sản xuất' ? getSafeBrand(String(specVal), effectiveName) : specVal;
                        if (typeof displayVal === 'string' && /co[\/, ]*cq/i.test(displayVal)) {
                          displayVal = displayVal.replace(/đầy đủ co[\/, ]*cq[^\.,]*/gi, 'Đầy đủ giấy tờ, chứng từ');
                        }
                        return (
                          <tr key={specKey} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                            <td className="p-3.5 sm:p-4 font-bold text-slate-700 w-1/3 sm:w-1/4 border-r border-slate-200 bg-slate-50/50">
                              {specKey}
                            </td>
                            <td className="p-3.5 sm:p-4 font-mono font-medium text-slate-900">
                              {displayVal}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 2: Features & Included Accessories */}
            {activeTab === 'features' && (
              <div className="space-y-8">
                <div className="space-y-3">
                  <h2 className="font-display text-lg font-bold uppercase text-[#0F172A]">
                    {t('product_detail.features_heading')}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {((p.features && p.features.length > 0) 
                      ? p.features 
                      : (p.highlights && p.highlights.length > 0) 
                        ? p.highlights 
                        : (seoData?.defaultHighlights || [
                            'Hoạt động bền bỉ 24/7 trong môi trường sản xuất công nghiệp',
                            'Độ chính xác và độ lặp lại cao theo tiêu chuẩn quốc tế',
                            'Dễ dàng tích hợp vào hệ thống dây chuyền tự động hóa',
                            'Sẵn sàng phụ tùng và linh kiện thay thế chính hãng'
                          ])
                    )
                    .filter((feat: string) => !feat.toLowerCase().includes('3 ảnh'))
                    .map((rawFeat, i) => {
                      let feat = rawFeat;
                      if (/co[\/, ]*cq/i.test(feat)) {
                        feat = feat.replace(/đầy đủ co[\/, ]*cq[^\.,]*/gi, 'Đầy đủ giấy tờ chứng nhận');
                      }
                      return (
                        <div key={i} className="p-4 rounded-xs bg-slate-50 border border-slate-200 flex items-start gap-3">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="text-xs text-slate-700 leading-relaxed">
                            {feat.includes(': ') ? (
                              <>
                                <strong className="font-semibold text-slate-900 block mb-0.5">{feat.split(': ')[0]}</strong>
                                <span>{feat.split(': ').slice(1).join(': ')}</span>
                              </>
                            ) : (
                              feat
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {p.includedAccessories && p.includedAccessories.length > 0 && (
                  <div className="space-y-3 pt-6 border-t border-slate-200">
                    <h3 className="font-display text-base font-bold uppercase text-[#0F172A] flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#00478D]"></span>
                      <span>{t('product_detail.accessories_heading')}</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {p.includedAccessories.map((acc, i) => (
                        <div key={i} className="p-3.5 rounded-xs bg-slate-50 border border-slate-200 flex items-center gap-2.5 hover:border-slate-300 transition-colors">
                          <CheckCircle2 className="w-4 h-4 text-[#00478D] shrink-0" />
                          <span className="text-xs text-slate-800 font-medium leading-tight">{acc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Chứng Từ Hàng Hóa & Factory Technical Support */}
            {activeTab === 'docs' && (
              <div className="space-y-6">
                <h2 className="font-display text-lg font-bold uppercase text-[#0F172A]">
                  {t('product_detail.docs_heading')}
                </h2>

                <div className="p-5 rounded-xs bg-blue-50/60 border border-blue-200 space-y-3 text-xs">
                  <div className="flex items-center gap-2 text-[#00478D] font-bold">
                    <ShieldCheck className="w-5 h-5" />
                    <span>{t('product_detail.docs_sub')}</span>
                  </div>
                  <ul className="space-y-1.5 text-slate-700 pl-7 list-disc">
                    <li>{t('product_detail.doc_1')}</li>
                    <li>{t('product_detail.doc_2')}</li>
                    <li>{t('product_detail.doc_3')}</li>
                    <li>{t('product_detail.doc_4')}</li>
                  </ul>
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <a 
                      href={`tel:${COMPANY_INFO.hotlineRaw}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#00478D] text-white rounded-xs font-bold text-xs hover:bg-[#003B75] transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-amber-300" />
                      <span>{t('product_detail.tech_support_hotline')}: {COMPANY_INFO.hotline}</span>
                    </a>
                  </div>
                </div>
                {(() => {
                  const eng = getRelatedEngineeringLinks(product);
                  if (!eng.group || eng.links.length === 0) return null;
                  return (
                    <div className="p-5 rounded-xs bg-slate-50 border border-slate-200 space-y-3 text-xs">
                      <div className="font-bold text-slate-900 uppercase">
                        Công cụ CAD &amp; Tài liệu Murrplastik ({eng.group.code} - {eng.group.nameEn})
                      </div>
                      <div className="flex flex-wrap gap-2.5">
                        {eng.links.map(link => (
                          <a
                            key={link.href}
                            href={link.href}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-white border border-slate-200 hover:border-[#00478D] text-[#00478D] font-semibold"
                          >
                            <span className="text-[10px] font-mono uppercase text-slate-500">[{link.badge}]</span>
                            <span>{link.label}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

          </div>

        </div>
      </div>

      {/* 3.5 MURRPLASTIK 5-GROUP TAXONOMY & CAD CONFIGURATOR CROSS-LINKS */}
      {(() => {
        const eng = getRelatedEngineeringLinks(product);
        if (!eng.group || eng.links.length === 0) return null;
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div className="p-4 sm:p-5 rounded-sm bg-slate-50 border border-slate-200 space-y-3">
              <div>
                <div className="text-[11px] font-mono font-bold uppercase text-[#00478D]">
                  Murrplastik {eng.group.code} • {eng.group.nameVi}
                </div>
                <p className="text-xs text-slate-600 mt-1">{eng.group.description}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {eng.links.map(link => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xs bg-white border border-slate-200 hover:border-[#00478D] text-xs font-semibold text-slate-800 hover:text-[#00478D]"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 4. CROSS-BRAND EQUIVALENTS & COMPATIBLE ACCESSORIES */}
      {relatedProducts.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#00478D] block">
                Cross-Reference & Accessories
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 uppercase">
                {t('product_detail.cross_ref_heading')}
              </h2>
            </div>
            <button 
              onClick={() => onNavigate('home')}
              className="text-xs font-bold text-[#00478D] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{t('product_detail.view_all_devices')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {relatedProducts.map((rel) => {
              const relLoc = getLocalizedProduct(rel, locale);
              return (
                <div 
                  key={rel.id}
                  className="rounded-sm bg-white border border-slate-200 hover:border-[#00478D] shadow-xs hover:shadow-lg transition-all p-2.5 sm:p-4 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between text-[9px] sm:text-[10px] mb-1.5 sm:mb-2">
                      <span className="font-mono font-bold text-slate-500 truncate max-w-[55%]">{relLoc.sku}</span>
                      <span className="font-bold text-[#00478D] bg-blue-50 px-1 sm:px-1.5 py-0.5 rounded-xs shrink-0">{getSafeBrand(relLoc.brand, relLoc.name)}</span>
                    </div>

                    <div 
                      onClick={() => {
                        onSelectProduct(rel);
                        setSelectedImage(rel.image);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="h-28 sm:h-36 bg-slate-50 rounded-xs border border-slate-100 p-2 flex items-center justify-center overflow-hidden cursor-pointer mb-2 sm:mb-3 group-hover:bg-blue-50/20 transition-colors"
                    >
                      <img src={relLoc.image} alt={relLoc.name} className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200" />
                    </div>

                    <h3 
                      onClick={() => {
                        onSelectProduct(rel);
                        setSelectedImage(rel.image);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="font-display font-bold text-xs text-slate-900 group-hover:text-[#00478D] transition-colors line-clamp-2 cursor-pointer min-h-[32px]"
                    >
                      {relLoc.name}
                    </h3>
                  </div>

                  <div className="pt-2 sm:pt-3 mt-1.5 sm:mt-2 border-t border-slate-100 flex items-center gap-1 sm:gap-2">
                    <button
                      onClick={() => {
                        onSelectProduct(rel);
                        setSelectedImage(rel.image);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex-1 h-7 sm:h-8 rounded-xs bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] sm:text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      {t('product_detail.detail_btn')}
                    </button>
                    <button
                      onClick={() => onAddToCart(rel, 1)}
                      className="h-7 sm:h-8 px-1.5 sm:px-2.5 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-[10px] sm:text-[11px] font-bold transition-colors flex items-center gap-0.5 sm:gap-1 cursor-pointer shrink-0"
                      title="Thêm vào báo giá"
                    >
                      <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span className="hidden sm:inline">{t('product_detail.quote_btn')}</span>
                      <span className="sm:hidden">{t('product_detail.quote_btn')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LIGHTBOX MODAL FOR HD 2D DRAWING & WAREHOUSE PHOTO ZOOM */}
      {lightboxOpen && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between text-white max-w-7xl mx-auto w-full pb-3 border-b border-white/10" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 truncate pr-4">
              <span className="font-bold text-sm sm:text-base text-white truncate">{effectiveName}</span>
              <span className="text-xs text-slate-400 font-mono shrink-0">({effectiveSku})</span>
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
              {/* Zoom Controls */}
              <button
                type="button"
                onClick={() => setZoomLevel(prev => Math.max(0.75, prev - 0.25))}
                className="p-1.5 rounded-xs bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Thu nhỏ"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="px-2 py-1 rounded-xs bg-white/10 hover:bg-white/20 text-white text-xs font-mono transition-colors cursor-pointer"
                title="Đặt lại 100%"
              >
                {Math.round(zoomLevel * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(prev => Math.min(3, prev + 0.25))}
                className="p-1.5 rounded-xs bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Phóng to"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-1.5 ml-2 rounded-xs bg-rose-500/80 hover:bg-rose-500 text-white transition-colors cursor-pointer"
                title="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Zoomable Viewport */}
          <div 
            className="flex-1 flex items-center justify-center overflow-auto p-4 my-2 cursor-pointer"
            onClick={() => setLightboxOpen(false)}
          >
            <img 
              src={selectedImage || p.image} 
              alt={effectiveName}
              onClick={(e) => e.stopPropagation()}
              style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.15s ease-out' }}
              className="max-h-[75vh] max-w-[85vw] object-contain select-none shadow-2xl cursor-default"
            />
          </div>

          {/* Bottom Switcher inside Modal (Clean Image Thumbnails) */}
          {allImages.length > 1 && (
            <div className="flex items-center justify-center gap-2 max-w-xl mx-auto w-full pt-2" onClick={(e) => e.stopPropagation()}>
              {allImages.map((img, idx) => {
                const isSelected = selectedImage === img || (!selectedImage && idx === 0);

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedImage(img);
                      setZoomLevel(1);
                    }}
                    aria-label={`Ảnh ${idx + 1}`}
                    className={`w-12 h-12 rounded-xs border p-1 transition-all cursor-pointer flex items-center justify-center overflow-hidden ${
                      isSelected 
                        ? 'bg-white/20 border-white ring-2 ring-white shadow-md' 
                        : 'bg-white/5 hover:bg-white/10 border-white/20 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
