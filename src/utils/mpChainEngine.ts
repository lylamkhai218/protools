import {
  ApplicationParams,
  AssemblyOption,
  CableAggregate,
  CableSpecItem,
  CandidateChainEvaluation,
  ChainAccessoryConfig,
  ChainBomLine,
  ChainCalculationResult,
  ChainSeriesSpec,
  ConstructionFilters,
  CrossSectionCableNode,
  CrossSectionState,
  CrossSectionValidation,
  CrossSectionValidationIssue,
  EnvironmentFilters,
  OrderKeySelection,
  SavedChainProject,
  WorkloadLevel,
} from '../data/mpChainTypes';
import { resolveWarehouseMatch } from '../data/mpChainWarehouseMap';

const MATERIAL_CODE_TO_INDEX: Record<string, string> = {
  PA: '0',
  ESD: '1',
  'UL94/V0': '2',
  PP: '3',
};

/**
 * Aggregates cable list metrics (Q, min R, min HI, Cu-weight, area).
 * Falls back to manual override values when no cables are defined (matching mympchain.com).
 */
export function aggregateCables(
  cables: CableSpecItem[],
  manualWeightKgM = 0,
  manualMinRadiusMm = 0
): CableAggregate {
  if (!cables || cables.length === 0) {
    const safeQ = Math.max(0, Number(manualWeightKgM) || 0);
    const safeR = Math.max(0, Number(manualMinRadiusMm) || 0);
    return {
      totalCount: 0,
      sumDiameterMm: 0,
      maxDiameterMm: 0,
      totalWeightKgM: round3(safeQ),
      totalCopperKgM: 0,
      minBendRadiusMm: safeR,
      minRequiredHiMm: 0,
      estimatedMinBiMm: 0,
      totalAreaMm2: 0,
    };
  }

  let totalCount = 0;
  let sumDiameterMm = 0;
  let maxDiameterMm = 0;
  let totalWeightKgM = 0;
  let totalCopperKgM = 0;
  let minBendRadiusMm = 0;
  let totalAreaMm2 = 0;

  for (const c of cables) {
    const qty = Math.max(1, Math.floor(Number(c.quantity) || 1));
    const dia = Math.max(0.5, Number(c.diameterMm) || 0);
    const br = Math.max(0, Number(c.minBendRadiusMm) || 0);
    const q = Math.max(0, Number(c.weightKgM) || 0);
    const cu = Math.max(0, Number(c.copperKgM) || 0);

    totalCount += qty;
    sumDiameterMm += dia * qty;
    if (dia > maxDiameterMm) maxDiameterMm = dia;
    totalWeightKgM += q * qty;
    totalCopperKgM += cu * qty;
    if (br > minBendRadiusMm) minBendRadiusMm = br;
    totalAreaMm2 += qty * Math.PI * (dia / 2) * (dia / 2);
  }

  // Murrplastik EFK clearance rule: min HI = max(D * 1.1, D + 1 mm)
  const minRequiredHiMm = maxDiameterMm > 0 ? Math.ceil(Math.max(maxDiameterMm * 1.1, maxDiameterMm + 1)) : 0;
  // Minimum BI estimate: sum of diameters * 1.1 + 2mm per inter-cable gap
  const estimatedMinBiMm = sumDiameterMm > 0 ? Math.ceil(sumDiameterMm * 1.12 + Math.max(0, totalCount - 1) * 1.2) : 0;

  return {
    totalCount,
    sumDiameterMm: round1(sumDiameterMm),
    maxDiameterMm: round1(maxDiameterMm),
    totalWeightKgM: round3(totalWeightKgM),
    totalCopperKgM: round3(totalCopperKgM),
    minBendRadiusMm: Math.ceil(minBendRadiusMm),
    minRequiredHiMm,
    estimatedMinBiMm,
    totalAreaMm2: round1(totalAreaMm2),
  };
}

/**
 * Builds canonical Murrplastik OrderKey string: "<Code> <Variant> <BI> <R> <Stay> <Mat> <LK>"
 * Example: "0202 02 050 075 0 0 315"
 */
export function buildOrderKey(sel: OrderKeySelection): string {
  const code = String(sel.seriesCode).padStart(4, '0');
  const variant = String(sel.variantCode || '01').padStart(2, '0');
  const bi = String(Math.round(sel.innerWidthMm)).padStart(3, '0');
  const r = String(Math.round(sel.radiusMm)).padStart(3, '0');
  const stay = String(sel.stayVariantCode ?? '0');
  const mat = String(sel.materialCode ?? '0');
  const lk = String(Math.max(1, Math.round(sel.lengthMm)));
  return `${code} ${variant} ${bi} ${r} ${stay} ${mat} ${lk}`;
}

/**
 * Parses a Murrplastik OrderKey string (spaced or compact) back into structured fields.
 */
export function parseOrderKey(raw: string): OrderKeySelection | null {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return null;

  const spacedMatch = cleaned.match(/^(\d{4})\s+(\d{1,2})\s+(\d{2,3})\s+(\d{2,3})\s+(\d+)\s+(\d+)\s+(\d+)$/);
  if (spacedMatch) {
    return {
      seriesCode: spacedMatch[1],
      variantCode: spacedMatch[2].padStart(2, '0'),
      innerWidthMm: Number(spacedMatch[3]),
      radiusMm: Number(spacedMatch[4]),
      stayVariantCode: spacedMatch[5],
      materialCode: spacedMatch[6],
      lengthMm: Number(spacedMatch[7]),
    };
  }

  const compact = cleaned.replace(/[^0-9]/g, '');
  if (compact.length >= 15) {
    return {
      seriesCode: compact.slice(0, 4),
      variantCode: compact.slice(4, 6),
      innerWidthMm: Number(compact.slice(6, 9)),
      radiusMm: Number(compact.slice(9, 12)),
      stayVariantCode: compact.slice(12, 13),
      materialCode: compact.slice(13, 14),
      lengthMm: Number(compact.slice(14)),
    };
  }
  return null;
}

/**
 * Builds CADENAS Partcommunity 3D viewer URL matching mympchain.com varset encoding.
 */
export function buildCadenasVarsetUrl(params: {
  series: ChainSeriesSpec;
  variantCode: string;
  innerWidthMm: number;
  radiusMm: number;
  linkCount: number;
  posPercent?: number;
  fixedPointMode: ApplicationParams['fixedPointMode'];
  fixedPointOffsetMm: number;
}): string {
  const fpm = params.fixedPointMode === 'center' ? 1 : params.fixedPointMode === 'eccentric' ? 2 : 3;
  const eVal = params.fixedPointMode === 'eccentric' ? Math.round(params.fixedPointOffsetMm) : 0;
  const pos = Math.max(0, Math.min(100, Math.round(params.posPercent ?? 0)));
  const varset = [
    `{TYP=${params.series.cadenasTyp}}`,
    `{BI=${params.innerWidthMm}}`,
    `{R=${params.radiusMm}}`,
    `{AKL=1}`,
    `{M=0}`,
    `{POS=${pos}}`,
    `{FPM=${fpm}}`,
    `{E=${eVal}}`,
    `{VAR=${params.variantCode}}`,
    `{L=${params.linkCount}}`,
  ].join(',');

  return `https://murrplastik.partcommunity.com/3d-cad-models/?info=murrplastik&varset=${encodeURIComponent(varset)}`;
}

/**
 * Computes chain kinematics, geometry, link count, envelope dimensions, workload, and OrderKey.
 */
export function calculateChainKinematics(params: {
  series: ChainSeriesSpec;
  application: ApplicationParams;
  environment: EnvironmentFilters;
  cableAggregate: CableAggregate;
  variantCode?: string;
  innerWidthMm?: number;
  radiusMm?: number;
  stayVariantCode?: string;
  materialIndexCode?: string;
  posPercent?: number;
}): ChainCalculationResult {
  const { series, application, environment, cableAggregate } = params;
  const activeVariant =
    series.variants.find((v) => v.code === params.variantCode) || series.variants[0];

  const validWidths = activeVariant?.innerWidths?.length ? activeVariant.innerWidths : series.innerWidths;
  const validRadii = activeVariant?.radii?.length ? activeVariant.radii : series.radii;

  const innerWidthMm =
    params.innerWidthMm && validWidths.includes(params.innerWidthMm)
      ? params.innerWidthMm
      : pickBestOption(validWidths, cableAggregate.estimatedMinBiMm || series.minBiMm);

  const radiusMm =
    params.radiusMm && validRadii.includes(params.radiusMm)
      ? params.radiusMm
      : pickBestOption(validRadii, cableAggregate.minBendRadiusMm || series.minRadiusMm);

  const outerWidthMm = round1(innerWidthMm + series.baOffsetMm);
  const stayVariantCode =
    params.stayVariantCode && activeVariant?.stayVariants.includes(params.stayVariantCode)
      ? params.stayVariantCode
      : activeVariant?.stayVariants[0] ?? '0';

  const materialIndexCode =
    params.materialIndexCode ??
    MATERIAL_CODE_TO_INDEX[environment.material] ??
    activeVariant?.materials[0] ??
    '0';

  // Link count & chain length LK calculation
  let linkCount: number;
  const pitch = series.pitchMm;
  const curveArcLength = Math.PI * radiusMm + 2 * pitch;

  if (application.lengthMode === 'direct_links') {
    linkCount = Math.max(2, Math.round(application.directLinks || 10));
  } else if (application.lengthMode === 'direct_mm') {
    const requestedMm = Math.max(pitch * 2, Number(application.directLengthMm) || 1000);
    linkCount = Math.max(2, Math.ceil(requestedMm / pitch));
  } else if (application.lengthMode === 'travel_vertical') {
    const travel = Math.max(100, Number(application.travelMm) || 1000);
    const rawLk = travel + curveArcLength;
    linkCount = Math.max(4, Math.ceil(rawLk / pitch));
  } else {
    // Horizontal travel: LK = L/2 + |E| + K (where K = pi*R + 2*T); end-feed => LK = L + K
    const travel = Math.max(0, Number(application.travelMm) || 0);
    let linearSpan = travel / 2;
    if (application.fixedPointMode === 'eccentric') {
      linearSpan = travel / 2 + Math.abs(Number(application.fixedPointOffsetMm) || 0);
    } else if (application.fixedPointMode === 'end') {
      linearSpan = travel;
    }
    const rawLk = linearSpan + curveArcLength;
    linkCount = Math.max(4, Math.ceil(rawLk / pitch));
  }

  const chainLengthLkMm = Math.round(linkCount * pitch);
  const totalLengthWithBracketsMm = chainLengthLkMm + series.bracketLengthKaMm;

  // Envelope dimensions (verified against mympchain.com MP 20: R=75, HG=25 => H=175, HSV=195, HMA=150, ML=123)
  const installHeightHMm = Math.round(2 * radiusMm + series.hgMm);
  const installHeightWithSafetyHsvMm = installHeightHMm + series.safetyMarginSvMm;
  const movingEndHeightHmaMm = Math.round(2 * radiusMm);
  const arcProjectionMlMm = Math.round(radiusMm + series.hgMm * 0.5 + pitch * 1.0);

  // Load & workload ratio
  const cableLoadKgM = cableAggregate.totalWeightKgM;
  const chainSelfWeightKgM = series.selfWeightKgM;
  const totalChainMassKg = round3((chainLengthLkMm / 1000) * chainSelfWeightKgM);

  const isGliding = environment.installationMode === 'horizontal_gliding';
  const travelM = (Number(application.travelMm) || 0) / 1000;
  const effectiveLoadRatio = series.maxLoadKgM > 0 ? cableLoadKgM / series.maxLoadKgM : 1;

  let spanRatio = 0;
  if (application.lengthMode === 'travel_horizontal' && travelM > 0) {
    if (isGliding) {
      spanRatio = series.maxGlidingM > 0 ? travelM / series.maxGlidingM : 2;
    } else if (environment.installationMode === 'horizontal_self_supporting') {
      spanRatio = series.maxSelfSupportingM > 0 ? travelM / series.maxSelfSupportingM : 2;
    }
  }

  const workloadRatio = round3(Math.max(effectiveLoadRatio, spanRatio * 0.85));
  let workloadLevel: WorkloadLevel = 'low';
  if (effectiveLoadRatio > 1 || spanRatio > 1) {
    workloadLevel = 'exceeded';
  } else if (workloadRatio >= 0.75) {
    workloadLevel = 'high';
  } else if (workloadRatio >= 0.45) {
    workloadLevel = 'medium';
  }

  const warnings: string[] = [];
  if (cableLoadKgM > series.maxLoadKgM) {
    warnings.push(`Tải cáp ${cableLoadKgM.toFixed(2)} kg/m vượt tải cho phép ${series.maxLoadKgM} kg/m của ${series.name}.`);
  }
  if (cableAggregate.minRequiredHiMm > series.hiMm) {
    warnings.push(`Chiều cao trong HI (${series.hiMm} mm) nhỏ hơn yêu cầu tối thiểu (${cableAggregate.minRequiredHiMm} mm).`);
  }
  if (cableAggregate.minBendRadiusMm > radiusMm) {
    warnings.push(`Bán kính uốn R (${radiusMm} mm) nhỏ hơn bán kính uốn tối thiểu của cáp (${cableAggregate.minBendRadiusMm} mm).`);
  }
  if (isGliding && !series.supportsGliding) {
    warnings.push(`Dòng ${series.name} không hỗ trợ chế độ trượt (gliding).`);
  } else if (isGliding && travelM > series.maxGlidingM) {
    warnings.push(`Hành trình trượt ${travelM.toFixed(1)} m vượt giới hạn ${series.maxGlidingM} m của ${series.name}.`);
  } else if (
    environment.installationMode === 'horizontal_self_supporting' &&
    application.lengthMode === 'travel_horizontal' &&
    travelM > series.maxSelfSupportingM
  ) {
    warnings.push(
      `Hành trình tự đỡ ${travelM.toFixed(1)} m vượt giới hạn tự đỡ ${series.maxSelfSupportingM} m (khuyến nghị chuyển chế độ trượt hoặc chọn dòng tải nặng hơn).`
    );
  }

  if (application.minTempC < -30 || application.maxTempC > 120 || application.shortTimeMaxTempC > 135) {
    warnings.push('Nhiệt độ vượt dải tiêu chuẩn PA (-30°C đến +120°C / ngắn hạn +135°C).');
  }

  const maxSpeed = isGliding ? series.maxSpeedGlideMps : series.maxSpeedSelfMps;
  const maxAccel = isGliding ? series.maxAccelGlideMps2 : series.maxAccelSelfMps2;
  if (maxSpeed > 0 && application.speedMps > maxSpeed) {
    warnings.push(`Vận tốc ${application.speedMps} m/s vượt ngưỡng ${maxSpeed} m/s.`);
  }
  if (maxAccel > 0 && application.accelMps2 > maxAccel) {
    warnings.push(`Gia tốc ${application.accelMps2} m/s² vượt ngưỡng ${maxAccel} m/s².`);
  }

  const orderKey = buildOrderKey({
    seriesCode: series.code,
    variantCode: activeVariant?.code || '01',
    innerWidthMm,
    radiusMm,
    stayVariantCode,
    materialCode: materialIndexCode,
    lengthMm: chainLengthLkMm,
  });

  const projectTitle = `${series.name} ${String(innerWidthMm).padStart(3, '0')} R${String(radiusMm).padStart(3, '0')} ${chainLengthLkMm}MM ${environment.material}`;
  const cadenasUrl = buildCadenasVarsetUrl({
    series,
    variantCode: activeVariant?.code || '01',
    innerWidthMm,
    radiusMm,
    linkCount,
    posPercent: params.posPercent ?? 0,
    fixedPointMode: application.fixedPointMode,
    fixedPointOffsetMm: application.fixedPointOffsetMm,
  });

  return {
    series,
    variantCode: activeVariant?.code || '01',
    innerWidthMm,
    outerWidthMm,
    radiusMm,
    stayVariantCode,
    materialIndexCode,
    linkCount,
    chainLengthLkMm,
    totalLengthWithBracketsMm,
    installHeightHMm,
    installHeightWithSafetyHsvMm,
    movingEndHeightHmaMm,
    arcProjectionMlMm,
    cableLoadKgM,
    chainSelfWeightKgM,
    totalChainMassKg,
    workloadRatio,
    workloadLevel,
    orderKey,
    projectTitle,
    cadenasUrl,
    warnings,
  };
}

/**
 * Evaluates and ranks all 41 chain series against application, cable, environment & construction constraints.
 */
export function rankCandidateChains(
  allSeries: ChainSeriesSpec[],
  application: ApplicationParams,
  cableAggregate: CableAggregate,
  environment: EnvironmentFilters,
  construction: ConstructionFilters
): CandidateChainEvaluation[] {
  const travelM = (Number(application.travelMm) || 0) / 1000;
  const isGliding = environment.installationMode === 'horizontal_gliding';
  const isSelfSupporting = environment.installationMode === 'horizontal_self_supporting';

  const evaluated: CandidateChainEvaluation[] = allSeries.map((series) => {
    const reasons: string[] = [];

    // 1. Cable HI & BI & R checks
    if (cableAggregate.minRequiredHiMm > series.hiMm) {
      reasons.push(`HI ${series.hiMm} mm < yêu cầu ${cableAggregate.minRequiredHiMm} mm`);
    }
    if (cableAggregate.minBendRadiusMm > series.maxRadiusMm) {
      reasons.push(`R tối đa ${series.maxRadiusMm} mm < cáp yêu cầu ${cableAggregate.minBendRadiusMm} mm`);
    }
    if (cableAggregate.totalWeightKgM > series.maxLoadKgM) {
      reasons.push(`Tải tối đa ${series.maxLoadKgM} kg/m < ${cableAggregate.totalWeightKgM} kg/m`);
    }
    if (cableAggregate.estimatedMinBiMm > 0 && series.maxBiMm < Math.min(cableAggregate.estimatedMinBiMm * 0.65, series.maxBiMm + 1)) {
      if (cableAggregate.maxDiameterMm > series.maxBiMm) {
        reasons.push(`BI tối đa ${series.maxBiMm} mm < đường kính cáp ${cableAggregate.maxDiameterMm} mm`);
      }
    }

    // 2. Travel & Dynamics checks
    if (application.lengthMode === 'travel_horizontal' && travelM > 0) {
      if (isGliding) {
        if (!series.supportsGliding || travelM > series.maxGlidingM) {
          reasons.push(`Hành trình trượt tối đa ${series.maxGlidingM} m < ${travelM.toFixed(1)} m`);
        }
      } else if (isSelfSupporting && travelM > series.maxSelfSupportingM) {
        reasons.push(`Hành trình tự đỡ tối đa ${series.maxSelfSupportingM} m < ${travelM.toFixed(1)} m`);
      }
    }

    // 3. Environment & Material checks
    if (!series.supportedMaterials.includes(environment.material)) {
      reasons.push(`Không hỗ trợ vật liệu ${environment.material}`);
    }
    if (environment.weldSplatter && !series.hasClosedLid) {
      reasons.push('Môi trường tia lửa hàn cần dòng có nắp kín (Tube/Lid)');
    }

    // 4. Construction filters
    if (construction.lidType === 'closed_lid') {
      if (!series.hasClosedLid || series.hiMm > 74) {
        reasons.push('Không có phiên bản nắp kín (max HI = 74 mm)');
      }
    } else if (construction.lidType === 'open_stay' && !series.hasOpenStay) {
      reasons.push('Chỉ có bản kín dạng ống');
    }

    if (construction.stayMaterial === 'aluminum' && !series.hasAluminumStay) {
      reasons.push('Không có tùy chọn thanh giằng nhôm');
    }

    if (construction.minHiMm !== null && series.hiMm < construction.minHiMm) {
      reasons.push(`HI < ${construction.minHiMm} mm`);
    }
    if (construction.maxHiMm !== null && series.hiMm > construction.maxHiMm) {
      reasons.push(`HI > ${construction.maxHiMm} mm`);
    }
    if (construction.maxBaMm !== null && series.minBaMm > construction.maxBaMm) {
      reasons.push(`BA tối thiểu > ${construction.maxBaMm} mm`);
    }
    if (construction.maxInstallHeightMm !== null && series.installHeightMinMm > construction.maxInstallHeightMm) {
      reasons.push(`H tối thiểu > ${construction.maxInstallHeightMm} mm`);
    }
    if (construction.familyFilter && construction.familyFilter !== 'all' && series.family !== construction.familyFilter) {
      reasons.push(`Khác dòng ${construction.familyFilter}`);
    }

    const recommendedBiMm = pickBestOption(series.innerWidths, cableAggregate.estimatedMinBiMm || series.minBiMm);
    const recommendedRadiusMm = pickBestOption(series.radii, cableAggregate.minBendRadiusMm || series.minRadiusMm);
    const warehouseSummary = resolveWarehouseMatch(series.code, series.name, recommendedBiMm, recommendedRadiusMm);
    const isHanoiInStock = Boolean(warehouseSummary?.inStock);

    if (construction.inStockOnly && !isHanoiInStock) {
      reasons.push('Đặt hàng nhập khẩu Đức (không sẵn kho HN)');
    }

    const loadRatio = series.maxLoadKgM > 0 ? cableAggregate.totalWeightKgM / series.maxLoadKgM : 1;
    const spanRatio =
      application.lengthMode === 'travel_horizontal' && travelM > 0
        ? isGliding
          ? series.maxGlidingM > 0
            ? travelM / series.maxGlidingM
            : 2
          : isSelfSupporting
            ? series.maxSelfSupportingM > 0
              ? travelM / series.maxSelfSupportingM
              : 2
            : 0
        : 0;
    const workloadRatio = round3(Math.max(loadRatio, spanRatio * 0.85));
    const workloadLevel: WorkloadLevel =
      reasons.length > 0 || loadRatio > 1 || spanRatio > 1
        ? 'exceeded'
        : workloadRatio >= 0.75
          ? 'high'
          : workloadRatio >= 0.45
            ? 'medium'
            : 'low';

    return {
      series,
      qualifies: reasons.length === 0,
      disqualifyReasons: reasons,
      recommendedBiMm,
      recommendedRadiusMm,
      workloadLevel,
      workloadRatio,
      isHanoiInStock,
      warehouseSummary,
    };
  });

  // Sort: qualifying first, then most compact HI (lowest cost), then smallest pitch, tie-break Hanoi stock first
  evaluated.sort((a, b) => {
    if (a.qualifies !== b.qualifies) return a.qualifies ? -1 : 1;
    if (a.series.hiMm !== b.series.hiMm) return a.series.hiMm - b.series.hiMm;
    if (a.isHanoiInStock !== b.isHanoiInStock) return a.isHanoiInStock ? -1 : 1;
    return a.series.pitchMm - b.series.pitchMm;
  });

  return evaluated;
}

/**
 * Automatically packs all declared cables cleanly inside the BI x HI cavity,
 * respecting separators and shelves using a bottom-left gravity shelf packing algorithm.
 */
export function autoPackCrossSection(
  cables: CableSpecItem[],
  biMm: number,
  hiMm: number,
  separators: CrossSectionState['separators'],
  considerReserveSpace: boolean
): CrossSectionCableNode[] {
  const flatItems: Array<{ instanceId: string; cableId: string; label: string; diameterMm: number; color: string }> = [];
  cables.forEach((c, cIdx) => {
    const qty = Math.max(1, Math.floor(c.quantity || 1));
    for (let i = 0; i < qty; i++) {
      flatItems.push({
        instanceId: `${c.id}__${i}`,
        cableId: c.id,
        label: `C${cIdx + 1}.${i + 1}`,
        diameterMm: c.diameterMm,
        color: c.color || '#00478D',
      });
    }
  });

  // Place largest cables first for symmetric stability (heavy outer/bottom)
  flatItems.sort((a, b) => b.diameterMm - a.diameterMm);

  const sortedSeps = [...separators].sort((a, b) => a.xMm - b.xMm);
  const zones: Array<{ xMin: number; xMax: number }> = [];
  let cursor = 0;
  for (const sep of sortedSeps) {
    const leftEdge = Math.max(cursor, sep.xMm - sep.thicknessMm / 2);
    if (leftEdge - cursor > 2) zones.push({ xMin: cursor, xMax: leftEdge });
    cursor = Math.min(biMm, sep.xMm + sep.thicknessMm / 2);
  }
  if (biMm - cursor > 2) zones.push({ xMin: cursor, xMax: biMm });
  if (zones.length === 0) zones.push({ xMin: 0, xMax: biMm });

  const placed: CrossSectionCableNode[] = [];

  for (const item of flatItems) {
    const r = item.diameterMm / 2;
    const clearance = considerReserveSpace ? Math.max(0.8, item.diameterMm * 0.08) : 0.25;
    let bestPos: { x: number; y: number } | null = null;

    // Scan candidate points bottom-up across zones
    const step = Math.max(1, Math.min(2, r * 0.5));
    for (let y = hiMm - r - clearance; y >= r + clearance && !bestPos; y -= step) {
      for (const z of zones) {
        for (let x = z.xMin + r + clearance; x <= z.xMax - r - clearance; x += step) {
          const hitsExisting = placed.some((p) => {
            const minDist = r + p.diameterMm / 2 + clearance;
            return Math.hypot(x - p.xMm, y - p.yMm) < minDist;
          });
          if (!hitsExisting) {
            bestPos = { x: round1(x), y: round1(y) };
            break;
          }
        }
        if (bestPos) break;
      }
    }

    if (!bestPos) {
      // Fallback placement inside cavity center so user sees it highlighted in red
      bestPos = {
        x: round1(Math.min(biMm - r, Math.max(r, (placed.length * 11 + r) % Math.max(biMm, 10)))),
        y: round1(Math.max(r, hiMm - r - 1)),
      };
    }

    placed.push({
      ...item,
      xMm: bestPos.x,
      yMm: bestPos.y,
    });
  }

  return placed;
}

/**
 * Validates 2D cross-section: collisions with walls, other cables, TR separators, RTT shelves,
 * DIN fill-ratio <= 60%, unplaced cable count, and left/right center-of-gravity balance.
 */
export function validateCrossSection(
  state: CrossSectionState,
  declaredCables: CableSpecItem[],
  biMm: number,
  hiMm: number
): CrossSectionValidation {
  const issues: CrossSectionValidationIssue[] = [];
  const collidingSet = new Set<string>();

  const totalDeclared = declaredCables.reduce((acc, c) => acc + Math.max(1, Math.floor(c.quantity || 1)), 0);
  const unplacedCount = Math.max(0, totalDeclared - state.cables.length);
  if (unplacedCount > 0) {
    issues.push({
      id: 'unplaced',
      severity: 'warning',
      code: 'unplaced_cables',
      messageVi: `Còn ${unplacedCount} sợi cáp/ống chưa được đặt vào mặt cắt.`,
      messageEn: `${unplacedCount} cable(s)/hose(s) have not been placed into the cavity yet.`,
      involvedIds: [],
    });
  }

  const clearanceOf = (dia: number) => (state.considerReserveSpace ? Math.max(0.5, dia * 0.05) : 0);

  // 1. Wall boundary check
  for (const node of state.cables) {
    const r = node.diameterMm / 2;
    const pad = clearanceOf(node.diameterMm);
    if (
      node.xMm - r - pad < -0.05 ||
      node.xMm + r + pad > biMm + 0.05 ||
      node.yMm - r - pad < -0.05 ||
      node.yMm + r + pad > hiMm + 0.05
    ) {
      collidingSet.add(node.instanceId);
      issues.push({
        id: `wall-${node.instanceId}`,
        severity: 'error',
        code: 'wall_collision',
        messageVi: `${node.label} (Ø${node.diameterMm} mm) chạm hoặc vượt thành khoang xích (${biMm}x${hiMm} mm).`,
        messageEn: `${node.label} (Ø${node.diameterMm} mm) collides with cavity walls (${biMm}x${hiMm} mm).`,
        involvedIds: [node.instanceId],
      });
    }
  }

  // 2. Cable-to-cable overlap check
  for (let i = 0; i < state.cables.length; i++) {
    for (let j = i + 1; j < state.cables.length; j++) {
      const a = state.cables[i];
      const b = state.cables[j];
      const minGap = state.considerReserveSpace ? Math.max(0.5, Math.min(a.diameterMm, b.diameterMm) * 0.05) : 0;
      const minDist = a.diameterMm / 2 + b.diameterMm / 2 + minGap;
      const dist = Math.hypot(a.xMm - b.xMm, a.yMm - b.yMm);
      if (dist < minDist - 0.05) {
        collidingSet.add(a.instanceId);
        collidingSet.add(b.instanceId);
        issues.push({
          id: `overlap-${a.instanceId}-${b.instanceId}`,
          severity: 'error',
          code: 'overlap',
          messageVi: `${a.label} và ${b.label} bị chồng lấn hoặc thiếu khoảng hở dự phòng.`,
          messageEn: `${a.label} and ${b.label} overlap or lack reserve clearance.`,
          involvedIds: [a.instanceId, b.instanceId],
        });
      }
    }
  }

  // 3. Cable vs Vertical Separator TR collision
  for (const sep of state.separators) {
    const x0 = sep.xMm - sep.thicknessMm / 2;
    const x1 = sep.xMm + sep.thicknessMm / 2;
    for (const node of state.cables) {
      const r = node.diameterMm / 2;
      const nearestX = Math.max(x0, Math.min(node.xMm, x1));
      if (Math.abs(node.xMm - nearestX) < r - 0.05) {
        collidingSet.add(node.instanceId);
        collidingSet.add(sep.id);
        issues.push({
          id: `sep-${sep.id}-${node.instanceId}`,
          severity: 'error',
          code: 'separator_collision',
          messageVi: `${node.label} đè lên vách ngăn đứng ${sep.model} tại X=${sep.xMm.toFixed(0)} mm.`,
          messageEn: `${node.label} collides with separator ${sep.model} at X=${sep.xMm.toFixed(0)} mm.`,
          involvedIds: [sep.id, node.instanceId],
        });
      }
    }
  }

  // 4. Cable vs Horizontal Shelf RTT collision
  for (const shelf of state.shelves) {
    const y0 = shelf.yMm - shelf.thicknessMm / 2;
    const y1 = shelf.yMm + shelf.thicknessMm / 2;
    for (const node of state.cables) {
      const r = node.diameterMm / 2;
      const nearestX = Math.max(shelf.xStartMm, Math.min(node.xMm, shelf.xEndMm));
      const nearestY = Math.max(y0, Math.min(node.yMm, y1));
      const dist = Math.hypot(node.xMm - nearestX, node.yMm - nearestY);
      if (dist < r - 0.05) {
        collidingSet.add(node.instanceId);
        collidingSet.add(shelf.id);
        issues.push({
          id: `shelf-${shelf.id}-${node.instanceId}`,
          severity: 'error',
          code: 'shelf_collision',
          messageVi: `${node.label} va chạm với thanh chia tầng ${shelf.model}.`,
          messageEn: `${node.label} collides with shelf ${shelf.model}.`,
          involvedIds: [shelf.id, node.instanceId],
        });
      }
    }
  }

  // 5. Fill ratio & Center of gravity balance
  const cavityArea = Math.max(1, biMm * hiMm);
  const usedCableArea = state.cables.reduce((acc, n) => acc + Math.PI * (n.diameterMm / 2) ** 2, 0);
  const sepArea = state.separators.reduce((acc, s) => acc + s.thicknessMm * hiMm, 0);
  const fillRatioPercent = round1(((usedCableArea + sepArea) / cavityArea) * 100);

  if (fillRatioPercent > 60) {
    issues.push({
      id: 'fill-ratio',
      severity: 'warning',
      code: 'fill_exceeded',
      messageVi: `Mật độ điền đầy ${fillRatioPercent}% vượt ngưỡng khuyến nghị 60% (nên tăng BI hoặc HI).`,
      messageEn: `Fill ratio ${fillRatioPercent}% exceeds recommended 60% guideline (increase BI or HI).`,
      involvedIds: [],
    });
  }

  let cogOffsetPercent = 0;
  if (state.cables.length > 0 && biMm > 0) {
    let weightedX = 0;
    let totalW = 0;
    for (const n of state.cables) {
      const w = n.diameterMm * n.diameterMm;
      weightedX += n.xMm * w;
      totalW += w;
    }
    const cogX = totalW > 0 ? weightedX / totalW : biMm / 2;
    cogOffsetPercent = round1((Math.abs(cogX - biMm / 2) / (biMm / 2)) * 100);
    if (cogOffsetPercent > 28 && state.cables.length >= 2) {
      issues.push({
        id: 'cog-imbalance',
        severity: 'warning',
        code: 'imbalance',
        messageVi: `Phân bố trọng tâm cáp lệch ${cogOffsetPercent}% so với tâm xích (nên rải đều 2 bên).`,
        messageEn: `Cable weight distribution is offset by ${cogOffsetPercent}% from chain centerline.`,
        involvedIds: [],
      });
    }
  }

  const hasError = issues.some((iss) => iss.severity === 'error');
  return {
    valid: !hasError,
    fillRatioPercent,
    centerOfGravityOffsetPercent: cogOffsetPercent,
    unplacedCount,
    collidingIds: Array.from(collidingSet),
    issues,
  };
}

/**
 * Generates complete auto-calculated Chain BOM + Cable BOM linked to Hanoi warehouse stock when available.
 */
export function generateChainBom(params: {
  calc: ChainCalculationResult;
  cables: CableSpecItem[];
  crossSection: CrossSectionState;
  accessories: ChainAccessoryConfig;
  assemblyOption: AssemblyOption;
}): { chainBom: ChainBomLine[]; cableBom: ChainBomLine[]; totalWeightKg: number; estimatedStockSubtotalVnd: number } {
  const { calc, cables, crossSection, accessories } = params;
  const { series } = calc;
  const warehouse = resolveWarehouseMatch(series.code, series.name, calc.innerWidthMm, calc.radiusMm);

  const chainBom: ChainBomLine[] = [];
  let pos = 10;

  // Pos 10: Chain links
  const linkUnitWeight = calc.linkCount > 0 ? round3(calc.totalChainMassKg / calc.linkCount) : 0.015;
  const partCodeBase = `C${series.code}${String(calc.innerWidthMm).padStart(3, '0')}${String(calc.radiusMm).padStart(3, '0')}00`;

  if (warehouse?.inStock && (warehouse.sidePlateInner || warehouse.crossbar)) {
    // Detailed component-level Hanoi stock lines when EVOCHAIN MAX MP 420 / 560 matched
    const sidePlate = warehouse.sidePlateInner || warehouse.sidePlateOuter;
    const linkPrice =
      (warehouse.sidePlateInner?.priceNumericVnd || 0) +
      (warehouse.sidePlateOuter?.priceNumericVnd || 0) +
      (warehouse.crossbar?.priceNumericVnd || 0) * 2;

    chainBom.push({
      pos,
      group: 'chain',
      partNo: sidePlate?.sku || partCodeBase,
      name: `${series.name} – Thân xích lắp ráp BI ${calc.innerWidthMm} / R${calc.radiusMm}`,
      spec: `OrderKey: ${calc.orderKey} | ${calc.linkCount} mắt xích (LK = ${calc.chainLengthLkMm} mm)`,
      quantity: calc.linkCount,
      unit: 'Mắt',
      unitWeightKg: linkUnitWeight,
      totalWeightKg: calc.totalChainMassKg,
      inStockHanoi: true,
      stockQty: sidePlate?.stock,
      unitPriceVnd: linkPrice > 0 ? linkPrice : undefined,
      lineTotalVnd: linkPrice > 0 ? linkPrice * calc.linkCount : undefined,
      productRef: warehouse.parentProduct || sidePlate?.product,
    });
  } else {
    chainBom.push({
      pos,
      group: 'chain',
      partNo: partCodeBase,
      name: `UT ${series.name.replace(/^MP\s*/i, '')} ${String(calc.innerWidthMm).padStart(3, '0')} RV${String(calc.radiusMm).padStart(3, '0')}`,
      spec: `OrderKey: ${calc.orderKey} | ${calc.linkCount} mắt xích (LK = ${calc.chainLengthLkMm} mm)`,
      quantity: calc.linkCount,
      unit: 'Mắt',
      unitWeightKg: linkUnitWeight,
      totalWeightKg: calc.totalChainMassKg,
      inStockHanoi: Boolean(warehouse?.inStock),
      productRef: warehouse?.parentProduct,
    });
  }
  pos += 10;

  // Pos 20 & 30: Brackets (KA Moving + Fixed)
  const addBracket = (role: 'male' | 'female', mode: ChainAccessoryConfig['bracketMoving'], label: string) => {
    if (mode === 'none') return;
    const match = role === 'male' ? warehouse?.bracketMale : warehouse?.bracketFemale;
    const partNo = match?.sku || `C${series.code}000005${role === 'male' ? '7' : '6'}00`;
    const unitWeight = round3(Math.max(0.012, series.hiMm * 0.0012));
    chainBom.push({
      pos,
      group: 'chain',
      partNo,
      name: match?.name || `KA ${series.cadenasTyp} ${String(calc.innerWidthMm).padStart(3, '0')} ${role} (${mode === 'ka_down' ? 'KA/down' : 'KA/up'})`,
      spec: `${label} – ${accessories.bracketsSeparate ? 'Giao rời' : 'Lắp sẵn'}`,
      quantity: 1,
      unit: 'Bộ',
      unitWeightKg: unitWeight,
      totalWeightKg: unitWeight,
      inStockHanoi: Boolean(match),
      stockQty: match?.stock,
      unitPriceVnd: match?.priceNumericVnd || undefined,
      lineTotalVnd: match?.priceNumericVnd || undefined,
      productRef: match?.product,
    });
    pos += 10;
  };

  addBracket('male', accessories.bracketMoving, 'Đầu nối điểm di động (Moving point)');
  addBracket('female', accessories.bracketFixed, 'Đầu nối điểm cố định (Fixed point)');

  // Separators TR: formula verified against mympchain.com: ceil(n / cadence) * perStayCount
  const sepPerStay = crossSection.separators.length;
  if (sepPerStay > 0) {
    const cadence = Math.max(1, Math.floor(crossSection.separatorCadence || 2));
    const totalSeps = Math.ceil(calc.linkCount / cadence) * sepPerStay;
    const sepMatch = warehouse?.separator;
    const unitWeight = round3(Math.max(0.004, series.hiMm * 0.00025));
    chainBom.push({
      pos,
      group: 'chain',
      partNo: sepMatch?.sku || `C${series.code.slice(0, 3)}0000009000`,
      name: sepMatch?.name || `TR ${series.cadenasTyp} Vách ngăn đứng chia khoang`,
      spec: `${sepPerStay} cái / mỗi ${cadence} mắt xích (${crossSection.separatorInstallMode === 'mounted_per_stay' ? 'Lắp sẵn' : 'Giao rời'})`,
      quantity: totalSeps,
      unit: 'Cái',
      unitWeightKg: unitWeight,
      totalWeightKg: round3(unitWeight * totalSeps),
      inStockHanoi: Boolean(sepMatch),
      stockQty: sepMatch?.stock,
      unitPriceVnd: sepMatch?.priceNumericVnd || undefined,
      lineTotalVnd: sepMatch?.priceNumericVnd ? sepMatch.priceNumericVnd * totalSeps : undefined,
      productRef: sepMatch?.product,
    });
    pos += 10;
  }

  // Shelves RTT
  const shelfPerStay = crossSection.shelves.length;
  if (shelfPerStay > 0) {
    const cadence = Math.max(1, Math.floor(crossSection.separatorCadence || 2));
    const totalShelves = Math.ceil(calc.linkCount / cadence) * shelfPerStay;
    const shelfMatch = warehouse?.shelfSupport;
    const unitWeight = round3(Math.max(0.006, calc.innerWidthMm * 0.0002));
    chainBom.push({
      pos,
      group: 'chain',
      partNo: shelfMatch?.sku || `C${series.code}000004000`,
      name: shelfMatch?.name || `RTT ${series.cadenasTyp} Thanh chia tầng ngang`,
      spec: `${shelfPerStay} tầng / mỗi ${cadence} mắt xích`,
      quantity: totalShelves,
      unit: 'Cái',
      unitWeightKg: unitWeight,
      totalWeightKg: round3(unitWeight * totalShelves),
      inStockHanoi: Boolean(shelfMatch),
      stockQty: shelfMatch?.stock,
      unitPriceVnd: shelfMatch?.priceNumericVnd || undefined,
      lineTotalVnd: shelfMatch?.priceNumericVnd ? shelfMatch.priceNumericVnd * totalShelves : undefined,
      productRef: shelfMatch?.product,
    });
    pos += 10;
  }

  // Strain Relief (Moving + Fixed)
  const addStrainRelief = (mode: ChainAccessoryConfig['strainReliefMoving'], clampCount: number, endLabel: string) => {
    if (mode === 'none') return;
    const isRail = mode === 'c_rail_stf';
    const qty = isRail ? Math.max(1, clampCount) : 1;
    const unitWeight = isRail ? 0.045 : 0.085;
    chainBom.push({
      pos,
      group: 'chain',
      partNo: isRail ? `STF-C-${calc.innerWidthMm}` : `ZLS-${calc.innerWidthMm}`,
      name: isRail
        ? `Thanh C-Rail + Kẹp chống kéo căng STF (${endLabel})`
        : mode === 'zls_full'
          ? `Bộ kẹp lược giữ cáp ZLS / ZL-C toàn chiều rộng BI ${calc.innerWidthMm} (${endLabel})`
          : `Kẹp giữ cáp rời ZLS / ZL-C (${endLabel})`,
      spec: `Phụ kiện chống kéo căng đầu cáp – BI ${calc.innerWidthMm} mm`,
      quantity: qty,
      unit: isRail ? 'Kẹp' : 'Bộ',
      unitWeightKg: unitWeight,
      totalWeightKg: round3(unitWeight * qty),
      inStockHanoi: false,
    });
    pos += 10;
  };

  addStrainRelief(accessories.strainReliefMoving, accessories.stfClampCountMoving, 'Điểm di động');
  addStrainRelief(accessories.strainReliefFixed, accessories.stfClampCountFixed, 'Điểm cố định');

  // Guide Channel VAW
  if (accessories.guideChannelEnabled && series.supportsGuideChannel) {
    const channelMeters = Math.max(2, Math.ceil((calc.chainLengthLkMm * 1.8) / 1000));
    const unitWeight = accessories.guideChannelMaterial === 'stainless_v2a' ? 2.4 : 1.35;
    chainBom.push({
      pos,
      group: 'chain',
      partNo: `VAW-${series.cadenasTyp}-${accessories.guideChannelMaterial === 'stainless_v2a' ? 'V2A' : 'ALU'}`,
      name: `Máng dẫn hướng VAW (${accessories.guideChannelMaterial === 'stainless_v2a' ? 'Inox V2A' : 'Nhôm định hình'})`,
      spec: `Tương thích ${series.name} (BA ${calc.outerWidthMm} mm) cho hành trình trượt`,
      quantity: channelMeters,
      unit: 'm',
      unitWeightKg: unitWeight,
      totalWeightKg: round3(unitWeight * channelMeters),
      inStockHanoi: false,
    });
    pos += 10;

    if (warehouse?.glideShoe) {
      const shoeQty = Math.max(4, Math.ceil(calc.linkCount / 3) * 2);
      chainBom.push({
        pos,
        group: 'chain',
        partNo: warehouse.glideShoe.sku,
        name: warehouse.glideShoe.name,
        spec: 'Guốc trượt giảm ma sát EVOCONTROL (Sẵn kho Hà Nội)',
        quantity: shoeQty,
        unit: 'Cái',
        unitWeightKg: 0.012,
        totalWeightKg: round3(0.012 * shoeQty),
        inStockHanoi: true,
        stockQty: warehouse.glideShoe.stock,
        unitPriceVnd: warehouse.glideShoe.priceNumericVnd || undefined,
        lineTotalVnd: warehouse.glideShoe.priceNumericVnd ? warehouse.glideShoe.priceNumericVnd * shoeQty : undefined,
        productRef: warehouse.glideShoe.product,
      });
    }
  }

  // Cable BOM (including overhang MP + FP + 20mm moving reserve)
  const cableBom: ChainBomLine[] = cables.map((c, idx) => {
    const perCableMeters = round3(
      calc.totalLengthWithBracketsMm / 1000 +
        (Number(c.overhangMovingM) || 0) +
        (Number(c.overhangFixedM) || 0) +
        0.02
    );
    const totalMeters = round3(perCableMeters * Math.max(1, c.quantity));
    const totalWeight = round3(totalMeters * (Number(c.weightKgM) || 0));
    return {
      pos: (idx + 1) * 10,
      group: 'cable',
      partNo: c.articleNo || `CAB-${idx + 1}`,
      name: c.name,
      spec: `Ø${c.diameterMm} mm | BR ≥ ${c.minBendRadiusMm} mm | ${c.quantity} sợi × ${perCableMeters.toFixed(2)} m`,
      quantity: totalMeters,
      unit: 'm',
      unitWeightKg: Number(c.weightKgM) || 0,
      totalWeightKg: totalWeight,
      inStockHanoi: false,
    };
  });

  const totalWeightKg = round3(
    chainBom.reduce((s, l) => s + l.totalWeightKg, 0) + cableBom.reduce((s, l) => s + l.totalWeightKg, 0)
  );
  const estimatedStockSubtotalVnd = chainBom.reduce((s, l) => s + (l.lineTotalVnd || 0), 0);

  return { chainBom, cableBom, totalWeightKg, estimatedStockSubtotalVnd };
}

/**
 * Neutralizes Excel/CSV formula injection (=, +, -, @, tab, CR) before RFC-4180 quoting.
 */
export function sanitizeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function serializeRowsToCsv(headers: string[], rows: Array<Array<unknown>>): string {
  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(sanitizeCsvCell).join(','));
  }
  return '\uFEFF' + lines.join('\r\n');
}

export function validateSavedProject(raw: unknown): SavedChainProject | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<SavedChainProject>;
  if (obj.format !== 'protools-mp-chain-v1') return null;
  if (!obj.selectedSeriesCode || !obj.application || !Array.isArray(obj.cables)) return null;
  return obj as SavedChainProject;
}

function pickBestOption(options: number[], target: number): number {
  if (!options || options.length === 0) return target;
  const sorted = [...options].sort((a, b) => a - b);
  const ge = sorted.find((v) => v >= target);
  return ge !== undefined ? ge : sorted[sorted.length - 1];
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}
