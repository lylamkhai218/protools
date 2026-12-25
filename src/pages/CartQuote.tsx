import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingCart, 
  Trash2, 
  Send, 
  FileSpreadsheet, 
  ArrowLeft, 
  CheckCircle2, 
  ShieldCheck, 
  Building2, 
  PhoneCall, 
  Mail, 
  User,
  ListPlus,
  Sparkles,
  Printer
} from 'lucide-react';
import { CartItem, Product } from '../types';
import { COMPANY_INFO, PRODUCTS } from '../data';
import { useTranslation } from '../i18n/LanguageContext';
import { getLocalizedProduct } from '../i18n/productTranslations';
import { getSafeBrand, cleanProductName } from '../utils/brandNormalizer';
import { createDraftRfqReference, createRfqCsv, createRfqPrintableHtml, createRfqXlsx, formatRfqVariantSpecifications, RfqExportDocument } from '../utils/rfqExport';
import { openRfqPrintDocument, triggerRfqDownload } from '../utils/rfqBrowserActions';
import { parseSuccessfulRfqSubmission } from '../utils/rfqSubmissionResponse';
import { isValidVietnamPhone, normalizeVietnamPhone } from '../utils/phoneValidation';
import { trackBeginRfq, trackContactClick, trackGenerateLead } from '../utils/analytics';
import { formatAttributionNote } from '../utils/attribution';

interface CartQuoteProps {
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onNavigate: (tab: string) => void;
  onAddToCart?: (product: Product, quantity?: number) => void;
}

export default function CartQuote({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onNavigate,
  onAddToCart
}: CartQuoteProps) {
  const { t, locale } = useTranslation();
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [factoryLocation, setFactoryLocation] = useState('');
  const [projectNote, setProjectNote] = useState('');
  const [hpFax, setHpFax] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [draftReferenceCode] = useState(() => createDraftRfqReference());
  const [submittedExportDocument, setSubmittedExportDocument] = useState<RfqExportDocument | null>(null);
  const [isLocalMockSubmission, setIsLocalMockSubmission] = useState(false);
  const trackedBeginRfqRef = useRef(false);

  useEffect(() => {
    if (!trackedBeginRfqRef.current && cartItems.length > 0) {
      trackedBeginRfqRef.current = true;
      trackBeginRfq(cartItems.length);
    }
  }, [cartItems.length]);

  // BOM Quick Order State
  const [showBomDrawer, setShowBomDrawer] = useState(false);
  const [bomInput, setBomInput] = useState('');
  const [bomStatusMessage, setBomStatusMessage] = useState<string | null>(null);

  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const createExportDocument = (
    referenceCode: string,
    sourceItems: CartItem[] = cartItems,
    options: { isLocalMock?: boolean; referenceLabel?: string } = {}
  ): RfqExportDocument => ({
    referenceCode,
    referenceLabel: options.referenceLabel,
    createdAt: new Date(),
    customer: {
      companyName: companyName.trim(),
      contactName: contactName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      deliveryLocation: factoryLocation.trim()
    },
    projectNote: projectNote.trim(),
    items: sourceItems.map(item => {
      const localizedProduct = getLocalizedProduct(item.product, locale);
      return {
        sku: item.product.sku,
        name: cleanProductName(localizedProduct.name),
        brand: getSafeBrand(item.product.brand, localizedProduct.name),
        quantity: item.quantity,
        unit: item.product.unit || '',
        referencePrice: item.product.price || 'Liên hệ báo giá',
        note: item.projectNote || '',
        specifications: formatRfqVariantSpecifications(item.product)
      };
    }),
    isLocalMock: options.isLocalMock
  });

  const markLocalMockSubmission = () => {
    const localReferenceCode = draftReferenceCode.replace(/^RFQ-DRAFT-/, 'RFQ-LOCAL-');
    setSubmittedExportDocument(createExportDocument(localReferenceCode, cartItems, {
      isLocalMock: true,
      referenceLabel: t('cart_rfq.draft_reference')
    }));
    setIsLocalMockSubmission(true);
    setIsSubmitting(false);
    setIsSubmitted(true);
    onClearCart();
  };

  const handleProcessBOM = (customText?: string) => {
    const rawText = customText !== undefined ? customText : bomInput;
    if (!rawText.trim()) {
      setBomStatusMessage('Vui lòng nhập ít nhất một mã SKU hoặc Part Number!');
      return;
    }

    const lines = rawText.split('\n');
    let addedCount = 0;
    const notFoundList: string[] = [];

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;

      // Format can be: "SKU, quantity" or "SKU \t quantity" or "SKU quantity" or just "SKU"
      let skuPart = trimmed;
      let qtyPart = 1;

      if (trimmed.includes(',')) {
        const parts = trimmed.split(',');
        skuPart = parts[0].trim();
        qtyPart = parseInt(parts[1]?.trim(), 10) || 1;
      } else if (trimmed.includes('\t')) {
        const parts = trimmed.split('\t');
        skuPart = parts[0].trim();
        qtyPart = parseInt(parts[1]?.trim(), 10) || 1;
      } else if (trimmed.includes(' ')) {
        const parts = trimmed.split(' ');
        const lastPart = parts[parts.length - 1];
        if (!isNaN(parseInt(lastPart, 10)) && parts.length > 1) {
          qtyPart = parseInt(lastPart, 10);
          skuPart = parts.slice(0, parts.length - 1).join(' ').trim();
        }
      }

      // Find matching product by SKU, ID or Name in PRODUCTS
      const matched = PRODUCTS.find(p => 
        p.sku.toLowerCase() === skuPart.toLowerCase() ||
        p.id.toLowerCase() === skuPart.toLowerCase() ||
        p.name.toLowerCase().includes(skuPart.toLowerCase()) ||
        (p.specs && Object.values(p.specs).some(val => val.toLowerCase().includes(skuPart.toLowerCase())))
      );

      if (matched && onAddToCart) {
        onAddToCart(matched, qtyPart);
        addedCount += 1;
      } else {
        notFoundList.push(skuPart);
      }
    });

    if (addedCount > 0) {
      const notFoundMsg = notFoundList.length > 0 ? ` (Không tìm thấy: ${notFoundList.join(', ')})` : '';
      setBomStatusMessage(`Thành công: Đã tự động thêm ${addedCount} thiết bị vào danh sách báo giá!${notFoundMsg}`);
      setBomInput('');
    } else {
      setBomStatusMessage(`Không tìm thấy mã phù hợp trong cơ sở dữ liệu (${notFoundList.join(', ')}). Vui lòng kiểm tra lại mã SKU.`);
    }
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Honeypot spam trap
    if (hpFax) {
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSubmitted(true);
        onClearCart();
      }, 500);
      return;
    }

    const cleanCompany = companyName.trim();
    const cleanContact = contactName.trim();
    const cleanPhone = normalizeVietnamPhone(phone);
    const cleanEmail = email.trim();

    if (!cleanCompany || !cleanPhone || !cleanContact) {
      setErrorMessage('Vui lòng điền đầy đủ Tên Doanh Nghiệp, Người Phụ Trách và Số Điện Thoại!');
      return;
    }

    if (!isValidVietnamPhone(cleanPhone)) {
      setErrorMessage('Số điện thoại không hợp lệ. Vui lòng nhập số di động 10 số (VD: 0915.168.824) hoặc số máy bàn doanh nghiệp 11 số (VD: 024.xxxx.xxxx).');
      return;
    }

    if (cleanEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(cleanEmail)) {
        setErrorMessage('Địa chỉ email không đúng định dạng. Vui lòng kiểm tra lại.');
        return;
      }
    }

    if (cartItems.length === 0) {
      setErrorMessage('Giỏ yêu cầu báo giá đang trống. Vui lòng chọn ít nhất 1 thiết bị.');
      return;
    }

    setIsSubmitting(true);

    const payload = {
      companyName: cleanCompany,
      contactName: cleanContact,
      phone: cleanPhone,
      email: cleanEmail,
      factoryLocation: factoryLocation.trim(),
      projectNote: [projectNote.trim(), formatAttributionNote()].filter(Boolean).join('\n'),
      hp_fax: hpFax,
      totalCount: totalItemsCount,
      items: cartItems.map((item, idx) => ({
        stt: idx + 1,
        sku: item.product.sku,
        name: cleanProductName(item.product.name),
        brand: getSafeBrand(item.product.brand, item.product.name),
        quantity: item.quantity,
        price: item.product.price || 'Báo giá dự án'
      }))
    };

    const isLocalDev = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
    let res: Response;
    try {
      res = await fetch('/api/submit_quote.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err: unknown) {
      if (isLocalDev) {
        console.warn('[LOCAL DEV MOCK] Backend /api/submit_quote.php không khả dụng trên Vite dev server, chuyển sang chế độ test thành công:', payload);
        markLocalMockSubmission();
        return;
      }

      setIsSubmitting(false);
      setErrorMessage('Không thể kết nối đến máy chủ tiếp nhận báo giá. Quý khách vui lòng gọi Hotline 0915.168.824 hoặc Zalo để được hỗ trợ tức thời.');
      return;
    }

    if (res.status === 404 && isLocalDev) {
      console.log('[LOCAL DEV MOCK] Đã tiếp nhận đơn B2B RFQ giả lập trên localhost:', payload);
      markLocalMockSubmission();
      return;
    }

    try {
      if (!res.ok) {
        const errPayload = await res.json().catch(() => null) as { message?: string } | null;
        throw new Error(errPayload?.message || `Máy chủ phản hồi mã lỗi: ${res.status}`);
      }

      let responseBody: unknown;
      try {
        responseBody = await res.json();
      } catch {
        throw new Error('Máy chủ trả về phản hồi không phải JSON hợp lệ. Yêu cầu báo giá chưa được xác nhận.');
      }

      const data = parseSuccessfulRfqSubmission(responseBody);
      const serverReference = data.rfq_id || '';
      trackGenerateLead(serverReference || draftReferenceCode, cartItems.length, false);
      setSubmittedExportDocument(createExportDocument(serverReference || draftReferenceCode, cartItems, {
        referenceLabel: serverReference ? t('cart_rfq.rfq_reference') : t('cart_rfq.draft_reference')
      }));
      setIsLocalMockSubmission(false);
      setIsSubmitting(false);
      setIsSubmitted(true);
      onClearCart();
    } catch (err: unknown) {
      setIsSubmitting(false);
      setErrorMessage(err instanceof Error ? err.message : 'Máy chủ không xác nhận tiếp nhận yêu cầu báo giá.');
    }
  };

  const handleExportCSV = (requestedDocument?: RfqExportDocument) => {
    setExportError(null);
    const exportDocument = requestedDocument || createExportDocument(draftReferenceCode);
    if (exportDocument.items.length === 0) return;
    const csvContent = createRfqCsv({
      name: COMPANY_INFO.name,
      fullNameEn: COMPANY_INFO.fullNameEn,
      taxId: COMPANY_INFO.taxId,
      address: COMPANY_INFO.headquartersFull,
      hotline: COMPANY_INFO.hotline,
      email: COMPANY_INFO.email,
      website: COMPANY_INFO.websiteName,
      logoUrl: `${window.location.origin}/logos/TTV_LOGO_Horizontal_Dark.svg`
    }, exportDocument);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    triggerRfqDownload(
      blob,
      `TTVina_${exportDocument.referenceCode.replace(/[^a-z0-9_-]/gi, '_')}.csv`
    );
  };

  const handleExportXLSX = (requestedDocument?: RfqExportDocument) => {
    setExportError(null);
    const exportDocument = requestedDocument || createExportDocument(draftReferenceCode);
    if (exportDocument.items.length === 0) return;
    const xlsxContent = createRfqXlsx({
      name: COMPANY_INFO.name,
      fullNameEn: COMPANY_INFO.fullNameEn,
      taxId: COMPANY_INFO.taxId,
      address: COMPANY_INFO.headquartersFull,
      hotline: COMPANY_INFO.hotline,
      email: COMPANY_INFO.email,
      website: COMPANY_INFO.websiteName,
      logoUrl: `${window.location.origin}/logos/TTV_LOGO_Horizontal_Dark.svg`
    }, exportDocument);
    const blob = new Blob([new Uint8Array(xlsxContent).buffer as ArrayBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    triggerRfqDownload(
      blob,
      `TTVina_${exportDocument.referenceCode.replace(/[^a-z0-9_-]/gi, '_')}.xlsx`
    );
  };

  const handleExportPDF = (requestedDocument?: RfqExportDocument) => {
    setExportError(null);
    const exportDocument = requestedDocument || createExportDocument(draftReferenceCode);
    if (exportDocument.items.length === 0) return;
    const opened = openRfqPrintDocument(createRfqPrintableHtml({
      name: COMPANY_INFO.name,
      fullNameEn: COMPANY_INFO.fullNameEn,
      taxId: COMPANY_INFO.taxId,
      address: COMPANY_INFO.headquartersFull,
      hotline: COMPANY_INFO.hotline,
      email: COMPANY_INFO.email,
      website: COMPANY_INFO.websiteName,
      logoUrl: `${window.location.origin}/logos/TTV_LOGO_Horizontal_Dark.svg`
    }, exportDocument));
    if (!opened) {
      setExportError(t('cart_rfq.pdf_popup_blocked'));
    }
  };

  if (isSubmitted) {
    return (
      <div className="flex-1 bg-slate-50/60 py-20">
        <div className="max-w-2xl mx-auto px-4 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl font-extrabold text-[#0F172A] uppercase">
              {isLocalMockSubmission ? t('cart_rfq.local_test_complete') : 'Yêu Cầu Báo Giá Đã Gửi Thành Công!'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
              {isLocalMockSubmission
                ? t('cart_rfq.local_mock_notice')
                : <>Đội ngũ Kỹ sư Dự án của Protools (T&T VINA) đã tiếp nhận danh mục thiết bị của quý công ty. Chúng tôi sẽ gửi Bảng báo giá chính thức kèm hồ sơ năng lực qua Email & Zalo trong vòng <strong className="text-slate-900">15 – 30 phút</strong>.</>}
            </p>
          </div>

          <div className="p-5 rounded-sm bg-white border border-slate-200 text-xs text-left space-y-2 max-w-md mx-auto shadow-2xs">
            <div className="font-bold text-slate-900 uppercase font-display border-b border-slate-100 pb-1.5 text-xs">
              Thông Tin Tiếp Nhận
            </div>
            <div>Doanh nghiệp: <strong>{companyName || 'Công ty T&T Partner'}</strong></div>
            <div>Người phụ trách: <strong>{contactName || 'Kỹ sư Thu mua'}</strong></div>
            <div>Số điện thoại: <strong>{phone || '0982.xxx.xxx'}</strong></div>
            {submittedExportDocument && (
              <div>{submittedExportDocument.referenceLabel || t('cart_rfq.rfq_reference')}: <strong className="font-mono">{submittedExportDocument.referenceCode}</strong></div>
            )}
            <div>Trạng thái: <span className={`font-semibold ${isLocalMockSubmission ? 'text-amber-700' : 'text-emerald-600'}`}>
              {isLocalMockSubmission ? t('cart_rfq.local_mock_notice') : 'Đã chuyển giao bộ phận B2B Sales'}
            </span></div>
          </div>

          {submittedExportDocument && (
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => handleExportCSV(submittedExportDocument)}
                className="min-h-11 px-4 rounded-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00478D]"
              >
                <FileSpreadsheet className="inline-block w-4 h-4 mr-2 align-middle" />{t('cart_rfq.download_csv')}
              </button>
              <button
                type="button"
                onClick={() => handleExportXLSX(submittedExportDocument)}
                className="min-h-11 px-4 rounded-xs bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs border border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00478D]"
              >
                <FileSpreadsheet className="inline-block w-4 h-4 mr-2 align-middle" />{t('cart_rfq.download_xlsx')}
              </button>
              <button
                type="button"
                onClick={() => handleExportPDF(submittedExportDocument)}
                className="min-h-11 px-4 rounded-xs bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs border border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00478D]"
              >
                <Printer className="inline-block w-4 h-4 mr-2 align-middle" />{t('cart_rfq.print_pdf')}
              </button>
            </div>
          )}

          {exportError && <p role="alert" className="text-sm text-red-700">{exportError}</p>}

          <div className="pt-2 flex justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                setIsSubmitted(false);
                onNavigate('home');
              }}
              className="min-h-11 px-8 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white font-display font-bold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00478D]"
            >
              Quay Về Trang Chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50/60 pb-20">
      
      {/* 1. HEADER */}
      <div className="bg-white border-b border-slate-200/80 py-10 bg-swiss-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#D97706] block mb-1">
                B2B Bulk Procurement Portal
              </span>
              <h1 className="font-display text-3xl font-extrabold text-[#0F172A] tracking-tight uppercase">
                {t('cart_rfq.title')} ({totalItemsCount})
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowBomDrawer(!showBomDrawer)}
                className="px-4 py-2 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <ListPlus className="w-3.5 h-3.5 text-amber-300" />
                <span>{showBomDrawer ? 'Đóng Công Cụ BOM' : 'Nhập Nhanh Mã BOM (Excel)'}</span>
              </button>

              <button
                onClick={() => onNavigate('home')}
                className="px-4 py-2 rounded-xs bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider border border-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Thêm Thiết Bị Khác</span>
              </button>

              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleExportCSV()}
                  className="min-h-11 px-4 rounded-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider border border-emerald-300 transition-colors flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00478D]"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{t('cart_rfq.download_csv')}</span>
                </button>
              )}
              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleExportXLSX()}
                  className="min-h-11 px-4 rounded-xs bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider border border-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00478D]"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>{t('cart_rfq.download_xlsx')}</span>
                </button>
              )}
              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleExportPDF()}
                  className="min-h-11 px-4 rounded-xs bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider border border-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00478D]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t('cart_rfq.print_pdf')}</span>
                </button>
              )}
            </div>
            {exportError && <p role="alert" className="text-sm text-red-700">{exportError}</p>}
          </div>
        </div>
      </div>

      {/* 2. MAIN CONTENT GRID */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* BOM Quick Order Section (MISUMI Style) */}
        {showBomDrawer && (
          <div className="mb-8 p-6 rounded-sm bg-white border-2 border-[#00478D] shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ListPlus className="w-5 h-5 text-[#00478D]" />
                <h2 className="font-display font-bold text-sm uppercase text-slate-900">
                  Công Cụ Nhập Nhanh Mã Linh Kiện Hàng Loạt (BOM Quick Quote)
                </h2>
              </div>
              <span className="text-[11px] font-mono text-slate-500">Chuẩn mua hàng nhà máy B2B</span>
            </div>

            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              Dán trực tiếp danh sách mã SKU / Part Number từ Excel hoặc bảng kê vật tư vào ô bên dưới. Định dạng hỗ trợ: <code className="bg-slate-100 px-1.5 py-0.5 rounded-xs font-mono text-slate-800">[Mã SKU], [Số lượng]</code> hoặc mỗi dòng một mã.
            </p>

            {/* Pre-filled BOM Sample Presets */}
            <div className="flex flex-wrap items-center gap-2 pt-3">
              <span className="text-[10px] uppercase font-bold text-slate-600">Nạp mẫu nhanh:</span>
              <button
                type="button"
                onClick={() => handleProcessBOM("TTPC-0320, 5\nPVN5224, 3\nTTPC-0299, 1")}
                className="px-2.5 py-1 rounded-xs bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-medium border border-slate-200 transition-colors cursor-pointer"
              >
                + Dây Chuyền Hàn &amp; Bắt Vít
              </button>
              <button
                type="button"
                onClick={() => handleProcessBOM("MP-1076, 10\nMP-1074, 5\nMP-1078, 2")}
                className="px-2.5 py-1 rounded-xs bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-medium border border-slate-200 transition-colors cursor-pointer"
              >
                + Xích Dẫn Cáp Robot Murrplastik
              </button>
              <button
                type="button"
                onClick={() => handleProcessBOM("PVN1561, 4\nTTPC-0314, 2\nPVN1956, 2")}
                className="px-2.5 py-1 rounded-xs bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-medium border border-slate-200 transition-colors cursor-pointer"
              >
                + Phòng Sạch ESD &amp; Kiểm Tra QC
              </button>
            </div>

            <div className="pt-3 space-y-3">
              <textarea
                rows={4}
                value={bomInput}
                onChange={(e) => setBomInput(e.target.value)}
                placeholder={"Ví dụ:\nTTPC-0320, 5\nPVN5224, 3\nMP-1076, 10\nPVN1956, 1"}
                className="w-full p-3 rounded-xs border border-slate-300 font-mono text-xs text-slate-900 focus:outline-none focus:border-[#00478D] bg-slate-50/50"
              />

              {bomStatusMessage && (
                <div className="p-3 rounded-xs bg-blue-50 border border-blue-200 text-xs font-semibold text-[#00478D] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" />
                  <span>{bomStatusMessage}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => handleProcessBOM()}
                  className="px-6 py-2.5 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase tracking-wider font-display transition-all flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <ListPlus className="w-4 h-4 text-amber-300" />
                  <span>Phân Tích &amp; Thêm Vào Báo Giá</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowBomDrawer(false)}
                  className="text-xs text-slate-500 hover:underline font-medium cursor-pointer"
                >
                  Đóng lại
                </button>
              </div>
            </div>
          </div>
        )}
        {cartItems.length === 0 ? (
          <div className="bg-white rounded-sm border border-slate-200 p-8 sm:p-14 text-center space-y-5 max-w-2xl mx-auto shadow-2xs">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <ShoppingCart className="w-8 h-8" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 uppercase">
              {t('cart_rfq.empty')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
              Quý khách có thể dán trực tiếp danh sách mã vật tư / Part Number (Murrplastik, Hakko, Quick, Hios...) bằng Công Cụ Nhập BOM hoặc gửi yêu cầu qua Zalo / Hotline để nhận báo giá B2B trong 15-30 phút.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowBomDrawer(true)}
                className="min-h-11 px-6 py-2.5 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase tracking-wider font-display transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <ListPlus className="w-4 h-4 text-amber-300" />
                <span>Mở Công Cụ Nhập Nhanh BOM (Excel)</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="min-h-11 px-6 py-2.5 rounded-xs bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold uppercase tracking-wider font-display border border-slate-300 transition-colors cursor-pointer"
              >
                Khám Phá Danh Mục Thiết Bị
              </button>
            </div>
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-3 text-xs">
              <a
                href={`https://zalo.me/${COMPANY_INFO.hotlineRaw}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackContactClick('zalo', 'cart_empty_zalo')}
                className="min-h-11 px-4 py-2 rounded-xs bg-[#0068FF] hover:bg-[#0055D4] text-white font-bold flex items-center gap-2 transition-colors"
              >
                <span className="w-4 h-4 rounded-full bg-white text-[#0068FF] font-black text-[10px] flex items-center justify-center">Z</span>
                <span>Gửi BOM Qua Zalo ({COMPANY_INFO.hotline})</span>
              </a>
              <a
                href={`tel:${COMPANY_INFO.hotlineRaw}`}
                onClick={() => trackContactClick('phone', 'cart_empty_hotline')}
                className="min-h-11 px-4 py-2 rounded-xs bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-2 transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                <span>Gọi Báo Giá: {COMPANY_INFO.hotline}</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            
            {/* Left Col (7/12): Items Table */}
            <div className="lg:col-span-7 space-y-4">
              
              <div className="bg-white rounded-sm border border-slate-200 shadow-2xs overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="font-display font-bold text-xs uppercase tracking-wider text-slate-700">
                    Danh Sách Thiết Bị Cần Báo Giá
                  </span>
                  <button
                    onClick={onClearCart}
                    className="text-xs text-red-600 hover:underline flex items-center gap-1 font-medium"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Xóa tất cả</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {cartItems.map((item) => {
                    const locProd = getLocalizedProduct(item.product, locale);
                    return (
                    <div key={item.product.id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      
                      <div className="flex items-center gap-4">
                        <img 
                          src={item.product.image} 
                          alt={locProd.name}
                          className="w-16 h-16 object-cover rounded-xs border border-slate-200 bg-white shrink-0"
                        />
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded-xs bg-[#00478D] text-white text-[9px] font-bold font-display uppercase">
                              {getSafeBrand(item.product.brand, locProd.name)}
                            </span>
                            <span className="text-[10px] font-mono text-slate-600">
                              SKU: {item.product.sku}
                            </span>
                          </div>

                          <h3 className="font-display text-sm font-bold text-slate-900 line-clamp-1">
                            {cleanProductName(locProd.name)}
                          </h3>

                          <div className="text-xs font-semibold text-[#00478D]">
                            {item.product.price || 'Giá thỏa thuận theo số lượng'}
                          </div>
                        </div>
                      </div>

                      {/* Quantity & Delete */}
                      <div className="flex items-center gap-4 self-end sm:self-center">
                        <div className="flex items-center border border-slate-200 rounded-xs bg-slate-50 h-9">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                            className="w-8 h-full text-slate-600 hover:bg-slate-200 transition-colors font-bold text-sm"
                          >
                            -
                          </button>
                          <span className="w-10 text-center text-xs font-mono font-bold text-slate-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="w-8 h-full text-slate-600 hover:bg-slate-200 transition-colors font-bold text-sm"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                          title="Xóa thiết bị"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                    );
                  })}
                </div>
              </div>

              {/* B2B Guarantee badges */}
              <div className="grid grid-cols-3 gap-3 text-center text-[11px] text-slate-600 bg-white p-4 rounded-sm border border-slate-200">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#00478D]" />
                  <span>100% Đầy đủ giấy tờ chứng từ</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Building2 className="w-4 h-4 text-[#D97706]" />
                  <span>Hỗ trợ hồ sơ thầu B2B</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Bảo hành chính hãng</span>
                </div>
              </div>

            </div>

            {/* Right Col (5/12): Procurement Form */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-sm border border-slate-200 shadow-sm p-6 sm:p-7 space-y-5">
                
                <div className="border-b border-slate-100 pb-3">
                  <h2 className="font-display text-lg font-bold text-[#0F172A] uppercase">
                    Thông Tin Doanh Nghiệp Nhận Báo Giá
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Chúng tôi sẽ lập bảng dự toán chi tiết và gửi lại cho quý công ty.
                  </p>
                </div>

                <form onSubmit={handleSubmitQuote} className="space-y-4 text-xs">
                  {errorMessage && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xs animate-in fade-in">
                      {errorMessage}
                    </div>
                  )}

                  {/* Anti-spam honeypot field */}
                  <div style={{ display: 'none' }} aria-hidden="true">
                    <label htmlFor="hp_fax">Fax</label>
                    <input
                      id="hp_fax"
                      name="hp_fax"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={hpFax}
                      onChange={(e) => setHpFax(e.target.value)}
                    />
                  </div>

                  <div>
                    <label htmlFor="rfq-company" className="font-bold text-slate-700 block mb-1">
                      Tên Doanh Nghiệp / Nhà Máy <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="rfq-company"
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="VD: Công ty TNHH Sản Xuất Công Nghiệp..."
                        className="w-full h-10 pl-9 pr-3 rounded-xs border border-slate-200 focus:outline-none focus:border-[#00478D] font-medium text-slate-800"
                      />
                      <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="rfq-contact" className="font-bold text-slate-700 block mb-1">
                        Người Phụ Trách / Kỹ Sư <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="rfq-contact"
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Họ và tên..."
                          className="w-full h-10 pl-9 pr-3 rounded-xs border border-slate-200 focus:outline-none focus:border-[#00478D] font-medium text-slate-800"
                        />
                        <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="rfq-phone" className="font-bold text-slate-700 block mb-1">
                        Số Điện Thoại / Zalo <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="rfq-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0915.xxx.xxx"
                          className="w-full h-10 pl-9 pr-3 rounded-xs border border-slate-200 focus:outline-none focus:border-[#00478D] font-medium text-slate-800"
                        />
                        <PhoneCall className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="rfq-email" className="font-bold text-slate-700 block mb-1">
                      Email Nhận File Báo Giá (PDF)
                    </label>
                    <div className="relative">
                      <input
                        id="rfq-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="purchasing@company.com"
                        className="w-full h-10 pl-9 pr-3 rounded-xs border border-slate-200 focus:outline-none focus:border-[#00478D] font-medium text-slate-800"
                      />
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="rfq-location" className="font-bold text-slate-700 block mb-1">
                      Khu Công Nghiệp / Địa Điểm Giao Hàng
                    </label>
                    <input
                      id="rfq-location"
                      type="text"
                      value={factoryLocation}
                      onChange={(e) => setFactoryLocation(e.target.value)}
                      placeholder="VD: KCN Liên Hà Thái, Thái Bình hoặc KCN Quế Võ, Bắc Ninh..."
                      className="w-full h-10 px-3 rounded-xs border border-slate-200 focus:outline-none focus:border-[#00478D] font-medium text-slate-800"
                    />
                  </div>

                  <div>
                    <label htmlFor="rfq-note" className="font-bold text-slate-700 block mb-1">
                      Yêu Cầu Kỹ Thuật Đặc Biệt (Nếu có)
                    </label>
                    <textarea
                      id="rfq-note"
                      rows={3}
                      value={projectNote}
                      onChange={(e) => setProjectNote(e.target.value)}
                      placeholder="Ghi chú về điện áp, xuất xứ, thời gian cần hàng hoặc yêu cầu demo chạy thử tại nhà máy..."
                      className="w-full p-2.5 rounded-xs border border-slate-200 focus:outline-none focus:border-[#00478D] font-medium text-slate-800 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-12 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white font-display font-bold text-sm uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span>Đang Xử Lý Gửi Báo Giá...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-amber-300" />
                        <span>{t('cart_rfq.btn_submit')}</span>
                      </>
                    )}
                  </button>

                  <div className="text-[10px] text-center text-slate-600 pt-1">
                    Bảo mật tuyệt đối thông tin doanh nghiệp theo tiêu chuẩn B2B.
                  </div>

                </form>

              </div>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
