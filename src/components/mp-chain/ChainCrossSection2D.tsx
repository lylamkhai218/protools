import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Columns2,
  Download,
  Image as ImageIcon,
  Plus,
  Redo2,
  Rows2,
  Sparkles,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CableSpecItem,
  CrossSectionCableNode,
  CrossSectionSeparator,
  CrossSectionShelf,
  CrossSectionState,
  SeparatorInstallMode,
} from '../../data/mpChainTypes';
import { autoPackCrossSection, validateCrossSection } from '../../utils/mpChainEngine';
import ChainSelect from './ChainSelect';

interface ChainCrossSection2DProps {
  seriesName: string;
  biMm: number;
  hiMm: number;
  hgMm: number;
  baMm: number;
  cables: CableSpecItem[];
  state: CrossSectionState;
  onChange: (next: CrossSectionState) => void;
  locale: string;
  compactPrint?: boolean;
}

type SelectedItem = { kind: 'cable' | 'separator' | 'shelf'; id: string } | null;

export default function ChainCrossSection2D({
  seriesName,
  biMm,
  hiMm,
  hgMm,
  baMm,
  cables,
  state,
  onChange,
  locale,
  compactPrint = false,
}: ChainCrossSection2DProps) {
  const isVi = locale === 'vi';
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [selected, setSelected] = useState<SelectedItem>(null);
  const [dragging, setDragging] = useState<SelectedItem>(null);
  const [history, setHistory] = useState<CrossSectionState[]>([]);
  const [future, setFuture] = useState<CrossSectionState[]>([]);

  const validation = useMemo(
    () => validateCrossSection(state, cables, biMm, hiMm),
    [state, cables, biMm, hiMm]
  );

  const collidingSet = useMemo(() => new Set(validation.collidingIds), [validation.collidingIds]);

  const commit = (next: CrossSectionState, recordHistory = true) => {
    if (recordHistory) {
      setHistory((prev) => [...prev.slice(-24), state]);
      setFuture([]);
    }
    onChange(next);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [state, ...f]);
    onChange(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, state]);
    onChange(next);
  };

  const handleAutoPack = () => {
    const packed = autoPackCrossSection(cables, biMm, hiMm, state.separators, state.considerReserveSpace);
    commit({ ...state, cables: packed, confirmed: false });
  };

  const handleAddSeparator = () => {
    const existingXs = state.separators.map((s) => s.xMm).sort((a, b) => a - b);
    // Find largest open horizontal gap to place new TR separator
    const boundaries = [0, ...existingXs, biMm];
    let bestMid = biMm / 2;
    let maxGap = 0;
    for (let i = 0; i < boundaries.length - 1; i++) {
      const gap = boundaries[i + 1] - boundaries[i];
      if (gap > maxGap) {
        maxGap = gap;
        bestMid = (boundaries[i] + boundaries[i + 1]) / 2;
      }
    }
    const trLabel = `TR ${seriesName.replace(/^MP\s*/i, '')}`;
    const newSep: CrossSectionSeparator = {
      id: `sep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      model: trLabel,
      xMm: Math.round(bestMid * 2) / 2,
      thicknessMm: hiMm >= 42 ? 3 : 2,
    };
    commit({
      ...state,
      separators: [...state.separators, newSep],
      confirmed: false,
    });
    setSelected({ kind: 'separator', id: newSep.id });
  };

  const handleAddShelf = () => {
    const sorted = [...state.separators].sort((a, b) => a.xMm - b.xMm);
    let xStart = 0;
    let xEnd = biMm;
    if (sorted.length >= 2) {
      xStart = sorted[0].xMm + sorted[0].thicknessMm / 2;
      xEnd = sorted[1].xMm - sorted[1].thicknessMm / 2;
    } else if (sorted.length === 1) {
      if (sorted[0].xMm >= biMm / 2) {
        xStart = 0;
        xEnd = sorted[0].xMm - sorted[0].thicknessMm / 2;
      } else {
        xStart = sorted[0].xMm + sorted[0].thicknessMm / 2;
        xEnd = biMm;
      }
    }
    const rttLabel = `RTT ${seriesName.replace(/^MP\s*/i, '')}`;
    const newShelf: CrossSectionShelf = {
      id: `shelf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      model: rttLabel,
      xStartMm: Math.round(xStart),
      xEndMm: Math.round(Math.max(xStart + 10, xEnd)),
      yMm: Math.round(hiMm / 2),
      thicknessMm: hiMm >= 42 ? 2.5 : 2,
    };
    commit({
      ...state,
      shelves: [...state.shelves, newShelf],
      confirmed: false,
    });
    setSelected({ kind: 'shelf', id: newShelf.id });
  };

  const handlePlaceOneCable = (cable: CableSpecItem, cableIndex: number) => {
    const placedForThis = state.cables.filter((n) => n.cableId === cable.id);
    if (placedForThis.length >= cable.quantity) return;
    const r = cable.diameterMm / 2;
    const nextIdx = placedForThis.length + 1;
    const node: CrossSectionCableNode = {
      instanceId: `${cable.id}__${Date.now()}_${nextIdx}`,
      cableId: cable.id,
      label: `C${cableIndex + 1}.${nextIdx}`,
      diameterMm: cable.diameterMm,
      color: cable.color || '#00478D',
      xMm: Math.min(biMm - r, Math.max(r, Math.round((biMm * 0.25 + placedForThis.length * (cable.diameterMm + 2)) % Math.max(biMm - r, r + 1)))),
      yMm: Math.max(r, Math.round(hiMm - r - 1)),
    };
    commit({ ...state, cables: [...state.cables, node], confirmed: false });
    setSelected({ kind: 'cable', id: node.instanceId });
  };

  const handleDeleteSelected = () => {
    if (!selected) return;
    if (selected.kind === 'cable') {
      commit({ ...state, cables: state.cables.filter((c) => c.instanceId !== selected.id), confirmed: false });
    } else if (selected.kind === 'separator') {
      commit({ ...state, separators: state.separators.filter((s) => s.id !== selected.id), confirmed: false });
    } else if (selected.kind === 'shelf') {
      commit({ ...state, shelves: state.shelves.filter((s) => s.id !== selected.id), confirmed: false });
    }
    setSelected(null);
  };

  const handleClearAll = () => {
    commit({ ...state, cables: [], separators: [], shelves: [], confirmed: false });
    setSelected(null);
  };

  // SVG coordinate space (mm -> px)
  const padLeft = 58;
  const padTop = 44;
  const padRight = 40;
  const padBottom = 46;
  const wallT = Math.max(6, Math.min(18, (baMm - biMm) / 2));
  const stayT = Math.max(3, Math.min(10, (hgMm - hiMm) / 2));

  // Scale so cavity fills comfortably inside a ~580x260px logical box
  const baseScale = Math.min(460 / Math.max(biMm, 15), 220 / Math.max(hiMm, 10));
  const scale = baseScale * zoom;
  const cavW = biMm * scale;
  const cavH = hiMm * scale;
  const wallPx = wallT * scale;
  const stayPx = stayT * scale;
  const svgW = Math.max(420, cavW + wallPx * 2 + padLeft + padRight);
  const svgH = Math.max(250, cavH + stayPx * 2 + padTop + padBottom);
  const originX = padLeft + wallPx;
  const originY = padTop + stayPx;

  const clientToMm = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { xMm: 0, yMm: 0 };
    const rect = svg.getBoundingClientRect();
    const viewX = ((clientX - rect.left) / rect.width) * svgW;
    const viewY = ((clientY - rect.top) / rect.height) * svgH;
    return {
      xMm: Math.round(((viewX - originX) / scale) * 2) / 2,
      yMm: Math.round(((viewY - originY) / scale) * 2) / 2,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    const { xMm, yMm } = clientToMm(e.clientX, e.clientY);
    if (dragging.kind === 'cable') {
      const nextCables = state.cables.map((node) => {
        if (node.instanceId !== dragging.id) return node;
        const r = node.diameterMm / 2;
        return {
          ...node,
          xMm: Math.max(r * 0.5, Math.min(biMm - r * 0.5, xMm)),
          yMm: Math.max(r * 0.5, Math.min(hiMm - r * 0.5, yMm)),
        };
      });
      onChange({ ...state, cables: nextCables, confirmed: false });
    } else if (dragging.kind === 'separator') {
      const nextSeps = state.separators.map((sep) =>
        sep.id === dragging.id ? { ...sep, xMm: Math.max(4, Math.min(biMm - 4, xMm)) } : sep
      );
      onChange({ ...state, separators: nextSeps, confirmed: false });
    } else if (dragging.kind === 'shelf') {
      const nextShelves = state.shelves.map((sh) =>
        sh.id === dragging.id ? { ...sh, yMm: Math.max(4, Math.min(hiMm - 4, yMm)) } : sh
      );
      onChange({ ...state, shelves: nextShelves, confirmed: false });
    }
  };

  const handlePointerUp = () => {
    if (dragging) setDragging(null);
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgRef.current);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `protools-mat-cat-${seriesName.replace(/\s+/g, '-')}-BI${biMm}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPng = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgRef.current);
    const img = new Image();
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(svgW * 2);
      canvas.height = Math.round(svgH * 2);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `protools-mat-cat-${seriesName.replace(/\s+/g, '-')}-BI${biMm}.png`;
        a.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  // Ruler ticks
  const xStep = biMm <= 60 ? 10 : biMm <= 150 ? 20 : 50;
  const yStep = hiMm <= 30 ? 5 : hiMm <= 60 ? 10 : 20;
  const xTicks: number[] = [];
  for (let x = 0; x <= biMm; x += xStep) xTicks.push(x);
  if (xTicks[xTicks.length - 1] !== biMm) xTicks.push(biMm);
  const yTicks: number[] = [];
  for (let y = 0; y <= hiMm; y += yStep) yTicks.push(y);
  if (yTicks[yTicks.length - 1] !== hiMm) yTicks.push(hiMm);

  if (compactPrint) {
    return (
      <div className="border border-slate-300 bg-white p-2 rounded-xs">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full max-h-[220px] h-auto" xmlns="http://www.w3.org/2000/svg">
          {renderSvgBody()}
        </svg>
      </div>
    );
  }

  function renderSvgBody() {
    return (
      <>
        <defs>
          <pattern id="mp-grid-pattern" width={5 * scale} height={5 * scale} patternUnits="userSpaceOnUse">
            <path d={`M ${5 * scale} 0 L 0 0 0 ${5 * scale}`} fill="none" stroke="#E2E8F0" strokeWidth="0.6" />
          </pattern>
        </defs>

        {/* Background */}
        <rect x="0" y="0" width={svgW} height={svgH} fill="#FFFFFF" />

        {/* View label */}
        <text x={originX} y={16} fontSize="11" fontWeight="700" fill="#334155" fontFamily="monospace">
          {seriesName} | BI {biMm} × HI {hiMm} mm (BA {baMm} × HG {hgMm} mm) — {isVi ? 'Nhìn vào điểm cố định' : 'View into fixed point'}
        </text>

        {/* Outer chain side walls & frame stays */}
        <rect
          x={originX - wallPx}
          y={originY - stayPx}
          width={cavW + wallPx * 2}
          height={cavH + stayPx * 2}
          rx="3"
          fill="#1E293B"
          stroke="#0F172A"
          strokeWidth="1.2"
        />
        {/* Top & bottom frame stay bars highlight */}
        <rect x={originX} y={originY - stayPx} width={cavW} height={stayPx} fill="#475569" stroke="#0F172A" strokeWidth="0.8" />
        <rect x={originX} y={originY + cavH} width={cavW} height={stayPx} fill="#475569" stroke="#0F172A" strokeWidth="0.8" />

        {/* Cavity inner area */}
        <rect x={originX} y={originY} width={cavW} height={cavH} fill="#F8FAFC" />
        <rect x={originX} y={originY} width={cavW} height={cavH} fill="url(#mp-grid-pattern)" />

        {/* Centerline dashed */}
        <line
          x1={originX + cavW / 2}
          y1={originY}
          x2={originX + cavW / 2}
          y2={originY + cavH}
          stroke="#94A3B8"
          strokeWidth="0.8"
          strokeDasharray="4 3"
        />

        {/* Horizontal Rulers (Bottom) */}
        {xTicks.map((x) => {
          const px = originX + x * scale;
          return (
            <g key={`xt-${x}`}>
              <line x1={px} y1={originY + cavH + stayPx} x2={px} y2={originY + cavH + stayPx + 6} stroke="#475569" strokeWidth="1" />
              <text x={px} y={originY + cavH + stayPx + 18} textAnchor="middle" fontSize="10" fill="#475569" fontFamily="monospace">
                {x}
              </text>
            </g>
          );
        })}
        <text
          x={originX + cavW / 2}
          y={originY + cavH + stayPx + 33}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#0F172A"
          fontFamily="monospace"
        >
          BI = {biMm} mm
        </text>

        {/* Vertical Rulers (Left) */}
        {yTicks.map((y) => {
          const py = originY + cavH - y * scale;
          return (
            <g key={`yt-${y}`}>
              <line x1={originX - wallPx - 6} y1={py} x2={originX - wallPx} y2={py} stroke="#475569" strokeWidth="1" />
              <text x={originX - wallPx - 10} y={py + 3.5} textAnchor="end" fontSize="10" fill="#475569" fontFamily="monospace">
                {y}
              </text>
            </g>
          );
        })}
        <text
          x={14}
          y={originY + cavH / 2}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#0F172A"
          fontFamily="monospace"
          transform={`rotate(-90 14 ${originY + cavH / 2})`}
        >
          HI = {hiMm} mm
        </text>

        {/* Vertical Separators TR */}
        {state.separators.map((sep) => {
          const sx = originX + (sep.xMm - sep.thicknessMm / 2) * scale;
          const sw = Math.max(4, sep.thicknessMm * scale);
          const isBad = collidingSet.has(sep.id);
          const isSel = selected?.kind === 'separator' && selected.id === sep.id;
          return (
            <g
              key={sep.id}
              className="cursor-ew-resize"
              onPointerDown={(e) => {
                e.stopPropagation();
                (e.target as Element).setPointerCapture?.(e.pointerId);
                setSelected({ kind: 'separator', id: sep.id });
                setDragging({ kind: 'separator', id: sep.id });
              }}
            >
              <rect
                x={sx}
                y={originY}
                width={sw}
                height={cavH}
                fill={isBad ? '#DC2626' : isSel ? '#00478D' : '#64748B'}
                stroke={isSel ? '#0F172A' : '#334155'}
                strokeWidth={isSel ? 1.5 : 0.8}
              />
              <text
                x={sx + sw / 2}
                y={originY - stayPx - 4}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill={isBad ? '#DC2626' : '#00478D'}
                fontFamily="monospace"
              >
                {sep.model} ({sep.xMm.toFixed(0)})
              </text>
            </g>
          );
        })}

        {/* Horizontal Shelves RTT */}
        {state.shelves.map((sh) => {
          const x1 = originX + sh.xStartMm * scale;
          const w = Math.max(10, (sh.xEndMm - sh.xStartMm) * scale);
          const y = originY + (sh.yMm - sh.thicknessMm / 2) * scale;
          const h = Math.max(4, sh.thicknessMm * scale);
          const isBad = collidingSet.has(sh.id);
          const isSel = selected?.kind === 'shelf' && selected.id === sh.id;
          return (
            <g
              key={sh.id}
              className="cursor-ns-resize"
              onPointerDown={(e) => {
                e.stopPropagation();
                (e.target as Element).setPointerCapture?.(e.pointerId);
                setSelected({ kind: 'shelf', id: sh.id });
                setDragging({ kind: 'shelf', id: sh.id });
              }}
            >
              <rect
                x={x1}
                y={y}
                width={w}
                height={h}
                fill={isBad ? '#DC2626' : isSel ? '#00478D' : '#94A3B8'}
                stroke="#1E293B"
                strokeWidth="0.9"
              />
            </g>
          );
        })}

        {/* Cables & Hoses */}
        {state.cables.map((node) => {
          const cx = originX + node.xMm * scale;
          const cy = originY + node.yMm * scale;
          const rPx = (node.diameterMm / 2) * scale;
          const reservePx = state.considerReserveSpace ? Math.max(0.5, node.diameterMm * 0.05) * scale : 0;
          const isBad = collidingSet.has(node.instanceId);
          const isSel = selected?.kind === 'cable' && selected.id === node.instanceId;
          return (
            <g
              key={node.instanceId}
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.stopPropagation();
                (e.target as Element).setPointerCapture?.(e.pointerId);
                setSelected({ kind: 'cable', id: node.instanceId });
                setDragging({ kind: 'cable', id: node.instanceId });
              }}
            >
              {reservePx > 0 && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={rPx + reservePx}
                  fill={isBad ? 'rgba(220,38,38,0.16)' : 'rgba(254,243,199,0.75)'}
                  stroke={isBad ? '#DC2626' : '#D97706'}
                  strokeWidth="0.9"
                  strokeDasharray="2.5 2"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={rPx}
                fill={isBad ? '#EF4444' : node.color}
                fillOpacity="0.88"
                stroke={isSel ? '#0F172A' : '#FFFFFF'}
                strokeWidth={isSel ? 2.2 : 1.2}
              />
              {rPx >= 9 && (
                <text
                  x={cx}
                  y={cy + 3.5}
                  textAnchor="middle"
                  fontSize={Math.min(11, Math.max(8, rPx * 0.65))}
                  fontWeight="700"
                  fill="#FFFFFF"
                  fontFamily="monospace"
                  className="pointer-events-none select-none"
                >
                  {node.label}
                </text>
              )}
            </g>
          );
        })}
      </>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleAutoPack}
            className="h-10 px-3 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isVi ? 'Tự động sắp xếp' : 'Auto-Pack'}</span>
          </button>

          <button
            type="button"
            onClick={() => commit({ ...state, confirmed: true }, false)}
            className={`h-10 px-3 rounded-xs text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors border ${
              state.confirmed && validation.valid
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-[#C8102E] hover:bg-[#A60D26] text-white border-[#C8102E]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{state.confirmed ? (isVi ? 'Đã xác nhận' : 'Confirmed') : (isVi ? 'Xác nhận bố trí' : 'Confirm layout')}</span>
          </button>

          <div className="h-6 w-px bg-slate-300 mx-1 hidden sm:block" />

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            aria-label="Undo"
            title={isVi ? 'Hoàn tác' : 'Undo'}
            className="h-10 w-10 rounded-xs border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center cursor-pointer"
          >
            <Undo2 className="w-4 h-4 text-slate-700" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            aria-label="Redo"
            title={isVi ? 'Làm lại' : 'Redo'}
            className="h-10 w-10 rounded-xs border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center cursor-pointer"
          >
            <Redo2 className="w-4 h-4 text-slate-700" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Math.round((z + 0.15) * 100) / 100))}
            aria-label="Zoom in"
            title="Zoom +"
            className="h-10 w-10 rounded-xs border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <ZoomIn className="w-4 h-4 text-slate-700" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Math.round((z - 0.15) * 100) / 100))}
            aria-label="Zoom out"
            title="Zoom -"
            className="h-10 w-10 rounded-xs border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <ZoomOut className="w-4 h-4 text-slate-700" />
          </button>
          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={!selected}
            className="h-10 px-2.5 rounded-xs border border-slate-300 bg-white hover:bg-red-50 hover:border-red-300 hover:text-red-700 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{isVi ? 'Xóa chọn' : 'Delete'}</span>
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className="h-10 px-2.5 rounded-xs border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            {isVi ? 'Xóa hết' : 'Clear'}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportSvg}
            className="h-10 px-3 rounded-xs border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#00478D]" />
            <span>SVG</span>
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            className="h-10 px-3 rounded-xs border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#00478D]" />
            <span>PNG</span>
          </button>
        </div>
      </div>

      {/* Main Canvas + Side Palettes */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left/Center Interactive SVG Cavity */}
        <div className="xl:col-span-8 space-y-3">
          <div className="border border-slate-300 bg-white rounded-xs overflow-auto p-3">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full min-h-[270px] max-h-[420px] select-none touch-none"
              xmlns="http://www.w3.org/2000/svg"
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              onClick={() => setSelected(null)}
            >
              {renderSvgBody()}
            </svg>
          </div>

          {/* Live Validation Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">{isVi ? 'Mật độ điền đầy' : 'Fill Ratio'}</div>
              <div
                className={`text-lg font-mono font-bold tabular-nums ${
                  validation.fillRatioPercent > 60 ? 'text-[#C8102E]' : 'text-emerald-700'
                }`}
              >
                {validation.fillRatioPercent}%
              </div>
              <div className="text-[11px] text-slate-500">{isVi ? 'Khuyến nghị ≤ 60%' : 'Target ≤ 60%'}</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">{isVi ? 'Độ lệch trọng tâm' : 'CoG Offset'}</div>
              <div className="text-lg font-mono font-bold tabular-nums text-slate-900">
                {validation.centerOfGravityOffsetPercent}%
              </div>
              <div className="text-[11px] text-slate-500">{isVi ? 'Cân bằng trái/phải' : 'L/R Balance'}</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">{isVi ? 'Vách ngăn / Tầng' : 'TR / RTT'}</div>
              <div className="text-lg font-mono font-bold tabular-nums text-[#00478D]">
                {state.separators.length} TR / {state.shelves.length} RTT
              </div>
              <div className="text-[11px] text-slate-500">
                {isVi ? `Mỗi ${state.separatorCadence} mắt xích` : `Every ${state.separatorCadence} links`}
              </div>
            </div>

            <div
              className={`border p-2.5 rounded-xs ${
                validation.valid ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="text-[11px] font-semibold text-slate-600 uppercase">{isVi ? 'Trạng thái CAD' : 'CAD Inspection'}</div>
              <div className={`text-sm font-bold mt-1 flex items-center gap-1.5 ${validation.valid ? 'text-emerald-800' : 'text-red-800'}`}>
                {validation.valid ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                <span>{validation.valid ? (isVi ? 'Đạt chuẩn khe hở' : 'Clearance OK') : (isVi ? 'Có va chạm' : 'Collision detected')}</span>
              </div>
            </div>
          </div>

          {/* Issues list */}
          {validation.issues.length > 0 && (
            <div className="border border-amber-200 bg-amber-50/70 rounded-xs p-3 space-y-1.5">
              <div className="text-xs font-bold uppercase text-amber-900">
                {isVi ? 'Kiểm tra hình học mặt cắt (DIN / Murrplastik EFK)' : 'Cross-Section Geometry Inspection'}
              </div>
              <ul className="space-y-1 text-xs">
                {validation.issues.slice(0, 6).map((iss) => (
                  <li
                    key={iss.id}
                    className={`flex items-start gap-1.5 ${iss.severity === 'error' ? 'text-red-700 font-semibold' : 'text-amber-900'}`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{isVi ? iss.messageVi : iss.messageEn}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Palettes: Separators + Cables + Cadence Rules */}
        <div className="xl:col-span-4 space-y-3">
          {/* Palette 1: Interior Partitioning */}
          <div className="border border-slate-200 bg-white rounded-xs p-3 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
              {isVi ? '1. Vách ngăn & Chia tầng nội bộ' : '1. Interior Partitioning'}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleAddSeparator}
                className="h-11 px-3 rounded-xs border border-slate-300 bg-slate-50 hover:bg-blue-50 hover:border-[#00478D] text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Columns2 className="w-4 h-4 text-[#00478D]" />
                <span>+ Vách TR</span>
              </button>
              <button
                type="button"
                onClick={handleAddShelf}
                className="h-11 px-3 rounded-xs border border-slate-300 bg-slate-50 hover:bg-blue-50 hover:border-[#00478D] text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Rows2 className="w-4 h-4 text-[#00478D]" />
                <span>+ Tầng RTT</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-600 block">{isVi ? 'Bước lắp vách (mỗi x mắt)' : 'In every x link'}</span>
                <ChainSelect
                  value={state.separatorCadence}
                  onChange={(e) => commit({ ...state, separatorCadence: Number(e.target.value) }, false)}
                  className="font-mono"
                >
                  <option value={1}>1 ({isVi ? 'Mỗi mắt xích' : 'Every link'})</option>
                  <option value={2}>2 ({isVi ? 'Mỗi 2 mắt - Chuẩn' : 'Every 2nd link'})</option>
                  <option value={3}>3 ({isVi ? 'Mỗi 3 mắt' : 'Every 3rd link'})</option>
                  <option value={4}>4 ({isVi ? 'Mỗi 4 mắt' : 'Every 4th link'})</option>
                </ChainSelect>
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-slate-600 block">{isVi ? 'Kiểu cấp hàng' : 'Delivery mode'}</span>
                <ChainSelect
                  value={state.separatorInstallMode}
                  onChange={(e) => commit({ ...state, separatorInstallMode: e.target.value as SeparatorInstallMode }, false)}
                >
                  <option value="mounted_per_stay">{isVi ? 'Lắp sẵn theo mắt' : 'Mounted per stay'}</option>
                  <option value="unmounted_per_stay">{isVi ? 'Giao rời theo mắt' : 'Unmounted per stay'}</option>
                  <option value="unmounted_total">{isVi ? 'Giao rời tổng lô' : 'Unmounted total'}</option>
                </ChainSelect>
              </label>
            </div>

            <div className="space-y-2 pt-1 border-t border-slate-100 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.considerReserveSpace}
                  onChange={(e) => commit({ ...state, considerReserveSpace: e.target.checked }, false)}
                  className="w-4 h-4 accent-[#00478D]"
                />
                <span className="text-slate-700 font-medium">
                  {isVi ? 'Tính khoảng hở dự phòng (+10% đường kính)' : 'Consider reserve clearance (+10%)'}
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.autoAdjustShelves}
                  onChange={(e) => commit({ ...state, autoAdjustShelves: e.target.checked }, false)}
                  className="w-4 h-4 accent-[#00478D]"
                />
                <span className="text-slate-700 font-medium">
                  {isVi ? 'Tự động căn khớp chiều rộng thanh tầng' : 'Auto-adjust shelf span'}
                </span>
              </label>
            </div>
          </div>

          {/* Palette 2: Cables to Position */}
          <div className="border border-slate-200 bg-white rounded-xs p-3 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
              {isVi ? '2. Đặt cáp & ống vào khoang' : '2. Position Lines'}
            </div>

            {cables.length === 0 ? (
              <p className="text-xs text-slate-500">
                {isVi ? 'Chưa khai báo cáp ở Bước 2. Bạn vẫn có thể cấu hình vách ngăn TR/RTT.' : 'No cables declared in Step 2.'}
              </p>
            ) : (
              <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-1">
                {cables.map((c, idx) => {
                  const placedCount = state.cables.filter((n) => n.cableId === c.id).length;
                  const left = Math.max(0, c.quantity - placedCount);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      disabled={left === 0}
                      onClick={() => handlePlaceOneCable(c, idx)}
                      className={`w-full p-2 rounded-xs border text-left flex items-center justify-between gap-2 transition-colors ${
                        left === 0
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                          : 'bg-white hover:bg-blue-50/60 border-slate-200 hover:border-[#00478D] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-6 h-6 rounded-full text-[10px] font-mono font-bold text-white flex items-center justify-center shrink-0"
                          style={{ backgroundColor: c.color }}
                        >
                          C{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">{c.name}</div>
                          <div className="text-[11px] font-mono text-slate-500">
                            Ø{c.diameterMm} mm · BR {c.minBendRadiusMm} mm
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-xs shrink-0 ${
                          left === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-50 text-[#00478D]'
                        }`}
                      >
                        {left === 0 ? (isVi ? 'Đủ' : 'Done') : (
                          <span className="inline-flex items-center gap-0.5">
                            <Plus className="w-3 h-3" /> {left}/{c.quantity}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
