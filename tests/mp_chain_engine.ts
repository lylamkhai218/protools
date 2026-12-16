import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  aggregateCables,
  autoPackCrossSection,
  buildOrderKey,
  calculateChainKinematics,
  generateChainBom,
  parseOrderKey,
  rankCandidateChains,
  sanitizeCsvCell,
  serializeRowsToCsv,
  validateCrossSection,
} from '../src/utils/mpChainEngine';
import {
  ApplicationParams,
  CableSpecItem,
  ChainAccessoryConfig,
  ConstructionFilters,
  CrossSectionState,
  EnvironmentFilters,
  MpChainCatalog,
} from '../src/data/mpChainTypes';
import { resolveWarehouseMatch } from '../src/data/mpChainWarehouseMap';

const catalogPath = path.resolve(process.cwd(), 'public', 'data', 'mp_chain_catalog.json');
const catalog: MpChainCatalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

console.log('Running Protools MP Chain Engineering Engine Tests...');

test('Catalog contains all 41 Murrplastik series and 21,704 OrderKey combinations', () => {
  assert.equal(catalog.totalSeries, 41);
  assert.equal(catalog.series.length, 41);
  assert.equal(catalog.totalOrderKeyCombinations, 21704);
  for (const s of catalog.series) {
    assert.ok(s.code.length === 4, `Code ${s.code} must be 4 digits`);
    assert.ok(s.pitchMm > 0 && s.hiMm > 0 && s.hgMm >= s.hiMm, `Geometry valid for ${s.name}`);
    assert.ok(s.innerWidths.length > 0 && s.radii.length > 0, `BI/R options present for ${s.name}`);
    assert.ok(s.variants.length > 0, `Variants present for ${s.name}`);
  }
});

test('Matches mympchain.com MP 20 benchmark case (0202 02 050 075 0 0 315)', () => {
  const mp20 = catalog.series.find((s) => s.code === '0202');
  assert.ok(mp20, 'MP 20 (0202) exists');

  const cables: CableSpecItem[] = [
    {
      id: 'c1',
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
      labelMoving: '',
      labelFixed: '',
      color: '#2563EB',
    },
    {
      id: 'c2',
      articleNo: 'CUSTOM-10',
      name: 'Control cable Ø10',
      type: 'electric',
      diameterMm: 10,
      minBendRadiusMm: 75,
      weightKgM: 0.1,
      copperKgM: 0.05,
      quantity: 1,
      overhangMovingM: 0.5,
      overhangFixedM: 0.5,
      labelMoving: '',
      labelFixed: '',
      color: '#EA580C',
    },
  ];

  const agg = aggregateCables(cables);
  assert.equal(agg.totalWeightKgM, 0.216);
  assert.equal(agg.minBendRadiusMm, 75);
  assert.equal(agg.minRequiredHiMm, 11);

  const app: ApplicationParams = {
    lengthMode: 'direct_links',
    travelMm: 400,
    directLengthMm: 315,
    directLinks: 9,
    fixedPointMode: 'center',
    fixedPointOffsetMm: 0,
    speedMps: 1,
    accelMps2: 2,
    lateralAccelMps2: 0,
    minTempC: 20,
    maxTempC: 20,
    shortTimeMaxTempC: 20,
  };
  const env: EnvironmentFilters = {
    installationMode: 'horizontal_self_supporting',
    lowNoise: false,
    outdoor: false,
    dustLight: false,
    heavyDirt: false,
    weldSplatter: false,
    lateralHolding: false,
    material: 'PA',
  };

  const calc = calculateChainKinematics({
    series: mp20!,
    application: app,
    environment: env,
    cableAggregate: agg,
    variantCode: '02',
    innerWidthMm: 50,
    radiusMm: 75,
    stayVariantCode: '0',
    materialIndexCode: '0',
  });

  assert.equal(calc.linkCount, 9);
  assert.equal(calc.chainLengthLkMm, 315);
  assert.equal(calc.totalLengthWithBracketsMm, 399);
  assert.equal(calc.installHeightHMm, 175);
  assert.equal(calc.installHeightWithSafetyHsvMm, 195);
  assert.equal(calc.movingEndHeightHmaMm, 150);
  assert.equal(calc.orderKey, '0202 02 050 075 0 0 315');
  assert.equal(calc.workloadLevel, 'low');

  // Verify separator count = ceil(9 / 2) * 1 = 5 pcs
  const cs: CrossSectionState = {
    cables: [],
    separators: [{ id: 'sep1', model: 'TR 20', xMm: 25, thicknessMm: 2 }],
    shelves: [],
    considerReserveSpace: true,
    autoAdjustShelves: false,
    separatorCadence: 2,
    separatorInstallMode: 'mounted_per_stay',
    confirmed: true,
  };
  const acc: ChainAccessoryConfig = {
    bracketMoving: 'ka_down',
    bracketFixed: 'ka_down',
    bracketsSeparate: false,
    strainReliefMoving: 'none',
    strainReliefFixed: 'none',
    stfClampCountMoving: 0,
    stfClampCountFixed: 0,
    guideChannelEnabled: false,
    guideChannelMaterial: 'aluminum',
  };
  const bom = generateChainBom({ calc, cables, crossSection: cs, accessories: acc, assemblyOption: 'complete_mounted' });
  const trLine = bom.chainBom.find((l) => l.name.includes('TR'));
  assert.ok(trLine, 'Separator line generated');
  assert.equal(trLine!.quantity, 5);
});

test('OrderKey round-trip build & parse works for spaced and compact formats', () => {
  const key = buildOrderKey({
    seriesCode: '0420',
    variantCode: '01',
    innerWidthMm: 100,
    radiusMm: 150,
    stayVariantCode: '0',
    materialCode: '0',
    lengthMm: 2016,
  });
  assert.equal(key, '0420 01 100 150 0 0 2016');
  const parsed = parseOrderKey(key);
  assert.ok(parsed);
  assert.equal(parsed!.seriesCode, '0420');
  assert.equal(parsed!.innerWidthMm, 100);
  assert.equal(parsed!.radiusMm, 150);
  assert.equal(parsed!.lengthMm, 2016);

  const parsedCompact = parseOrderKey('042001100150002016');
  assert.ok(parsedCompact);
  assert.equal(parsedCompact!.lengthMm, 2016);
});

test('Candidate chain ranking filters load/closed-lid limits and flags Hanoi warehouse stock', () => {
  const agg = aggregateCables([], 1.2, 100);
  const app: ApplicationParams = {
    lengthMode: 'travel_horizontal',
    travelMm: 2500,
    directLengthMm: 2000,
    directLinks: 30,
    fixedPointMode: 'center',
    fixedPointOffsetMm: 0,
    speedMps: 2,
    accelMps2: 5,
    lateralAccelMps2: 0,
    minTempC: 20,
    maxTempC: 40,
    shortTimeMaxTempC: 50,
  };
  const env: EnvironmentFilters = {
    installationMode: 'horizontal_self_supporting',
    lowNoise: false,
    outdoor: false,
    dustLight: false,
    heavyDirt: false,
    weldSplatter: false,
    lateralHolding: false,
    material: 'PA',
  };
  const consClosed: ConstructionFilters = {
    lidType: 'closed_lid',
    stayMaterial: 'any',
    minHiMm: null,
    maxHiMm: null,
    maxBaMm: null,
    maxInstallHeightMm: null,
    familyFilter: 'all',
    inStockOnly: false,
  };

  const rankedClosed = rankCandidateChains(catalog.series, app, agg, env, consClosed);
  for (const r of rankedClosed.filter((x) => x.qualifies)) {
    assert.ok(r.series.hiMm <= 74, `Closed lid chain ${r.series.name} must satisfy HI <= 74mm`);
  }

  // Hanoi warehouse stock matches MP 420 / 560 / 800
  const m420 = resolveWarehouseMatch('0420', 'MP 420', 100, 150);
  assert.ok(m420?.inStock, 'MP 420 maps to Hanoi stock');
  assert.ok(m420?.sidePlateInner?.priceNumericVnd && m420.sidePlateInner.priceNumericVnd > 0, 'MP 420 has real VND price');
  const m560 = resolveWarehouseMatch('0560', 'MP 560', 150, 200);
  assert.ok(m560?.inStock && m560?.glideShoe, 'MP 560 maps to Hanoi stock including GS 560 glide shoe');
  const m800 = resolveWarehouseMatch('0800', 'MP 800');
  assert.ok(m800?.inStock, 'MP 800 maps to Hanoi stock');
});

test('2D cross-section auto-pack and collision detection work accurately', () => {
  const cables: CableSpecItem[] = [
    {
      id: 'k1',
      articleNo: 'A1',
      name: 'Power Ø16',
      type: 'electric',
      diameterMm: 16,
      minBendRadiusMm: 120,
      weightKgM: 0.4,
      copperKgM: 0.2,
      quantity: 2,
      overhangMovingM: 0.5,
      overhangFixedM: 0.5,
      labelMoving: '',
      labelFixed: '',
      color: '#DC2626',
    },
    {
      id: 'k2',
      articleNo: 'A2',
      name: 'Signal Ø8',
      type: 'electric',
      diameterMm: 8,
      minBendRadiusMm: 60,
      weightKgM: 0.08,
      copperKgM: 0.04,
      quantity: 2,
      overhangMovingM: 0.5,
      overhangFixedM: 0.5,
      labelMoving: '',
      labelFixed: '',
      color: '#2563EB',
    },
  ];
  const seps = [{ id: 's1', model: 'TR 420', xMm: 50, thicknessMm: 3 }];
  const packed = autoPackCrossSection(cables, 100, 42, seps, true);
  assert.equal(packed.length, 4);

  const validCheck = validateCrossSection(
    {
      cables: packed,
      separators: seps,
      shelves: [],
      considerReserveSpace: true,
      autoAdjustShelves: false,
      separatorCadence: 2,
      separatorInstallMode: 'mounted_per_stay',
      confirmed: true,
    },
    cables,
    100,
    42
  );
  assert.equal(validCheck.valid, true, `Auto-packed cavity should be collision-free, got: ${JSON.stringify(validCheck.issues)}`);

  // Force an overlap collision and verify detection
  const overlapping = [
    { ...packed[0], xMm: 20, yMm: 20 },
    { ...packed[1], xMm: 22, yMm: 20 },
  ];
  const badCheck = validateCrossSection(
    {
      cables: overlapping,
      separators: seps,
      shelves: [],
      considerReserveSpace: true,
      autoAdjustShelves: false,
      separatorCadence: 2,
      separatorInstallMode: 'mounted_per_stay',
      confirmed: false,
    },
    cables,
    100,
    42
  );
  assert.equal(badCheck.valid, false);
  assert.ok(badCheck.issues.some((i) => i.code === 'overlap'));
});

test('CSV export neutralizes Excel formula injection', () => {
  assert.equal(sanitizeCsvCell('=CMD|"/C calc"!A0'), `"'=CMD|""/C calc""!A0"`);
  assert.equal(sanitizeCsvCell('+SUM(A1:A2)'), `'+SUM(A1:A2)`);
  assert.equal(sanitizeCsvCell('-100'), `'-100`);
  assert.equal(sanitizeCsvCell('@HYPERLINK("x")'), `"'@HYPERLINK(""x"")"`);
  const csv = serializeRowsToCsv(['Pos', 'Note'], [[10, '=1+1']]);
  assert.ok(csv.startsWith('\uFEFFPos,Note\r\n10,\'=1+1'));
});

console.log(`ALL ${passed} MP CHAIN ENGINE TESTS PASSED.`);
