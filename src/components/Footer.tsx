import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  ArrowUpRight,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import { COMPANY_INFO } from '../data';
import { useTranslation } from '../i18n/LanguageContext';
import { trackContactClick } from '../utils/analytics';

interface FooterProps {
  onNavigate: (tab: string, filter?: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const { t } = useTranslation();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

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

  return (
    <footer className="bg-slate-900 text-slate-300 border-t-4 border-[#00478D] relative overflow-hidden">
      {/* Background Precision Ambient Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none"></div>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8">
          
          {/* Column 1: Company Profile & Addresses with Google Maps (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-1">
              <h3 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white uppercase">
                {COMPANY_INFO.fullNameEn}
              </h3>
              <div className="text-xs font-bold text-slate-300 tracking-wide uppercase">
                {COMPANY_INFO.name}
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              {t('footer.slogan')}
            </p>

            <div className="pt-1 space-y-3.5 text-xs">
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-[#00478D] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-200">{t('footer.hq_label')}</span>
                  <span className="text-slate-400 block mt-0.5">{t('company.address_hq', COMPANY_INFO.headquarters)}</span>
                  <span className="text-slate-400 block mt-0.5 font-mono text-[11px]">Mã số thuế: <strong className="text-slate-200">{COMPANY_INFO.taxId}</strong></span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-semibold text-slate-200">{t('footer.wh_label')}</span>
                  <span className="text-slate-400 block mt-0.5">{t('company.address_wh', COMPANY_INFO.vpgdAndWarehouse)}</span>
                  
                  {/* Google Maps Actions */}
                  <a 
                    href={COMPANY_INFO.mapUrlLinhNam} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-amber-300 hover:text-amber-200 hover:underline font-semibold mt-1"
                  >
                    <span>{t('footer.directions_maps')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  {/* Embedded Google Map Facade / Lazy Iframe Directly Below Linh Nam */}
                  <div className="mt-2.5 rounded-xs overflow-hidden border border-slate-700/80 shadow-md">
                    {isMapLoaded ? (
                      <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d783.13591034401!2d105.88146848700326!3d20.982886742453424!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135af26d2bb1e0f%3A0x65f178554a3bb4aa!2zQ8O0bmcgdHkgVE5ISCBDw7RuZyBuZ2hp4buHcCBUJlQgVmluYQ!5e0!3m2!1svi!2s!4v1788060518008!5m2!1svi!2s"
                        width="100%"
                        height="200"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        title={t('footer.map_iframe_title')}
                        className="w-full block"
                      />
                    ) : (
                      <div className="bg-slate-800/90 h-[200px] flex flex-col items-center justify-center p-4 text-center">
                        <MapPin className="w-6 h-6 text-[#D97706] mb-2 animate-bounce" />
                        <span className="text-xs font-semibold text-slate-200 block mb-1">
                          {t('footer.map_linhnam_title')}
                        </span>
                        <span className="text-xs text-slate-400 block mb-3">
                          {t('footer.map_interactive_sub')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsMapLoaded(true)}
                          className="px-3 py-1.5 bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold rounded-xs transition-colors cursor-pointer shadow-xs"
                        >
                          {t('footer.load_interactive_map')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Right Macro Section (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Top Row: Danh Mục Thiết Bị & Liên Hệ / Báo Giá */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pb-6 border-b border-slate-800/80">
              
              {/* Sub-col A: Product Solution Groups */}
              <div className="space-y-3.5">
                <h4 className="font-display font-bold text-sm tracking-wider text-white uppercase border-b border-slate-800 pb-2">
                  {t('footer.categories_title')}
                </h4>
                <ul className="space-y-2.5 text-xs text-slate-400">
                  <li>
                    <button 
                      onClick={() => onNavigate('home', 'thiet-bi-han')} 
                      className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00478D] shrink-0"></span>
                      <span>{t('footer.cat_soldering')}</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => onNavigate('home', 'may-bat-vit-nha-vit')} 
                      className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00478D] shrink-0"></span>
                      <span>{t('footer.cat_screwdrivers')}</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => onNavigate('home', 'dung-cu-bom-keo')} 
                      className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00478D] shrink-0"></span>
                      <span>{t('footer.cat_dispensing')}</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => onNavigate('home', 'may-cat-bang-dinh-tu-dong')} 
                      className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00478D] shrink-0"></span>
                      <span>{t('footer.cat_tape')}</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => onNavigate('home', 'thiet-bi-kiem-tra')} 
                      className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00478D] shrink-0"></span>
                      <span>{t('footer.cat_testing')}</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => onNavigate('home', 'camera-kinh-soi-cong-nghiep')} 
                      className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00478D] shrink-0"></span>
                      <span>{t('footer.cat_microscope')}</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => onNavigate('home', 'dung-cu-chong-tinh-dien')} 
                      className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00478D] shrink-0"></span>
                      <span>{t('footer.cat_esd')}</span>
                    </button>
                  </li>
                  <li className="pt-2 border-t border-slate-800/80">
                    <a
                      href="/murrplastik/"
                      className="text-red-400 hover:text-red-300 font-bold transition-colors flex items-center justify-between group"
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E30613] animate-pulse shrink-0"></span>
                        <span>{t('footer.cat_murr')}</span>
                      </span>
                      <ExternalLink className="w-3 h-3 text-red-400 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </li>
                </ul>
              </div>

              {/* Sub-col B: Direct Contacts Roster */}
              <div className="space-y-3.5">
                <h4 className="font-display font-bold text-sm tracking-wider text-white uppercase border-b border-slate-800 pb-2">
                  {t('footer.consult_quote_title')}
                </h4>
                
                <div className="space-y-2.5 text-xs">
                  {/* Hotline */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-200">{t('footer.hotline_label')}</span>
                    <a
                      href={`tel:${COMPANY_INFO.hotlineRaw}`}
                      onClick={() => trackContactClick('phone', 'footer_hotline')}
                      className="text-emerald-300 font-bold hover:underline font-mono"
                    >
                      {COMPANY_INFO.hotline}
                    </a>
                    <button
                      type="button"
                      onClick={(e) => {
                        trackContactClick('phone', 'footer_copy_hotline');
                        handleCopy(COMPANY_INFO.hotlineRaw, 'foot_hotline', e);
                      }}
                      title="Sao chép Hotline"
                      className="p-1 rounded-xs hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copiedKey === 'foot_hotline' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>

                  {/* Kinh Doanh & Bán Hàng */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-200">{t('footer.sales_label')}</span>
                    {COMPANY_INFO.salesTeam.map((rep, idx) => (
                      <React.Fragment key={rep.rawPhone}>
                        {idx > 0 && <span className="text-slate-500">•</span>}
                        <a
                          href={rep.zaloUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => trackContactClick('zalo', 'footer_sales_zalo')}
                          className="text-sky-300 hover:underline"
                        >
                          {rep.name} ({rep.phone})
                        </a>
                        <button
                          type="button"
                          onClick={(e) => {
                            trackContactClick('zalo', 'footer_copy_sales');
                            handleCopy(rep.rawPhone, `foot_${rep.rawPhone}`, e);
                          }}
                          title={`Sao chép số ${rep.name}`}
                          className="p-1 rounded-xs hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                          {copiedKey === `foot_${rep.rawPhone}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Hỗ Trợ Kỹ Thuật (Mr. Phong, Mr. Hai) */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-200">Kỹ Thuật:</span>
                    {COMPANY_INFO.techTeam.map((tech, idx) => (
                      <React.Fragment key={tech.rawPhone}>
                        {idx > 0 && <span className="text-slate-500">•</span>}
                        <a
                          href={`tel:${tech.rawPhone}`}
                          onClick={() => trackContactClick('phone', 'footer_tech_call')}
                          className="text-sky-300 hover:underline"
                        >
                          {tech.name} ({tech.phone})
                        </a>
                        <button
                          type="button"
                          onClick={(e) => {
                            trackContactClick('phone', 'footer_copy_tech');
                            handleCopy(tech.rawPhone, `foot_${tech.rawPhone}`, e);
                          }}
                          title={`Sao chép số ${tech.name}`}
                          className="p-1 rounded-xs hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                          {copiedKey === `foot_${tech.rawPhone}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Kinh Doanh Murrplastik */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-200">{t('footer.murr_sales_label')}</span>
                    <a
                      href={COMPANY_INFO.murrSalesTeam[0].zaloUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => trackContactClick('zalo', 'footer_murr_zalo')}
                      className="text-sky-300 hover:underline"
                    >
                      {COMPANY_INFO.murrSalesTeam[0].name} ({COMPANY_INFO.murrSalesTeam[0].phone})
                    </a>
                    <button
                      type="button"
                      onClick={(e) => {
                        trackContactClick('zalo', 'footer_copy_murr');
                        handleCopy(COMPANY_INFO.murrSalesTeam[0].rawPhone, 'foot_binh', e);
                      }}
                      title="Sao chép số Mr. Bình"
                      className="p-1 rounded-xs hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copiedKey === 'foot_binh' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                    <span className="text-slate-500">•</span>
                    <a
                      href={COMPANY_INFO.murrSalesTeam[1].zaloUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => trackContactClick('zalo', 'footer_murr_zalo')}
                      className="text-sky-300 hover:underline"
                    >
                      {COMPANY_INFO.murrSalesTeam[1].name} ({COMPANY_INFO.murrSalesTeam[1].phone})
                    </a>
                    <button
                      type="button"
                      onClick={(e) => {
                        trackContactClick('zalo', 'footer_copy_murr');
                        handleCopy(COMPANY_INFO.murrSalesTeam[1].rawPhone, 'foot_khai', e);
                      }}
                      title="Sao chép số Mr. Khải"
                      className="p-1 rounded-xs hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copiedKey === 'foot_khai' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>

                  {/* Phòng Dự Án */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-amber-300">{t('footer.project_dept_label')}</span>
                    <a
                      href={`tel:${COMPANY_INFO.projectDept.rawPhone}`}
                      onClick={() => trackContactClick('phone', 'footer_project_call')}
                      className="text-amber-200 hover:underline font-mono font-bold"
                    >
                      {COMPANY_INFO.projectDept.phone} ({COMPANY_INFO.projectDept.name})
                    </a>
                    <button
                      type="button"
                      onClick={(e) => {
                        trackContactClick('phone', 'footer_copy_project');
                        handleCopy(COMPANY_INFO.projectDept.rawPhone, 'foot_project_thanh', e);
                      }}
                      title="Sao chép số Phòng Dự Án"
                      className="p-1 rounded-xs hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copiedKey === 'foot_project_thanh' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>

                  {/* Email */}
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <span className="font-semibold text-slate-200">{t('footer.email_label')}</span>
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      onClick={() => trackContactClick('email', 'footer_email')}
                      className="text-sky-300 hover:underline font-mono"
                    >
                      {COMPANY_INFO.email}
                    </a>
                    <button
                      type="button"
                      onClick={(e) => {
                        trackContactClick('email', 'footer_copy_email');
                        handleCopy(COMPANY_INFO.email, 'foot_email', e);
                      }}
                      title="Sao chép Email"
                      className="p-1 rounded-xs hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copiedKey === 'foot_email' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Row: Featured Products */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display font-bold text-sm tracking-wider text-white uppercase">
                  {t('footer.featured_title')}
                </h4>
                <span className="text-xs text-slate-400 hidden sm:inline">{t('footer.featured_origin')}</span>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => window.open('https://protools.com.vn/murrplastik', '_blank')}
                  className="p-2.5 rounded-sm bg-slate-800/80 border border-slate-700/60 hover:border-slate-500 transition-all text-left group cursor-pointer"
                >
                  <div className="text-xs font-bold text-slate-100 flex items-center justify-between">
                    <span className="truncate group-hover:text-[#00478D]">{t('footer.feat_murr_title')}</span>
                    <span className="text-xs text-slate-400 font-mono shrink-0 ml-1">{t('footer.feat_murr_country')}</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 line-clamp-1 group-hover:text-slate-300">
                    {t('footer.feat_murr_sub')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('home', 'dung-cu-bom-keo')}
                  className="p-2.5 rounded-sm bg-slate-800/80 border border-slate-700/60 hover:border-slate-500 transition-all text-left group cursor-pointer"
                >
                  <div className="text-xs font-bold text-slate-100 flex items-center justify-between">
                    <span className="truncate group-hover:text-[#00478D]">{t('footer.feat_glue_title')}</span>
                    <span className="text-xs text-slate-400 font-mono shrink-0 ml-1">0.01ml</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 line-clamp-1 group-hover:text-slate-300">
                    {t('footer.feat_glue_sub')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('home', 'may-bat-vit-nha-vit')}
                  className="p-2.5 rounded-sm bg-slate-800/80 border border-slate-700/60 hover:border-slate-500 transition-all text-left group cursor-pointer"
                >
                  <div className="text-xs font-bold text-slate-100 flex items-center justify-between">
                    <span className="truncate group-hover:text-[#00478D]">{t('footer.feat_hios_title')}</span>
                    <span className="text-xs text-slate-400 font-mono shrink-0 ml-1">SMT</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 line-clamp-1 group-hover:text-slate-300">
                    {t('footer.feat_hios_sub')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('home', 'thiet-bi-han')}
                  className="p-2.5 rounded-sm bg-slate-800/80 border border-slate-700/60 hover:border-slate-500 transition-all text-left group cursor-pointer"
                >
                  <div className="text-xs font-bold text-slate-100 flex items-center justify-between">
                    <span className="truncate group-hover:text-[#00478D]">{t('footer.feat_solder_title')}</span>
                    <span className="text-xs text-slate-400 font-mono shrink-0 ml-1">ESD</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 line-clamp-1 group-hover:text-slate-300">
                    {t('footer.feat_solder_sub')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('home', 'may-cat-bang-dinh-tu-dong')}
                  className="p-2.5 rounded-sm bg-slate-800/80 border border-slate-700/60 hover:border-slate-500 transition-all text-left group cursor-pointer"
                >
                  <div className="text-xs font-bold text-slate-100 flex items-center justify-between">
                    <span className="truncate group-hover:text-[#00478D]">{t('footer.feat_tape_title')}</span>
                    <span className="text-xs text-slate-400 font-mono shrink-0 ml-1">Auto</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 line-clamp-1 group-hover:text-slate-300">
                    {t('footer.feat_tape_sub')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('home', 'camera-kinh-soi-cong-nghiep')}
                  className="p-2.5 rounded-sm bg-slate-800/80 border border-slate-700/60 hover:border-slate-500 transition-all text-left group cursor-pointer"
                >
                  <div className="text-xs font-bold text-slate-100 flex items-center justify-between">
                    <span className="truncate group-hover:text-[#00478D]">{t('footer.feat_micro_title')}</span>
                    <span className="text-xs text-slate-400 font-mono shrink-0 ml-1">7X-45X</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 line-clamp-1 group-hover:text-slate-300">
                    {t('footer.feat_micro_sub')}
                  </div>
                </button>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => onNavigate('cart')}
                  className="w-full py-2.5 px-4 rounded-sm bg-slate-800 hover:bg-[#00478D] text-slate-200 hover:text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border border-slate-700 hover:border-[#00478D] transition-all cursor-pointer shadow-sm"
                >
                  <span>{t('footer.btn_quick_bom')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-amber-300" />
                </button>
                <a
                  href="/tai-lieu/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('document-center');
                  }}
                  className="w-full py-2 px-4 rounded-sm bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 border border-slate-700/70 hover:border-slate-500 transition-all"
                >
                  <span>Tài liệu kỹ thuật &amp; Hướng dẫn</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-sky-400" />
                </a>
              </div>
            </div>

          </div>

        </div>

        {/* Bottom Bar: Copyright & Compliance & Credit */}
        <div className="mt-12 pt-6 border-t border-slate-800/80 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div className="space-y-1 text-center md:text-left">
              <div>
                © 2026 <strong>{COMPANY_INFO.name}</strong> ({COMPANY_INFO.fullNameEn}). {t('footer.all_rights_reserved', 'Bảo lưu mọi quyền.')}
              </div>
              <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                {t('footer.copyright_disclaimer')}
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center md:items-end gap-3 shrink-0">
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span>{t('footer.badge_b2b')}</span>
                <span>•</span>
                <span>{t('footer.badge_genuine')}</span>
                <span>•</span>
                <span>{t('footer.badge_support')}</span>
              </div>
              <div className="text-xs text-slate-400 hover:text-white transition-colors font-mono tracking-tight">
                {t('footer.credit', 'Thiết kế & phát triển bởi KhaiLL')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
