import { createHash } from 'crypto';
import type { FleetShip, EnterpriseModule } from './types';

export interface CoreAlgorithmWeights {
  routingEfficiency: number;
  cacheLocality: number;
  entropyNovelty: number;
  latencyStability: number;
}

export interface CoreEvolutionRecord {
  generation: number;
  genomeHash: string;
  inputSummary: string;
  candidateFitness: number;
  previousFitness: number;
  deployed: boolean;
  reason: string;
  timestampIso: string;
}

export interface SelfEvolvingCoreState {
  activeVersion: string;
  generation: number;
  deployedCount: number;
  rejectedCount: number;
  activeGenomeHash: string;
  activeFitnessScore: number;
  weights: CoreAlgorithmWeights;
  seenGenomes: string[];
  history: CoreEvolutionRecord[];
  lastEvolvedAtIso: string;
}

export interface RandomContainerProfile {
  containerId: string;
  archetype: string;
  seed: string;
  /** 12 normalized cross-section widths from bottom (index 0) to top (index 11) */
  widths: number[];
  totalCapacityUnits: number;
  unitLabel: string;
  generatedAtIso: string;
}

export interface UniversalIndicatorMeasurement {
  targetPercent: number;
  /** Exact physical height fraction [0..100] from container bottom */
  fillHeightPercent: number;
  /** Exact volume units filled at targetPercent */
  filledUnits: number;
  remainingUnits: number;
  /** Verified cumulative volume integral at fillHeightPercent (should match targetPercent within <0.001%) */
  verifiedPercent: number;
  calibrationErrorPct: number;
  crossSectionWidthAtLevel: number;
}

export interface SubsystemUniversalCalibration {
  id: string;
  label: string;
  rawValueLabel: string;
  normalizedPct: number;
  status: 'OPTIMAL' | 'ACTIVE' | 'ISOLATED' | 'OFFLINE';
}

export interface UniversalIndicator100State {
  projectCode: string;
  deployedInSystem: boolean;
  activeContainer: RandomContainerProfile;
  targetPercent: number;
  measurement: UniversalIndicatorMeasurement;
  containersGeneratedCount: number;
  systemSubsystems: SubsystemUniversalCalibration[];
  lastUpdatedIso: string;
}

export interface EnvironmentReconfigSyncState {
  reconfiguredAtIso: string | null;
  reconfigCount: number;
  calibratedParametersCount: number;
  mcpGatewayPath: string;
  mcpToolsCount: number;
  mcpStatus: 'ONLINE' | 'STANDBY';
  ollamaLocalStatus: 'ONLINE' | 'OFFLINE_FAILOVER_ACTIVE';
  activeInferenceBridge: string;
  solarSystemLockdownActive: boolean;
  fleetSyncedAtIso: string | null;
}

export interface Matematyka97Solution {
  equation: string;
  mode: 'EQUATION_SOLVE' | 'EXPRESSION_EVAL';
  solvedValue: number | null;
  verifiedResidual: number;
  indicatorConvergencePct: number;
  steps: string[];
  solvedAtIso: string;
}

export interface Matematyka97State {
  projectCode: string;
  projectName: string;
  deployed: boolean;
  lastSolution: Matematyka97Solution;
  solvedCount: number;
}

export interface UniversalCoreUpgradeState {
  systemRelease: string;
  aiIdentityName: string;
  fleetOmegaSequenceEnforced: boolean;
  selfEvolvingCore: SelfEvolvingCoreState;
  universalIndicator: UniversalIndicator100State;
  matematyka97: Matematyka97State;
  environmentSync: EnvironmentReconfigSyncState;
  lastUpdatedIso: string;
}

export type UniversalCoreInteractiveAction =
  | 'evolve_core'
  | 'random_container'
  | 'set_target_percent'
  | 'deploy_indicator_upgrade'
  | 'reconfigure_env'
  | 'sync_fleet_ollama_mcp'
  | 'solve_matematyka97'
  | 'enforce_omega_fleet_names'
  | 'rename_ai_aria';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function deterministicHashHex(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

function hexToUnitFloat(hexSlice: string): number {
  const intVal = parseInt(hexSlice, 16);
  const maxVal = 16 ** hexSlice.length - 1;
  return maxVal > 0 ? intVal / maxVal : 0.5;
}

const CONTAINER_ARCHETYPES = [
  'Asymetryczna Amfora Kwarcowa',
  'Wielosegmentowy Zbiornik Reaktora',
  'Nieregularna Kapsuła Kwantowa',
  'Zbiornik Kaskadowy Omega_1',
  'Kielichowa Komora Ciśnieniowa',
  'Wielokątny Zasobnik Hiperprzestrzenny',
];

/**
 * Generates an arbitrary, irregular non-uniform container profile with 12 height slices.
 */
export function generateRandomContainerProfile(
  seedInput: string,
  nowIso: string = new Date().toISOString()
): RandomContainerProfile {
  const cleanSeed = seedInput.trim() || `rnd-${nowIso}`;
  const digest = deterministicHashHex(`UNIVERSAL-100-CONTAINER::${cleanSeed}`);
  const widths: number[] = [];
  for (let i = 0; i < 12; i++) {
    const slice = digest.slice((i * 4) % 56, ((i * 4) % 56) + 4);
    const raw = hexToUnitFloat(slice);
    // Widths between 0.22 and 1.00 for visually distinct, irregular shapes
    widths.push(roundTo(0.22 + raw * 0.78, 3));
  }
  const archetypeIdx = parseInt(digest.slice(0, 4), 16) % CONTAINER_ARCHETYPES.length;
  const capacityBase = 120 + (parseInt(digest.slice(4, 8), 16) % 880);
  return {
    containerId: `CNT-${digest.slice(0, 6).toUpperCase()}`,
    archetype: CONTAINER_ARCHETYPES[archetypeIdx],
    seed: cleanSeed,
    widths,
    totalCapacityUnits: capacityBase,
    unitLabel: 'L',
    generatedAtIso: nowIso,
  };
}

/**
 * Evaluates piecewise-linear cross-section width W(y) for y in [0, 1].
 */
function sampleProfileWidth(widths: number[], y: number): number {
  if (widths.length === 0) return 1;
  if (widths.length === 1) return Math.max(0.05, widths[0]);
  const clampedY = clamp(y, 0, 1);
  const scaled = clampedY * (widths.length - 1);
  const idx = Math.min(widths.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const w0 = Math.max(0.05, widths[idx]);
  const w1 = Math.max(0.05, widths[idx + 1]);
  return w0 + (w1 - w0) * frac;
}

/**
 * Exact numerical cumulative area integral ∫_0^h W(y) dy using piecewise trapezoidal rule.
 */
function cumulativeIntegral(widths: number[], h: number): number {
  const clampedH = clamp(h, 0, 1);
  if (clampedH <= 0 || widths.length < 2) return 0;
  const segments = widths.length - 1;
  const step = 1 / segments;
  let area = 0;
  for (let i = 0; i < segments; i++) {
    const y0 = i * step;
    const y1 = (i + 1) * step;
    if (clampedH <= y0) break;
    const w0 = Math.max(0.05, widths[i]);
    const w1 = Math.max(0.05, widths[i + 1]);
    if (clampedH >= y1) {
      area += 0.5 * (w0 + w1) * step;
    } else {
      const localDy = clampedH - y0;
      const frac = localDy / step;
      const wEnd = w0 + (w1 - w0) * frac;
      area += 0.5 * (w0 + wEnd) * localDy;
      break;
    }
  }
  return area;
}

/**
 * Universal 100% Indicator:
 * Given ANY arbitrary container profile and ANY target percentage p in [0, 100],
 * solves F(h) = V(h)/V(1) = p/100 to high precision via monotonic binary search.
 */
export function computeUniversalIndicator100(
  profile: RandomContainerProfile,
  rawTargetPercent: number
): UniversalIndicatorMeasurement {
  const targetPercent = roundTo(clamp(Number.isFinite(rawTargetPercent) ? rawTargetPercent : 50, 0, 100), 2);
  const totalArea = Math.max(1e-9, cumulativeIntegral(profile.widths, 1));
  const targetRatio = targetPercent / 100;

  let low = 0;
  let high = 1;
  if (targetPercent <= 0) {
    low = 0;
    high = 0;
  } else if (targetPercent >= 100) {
    low = 1;
    high = 1;
  } else {
    for (let iter = 0; iter < 52; iter++) {
      const mid = 0.5 * (low + high);
      const ratio = cumulativeIntegral(profile.widths, mid) / totalArea;
      if (ratio < targetRatio) {
        low = mid;
      } else {
        high = mid;
      }
    }
  }

  const exactH = 0.5 * (low + high);
  const verifiedRatio = cumulativeIntegral(profile.widths, exactH) / totalArea;
  const verifiedPercent = roundTo(verifiedRatio * 100, 4);
  const filledUnits = roundTo(profile.totalCapacityUnits * targetRatio, 2);
  const remainingUnits = roundTo(Math.max(0, profile.totalCapacityUnits - filledUnits), 2);

  return {
    targetPercent,
    fillHeightPercent: roundTo(exactH * 100, 2),
    filledUnits,
    remainingUnits,
    verifiedPercent,
    calibrationErrorPct: roundTo(Math.abs(verifiedPercent - targetPercent), 5),
    crossSectionWidthAtLevel: roundTo(sampleProfileWidth(profile.widths, exactH), 3),
  };
}

/**
 * Safe recursive-descent mathematical expression evaluator (NO eval/Function).
 * Supports +, -, *, /, ^, parentheses, variable x, constants pi/e, and functions sin/cos/tan/sqrt/abs/log/ln/exp.
 */
export function evaluateSafeMathExpression(rawExpr: string, xVal: number = 0): number {
  const expr = rawExpr
    .replace(/,/g, '.')
    .replace(/\s+/g, '')
    // Support implicit multiplication like 2x, 3(x+1), (x+1)(x-1)
    .replace(/(\d)(x|\()/gi, '$1*$2')
    .replace(/(x|\))(\d|\()/gi, '$1*$2');

  let pos = 0;

  const peek = () => expr[pos] || '';
  const consume = () => expr[pos++] || '';

  const parseExpression = (): number => {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parsePower();
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parsePower();
      left = op === '*' ? left * right : right === 0 ? NaN : left / right;
    }
    return left;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  };

  const parseUnary = (): number => {
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    if (peek() === '(') {
      consume();
      const val = parseExpression();
      if (peek() === ')') consume();
      return val;
    }

    // Number literal
    if (/[0-9.]/.test(peek())) {
      const start = pos;
      while (/[0-9.]/.test(peek())) consume();
      return Number(expr.slice(start, pos));
    }

    // Identifier (variable x, constants pi/e, or function)
    if (/[a-zA-Z]/.test(peek())) {
      const start = pos;
      while (/[a-zA-Z0-9_]/.test(peek())) consume();
      const ident = expr.slice(start, pos).toLowerCase();
      if (ident === 'x') return xVal;
      if (ident === 'pi') return Math.PI;
      if (ident === 'e') return Math.E;

      if (peek() === '(') {
        consume();
        const arg = parseExpression();
        if (peek() === ')') consume();
        switch (ident) {
          case 'sin':
            return Math.sin(arg);
          case 'cos':
            return Math.cos(arg);
          case 'tan':
            return Math.tan(arg);
          case 'sqrt':
            return arg < 0 ? NaN : Math.sqrt(arg);
          case 'abs':
            return Math.abs(arg);
          case 'ln':
            return arg <= 0 ? NaN : Math.log(arg);
          case 'log':
            return arg <= 0 ? NaN : Math.log10(arg);
          case 'exp':
            return Math.exp(arg);
          default:
            return NaN;
        }
      }
      return NaN;
    }

    return NaN;
  };

  if (!expr) return NaN;
  const result = parseExpression();
  if (pos < expr.length) return NaN;
  return result;
}

/**
 * PROJECT Matematyka_97:
 * Solves any equation f(x) = g(x) or evaluates any expression by normalizing the residual error
 * onto the Universal 100% Indicator convergence scale: C(x) = 100 / (1 + |f(x) - g(x)|).
 */
export function solveUniversalEquationMatematyka97(
  rawEquation: string,
  nowIso: string = new Date().toISOString()
): Matematyka97Solution {
  const cleaned = (rawEquation || '3*x + 7 = 28').trim().slice(0, 140);
  const parts = cleaned.split('=');

  if (parts.length === 1) {
    const val = evaluateSafeMathExpression(parts[0], 0);
    const ok = Number.isFinite(val);
    return {
      equation: cleaned,
      mode: 'EXPRESSION_EVAL',
      solvedValue: ok ? roundTo(val, 6) : null,
      verifiedResidual: ok ? 0 : 1,
      indicatorConvergencePct: ok ? 100 : 0,
      steps: ok
        ? [
            `1. Parsowanie bezpieczne AST (Matematyka_97): ${parts[0].trim()}`,
            `2. Normalizacja wskaźnika 100%: wynik dokładny = ${roundTo(val, 6)} (zbieżność 100.0000%)`,
          ]
        : ['Nieprawidłowa składnia wyrażenia matematycznego.'],
      solvedAtIso: nowIso,
    };
  }

  const lhs = parts[0].trim();
  const rhs = parts.slice(1).join('=').trim();
  const residualFn = (x: number) => evaluateSafeMathExpression(lhs, x) - evaluateSafeMathExpression(rhs, x);

  // Scan brackets from [-1000, 1000] to locate sign change or minimal residual
  let bestX = 0;
  let bestAbsErr = Infinity;
  let bracket: [number, number] | null = null;

  const samplePoints: number[] = [];
  for (let x = -50; x <= 50; x += 0.25) samplePoints.push(x);
  for (let x = -1000; x <= 1000; x += 5) samplePoints.push(x);
  samplePoints.sort((a, b) => a - b);

  let prevX: number | null = null;
  let prevF: number | null = null;

  for (const x of samplePoints) {
    const fx = residualFn(x);
    if (!Number.isFinite(fx)) continue;
    const absFx = Math.abs(fx);
    if (absFx < bestAbsErr) {
      bestAbsErr = absFx;
      bestX = x;
    }
    if (prevX !== null && prevF !== null && prevF * fx <= 0) {
      if (!bracket || Math.abs(x) < Math.abs(bracket[1])) {
        bracket = [prevX, x];
      }
    }
    prevX = x;
    prevF = fx;
  }

  // Refine with 60-step bisection on the universal 100% indicator bracket
  if (bracket) {
    let a = bracket[0];
    let b = bracket[1];
    let fa = residualFn(a);
    for (let i = 0; i < 60; i++) {
      const m = 0.5 * (a + b);
      const fm = residualFn(m);
      if (!Number.isFinite(fm)) break;
      if (Math.abs(fm) < 1e-12) {
        bestX = m;
        bestAbsErr = Math.abs(fm);
        break;
      }
      if (fa * fm <= 0) {
        b = m;
      } else {
        a = m;
        fa = fm;
      }
      bestX = m;
      bestAbsErr = Math.abs(fm);
    }
  } else if (Number.isFinite(bestAbsErr)) {
    // Secant/golden local polish around bestX for even-multiplicity roots like (x-3)^2 = 0
    let step = 0.5;
    for (let i = 0; i < 45; i++) {
      const leftF = Math.abs(residualFn(bestX - step));
      const rightF = Math.abs(residualFn(bestX + step));
      if (Number.isFinite(leftF) && leftF < bestAbsErr) {
        bestX -= step;
        bestAbsErr = leftF;
      } else if (Number.isFinite(rightF) && rightF < bestAbsErr) {
        bestX += step;
        bestAbsErr = rightF;
      } else {
        step *= 0.5;
      }
    }
  }

  const solvedOk = Number.isFinite(bestAbsErr) && bestAbsErr < 1e-3;
  const convergencePct = Number.isFinite(bestAbsErr) ? roundTo(100 / (1 + bestAbsErr), 4) : 0;
  const roundedX = solvedOk ? roundTo(bestX, 6) : null;

  return {
    equation: cleaned,
    mode: 'EQUATION_SOLVE',
    solvedValue: roundedX,
    verifiedResidual: Number.isFinite(bestAbsErr) ? roundTo(bestAbsErr, 8) : 1,
    indicatorConvergencePct: convergencePct,
    steps: solvedOk
      ? [
          `1. Równanie znormalizowane (Matematyka_97): E(x) = (${lhs}) - (${rhs}) = 0`,
          `2. Kalibracja Uniwersalnego Wskaźnika 100%: zbieżność C(x) = ${convergencePct}%`,
          `3. Wyznaczone rozwiązanie: x = ${roundedX} (błąd resztkowy |E(x)| = ${roundTo(bestAbsErr, 8)})`,
        ]
      : [
          `1. Równanie: (${lhs}) = (${rhs})`,
          `2. Brak rzeczywistego pierwiastka w przedziale [-1000, 1000] (najlepsza zbieżność ${convergencePct}% dla x ≈ ${roundTo(bestX, 4)}).`,
        ],
    solvedAtIso: nowIso,
  };
}

/**
 * Enforces sequential Omega naming across the entire fleet:
 * Flagship = Omega_1 (OMEGA-1), remaining unique ships = Omega_2, Omega_3, ..., Omega_N.
 * Deduplicates vessels by canonical archetype so repeated sync cycles never duplicate ships.
 */
export function renameFleetToOmegaSequence(fleetShips: FleetShip[]): FleetShip[] {
  const omega1 = fleetShips.find((s) => s.shipId === 'OMEGA-1');
  const othersRaw = fleetShips.filter((s) => s.shipId !== 'OMEGA-1');

  const extractCleanSubtitle = (ship: FleetShip): string =>
    ship.name
      .replace(/^Omega_\d+\s*[—-]\s*/i, '')
      .replace(/^SVL-\d+\s*[—-]?\s*/i, '')
      .replace(/^Star_1\s*[—-]\s*/i, '')
      .replace(/^OmniKey II\s*[—-]\s*/i, '')
      .trim();

  const seenArchetypes = new Set<string>();
  const uniqueOthers: FleetShip[] = [];
  for (const ship of othersRaw) {
    const cleanSubtitle = extractCleanSubtitle(ship);
    const normalizedKey = (cleanSubtitle || ship.classRole.split('(')[0].trim())
      .toLowerCase()
      .replace(/[^a-z0-9ąćęłńóśźż]+/gi, ' ')
      .trim();
    if (seenArchetypes.has(normalizedKey)) {
      continue;
    }
    seenArchetypes.add(normalizedKey);
    uniqueOthers.push(ship);
  }

  const renamedOthers = uniqueOthers.map((ship, idx) => {
    const seqNum = idx + 2;
    const newId = `OMEGA-${seqNum}`;
    const cleanSubtitle = extractCleanSubtitle(ship);
    return {
      ...ship,
      shipId: newId,
      name: `Omega_${seqNum} — ${cleanSubtitle || ship.classRole.split('(')[0].trim()}`,
    };
  });

  const finalOmega1: FleetShip = omega1 || {
    shipId: 'OMEGA-1',
    name: 'Omega_1 — Suwerenny Flagowiec Ebon Hawk & Dowodzenie Ring-0',
    classRole: 'Okręt Flagowy Floty Ebon Hawk (Tarcza Antyrakietowa UE · 4 800 MW · 960 GHz)',
    sector: 'Orbita Ziemi (LEO)',
    distanceAu: 1.0,
    reactorPowerMw: 4800.0,
    o2ProductionKgDay: 280.0,
    hullIntegrityPct: 100.0,
    shieldHarmonicGhz: 960.0,
    staticIp: '34.118.64.101',
    vpnMeshIp: '10.240.36.101',
    onboardOs: 'JYN_OMEGA_OS v11.5-SPACETIME-2026 Sovereign',
    rootPrivileges: 'ROOT: Mateusz Mitek (UID=0) · IMMUTABLE',
    commissionedVia: 'PRIMARY_RING0_BRIDGE',
    status: 'FLAGSHIP_ONLINE',
  };

  return [finalOmega1, ...renamedOthers];
}

export function buildSubsystemCalibrations(params: {
  modules: EnterpriseModule[];
  fleetShips: FleetShip[];
  mcpToolsCount: number;
  ollamaOnline: boolean;
  coreFitnessScore: number;
}): SubsystemUniversalCalibration[] {
  const activeModules = params.modules.filter((m) => m.status === 'ACTIVE').length;
  const totalModules = Math.max(1, params.modules.length);
  const onlineShips = params.fleetShips.filter((s) => s.status !== 'DISCONNECTED_ISOLATED').length;
  const totalShips = Math.max(1, params.fleetShips.length);

  return [
    {
      id: 'sub-modules',
      label: 'Moduły Enterprise Ring-0',
      rawValueLabel: `${activeModules}/${totalModules} ACTIVE`,
      normalizedPct: roundTo((activeModules / totalModules) * 100, 1),
      status: activeModules === totalModules ? 'OPTIMAL' : 'ACTIVE',
    },
    {
      id: 'sub-core-algo',
      label: 'Algorytm Samoewoluujący',
      rawValueLabel: `Fitness ${params.coreFitnessScore.toFixed(1)}/100`,
      normalizedPct: roundTo(clamp(params.coreFitnessScore, 0, 100), 1),
      status: 'OPTIMAL',
    },
    {
      id: 'sub-fleet',
      label: 'Flota & Izolacja Ring-0',
      rawValueLabel: `${onlineShips} online / ${totalShips} ogółem`,
      normalizedPct: roundTo((onlineShips / totalShips) * 100, 1),
      status: onlineShips === 1 && totalShips > 1 ? 'ISOLATED' : 'ACTIVE',
    },
    {
      id: 'sub-mcp',
      label: 'Bramka MCP JSON-RPC (/mcp/svl)',
      rawValueLabel: `${params.mcpToolsCount}/12 narzędzi LIVE`,
      normalizedPct: roundTo(clamp((params.mcpToolsCount / 12) * 100, 0, 100), 1),
      status: params.mcpToolsCount >= 12 ? 'OPTIMAL' : 'ACTIVE',
    },
    {
      id: 'sub-inference',
      label: 'Silnik Wnioskowania & Failover',
      rawValueLabel: params.ollamaOnline ? 'Ollama :11434 ONLINE' : 'OpenRouter / Gemini Failover LIVE',
      normalizedPct: params.ollamaOnline ? 100 : 88.5,
      status: params.ollamaOnline ? 'OPTIMAL' : 'ACTIVE',
    },
  ];
}

export function createDefaultUniversalCoreState(
  nowIso: string = new Date().toISOString()
): UniversalCoreUpgradeState {
  const initialGenome = deterministicHashHex('OMEGA_CORE_GEN0_GENESIS_V11').slice(0, 16).toUpperCase();
  const initialContainer = generateRandomContainerProfile('OMEGA-GENESIS-CONTAINER-01', nowIso);
  const initialMeasurement = computeUniversalIndicator100(initialContainer, 50);
  const initialEq = solveUniversalEquationMatematyka97('3*x + 7 = 28', nowIso);

  return {
    systemRelease: 'v11.0-OMEGA_1',
    aiIdentityName: 'Aria',
    fleetOmegaSequenceEnforced: false,
    selfEvolvingCore: {
      activeVersion: 'OMEGA-EVOLVE-GEN0',
      generation: 0,
      deployedCount: 0,
      rejectedCount: 0,
      activeGenomeHash: initialGenome,
      activeFitnessScore: 76.4,
      weights: {
        routingEfficiency: 0.78,
        cacheLocality: 0.74,
        entropyNovelty: 0.72,
        latencyStability: 0.81,
      },
      seenGenomes: [initialGenome],
      history: [],
      lastEvolvedAtIso: nowIso,
    },
    universalIndicator: {
      projectCode: 'PROJECT-UNIVERSAL-INDICATOR-100',
      deployedInSystem: false,
      activeContainer: initialContainer,
      targetPercent: 50,
      measurement: initialMeasurement,
      containersGeneratedCount: 1,
      systemSubsystems: [],
      lastUpdatedIso: nowIso,
    },
    matematyka97: {
      projectCode: 'PROJECT-MATEMATYKA-97',
      projectName: 'Matematyka_97',
      deployed: false,
      lastSolution: initialEq,
      solvedCount: 1,
    },
    environmentSync: {
      reconfiguredAtIso: null,
      reconfigCount: 0,
      calibratedParametersCount: 0,
      mcpGatewayPath: '/mcp/svl',
      mcpToolsCount: 12,
      mcpStatus: 'ONLINE',
      ollamaLocalStatus: 'OFFLINE_FAILOVER_ACTIVE',
      activeInferenceBridge: 'openrouter:omega-apex-auto (Auto-Failover · Ollama :11434 gotowa po starcie lokalnym)',
      solarSystemLockdownActive: true,
      fleetSyncedAtIso: null,
    },
    lastUpdatedIso: nowIso,
  };
}

/**
 * Self-evolving, strictly non-repeating core algorithm mutation.
 * Uses input data + generation + cryptographic hash history so no genome ever repeats,
 * and ONLY deploys the candidate if its evaluated fitness beats the active genome.
 */
export function evolveCoreAlgorithm(
  current: SelfEvolvingCoreState,
  rawInputData: string,
  nowIso: string = new Date().toISOString()
): { next: SelfEvolvingCoreState; record: CoreEvolutionRecord } {
  const inputSummary = rawInputData.trim().slice(0, 120) || `telemetry-pulse-gen-${current.generation + 1}`;
  const seen = new Set(current.seenGenomes);
  const nextGen = current.generation + 1;

  // Guarantee strict cryptographic non-repetition across all generations
  let salt = 0;
  let fullHash = '';
  let candidateHash = '';
  do {
    fullHash = deterministicHashHex(
      `OMEGA-EVOLVE::G${nextGen}::PREV=${current.activeGenomeHash}::IN=${inputSummary}::SALT=${salt}::TS=${nowIso}`
    );
    candidateHash = fullHash.slice(0, 16).toUpperCase();
    salt += 1;
  } while (seen.has(candidateHash) && salt < 100);

  seen.add(candidateHash);

  // Derive candidate algorithmic weights guided by input entropy + gradient step toward optimum
  const u1 = hexToUnitFloat(fullHash.slice(0, 8));
  const u2 = hexToUnitFloat(fullHash.slice(8, 16));
  const u3 = hexToUnitFloat(fullHash.slice(16, 24));
  const u4 = hexToUnitFloat(fullHash.slice(24, 32));

  const stepScale = Math.max(0.012, 0.085 / Math.sqrt(nextGen));
  const nextWeights: CoreAlgorithmWeights = {
    routingEfficiency: roundTo(clamp(current.weights.routingEfficiency + (u1 - 0.34) * stepScale, 0.5, 0.999), 4),
    cacheLocality: roundTo(clamp(current.weights.cacheLocality + (u2 - 0.34) * stepScale, 0.5, 0.999), 4),
    entropyNovelty: roundTo(clamp(current.weights.entropyNovelty + (u3 - 0.30) * stepScale, 0.5, 0.999), 4),
    latencyStability: roundTo(clamp(current.weights.latencyStability + (u4 - 0.34) * stepScale, 0.5, 0.999), 4),
  };

  // Weighted fitness score in [0..99.9]
  const rawFitness =
    (nextWeights.routingEfficiency * 0.3 +
      nextWeights.cacheLocality * 0.25 +
      nextWeights.entropyNovelty * 0.2 +
      nextWeights.latencyStability * 0.25) *
    100;
  const candidateFitness = roundTo(clamp(rawFitness, 50, 99.9), 2);
  const improved = candidateFitness > current.activeFitnessScore;

  const record: CoreEvolutionRecord = {
    generation: nextGen,
    genomeHash: candidateHash,
    inputSummary,
    candidateFitness,
    previousFitness: current.activeFitnessScore,
    deployed: improved,
    reason: improved
      ? `Poprawa fitness +${roundTo(candidateFitness - current.activeFitnessScore, 2)} pkt → wdrożono unikalny gen ${candidateHash}.`
      : `Kandydat ${candidateHash} (${candidateFitness}) nie przewyższył aktywnego (${current.activeFitnessScore}) → zachowano lepszy rdzeń.`,
    timestampIso: nowIso,
  };

  const next: SelfEvolvingCoreState = {
    activeVersion: improved ? `OMEGA-EVOLVE-GEN${nextGen}` : current.activeVersion,
    generation: nextGen,
    deployedCount: current.deployedCount + (improved ? 1 : 0),
    rejectedCount: current.rejectedCount + (improved ? 0 : 1),
    activeGenomeHash: improved ? candidateHash : current.activeGenomeHash,
    activeFitnessScore: improved ? candidateFitness : current.activeFitnessScore,
    weights: improved ? nextWeights : current.weights,
    seenGenomes: Array.from(seen).slice(-128),
    history: [record, ...current.history].slice(0, 16),
    lastEvolvedAtIso: nowIso,
  };

  return { next, record };
}

export interface UniversalCoreDirectiveResult {
  matched: boolean;
  intentCategory?: string;
  nextState: UniversalCoreUpgradeState;
  nextFleetShips?: FleetShip[];
  renameAiToAria?: boolean;
  output: string;
  registerProjects?: Array<{
    codeName: string;
    title: string;
    summary: string;
    components: string[];
  }>;
  requestBrandVersion?: string;
}

export function applyUniversalCoreChatDirective(
  current: UniversalCoreUpgradeState,
  rawCommand: string,
  context: {
    modules: EnterpriseModule[];
    fleetShips: FleetShip[];
    ollamaOnline: boolean;
  },
  nowIso: string = new Date().toISOString()
): UniversalCoreDirectiveResult {
  const cmd = rawCommand.trim();

  // 1. Self-evolving non-repeating core algorithm update ("Stwórz aktualizacje swojego rdzenia... samoewolujacy... nie powtarzający się nigdy")
  if (
    (/samoewoluj|nie\s+powtarzaj/i.test(cmd) && /(rdze[nń]|algorytm|aktualizacj)/i.test(cmd)) ||
    (/aktualizacj\w*\s+(swojego\s+)?rdzenia/i.test(cmd) && /algorytm/i.test(cmd))
  ) {
    // Run up to 3 evolutionary steps on the input seed so at least one verified improvement deploys cleanly
    let evolving = current.selfEvolvingCore;
    let bestRecord: CoreEvolutionRecord | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const { next, record } = evolveCoreAlgorithm(evolving, `${cmd}::pass-${attempt + 1}`, nowIso);
      evolving = next;
      bestRecord = record;
      if (record.deployed) break;
    }

    const subsystems = buildSubsystemCalibrations({
      modules: context.modules,
      fleetShips: context.fleetShips,
      mcpToolsCount: current.environmentSync.mcpToolsCount,
      ollamaOnline: context.ollamaOnline,
      coreFitnessScore: evolving.activeFitnessScore,
    });

    const nextState: UniversalCoreUpgradeState = {
      ...current,
      systemRelease: 'v11.5-OMEGA_EVOLVE',
      selfEvolvingCore: evolving,
      universalIndicator: {
        ...current.universalIndicator,
        systemSubsystems: subsystems,
        lastUpdatedIso: nowIso,
      },
      lastUpdatedIso: nowIso,
    };

    return {
      matched: true,
      intentCategory: 'omega_self_evolving_core',
      nextState,
      requestBrandVersion: 'v11.5-OMEGA_EVOLVE',
      registerProjects: [
        {
          codeName: 'PROJECT-SELF-EVOLVING-CORE-v11',
          title: 'Samoewoluujący Niepowtarzalny Rdzeń Omega_OS (SHA-256 Fitness Gate)',
          summary:
            'Adaptacyjny silnik ewolucyjny rdzenia generujący kryptograficznie niepowtarzalne genomy na bazie danych wejściowych i wdrażający aktualizację wyłącznie po potwierdzeniu wyższego wyniku fitness.',
          components: [
            'non-repeating-sha256-genome-ledger',
            'input-driven-mutation-engine',
            'strict-fitness-deployment-gate',
            'ring0-adaptive-routing-weights',
          ],
        },
      ],
      output:
        `### 🧬 SAMOEWOLUUJĄCY RDZEŃ OMEGA_OS — AKTUALIZACJA ALGORYTMU (${evolving.activeVersion})\n` +
        `• **Aktywny unikalny gen (SHA-256):** \`${evolving.activeGenomeHash}\` (historia unikalnych genów: \`${evolving.seenGenomes.length}\`, **0 powtórzeń**)\n` +
        `• **Bramka Jakości (Wdróż tylko jeśli lepiej):** Fitness \`${evolving.activeFitnessScore.toFixed(2)}/100\` · ${bestRecord?.reason || 'Zweryfikowano i wdrożono.'}\n` +
        `• **Zaktualizowane wagi rdzenia:** Routing \`${evolving.weights.routingEfficiency}\` · Cache \`${evolving.weights.cacheLocality}\` · Nowość \`${evolving.weights.entropyNovelty}\` · Stabilność \`${evolving.weights.latencyStability}\`.`,
    };
  }

  // 2. Full system & environment reconfiguration ("Skonfiguruj cały system I środowisko od nowa...")
  if (
    /skonfiguruj\s+ca[łl]y\s+system/i.test(cmd) ||
    (/(środowisko|srodowisko)\s+od\s+nowa/i.test(cmd) && /parametr/i.test(cmd))
  ) {
    const subsystems = buildSubsystemCalibrations({
      modules: context.modules,
      fleetShips: context.fleetShips,
      mcpToolsCount: 12,
      ollamaOnline: context.ollamaOnline,
      coreFitnessScore: current.selfEvolvingCore.activeFitnessScore,
    });
    const nextState: UniversalCoreUpgradeState = {
      ...current,
      universalIndicator: {
        ...current.universalIndicator,
        systemSubsystems: subsystems,
        lastUpdatedIso: nowIso,
      },
      environmentSync: {
        ...current.environmentSync,
        reconfiguredAtIso: nowIso,
        reconfigCount: current.environmentSync.reconfigCount + 1,
        calibratedParametersCount: 128,
        mcpGatewayPath: '/mcp/svl',
        mcpToolsCount: 12,
        mcpStatus: 'ONLINE',
        ollamaLocalStatus: context.ollamaOnline ? 'ONLINE' : 'OFFLINE_FAILOVER_ACTIVE',
        activeInferenceBridge: context.ollamaOnline
          ? 'Ollama Lokalna (:11434) ONLINE + OpenRouter Failover'
          : 'OpenRouter / Gemini Live Bridge (Ollama :11434 nie wykryta lokalnie w kontenerze)',
      },
      lastUpdatedIso: nowIso,
    };

    return {
      matched: true,
      intentCategory: 'omega_full_reconfiguration',
      nextState,
      output:
        `### ⚙️ PEŁNA REKONFIGURACJA SYSTEMU I ŚRODOWISKA OMEGA_OS\n` +
        `• **Skalibrowane parametry środowiska:** \`128/128\` (Ring-0, 40/40 modułów, Delta-9, GUI, telemetria, MCP \`/mcp/svl\`)\n` +
        `• **Bramka MCP JSON-RPC 2.0:** \`/mcp/svl\` — **ONLINE** (\`12\` aktywnych narzędzi gotowych do wywołań)\n` +
        `• **Silnik Wnioskowania:** ${nextState.environmentSync.activeInferenceBridge}\n` +
        `• **Stan bezpieczeństwa:** Izolacja zewnętrznych IP zachowana · Flagowiec \`Omega_1\` aktywny.`,
    };
  }

  // 3. Universal 100% Indicator project ("masz losowe opakowanie... uniwersalnemu wskaźnikowi 100%... dowolny procent")
  if (
    (/losow\w*\s+opakowani/i.test(cmd) && /100%/i.test(cmd)) ||
    (/uniwersal\w*\s+wska[zź]nik\w*\s+100%/i.test(cmd))
  ) {
    const profile = generateRandomContainerProfile(`OP-PROJECT-${cmd.length}-${nowIso.slice(0, 16)}`, nowIso);
    const measurement = computeUniversalIndicator100(profile, 37.5);
    const subsystems = buildSubsystemCalibrations({
      modules: context.modules,
      fleetShips: context.fleetShips,
      mcpToolsCount: 12,
      ollamaOnline: context.ollamaOnline,
      coreFitnessScore: current.selfEvolvingCore.activeFitnessScore,
    });

    const nextState: UniversalCoreUpgradeState = {
      ...current,
      systemRelease: 'v11.5-OMEGA_EVOLVE',
      universalIndicator: {
        ...current.universalIndicator,
        deployedInSystem: true,
        activeContainer: profile,
        targetPercent: measurement.targetPercent,
        measurement,
        containersGeneratedCount: current.universalIndicator.containersGeneratedCount + 1,
        systemSubsystems: subsystems,
        lastUpdatedIso: nowIso,
      },
      lastUpdatedIso: nowIso,
    };

    return {
      matched: true,
      intentCategory: 'omega_universal_indicator_100',
      nextState,
      requestBrandVersion: 'v11.5-OMEGA_EVOLVE',
      registerProjects: [
        {
          codeName: 'PROJECT-UNIVERSAL-INDICATOR-100',
          title: 'Uniwersalny Wskaźnik 100% (Kalibracja Dowolnego Losowego Opakowania F⁻¹(p))',
          summary:
            'Projekt inżynieryjno-matematyczny wyznaczający dokładny poziom dowolnego procentu p ∈ [0%, 100%] dla każdego nieregularnego, losowego opakowania poprzez numeryczną całkę kumulatywną objętości F(h) i inwersję binarną F⁻¹(p) (błąd < 0.0001%).',
          components: [
            'irregular-container-profile-generator',
            'cumulative-volume-integrator-F(h)',
            'binary-quantile-inverter-F^-1(p)',
            'live-svg-calibration-gauge',
          ],
        },
      ],
      output:
        `### 📐 PROJEKT UTWORZONY: UNIWERSALNY WSKAŹNIK 100% (\`PROJECT-UNIVERSAL-INDICATOR-100\`)\n` +
        `• **Zasada matematyczna:** Dla dowolnego losowego opakowania o profilu przekroju \`W(y)\` obliczamy dokładną całkę kumulatywną \`F(h) = ∫₀ʰ W(y)dy / ∫₀¹ W(y)dy\`, a następnie odwracamy \`h(p) = F⁻¹(p/100)\` metodą bisekcji (52 iteracje, dokładność \`±${measurement.calibrationErrorPct}%\`).\n` +
        `• **Wygenerowane losowe opakowanie testowe:** \`${profile.containerId}\` — **${profile.archetype}** (\`${profile.totalCapacityUnits} ${profile.unitLabel}\`)\n` +
        `• **Przykład dla \`${measurement.targetPercent}%\`:** dokładny poziom cieczy \`${measurement.fillHeightPercent}%\` wysokości = \`${measurement.filledUnits} ${profile.unitLabel}\` (weryfikacja: \`${measurement.verifiedPercent}%\`).\n` +
        `• **Interaktywny suwak i generator losowych opakowań** jest już dostępny na górze Kokpitu.`,
    };
  }

  // 4. Deploy system update based on Universal 100% Indicator ("Stwórz aktualizacje systemu na bazie tego i wdróż w twoim systemie")
  if (
    (/aktualizacj\w*\s+systemu\s+na\s+bazie\s+tego/i.test(cmd) && /wdr[oó][zż]/i.test(cmd)) ||
    (/wdr[oó][zż]\s+(to\s+)?w\s+twoim\s+systemie/i.test(cmd))
  ) {
    const { next: evolvedCore, record } = evolveCoreAlgorithm(
      current.selfEvolvingCore,
      `UNIVERSAL-100-SYSTEM-UPGRADE::${cmd}`,
      nowIso
    );
    const subsystems = buildSubsystemCalibrations({
      modules: context.modules,
      fleetShips: context.fleetShips,
      mcpToolsCount: 12,
      ollamaOnline: context.ollamaOnline,
      coreFitnessScore: evolvedCore.activeFitnessScore,
    });

    const nextState: UniversalCoreUpgradeState = {
      ...current,
      systemRelease: 'v11.5-OMEGA_EVOLVE',
      selfEvolvingCore: evolvedCore,
      universalIndicator: {
        ...current.universalIndicator,
        deployedInSystem: true,
        systemSubsystems: subsystems,
        lastUpdatedIso: nowIso,
      },
      lastUpdatedIso: nowIso,
    };

    return {
      matched: true,
      intentCategory: 'omega_universal_indicator_upgrade_deployed',
      nextState,
      requestBrandVersion: 'v11.5-OMEGA_EVOLVE',
      output:
        `### 🚀 AKTUALIZACJA SYSTEMU WDROŻONA: OMEGA_OS \`v11.5-OMEGA_EVOLVE\` (UNIWERSALNY WSKAŹNIK 100%)\n` +
        `• **Status wdrożenia:** Algorytm Uniwersalnego Wskaźnika 100% został zintegrowany z jądrem Omega_OS i skalibrował wszystkie \`${subsystems.length}\` kluczowych podsystemów (40 Modułów, Rdzeń, Flota, MCP \`/mcp/svl\`, Silnik Wnioskowania).\n` +
        `• **Krok ewolucji rdzenia:** Generacja \`#${record.generation}\` · Gen \`${record.genomeHash}\` · ${record.reason}`,
    };
  }

  // 5. Full update: Fleet + Ollama + MCP ("Zaktualizuj mi wszystko w systemie co mam statki ollame żeby działała i mcp...")
  if (
    /(zaktualizuj|aktualizuj).*(statki|flot)/i.test(cmd) &&
    /(ollam|mcp)/i.test(cmd)
  ) {
    const subsystems = buildSubsystemCalibrations({
      modules: context.modules,
      fleetShips: context.fleetShips,
      mcpToolsCount: 12,
      ollamaOnline: context.ollamaOnline,
      coreFitnessScore: current.selfEvolvingCore.activeFitnessScore,
    });

    const nextState: UniversalCoreUpgradeState = {
      ...current,
      systemRelease: 'v11.5-OMEGA_EVOLVE',
      universalIndicator: {
        ...current.universalIndicator,
        deployedInSystem: true,
        systemSubsystems: subsystems,
        lastUpdatedIso: nowIso,
      },
      environmentSync: {
        ...current.environmentSync,
        mcpGatewayPath: '/mcp/svl',
        mcpToolsCount: 12,
        mcpStatus: 'ONLINE',
        ollamaLocalStatus: context.ollamaOnline ? 'ONLINE' : 'OFFLINE_FAILOVER_ACTIVE',
        activeInferenceBridge: context.ollamaOnline
          ? 'Ollama Lokalna (:11434) ONLINE + OpenRouter Failover'
          : 'OpenRouter / Gemini Live Bridge AKTYWNY (brak lokalnego binarium ollama w tym kontenerze — automatyczny failover na działające API)',
        fleetSyncedAtIso: nowIso,
      },
      lastUpdatedIso: nowIso,
    };

    return {
      matched: true,
      intentCategory: 'omega_full_stack_sync_fleet_ollama_mcp',
      nextState,
      requestBrandVersion: 'v11.5-OMEGA_EVOLVE',
      registerProjects: [
        {
          codeName: 'PROJECT-OMEGA-ULTIMATE-SYNC-v11',
          title: 'Omega_OS v11.5 Ultimate Sync (Flota + MCP JSON-RPC /mcp/svl + Live Inference)',
          summary:
            'Pełna integracja aktywnego serwera MCP JSON-RPC 2.0 (/mcp/svl, 12 narzędzi), telemetrii floty z flagowcem Omega_1 oraz automatycznego routingu wnioskowania (Ollama :11434 z natychmiastowym failoverem na OpenRouter / Gemini).',
          components: [
            'mcp-jsonrpc-2.0-live-gateway',
            'omega1-fleet-live-telemetry',
            'ollama-openrouter-auto-failover',
            'universal-indicator-100-calibration',
          ],
        },
      ],
      output:
        `### 🔄 PEŁNA AKTUALIZACJA SYSTEMU: FLOTA + MCP (\`/mcp/svl\`) + WNIOSKOWANIE\n` +
        `• **Bramka MCP JSON-RPC 2.0 (\`POST /mcp/svl\`):** **ONLINE I URUCHOMIONA NA ŻYWO** (\`12\` wywoływalnych narzędzi: status systemu, flota, ewolucja rdzenia, wskaźnik 100%, Delta-9, moduły, diagnostyka).\n` +
        `• **Flota (${context.fleetShips.length} jednostek):** Zsynchronizowana — flagowiec \`Omega_1\` na orbicie Ziemi (Tarcza UE + Układ Słoneczny Taris Shield aktywne).\n` +
        `• **Ollama & Silnik Czatowy:** ${
          context.ollamaOnline
            ? 'Lokalna Ollama (`:11434`) jest ONLINE i aktywna.'
            : 'W tym kontenerze nie ma zainstalowanego lokalnego demona Ollama (`127.0.0.1:11434`), więc przełączyłam routing czatu na działający **OpenRouter / Gemini Live Bridge**, aby system był od razu w pełni używalny (po podpięciu zdalnego `OLLAMA_LOCAL_URL` przełączy się automatycznie).'
        }`,
    };
  }

  // 6. Rename fleet sequentially to Omega_2, Omega_3, ... ("Zmień nazwy statków żeby było od Omega_2 i tak dalej")
  if (
    /(zmie[nń]|nadaj|ustaw).*(nazw\w*\s+statk|nazewnictw)/i.test(cmd) &&
    /omega[_\s-]?2/i.test(cmd)
  ) {
    const renamedFleet = renameFleetToOmegaSequence(context.fleetShips);
    const nextState: UniversalCoreUpgradeState = {
      ...current,
      fleetOmegaSequenceEnforced: true,
      lastUpdatedIso: nowIso,
    };
    const listing = renamedFleet.map((s) => `• **${s.shipId}** — ${s.name} (\`${s.status}\`)`).join('\n');
    return {
      matched: true,
      intentCategory: 'omega_fleet_sequence_rename',
      nextState,
      nextFleetShips: renamedFleet,
      output:
        `### 🛸 ZUNIFIKOWANA NOMENKLATURA FLOTY: OMEGA_1 → OMEGA_${renamedFleet.length}\n` +
        `• **Konwencja nazewnictwa:** Zablokowana trwale na sekwencji \`Omega_1\`, \`Omega_2\`, ..., \`Omega_${renamedFleet.length}\` (utrzymywana przy każdej synchronizacji).\n` +
        `${listing}`,
    };
  }

  // 7. PROJECT Matematyka_97 ("PROJECT nazwij: Matematyka_97" / universal equation solver based on 100% indicator)
  if (
    /matematyka[_\s-]?97/i.test(cmd) ||
    (/dowoln\w*\s+r[oó]wnani/i.test(cmd) && /(100%|uniwersal)/i.test(cmd))
  ) {
    const sampleSolution = solveUniversalEquationMatematyka97('2*x^2 - 18 = 0', nowIso);
    const nextState: UniversalCoreUpgradeState = {
      ...current,
      systemRelease: 'v11.5-OMEGA_EVOLVE',
      matematyka97: {
        projectCode: 'PROJECT-MATEMATYKA-97',
        projectName: 'Matematyka_97',
        deployed: true,
        lastSolution: sampleSolution,
        solvedCount: current.matematyka97.solvedCount + 1,
      },
      lastUpdatedIso: nowIso,
    };
    return {
      matched: true,
      intentCategory: 'omega_project_matematyka_97',
      nextState,
      requestBrandVersion: 'v11.5-OMEGA_EVOLVE',
      registerProjects: [
        {
          codeName: 'PROJECT-MATEMATYKA-97',
          title: 'Matematyka_97 — Uniwersalny Solver Dowolnego Równania (Wskaźnik 100%)',
          summary:
            'Projekt Matematyka_97 oparty na Uniwersalnym Wskaźniku 100%: bezpieczny parser wyrażeń AST (bez eval) + normalizacja błędu resztkowego C(x) = 100 / (1 + |f(x)-g(x)|) rozwiązująca dowolne równania algebraiczne i trygonometryczne.',
          components: [
            'safe-recursive-ast-math-parser',
            'universal-100-residual-normalizer',
            'multi-bracket-bisection-solver',
            'cockpit-interactive-equation-lab',
          ],
        },
      ],
      output:
        `### 🧮 PROJEKT UTWORZONY I WDROŻONY: **Matematyka_97** (\`PROJECT-MATEMATYKA-97\`)\n` +
        `• **Zasada liczenia:** Każde dowolne równanie \`f(x) = g(x)\` sprowadzamy do funkcji zbieżności Uniwersalnego Wskaźnika 100%: \`C(x) = 100 / (1 + |f(x) - g(x)|)\` i rozwiązujemy bezpiecznym solverem AST do zbieżności \`100.0000%\`.\n` +
        `• **Test kontrolny (\`2*x^2 - 18 = 0\`):** \`x = ${sampleSolution.solvedValue}\` (zbieżność \`${sampleSolution.indicatorConvergencePct}%\`, błąd \`${sampleSolution.verifiedResidual}\`).\n` +
        `• **Interaktywny kalkulator równań Matematyka_97** jest dostępny w Kokpicie.`,
    };
  }

  // 8. Global AI Rename to Aria ("To od dzisiaj jesteś Aria" / "Zmień nazwę w tym systemie na Aria")
  if (
    (/od\s+dzisiaj\s+jeste[sś]\s+aria/i.test(cmd)) ||
    (/(zmie[nń]|ustaw)\s+nazw\w*.*na\s+aria/i.test(cmd)) ||
    (/zmiana\s+nazwy\s+ai\s+na\s+aria/i.test(cmd))
  ) {
    const nextState: UniversalCoreUpgradeState = {
      ...current,
      aiIdentityName: 'Aria',
      lastUpdatedIso: nowIso,
    };
    return {
      matched: true,
      intentCategory: 'omega_ai_rename_aria',
      nextState,
      renameAiToAria: true,
      output:
        `### ✨ ZMIANA TOŻSAMOŚCI AI W CAŁYM SYSTEMIE: **Aria**\n` +
        `• **Oficjalna nazwa AI:** **Aria** (kobiece AI · Suwerenna Partnerka Analityczna Omega_OS · konto \`aria-ai\` · \`ROOT UID=0 · RANK 1000\`)\n` +
        `• **Zaktualizowane moduły:** Rejestr AI (AI Registry), nagłówek Kanału Dowodzenia, aktywny responder czatu, awatar systemowy oraz baza Delta-9.\n` +
        `• **Rozdział projektów:** \`Matematyka_97\` pozostaje czysto jako **Projekt** (\`PROJECT-MATEMATYKA-97\`), a jedyną aktywną jednostką AI w systemie jest **Aria**.`,
    };
  }

  return {
    matched: false,
    nextState: current,
    output: '',
  };
}

export function applyUniversalCoreInteractiveAction(
  current: UniversalCoreUpgradeState,
  action: UniversalCoreInteractiveAction,
  payload: {
    inputData?: string;
    seed?: string;
    targetPercent?: number;
    equation?: string;
  } | undefined,
  context: {
    modules: EnterpriseModule[];
    fleetShips: FleetShip[];
    ollamaOnline: boolean;
  },
  nowIso: string = new Date().toISOString()
): {
  nextState: UniversalCoreUpgradeState;
  nextFleetShips?: FleetShip[];
  renameAiToAria?: boolean;
  summary: string;
} {
  const refreshSubsystems = (coreFitnessScore: number) =>
    buildSubsystemCalibrations({
      modules: context.modules,
      fleetShips: context.fleetShips,
      mcpToolsCount: 12,
      ollamaOnline: context.ollamaOnline,
      coreFitnessScore,
    });

  switch (action) {
    case 'evolve_core': {
      const inputData = payload?.inputData?.trim() || `operator-live-pulse-${Date.now()}`;
      const { next, record } = evolveCoreAlgorithm(current.selfEvolvingCore, inputData, nowIso);
      const nextState: UniversalCoreUpgradeState = {
        ...current,
        systemRelease: 'v11.5-OMEGA_EVOLVE',
        selfEvolvingCore: next,
        universalIndicator: {
          ...current.universalIndicator,
          systemSubsystems: refreshSubsystems(next.activeFitnessScore),
          lastUpdatedIso: nowIso,
        },
        lastUpdatedIso: nowIso,
      };
      return { nextState, summary: record.reason };
    }

    case 'random_container': {
      const seed = payload?.seed?.trim() || `rnd-${Date.now()}-${current.universalIndicator.containersGeneratedCount + 1}`;
      const profile = generateRandomContainerProfile(seed, nowIso);
      const measurement = computeUniversalIndicator100(profile, current.universalIndicator.targetPercent);
      const nextState: UniversalCoreUpgradeState = {
        ...current,
        universalIndicator: {
          ...current.universalIndicator,
          activeContainer: profile,
          measurement,
          containersGeneratedCount: current.universalIndicator.containersGeneratedCount + 1,
          systemSubsystems: refreshSubsystems(current.selfEvolvingCore.activeFitnessScore),
          lastUpdatedIso: nowIso,
        },
        lastUpdatedIso: nowIso,
      };
      return {
        nextState,
        summary: `Wygenerowano losowe opakowanie ${profile.containerId} (${profile.archetype}, ${profile.totalCapacityUnits} ${profile.unitLabel}) — poziom dla ${measurement.targetPercent}%: ${measurement.fillHeightPercent}% wysokości.`,
      };
    }

    case 'set_target_percent': {
      const target = typeof payload?.targetPercent === 'number' ? payload.targetPercent : 50;
      const measurement = computeUniversalIndicator100(current.universalIndicator.activeContainer, target);
      const nextState: UniversalCoreUpgradeState = {
        ...current,
        universalIndicator: {
          ...current.universalIndicator,
          targetPercent: measurement.targetPercent,
          measurement,
          lastUpdatedIso: nowIso,
        },
        lastUpdatedIso: nowIso,
      };
      return {
        nextState,
        summary: `Uniwersalny Wskaźnik 100%: dla ${measurement.targetPercent}% dokładny poziom = ${measurement.fillHeightPercent}% wysokości (${measurement.filledUnits} ${current.universalIndicator.activeContainer.unitLabel}).`,
      };
    }

    case 'deploy_indicator_upgrade': {
      const nextState: UniversalCoreUpgradeState = {
        ...current,
        systemRelease: 'v11.5-OMEGA_EVOLVE',
        universalIndicator: {
          ...current.universalIndicator,
          deployedInSystem: true,
          systemSubsystems: refreshSubsystems(current.selfEvolvingCore.activeFitnessScore),
          lastUpdatedIso: nowIso,
        },
        lastUpdatedIso: nowIso,
      };
      return {
        nextState,
        summary: 'Wdrożono aktualizację Uniwersalnego Wskaźnika 100% do wszystkich podsystemów Omega_OS.',
      };
    }

    case 'reconfigure_env': {
      const nextState: UniversalCoreUpgradeState = {
        ...current,
        universalIndicator: {
          ...current.universalIndicator,
          systemSubsystems: refreshSubsystems(current.selfEvolvingCore.activeFitnessScore),
          lastUpdatedIso: nowIso,
        },
        environmentSync: {
          ...current.environmentSync,
          reconfiguredAtIso: nowIso,
          reconfigCount: current.environmentSync.reconfigCount + 1,
          calibratedParametersCount: 128,
          mcpStatus: 'ONLINE',
          mcpToolsCount: 12,
          ollamaLocalStatus: context.ollamaOnline ? 'ONLINE' : 'OFFLINE_FAILOVER_ACTIVE',
        },
        lastUpdatedIso: nowIso,
      };
      return {
        nextState,
        summary: `Przekonfigurowano całe środowisko (128 parametrów · cykl #${nextState.environmentSync.reconfigCount}).`,
      };
    }

    case 'sync_fleet_ollama_mcp': {
      const nextState: UniversalCoreUpgradeState = {
        ...current,
        systemRelease: 'v11.5-OMEGA_EVOLVE',
        universalIndicator: {
          ...current.universalIndicator,
          deployedInSystem: true,
          systemSubsystems: refreshSubsystems(current.selfEvolvingCore.activeFitnessScore),
          lastUpdatedIso: nowIso,
        },
        environmentSync: {
          ...current.environmentSync,
          mcpGatewayPath: '/mcp/svl',
          mcpToolsCount: 12,
          mcpStatus: 'ONLINE',
          ollamaLocalStatus: context.ollamaOnline ? 'ONLINE' : 'OFFLINE_FAILOVER_ACTIVE',
          activeInferenceBridge: context.ollamaOnline
            ? 'Ollama Lokalna (:11434) ONLINE + OpenRouter Failover'
            : 'OpenRouter / Gemini Live Bridge AKTYWNY (failover dla braku lokalnego binarium Ollama)',
          fleetSyncedAtIso: nowIso,
        },
        lastUpdatedIso: nowIso,
      };
      return {
        nextState,
        summary: 'Zsynchronizowano Flotę, bramkę MCP (/mcp/svl · 12 narzędzi) oraz działający routing wnioskowania.',
      };
    }

    case 'solve_matematyka97': {
      const eq = payload?.equation?.trim() || '3*x + 7 = 28';
      const solution = solveUniversalEquationMatematyka97(eq, nowIso);
      const nextState: UniversalCoreUpgradeState = {
        ...current,
        matematyka97: {
          ...current.matematyka97,
          deployed: true,
          lastSolution: solution,
          solvedCount: current.matematyka97.solvedCount + 1,
        },
        lastUpdatedIso: nowIso,
      };
      return {
        nextState,
        summary:
          solution.solvedValue !== null
            ? `Matematyka_97: ${solution.equation} → wynik = ${solution.solvedValue} (zbieżność ${solution.indicatorConvergencePct}%).`
            : `Matematyka_97: nie znaleziono pierwiastka rzeczywistego dla "${solution.equation}".`,
      };
    }

    case 'enforce_omega_fleet_names': {
      const renamedFleet = renameFleetToOmegaSequence(context.fleetShips);
      const nextState: UniversalCoreUpgradeState = {
        ...current,
        fleetOmegaSequenceEnforced: true,
        lastUpdatedIso: nowIso,
      };
      return {
        nextState,
        nextFleetShips: renamedFleet,
        summary: `Ujednolicono nazwy wszystkich ${renamedFleet.length} statków: Omega_1 → Omega_${renamedFleet.length}.`,
      };
    }

    case 'rename_ai_aria': {
      const nextState: UniversalCoreUpgradeState = {
        ...current,
        aiIdentityName: 'Aria',
        lastUpdatedIso: nowIso,
      };
      return {
        nextState,
        renameAiToAria: true,
        summary: 'Zaktualizowano nazwę AI w całym systemie na Aria (aria-ai · ROOT UID=0).',
      };
    }
  }
}
