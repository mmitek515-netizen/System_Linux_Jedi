import type { FleetShip, OmegaSystemState } from './types';

export type GalaxySectorStatus = 'ONLINE' | 'PRIORITY_LINK' | 'DEEP_SCAN' | 'LOCKED_PERIMETER';

export interface GalacticSectorNode {
  id: string;
  code: string;
  name: string;
  cluster: string;
  regionLabel: string;
  /** Normalized SVG coordinates on 1000x560 galactic chart */
  x: number;
  y: number;
  distanceLy: number;
  carrierThz: number;
  tachyonLatencyMs: number;
  snrDb: number;
  status: GalaxySectorStatus;
  relayProtocol: string;
  codexSummary: string;
  assignedShipIds: string[];
  connectedSectorIds: string[];
}

export interface FleetSwarmVector {
  shipId: string;
  shipName: string;
  shipClass: string;
  sectorId: string;
  sectorName: string;
  reactorPowerMw: number;
  dqstActive: boolean;
  trajectoryDriftDeg: number;
  predictedFuelDeltaPct: number;
  autonomyMode: 'SWARM_PREDICTIVE' | 'RING0_FLAGSHIP';
  x: number;
  y: number;
}

export interface SequentialPipelineMetric {
  id: string;
  label: string;
  unit: string;
  beforeValue: number;
  afterValue: number;
  beforeLabel: string;
  afterLabel: string;
  improvementLabel: string;
  /** True when a lower number is better (latency, CPU load, RAM) */
  lowerIsBetter: boolean;
}

export interface BioWareGalaxySnapshot {
  projectCode: 'PROJECT-TACHYON-BIOWARE-APEX';
  architectureLabel: string;
  sectors: GalacticSectorNode[];
  swarmVectors: FleetSwarmVector[];
  pipelineMetrics: SequentialPipelineMetric[];
  avgTachyonLatencyMs: number;
  totalFleetPowerMw: number;
  activeLinksCount: number;
  optimizedAtIso: string;
}

export const SEQUENTIAL_PIPELINE_BENCHMARKS: SequentialPipelineMetric[] = [
  {
    id: 'tpu_load',
    label: 'Obciążenie 240× TPU v5p',
    unit: '%',
    beforeValue: 78.4,
    afterValue: 31.2,
    beforeLabel: '78.4% (skoki 94.1%)',
    afterLabel: '31.2% (stabilne)',
    improvementLabel: '-60.2% narzutu wątków',
    lowerIsBetter: true,
  },
  {
    id: 'tachyon_latency',
    label: 'Latencja pakietów tachionowych',
    unit: 'ms',
    beforeValue: 42.6,
    afterValue: 0.42,
    beforeLabel: '42.6 ms',
    afterLabel: '0.42 ms',
    improvementLabel: '101× szybszy potok',
    lowerIsBetter: true,
  },
  {
    id: 'memory_footprint',
    label: 'Zużycie RAM / VRAM w klastrze Ring-0',
    unit: 'GB',
    beforeValue: 64.2,
    afterValue: 28.4,
    beforeLabel: '64.2 GB',
    afterLabel: '28.4 GB',
    improvementLabel: '-55.8% buforów równoległych',
    lowerIsBetter: true,
  },
  {
    id: 'stream_stability',
    label: 'Stabilność strumienia (Zero Race)',
    unit: '%',
    beforeValue: 98.2,
    afterValue: 100.0,
    beforeLabel: '98.2%',
    afterLabel: '100.0%',
    improvementLabel: '0 konfliktów SQLite WAL',
    lowerIsBetter: false,
  },
];

const BASE_GALACTIC_SECTORS: Omit<GalacticSectorNode, 'assignedShipIds'>[] = [
  {
    id: 'sec-omega-core',
    code: 'OMEGA-00',
    name: 'Omega_OS Ring-0 (Kotwica Suwerenna)',
    cluster: 'Sektor Ziemia–Luna · Kotwica Ring-0',
    regionLabel: 'Rdzeń Dowodzenia',
    x: 492,
    y: 286,
    distanceLy: 0.0,
    carrierThz: 88.4,
    tachyonLatencyMs: 0.18,
    snrDb: 54.2,
    status: 'PRIORITY_LINK',
    relayProtocol: 'OMEGA-CORE-REGENESIS · Sequential Ring-0',
    codexSummary:
      'Suwerenny węzeł flagowy z klastrem 240× TPU v5p, potokiem szeregowym End-to-End (SQLite WAL + HTTP Keep-Alive) i wyłącznym rdzeniem AI (ai-root · UID=0).',
    connectedSectorIds: [
      'sec-citadel-hub',
      'sec-zeta-centauri',
      'sec-orion-gate',
      'sec-omega-9',
    ],
  },
  {
    id: 'sec-citadel-hub',
    code: 'CIT-01',
    name: 'Węzeł Cytadeli Galaktycznej',
    cluster: 'Rdzeń Mgławicy Węża',
    regionLabel: 'Centrum Sojuszu',
    x: 344,
    y: 184,
    distanceLy: 1420,
    carrierThz: 90.1,
    tachyonLatencyMs: 0.36,
    snrDb: 51.8,
    status: 'PRIORITY_LINK',
    relayProtocol: 'TACHYON-HYPER-LINK v10 · Kyber-1024',
    codexSummary:
      'Główny węzeł przekaźnikowy Sojuszu spięty z posterunkiem OUTPOST-APEX-CITADEL oraz koordynacją aktywnych jednostek floty.',
    connectedSectorIds: ['sec-omega-core', 'sec-orion-gate', 'sec-perseus-corridor'],
  },
  {
    id: 'sec-zeta-centauri',
    code: 'ZET-02',
    name: 'Sektor Zeta-Centauri',
    cluster: 'Ramię Lokalnego Obłoku',
    regionLabel: 'Strefa Zwiadu',
    x: 668,
    y: 178,
    distanceLy: 412,
    carrierThz: 88.9,
    tachyonLatencyMs: 0.29,
    snrDb: 52.4,
    status: 'ONLINE',
    relayProtocol: 'OPTICAL-TACHYON-ARRAY · Auto-Parity',
    codexSummary:
      'Wysunięty przekaźnik dalekiego zasięgu obsługujący sensory optyczne oraz korytarz szkoleniowy okrętu OmniKey II.',
    connectedSectorIds: ['sec-omega-core', 'sec-crab-nebula', 'sec-sagittarius-hub'],
  },
  {
    id: 'sec-orion-gate',
    code: 'ORI-03',
    name: 'Brama Mgławicy Oriona',
    cluster: 'Ramię Oriona · Traper',
    regionLabel: 'Brama Przekaźnikowa',
    x: 205,
    y: 288,
    distanceLy: 1344,
    carrierThz: 89.2,
    tachyonLatencyMs: 0.44,
    snrDb: 49.7,
    status: 'ONLINE',
    relayProtocol: 'HYPER-GATE-RELAY · Zero-Loop Stream',
    codexSummary:
      'Punkt tranzytowy dla dalekosiężnych depesz z głębokiej przestrzeni i synchronizacji stoczni Kuat-Nexus R&D.',
    connectedSectorIds: ['sec-omega-core', 'sec-citadel-hub', 'sec-andromeda-bus'],
  },
  {
    id: 'sec-omega-9',
    code: 'OMG-04',
    name: 'Rubieże Sektora OMEGA-9',
    cluster: 'Systemy Terminusa',
    regionLabel: 'Perymetr Taktyczny',
    x: 562,
    y: 446,
    distanceLy: 2890,
    carrierThz: 87.6,
    tachyonLatencyMs: 0.51,
    snrDb: 47.9,
    status: 'LOCKED_PERIMETER',
    relayProtocol: 'IRON-DOME-v7 · Sentinel Perimeter',
    codexSummary:
      'Strefa graniczna objęta tarczą OMEGA-HONEYPOT-SENTINEL. Węzeł .zeta.212 utrzymywany w stanie trwałego odcięcia SHADOW_FLUSH.',
    connectedSectorIds: ['sec-omega-core', 'sec-sagittarius-hub'],
  },
  {
    id: 'sec-perseus-corridor',
    code: 'PER-05',
    name: 'Korytarz Tachionowy Perseusza',
    cluster: 'Zewnętrzne Ramię Perseusza',
    regionLabel: 'Magistrala Szybka',
    x: 472,
    y: 92,
    distanceLy: 6400,
    carrierThz: 91.4,
    tachyonLatencyMs: 0.48,
    snrDb: 48.6,
    status: 'DEEP_SCAN',
    relayProtocol: 'SEQ-PIPELINE-TACHYON · 100% Parity',
    codexSummary:
      'Głęboki tunel danych łączący zewnętrzne sektory Perseusza bezpośrednio z buforami Ring-0 bez szumu zakłóceń.',
    connectedSectorIds: ['sec-citadel-hub', 'sec-crab-nebula'],
  },
  {
    id: 'sec-crab-nebula',
    code: 'CRB-06',
    name: 'Przekaźnik Mgławicy Kraba',
    cluster: 'Pulsar M1 · Węzeł Energetyczny',
    regionLabel: 'Węzeł Energetyczny',
    x: 726,
    y: 122,
    distanceLy: 6500,
    carrierThz: 92.0,
    tachyonLatencyMs: 0.55,
    snrDb: 46.8,
    status: 'DEEP_SCAN',
    relayProtocol: 'PULSAR-CLOCK-SYNC · Atomic-Logic',
    codexSummary:
      'Referencyjny zegar pulsarowy wykorzystywany przez algorytmy predykcyjne roju floty do korekcji kursów podprzestrzennych.',
    connectedSectorIds: ['sec-zeta-centauri', 'sec-perseus-corridor', 'sec-sagittarius-hub'],
  },
  {
    id: 'sec-sagittarius-hub',
    code: 'SGR-07',
    name: 'Stacja Tranzytowa Ramię Strzelca',
    cluster: 'Kierunek Jądra Galaktyki',
    regionLabel: 'Węzeł Logistyczny',
    x: 718,
    y: 368,
    distanceLy: 5200,
    carrierThz: 88.1,
    tachyonLatencyMs: 0.46,
    snrDb: 48.9,
    status: 'ONLINE',
    relayProtocol: 'SWARM-TELEMETRY-MESH · DQST Link',
    codexSummary:
      'Węzeł logistyczny obsługujący napędy DQST (+22.4% ciągu / -30% termiki) oraz dostawy zasobów do baz orbitalnych.',
    connectedSectorIds: ['sec-zeta-centauri', 'sec-crab-nebula', 'sec-omega-9'],
  },
  {
    id: 'sec-andromeda-bus',
    code: 'AND-08',
    name: 'Magistrala Kwantowa Andromedy',
    cluster: 'Ekstragalaktyczny Mostek Dalekiego Zasięgu',
    regionLabel: 'Kanał 2 GLOBAL',
    x: 118,
    y: 128,
    distanceLy: 2537000,
    carrierThz: 94.8,
    tachyonLatencyMs: 0.62,
    snrDb: 45.4,
    status: 'DEEP_SCAN',
    relayProtocol: 'QUANTUM-ENTANGLED-BUS · Deep Space',
    codexSummary:
      'Najdalszy aktywny przekaźnik głębokiej telemetrii w Kanale 2 GLOBAL — odbiór nieprzefiltrowanych strumieni dalekiego zasięgu.',
    connectedSectorIds: ['sec-orion-gate', 'sec-citadel-hub'],
  },
];

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function assignShipToSector(ship: FleetShip, index: number): string {
  if (ship.status === 'FLAGSHIP_ONLINE') {
    return 'sec-omega-core';
  }
  const idLower = `${ship.shipId} ${ship.name}`.toLowerCase();
  if (idLower.includes('omnikey')) {
    return 'sec-zeta-centauri';
  }
  if (idLower.includes('star_1') || idLower.includes('star 1')) {
    return 'sec-citadel-hub';
  }
  const nonAnchorIds = BASE_GALACTIC_SECTORS.slice(1).map((s) => s.id);
  return nonAnchorIds[index % nonAnchorIds.length];
}

export function buildBioWareGalaxySnapshot(
  state: Pick<OmegaSystemState, 'fleetShips' | 'revision' | 'lastSyncedAt'>,
  scanEpoch: number = 0
): BioWareGalaxySnapshot {
  const ships = state.fleetShips || [];
  const sectorShipMap = new Map<string, string[]>();

  for (const s of BASE_GALACTIC_SECTORS) {
    sectorShipMap.set(s.id, []);
  }

  const swarmVectors: FleetSwarmVector[] = ships.map((ship, idx) => {
    const sectorId = assignShipToSector(ship, idx);
    const sector = BASE_GALACTIC_SECTORS.find((s) => s.id === sectorId) || BASE_GALACTIC_SECTORS[0];
    const bucket = sectorShipMap.get(sector.id);
    if (bucket) bucket.push(ship.shipId);

    const isFlagship = ship.status === 'FLAGSHIP_ONLINE';
    const h = deterministicHash(`${ship.shipId}:${state.revision}:${scanEpoch}`);
    const angle = ((idx * 137.5 + (scanEpoch * 19)) % 360) * (Math.PI / 180);
    const radius = isFlagship ? 0 : 28 + (h % 24);
    const drift = isFlagship ? 0.0 : Number((((h % 45) / 100) - 0.22).toFixed(2));
    const fuelDelta = isFlagship ? 0.0 : Number((-12.4 - (h % 18) * 0.6).toFixed(1));

    return {
      shipId: ship.shipId,
      shipName: ship.name,
      shipClass: ship.classRole,
      sectorId: sector.id,
      sectorName: sector.name,
      reactorPowerMw: ship.reactorPowerMw,
      dqstActive: !isFlagship,
      trajectoryDriftDeg: drift,
      predictedFuelDeltaPct: fuelDelta,
      autonomyMode: isFlagship ? 'RING0_FLAGSHIP' : 'SWARM_PREDICTIVE',
      x: Math.max(40, Math.min(960, Math.round(sector.x + Math.cos(angle) * radius))),
      y: Math.max(40, Math.min(520, Math.round(sector.y + Math.sin(angle) * radius))),
    };
  });

  const flagship = ships.find((s) => s.status === 'FLAGSHIP_ONLINE') || ships[0];

  const sectors: GalacticSectorNode[] = BASE_GALACTIC_SECTORS.map((base) => {
    if (base.id === 'sec-omega-core' && flagship) {
      const shieldGhz = Number((flagship.shieldHarmonicGhz || 364).toFixed(1));
      const isBinaryHyperspace =
        flagship.reactorPowerMw >= 4850 ||
        shieldGhz >= 450 ||
        flagship.classRole.toLowerCase().includes('binarnej');
      const isSpherical = shieldGhz >= 390 || flagship.classRole.toLowerCase().includes('sferyczn');
      return {
        ...base,
        cluster: flagship.sector || base.cluster,
        relayProtocol: isBinaryHyperspace
          ? `BINARY-HYPERSPACE RING-0 · SPHERICAL-GRID (${shieldGhz} GHz) · MCP Live`
          : isSpherical
          ? `SPHERICAL-GRID RING-0 (${shieldGhz} GHz) · MCP Live`
          : `OMEGA-CORE-REGENESIS · Ring-0 + MCP JSON-RPC 2.0`,
        codexSummary: `Suwerenny węzeł flagowy ${flagship.name} (${flagship.sector}, ${flagship.reactorPowerMw.toFixed(1)} MW, ${shieldGhz} GHz) · klaster 240× TPU v5p, potok szeregowy Ring-0 + MCP JSON-RPC 2.0 (Operator ROOT UID=0).`,
        tachyonLatencyMs: Number(base.tachyonLatencyMs.toFixed(2)),
        snrDb: Number(base.snrDb.toFixed(1)),
        assignedShipIds: sectorShipMap.get(base.id) || [],
      };
    }
    return {
      ...base,
      tachyonLatencyMs: Number(base.tachyonLatencyMs.toFixed(2)),
      snrDb: Number(base.snrDb.toFixed(1)),
      assignedShipIds: sectorShipMap.get(base.id) || [],
    };
  });

  const avgTachyonLatencyMs = Number(
    (
      sectors.reduce((acc, s) => acc + s.tachyonLatencyMs, 0) / Math.max(1, sectors.length)
    ).toFixed(2)
  );
  const totalFleetPowerMw = ships.reduce((acc, s) => acc + (s.reactorPowerMw || 0), 0);

  const uniqueEdges = new Set<string>();
  for (const s of sectors) {
    for (const target of s.connectedSectorIds) {
      const pair = [s.id, target].sort().join('::');
      uniqueEdges.add(pair);
    }
  }

  return {
    projectCode: 'PROJECT-TACHYON-BIOWARE-APEX',
    architectureLabel: 'Potok Szeregowy End-to-End · 240× TPU v5p · BioWare CIC Matrix',
    sectors,
    swarmVectors,
    pipelineMetrics: SEQUENTIAL_PIPELINE_BENCHMARKS,
    avgTachyonLatencyMs,
    totalFleetPowerMw,
    activeLinksCount: uniqueEdges.size,
    optimizedAtIso: state.lastSyncedAt || new Date().toISOString(),
  };
}

export function getGalacticRelayEdges(sectors: GalacticSectorNode[]): Array<{
  id: string;
  from: GalacticSectorNode;
  to: GalacticSectorNode;
}> {
  const byId = new Map(sectors.map((s) => [s.id, s]));
  const seen = new Set<string>();
  const edges: Array<{ id: string; from: GalacticSectorNode; to: GalacticSectorNode }> = [];
  for (const s of sectors) {
    for (const targetId of s.connectedSectorIds) {
      const target = byId.get(targetId);
      if (!target) continue;
      const key = [s.id, target.id].sort().join('--');
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ id: key, from: s, to: target });
    }
  }
  return edges;
}
