import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Cable,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  FolderOpen,
  Layers,
  PackageCheck,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  Sliders,
  Table2,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  ApplicationParams,
  AssemblyOption,
  BracketMode,
  CableSpecItem,
  CableType,
  ChainAccessoryConfig,
  ChainMaterialCode,
  ChainSeriesSpec,
  ConstructionFilters,
  CrossSectionState,
  EnvironmentFilters,
  FixedPointMode,
  InstallationMode,
  LengthInputMode,
  LidConstruction,
  MpChainCatalog,
  OrderKeySelection,
  PackagingOption,
  SavedChainProject,
  StayMaterialFilter,
  StrainReliefMode,
} from '../data/mpChainTypes';
import { resolveWarehouseMatch } from '../data/mpChainWarehouseMap';
import {
  aggregateCables,
  autoPackCrossSection,
  calculateChainKinematics,
  generateChainBom,
  parseOrderKey,
  rankCandidateChains,
  serializeRowsToCsv,
  validateSavedProject,
} from '../utils/mpChainEngine';
import ChainCrossSection2D from '../components/mp-chain/ChainCrossSection2D';
import ChainStrokeDiagram2D from '../components/mp-chain/ChainStrokeDiagram2D';
import OrderKeyExplorer from '../components/mp-chain/OrderKeyExplorer';
import ChainPrintReport from '../components/mp-chain/ChainPrintReport';
import ChainSelect from '../components/mp-chain/ChainSelect';
import RelatedConfiguratorsBar from '../components/RelatedConfiguratorsBar';
import { Product } from '../types';
import { useTranslation } from '../i18n/LanguageContext';

interface MpChainConfiguratorProps {
  onNavigate: (tab: string, filter?: string, search?: string) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
}

const DEFAULT_APPLICATION: ApplicationParams = {
  lengthMode: 'travel_horizontal',
  travelMm: 2400,
  directLengthMm: 1600,
  directLinks: 24,
  fixedPointMode: 'center',
  fixedPointOffsetMm: 0,
  speedMps: 1.5,
  accelMps2: 4,
  lateralAccelMps2: 0,
  minTempC: 10,
  maxTempC: 45,
  shortTimeMaxTempC: 60,
};

const DEFAULT_CABLES: CableSpecItem[] = [
  {
    id: 'init-c1',
    articleNo: '85291024',
    name: 'evocable Servo PUR 4G2,5 + 2x(2x0,75)',
    type: 'electric',
    diameterMm: 14.2,
    minBendRadiusMm: 107,
    weightKgM: 0.31,
    copperKgM: 0.175,
    quantity: 2,
    overhangMovingM: 0.5,
    overhangFixedM: 0.5,
    labelMoving: 'M1-SRV',
    labelFixed: 'X1-CAB',
    color: '#EA580C',
  },
  {
    id: 'init-c2',
    articleNo: '85291007',
    name: 'evocable HDplus PVC 131 12x0,25',
    type: 'electric',
    diameterMm: 8.8,
    minBendRadiusMm: 59,
    weightKgM: 0.058,
    copperKgM: 0.03,
    quantity: 2,
    overhangMovingM: 0.5,
    overhangFixedM: 0.5,
    labelMoving: 'M2-SIG',
    labelFixed: 'X2-PLC',
    color: '#2563EB',
  },
  {
    id: 'init-c3',
    articleNo: 'PN-PU-12',
    name: 'Ống khí nén PU Ø12x8 mm',
    type: 'pneumatic',
    diameterMm: 12.0,
    minBendRadiusMm: 65,
    weightKgM: 0.088,
    copperKgM: 0.0,
    quantity: 1,
    overhangMovingM: 0.5,
    overhangFixedM: 0.5,
    labelMoving: 'AIR-IN',
    labelFixed: 'VALVE-1',
    color: '#06B6D4',
  },
];

const DEFAULT_ENVIRONMENT: EnvironmentFilters = {
  installationMode: 'horizontal_self_supporting',
  lowNoise: false,
  outdoor: false,
  dustLight: false,
  heavyDirt: false,
  weldSplatter: false,
  lateralHolding: false,
  material: 'PA',
};

const DEFAULT_CONSTRUCTION: ConstructionFilters = {
  lidType: 'any',
  stayMaterial: 'any',
  minHiMm: null,
  maxHiMm: null,
  maxBaMm: null,
  maxInstallHeightMm: null,
  familyFilter: 'all',
  inStockOnly: false,
};

const DEFAULT_ACCESSORIES: ChainAccessoryConfig = {
  bracketMoving: 'ka_down',
  bracketFixed: 'ka_down',
  bracketsSeparate: false,
  strainReliefMoving: 'c_rail_stf',
  strainReliefFixed: 'c_rail_stf',
  stfClampCountMoving: 3,
  stfClampCountFixed: 3,
  guideChannelEnabled: false,
  guideChannelMaterial: 'aluminum',
};

const WIZARD_STEPS = [
  { id: 1, key: 'step_application', fallbackVi: '1. Ứng dụng', fallbackEn: '1. Application' },
  { id: 2, key: 'step_cables', fallbackVi: '2. Cáp & Ống', fallbackEn: '2. Cables' },
  { id: 3, key: 'step_install', fallbackVi: '3. Kiểu lắp', fallbackEn: '3. Installation' },
  { id: 4, key: 'step_construction', fallbackVi: '4. Kết cấu', fallbackEn: '4. Construction' },
  { id: 5, key: 'step_chain', fallbackVi: '5. Chọn xích', fallbackEn: '5. Energy chain' },
  { id: 6, key: 'step_separators', fallbackVi: '6. Mặt cắt 2D', fallbackEn: '6. Separators' },
  { id: 7, key: 'step_brackets', fallbackVi: '7. Đầu nối KA', fallbackEn: '7. Connector' },
  { id: 8, key: 'step_strain', fallbackVi: '8. Chống kéo căng', fallbackEn: '8. Strain relief' },
  { id: 9, key: 'step_accessories', fallbackVi: '9. Máng dẫn hướng', fallbackEn: '9. Accessories' },
  { id: 10, key: 'step_result', fallbackVi: '10. Kết quả & BOM', fallbackEn: '10. Result & BOM' },
];

export default function MpChainConfigurator({ onNavigate, onAddToCart }: MpChainConfiguratorProps) {
  const { t, locale } = useTranslation();
  const isVi = locale === 'vi';
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Lazy-loaded 41-series Murrplastik JSON catalog
  const [catalog, setCatalog] = useState<MpChainCatalog | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/data/mp_chain_catalog.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: MpChainCatalog) => {
        if (active) setCatalog(data);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Load failed');
      });
    return () => {
      active = false;
    };
  }, []);

  // Top mode: 10-step Configurator vs 41-series OrderKey Explorer
  const [activeMode, setActiveMode] = useState<'wizard' | 'orderkeys'>('wizard');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [quickOrderKeyInput, setQuickOrderKeyInput] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Core engineering state
  const [application, setApplication] = useState<ApplicationParams>(DEFAULT_APPLICATION);
  const [manualCableWeightKgM, setManualCableWeightKgM] = useState<number>(0.85);
  const [manualMinRadiusMm, setManualMinRadiusMm] = useState<number>(100);
  const [cables, setCables] = useState<CableSpecItem[]>(DEFAULT_CABLES);
  const [environment, setEnvironment] = useState<EnvironmentFilters>(DEFAULT_ENVIRONMENT);
  const [construction, setConstruction] = useState<ConstructionFilters>(DEFAULT_CONSTRUCTION);

  // Selected chain configuration (default to Hanoi-stocked MP 420)
  const [selectedSeriesCode, setSelectedSeriesCode] = useState<string>('0420');
  const [selectedVariantCode, setSelectedVariantCode] = useState<string>('01');
  const [selectedBiMm, setSelectedBiMm] = useState<number>(100);
  const [selectedRadiusMm, setSelectedRadiusMm] = useState<number>(125);
  const [selectedStayCode, setSelectedStayCode] = useState<string>('0');
  const [selectedMaterialIndex, setSelectedMaterialIndex] = useState<string>('0');
  const [assemblyOption, setAssemblyOption] = useState<AssemblyOption>('complete_mounted');
  const [packagingOption, setPackagingOption] = useState<PackagingOption>('any');
  const [showAlternatives, setShowAlternatives] = useState<boolean>(true);
  const [posPercent, setPosPercent] = useState<number>(50);

  // Step 6: 2D Cross-Section state
  const [crossSection, setCrossSection] = useState<CrossSectionState>({
    cables: [],
    separators: [{ id: 'init-sep-1', model: 'TR 420', xMm: 54, thicknessMm: 3 }],
    shelves: [],
    considerReserveSpace: true,
    autoAdjustShelves: false,
    separatorCadence: 2,
    separatorInstallMode: 'mounted_per_stay',
    confirmed: false,
  });

  // Steps 7-9: Accessories
  const [accessories, setAccessories] = useState<ChainAccessoryConfig>(DEFAULT_ACCESSORIES);

  // Step 2: Custom cable entry form
  const [cableTab, setCableTab] = useState<'catalog' | 'custom'>('catalog');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('mp-85291007');
  const [customType, setCustomType] = useState<CableType>('electric');
  const [customName, setCustomName] = useState<string>('Cáp điều khiển chống nhiễu CY');
  const [customDia, setCustomDia] = useState<number>(10);
  const [customBr, setCustomBr] = useState<number>(75);
  const [customWeight, setCustomWeight] = useState<number>(0.12);
  const [customCopper, setCustomCopper] = useState<number>(0.06);
  const [customQty, setCustomQty] = useState<number>(1);
  const [customOverhangMp, setCustomOverhangMp] = useState<number>(0.5);
  const [customOverhangFp, setCustomOverhangFp] = useState<number>(0.5);

  // Step 10: Print / PDF & Project info
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [hideCustomerInfo, setHideCustomerInfo] = useState<boolean>(false);
  const [customerCompany, setCustomerCompany] = useState<string>('');
  const [customerContact, setCustomerContact] = useState<string>('');
  const [projectNotes, setProjectNotes] = useState<string>('');
  const [copiedOrderKey, setCopiedOrderKey] = useState<boolean>(false);

  const flashNotice = (type: 'success' | 'error', text: string) => {
    setStatusNotice({ type, text });
    setTimeout(() => setStatusNotice(null), 3500);
  };

  // 1. Cable Aggregate
  const cableAggregate = useMemo(
    () => aggregateCables(cables, manualCableWeightKgM, manualMinRadiusMm),
    [cables, manualCableWeightKgM, manualMinRadiusMm]
  );

  // 2. Rank all 41 series
  const rankedCandidates = useMemo(() => {
    if (!catalog) return [];
    return rankCandidateChains(catalog.series, application, cableAggregate, environment, construction);
  }, [catalog, application, cableAggregate, environment, construction]);

  const qualifyingCandidates = useMemo(() => rankedCandidates.filter((c) => c.qualifies), [rankedCandidates]);

  // Resolve active chain series safely
  const currentSeries: ChainSeriesSpec | null = useMemo(() => {
    if (!catalog || catalog.series.length === 0) return null;
    return (
      catalog.series.find((s) => s.code === selectedSeriesCode) ||
      qualifyingCandidates[0]?.series ||
      catalog.series.find((s) => s.code === '0420') ||
      catalog.series[0]
    );
  }, [catalog, selectedSeriesCode, qualifyingCandidates]);

  // 3. Kinematics & OrderKey calculation
  const calc = useMemo(() => {
    if (!currentSeries) return null;
    return calculateChainKinematics({
      series: currentSeries,
      application,
      environment,
      cableAggregate,
      variantCode: selectedVariantCode,
      innerWidthMm: selectedBiMm,
      radiusMm: selectedRadiusMm,
      stayVariantCode: selectedStayCode,
      materialIndexCode: selectedMaterialIndex,
      posPercent,
    });
  }, [
    currentSeries,
    application,
    environment,
    cableAggregate,
    selectedVariantCode,
    selectedBiMm,
    selectedRadiusMm,
    selectedStayCode,
    selectedMaterialIndex,
    posPercent,
  ]);

  // Auto-pack initial cables once catalog loads & crossSection has no placed cables yet
  useEffect(() => {
    if (!calc || cables.length === 0 || crossSection.cables.length > 0) return;
    const packed = autoPackCrossSection(
      cables,
      calc.innerWidthMm,
      calc.series.hiMm,
      crossSection.separators,
      crossSection.considerReserveSpace
    );
    setCrossSection((prev) => ({ ...prev, cables: packed }));
  }, [calc?.series.code, calc?.innerWidthMm]);

  // 4. Auto-generated Chain & Cable BOM
  const bomData = useMemo(() => {
    if (!calc) return { chainBom: [], cableBom: [], totalWeightKg: 0, estimatedStockSubtotalVnd: 0 };
    return generateChainBom({
      calc,
      cables,
      crossSection,
      accessories,
      assemblyOption,
    });
  }, [calc, cables, crossSection, accessories, assemblyOption]);

  const currentWarehouse = useMemo(
    () => (calc ? resolveWarehouseMatch(calc.series.code, calc.series.name, calc.innerWidthMm, calc.radiusMm) : undefined),
    [calc]
  );

  // Handlers
  const handleSelectSeries = (s: ChainSeriesSpec, recBi?: number, recR?: number) => {
    const v0 = s.variants[0];
    const validBis = v0?.innerWidths?.length ? v0.innerWidths : s.innerWidths;
    const validRs = v0?.radii?.length ? v0.radii : s.radii;
    const nextBi = recBi && validBis.includes(recBi) ? recBi : validBis[0];
    const nextR = recR && validRs.includes(recR) ? recR : validRs[0];
    setSelectedSeriesCode(s.code);
    setSelectedVariantCode(v0?.code || '01');
    setSelectedBiMm(nextBi);
    setSelectedRadiusMm(nextR);
    setSelectedStayCode(v0?.stayVariants?.[0] || '0');
    setSelectedMaterialIndex(v0?.materials?.[0] || '0');
    // Re-pack cables cleanly for new BI x HI
    const trLabel = `TR ${s.cadenasTyp}`;
    const nextSeps =
      nextBi >= 40 ? [{ id: `sep-${Date.now()}`, model: trLabel, xMm: Math.round(nextBi / 2), thicknessMm: s.hiMm >= 42 ? 3 : 2 }] : [];
    setCrossSection((prev) => ({
      ...prev,
      separators: nextSeps,
      shelves: [],
      cables: autoPackCrossSection(cables, nextBi, s.hiMm, nextSeps, prev.considerReserveSpace),
      confirmed: false,
    }));
  };

  const handleApplyOrderKey = (sel: OrderKeySelection) => {
    if (!catalog) return;
    const target = catalog.series.find((s) => s.code === sel.seriesCode);
    if (!target) {
      flashNotice('error', isVi ? `Không tìm thấy mã dòng xích ${sel.seriesCode}.` : `Chain code ${sel.seriesCode} not found.`);
      return;
    }
    setSelectedSeriesCode(target.code);
    setSelectedVariantCode(sel.variantCode);
    setSelectedBiMm(sel.innerWidthMm);
    setSelectedRadiusMm(sel.radiusMm);
    setSelectedStayCode(sel.stayVariantCode);
    setSelectedMaterialIndex(sel.materialCode);
    setApplication((prev) => ({
      ...prev,
      lengthMode: 'direct_mm',
      directLengthMm: sel.lengthMm,
    }));
    setActiveMode('wizard');
    setCurrentStep(5);
    flashNotice('success', isVi ? `Đã nạp OrderKey ${target.name} vào bộ cấu hình.` : `Loaded ${target.name} into configurator.`);
  };

  const handleParseQuickOrderKey = () => {
    const parsed = parseOrderKey(quickOrderKeyInput);
    if (!parsed) {
      flashNotice(
        'error',
        isVi
          ? 'Định dạng OrderKey chưa đúng (ví dụ hợp lệ: 0202 02 050 075 0 0 315 hoặc 0420 01 100 150 0 0 2016).'
          : 'Invalid OrderKey format (e.g. 0202 02 050 075 0 0 315).'
      );
      return;
    }
    handleApplyOrderKey(parsed);
  };

  const handleAddPresetCable = () => {
    if (!catalog) return;
    const preset = catalog.cablePresets.find((p) => p.id === selectedPresetId);
    if (!preset) return;
    const item: CableSpecItem = {
      id: `cab-${Date.now()}`,
      articleNo: preset.articleNo,
      name: preset.name,
      type: preset.type,
      diameterMm: preset.diameterMm,
      minBendRadiusMm: preset.minBendRadiusMm,
      weightKgM: preset.weightKgM,
      copperKgM: preset.copperKgM,
      quantity: Math.max(1, customQty),
      overhangMovingM: customOverhangMp,
      overhangFixedM: customOverhangFp,
      labelMoving: '',
      labelFixed: '',
      color: preset.color,
    };
    setCables((prev) => [...prev, item]);
  };

  const handleAddCustomCable = () => {
    const colorsByType: Record<CableType, string> = {
      electric: '#2563EB',
      hydraulic: '#475569',
      pneumatic: '#06B6D4',
      misc: '#0F766E',
    };
    const item: CableSpecItem = {
      id: `cab-${Date.now()}`,
      articleNo: `CUSTOM-${Math.round(customDia)}`,
      name: customName.trim() || `Cáp / Ống Ø${customDia} mm`,
      type: customType,
      diameterMm: Math.max(1, Number(customDia) || 8),
      minBendRadiusMm: Math.max(15, Number(customBr) || 60),
      weightKgM: Math.max(0.01, Number(customWeight) || 0.1),
      copperKgM: Math.max(0, Number(customCopper) || 0),
      quantity: Math.max(1, Math.floor(Number(customQty) || 1)),
      overhangMovingM: Math.max(0, Number(customOverhangMp) || 0),
      overhangFixedM: Math.max(0, Number(customOverhangFp) || 0),
      labelMoving: '',
      labelFixed: '',
      color: colorsByType[customType],
    };
    setCables((prev) => [...prev, item]);
  };

  const handleSaveProjectJson = () => {
    if (!calc) return;
    const payload: SavedChainProject = {
      format: 'protools-mp-chain-v1',
      savedAt: new Date().toISOString(),
      projectTitle: calc.projectTitle,
      projectNotes,
      application,
      manualCableWeightKgM,
      manualMinRadiusMm,
      cables,
      environment,
      construction,
      selectedSeriesCode: calc.series.code,
      selectedVariantCode: calc.variantCode,
      selectedBiMm: calc.innerWidthMm,
      selectedRadiusMm: calc.radiusMm,
      selectedStayVariantCode: calc.stayVariantCode,
      selectedMaterialIndexCode: calc.materialIndexCode,
      assemblyOption,
      packagingOption,
      crossSection,
      accessories,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `protools-xich-nhua-${calc.series.code}-BI${calc.innerWidthMm}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashNotice('success', isVi ? 'Đã lưu tệp dự án (.json).' : 'Saved project file (.json).');
  };

  const handleLoadProjectJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = validateSavedProject(JSON.parse(String(reader.result)));
        if (!parsed) {
          flashNotice('error', isVi ? 'Tệp JSON không đúng định dạng dự án Protools.' : 'Invalid project JSON file.');
          return;
        }
        setApplication(parsed.application);
        setManualCableWeightKgM(parsed.manualCableWeightKgM);
        setManualMinRadiusMm(parsed.manualMinRadiusMm);
        setCables(parsed.cables);
        setEnvironment(parsed.environment);
        setConstruction(parsed.construction);
        setSelectedSeriesCode(parsed.selectedSeriesCode);
        setSelectedVariantCode(parsed.selectedVariantCode);
        setSelectedBiMm(parsed.selectedBiMm);
        setSelectedRadiusMm(parsed.selectedRadiusMm);
        setSelectedStayCode(parsed.selectedStayVariantCode);
        setSelectedMaterialIndex(parsed.selectedMaterialIndexCode);
        setAssemblyOption(parsed.assemblyOption);
        setPackagingOption(parsed.packagingOption);
        setCrossSection(parsed.crossSection);
        setAccessories(parsed.accessories);
        setProjectNotes(parsed.projectNotes || '');
        setActiveMode('wizard');
        setCurrentStep(10);
        flashNotice('success', isVi ? `Đã phục hồi dự án: ${parsed.projectTitle}` : `Restored project: ${parsed.projectTitle}`);
      } catch {
        flashNotice('error', isVi ? 'Không thể đọc tệp JSON.' : 'Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetProject = () => {
    setApplication(DEFAULT_APPLICATION);
    setCables(DEFAULT_CABLES);
    setEnvironment(DEFAULT_ENVIRONMENT);
    setConstruction(DEFAULT_CONSTRUCTION);
    setAccessories(DEFAULT_ACCESSORIES);
    setSelectedSeriesCode('0420');
    setSelectedVariantCode('01');
    setSelectedBiMm(100);
    setSelectedRadiusMm(125);
    setCurrentStep(1);
    flashNotice('success', isVi ? 'Đã khởi tạo dự án mới.' : 'Reset to a new project.');
  };

  const handleExportBomCsv = (group: 'chain' | 'cable') => {
    if (!calc) return;
    const lines = group === 'chain' ? bomData.chainBom : bomData.cableBom;
    const headers = ['Pos', 'Part No / SKU', 'Description', 'Specification', 'Qty', 'Unit', 'Weight (kg)', 'Stock Status'];
    const rows = lines.map((l) => [
      l.pos,
      l.partNo,
      l.name,
      l.spec,
      l.quantity,
      l.unit,
      l.totalWeightKg,
      l.inStockHanoi ? 'In Stock Hanoi' : 'Order Germany',
    ]);
    const csv = serializeRowsToCsv(headers, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `protools-bom-${group}-${calc.series.code}-BI${calc.innerWidthMm}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddBomToQuoteCart = () => {
    if (!calc) return;
    bomData.chainBom.forEach((line) => {
      const syntheticProduct: Product = line.productRef
        ? {
            ...line.productRef,
            id: `${line.productRef.id}-${line.partNo}`,
            sku: line.partNo,
            name: `${line.name} [${calc.orderKey}]`,
            price: 'Liên hệ Báo giá',
            unit: line.unit,
          }
        : {
            id: `mp-chain-${line.partNo}-${calc.series.code}`,
            sku: line.partNo,
            name: `${line.name} (${calc.orderKey})`,
            brand: 'Murrplastik',
            category: 'Xích dẫn cáp & Phụ kiện xích',
            categorySlug: 'murrplastik',
            origin: 'CHLB Đức (Made in Germany)',
            image: '/images/products/murr/warehouse/murr_C042000012500_real.webp',
            stock: line.stockQty ?? 0,
            stockStatus: line.inStockHanoi ? 'In Stock' : 'Contact Order',
            stockLocation: line.inStockHanoi ? 'VPGD & Kho Hà Nội' : 'Nhập khẩu CHLB Đức',
            price: 'Liên hệ Báo giá',
            unit: line.unit,
            shortDesc: line.spec,
            highlights: [`OrderKey: ${calc.orderKey}`, `Hành trình L=${application.travelMm} mm, R=${calc.radiusMm} mm`],
            specs: {
              OrderKey: calc.orderKey,
              'Dòng xích': calc.series.name,
              'Kích thước': `BI ${calc.innerWidthMm} × HI ${calc.series.hiMm} mm`,
              'Chiều dài LK': `${calc.chainLengthLkMm} mm (${calc.linkCount} mắt)`,
            },
          };
      onAddToCart(syntheticProduct, Math.max(1, Math.round(line.quantity)));
    });
    flashNotice(
      'success',
      isVi
        ? `Đã thêm ${bomData.chainBom.length} hạng mục BOM (${calc.orderKey}) vào Giỏ Báo Giá B2B.`
        : `Added ${bomData.chainBom.length} BOM lines (${calc.orderKey}) to B2B Quote Cart.`
    );
  };

  const handleQuickAddOrderKeyToCart = (series: ChainSeriesSpec, sel: OrderKeySelection, orderKey: string) => {
    const wh = resolveWarehouseMatch(series.code, series.name, sel.innerWidthMm, sel.radiusMm);
    const links = Math.max(2, Math.round(sel.lengthMm / series.pitchMm));
    const product: Product = {
      id: `mp-ok-${orderKey.replace(/\s+/g, '-')}`,
      sku: orderKey.replace(/\s+/g, ''),
      name: `Xích nhựa dẫn cáp Murrplastik ${series.name} (${orderKey})`,
      brand: 'Murrplastik',
      category: 'Xích dẫn cáp & Phụ kiện xích',
      categorySlug: 'murrplastik',
      origin: 'CHLB Đức (Made in Germany)',
      image: wh?.parentProduct?.image || '/images/products/murr/warehouse/murr_C042000012500_real.webp',
      stock: wh?.inStock ? 100 : 0,
      stockStatus: wh?.inStock ? 'In Stock' : 'Contact Order',
      stockLocation: wh?.inStock ? 'VPGD & Kho Hà Nội' : 'Nhập khẩu CHLB Đức',
      price: 'Liên hệ Báo giá',
      unit: 'Bộ',
      shortDesc: `OrderKey ${orderKey} · BI ${sel.innerWidthMm} mm · R ${sel.radiusMm} mm · LK ${sel.lengthMm} mm (${links} mắt xích)`,
      highlights: ['100% Chính hãng Murrplastik CHLB Đức', `OrderKey: ${orderKey}`],
      specs: {
        OrderKey: orderKey,
        'Dòng xích': series.name,
        'Kích thước': `BI ${sel.innerWidthMm} × HI ${series.hiMm} mm`,
        'Bán kính uốn R': `${sel.radiusMm} mm`,
        'Chiều dài LK': `${sel.lengthMm} mm (${links} mắt)`,
      },
    };
    onAddToCart(product, 1);
    flashNotice('success', isVi ? `Đã đưa mã ${orderKey} vào Giỏ Báo Giá.` : `Added ${orderKey} to Quote Cart.`);
  };

  const handleCopyOrderKey = () => {
    if (!calc) return;
    navigator.clipboard.writeText(calc.orderKey);
    setCopiedOrderKey(true);
    setTimeout(() => setCopiedOrderKey(false), 1800);
  };

  // Loading & Error states
  if (loadError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-[#C8102E] mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">
          {isVi ? 'Không thể tải dữ liệu 41 dòng xích Murrplastik' : 'Failed to load 41-series catalog'}
        </h1>
        <p className="text-sm text-slate-600 font-mono">{loadError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-11 px-5 rounded-xs bg-[#00478D] text-white text-xs font-bold uppercase cursor-pointer"
        >
          {isVi ? 'Tải lại trang' : 'Reload'}
        </button>
      </div>
    );
  }

  if (!catalog || !currentSeries || !calc) {
    return (
      <div className="bg-[#F8FAFC] min-h-[100dvh] pb-24 sm:pb-14">
        <div className="bg-slate-900 border-b border-slate-800 min-h-[196px]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-4">
            <div className="h-5 w-64 bg-slate-800 animate-pulse rounded-xs" />
            <div className="h-9 w-96 max-w-full bg-slate-800 animate-pulse rounded-xs" />
            <div className="h-5 w-full max-w-2xl bg-slate-800 animate-pulse rounded-xs" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
          <div className="h-16 w-full bg-white border border-slate-200 animate-pulse rounded-xs" />
          <div className="h-11 w-full bg-slate-100 animate-pulse rounded-xs" />
          <div className="h-[520px] w-full bg-white border border-slate-200 animate-pulse rounded-xs" />
        </div>
      </div>
    );
  }

  const activeVariant =
    currentSeries.variants.find((v) => v.code === calc.variantCode) || currentSeries.variants[0];
  const validWidths = activeVariant?.innerWidths?.length ? activeVariant.innerWidths : currentSeries.innerWidths;
  const validRadii = activeVariant?.radii?.length ? activeVariant.radii : currentSeries.radii;

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-24 sm:pb-14">
      {/* TOP ENGINEERING HEADER BAR */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
              <button type="button" onClick={() => onNavigate('home')} className="hover:text-white cursor-pointer">
                {t('nav.home', 'Trang chủ')}
              </button>
              <span>/</span>
              <span className="text-slate-200 font-semibold">
                {t('mpChain.breadcrumb', 'Cấu hình Xích Nhựa Dẫn Cáp (MP Chain)')}
              </span>
            </nav>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetProject}
                className="h-8 px-2.5 rounded-xs bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isVi ? 'Dự án mới' : 'New'}</span>
              </button>
              <button
                type="button"
                onClick={handleSaveProjectJson}
                className="h-8 px-2.5 rounded-xs bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isVi ? 'Lưu JSON' : 'Save JSON'}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-8 px-2.5 rounded-xs bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>{isVi ? 'Mở JSON' : 'Load JSON'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleLoadProjectJson}
              />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-amber-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  Murrplastik Official Partner · {catalog.totalSeries} {isVi ? 'Dòng Xích' : 'Chain Series'} ·{' '}
                  {catalog.totalOrderKeyCombinations.toLocaleString('vi-VN')} OrderKeys
                </span>
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-white uppercase">
                {t('mpChain.hero_title', 'Cấu Hình Xích Nhựa Dẫn Cáp 2D CAD & OrderKey')}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                {t(
                  'mpChain.hero_subtitle',
                  'Tính toán hành trình, bán kính uốn, tự động chọn trong 41 dòng xích nhựa luồn dây điện Murrplastik, vẽ mặt cắt 2D kéo-thả cáp/vách ngăn và xuất BOM báo giá kho Hà Nội.'
                )}
              </p>
            </div>

            {/* Primary Mode Segmented Control */}
            <div className="inline-flex bg-slate-800 p-1 rounded-xs border border-slate-700 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setActiveMode('wizard')}
                className={`h-10 px-4 rounded-xs text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeMode === 'wizard' ? 'bg-[#00478D] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>{isVi ? 'Cấu hình 10 Bước' : '10-Step Builder'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('orderkeys')}
                className={`h-10 px-4 rounded-xs text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeMode === 'orderkeys' ? 'bg-[#00478D] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>{isVi ? 'OrderKey & 41 Dòng Xích' : 'OrderKeys (41 Series)'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* STATUS NOTICE */}
      {statusNotice && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3">
          <div
            role="status"
            className={`px-4 py-2.5 rounded-xs border text-xs font-semibold flex items-center gap-2 ${
              statusNotice.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-red-50 border-red-300 text-red-900'
            }`}
          >
            {statusNotice.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
            <span>{statusNotice.text}</span>
          </div>
        </div>
      )}

      {/* MAIN CONTENT CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {activeMode === 'orderkeys' ? (
          <OrderKeyExplorer
            seriesList={catalog.series}
            totalCombinations={catalog.totalOrderKeyCombinations}
            locale={locale}
            onApplyOrderKeyToWizard={handleApplyOrderKey}
            onQuickAddOrderKeyToCart={handleQuickAddOrderKeyToCart}
          />
        ) : (
          <>
            {/* STICKY TELEMETRY SUMMARY BAR */}
            <div className="bg-white border border-slate-200 rounded-xs p-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono tabular-nums">
                <div>
                  <span className="text-slate-600 font-sans text-[11px] block">{isVi ? 'Dòng xích đang chọn' : 'Selected chain'}</span>
                  <span className="font-bold text-slate-900 text-sm">{calc.series.name}</span>
                </div>
                <div>
                  <span className="text-slate-600 font-sans text-[11px] block">OrderKey</span>
                  <span className="font-bold text-[#00478D]">{calc.orderKey}</span>
                </div>
                <div>
                  <span className="text-slate-600 font-sans text-[11px] block">BI × HI / R</span>
                  <span className="font-bold text-slate-900">
                    {calc.innerWidthMm}×{calc.series.hiMm} / R{calc.radiusMm} mm
                  </span>
                </div>
                <div>
                  <span className="text-slate-600 font-sans text-[11px] block">LK (n mắt) / HSV</span>
                  <span className="font-bold text-slate-900">
                    {calc.chainLengthLkMm} mm ({calc.linkCount}) / H{calc.installHeightWithSafetyHsvMm}
                  </span>
                </div>
                <div>
                  <span className="text-slate-600 font-sans text-[11px] block">{isVi ? 'Tải cáp Q / Max' : 'Cable Q / Max'}</span>
                  <span
                    className={`font-bold ${
                      calc.workloadLevel === 'exceeded'
                        ? 'text-[#C8102E]'
                        : calc.workloadLevel === 'high'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {calc.cableLoadKgM} / {calc.series.maxLoadKgM} kg/m
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(10)}
                  className="h-9 px-3 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase cursor-pointer"
                >
                  {isVi ? 'Xem BOM & PDF' : 'Result & BOM'}
                </button>
              </div>
            </div>

            {/* 10-STEP HORIZONTAL NAVIGATION BAR (TOUCH SCROLLABLE ON MOBILE) */}
            <div
              role="tablist"
              aria-label="ChainBuilder 10 steps"
              className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-200"
            >
              {WIZARD_STEPS.map((st) => {
                const isActive = currentStep === st.id;
                const isDone = currentStep > st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setCurrentStep(st.id)}
                    className={`h-11 px-3 rounded-t-xs text-xs font-bold whitespace-nowrap transition-colors cursor-pointer border-b-2 ${
                      isActive
                        ? 'bg-white text-[#00478D] border-[#00478D]'
                        : isDone
                          ? 'bg-slate-100/80 text-slate-800 border-emerald-500 hover:bg-white'
                          : 'bg-slate-50 text-slate-600 border-transparent hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    {isVi ? st.fallbackVi : st.fallbackEn}
                  </button>
                );
              })}
            </div>

            {/* ACTIVE STEP WORKSPACE CARD */}
            <div className="bg-white border border-slate-200 rounded-xs p-4 sm:p-6 space-y-5">
              {/* STEP 1: APPLICATION PARAMETERS */}
              {currentStep === 1 && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="font-display font-bold text-lg text-slate-900 uppercase">
                        {isVi ? 'Bước 1: Thông Số Ứng Dụng, Hành Trình & Động Lực Học' : 'Step 1: Application, Travel & Dynamics'}
                      </h2>
                      <p className="text-xs text-slate-600">
                        {isVi
                          ? 'Nhập chiều dài hành trình hoặc số mắt xích. Hệ thống tự động tính chiều dài xích LK và kiểm tra giới hạn tự đỡ/trượt.'
                          : 'Enter travel length or direct chain length. The engine computes LK and validates dynamic limits.'}
                      </p>
                    </div>
                  </div>

                  {/* Quick OrderKey Direct Input */}
                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-xs flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-700 uppercase whitespace-nowrap">
                      {isVi ? 'Đã có mã OrderKey?' : 'Already have an OrderKey?'}
                    </span>
                    <input
                      type="text"
                      value={quickOrderKeyInput}
                      onChange={(e) => setQuickOrderKeyInput(e.target.value)}
                      placeholder="VD: 0420 01 100 150 0 0 2016 hoặc 0202 02 050 075 0 0 315"
                      className="flex-1 min-w-[220px] h-10 px-3 rounded-xs border border-slate-300 bg-white font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleParseQuickOrderKey}
                      className="h-10 px-3.5 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase cursor-pointer"
                    >
                      {isVi ? 'Nạp OrderKey' : 'Apply OrderKey'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveMode('orderkeys')}
                      className="h-10 px-3 rounded-xs border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      {isVi ? 'Mở bảng 41 dòng →' : 'Open 41-series table →'}
                    </button>
                  </div>

                  {/* Length Mode Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {(
                      [
                        ['travel_horizontal', isVi ? 'Tính theo Hành trình ngang L' : 'Horizontal travel L', isVi ? 'Tự đỡ hoặc trượt' : 'Self-supporting / gliding'],
                        ['travel_vertical', isVi ? 'Tính theo Hành trình đứng' : 'Vertical travel', isVi ? 'Treo hoặc đứng thẳng' : 'Hanging / standing'],
                        ['direct_mm', isVi ? 'Nhập trực tiếp Chiều dài (mm)' : 'Direct chain length (mm)', isVi ? 'Quy tròn theo bước mắt T' : 'Rounded to pitch T'],
                        ['direct_links', isVi ? 'Nhập trực tiếp Số mắt xích (n)' : 'Direct link count (n)', isVi ? 'LK = n × T chính xác' : 'Exact LK = n × T'],
                      ] as Array<[LengthInputMode, string, string]>
                    ).map(([mode, title, desc]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setApplication((prev) => ({ ...prev, lengthMode: mode }))}
                        className={`p-3 rounded-xs border text-left transition-colors cursor-pointer ${
                          application.lengthMode === mode
                            ? 'bg-blue-50/80 border-[#00478D] ring-1 ring-[#00478D]'
                            : 'bg-white hover:bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900">{title}</div>
                        <div className="text-[11px] text-slate-600 mt-0.5">{desc}</div>
                      </button>
                    ))}
                  </div>

                  {/* Travel / Length & Fixed Point Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    {(application.lengthMode === 'travel_horizontal' || application.lengthMode === 'travel_vertical') && (
                      <label className="space-y-1">
                        <span className="font-bold text-slate-700 uppercase block">
                          {isVi ? 'Chiều dài hành trình L (mm)' : 'Travel length L (mm)'}
                        </span>
                        <input
                          type="number"
                          min={200}
                          max={200000}
                          step={100}
                          value={application.travelMm}
                          onChange={(e) => setApplication((p) => ({ ...p, travelMm: Math.max(0, Number(e.target.value) || 0) }))}
                          className="w-full h-11 px-3 rounded-xs border border-slate-300 font-mono text-sm"
                        />
                      </label>
                    )}

                    {application.lengthMode === 'direct_mm' && (
                      <label className="space-y-1">
                        <span className="font-bold text-slate-700 uppercase block">
                          {isVi ? 'Chiều dài xích mong muốn (mm)' : 'Target chain length (mm)'}
                        </span>
                        <input
                          type="number"
                          min={100}
                          step={50}
                          value={application.directLengthMm}
                          onChange={(e) => setApplication((p) => ({ ...p, directLengthMm: Math.max(100, Number(e.target.value) || 100) }))}
                          className="w-full h-11 px-3 rounded-xs border border-slate-300 font-mono text-sm"
                        />
                      </label>
                    )}

                    {application.lengthMode === 'direct_links' && (
                      <label className="space-y-1">
                        <span className="font-bold text-slate-700 uppercase block">
                          {isVi ? 'Số lượng mắt xích n (mắt)' : 'Number of links n'}
                        </span>
                        <input
                          type="number"
                          min={2}
                          step={1}
                          value={application.directLinks}
                          onChange={(e) => setApplication((p) => ({ ...p, directLinks: Math.max(2, Number(e.target.value) || 2) }))}
                          className="w-full h-11 px-3 rounded-xs border border-slate-300 font-mono text-sm"
                        />
                      </label>
                    )}

                    <label className="block space-y-1">
                      <span className="font-bold text-slate-700 uppercase block">
                        {isVi ? 'Vị trí điểm cố định (Fixed point)' : 'Position of fixed point'}
                      </span>
                      <ChainSelect
                        value={application.fixedPointMode}
                        onChange={(e) => setApplication((p) => ({ ...p, fixedPointMode: e.target.value as FixedPointMode }))}
                        className="font-medium"
                      >
                        <option value="center">{isVi ? 'Giữa hành trình (Tiêu chuẩn, E = 0)' : 'Center position (Standard, E = 0)'}</option>
                        <option value="eccentric">{isVi ? 'Lệch tâm hành trình (Nhập độ lệch E)' : 'Eccentrically offset (Input E)'}</option>
                        <option value="end">{isVi ? 'Cấp cáp từ cuối hành trình (Full L)' : 'Feeding at end of travel'}</option>
                      </ChainSelect>
                    </label>

                    {application.fixedPointMode === 'eccentric' && (
                      <label className="space-y-1">
                        <span className="font-bold text-slate-700 uppercase block">
                          {isVi ? 'Độ lệch điểm cố định E (mm)' : 'Fixed point offset E (mm)'}
                        </span>
                        <input
                          type="number"
                          value={application.fixedPointOffsetMm}
                          onChange={(e) => setApplication((p) => ({ ...p, fixedPointOffsetMm: Number(e.target.value) || 0 }))}
                          className="w-full h-11 px-3 rounded-xs border border-slate-300 font-mono text-sm"
                        />
                      </label>
                    )}
                  </div>

                  {/* Dynamics & Temperature Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs pt-2 border-t border-slate-100">
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">{isVi ? 'Vận tốc v (m/s)' : 'Speed v (m/s)'}</span>
                      <input
                        type="number"
                        min={0.1}
                        max={20}
                        step={0.1}
                        value={application.speedMps}
                        onChange={(e) => setApplication((p) => ({ ...p, speedMps: Number(e.target.value) || 0.1 }))}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">{isVi ? 'Gia tốc a (m/s²)' : 'Accel a (m/s²)'}</span>
                      <input
                        type="number"
                        min={0.1}
                        max={50}
                        step={0.5}
                        value={application.accelMps2}
                        onChange={(e) => setApplication((p) => ({ ...p, accelMps2: Number(e.target.value) || 0.1 }))}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">{isVi ? 'Gia tốc ngang aL' : 'Lateral aL (m/s²)'}</span>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        step={0.5}
                        value={application.lateralAccelMps2}
                        onChange={(e) => setApplication((p) => ({ ...p, lateralAccelMps2: Number(e.target.value) || 0 }))}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">{isVi ? 'Nhiệt độ min (°C)' : 'Min Temp (°C)'}</span>
                      <input
                        type="number"
                        min={-40}
                        max={100}
                        value={application.minTempC}
                        onChange={(e) => setApplication((p) => ({ ...p, minTempC: Number(e.target.value) || 0 }))}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">{isVi ? 'Nhiệt độ max (°C)' : 'Max Temp (°C)'}</span>
                      <input
                        type="number"
                        min={0}
                        max={140}
                        value={application.maxTempC}
                        onChange={(e) => setApplication((p) => ({ ...p, maxTempC: Number(e.target.value) || 20 }))}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">{isVi ? 'Ngắn hạn max (°C)' : 'Short-time (°C)'}</span>
                      <input
                        type="number"
                        min={0}
                        max={150}
                        value={application.shortTimeMaxTempC}
                        onChange={(e) => setApplication((p) => ({ ...p, shortTimeMaxTempC: Number(e.target.value) || 20 }))}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 2: CABLES & HOSES */}
              {currentStep === 2 && (
                <div className="space-y-5">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="font-display font-bold text-lg text-slate-900 uppercase">
                      {isVi ? 'Bước 2: Danh Sách Cáp Điện, Ống Khí Nén & Thủy Lực' : 'Step 2: Cables & Hoses Specification'}
                    </h2>
                    <p className="text-xs text-slate-600">
                      {isVi
                        ? 'Hệ thống tự tổng hợp tải trọng Q (kg/m), khối lượng đồng, chiều cao khoang tối thiểu HI và bán kính uốn tối thiểu R.'
                        : 'Automatically aggregates cable load Q (kg/m), Cu-weight, min inner height HI, and min bend radius R.'}
                    </p>
                  </div>

                  {/* Direct Override Box (when no cables are listed) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 p-3 rounded-xs text-xs">
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 block">
                        {isVi ? 'Tải trọng cáp Q nhập nhanh (kg/m)' : 'Manual cable weight Q (kg/m)'}
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        step={0.1}
                        disabled={cables.length > 0}
                        value={cables.length > 0 ? cableAggregate.totalWeightKgM : manualCableWeightKgM}
                        onChange={(e) => setManualCableWeightKgM(Number(e.target.value) || 0)}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 bg-white disabled:bg-slate-100 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 block">
                        {isVi ? 'Bán kính uốn min R nhập nhanh (mm)' : 'Manual min bend radius R (mm)'}
                      </span>
                      <input
                        type="number"
                        min={20}
                        max={650}
                        step={5}
                        disabled={cables.length > 0}
                        value={cables.length > 0 ? cableAggregate.minBendRadiusMm : manualMinRadiusMm}
                        onChange={(e) => setManualMinRadiusMm(Number(e.target.value) || 0)}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 bg-white disabled:bg-slate-100 font-mono"
                      />
                    </label>
                    <div className="flex items-center text-[11px] text-slate-600 leading-relaxed">
                      {cables.length > 0
                        ? isVi
                          ? 'Đang tự động tính từ danh sách cáp bên dưới (ghi đè giá trị nhập tay, chuẩn mympchain.com).'
                          : 'Values are automatically overwritten by the defined cable list below.'
                        : isVi
                          ? 'Chưa khai báo từng sợi cáp — hệ thống đang dùng giá trị Q và R nhập nhanh.'
                          : 'No individual cables defined — using manual Q and R.'}
                    </div>
                  </div>

                  {/* Add Cable Panel */}
                  <div className="border border-slate-200 rounded-xs p-3.5 space-y-3">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                      <button
                        type="button"
                        onClick={() => setCableTab('catalog')}
                        className={`h-9 px-3 rounded-xs text-xs font-bold uppercase cursor-pointer ${
                          cableTab === 'catalog' ? 'bg-[#00478D] text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isVi ? '1. Chọn cáp Murrplastik / Tiêu chuẩn' : '1. Murrplastik / Standard Presets'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCableTab('custom')}
                        className={`h-9 px-3 rounded-xs text-xs font-bold uppercase cursor-pointer ${
                          cableTab === 'custom' ? 'bg-[#00478D] text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isVi ? '2. Nhập cáp / ống tùy chỉnh' : '2. Custom Cable / Hose'}
                      </button>
                    </div>

                    {cableTab === 'catalog' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end text-xs">
                        <label className="sm:col-span-6 block space-y-1">
                          <span className="font-semibold text-slate-700 block">{isVi ? 'Mã cáp / Ống mẫu' : 'Preset Article'}</span>
                          <ChainSelect
                            value={selectedPresetId}
                            onChange={(e) => setSelectedPresetId(e.target.value)}
                          >
                            {catalog.cablePresets.map((p) => (
                              <option key={p.id} value={p.id}>
                                [{p.articleNo}] {p.name} — Ø{p.diameterMm}mm · BR {p.minBendRadiusMm}mm · {p.weightKgM} kg/m
                              </option>
                            ))}
                          </ChainSelect>
                        </label>
                        <label className="sm:col-span-2 space-y-1">
                          <span className="font-semibold text-slate-700 block">{isVi ? 'Số lượng (sợi)' : 'Qty'}</span>
                          <input
                            type="number"
                            min={1}
                            value={customQty}
                            onChange={(e) => setCustomQty(Math.max(1, Number(e.target.value) || 1))}
                            className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                          />
                        </label>
                        <label className="sm:col-span-2 space-y-1">
                          <span className="font-semibold text-slate-700 block">{isVi ? 'Dư 2 đầu (m)' : 'Overhang (m)'}</span>
                          <input
                            type="number"
                            min={0}
                            step={0.1}
                            value={customOverhangMp}
                            onChange={(e) => {
                              const v = Math.max(0, Number(e.target.value) || 0);
                              setCustomOverhangMp(v);
                              setCustomOverhangFp(v);
                            }}
                            className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                          />
                        </label>
                        <div className="sm:col-span-2">
                          <button
                            type="button"
                            onClick={handleAddPresetCable}
                            className="w-full h-10 px-3 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-4 h-4" /> {isVi ? 'Thêm' : 'Add'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 items-end text-xs">
                        <label className="block space-y-1">
                          <span className="font-semibold text-slate-700 block">{isVi ? 'Loại' : 'Type'}</span>
                          <ChainSelect
                            value={customType}
                            onChange={(e) => setCustomType(e.target.value as CableType)}
                          >
                            <option value="electric">{isVi ? 'Cáp điện' : 'Electric'}</option>
                            <option value="pneumatic">{isVi ? 'Ống khí nén' : 'Pneumatic'}</option>
                            <option value="hydraulic">{isVi ? 'Ống thủy lực' : 'Hydraulic'}</option>
                            <option value="misc">{isVi ? 'Ống khác' : 'Misc hose'}</option>
                          </ChainSelect>
                        </label>
                        <label className="col-span-2 space-y-1">
                          <span className="font-semibold text-slate-700 block">{isVi ? 'Tên cáp / ống' : 'Title'}</span>
                          <input
                            type="text"
                            value={customName}
                            onChange={(e) => setCustomName(e.target.value)}
                            className="w-full h-10 px-2.5 rounded-xs border border-slate-300"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-semibold text-slate-700 block">Ø D (mm)</span>
                          <input
                            type="number"
                            min={1}
                            step={0.5}
                            value={customDia}
                            onChange={(e) => setCustomDia(Number(e.target.value) || 1)}
                            className="w-full h-10 px-2 rounded-xs border border-slate-300 font-mono"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-semibold text-slate-700 block">Min R (mm)</span>
                          <input
                            type="number"
                            min={15}
                            step={5}
                            value={customBr}
                            onChange={(e) => setCustomBr(Number(e.target.value) || 20)}
                            className="w-full h-10 px-2 rounded-xs border border-slate-300 font-mono"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-semibold text-slate-700 block">q (kg/m)</span>
                          <input
                            type="number"
                            min={0.01}
                            step={0.01}
                            value={customWeight}
                            onChange={(e) => setCustomWeight(Number(e.target.value) || 0.05)}
                            className="w-full h-10 px-2 rounded-xs border border-slate-300 font-mono"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handleAddCustomCable}
                          className="h-10 px-3 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" /> {isVi ? 'Thêm' : 'Add'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Cable Table + Summary */}
                  <div className="overflow-x-auto border border-slate-200 rounded-xs">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-700">
                          <th className="p-2.5">#</th>
                          <th className="p-2.5">{isVi ? 'Mã / Tên cáp & ống' : 'Cable / Hose'}</th>
                          <th className="p-2.5 text-right">Ø D (mm)</th>
                          <th className="p-2.5 text-right">BR (mm)</th>
                          <th className="p-2.5 text-right">q (kg/m)</th>
                          <th className="p-2.5 text-right">{isVi ? 'SL' : 'Qty'}</th>
                          <th className="p-2.5 text-right">{isVi ? 'Tổng Q' : 'Subtotal Q'}</th>
                          <th className="p-2.5 text-right">{isVi ? 'Xóa' : 'Del'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                        {cables.map((c, idx) => (
                          <tr key={c.id} className="hover:bg-slate-50">
                            <td className="p-2.5">
                              <span
                                className="inline-flex w-6 h-6 rounded-full text-[10px] font-bold text-white items-center justify-center"
                                style={{ backgroundColor: c.color }}
                              >
                                C{idx + 1}
                              </span>
                            </td>
                            <td className="p-2.5 font-sans">
                              <div className="font-bold text-slate-900">{c.name}</div>
                              <div className="text-[11px] font-mono text-slate-600">{c.articleNo}</div>
                            </td>
                            <td className="p-2.5 text-right">{c.diameterMm}</td>
                            <td className="p-2.5 text-right">{c.minBendRadiusMm}</td>
                            <td className="p-2.5 text-right">{c.weightKgM.toFixed(3)}</td>
                            <td className="p-2.5 text-right">
                              <input
                                type="number"
                                min={1}
                                value={c.quantity}
                                onChange={(e) => {
                                  const nextQty = Math.max(1, Number(e.target.value) || 1);
                                  setCables((prev) => prev.map((x) => (x.id === c.id ? { ...x, quantity: nextQty } : x)));
                                }}
                                className="w-16 h-8 px-2 text-right rounded-xs border border-slate-300"
                              />
                            </td>
                            <td className="p-2.5 text-right font-bold">{(c.weightKgM * c.quantity).toFixed(3)}</td>
                            <td className="p-2.5 text-right">
                              <button
                                type="button"
                                aria-label={`Delete ${c.name}`}
                                onClick={() => setCables((prev) => prev.filter((x) => x.id !== c.id))}
                                className="h-8 w-8 inline-flex items-center justify-center rounded-xs text-slate-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Cable Aggregate Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono tabular-nums">
                    <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
                      <span className="font-sans text-[11px] text-slate-600 block">{isVi ? 'Tổng số sợi' : 'Total lines'}</span>
                      <strong className="text-sm text-slate-900">{cableAggregate.totalCount}</strong>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
                      <span className="font-sans text-[11px] text-slate-600 block">{isVi ? 'Tổng tải Q' : 'Total Load Q'}</span>
                      <strong className="text-sm text-[#00478D]">{cableAggregate.totalWeightKgM} kg/m</strong>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
                      <span className="font-sans text-[11px] text-slate-600 block">{isVi ? 'Bán kính uốn min R' : 'Min Radius R'}</span>
                      <strong className="text-sm text-slate-900">{cableAggregate.minBendRadiusMm} mm</strong>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
                      <span className="font-sans text-[11px] text-slate-600 block">{isVi ? 'Cao trong min HI' : 'Min Inner HI'}</span>
                      <strong className="text-sm text-slate-900">{cableAggregate.minRequiredHiMm} mm</strong>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
                      <span className="font-sans text-[11px] text-slate-600 block">{isVi ? 'Ước tính rộng BI' : 'Est. Min BI'}</span>
                      <strong className="text-sm text-slate-900">{cableAggregate.estimatedMinBiMm} mm</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: INSTALLATION TYPE & MATERIAL */}
              {currentStep === 3 && (
                <div className="space-y-5">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="font-display font-bold text-lg text-slate-900 uppercase">
                      {isVi ? 'Bước 3: Kiểu Lắp Đặt, Môi Trường & Vật Liệu Xích' : 'Step 3: Installation Type & Material'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {(
                      [
                        ['horizontal_self_supporting', isVi ? 'Ngang tự đỡ (Self-supporting)' : 'Horizontal self-supporting', isVi ? 'Phổ biến nhất cho CNC, máy tự động' : 'Standard unsupported upper run'],
                        ['horizontal_gliding', isVi ? 'Ngang trượt hành trình dài (Gliding)' : 'Horizontal gliding', isVi ? 'Hành trình dài, kết hợp máng VAW' : 'Long travel, optional guide channel'],
                        ['horizontal_supported', isVi ? 'Ngang có giá đỡ trung gian' : 'Horizontal with support', isVi ? 'Tăng tải trọng cho hành trình trung bình' : 'Supported lower/upper tray'],
                        ['side_unsupported', isVi ? 'Lắp nghiêng hông không giá đỡ' : 'Side-mounted unsupported', isVi ? 'Tiết kiệm chiều cao lắp đặt' : '90° rotated side mounting'],
                        ['side_supported', isVi ? 'Lắp nghiêng hông có giá đỡ' : 'Side-mounted supported', isVi ? 'Ổn định hơn cho cáp nặng' : 'Supported 90° side mounting'],
                        ['vertical_hanging', isVi ? 'Đứng treo (Vertical hanging)' : 'Vertical hanging', isVi ? 'Trục Z, cần trục, thang nâng' : 'Z-axis / hoist application'],
                        ['vertical_standing', isVi ? 'Đứng tựa (Vertical standing)' : 'Vertical standing', isVi ? 'Cần dẫn hướng bên chống vặn' : 'Requires lateral guidance'],
                      ] as Array<[InstallationMode, string, string]>
                    ).map(([mode, title, desc]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setEnvironment((p) => ({ ...p, installationMode: mode }))}
                        className={`p-3 rounded-xs border text-left cursor-pointer transition-colors ${
                          environment.installationMode === mode
                            ? 'bg-blue-50/80 border-[#00478D] ring-1 ring-[#00478D]'
                            : 'bg-white hover:bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900">{title}</div>
                        <div className="text-[11px] text-slate-600 mt-0.5">{desc}</div>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase text-slate-700">
                        {isVi ? 'Điều kiện môi trường làm việc' : 'Environment & Requirements'}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {(
                          [
                            ['lowNoise', isVi ? 'Yêu cầu độ ồn thấp' : 'Low noise emission'],
                            ['outdoor', isVi ? 'Lắp đặt ngoài trời (UV)' : 'Outdoor application'],
                            ['dustLight', isVi ? 'Bụi nhẹ / phòng máy' : 'Dust / light dirt'],
                            ['heavyDirt', isVi ? 'Bụi bẩn nặng / phoi cắt' : 'Heavy dirt / chips'],
                            ['weldSplatter', isVi ? 'Tia lửa hàn / phoi nóng (Cần nắp kín)' : 'Weld splatter / hot chips'],
                            ['lateralHolding', isVi ? 'Hệ thống giữ bên hông' : 'Lateral holding systems'],
                          ] as Array<[keyof EnvironmentFilters, string]>
                        ).map(([k, lbl]) => (
                          <label key={k} className="flex items-center gap-2 p-2.5 rounded-xs border border-slate-200 bg-slate-50/60 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(environment[k])}
                              onChange={(e) => setEnvironment((p) => ({ ...p, [k]: e.target.checked }))}
                              className="w-4 h-4 accent-[#00478D]"
                            />
                            <span className="font-medium text-slate-800">{lbl}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase text-slate-700">
                        {isVi ? 'Vật liệu xích nhựa (Chain Material)' : 'Energy Chain Material'}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {(
                          [
                            ['PA', 'PA Standard', isVi ? 'Polyamide kỹ thuật chuẩn Đức (-30..+120°C)' : 'Standard glass-reinforced Polyamide'],
                            ['ESD', 'ESD (ATEX)', isVi ? 'Chống tĩnh điện cho SMT, bán dẫn, phòng sạch' : 'Electrostatically dissipative'],
                            ['UL94/V0', 'UL94 / V0', isVi ? 'Chống cháy tự dập lửa tiêu chuẩn UL' : 'Flame-retardant UL94 V0'],
                            ['PP', 'PP Chemical', isVi ? 'Kháng hóa chất / axit nhẹ' : 'Chemical resistant Polypropylene'],
                          ] as Array<[ChainMaterialCode, string, string]>
                        ).map(([mat, name, desc]) => (
                          <button
                            key={mat}
                            type="button"
                            onClick={() => setEnvironment((p) => ({ ...p, material: mat }))}
                            className={`p-3 rounded-xs border text-left cursor-pointer ${
                              environment.material === mat
                                ? 'bg-blue-50/80 border-[#00478D] ring-1 ring-[#00478D]'
                                : 'bg-white hover:bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="font-mono font-bold text-slate-900">{name}</div>
                            <div className="text-[11px] text-slate-600 mt-0.5">{desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: CONSTRUCTION TYPE */}
              {currentStep === 4 && (
                <div className="space-y-5">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="font-display font-bold text-lg text-slate-900 uppercase">
                      {isVi ? 'Bước 4: Kết Cấu Thanh Giằng, Nắp Đậy & Giới Hạn Không Gian' : 'Step 4: Construction Type & Space Limits'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    {(
                      [
                        ['any', isVi ? 'Tất cả (Hở & Kín)' : 'Any construction', isVi ? 'So sánh toàn bộ 41 dòng phù hợp' : 'Compare all qualifying series'],
                        ['open_stay', isVi ? 'Xích hở có thanh giằng (Open stay)' : 'Open with frame stay', isVi ? 'Mở nhanh 2 bên để lắp/thay cáp tiện lợi' : 'Quick-open crossbars'],
                        ['closed_lid', isVi ? 'Xích kín có nắp đậy (Closed lid / Tube)' : 'Closed with lid (max HI = 74 mm)', isVi ? 'Chống phoi CNC, bụi bẩn, tia lửa hàn (HI ≤ 74 mm)' : 'Chip/dust/weld protection (max HI = 74 mm)'],
                      ] as Array<[LidConstruction, string, string]>
                    ).map(([lid, title, desc]) => (
                      <button
                        key={lid}
                        type="button"
                        onClick={() => setConstruction((p) => ({ ...p, lidType: lid }))}
                        className={`p-3.5 rounded-xs border text-left cursor-pointer ${
                          construction.lidType === lid
                            ? 'bg-blue-50/80 border-[#00478D] ring-1 ring-[#00478D]'
                            : 'bg-white hover:bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="font-bold text-slate-900">{title}</div>
                        <div className="text-[11px] text-slate-600 mt-1">{desc}</div>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs pt-2 border-t border-slate-100">
                    <label className="block space-y-1">
                      <span className="font-semibold text-slate-600 block">{isVi ? 'Vật liệu thanh giằng' : 'Stay material'}</span>
                      <ChainSelect
                        value={construction.stayMaterial}
                        onChange={(e) => setConstruction((p) => ({ ...p, stayMaterial: e.target.value as StayMaterialFilter }))}
                      >
                        <option value="any">{isVi ? 'Bất kỳ' : 'Any'}</option>
                        <option value="plastic">{isVi ? 'Nhựa kỹ thuật' : 'Plastic'}</option>
                        <option value="aluminum">{isVi ? 'Nhôm định hình' : 'Aluminum'}</option>
                      </ChainSelect>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">Min HI (mm)</span>
                      <input
                        type="number"
                        placeholder="—"
                        value={construction.minHiMm ?? ''}
                        onChange={(e) => setConstruction((p) => ({ ...p, minHiMm: e.target.value ? Number(e.target.value) : null }))}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">Max HI (mm)</span>
                      <input
                        type="number"
                        placeholder="—"
                        value={construction.maxHiMm ?? ''}
                        onChange={(e) => setConstruction((p) => ({ ...p, maxHiMm: e.target.value ? Number(e.target.value) : null }))}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">Max BA (mm)</span>
                      <input
                        type="number"
                        placeholder="—"
                        value={construction.maxBaMm ?? ''}
                        onChange={(e) => setConstruction((p) => ({ ...p, maxBaMm: e.target.value ? Number(e.target.value) : null }))}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">Max H (mm)</span>
                      <input
                        type="number"
                        placeholder="—"
                        value={construction.maxInstallHeightMm ?? ''}
                        onChange={(e) => setConstruction((p) => ({ ...p, maxInstallHeightMm: e.target.value ? Number(e.target.value) : null }))}
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                      />
                    </label>
                    <label className="flex items-center gap-2 pt-5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={construction.inStockOnly}
                        onChange={(e) => setConstruction((p) => ({ ...p, inStockOnly: e.target.checked }))}
                        className="w-4 h-4 accent-emerald-700"
                      />
                      <span className="font-bold text-emerald-800">{isVi ? 'Ưu tiên sẵn kho HN' : 'Hanoi Stock only'}</span>
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 5: ENERGY CHAIN SELECTION */}
              {currentStep === 5 && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="font-display font-bold text-lg text-slate-900 uppercase">
                        {isVi ? 'Bước 5: Lựa Chọn Dòng Xích, Kích Thước BI / R & Quy Cách Lắp Ráp' : 'Step 5: Energy Chain Selection & Assembly'}
                      </h2>
                      <p className="text-xs text-slate-600">
                        {isVi
                          ? `Tìm thấy ${qualifyingCandidates.length} / ${catalog.series.length} dòng xích đáp ứng thông số kỹ thuật của bạn.`
                          : `Found ${qualifyingCandidates.length} / ${catalog.series.length} qualifying chain series.`}
                      </p>
                    </div>
                    {qualifyingCandidates[0] && qualifyingCandidates[0].series.code !== currentSeries.code && (
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectSeries(
                            qualifyingCandidates[0].series,
                            qualifyingCandidates[0].recommendedBiMm,
                            qualifyingCandidates[0].recommendedRadiusMm
                          )
                        }
                        className="h-9 px-3 rounded-xs bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase cursor-pointer"
                      >
                        {isVi ? `Tự động chọn tối ưu: ${qualifyingCandidates[0].series.name}` : `Auto-select best fit: ${qualifyingCandidates[0].series.name}`}
                      </button>
                    )}
                  </div>

                  {/* Active Chain Detail & Dimension Selectors */}
                  <div className="border border-[#00478D]/40 bg-blue-50/30 rounded-xs p-4 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-lg font-display font-extrabold text-slate-900">{currentSeries.name}</span>
                          <span className="font-mono text-xs bg-slate-200 text-slate-800 px-2 py-0.5 rounded-xs font-bold">
                            Code {currentSeries.code}
                          </span>
                          <span className="text-xs bg-white border border-slate-200 px-2 py-0.5 rounded-xs text-slate-700">
                            {currentSeries.family}
                          </span>
                          {currentWarehouse?.inStock && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold">
                              <PackageCheck className="w-3.5 h-3.5" /> {isVi ? 'Sẵn kho Hà Nội' : 'In Stock Hanoi'}
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono text-slate-600">
                          HI {currentSeries.hiMm} mm · HG {currentSeries.hgMm} mm · Pitch T {currentSeries.pitchMm} mm · Max Q {currentSeries.maxLoadKgM} kg/m · Self-weight QE {currentSeries.selfWeightKgM} kg/m
                        </div>
                      </div>

                      <div
                        className={`px-3 py-1.5 rounded-xs border text-xs font-bold uppercase ${
                          calc.workloadLevel === 'exceeded'
                            ? 'bg-red-50 border-red-300 text-red-800'
                            : calc.workloadLevel === 'high'
                              ? 'bg-amber-50 border-amber-300 text-amber-800'
                              : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        }`}
                      >
                        {isVi ? 'Mức tải xích' : 'Workload'}:{' '}
                        {calc.workloadLevel === 'low'
                          ? isVi
                            ? 'Thấp (An toàn cao)'
                            : 'Low'
                          : calc.workloadLevel === 'medium'
                            ? isVi
                              ? 'Trung bình'
                              : 'Medium'
                            : calc.workloadLevel === 'high'
                              ? isVi
                                ? 'Cao (Gần ngưỡng)'
                                : 'High'
                              : isVi
                                ? 'Vượt ngưỡng!'
                                : 'Exceeded!'}
                      </div>
                    </div>

                    {calc.warnings.length > 0 && (
                      <div className="bg-amber-50 border border-amber-300 p-2.5 rounded-xs text-xs text-amber-900 space-y-1">
                        {calc.warnings.map((w, i) => (
                          <div key={i} className="flex items-start gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                            <span>{w}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Coupled BI/BA, R/H, Variant, Assembly & Packaging Selectors */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      <label className="block space-y-1">
                        <span className="font-bold text-slate-700 uppercase block">{isVi ? 'Bề rộng trong BI / Ngoài BA' : 'Inner Width BI / BA'}</span>
                        <ChainSelect
                          value={calc.innerWidthMm}
                          onChange={(e) => {
                            const nextBi = Number(e.target.value);
                            setSelectedBiMm(nextBi);
                            setCrossSection((prev) => ({
                              ...prev,
                              cables: autoPackCrossSection(cables, nextBi, currentSeries.hiMm, prev.separators, prev.considerReserveSpace),
                            }));
                          }}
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
                        <span className="font-bold text-slate-700 uppercase block">{isVi ? 'Bán kính uốn R / Cao lắp H' : 'Bend Radius R / Height H'}</span>
                        <ChainSelect
                          value={calc.radiusMm}
                          onChange={(e) => setSelectedRadiusMm(Number(e.target.value))}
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
                        <span className="font-bold text-slate-700 uppercase block">{isVi ? 'Biến thể mở nắp (Variant)' : 'Variant'}</span>
                        <ChainSelect
                          value={calc.variantCode}
                          onChange={(e) => setSelectedVariantCode(e.target.value)}
                        >
                          {currentSeries.variants.map((v) => (
                            <option key={v.code} value={v.code}>
                              {v.label}
                            </option>
                          ))}
                        </ChainSelect>
                      </label>

                      <label className="block space-y-1">
                        <span className="font-bold text-slate-700 uppercase block">{isVi ? 'Quy cách lắp ráp (Bắt buộc)' : 'Assembly option (Required)'}</span>
                        <ChainSelect
                          value={assemblyOption}
                          onChange={(e) => setAssemblyOption(e.target.value as AssemblyOption)}
                        >
                          <option value="complete_mounted">{isVi ? 'Cắt đủ chiều dài, lắp sẵn toàn bộ phụ kiện' : 'Complete length, all parts mounted'}</option>
                          <option value="in_length">{isVi ? 'Cắt đúng chiều dài LK, lắp sẵn thanh giằng' : 'In length, stays/covers mounted'}</option>
                          <option value="meter_pieces">{isVi ? 'Theo đoạn tiêu chuẩn 1 mét, lắp sẵn thanh giằng' : 'Meter-pieces, stays/covers mounted'}</option>
                        </ChainSelect>
                      </label>

                      <label className="block space-y-1">
                        <span className="font-bold text-slate-700 uppercase block">{isVi ? 'Đóng gói (Tùy chọn)' : 'Packaging (Optional)'}</span>
                        <ChainSelect
                          value={packagingOption}
                          onChange={(e) => setPackagingOption(e.target.value as PackagingOption)}
                        >
                          <option value="any">{isVi ? 'Tiêu chuẩn T&T Vina' : 'Any / Standard'}</option>
                          <option value="package">{isVi ? 'Thùng carton (Package)' : 'Package'}</option>
                          <option value="pallet">Pallet</option>
                          <option value="box_5m">{isVi ? 'Hộp cuộn 5m (Box 5m)' : 'Box (5m)'}</option>
                        </ChainSelect>
                      </label>

                      <label className="block space-y-1">
                        <span className="font-bold text-slate-700 uppercase block">{isVi ? 'Thanh giằng (Stay variant)' : 'Stay variant'}</span>
                        <ChainSelect
                          value={calc.stayVariantCode}
                          onChange={(e) => setSelectedStayCode(e.target.value)}
                        >
                          {(activeVariant?.stayVariants || ['0']).map((st) => (
                            <option key={st} value={st}>
                              {currentSeries.stayVariantLabels[st] || `${st} – Standard`}
                            </option>
                          ))}
                        </ChainSelect>
                      </label>
                    </div>
                  </div>

                  {/* Alternative Qualifying Chains Table */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setShowAlternatives((v) => !v)}
                        className="text-xs font-bold uppercase text-[#00478D] hover:underline cursor-pointer"
                      >
                        {showAlternatives ? '▾' : '▸'}{' '}
                        {isVi
                          ? `So sánh các dòng xích thay thế (${qualifyingCandidates.length} đạt chuẩn / ${rankedCandidates.length} tổng)`
                          : `Compare alternative chains (${qualifyingCandidates.length} qualifying / ${rankedCandidates.length} total)`}
                      </button>
                    </div>

                    {showAlternatives && (
                      <div className="overflow-x-auto border border-slate-200 rounded-xs max-h-[320px] overflow-y-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead className="sticky top-0 bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-700">
                            <tr>
                              <th className="p-2">{isVi ? 'Dòng xích' : 'Chain'}</th>
                              <th className="p-2 text-right">HI / HG</th>
                              <th className="p-2 text-right">{isVi ? 'Đề xuất BI / R' : 'Rec BI / R'}</th>
                              <th className="p-2 text-right">Max Q</th>
                              <th className="p-2 text-right">{isVi ? 'Tự đỡ / Trượt' : 'Self / Glide'}</th>
                              <th className="p-2">{isVi ? 'Đánh giá' : 'Status'}</th>
                              <th className="p-2 text-right">{isVi ? 'Chọn' : 'Select'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                            {rankedCandidates.map((cand) => {
                              const isSelected = cand.series.code === currentSeries.code;
                              return (
                                <tr
                                  key={cand.series.code}
                                  className={`${isSelected ? 'bg-blue-50/90' : cand.qualifies ? 'bg-white hover:bg-slate-50' : 'bg-slate-50/60 opacity-65'}`}
                                >
                                  <td className="p-2 font-sans">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <strong className="text-slate-900">{cand.series.name}</strong>
                                      <span className="text-[10px] font-mono text-slate-600">({cand.series.code})</span>
                                      {cand.isHanoiInStock && (
                                        <span className="px-1.5 py-0.5 rounded-xs bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                                          HN Stock
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="p-2 text-right">
                                    {cand.series.hiMm} / {cand.series.hgMm}
                                  </td>
                                  <td className="p-2 text-right">
                                    BI {cand.recommendedBiMm} / R{cand.recommendedRadiusMm}
                                  </td>
                                  <td className="p-2 text-right">{cand.series.maxLoadKgM}</td>
                                  <td className="p-2 text-right">
                                    {cand.series.maxSelfSupportingM}m / {cand.series.maxGlidingM > 0 ? `${cand.series.maxGlidingM}m` : '—'}
                                  </td>
                                  <td className="p-2 font-sans">
                                    {cand.qualifies ? (
                                      <span className="text-emerald-700 font-semibold">{isVi ? 'Đạt chuẩn' : 'Qualifies'}</span>
                                    ) : (
                                      <span className="text-red-700 text-[11px]">{cand.disqualifyReasons[0]}</span>
                                    )}
                                  </td>
                                  <td className="p-2 text-right font-sans">
                                    <button
                                      type="button"
                                      onClick={() => handleSelectSeries(cand.series, cand.recommendedBiMm, cand.recommendedRadiusMm)}
                                      className={`h-8 px-2.5 rounded-xs text-[11px] font-bold uppercase cursor-pointer ${
                                        isSelected
                                          ? 'bg-emerald-700 text-white'
                                          : 'bg-[#00478D] hover:bg-[#003B75] text-white'
                                      }`}
                                    >
                                      {isSelected ? (isVi ? 'Đang chọn' : 'Active') : isVi ? 'Chọn' : 'Select'}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 6: 2D CROSS-SECTION & SEPARATORS */}
              {currentStep === 6 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="font-display font-bold text-lg text-slate-900 uppercase">
                        {isVi ? 'Bước 6: Bố Trí Mặt Cắt 2D CAD, Vách Ngăn TR & Tầng RTT' : 'Step 6: 2D Cross-Section & Interior Partitioning'}
                      </h2>
                      <p className="text-xs text-slate-600">
                        {isVi
                          ? 'Kéo thả cáp, vách ngăn đứng TR và thanh tầng ngang RTT trực tiếp trên lưới mm. Hệ thống tự động kiểm tra va chạm và mật độ điền đầy.'
                          : 'Drag cables, vertical TR separators, and horizontal RTT shelves directly on the mm grid.'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <label htmlFor="quick-bi-select" className="font-bold text-slate-700 whitespace-nowrap">
                        {isVi ? 'Đổi nhanh BI:' : 'Quick BI:'}
                      </label>
                      <ChainSelect
                        id="quick-bi-select"
                        wrapperClassName="min-w-[205px]"
                        value={calc.innerWidthMm}
                        onChange={(e) => setSelectedBiMm(Number(e.target.value))}
                        className="font-mono"
                      >
                        {validWidths.map((w) => (
                          <option key={w} value={w}>
                            BI {w} mm (BA {(w + currentSeries.baOffsetMm).toFixed(0)} mm)
                          </option>
                        ))}
                      </ChainSelect>
                    </div>
                  </div>

                  <ChainCrossSection2D
                    seriesName={calc.series.name}
                    biMm={calc.innerWidthMm}
                    hiMm={calc.series.hiMm}
                    hgMm={calc.series.hgMm}
                    baMm={calc.outerWidthMm}
                    cables={cables}
                    state={crossSection}
                    onChange={setCrossSection}
                    locale={locale}
                  />
                </div>
              )}

              {/* STEP 7: CONNECTORS / BRACKETS KA */}
              {currentStep === 7 && (
                <div className="space-y-5">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="font-display font-bold text-lg text-slate-900 uppercase">
                      {isVi ? 'Bước 7: Đầu Nối Cố Định Hai Đầu Xích (Chain Brackets KA)' : 'Step 7: Chain Brackets (KA)'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {(
                      [
                        ['bracketMoving', isVi ? 'Đầu nối điểm di động (Moving point - MP)' : 'Connector Moving point (MP)'],
                        ['bracketFixed', isVi ? 'Đầu nối điểm cố định (Fixed point - FP)' : 'Connector Fixed point (FP)'],
                      ] as Array<['bracketMoving' | 'bracketFixed', string]>
                    ).map(([field, title]) => (
                      <div key={field} className="border border-slate-200 rounded-xs p-4 space-y-2.5">
                        <div className="font-bold text-slate-900 uppercase">{title}</div>
                        {(
                          [
                            ['ka_down', 'KA/down', isVi ? 'Bắt vít hướng xuống mặt gá (Tiêu chuẩn)' : 'Mounting bores facing down (Standard)'],
                            ['ka_up', 'KA/up', isVi ? 'Bắt vít hướng lên trên (Ngược mặt gá)' : 'Mounting bores facing up'],
                            ['none', isVi ? 'Không dùng đầu nối' : 'Without chain bracket', isVi ? 'Chỉ lấy thân xích nhựa' : 'Chain body only'],
                          ] as Array<[BracketMode, string, string]>
                        ).map(([mode, lbl, desc]) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setAccessories((p) => ({ ...p, [field]: mode }))}
                            className={`w-full p-3 rounded-xs border text-left cursor-pointer ${
                              accessories[field] === mode
                                ? 'bg-blue-50/80 border-[#00478D] ring-1 ring-[#00478D]'
                                : 'bg-white hover:bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="font-bold text-slate-900">{lbl}</div>
                            <div className="text-[11px] text-slate-600 mt-0.5">{desc}</div>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={accessories.bracketsSeparate}
                      onChange={(e) => setAccessories((p) => ({ ...p, bracketsSeparate: e.target.checked }))}
                      className="w-4 h-4 accent-[#00478D]"
                    />
                    <span>{isVi ? 'Đóng gói đầu nối KA giao rời (chưa lắp vào đầu xích)' : 'Supply chain brackets separately (unmounted)'}</span>
                  </label>
                </div>
              )}

              {/* STEP 8: STRAIN RELIEF */}
              {currentStep === 8 && (
                <div className="space-y-5">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="font-display font-bold text-lg text-slate-900 uppercase">
                      {isVi ? 'Bước 8: Hệ Thống Chống Kéo Căng Đầu Cáp (Strain Relief)' : 'Step 8: Strain Relief (C-Rail / STF / ZLS)'}
                    </h2>
                    <p className="text-xs text-slate-600">
                      {isVi
                        ? 'Cố định chắc chắn bó cáp tại điểm di động (MP) và điểm cố định (FP) để chống đứt lõi đồng do uốn mỏi.'
                        : 'Secure cables at both moving and fixed points to prevent conductor fatigue.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {(
                      [
                        ['strainReliefMoving', 'stfClampCountMoving', isVi ? 'Chống kéo căng điểm di động (MP)' : 'Strain relief Moving point'],
                        ['strainReliefFixed', 'stfClampCountFixed', isVi ? 'Chống kéo căng điểm cố định (FP)' : 'Strain relief Fixed point'],
                      ] as Array<['strainReliefMoving' | 'strainReliefFixed', 'stfClampCountMoving' | 'stfClampCountFixed', string]>
                    ).map(([modeField, countField, title]) => (
                      <div key={modeField} className="border border-slate-200 rounded-xs p-4 space-y-2.5">
                        <div className="font-bold text-slate-900 uppercase">{title}</div>
                        {(
                          [
                            ['c_rail_stf', isVi ? 'Thanh C-Rail + Kẹp thép STF (Fix Bow Clamps)' : 'C-Rail + Steel Fix Bow Clamps (STF)'],
                            ['zls_full', isVi ? 'Bộ lược giữ cáp ZLS / ZL-C (toàn chiều rộng BI)' : 'Strain relief set ZLS / ZL-C (full BI)'],
                            ['zls_separate', isVi ? 'Lược giữ cáp ZLS / ZL-C (giao rời)' : 'Strain relief ZLS / ZL-C (separate parts)'],
                            ['none', isVi ? 'Không sử dụng kẹp chống kéo căng' : 'None'],
                          ] as Array<[StrainReliefMode, string]>
                        ).map(([mode, lbl]) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setAccessories((p) => ({ ...p, [modeField]: mode }))}
                            className={`w-full p-2.5 rounded-xs border text-left cursor-pointer font-semibold ${
                              accessories[modeField] === mode
                                ? 'bg-blue-50/80 border-[#00478D] text-[#00478D]'
                                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}

                        {accessories[modeField] === 'c_rail_stf' && (
                          <label className="block pt-2 space-y-1">
                            <span className="font-semibold text-slate-600 block">
                              {isVi ? `Số lượng kẹp STF (C-Rail hữu dụng: ${Math.max(15, calc.innerWidthMm - 8)} mm)` : 'STF Clamp quantity'}
                            </span>
                            <input
                              type="number"
                              min={1}
                              max={20}
                              value={accessories[countField]}
                              onChange={(e) => setAccessories((p) => ({ ...p, [countField]: Math.max(1, Number(e.target.value) || 1) }))}
                              className="w-32 h-10 px-2.5 rounded-xs border border-slate-300 font-mono"
                            />
                          </label>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 9: ACCESSORIES & GUIDE CHANNEL VAW */}
              {currentStep === 9 && (
                <div className="space-y-5">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="font-display font-bold text-lg text-slate-900 uppercase">
                      {isVi ? 'Bước 9: Phụ Kiện & Máng Dẫn Hướng Hành Trình Dài (Guide Channel VAW)' : 'Step 9: Accessories & Guide Channel VAW'}
                    </h2>
                  </div>

                  {!currentSeries.supportsGuideChannel ? (
                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-xs text-xs text-slate-700 flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-slate-900 block">
                          {isVi
                            ? `Máng dẫn hướng VAW không áp dụng cho dòng nhỏ ${currentSeries.name}`
                            : `Guide Channel VAW is not available for compact series ${currentSeries.name}`}
                        </strong>
                        <span>
                          {isVi
                            ? 'Máng VAW chỉ áp dụng cho các dòng xích có chiều cao trong HI ≥ 25 mm và hỗ trợ trượt hành trình dài (như MP 420, MP 560, MP 800).'
                            : 'Guide channels apply to series with HI ≥ 25 mm supporting gliding travel.'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 text-xs">
                      <label className="flex items-center gap-2.5 p-3.5 rounded-xs border border-slate-200 bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={accessories.guideChannelEnabled}
                          onChange={(e) => setAccessories((p) => ({ ...p, guideChannelEnabled: e.target.checked }))}
                          className="w-4 h-4 accent-[#00478D]"
                        />
                        <div>
                          <div className="font-bold text-slate-900">
                            {isVi
                              ? `Bổ sung Máng dẫn hướng VAW cho ${currentSeries.name} (BA ${calc.outerWidthMm} mm)`
                              : `Include Guide Channel VAW for ${currentSeries.name}`}
                          </div>
                          <div className="text-[11px] text-slate-600">
                            {isVi
                              ? 'Bắt buộc cho hành trình trượt > 3m giúp dẫn hướng thẳng hàng và giảm mài mòn (tự động kèm guốc trượt GS nếu sẵn kho).'
                              : 'Recommended for gliding travel > 3m to prevent lateral drift and wear.'}
                          </div>
                        </div>
                      </label>

                      {accessories.guideChannelEnabled && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setAccessories((p) => ({ ...p, guideChannelMaterial: 'aluminum' }))}
                            className={`p-3.5 rounded-xs border text-left cursor-pointer ${
                              accessories.guideChannelMaterial === 'aluminum'
                                ? 'bg-blue-50/80 border-[#00478D] ring-1 ring-[#00478D]'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="font-bold text-slate-900">{isVi ? 'Nhôm định hình Anodized (VAW Alu)' : 'Aluminum VAW'}</div>
                            <div className="text-[11px] text-slate-600 mt-0.5">{isVi ? 'Nhẹ, kinh tế, lắp ghép nhanh trong nhà xưởng' : 'Lightweight, modular indoor standard'}</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAccessories((p) => ({ ...p, guideChannelMaterial: 'stainless_v2a' }))}
                            className={`p-3.5 rounded-xs border text-left cursor-pointer ${
                              accessories.guideChannelMaterial === 'stainless_v2a'
                                ? 'bg-blue-50/80 border-[#00478D] ring-1 ring-[#00478D]'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="font-bold text-slate-900">{isVi ? 'Thép không gỉ Inox V2A (VAW Stainless)' : 'Stainless Steel V2A'}</div>
                            <div className="text-[11px] text-slate-600 mt-0.5">{isVi ? 'Chống ăn mòn, thực phẩm, ngoài trời, môi trường khắc nghiệt' : 'Corrosion-resistant heavy environments'}</div>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 10: RESULT, DRAWINGS, BOM & EXPORTS */}
              {currentStep === 10 && (
                <div className="space-y-6">
                  {/* Top Result OrderKey & Primary Conversion CTA */}
                  <div className="bg-slate-900 text-white rounded-xs p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {isVi ? 'Kết quả cấu hình & Mã đặt hàng chuẩn' : 'Configuration Result & OrderKey'}
                        </span>
                        {currentWarehouse?.inStock && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-bold">
                            <PackageCheck className="w-3.5 h-3.5" /> {isVi ? 'Sẵn kho Hà Nội' : 'In Stock Hanoi'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <code className="text-xl sm:text-2xl font-mono font-bold tracking-wider">{calc.orderKey}</code>
                        <button
                          type="button"
                          onClick={handleCopyOrderKey}
                          className="h-8 px-2.5 rounded-xs bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          {copiedOrderKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedOrderKey ? (isVi ? 'Đã chép' : 'Copied') : 'Copy'}</span>
                        </button>
                      </div>
                      <div className="text-xs font-mono text-slate-300">{calc.projectTitle}</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAddBomToQuoteCart}
                        className="h-11 px-4 rounded-xs bg-[#C8102E] hover:bg-[#A60D26] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>{isVi ? 'Đưa toàn bộ BOM vào Giỏ Báo Giá' : 'Add Full BOM to Quote Cart'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPrintModal(true)}
                        className="h-11 px-4 rounded-xs bg-[#00478D] hover:bg-[#005EB8] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                        <span>{isVi ? 'Xuất PDF Kỹ Thuật' : 'PDF Datasheet'}</span>
                      </button>
                      <a
                        href={calc.cadenasUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-11 px-3.5 rounded-xs border border-slate-600 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <span>3D CADENAS STEP</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* 2D Kinematic Stroke Envelope */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      {isVi ? '1. Sơ Đồ Hình Học Hành Trình & Thông Số Lắp Đặt 2D' : '1. 2D Installation Envelope & Kinematics'}
                    </h3>
                    <ChainStrokeDiagram2D
                      calc={calc}
                      application={application}
                      posPercent={posPercent}
                      onPosPercentChange={setPosPercent}
                      locale={locale}
                    />
                  </div>

                  {/* Auto-Generated Energy Chain BOM */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        {isVi ? '2. Bảng Bóc Tách Vật Tư Xích & Phụ Kiện (Chain BOM)' : '2. Energy Chain Bill of Materials (BOM)'}
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleExportBomCsv('chain')}
                          className="h-9 px-3 rounded-xs border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5 text-[#00478D]" /> CSV Chain BOM
                        </button>
                        {bomData.cableBom.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleExportBomCsv('cable')}
                            className="h-9 px-3 rounded-xs border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 text-[#00478D]" /> CSV Cable BOM
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-xs">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-700">
                            <th className="p-2.5">Pos</th>
                            <th className="p-2.5">{isVi ? 'Mã Part / SKU' : 'Part No'}</th>
                            <th className="p-2.5">{isVi ? 'Hạng mục & Quy cách' : 'Description'}</th>
                            <th className="p-2.5 text-right">{isVi ? 'SL' : 'Qty'}</th>
                            <th className="p-2.5 text-right">{isVi ? 'KL (kg)' : 'Weight'}</th>
                            <th className="p-2.5 text-right">{isVi ? 'Trạng thái kho' : 'Stock Status'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                          {bomData.chainBom.map((line) => (
                            <tr key={`${line.pos}-${line.partNo}`} className="bg-white hover:bg-slate-50">
                              <td className="p-2.5 text-slate-600">{line.pos}</td>
                              <td className="p-2.5 font-bold text-[#00478D]">{line.partNo}</td>
                              <td className="p-2.5 font-sans">
                                <div className="font-bold text-slate-900">{line.name}</div>
                                <div className="text-[11px] text-slate-600">{line.spec}</div>
                              </td>
                              <td className="p-2.5 text-right font-bold">
                                {line.quantity} {line.unit}
                              </td>
                              <td className="p-2.5 text-right">{line.totalWeightKg.toFixed(3)}</td>
                              <td className="p-2.5 text-right font-sans">
                                {line.inStockHanoi ? (
                                  <span className="inline-block px-1.5 py-0.5 rounded-xs bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                                    {isVi ? 'Sẵn kho Hà Nội' : 'In Stock HN'}
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.5 rounded-xs bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                    {isVi ? 'Đặt hàng Đức' : 'Order DE'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 p-3 rounded-xs text-xs font-mono">
                      <span>
                        {isVi ? 'Tổng khối lượng hệ thống (xích + phụ kiện + cáp)' : 'Total mass'}:{' '}
                        <strong className="text-slate-900">{bomData.totalWeightKg.toFixed(3)} kg</strong>
                      </span>
                      <span className="font-sans text-slate-600">
                        {isVi ? 'Liên hệ T&T Vina hoặc bấm Đưa vào Giỏ để nhận báo giá B2B (15-30 phút).' : 'Add BOM to Quote Cart for B2B pricing.'}
                      </span>
                    </div>
                  </div>

                  {/* Optional Project Notes for PDF */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-100">
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">{isVi ? 'Tên công ty / Nhà máy (ghi trên PDF)' : 'Company (for PDF)'}</span>
                      <input
                        type="text"
                        value={customerCompany}
                        onChange={(e) => setCustomerCompany(e.target.value)}
                        placeholder="VD: Công ty TNHH Cơ khí ABC"
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">{isVi ? 'Kỹ sư phụ trách / SĐT' : 'Engineer / Phone'}</span>
                      <input
                        type="text"
                        value={customerContact}
                        onChange={(e) => setCustomerContact(e.target.value)}
                        placeholder="VD: Anh Minh - 09xx..."
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-600 block">{isVi ? 'Ghi chú dự án / Mã máy' : 'Project Notes'}</span>
                      <input
                        type="text"
                        value={projectNotes}
                        onChange={(e) => setProjectNotes(e.target.value)}
                        placeholder="VD: Trục X máy CNC gantry 2.4m"
                        className="w-full h-10 px-2.5 rounded-xs border border-slate-300"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* BOTTOM WIZARD NAVIGATION BAR */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  disabled={currentStep <= 1}
                  onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
                  className="h-11 px-4 rounded-xs border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-bold uppercase text-slate-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isVi ? 'Bước trước' : 'Previous'}</span>
                </button>

                <span className="text-xs font-mono font-semibold text-slate-600">
                  {isVi ? `Bước ${currentStep} / 10` : `Step ${currentStep} / 10`}
                </span>

                {currentStep < 10 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((s) => Math.min(10, s + 1))}
                    className="h-11 px-5 rounded-xs bg-[#00478D] hover:bg-[#003B75] text-white text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{isVi ? 'Bước tiếp theo' : 'Next step'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('cart')}
                    className="h-11 px-5 rounded-xs bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{isVi ? 'Đi tới Giỏ Báo Giá B2B' : 'Go to B2B Quote Cart'}</span>
                  </button>
                )}
              </div>
            </div>
          </>
        )}

        {/* VIETNAM B2B TECHNICAL SEO REFERENCE BLOCK */}
        <section className="bg-white border border-slate-200 rounded-xs p-5 space-y-4">
          <h2 className="font-display font-bold text-base uppercase text-slate-900">
            {isVi
              ? 'Tiêu Chuẩn Kỹ Thuật Chọn Xích Nhựa Luồn Dây Điện & Xích Nhựa Dẫn Cáp Murrplastik Đức'
              : 'Murrplastik Germany Energy Chain Engineering Selection Guidelines'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600 leading-relaxed">
            <div className="space-y-1.5">
              <h3 className="font-bold text-slate-900">{isVi ? '1. Công thức tính chiều dài xích nhựa (LK)' : '1. Chain Length Formula (LK)'}</h3>
              <p>
                {isVi
                  ? 'Với điểm cố định đặt giữa hành trình (E = 0): LK = L/2 + π×R + 2×T, làm tròn lên bội số bước mắt T. Tổng chiều dài gồm 2 đầu nối KA là LK + KA.'
                  : 'For center-mounted fixed point (E = 0): LK = L/2 + π×R + 2×T, rounded up to integer pitch T.'}
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-slate-900">{isVi ? '2. Quy tắc điền đầy & chống nhiễu (DIN / EFK)' : '2. Fill Ratio & Separation Rules'}</h3>
              <p>
                {isVi
                  ? 'Tổng tiết diện cáp/ống không vượt quá 60% diện tích khoang BI × HI; chừa khoảng hở tối thiểu 10% đường kính cáp và ngăn riêng cáp động lực với cáp tín hiệu bằng vách đứng TR.'
                  : 'Keep total cable fill below 60% of BI × HI with ≥ 10% clearance and vertical TR separators between power and signal lines.'}
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-slate-900">{isVi ? '3. Hàng sẵn kho Hà Nội & Tư vấn B2B' : '3. Hanoi Warehouse Stock & B2B Support'}</h3>
              <p>
                {isVi
                  ? 'T&T Vina phân phối chính hãng Murrplastik (Đức), sẵn kho Hà Nội các mã EVOCHAIN MAX MP 420 / MP 560 / MP 800, má xích SG, thanh ngang RS, vách ngăn TR/RTT, đầu nối KA và guốc trượt GS.'
                  : 'T&T Vina stocks EVOCHAIN MAX MP 420 / 560 / 800 side plates, crossbars, separators, and brackets in Hanoi for 24h dispatch.'}
              </p>
            </div>
          </div>

          <RelatedConfiguratorsBar current="mp-chain-configurator" onNavigate={onNavigate} />
        </section>
      </div>

      {/* PRINT / A4 PDF MODAL */}
      <ChainPrintReport
        open={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        calc={calc}
        application={application}
        cables={cables}
        crossSection={crossSection}
        chainBom={bomData.chainBom}
        cableBom={bomData.cableBom}
        totalWeightKg={bomData.totalWeightKg}
        estimatedStockSubtotalVnd={bomData.estimatedStockSubtotalVnd}
        hideCustomerInfo={hideCustomerInfo}
        onToggleHideCustomerInfo={setHideCustomerInfo}
        customerCompany={customerCompany}
        customerContact={customerContact}
        projectNotes={projectNotes}
        locale={locale}
      />
    </div>
  );
}
