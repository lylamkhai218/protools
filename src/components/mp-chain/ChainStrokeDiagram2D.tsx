import React, { useRef } from 'react';
import { Download } from 'lucide-react';
import { ApplicationParams, ChainCalculationResult } from '../../data/mpChainTypes';

interface ChainStrokeDiagram2DProps {
  calc: ChainCalculationResult;
  application: ApplicationParams;
  posPercent: number;
  onPosPercentChange?: (val: number) => void;
  locale: string;
  compactPrint?: boolean;
}

export default function ChainStrokeDiagram2D({
  calc,
  application,
  posPercent,
  onPosPercentChange,
  locale,
  compactPrint = false,
}: ChainStrokeDiagram2DProps) {
  const isVi = locale === 'vi';
  const svgRef = useRef<SVGSVGElement | null>(null);

  const W = 740;
  const H_SVG = 290;
  const baseY = 225;
  const leftMargin = 104;
  const usableW = 530;

  // Proportional vertical heights
  const chainThickness = Math.max(12, Math.min(24, (calc.series.hgMm / 80) * 24));
  const arcRadiusPx = Math.max(30, Math.min(62, (calc.radiusMm / 250) * 58 + 20));
  const topRunY = baseY - arcRadiusPx * 2;
  const safetyY = topRunY - 16;

  // Travel & fixed point geometry
  const travelMm = Math.max(400, application.travelMm || calc.chainLengthLkMm);
  const fixedRatio =
    application.fixedPointMode === 'end'
      ? 0.08
      : application.fixedPointMode === 'eccentric'
        ? Math.max(0.15, Math.min(0.85, 0.5 + (application.fixedPointOffsetMm || 0) / Math.max(travelMm, 1)))
        : 0.5;

  const startX = leftMargin;
  const endX = leftMargin + usableW;
  const fixedX = startX + usableW * fixedRatio;
  const movingX = startX + usableW * (Math.max(0, Math.min(100, posPercent)) / 100);
  // Bend loop apex projects slightly past movingX / towards travel direction
  const loopCenterX = Math.max(fixedX + 20, Math.min(endX - 10, (fixedX + movingX) / 2 + usableW * 0.22));
  const upperEndX = Math.min(loopCenterX, movingX);

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const str = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([str], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `protools-hanh-trinh-${calc.series.name.replace(/\s+/g, '-')}-L${travelMm}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3">
      {!compactPrint && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xs">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <label htmlFor="chain-pos-slider" className="text-xs font-bold uppercase text-slate-700 whitespace-nowrap">
              {isVi ? 'Mô phỏng vị trí chạy (POS)' : 'Stroke position (POS)'}:
            </label>
            <input
              id="chain-pos-slider"
              type="range"
              min={0}
              max={100}
              value={posPercent}
              onChange={(e) => onPosPercentChange?.(Number(e.target.value))}
              className="flex-1 accent-[#00478D] cursor-pointer"
            />
            <span className="text-xs font-mono font-bold text-[#00478D] w-12 text-right tabular-nums">
              {posPercent}%
            </span>
          </div>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="h-9 px-3 rounded-xs border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#00478D]" />
            <span>{isVi ? 'Tải sơ đồ 2D (SVG)' : 'Download 2D SVG'}</span>
          </button>
        </div>
      )}

      <div className="border border-slate-300 bg-white rounded-xs p-2 overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H_SVG}`}
          className="w-full min-w-[540px] h-auto"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <marker id="cad-arrow-end" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F172A" />
            </marker>
          </defs>

          <rect x="0" y="0" width={W} height={H_SVG} fill="#FFFFFF" />

          {/* Header title */}
          <text x="16" y="20" fontSize="11" fontWeight="700" fill="#0F172A" fontFamily="monospace">
            {calc.projectTitle} | OrderKey: {calc.orderKey}
          </text>

          {/* Ground / Support surface */}
          <line x1={leftMargin - 30} y1={baseY + chainThickness / 2} x2={endX + 65} y2={baseY + chainThickness / 2} stroke="#334155" strokeWidth="2" />

          {/* Safety clearance envelope HSV dashed line */}
          <line
            x1={leftMargin - 20}
            y1={safetyY}
            x2={endX + 55}
            y2={safetyY}
            stroke="#D97706"
            strokeWidth="1.2"
            strokeDasharray="6 4"
          />
          <text x={endX + 58} y={safetyY + 4} fontSize="10" fontWeight="700" fill="#B45309" fontFamily="monospace">
            SV +{calc.series.safetyMarginSvMm}mm
          </text>

          {/* Energy Chain Path: Lower run + semicircular bend radius R + upper run */}
          <path
            d={`M ${fixedX} ${baseY} L ${loopCenterX} ${baseY} A ${arcRadiusPx} ${arcRadiusPx} 0 0 0 ${loopCenterX} ${topRunY} L ${upperEndX} ${topRunY}`}
            fill="none"
            stroke="#00478D"
            strokeWidth={chainThickness}
            strokeLinecap="butt"
          />
          {/* Inner cable centerline */}
          <path
            d={`M ${fixedX} ${baseY} L ${loopCenterX} ${baseY} A ${arcRadiusPx} ${arcRadiusPx} 0 0 0 ${loopCenterX} ${topRunY} L ${upperEndX} ${topRunY}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeDasharray="6 5"
          />

          {/* Fixed point bracket (FP) */}
          <rect x={fixedX - 8} y={baseY - chainThickness / 2 - 4} width="16" height={chainThickness + 8} rx="2" fill="#0F172A" />
          <text x={fixedX} y={baseY + chainThickness / 2 + 16} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A" fontFamily="monospace">
            FP ({isVi ? 'Cố định' : 'Fixed'})
          </text>

          {/* Moving point bracket (MP) */}
          <rect x={upperEndX - 8} y={topRunY - chainThickness / 2 - 4} width="16" height={chainThickness + 8} rx="2" fill="#C8102E" />
          <text x={upperEndX} y={topRunY - chainThickness / 2 - 10} textAnchor="middle" fontSize="10" fontWeight="700" fill="#C8102E" fontFamily="monospace">
            MP ({isVi ? 'Di động' : 'Moving'})
          </text>

          {/* Bend radius R callout */}
          <circle cx={loopCenterX} cy={(baseY + topRunY) / 2} r="2.5" fill="#C8102E" />
          <line
            x1={loopCenterX}
            y1={(baseY + topRunY) / 2}
            x2={loopCenterX + arcRadiusPx * 0.78}
            y2={(baseY + topRunY) / 2 - arcRadiusPx * 0.55}
            stroke="#C8102E"
            strokeWidth="1.2"
            markerEnd="url(#cad-arrow-end)"
          />
          <text
            x={loopCenterX + arcRadiusPx * 0.85}
            y={(baseY + topRunY) / 2 - arcRadiusPx * 0.55}
            fontSize="11"
            fontWeight="700"
            fill="#C8102E"
            fontFamily="monospace"
          >
            R={calc.radiusMm}
          </text>

          {/* Arc projection ML dimension */}
          <line
            x1={loopCenterX}
            y1={topRunY - 26}
            x2={loopCenterX + arcRadiusPx + chainThickness / 2}
            y2={topRunY - 26}
            stroke="#0F172A"
            strokeWidth="1"
            markerStart="url(#cad-arrow-end)"
            markerEnd="url(#cad-arrow-end)"
          />
          <text x={loopCenterX + arcRadiusPx / 2} y={topRunY - 31} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A" fontFamily="monospace">
            ML={calc.arcProjectionMlMm}
          </text>

          {/* Vertical Dimension H (2R + HG) */}
          <line
            x1={68}
            y1={topRunY - chainThickness / 2}
            x2={68}
            y2={baseY + chainThickness / 2}
            stroke="#0F172A"
            strokeWidth="1"
            markerStart="url(#cad-arrow-end)"
            markerEnd="url(#cad-arrow-end)"
          />
          <text
            x={56}
            y={(baseY + topRunY) / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="10"
            fontWeight="700"
            fill="#0F172A"
            fontFamily="sans-serif"
            transform={`rotate(-90 56 ${(baseY + topRunY) / 2})`}
          >
            H={calc.installHeightHMm} mm
          </text>

          {/* Vertical Dimension HSV */}
          <line
            x1={32}
            y1={safetyY}
            x2={32}
            y2={baseY + chainThickness / 2}
            stroke="#B45309"
            strokeWidth="1"
            markerStart="url(#cad-arrow-end)"
            markerEnd="url(#cad-arrow-end)"
          />
          <text
            x={19}
            y={(baseY + safetyY) / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="10"
            fontWeight="700"
            fill="#B45309"
            fontFamily="sans-serif"
            transform={`rotate(-90 19 ${(baseY + safetyY) / 2})`}
          >
            HSV={calc.installHeightWithSafetyHsvMm} mm
          </text>

          {/* Horizontal Travel L dimension */}
          <line
            x1={startX}
            y1={baseY + chainThickness / 2 + 30}
            x2={endX}
            y2={baseY + chainThickness / 2 + 30}
            stroke="#0F172A"
            strokeWidth="1.2"
            markerStart="url(#cad-arrow-end)"
            markerEnd="url(#cad-arrow-end)"
          />
          <text
            x={(startX + endX) / 2}
            y={baseY + chainThickness / 2 + 44}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#0F172A"
            fontFamily="monospace"
          >
            {isVi ? 'Hành trình' : 'Travel'} L = {application.travelMm} mm | LK = {calc.chainLengthLkMm} mm ({calc.linkCount} {isVi ? 'mắt' : 'links'}) | LK+KA = {calc.totalLengthWithBracketsMm} mm
          </text>
        </svg>
      </div>

      {/* Key Geometric KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
        {[
          { label: 'LK (Chiều dài xích)', val: `${calc.chainLengthLkMm} mm`, sub: `${calc.linkCount} × T ${calc.series.pitchMm} mm` },
          { label: 'LK + KA (Gồm đầu nối)', val: `${calc.totalLengthWithBracketsMm} mm`, sub: `KA = ${calc.series.bracketLengthKaMm} mm` },
          { label: 'H (Chiều cao lắp)', val: `${calc.installHeightHMm} mm`, sub: `2R + HG (${calc.series.hgMm})` },
          { label: 'HSV (Gồm an toàn)', val: `${calc.installHeightWithSafetyHsvMm} mm`, sub: `SV = +${calc.series.safetyMarginSvMm} mm` },
          { label: 'HMA (Đầu di động)', val: `${calc.movingEndHeightHmaMm} mm`, sub: `2 × R${calc.radiusMm}` },
          { label: 'ML (Độ nhô vòng uốn)', val: `${calc.arcProjectionMlMm} mm`, sub: `BI ${calc.innerWidthMm} / BA ${calc.outerWidthMm}` },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
            <div className="text-[11px] font-semibold text-slate-500">{kpi.label}</div>
            <div className="text-sm font-mono font-bold text-slate-900 tabular-nums mt-0.5">{kpi.val}</div>
            <div className="text-[11px] font-mono text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
