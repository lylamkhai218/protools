import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Download, Wrench } from 'lucide-react';
import { PRODUCTS } from '../data';
import { TECHNICAL_GUIDE_MAP } from '../data/technicalGuides';
import { trackDownloadDatasheet } from '../utils/analytics';

interface TechnicalGuideProps {
  slug: string;
  onNavigate: (tab: string, filter?: string, search?: string) => void;
  onSelectProduct: (product: typeof PRODUCTS[number]) => void;
}

export default function TechnicalGuide({ slug, onNavigate, onSelectProduct }: TechnicalGuideProps) {
  const guide = TECHNICAL_GUIDE_MAP[slug] || TECHNICAL_GUIDE_MAP['huong-dan-chon-robot-dresspack'];
  const relatedProducts = PRODUCTS.filter(p => guide.relatedSkus.includes(p.sku));

  return (
    <div className="flex-1 bg-slate-50/70 pb-16">
      <div className="bg-slate-900 text-white py-10 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <button onClick={() => onNavigate('home')} className="hover:text-white cursor-pointer">
              Trang chủ
            </button>
            <span>/</span>
            <button onClick={() => onNavigate('document-center')} className="hover:text-white cursor-pointer">
              Tài liệu kỹ thuật
            </button>
            <span>/</span>
            <span className="text-sky-400 font-mono">{guide.code}</span>
          </div>

          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-mono uppercase">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{guide.guideBadge || `Murrplastik ${guide.groupCode} Engineering Guide`}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            {guide.title}
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl">{guide.subtitle}</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <section className="bg-emerald-50 border-l-4 border-emerald-600 p-5 rounded-r-sm text-sm text-emerald-950 leading-relaxed">
          <p className="font-semibold text-emerald-900 mb-1">Tóm tắt kỹ thuật nhanh</p>
          <p>{guide.directAnswer}</p>
        </section>

        <section className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 uppercase">
            {guide.specsTableTitle}
          </h2>
          <div className="overflow-x-auto border border-slate-200 rounded-xs">
            <table className="w-full min-w-[540px] text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  {guide.specsHeaders.map(header => (
                    <th key={header} scope="col" className="px-4 py-3 font-bold border-b border-slate-200">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {guide.specsRows.map(row => (
                  <tr key={row.parameter} className="bg-white">
                    <th scope="row" className="px-4 py-3 font-bold text-slate-900 bg-slate-50/50">
                      {row.parameter}
                    </th>
                    <td className="px-4 py-3 font-mono text-slate-800">{row.value}</td>
                    <td className="px-4 py-3 text-slate-600">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 uppercase">
            {guide.checklistTitle}
          </h2>
          <ol className="space-y-2.5 text-sm text-slate-700">
            {guide.checklistSteps.map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-xs bg-[#00478D] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="pt-2 flex flex-wrap gap-3">
            {guide.configurators.map(cfg => (
              <button
                key={cfg.href}
                type="button"
                onClick={() => onNavigate(cfg.tab)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>{cfg.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xs border border-[#00478D] text-[#00478D] hover:bg-blue-50 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <span>Mở Giỏ Báo Giá B2B</span>
            </button>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 uppercase">
            {guide.caseStudySummary.heading}
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">{guide.caseStudySummary.body}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            {guide.pdfDocs.map(doc => (
              <a
                key={doc.href}
                href={doc.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackDownloadDatasheet(doc.label, 'PDF')}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xs bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200"
              >
                <Download className="w-3.5 h-3.5 text-[#00478D]" />
                <span>{doc.label}</span>
              </a>
            ))}
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 uppercase">
              {guide.groupCode === 'SMT' || guide.groupCode === 'QC'
                ? 'Thiết Bị Công Nghiệp Liên Quan'
                : 'Dòng Sản Phẩm Murrplastik Liên Quan'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedProducts.map(prod => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => onSelectProduct(prod)}
                  className="text-left p-4 bg-white border border-slate-200 hover:border-[#00478D] rounded-sm transition-colors cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span>{prod.sku}</span>
                    {prod.murrplastikGroup && (
                      <span className="px-1.5 py-0.5 bg-blue-50 text-[#00478D] font-bold rounded-xs">
                        {prod.murrplastikGroup}
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold text-slate-900 line-clamp-2">{prod.name}</div>
                  <div className="text-xs text-[#00478D] font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Xem thông số &amp; biến thể</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        <div>
          <button
            type="button"
            onClick={() => onNavigate('document-center')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#00478D] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại Trung tâm tài liệu kỹ thuật</span>
          </button>
        </div>
      </div>
    </div>
  );
}
