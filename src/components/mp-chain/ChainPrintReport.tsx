import React from 'react';
import { Printer, X } from 'lucide-react';
import {
  ApplicationParams,
  CableSpecItem,
  ChainBomLine,
  ChainCalculationResult,
  CrossSectionState,
} from '../../data/mpChainTypes';
import ChainCrossSection2D from './ChainCrossSection2D';
import ChainStrokeDiagram2D from './ChainStrokeDiagram2D';

interface ChainPrintReportProps {
  open: boolean;
  onClose: () => void;
  calc: ChainCalculationResult;
  application: ApplicationParams;
  cables: CableSpecItem[];
  crossSection: CrossSectionState;
  chainBom: ChainBomLine[];
  cableBom: ChainBomLine[];
  totalWeightKg: number;
  estimatedStockSubtotalVnd: number;
  hideCustomerInfo: boolean;
  onToggleHideCustomerInfo: (v: boolean) => void;
  customerCompany: string;
  customerContact: string;
  projectNotes: string;
  locale: string;
}

export default function ChainPrintReport({
  open,
  onClose,
  calc,
  application,
  cables,
  crossSection,
  chainBom,
  cableBom,
  totalWeightKg,
  estimatedStockSubtotalVnd,
  hideCustomerInfo,
  onToggleHideCustomerInfo,
  customerCompany,
  customerContact,
  projectNotes,
  locale,
}: ChainPrintReportProps) {
  if (!open) return null;
  const isVi = locale === 'vi';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mp-print-report-title"
      className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xs shadow-2xl border border-slate-300 print:max-h-none print:shadow-none print:border-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Non-printable action bar */}
        <div className="sticky top-0 z-10 bg-slate-100 border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="flex items-center gap-3">
            <h2 id="mp-print-report-title" className="text-sm font-bold uppercase text-slate-900">
              {isVi ? 'Xem trước Hồ sơ Kỹ thuật & BOM (A4 PDF)' : 'Technical Datasheet & BOM Preview (A4 PDF)'}
            </h2>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={hideCustomerInfo}
                onChange={(e) => onToggleHideCustomerInfo(e.target.checked)}
                className="accent-[#00478D]"
              />
              <span>{isVi ? 'Ẩn thông tin khách hàng' : 'Generate PDF without customer data'}</span>
            </label>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-4 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{isVi ? 'In / Lưu PDF' : 'Print / Save PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="h-9 w-9 rounded-xs border border-slate-300 bg-white hover:bg-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4 text-slate-700" />
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
        <div className="p-6 sm:p-8 space-y-6 text-slate-900">
          {/* Header Letterhead */}
          <div className="flex items-start justify-between border-b-2 border-[#00478D] pb-4 gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
                MURRPLASTIK SYSTEMTECHNIK GMBH (GERMANY) · AUTHORIZED DISTRIBUTOR
              </div>
              <h1 className="text-xl font-bold text-slate-900 mt-1">
                {isVi ? 'HỒ SƠ KỸ THUẬT XÍCH NHỰA DẪN CÁP & BẢNG VẬT TƯ BOM' : 'ENERGY CHAIN TECHNICAL DATASHEET & BOM'}
              </h1>
              <div className="text-xs font-mono text-slate-600 mt-1">
                OrderKey: <strong className="text-[#00478D]">{calc.orderKey}</strong> · {calc.projectTitle}
              </div>
            </div>
            <div className="text-right text-xs text-slate-600 shrink-0">
              <div className="font-bold text-slate-900">T&T VINA INDUSTRIAL CO., LTD</div>
              <div>protools.com.vn/xich-nhua/</div>
              <div>Hotline/Zalo: 0915.168.824</div>
              <div>Email: info@t2tvina.com</div>
            </div>
          </div>

          {!hideCustomerInfo && (customerCompany || customerContact || projectNotes) && (
            <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 p-3 text-xs rounded-xs">
              <div>
                <span className="text-slate-500 block">{isVi ? 'Đơn vị / Dự án' : 'Customer / Project'}:</span>
                <strong className="text-slate-900">{customerCompany || '—'}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">{isVi ? 'Người liên hệ' : 'Contact'}:</span>
                <strong className="text-slate-900">{customerContact || '—'}</strong>
              </div>
              {projectNotes && (
                <div className="col-span-2">
                  <span className="text-slate-500 block">{isVi ? 'Ghi chú kỹ thuật' : 'Engineering Notes'}:</span>
                  <span>{projectNotes}</span>
                </div>
              )}
            </div>
          )}

          {/* Section 1: Core Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
            {[
              ['Dòng xích', `${calc.series.name} (${calc.series.code})`],
              ['Bề rộng BI / BA', `${calc.innerWidthMm} / ${calc.outerWidthMm} mm`],
              ['Chiều cao HI / HG', `${calc.series.hiMm} / ${calc.series.hgMm} mm`],
              ['Bán kính uốn R', `${calc.radiusMm} mm`],
              ['Bước mắt T × Số mắt n', `${calc.series.pitchMm} mm × ${calc.linkCount} mắt`],
              ['Chiều dài LK / LK+KA', `${calc.chainLengthLkMm} / ${calc.totalLengthWithBracketsMm} mm`],
              ['Chiều cao lắp H / HSV', `${calc.installHeightHMm} / ${calc.installHeightWithSafetyHsvMm} mm`],
              ['Tải cáp Q / Max Q', `${calc.cableLoadKgM} / ${calc.series.maxLoadKgM} kg/m`],
            ].map(([k, v]) => (
              <div key={k} className="border border-slate-200 p-2 rounded-xs">
                <div className="text-[10px] font-sans uppercase text-slate-500">{k}</div>
                <div className="font-bold text-slate-900 mt-0.5">{v}</div>
              </div>
            ))}
          </div>

          {/* Section 2: 2D Drawings */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
              {isVi ? '1. Sơ đồ Hình học Hành trình 2D' : '1. 2D Kinematic Stroke Envelope'}
            </h3>
            <ChainStrokeDiagram2D calc={calc} application={application} posPercent={50} locale={locale} compactPrint />

            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1 pt-2">
              {isVi ? '2. Bản vẽ Mặt cắt Ngang Khoang Xích 2D CAD' : '2. 2D Cross-Section Cavity Layout'}
            </h3>
            <ChainCrossSection2D
              seriesName={calc.series.name}
              biMm={calc.innerWidthMm}
              hiMm={calc.series.hiMm}
              hgMm={calc.series.hgMm}
              baMm={calc.outerWidthMm}
              cables={cables}
              state={crossSection}
              onChange={() => {}}
              locale={locale}
              compactPrint
            />
          </div>

          {/* Section 3: Chain BOM */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
              {isVi ? '3. Bảng Bóc Tách Vật Tư Xích & Phụ Kiện (BOM)' : '3. Energy Chain Bill of Materials (BOM)'}
            </h3>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border border-slate-300 text-[11px] uppercase">
                  <th className="p-2 border border-slate-300">Pos</th>
                  <th className="p-2 border border-slate-300">{isVi ? 'Mã SKU / Part No' : 'Part No'}</th>
                  <th className="p-2 border border-slate-300">{isVi ? 'Tên hạng mục & Quy cách' : 'Description'}</th>
                  <th className="p-2 border border-slate-300 text-right">{isVi ? 'SL' : 'Qty'}</th>
                  <th className="p-2 border border-slate-300 text-right">{isVi ? 'KL (kg)' : 'Weight'}</th>
                  <th className="p-2 border border-slate-300 text-right">{isVi ? 'Trạng thái kho' : 'Stock Status'}</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {chainBom.map((line) => (
                  <tr key={`${line.pos}-${line.partNo}`} className="border-b border-slate-200">
                    <td className="p-2 border border-slate-200">{line.pos}</td>
                    <td className="p-2 border border-slate-200 font-bold text-[#00478D]">{line.partNo}</td>
                    <td className="p-2 border border-slate-200 font-sans">
                      <div className="font-semibold text-slate-900">{line.name}</div>
                      <div className="text-[11px] text-slate-600">{line.spec}</div>
                    </td>
                    <td className="p-2 border border-slate-200 text-right font-bold">
                      {line.quantity} {line.unit}
                    </td>
                    <td className="p-2 border border-slate-200 text-right">{line.totalWeightKg.toFixed(3)}</td>
                    <td className="p-2 border border-slate-200 text-right font-sans">
                      {line.inStockHanoi ? 'Sẵn kho Hà Nội' : 'Đặt hàng Đức'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex flex-wrap justify-between text-xs font-mono pt-1">
              <span>
                {isVi ? 'Tổng khối lượng hệ thống (xích + cáp)' : 'Total system mass'}: <strong>{totalWeightKg.toFixed(3)} kg</strong>
              </span>
            </div>
          </div>

          {/* Section 4: Cables Table */}
          {cableBom.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
                {isVi ? '4. Bảng Chiều Dài Cáp & Ống (Đã cộng dư 20mm đầu di động + đoạn chờ)' : '4. Cables & Hoses List'}
              </h3>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border border-slate-300 text-[11px] uppercase">
                    <th className="p-2 border border-slate-300">Pos</th>
                    <th className="p-2 border border-slate-300">Article No</th>
                    <th className="p-2 border border-slate-300">{isVi ? 'Loại cáp / ống' : 'Cable / Hose'}</th>
                    <th className="p-2 border border-slate-300 text-right">{isVi ? 'Tổng dài (m)' : 'Total (m)'}</th>
                    <th className="p-2 border border-slate-300 text-right">{isVi ? 'KL (kg)' : 'Weight'}</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {cableBom.map((line) => (
                    <tr key={`${line.pos}-${line.partNo}`} className="border-b border-slate-200">
                      <td className="p-2 border border-slate-200">{line.pos}</td>
                      <td className="p-2 border border-slate-200">{line.partNo}</td>
                      <td className="p-2 border border-slate-200 font-sans">
                        <div className="font-semibold">{line.name}</div>
                        <div className="text-[11px] text-slate-500">{line.spec}</div>
                      </td>
                      <td className="p-2 border border-slate-200 text-right font-bold">{line.quantity.toFixed(2)} m</td>
                      <td className="p-2 border border-slate-200 text-right">{line.totalWeightKg.toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
