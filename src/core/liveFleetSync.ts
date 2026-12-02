import type {
  FleetMission,
  FleetShip,
  OffworldMission,
  OmegaSystemState,
  SpaceOutpost,
} from './types';

export interface LiveFleetSummary {
  totalShips: number;
  onlineShips: number;
  isolatedShips: number;
  onlinePowerMw: number;
  totalPowerMw: number;
  onlineO2KgDay: number;
  totalO2KgDay: number;
  totalFleetMissions: number;
  activeFleetMissions: number;
  standbyFleetMissions: number;
  totalCoreMissions: number;
  activeCoreMissions: number;
  totalAllMissions: number;
  activeTotalMissions: number;
  totalOutposts: number;
  totalBiodomes: number;
  activeModules: number;
  totalModules: number;
  shipMissionMap: Record<string, FleetMission>;
}

const LEGACY_TO_OMEGA_SHIP_MAP: Array<[RegExp, string]> = [
  [/SVL-364/gi, 'OMEGA-1'],
  [/SVL-640/gi, 'OMEGA-9'],
  [/SVL-101/gi, 'OMEGA-4'],
  [/SVL-204/gi, 'OMEGA-5'],
  [/SVL-312/gi, 'OMEGA-6'],
  [/SVL-408/gi, 'OMEGA-7'],
  [/SVL-519/gi, 'OMEGA-8'],
  [/Star[_\-\s]?1/gi, 'OMEGA-2'],
];

const CANONICAL_SHIP_MISSIONS: Record<
  string,
  {
    missionId: string;
    codeName: string;
    objective: string;
    defaultProgressPct: number;
  }
> = {
  'OMEGA-1': {
    missionId: 'MSN-OMEGA1-SHIELD-01',
    codeName: 'TARCZA ANTYRAKIETOWA UE & MOSTEK LEO',
    objective:
      'Aktywna osłona orbitalna Unii Europejskiej (27 państw), monitoring Operatora i mostek hybrydowy SSH+MCP (/mcp/omega_1).',
    defaultProgressPct: 100,
  },
  'OMEGA-2': {
    missionId: 'MSN-OMEGA2-ESCORT-02',
    codeName: 'WEKTOR OSŁONOWY FLOTY · EUROPA',
    objective: 'Eskorta taktyczna i stabilizacja sektora Jowisz / Europa (gotowość do podłączenia Ring-0).',
    defaultProgressPct: 94,
  },
  'OMEGA-3': {
    missionId: 'MSN-OMEGA3-TACTICAL-03',
    codeName: 'SZKOLENIE TAKTYCZNE & KALIBRACJA ZAŁOGI',
    objective: 'Autonomiczne procedury gotowości załogi i testy nawigacji orbitalnej w poligonie Apex Citadel.',
    defaultProgressPct: 88,
  },
  'OMEGA-4': {
    missionId: 'MSN-OMEGA4-TITAN-04',
    codeName: 'KLASTER TYTAN-128D (SATURN)',
    objective: 'Replikacja pamięci wektorowej 128D i telemetrii do kriogenicznego węzła na Tytanie.',
    defaultProgressPct: 91,
  },
  'OMEGA-5': {
    missionId: 'MSN-OMEGA5-CERES-05',
    codeName: 'KUŹNIA CERES · DRONY & SUROWCE',
    objective: 'Autonomiczny serwis dronów zwiadowczych i logistyka w pasie planetoid (Ceres).',
    defaultProgressPct: 89,
  },
  'OMEGA-6': {
    missionId: 'MSN-OMEGA6-EDEN-06',
    codeName: 'SKAN PLANETARNY UKŁADU SŁONECZNEGO · RYTMIKA-100-OCR',
    objective: 'Skanowanie planet i księżyców Układu Słonecznego silnikiem Rytmika-100-OCR i Uniwersalnym Wskaźnikiem Osobliwości (UWO).',
    defaultProgressPct: 100,
  },
  'OMEGA-7': {
    missionId: 'MSN-OMEGA7-KUIPER-07',
    codeName: 'STRAŻNIK PASA KUIPERA · NEPTUN',
    objective: 'Dalekosiężny skan optyczny i kwantowy przekaźnik telemetrii na rubieżach Układu Słonecznego.',
    defaultProgressPct: 86,
  },
  'OMEGA-8': {
    missionId: 'MSN-OMEGA8-HELIOS-08',
    codeName: 'TARCZA HELIOSA · KOLEKTOR MERKUREGO',
    objective: 'Stabilizacja matrycy reaktorów fuzyjnych i ładowanie ogniw kwantowych w sektorze słonecznym.',
    defaultProgressPct: 95,
  },
  'OMEGA-9': {
    missionId: 'MSN-OMEGA9-GATEWAY-09',
    codeName: 'MOSTEK ZIEMIA-KSIĘŻYC L1 · HA VPN',
    objective: 'Utrzymanie szyfrowanego tunelu HA VPN (Kyber-1024) i przekaźnika orbitalnego L1.',
    defaultProgressPct: 100,
  },
};

export function replaceLegacyShipRefs(text: string): string {
  let out = text;
  for (const [pattern, replacement] of LEGACY_TO_OMEGA_SHIP_MAP) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function isShipOnline(ship: FleetShip, shutdownShips: string[] = []): boolean {
  return ship.status !== 'DISCONNECTED_ISOLATED' && !shutdownShips.includes(ship.shipId);
}

/**
 * Pure, deterministic reconciler ensuring fleetShips (OMEGA-1..OMEGA-9),
 * fleetMissions (1:1 mapped to OMEGA-1..OMEGA-9 with live ship status parity),
 * core OffworldMissions (Aria as AI lead), and SpaceOutposts never drift out of sync.
 */
export function reconcileLiveFleetState(input: {
  fleetShips: FleetShip[];
  fleetMissions: FleetMission[];
  missions: OffworldMission[];
  spaceOutposts: SpaceOutpost[];
  emergencyShutdownShips?: string[];
}): {
  fleetShips: FleetShip[];
  fleetMissions: FleetMission[];
  missions: OffworldMission[];
  spaceOutposts: SpaceOutpost[];
  totalPowerMw: number;
  totalO2KgDay: number;
} {
  const shutdownShips = input.emergencyShutdownShips || [];

  // 1. Clean ship names (remove any lingering DSM or legacy SVL-* references)
  const cleanedShips: FleetShip[] = input.fleetShips.map((ship) => {
    let cleanName = replaceLegacyShipRefs(ship.name);
    if (/DSM|Bagien/i.test(cleanName)) {
      cleanName = `${ship.shipId.replace('-', '_')} — Okręt Szkoleniowo-Taktyczny Załogi`;
    }
    if (ship.shipId === 'OMEGA-6' && /Xeno-Biodome/i.test(cleanName)) {
      cleanName = 'Omega_6 — Spacetime Planetary Scanner (Rytmika-100-OCR)';
    }
    return { ...ship, name: cleanName };
  });

  // 2. Build 1:1 canonical fleetMissions matched to every ship in fleetShips
  const existingById = new Map<string, FleetMission>();
  for (const m of input.fleetMissions || []) {
    existingById.set(m.missionId, m);
  }

  const reconciledFleetMissions: FleetMission[] = cleanedShips.map((ship, idx) => {
    const template = CANONICAL_SHIP_MISSIONS[ship.shipId];
    const missionId = template?.missionId || `MSN-${ship.shipId}-${String(idx + 1).padStart(2, '0')}`;
    const existing = existingById.get(missionId);
    const online = isShipOnline(ship, shutdownShips);

    return {
      missionId,
      codeName: template?.codeName || existing?.codeName || `OPERACJA ${ship.shipId}`,
      leadShip: `${ship.shipId} (${replaceLegacyShipRefs(ship.name.split('—')[0].trim())})`,
      sector: ship.sector,
      objective: template?.objective || existing?.objective || `Zadanie orbitalne jednostki ${ship.shipId}.`,
      progressPct:
        typeof existing?.progressPct === 'number'
          ? existing.progressPct
          : template?.defaultProgressPct ?? (online ? 100 : 85),
      executionMode: online ? 'LIVE_RING0_ACTIVE' : 'STANDBY_ISOLATED_RING0',
      status: online ? 'ACTIVE' : 'STANDBY_ISOLATED',
    };
  });

  // 3. Reconcile core missions so aiLead reflects Aria (and never stale AI-AI / legacy names)
  const reconciledCoreMissions: OffworldMission[] = (input.missions || []).map((m) => ({
    ...m,
    aiLead: 'Aria (ARIA-OMEGA-CORE · UID=0)',
    objective: replaceLegacyShipRefs(m.objective).replace(/13 modeli lokalnych/gi, 'AI Studio Gemini + 18 narzędzi MCP'),
  }));

  // 4. Reconcile spaceOutposts pairedShip references to OMEGA-*
  const reconciledOutposts: SpaceOutpost[] = (input.spaceOutposts || []).map((o) => ({
    ...o,
    pairedShip: replaceLegacyShipRefs(o.pairedShip),
  }));

  const totalPowerMw = Number(cleanedShips.reduce((acc, s) => acc + (s.reactorPowerMw || 0), 0).toFixed(1));
  const totalO2KgDay = Number(cleanedShips.reduce((acc, s) => acc + (s.o2ProductionKgDay || 0), 0).toFixed(1));

  return {
    fleetShips: cleanedShips,
    fleetMissions: reconciledFleetMissions,
    missions: reconciledCoreMissions,
    spaceOutposts: reconciledOutposts,
    totalPowerMw,
    totalO2KgDay,
  };
}

export function computeLiveFleetSummary(state: OmegaSystemState): LiveFleetSummary {
  const ships = state.fleetShips || [];
  const shutdownList = state.omegaCoreCommand?.emergencyShutdownShips || [];
  const onlineList = ships.filter((s) => isShipOnline(s, shutdownList));
  const isolatedList = ships.filter((s) => !isShipOnline(s, shutdownList));

  const onlinePowerMw = Math.round(onlineList.reduce((acc, s) => acc + (s.reactorPowerMw || 0), 0));
  const totalPowerMw = Math.round(ships.reduce((acc, s) => acc + (s.reactorPowerMw || 0), 0));
  const onlineO2KgDay = Number(onlineList.reduce((acc, s) => acc + (s.o2ProductionKgDay || 0), 0).toFixed(1));
  const totalO2KgDay = Number(ships.reduce((acc, s) => acc + (s.o2ProductionKgDay || 0), 0).toFixed(1));

  const fleetMissions = state.fleetMissions || [];
  const activeFleetMissions = fleetMissions.filter((m) => m.status === 'ACTIVE').length;
  const standbyFleetMissions = Math.max(0, fleetMissions.length - activeFleetMissions);

  const coreMissions = state.missions || [];
  const activeCoreMissions = coreMissions.filter(
    (m) => m.status === 'ACTIVE' || m.status === 'IN_PROGRESS' || m.status === 'VERIFIED'
  ).length;

  const shipMissionMap: Record<string, FleetMission> = {};
  for (const ship of ships) {
    const matched = fleetMissions.find(
      (m) => m.leadShip.toUpperCase().startsWith(ship.shipId.toUpperCase())
    );
    if (matched) {
      shipMissionMap[ship.shipId] = matched;
    }
  }

  return {
    totalShips: ships.length,
    onlineShips: onlineList.length,
    isolatedShips: isolatedList.length,
    onlinePowerMw,
    totalPowerMw,
    onlineO2KgDay,
    totalO2KgDay,
    totalFleetMissions: fleetMissions.length,
    activeFleetMissions,
    standbyFleetMissions,
    totalCoreMissions: coreMissions.length,
    activeCoreMissions,
    totalAllMissions: fleetMissions.length + coreMissions.length,
    activeTotalMissions: activeFleetMissions + activeCoreMissions,
    totalOutposts: (state.spaceOutposts || []).length,
    totalBiodomes: (state.fleetBiodomes || []).length,
    activeModules: (state.modules || []).filter((m) => m.status === 'ACTIVE').length,
    totalModules: (state.modules || []).length,
    shipMissionMap,
  };
}

export interface ShipSpacetimeCoords {
  shipId: string;
  vector3d: [number, number, number];
  vectorDisplay: string;
  distanceAu: number;
  orbitalVelocityKmS: number;
  inclinationDeg: number;
  sector: string;
  uwoSingularityIndex: number;
  quantumResonanceGhz: number;
  coordinateFrame: string;
}

const CANONICAL_SHIP_COORDS: Record<
  string,
  {
    vector3d: [number, number, number];
    velocityKmS: number;
    inclinationDeg: number;
    uwoIndex: number;
    resonanceGhz: number;
    frame: string;
  }
> = {
  'OMEGA-1': {
    vector3d: [0.984, 0.178, 0.012],
    velocityKmS: 7.66,
    inclinationDeg: 51.64,
    uwoIndex: 1.0,
    resonanceGhz: 960.0,
    frame: 'ICRF / Earth LEO (960 GHz Quantum Shield Frame)',
  },
  'OMEGA-2': {
    vector3d: [-3.642, 3.712, -0.118],
    velocityKmS: 13.07,
    inclinationDeg: 1.3,
    uwoIndex: 0.99984,
    resonanceGhz: 840.0,
    frame: 'ICRF / Jupiter-Europa Barycentric Frame',
  },
  'OMEGA-3': {
    vector3d: [0.72, -0.69, 0.035],
    velocityKmS: 1.02,
    inclinationDeg: 28.58,
    uwoIndex: 0.99971,
    resonanceGhz: 720.0,
    frame: 'ICRF / Terra-Luna Tactical Range (Apex Citadel)',
  },
  'OMEGA-4': {
    vector3d: [6.78, -6.77, 0.442],
    velocityKmS: 9.69,
    inclinationDeg: 2.48,
    uwoIndex: 0.999912,
    resonanceGhz: 910.0,
    frame: 'ICRF / Saturn-Titan Cryo-Mesh Frame',
  },
  'OMEGA-5': {
    vector3d: [-1.96, -1.956, 0.51],
    velocityKmS: 17.88,
    inclinationDeg: 10.59,
    uwoIndex: 0.99965,
    resonanceGhz: 680.0,
    frame: 'ICRF / Asteroid Main Belt (Ceres Forge)',
  },
  'OMEGA-6': {
    vector3d: [1.075, 1.074, 0.048],
    velocityKmS: 24.07,
    inclinationDeg: 1.85,
    uwoIndex: 1.0,
    resonanceGhz: 940.0,
    frame: 'ICRF / Mars Heliocentric Frame (Rytmika-100-OCR)',
  },
  'OMEGA-7': {
    vector3d: [-21.25, 21.248, -1.12],
    velocityKmS: 5.43,
    inclinationDeg: 1.77,
    uwoIndex: 0.99942,
    resonanceGhz: 820.0,
    frame: 'ICRF / Trans-Neptunian Deep Space (Kuiper Sentinel)',
  },
  'OMEGA-8': {
    vector3d: [0.276, -0.275, 0.048],
    velocityKmS: 47.36,
    inclinationDeg: 7.0,
    uwoIndex: 0.99998,
    resonanceGhz: 890.0,
    frame: 'ICRF / Solar Corona Close-In (Helios Forge)',
  },
  'OMEGA-9': {
    vector3d: [0.992, 0.126, 0.008],
    velocityKmS: 29.78,
    inclinationDeg: 5.14,
    uwoIndex: 1.0,
    resonanceGhz: 960.0,
    frame: 'ICRF / Terra-Luna L1 Lagrange Point (Google HA VPN)',
  },
};

export function computeShipSpacetimeCoordinates(ship: FleetShip): ShipSpacetimeCoords {
  const normId = (ship?.shipId || 'OMEGA-1').toUpperCase();
  const mappedId = replaceLegacyShipRefs(normId).toUpperCase();
  const canonical = CANONICAL_SHIP_COORDS[normId] || CANONICAL_SHIP_COORDS[mappedId];
  if (canonical) {
    const [x, y, z] = canonical.vector3d;
    return {
      shipId: ship.shipId,
      vector3d: [x, y, z],
      vectorDisplay: `[X: ${x >= 0 ? '+' : ''}${x.toFixed(3)} AU, Y: ${y >= 0 ? '+' : ''}${y.toFixed(3)} AU, Z: ${z >= 0 ? '+' : ''}${z.toFixed(3)} AU]`,
      distanceAu: ship.distanceAu,
      orbitalVelocityKmS: canonical.velocityKmS,
      inclinationDeg: canonical.inclinationDeg,
      sector: ship.sector,
      uwoSingularityIndex: canonical.uwoIndex,
      quantumResonanceGhz: canonical.resonanceGhz,
      coordinateFrame: canonical.frame,
    };
  }

  // Fallback for custom ships: deterministic projection
  const dist = Math.max(0.1, ship?.distanceAu || 1.0);
  const hash = Array.from(normId).reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const angle = ((hash % 360) * Math.PI) / 180;
  const x = Number((Math.cos(angle) * dist).toFixed(3));
  const y = Number((Math.sin(angle) * dist).toFixed(3));
  const z = Number(((Math.sin(angle * 2) * dist * 0.05)).toFixed(3));
  const vel = Number((29.8 / Math.sqrt(dist)).toFixed(2));
  const inc = Number(((hash % 45) + 1.2).toFixed(2));

  return {
    shipId: ship.shipId,
    vector3d: [x, y, z],
    vectorDisplay: `[X: ${x >= 0 ? '+' : ''}${x.toFixed(3)} AU, Y: ${y >= 0 ? '+' : ''}${y.toFixed(3)} AU, Z: ${z >= 0 ? '+' : ''}${z.toFixed(3)} AU]`,
    distanceAu: dist,
    orbitalVelocityKmS: vel,
    inclinationDeg: inc,
    sector: ship.sector,
    uwoSingularityIndex: 0.9995,
    quantumResonanceGhz: ship.shieldHarmonicGhz || 960.0,
    coordinateFrame: `ICRF / Heliocentric Autonomous Orbit (${ship.sector})`,
  };
}

export function getShipMissions(
  shipId: string,
  state: OmegaSystemState
): Array<{
  missionId: string;
  codeName: string;
  objective: string;
  progressPct: number;
  status: string;
  executionMode: string;
  targetSector: string;
  isPrimary: boolean;
}> {
  const normId = (shipId || 'OMEGA-1').toUpperCase();
  const results: Array<{
    missionId: string;
    codeName: string;
    objective: string;
    progressPct: number;
    status: string;
    executionMode: string;
    targetSector: string;
    isPrimary: boolean;
  }> = [];

  // 1. Direct matched fleet mission
  const fleetMissions = state.fleetMissions || [];
  const primary = fleetMissions.find((m) =>
    m.leadShip.toUpperCase().startsWith(normId) ||
    m.leadShip.toUpperCase().includes(normId)
  );

  const canonicalTemplate = CANONICAL_SHIP_MISSIONS[normId];
  if (primary) {
    results.push({
      missionId: primary.missionId,
      codeName: primary.codeName,
      objective: primary.objective,
      progressPct: primary.progressPct,
      status: primary.status,
      executionMode: primary.executionMode,
      targetSector: primary.sector,
      isPrimary: true,
    });
  } else if (canonicalTemplate) {
    results.push({
      missionId: canonicalTemplate.missionId,
      codeName: canonicalTemplate.codeName,
      objective: canonicalTemplate.objective,
      progressPct: canonicalTemplate.defaultProgressPct,
      status: 'ACTIVE',
      executionMode: 'LIVE_RING0_ACTIVE',
      targetSector: state.fleetShips?.find((s) => s.shipId === normId)?.sector || 'Układ Słoneczny',
      isPrimary: true,
    });
  }

  // 2. Additional fleet missions in the same sector or general operations
  const ship = state.fleetShips?.find((s) => s.shipId === normId);
  for (const m of fleetMissions) {
    if (primary && m.missionId === primary.missionId) continue;
    if (ship && m.sector && m.sector.toLowerCase().includes(ship.sector.split('/')[0].trim().toLowerCase())) {
      results.push({
        missionId: m.missionId,
        codeName: m.codeName,
        objective: m.objective,
        progressPct: m.progressPct,
        status: m.status,
        executionMode: m.executionMode,
        targetSector: m.sector,
        isPrimary: false,
      });
    }
  }

  // 3. Fallback if empty
  if (results.length === 0) {
    results.push({
      missionId: `MSN-${normId}-GEN-01`,
      codeName: `PATROL & TELEMETRIA ${normId}`,
      objective: `Utrzymanie stałej telemetrii i gotowości bojowo-nawigacyjnej w sektorze ${ship?.sector || 'Słonecznym'}.`,
      progressPct: 100,
      status: 'ACTIVE',
      executionMode: 'SSH_MCP_FEED',
      targetSector: ship?.sector || 'Układ Słoneczny',
      isPrimary: true,
    });
  }

  return results;
}

