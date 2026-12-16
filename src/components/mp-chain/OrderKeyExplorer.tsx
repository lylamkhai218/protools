import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Columns3,
  Copy,
  Download,
  ExternalLink,
  PackageCheck,
  Search,
  ShoppingCart,
  SlidersHorizontal,
} from 'lucide-react';
import { ChainSeriesSpec, OrderKeySelection } from '../../data/mpChainTypes';
import { isSeriesInHanoiStock, resolveWarehouseMatch } from '../../data/mpChainWarehouseMap';
import { buildCadenasVarsetUrl, buildOrderKey, serializeRowsToCsv } from '../../utils/mpChainEngine';
import ChainSelect from './ChainSelect';

interface OrderKeyExplorerProps {
  seriesList: ChainSeriesSpec[];
  totalCombinations: number;
  locale: string;
  onApplyOrderKeyToWizard: (sel: OrderKeySelection) => void;
  onQuickAddOrderKeyToCart: (series: ChainSeriesSpec, sel: OrderKeySelection, orderKey: string) => void;
}

type SortKey = 'code' | 'hiMm' | 'pitchMm' | 'maxLoadKgM' | 'maxSelfSupportingM' | 'maxGlidingM' | 'orderKeyComboCount';

const ALL_COLUMNS = [
  { key: 'code', labelVi: 'Mã OrderKey', labelEn: 'Order key' },
  { key: 'name', labelVi: 'Dòng xích (Biến thể)', labelEn: 'Chain type (Variants)' },
  { key: 'family', labelVi: 'Nhóm dòng', labelEn: 'Family' },
  { key: 'pitch', labelVi: 'Bước T (mm)', labelEn: 'Pitch (mm)' },
  { key: 'hi', labelVi: 'Cao trong HI (mm)', labelEn: 'HI (mm)' },
  { key: 'hg', labelVi: 'Cao ngoài HG (mm)', labelEn: 'HG (mm)' },
  { key: 'h', labelVi: 'Cao lắp H (mm)', labelEn: 'Height H (mm)' },
  { key: 'bi', labelVi: 'Rộng trong BI (mm)', labelEn: 'BI min-max (mm)' },
  { key: 'ba', labelVi: 'Rộng ngoài BA (mm)', labelEn: 'BA min-max (mm)' },
  { key: 'r', labelVi: 'Bán kính R (mm)', labelEn: 'Radius R (mm)' },
  { key: 'load', labelVi: 'Tải tối đa (kg/m)', labelEn: 'Max load (kg/m)' },
  { key: 'self', labelVi: 'Tự đỡ tối đa (m)', labelEn: 'Self-supp. (m)' },
  { key: 'gliding', labelVi: 'Trượt tối đa (m)', labelEn: 'Gliding (m)' },
] as const;

type ColumnKey = (typeof ALL_COLUMNS)[number]['key'];

export default function OrderKeyExplorer({
  seriesList,
  totalCombinations,
  locale,
  onApplyOrderKeyToWizard,
  onQuickAddOrderKeyToCart,
}: OrderKeyExplorerProps) {
  const isVi = locale === 'vi';

  // 6-step Cascading OrderKey Builder state (defaults to MP 420 ready-in-Hanoi stock)
  const defaultSeries = useMemo(
    () => seriesList.find((s) => s.code === '0420') || seriesList[0],
    [seriesList]
  );

  const [selectedCode, setSelectedCode] = useState<string>(defaultSeries?.code || '0420');
  const currentSeries = useMemo(
    () => seriesList.find((s) => s.code === selectedCode) || seriesList[0],
    [seriesList, selectedCode]
  );

  const [variantCode, setVariantCode] = useState<string>(currentSeries?.variants[0]?.code || '01');
  const activeVariant = useMemo(() => {
    if (!currentSeries) return undefined;
    return currentSeries.variants.find((v) => v.code === variantCode) || currentSeries.variants[0];
  }, [currentSeries, variantCode]);

  const validWidths = activeVariant?.innerWidths?.length ? activeVariant.innerWidths : currentSeries?.innerWidths || [50];
  const validRadii = activeVariant?.radii?.length ? activeVariant.radii : currentSeries?.radii || [100];
  const validStays = activeVariant?.stayVariants?.length ? activeVariant.stayVariants : ['0'];
  const validMaterials = activeVariant?.materials?.length ? activeVariant.materials : ['0'];

  const [biMm, setBiMm] = useState<number>(validWidths.includes(100) ? 100 : validWidths[0]);
  const [radiusMm, setRadiusMm] = useState<number>(validRadii.includes(150) ? 150 : validRadii[0]);
  const [stayCode, setStayCode] = useState<string>(validStays[0]);
  const [matCode, setMatCode] = useState<string>(validMaterials[0]);
  const [lengthMm, setLengthMm] = useState<number>(1000);
  const [copiedKey, setCopiedKey] = useState<boolean>(false);

  // Ensure cascading consistency when series/variant changes
  const safeBi = validWidths.includes(biMm) ? biMm : validWidths[0];
  const safeRadius = validRadii.includes(radiusMm) ? radiusMm : validRadii[0];
  const safeStay = validStays.includes(stayCode) ? stayCode : validStays[0];
  const safeMat = validMaterials.includes(matCode) ? matCode : validMaterials[0];
  const safeVariantCode = activeVariant?.code || '01';

  const snappedLinks = currentSeries ? Math.max(2, Math.ceil(Math.max(100, lengthMm) / currentSeries.pitchMm)) : 10;
  const snappedLengthMm = currentSeries ? Math.round(snappedLinks * currentSeries.pitchMm) : lengthMm;

  const selection: OrderKeySelection = {
    seriesCode: currentSeries?.code || '0420',
    variantCode: safeVariantCode,
    innerWidthMm: safeBi,
    radiusMm: safeRadius,
    stayVariantCode: safeStay,
    materialCode: safeMat,
    lengthMm: snappedLengthMm,
  };

  const fullOrderKey = buildOrderKey(selection);
  const warehouseMatch = currentSeries ? resolveWarehouseMatch(currentSeries.code, currentSeries.name, safeBi, safeRadius) : undefined;

  const cadenasUrl = currentSeries
    ? buildCadenasVarsetUrl({
        series: currentSeries,
        variantCode: safeVariantCode,
        innerWidthMm: safeBi,
        radiusMm: safeRadius,
        linkCount: snappedLinks,
        fixedPointMode: 'center',
        fixedPointOffsetMm: 0,
      })
    : '';

  // Table Filters & Column toggles
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [familyFilter, setFamilyFilter] = useState<string>('all');
  const [stockOnly, setStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortKey>('hiMm');
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [showColumnPicker, setShowColumnPicker] = useState<boolean>(false);
  const [visibleCols, setVisibleCols] = useState<Record<ColumnKey, boolean>>({
    code: true,
    name: true,
    family: true,
    pitch: true,
    hi: true,
    hg: true,
    h: true,
    bi: true,
    ba: false,
    r: true,
    load: true,
    self: true,
    gliding: true,
  });

  const families = useMemo(() => Array.from(new Set(seriesList.map((s) => s.family))), [seriesList]);

  const filteredSeries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = seriesList.filter((s) => {
      if (familyFilter !== 'all' && s.family !== familyFilter) return false;
      if (stockOnly && !isSeriesInHanoiStock(s.code, s.name)) return false;
      if (q) {
        const hay = `${s.code} ${s.name} ${s.family} HI ${s.hiMm} BI ${s.minBiMm} ${s.maxBiMm}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    list.sort((a, b) => {
      const av = a[sortBy];
      const bv = b[sortBy];
      const cmp = typeof av === 'string' ? av.localeCompare(String(bv)) : Number(av) - Number(bv);
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [seriesList, searchQuery, familyFilter, stockOnly, sortBy, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(key);
      setSortAsc(true);
    }
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(fullOrderKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 1800);
  };

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportTable = (format: 'csv' | 'xls' | 'json') => {
    if (format === 'json') {
      triggerDownload(JSON.stringify(filteredSeries, null, 2), 'protools-murrplastik-41-series.json', 'application/json');
      return;
    }
    const headers = [
      'OrderKey Code',
      'Chain Type',
      'Family',
      'OrderKey Variants',
      'Pitch (mm)',
      'HI (mm)',
      'HG (mm)',
      'H min-max (mm)',
      'BI min-max (mm)',
      'BA min-max (mm)',
      'R min-max (mm)',
      'Max Load (kg/m)',
      'Max Self-Supporting (m)',
      'Max Gliding (m)',
      'Hanoi Stock',
    ];
    const rows = filteredSeries.map((s) => [
      s.code,
      s.name,
      s.family,
      s.orderKeyComboCount,
      s.pitchMm,
      s.hiMm,
      s.hgMm,
      `${s.installHeightMinMm}-${s.installHeightMaxMm}`,
      `${s.minBiMm}-${s.maxBiMm}`,
      `${s.minBaMm}-${s.maxBaMm}`,
      `${s.minRadiusMm}-${s.maxRadiusMm}`,
      s.maxLoadKgM,
      s.maxSelfSupportingM,
      s.maxGlidingM,
      isSeriesInHanoiStock(s.code, s.name) ? 'In Stock HN' : 'Order DE',
    ]);
    const csv = serializeRowsToCsv(headers, rows);
    triggerDownload(
      csv,
      format === 'xls' ? 'protools-murrplastik-41-series.xls' : 'protools-murrplastik-41-series.csv',
      format === 'xls' ? 'application/vnd.ms-excel;charset=utf-8' : 'text/csv;charset=utf-8'
    );
  };

  if (!currentSeries) return null;

  return (
    <div className="space-y-6">
      {/* SECTION 1: 6-STEP CASCADING ORDERKEY BUILDER */}
      <div className="bg-white border border-slate-200 rounded-xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900 uppercase tracking-tight">
              {isVi ? 'Bộ Tạo Mã Đặt Hàng Liên Hoàn 6 Bước (OrderKey Builder)' : '6-Step Cascading OrderKey Builder'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {isVi
                ? `Hỗ trợ đầy đủ ${seriesList.length} dòng xích Murrplastik · ${totalCombinations.toLocaleString('vi-VN')} tổ hợp OrderKey hợp lệ vật lý`
                : `Full ${seriesList.length} Murrplastik chain types · ${totalCombinations.toLocaleString('en-US')} valid OrderKey combinations`}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['0420', '0560', '0800', '0202'].map((quickCode) => {
              const s = seriesList.find((x) => x.code === quickCode);
              if (!s) return null;
              const inStock = isSeriesInHanoiStock(s.code, s.name);
              return (
                <button
                  key={quickCode}
                  type="button"
                  onClick={() => {
                    setSelectedCode(s.code);
                    setVariantCode(s.variants[0]?.code || '01');
                  }}
                  className={`h-8 px-2.5 rounded-xs text-xs font-mono font-bold border transition-colors cursor-pointer ${
                    selectedCode === s.code
                      ? 'bg-[#00478D] text-white border-[#00478D]'
                      : inStock
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {s.name} {inStock ? '· HN' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 Cascading Selects + Length */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="block space-y-1">
            <span className="font-bold text-slate-700 uppercase block">1. {isVi ? 'Dòng xích (41 loại)' : 'Chain type'}</span>
            <ChainSelect
              value={selectedCode}
              onChange={(e) => {
                const next = seriesList.find((x) => x.code === e.target.value);
                setSelectedCode(e.target.value);
                if (next) setVariantCode(next.variants[0]?.code || '01');
              }}
              className="font-mono"
            >
              {seriesList.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.displayLabel} (HI {s.hiMm}mm){isSeriesInHanoiStock(s.code, s.name) ? ' ★ Sẵn kho HN' : ''}
                </option>
              ))}
            </ChainSelect>
          </label>

          <label className="block space-y-1">
            <span className="font-bold text-slate-700 uppercase block">2. {isVi ? 'Biến thể mở nắp (Variant)' : 'Variant'}</span>
            <ChainSelect
              value={safeVariantCode}
              onChange={(e) => setVariantCode(e.target.value)}
            >
              {currentSeries.variants.map((v) => (
                <option key={v.code} value={v.code}>
                  {v.label}
                </option>
              ))}
            </ChainSelect>
          </label>

          <label className="block space-y-1">
            <span className="font-bold text-slate-700 uppercase block">3. {isVi ? 'Bề rộng trong BI / Ngoài BA' : 'Inner width BI / BA'}</span>
            <ChainSelect
              value={safeBi}
              onChange={(e) => setBiMm(Number(e.target.value))}
              className="font-mono"
            >
              {validWidths.map((w) => (
                <option key={w} value={w}>
                  BI {w} mm / BA {(w + currentSeries.baOffsetMm).toFixed(0)} mm
                </option>
              ))}
            </ChainSelect>
          </label>

          <label className="block space-y-1">
            <span className="font-bold text-slate-700 uppercase block">4. {isVi ? 'Bán kính uốn R / Cao H' : 'Bend radius R / H'}</span>
            <ChainSelect
              value={safeRadius}
              onChange={(e) => setRadiusMm(Number(e.target.value))}
              className="font-mono"
            >
              {validRadii.map((r) => (
                <option key={r} value={r}>
                  R {r} mm / H {Math.round(2 * r + currentSeries.hgMm)} mm
                </option>
              ))}
            </ChainSelect>
          </label>

          <label className="block space-y-1">
            <span className="font-bold text-slate-700 uppercase block">5. {isVi ? 'Thanh giằng (Stay)' : 'Stay variant'}</span>
            <ChainSelect
              value={safeStay}
              onChange={(e) => setStayCode(e.target.value)}
            >
              {validStays.map((st) => (
                <option key={st} value={st}>
                  {currentSeries.stayVariantLabels[st] || `${st} – Standard`}
                </option>
              ))}
            </ChainSelect>
          </label>

          <label className="block space-y-1">
            <span className="font-bold text-slate-700 uppercase block">6. {isVi ? 'Vật liệu (Material)' : 'Chain material'}</span>
            <ChainSelect
              value={safeMat}
              onChange={(e) => setMatCode(e.target.value)}
            >
              {validMaterials.map((m) => (
                <option key={m} value={m}>
                  {currentSeries.materialLabels[m] || `${m} – PA`}
                </option>
              ))}
            </ChainSelect>
          </label>

          <label className="space-y-1 sm:col-span-2">
            <span className="font-bold text-slate-700 uppercase block">
              7. {isVi ? `Chiều dài xích mong muốn (Bước T = ${currentSeries.pitchMm} mm)` : `Chain length (Pitch T = ${currentSeries.pitchMm} mm)`}
            </span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={currentSeries.pitchMm * 2}
                step={currentSeries.pitchMm}
                value={lengthMm}
                onChange={(e) => setLengthMm(Math.max(100, Number(e.target.value) || 1000))}
                className="flex-1 h-11 px-3 rounded-xs border border-slate-300 bg-white font-mono text-slate-900 focus:border-[#00478D] focus:outline-none"
              />
              <span className="text-xs font-mono text-slate-600 bg-slate-100 px-3 h-11 flex items-center rounded-xs whitespace-nowrap">
                = {snappedLinks} {isVi ? 'mắt' : 'links'} ({snappedLengthMm} mm)
              </span>
            </div>
          </label>
        </div>

        {/* Synthesized OrderKey Action Banner */}
        <div className="bg-slate-900 text-white rounded-xs p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Murrplastik OrderKey
              </span>
              {warehouseMatch?.inStock ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-bold">
                  <PackageCheck className="w-3.5 h-3.5" />
                  {isVi ? 'Sẵn linh kiện tại Kho Hà Nội' : 'Hanoi Stock Available'}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-xs bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-semibold">
                  {isVi ? 'Đặt hàng nhập khẩu CHLB Đức' : 'Import from Germany'}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <code className="text-xl sm:text-2xl font-mono font-bold tracking-wider text-white tabular-nums">
                {fullOrderKey}
              </code>
              <button
                type="button"
                onClick={handleCopyKey}
                className="h-8 px-2.5 rounded-xs bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey ? (isVi ? 'Đã chép' : 'Copied') : 'Copy'}</span>
              </button>
            </div>
            <div className="text-xs text-slate-300 font-mono">
              {currentSeries.name} · HI {currentSeries.hiMm} / HG {currentSeries.hgMm} · BI {safeBi} / BA {(safeBi + currentSeries.baOffsetMm).toFixed(0)} · R{safeRadius} / H{Math.round(2 * safeRadius + currentSeries.hgMm)} · LK {snappedLengthMm} mm
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onApplyOrderKeyToWizard(selection)}
              className="h-11 px-4 rounded-xs bg-[#00478D] hover:bg-[#005EB8] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isVi ? 'Mở trong Bộ Cấu Hình 10 Bước' : 'Open in 10-Step Configurator'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onQuickAddOrderKeyToCart(currentSeries, selection, fullOrderKey)}
              className="h-11 px-4 rounded-xs bg-[#C8102E] hover:bg-[#A60D26] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{isVi ? 'Báo giá mã này' : 'Add to Quote'}</span>
            </button>
            <a
              href={cadenasUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-3 rounded-xs border border-slate-600 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-1.5"
            >
              <span>3D CADENAS</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* SECTION 2: 41-SERIES TECHNICAL COMPARISON TABLE */}
      <div className="bg-white border border-slate-200 rounded-xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 uppercase tracking-tight">
              {isVi ? `Bảng So Sánh Kỹ Thuật ${filteredSeries.length} / ${seriesList.length} Dòng Xích Nhựa Murrplastik` : `Technical Catalog Comparator (${filteredSeries.length}/${seriesList.length})`}
            </h3>
            <p className="text-xs text-slate-500">
              {isVi ? 'Bấm tiêu đề cột để sắp xếp, bấm Chọn để nạp trực tiếp vào trình cấu hình 2D CAD.' : 'Click column headers to sort or Select to load into the 2D CAD configurator.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowColumnPicker((v) => !v)}
              className="h-9 px-3 rounded-xs border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>{isVi ? 'Ẩn/Hiện cột' : 'Columns'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleExportTable('csv')}
              className="h-9 px-3 rounded-xs border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#00478D]" /> CSV
            </button>
            <button
              type="button"
              onClick={() => handleExportTable('xls')}
              className="h-9 px-3 rounded-xs border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-700" /> XLS
            </button>
            <button
              type="button"
              onClick={() => handleExportTable('json')}
              className="h-9 px-3 rounded-xs border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" /> JSON
            </button>
          </div>
        </div>

        {/* Search & Filters bar */}
        <div className="flex flex-wrap items-center gap-2.5 bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isVi ? 'Tìm dòng xích (MP 20, MP 420, 0560, HI 42...)' : 'Search chain type, code, HI...'}
              className="w-full h-10 pl-9 pr-3 rounded-xs border border-slate-300 bg-white text-xs text-slate-900 focus:border-[#00478D] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <ChainSelect
              value={familyFilter}
              onChange={(e) => setFamilyFilter(e.target.value)}
              wrapperClassName="min-w-[180px]"
              className="font-medium text-slate-800"
            >
              <option value="all">{isVi ? 'Tất cả nhóm dòng (41)' : 'All families (41)'}</option>
              {families.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </ChainSelect>
          </div>

          <label className="h-10 px-3 rounded-xs border border-slate-300 bg-white flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={stockOnly}
              onChange={(e) => setStockOnly(e.target.checked)}
              className="w-4 h-4 accent-emerald-700"
            />
            <span>{isVi ? 'Chỉ hàng sẵn kho Hà Nội' : 'Hanoi Stock Only'}</span>
          </label>
        </div>

        {/* Column Picker Drawer */}
        {showColumnPicker && (
          <div className="flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xs text-xs">
            {ALL_COLUMNS.map((col) => (
              <label key={col.key} className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={visibleCols[col.key]}
                  onChange={(e) => setVisibleCols((prev) => ({ ...prev, [col.key]: e.target.checked }))}
                  className="accent-[#00478D]"
                />
                <span>{isVi ? col.labelVi : col.labelEn}</span>
              </label>
            ))}
          </div>
        )}

        {/* Responsive Data Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold uppercase text-[11px]">
                {visibleCols.code && (
                  <th className="p-2.5 cursor-pointer hover:text-[#00478D]" onClick={() => handleSort('code')}>
                    Code {sortBy === 'code' ? (sortAsc ? '↑' : '↓') : ''}
                  </th>
                )}
                {visibleCols.name && (
                  <th className="p-2.5 cursor-pointer hover:text-[#00478D]" onClick={() => handleSort('orderKeyComboCount')}>
                    {isVi ? 'Dòng xích' : 'Chain Type'}
                  </th>
                )}
                {visibleCols.family && <th className="p-2.5">{isVi ? 'Nhóm' : 'Family'}</th>}
                {visibleCols.pitch && (
                  <th className="p-2.5 text-right cursor-pointer hover:text-[#00478D]" onClick={() => handleSort('pitchMm')}>
                    T (mm) {sortBy === 'pitchMm' ? (sortAsc ? '↑' : '↓') : ''}
                  </th>
                )}
                {visibleCols.hi && (
                  <th className="p-2.5 text-right cursor-pointer hover:text-[#00478D]" onClick={() => handleSort('hiMm')}>
                    HI (mm) {sortBy === 'hiMm' ? (sortAsc ? '↑' : '↓') : ''}
                  </th>
                )}
                {visibleCols.hg && <th className="p-2.5 text-right">HG (mm)</th>}
                {visibleCols.h && <th className="p-2.5 text-right">H (mm)</th>}
                {visibleCols.bi && <th className="p-2.5 text-right">BI (mm)</th>}
                {visibleCols.ba && <th className="p-2.5 text-right">BA (mm)</th>}
                {visibleCols.r && <th className="p-2.5 text-right">R (mm)</th>}
                {visibleCols.load && (
                  <th className="p-2.5 text-right cursor-pointer hover:text-[#00478D]" onClick={() => handleSort('maxLoadKgM')}>
                    Max Q {sortBy === 'maxLoadKgM' ? (sortAsc ? '↑' : '↓') : ''}
                  </th>
                )}
                {visibleCols.self && (
                  <th className="p-2.5 text-right cursor-pointer hover:text-[#00478D]" onClick={() => handleSort('maxSelfSupportingM')}>
                    {isVi ? 'Tự đỡ' : 'Self-sup.'} {sortBy === 'maxSelfSupportingM' ? (sortAsc ? '↑' : '↓') : ''}
                  </th>
                )}
                {visibleCols.gliding && (
                  <th className="p-2.5 text-right cursor-pointer hover:text-[#00478D]" onClick={() => handleSort('maxGlidingM')}>
                    {isVi ? 'Trượt' : 'Gliding'} {sortBy === 'maxGlidingM' ? (sortAsc ? '↑' : '↓') : ''}
                  </th>
                )}
                <th className="p-2.5 text-right">{isVi ? 'Thao tác' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {filteredSeries.map((s) => {
                const inStock = isSeriesInHanoiStock(s.code, s.name);
                return (
                  <tr
                    key={s.code}
                    className={`hover:bg-blue-50/50 transition-colors ${selectedCode === s.code ? 'bg-blue-50/80' : 'bg-white'}`}
                  >
                    {visibleCols.code && <td className="p-2.5 font-bold text-[#00478D]">{s.code}</td>}
                    {visibleCols.name && (
                      <td className="p-2.5 font-sans">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-900">{s.name}</span>
                          <span className="text-[11px] font-mono text-slate-500">({s.orderKeyComboCount})</span>
                          {inStock && (
                            <span className="px-1.5 py-0.5 rounded-xs bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                              {isVi ? 'Sẵn kho HN' : 'HN Stock'}
                            </span>
                          )}
                        </div>
                      </td>
                    )}
                    {visibleCols.family && <td className="p-2.5 font-sans text-slate-600">{s.family}</td>}
                    {visibleCols.pitch && <td className="p-2.5 text-right">{s.pitchMm}</td>}
                    {visibleCols.hi && <td className="p-2.5 text-right font-bold text-slate-900">{s.hiMm}</td>}
                    {visibleCols.hg && <td className="p-2.5 text-right">{s.hgMm}</td>}
                    {visibleCols.h && (
                      <td className="p-2.5 text-right">
                        {s.installHeightMinMm}–{s.installHeightMaxMm}
                      </td>
                    )}
                    {visibleCols.bi && (
                      <td className="p-2.5 text-right">
                        {s.minBiMm}–{s.maxBiMm}
                      </td>
                    )}
                    {visibleCols.ba && (
                      <td className="p-2.5 text-right">
                        {s.minBaMm}–{s.maxBaMm}
                      </td>
                    )}
                    {visibleCols.r && (
                      <td className="p-2.5 text-right">
                        {s.minRadiusMm}–{s.maxRadiusMm}
                      </td>
                    )}
                    {visibleCols.load && <td className="p-2.5 text-right">{s.maxLoadKgM}</td>}
                    {visibleCols.self && <td className="p-2.5 text-right">{s.maxSelfSupportingM} m</td>}
                    {visibleCols.gliding && <td className="p-2.5 text-right">{s.maxGlidingM > 0 ? `${s.maxGlidingM} m` : '—'}</td>}
                    <td className="p-2.5 text-right font-sans">
                      <button
                        type="button"
                        onClick={() => {
                          const v0 = s.variants[0];
                          const bi0 = v0?.innerWidths?.[0] ?? s.innerWidths[0];
                          const r0 = v0?.radii?.[0] ?? s.radii[0];
                          onApplyOrderKeyToWizard({
                            seriesCode: s.code,
                            variantCode: v0?.code || '01',
                            innerWidthMm: bi0,
                            radiusMm: r0,
                            stayVariantCode: v0?.stayVariants?.[0] || '0',
                            materialCode: v0?.materials?.[0] || '0',
                            lengthMm: Math.round(Math.ceil(1000 / s.pitchMm) * s.pitchMm),
                          });
                        }}
                        className="h-8 px-2.5 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-[11px] font-bold uppercase cursor-pointer"
                      >
                        {isVi ? 'Cấu hình' : 'Configure'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
