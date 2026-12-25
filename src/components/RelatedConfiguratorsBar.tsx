import React, { useEffect, useState } from 'react';
import { useTranslation } from '../i18n/LanguageContext';
import { trackContactClick, trackEvent } from '../utils/analytics';

export type ConfiguratorKey =
  | 'mp-chain-configurator'
  | 'robot-dresspack'
  | 'kdl-configurator'
  | 'kdp-configurator';

interface RelatedConfiguratorsBarProps {
  current: ConfiguratorKey;
  onNavigate: (tab: string, filter?: string, search?: string) => void;
  className?: string;
}

const TOOLS: Array<{
  key: ConfiguratorKey;
  labelVi: string;
  labelEn: string;
}> = [
  {
    key: 'mp-chain-configurator',
    labelVi: 'Xích nhựa dẫn cáp (MP Chain)',
    labelEn: 'Energy Chain 2D CAD (MP Chain)',
  },
  {
    key: 'robot-dresspack',
    labelVi: 'Robot Dresspack 3D CAD',
    labelEn: 'Robot Dresspack 3D CAD',
  },
  {
    key: 'kdl-configurator',
    labelVi: 'Khung luồn cáp KDL',
    labelEn: 'KDL Split Cable Entry',
  },
  {
    key: 'kdp-configurator',
    labelVi: 'Tấm màng luồn cáp KDP',
    labelEn: 'KDP Membrane Plates',
  },
];

export default function RelatedConfiguratorsBar({
  current,
  onNavigate,
  className = '',
}: RelatedConfiguratorsBarProps) {
  const { locale } = useTranslation();
  const isVi = locale === 'vi';
  const [copied, setCopied] = useState(false);
  const currentTool = TOOLS.find((tool) => tool.key === current);
  const siblings = TOOLS.filter((tool) => tool.key !== current);

  useEffect(() => {
    trackEvent('use_configurator', {
      item_category: current,
      source: 'configurator_mount',
    });
  }, [current]);

  const handleZaloConfigQuote = () => {
    const toolLabel = currentTool ? (isVi ? currentTool.labelVi : currentTool.labelEn) : current;
    const url = typeof window !== 'undefined' ? window.location.href : 'https://protools.com.vn/';
    const summary = `Chào T&T Vina (Protools), tôi vừa tra cứu cấu hình trên công cụ: ${toolLabel}\nLink: ${url}\nNhờ kỹ sư tư vấn mã vật tư và gửi báo giá giúp tôi.`;
    try {
      navigator.clipboard?.writeText(summary).catch(() => {});
    } catch {
      // Ignore clipboard permission errors
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
    trackContactClick('zalo', `configurator_${current}`);
  };

  return (
    <div className={`space-y-3 pt-3 border-t border-slate-200 text-xs print:hidden ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xs px-3 py-2.5">
        <span className="text-slate-700 font-medium">
          {isVi
            ? 'Đã chọn xong thông số? Gửi cấu hình này cho kỹ sư T&T Vina báo giá nhanh.'
            : 'Done configuring? Send this setup to T&T Vina engineers for a quote.'}
        </span>
        <a
          href="https://zalo.me/0915168824"
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleZaloConfigQuote}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#0068FF] hover:bg-[#0055D4] text-white font-bold transition-colors shrink-0"
        >
          <span className="w-4 h-4 rounded-full bg-white text-[#0068FF] font-black text-[9px] flex items-center justify-center">Z</span>
          <span>
            {copied
              ? (isVi ? 'Đã sao chép & mở Zalo...' : 'Copied & opening Zalo...')
              : (isVi ? 'Báo giá cấu hình này qua Zalo' : 'Quote this config on Zalo')}
          </span>
        </a>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-slate-600">
          {isVi ? 'Công cụ liên quan:' : 'Related tools:'}
        </span>
        {siblings.map((tool) => (
          <React.Fragment key={tool.key}>
            <button
              type="button"
              onClick={() => onNavigate(tool.key)}
              className="text-[#00478D] font-bold hover:underline cursor-pointer"
            >
              {isVi ? tool.labelVi : tool.labelEn}
            </button>
            <span className="text-slate-300">|</span>
          </React.Fragment>
        ))}
        <button
          type="button"
          onClick={() => onNavigate('home', 'murrplastik')}
          className="text-[#00478D] font-bold hover:underline cursor-pointer"
        >
          {isVi ? 'Danh mục Murrplastik sẵn kho' : 'Murrplastik Stock Catalog'}
        </button>
      </div>
    </div>
  );
}
