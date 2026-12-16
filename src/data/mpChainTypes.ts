import { Product } from '../types';

export type CableType = 'electric' | 'hydraulic' | 'pneumatic' | 'misc';

export interface ChainVariantRule {
  code: string;
  label: string;
  innerWidths: number[];
  radii: number[];
  stayVariants: string[];
  materials: string[];
}

export interface ChainSeriesSpec {
  code: string;
  name: string;
  displayLabel: string;
  family: string;
  orderKeyComboCount: number;
  pitchMm: number;
  hiMm: number;
  hgMm: number;
  installHeightMinMm: number;
  installHeightMaxMm: number;
  minBiMm: number;
  maxBiMm: number;
  minBaMm: number;
  maxBaMm: number;
  baOffsetMm: number;
  minRadiusMm: number;
  maxRadiusMm: number;
  maxLoadKgM: number;
  selfWeightKgM: number;
  maxSelfSupportingM: number;
  maxGlidingM: number;
  safetyMarginSvMm: number;
  bracketLengthKaMm: number;
  hasOpenStay: boolean;
  hasClosedLid: boolean;
  hasAluminumStay: boolean;
  supportsGliding: boolean;
  supportsGuideChannel: boolean;
  maxSpeedSelfMps: number;
  maxAccelSelfMps2: number;
  maxSpeedGlideMps: number;
  maxAccelGlideMps2: number;
  innerWidths: number[];
  radii: number[];
  variants: ChainVariantRule[];
  stayVariantLabels: Record<string, string>;
  materialLabels: Record<string, string>;
  supportedMaterials: ChainMaterialCode[];
  cadenasTyp: string;
  murrplastikUrl: string | null;
}

export interface CablePreset {
  id: string;
  articleNo: string;
  brand: string;
  name: string;
  type: CableType;
  diameterMm: number;
  minBendRadiusMm: number;
  weightKgM: number;
  copperKgM: number;
  color: string;
}

export interface MpChainCatalog {
  schemaVersion: string;
  generatedAt: string;
  source: string;
  totalSeries: number;
  totalOrderKeyCombinations: number;
  series: ChainSeriesSpec[];
  cablePresets: CablePreset[];
}

export type LengthInputMode = 'travel_horizontal' | 'travel_vertical' | 'direct_mm' | 'direct_links';
export type FixedPointMode = 'center' | 'eccentric' | 'end';
export type InstallationMode =
  | 'horizontal_self_supporting'
  | 'horizontal_gliding'
  | 'horizontal_supported'
  | 'side_unsupported'
  | 'side_supported'
  | 'vertical_hanging'
  | 'vertical_standing';

export type ChainMaterialCode = 'PA' | 'ESD' | 'UL94/V0' | 'PP';
export type LidConstruction = 'any' | 'open_stay' | 'closed_lid';
export type StayMaterialFilter = 'any' | 'plastic' | 'aluminum';
export type AssemblyOption = 'meter_pieces' | 'in_length' | 'complete_mounted';
export type PackagingOption = 'any' | 'package' | 'pallet' | 'box_5m' | 'drum';
export type SeparatorInstallMode = 'mounted_per_stay' | 'unmounted_per_stay' | 'unmounted_total';
export type BracketMode = 'none' | 'ka_down' | 'ka_up';
export type StrainReliefMode = 'none' | 'c_rail_stf' | 'zls_full' | 'zls_separate';

export interface ApplicationParams {
  lengthMode: LengthInputMode;
  travelMm: number;
  directLengthMm: number;
  directLinks: number;
  fixedPointMode: FixedPointMode;
  fixedPointOffsetMm: number;
  speedMps: number;
  accelMps2: number;
  lateralAccelMps2: number;
  minTempC: number;
  maxTempC: number;
  shortTimeMaxTempC: number;
}

export interface CableSpecItem {
  id: string;
  articleNo: string;
  name: string;
  type: CableType;
  diameterMm: number;
  minBendRadiusMm: number;
  weightKgM: number;
  copperKgM: number;
  quantity: number;
  overhangMovingM: number;
  overhangFixedM: number;
  labelMoving: string;
  labelFixed: string;
  color: string;
}

export interface CableAggregate {
  totalCount: number;
  sumDiameterMm: number;
  maxDiameterMm: number;
  totalWeightKgM: number;
  totalCopperKgM: number;
  minBendRadiusMm: number;
  minRequiredHiMm: number;
  estimatedMinBiMm: number;
  totalAreaMm2: number;
}

export interface EnvironmentFilters {
  installationMode: InstallationMode;
  lowNoise: boolean;
  outdoor: boolean;
  dustLight: boolean;
  heavyDirt: boolean;
  weldSplatter: boolean;
  lateralHolding: boolean;
  material: ChainMaterialCode;
}

export interface ConstructionFilters {
  lidType: LidConstruction;
  stayMaterial: StayMaterialFilter;
  minHiMm: number | null;
  maxHiMm: number | null;
  maxBaMm: number | null;
  maxInstallHeightMm: number | null;
  familyFilter: string;
  inStockOnly: boolean;
}

export interface CrossSectionCableNode {
  instanceId: string;
  cableId: string;
  label: string;
  diameterMm: number;
  color: string;
  xMm: number;
  yMm: number;
}

export interface CrossSectionSeparator {
  id: string;
  model: string;
  xMm: number;
  thicknessMm: number;
}

export interface CrossSectionShelf {
  id: string;
  model: string;
  xStartMm: number;
  xEndMm: number;
  yMm: number;
  thicknessMm: number;
}

export interface CrossSectionState {
  cables: CrossSectionCableNode[];
  separators: CrossSectionSeparator[];
  shelves: CrossSectionShelf[];
  considerReserveSpace: boolean;
  autoAdjustShelves: boolean;
  separatorCadence: number; // default: every 2nd link
  separatorInstallMode: SeparatorInstallMode;
  confirmed: boolean;
}

export interface CrossSectionValidationIssue {
  id: string;
  severity: 'error' | 'warning';
  code: 'overlap' | 'wall_collision' | 'separator_collision' | 'shelf_collision' | 'fill_exceeded' | 'unplaced_cables' | 'imbalance';
  messageVi: string;
  messageEn: string;
  involvedIds: string[];
}

export interface CrossSectionValidation {
  valid: boolean;
  fillRatioPercent: number;
  centerOfGravityOffsetPercent: number;
  unplacedCount: number;
  collidingIds: string[];
  issues: CrossSectionValidationIssue[];
}

export interface ChainAccessoryConfig {
  bracketMoving: BracketMode;
  bracketFixed: BracketMode;
  bracketsSeparate: boolean;
  strainReliefMoving: StrainReliefMode;
  strainReliefFixed: StrainReliefMode;
  stfClampCountMoving: number;
  stfClampCountFixed: number;
  guideChannelEnabled: boolean;
  guideChannelMaterial: 'aluminum' | 'stainless_v2a';
}

export interface OrderKeySelection {
  seriesCode: string;
  variantCode: string;
  innerWidthMm: number;
  radiusMm: number;
  stayVariantCode: string;
  materialCode: string;
  lengthMm: number;
}

export type WorkloadLevel = 'low' | 'medium' | 'high' | 'exceeded';

export interface ChainCalculationResult {
  series: ChainSeriesSpec;
  variantCode: string;
  innerWidthMm: number;
  outerWidthMm: number;
  radiusMm: number;
  stayVariantCode: string;
  materialIndexCode: string;
  linkCount: number;
  chainLengthLkMm: number;
  totalLengthWithBracketsMm: number;
  installHeightHMm: number;
  installHeightWithSafetyHsvMm: number;
  movingEndHeightHmaMm: number;
  arcProjectionMlMm: number;
  cableLoadKgM: number;
  chainSelfWeightKgM: number;
  totalChainMassKg: number;
  workloadRatio: number;
  workloadLevel: WorkloadLevel;
  orderKey: string;
  projectTitle: string;
  cadenasUrl: string;
  warnings: string[];
}

export interface CandidateChainEvaluation {
  series: ChainSeriesSpec;
  qualifies: boolean;
  disqualifyReasons: string[];
  recommendedBiMm: number;
  recommendedRadiusMm: number;
  workloadLevel: WorkloadLevel;
  workloadRatio: number;
  isHanoiInStock: boolean;
  warehouseSummary?: WarehouseSeriesMatch;
}

export interface WarehousePartMatch {
  sku: string;
  name: string;
  stock: number;
  priceText: string;
  priceNumericVnd: number;
  unit: string;
  image: string;
  product: Product;
}

export interface WarehouseSeriesMatch {
  seriesCode: string;
  familyLabel: string;
  inStock: boolean;
  parentProduct?: Product;
  sidePlateInner?: WarehousePartMatch;
  sidePlateOuter?: WarehousePartMatch;
  crossbar?: WarehousePartMatch;
  separator?: WarehousePartMatch;
  shelfSupport?: WarehousePartMatch;
  bracketMale?: WarehousePartMatch;
  bracketFemale?: WarehousePartMatch;
  glideShoe?: WarehousePartMatch;
}

export interface ChainBomLine {
  pos: number;
  group: 'chain' | 'cable';
  partNo: string;
  name: string;
  spec: string;
  quantity: number;
  unit: string;
  unitWeightKg: number;
  totalWeightKg: number;
  inStockHanoi: boolean;
  stockQty?: number;
  unitPriceVnd?: number;
  lineTotalVnd?: number;
  productRef?: Product;
}

export interface SavedChainProject {
  format: 'protools-mp-chain-v1';
  savedAt: string;
  projectTitle: string;
  projectNotes: string;
  application: ApplicationParams;
  manualCableWeightKgM: number;
  manualMinRadiusMm: number;
  cables: CableSpecItem[];
  environment: EnvironmentFilters;
  construction: ConstructionFilters;
  selectedSeriesCode: string;
  selectedVariantCode: string;
  selectedBiMm: number;
  selectedRadiusMm: number;
  selectedStayVariantCode: string;
  selectedMaterialIndexCode: string;
  assemblyOption: AssemblyOption;
  packagingOption: PackagingOption;
  crossSection: CrossSectionState;
  accessories: ChainAccessoryConfig;
}
