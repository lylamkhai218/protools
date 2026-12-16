import React from 'react';
import { useTranslation } from '../i18n/LanguageContext';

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
  const siblings = TOOLS.filter((tool) => tool.key !== current);

  return (
    <div className={`flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200 text-xs print:hidden ${className}`}>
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
  );
}
