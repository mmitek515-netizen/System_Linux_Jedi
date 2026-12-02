import { computeShipSpacetimeCoordinates, getShipMissions, isShipOnline } from './liveFleetSync';
import type { FleetShip, OmegaSystemState } from './types';

export type DetectedVesselSource = 'flagship' | 'proc_registry' | 'deep_scan';

export interface DetectedFleetVessel {
  shipId: string;
  name: string;
  classRole: string;
  source: DetectedVesselSource;
  status: string;
  online: boolean;
  // Telemetria
  reactorPowerMw: number;
  o2ProductionKgDay: number;
  orbitalVelocityKmS: number;
  telemetryLatencyMs: number;
  // Osłony
  shieldFrequencyGhz: number;
  shieldIntegrityPct: number;
  shieldProtocol: string;
  // Kadłub
  hullIntegrityPct: number;
  // Misja
  missionCode: string;
  missionObjective: string;
  missionProgressPct: number;
  // Położenie
  sector: string;
  distanceAu: number;
  coordinates3d: string;
  // Transmisja
  transmissionBandGhz: number;
  transmissionSignalDbm: number;
  transmissionChannel: string;
  transmissionLinkStatus: 'LIVE_RING0_ENCRYPTED' | 'LIVE_RF_BRIDGE' | 'STANDBY_BEACON';
  staticIp: string;
}

export interface DetectedFleetSummary {
  totalDetectedCount: number;
  procRegistryCount: number;
  flagshipCount: number;
  deepScanCount: number;
  onlineCount: number;
  totalPowerMw: number;
  avgHullPct: number;
  avgShieldPct: number;
  shieldFrequencyGhz: number;
}

const REGISTRY_SECTORS: Array<{
  sector: string;
  baseAu: number;
  baseVelKmS: number;
  missionPrefix: string;
  objectiveTemplate: string;
  roleClass: string;
}> = [
  {
    sector: 'Orbita Ziemi (LEO · Tarcza UE)',
    baseAu: 1.0,
    baseVelKmS: 7.66,
    missionPrefix: 'PATROL-LEO',
    objectiveTemplate: 'Wsparcie orbitalnej tarczy Ironclad 960 GHz i monitoring korytarza Ziemia–L1.',
    roleClass: 'Korweta Obrony Orbitalnej',
  },
  {
    sector: 'Układ Ziemia–Księżyc (L1 / Tycho)',
    baseAu: 1.01,
    baseVelKmS: 1.04,
    missionPrefix: 'RELAY-LUNA',
    objectiveTemplate: 'Przekaźnik HA VPN (ML-KEM-1024) i osłona bazy księżycowej LUNA-ARC-11.',
    roleClass: 'Fregata Przekaźnikowa L1',
  },
  {
    sector: 'Orbita Marsa (Fobos / Korytarz Hohmanna)',
    baseAu: 1.52,
    baseVelKmS: 24.07,
    missionPrefix: 'ESCORT-MARS',
    objectiveTemplate: 'Eskorta konwojów Ziemia–Mars i stabilizacja strefy dokowania Fobos-1.',
    roleClass: 'Niszczyciel Eskortowy',
  },
  {
    sector: 'Pas Planetoid (Ceres / Pallas)',
    baseAu: 2.77,
    baseVelKmS: 17.88,
    missionPrefix: 'FORGE-CERES',
    objectiveTemplate: 'Osłona logistyczna barek izotopowych oraz skan sejsmiczno-grawitacyjny pasa.',
    roleClass: 'Krążownik Zaopatrzeniowy',
  },
  {
    sector: 'Sektor Jowisza (Europa / Kallisto / Ganimedes)',
    baseAu: 5.2,
    baseVelKmS: 13.07,
    missionPrefix: 'SHIELD-JOVIAN',
    objectiveTemplate: 'Osłona przeciwpromieniowa tras Europa–Kallisto i wsparcie konwojów medycznych.',
    roleClass: 'Okręt Osłony Magnetycznej',
  },
  {
    sector: 'Sektor Saturna (Tytan / Enceladus)',
    baseAu: 9.54,
    baseVelKmS: 9.69,
    missionPrefix: 'CRYO-TITAN',
    objectiveTemplate: 'Replikacja telemetrii Delta-9 i zabezpieczenie stacji kriogenicznych Tytana.',
    roleClass: 'Jednostka Kriogeniczno-Zwiadowcza',
  },
  {
    sector: 'Rubieże Układu Słonecznego (Neptun / Pas Kuipera)',
    baseAu: 30.06,
    baseVelKmS: 5.43,
    missionPrefix: 'SENTINEL-KUIPER',
    objectiveTemplate: 'Dalekosiężny nasłuch subprzestrzenny i wczesne ostrzeganie granic Układu.',
    roleClass: 'Strażnik Dalekiego Zasięgu',
  },
  {
    sector: 'Sektor Heliosa (Orbita Merkurego / L2)',
    baseAu: 0.39,
    baseVelKmS: 47.36,
    missionPrefix: 'SOLAR-HELIOS',
    objectiveTemplate: 'Kolekcja energii fuzyjnej oraz kalibracja rezonansu tarczy 960 GHz.',
    roleClass: 'Kolektor Plazmowy Heliosa',
  },
];

const DEEP_SCAN_CONTACTS: Array<{
  shipId: string;
  name: string;
  classRole: string;
  sector: string;
  distanceAu: number;
  reactorPowerMw: number;
  shieldFrequencyGhz: number;
  hullIntegrityPct: number;
  missionCode: string;
  missionObjective: string;
  transmissionBandGhz: number;
  transmissionSignalDbm: number;
}> = [
  {
    shipId: 'RECON-KUI-215',
    name: 'CYGNUS-X2 — Sonda & Okręt Dalekiego Nasłuchu',
    classRole: 'Jednostka Dalekiego Zwiadu (Pas Kuipera)',
    sector: 'Rubieże Sektora Sol · Pas Kuipera',
    distanceAu: 38.4,
    reactorPowerMw: 84.5,
    shieldFrequencyGhz: 963.9,
    hullIntegrityPct: 86.4,
    missionCode: 'SOS-DEEP-881',
    missionObjective: 'Przekaz pomiarów subprzestrzennych z rubieży Układu Słonecznego do mostka Omega_1.',
    transmissionBandGhz: 963.9,
    transmissionSignalDbm: -41,
  },
  {
    shipId: 'PATROL-TYC-216',
    name: 'SVL-118 — Jednostka Patrolowa Sektora Tycho',
    classRole: 'Kuter Patrolowo-Taktyczny',
    sector: 'Sektor Księżycowy Tycho–Mare Orientale',
    distanceAu: 1.01,
    reactorPowerMw: 92.0,
    shieldFrequencyGhz: 962.3,
    hullIntegrityPct: 94.0,
    missionCode: 'DISTRESS-TAC-519',
    missionObjective: 'Neutralizacja dryfującej boi zagłuszającej pod osłoną Ironclad 960 GHz.',
    transmissionBandGhz: 962.3,
    transmissionSignalDbm: -31,
  },
  {
    shipId: 'MEDEVAC-VEN-217',
    name: 'ALTAIR-MED-3 — Prom Ratunkowo-Medyczny Floty',
    classRole: 'Jednostka Ewakuacji Orbitalnej',
    sector: 'Sektor Wenusjański · Orbita Górnych Chmur',
    distanceAu: 0.72,
    reactorPowerMw: 78.0,
    shieldFrequencyGhz: 966.0,
    hullIntegrityPct: 88.2,
    missionCode: 'MAYDAY-EVAC-615',
    missionObjective: 'Stabilizacja pierścienia śluzy B i eskortowana korekta wektora z Omega_1.',
    transmissionBandGhz: 966.0,
    transmissionSignalDbm: -35,
  },
  {
    shipId: 'CARGO-JOV-218',
    name: 'VEGA-12 — Frachtowiec Izotopowy Floty',
    classRole: 'Transportowiec Izotopowy Klasy Heavy',
    sector: 'Trasa Ziemia–Europa · Węzeł Jowiszowy',
    distanceAu: 5.18,
    reactorPowerMw: 104.2,
    shieldFrequencyGhz: 963.2,
    hullIntegrityPct: 95.0,
    missionCode: 'RELAY-LINK-772',
    missionObjective: 'Przejście przez pas radiacyjny Jowisza z ładunkiem dla węzłów orbitalnych.',
    transmissionBandGhz: 963.2,
    transmissionSignalDbm: -30,
  },
];

function buildFlagshipDetectedVessel(ship: FleetShip, state: OmegaSystemState, index: number): DetectedFleetVessel {
  const shutdownList = state.omegaCoreCommand?.emergencyShutdownShips || [];
  const online = isShipOnline(ship, shutdownList);
  const overrideBoost = state.omegaCoreCommand?.activeOverrideMode ? 1.12 : 1.0;
  const coords = computeShipSpacetimeCoordinates(ship);
  const missions = getShipMissions(ship.shipId, state);
  const primary = missions[0];
  const bandGhz = Number((960.0 + (index % 9) * 0.4).toFixed(1));
  const latencyMs = Number((0.04 + index * 0.05).toFixed(2));
  const shieldFreq = ship.shieldHarmonicGhz || 960.0;

  return {
    shipId: ship.shipId,
    name: ship.name,
    classRole: ship.classRole,
    source: 'flagship',
    status: !online ? 'ISOLATED_STANDBY' : state.omegaCoreCommand?.activeOverrideMode ? 'OVERRIDE_+12%' : ship.status,
    online,
    reactorPowerMw: Number((ship.reactorPowerMw * overrideBoost).toFixed(1)),
    o2ProductionKgDay: Number(ship.o2ProductionKgDay.toFixed(1)),
    orbitalVelocityKmS: coords.orbitalVelocityKmS,
    telemetryLatencyMs: latencyMs,
    shieldFrequencyGhz: Number(shieldFreq.toFixed(1)),
    shieldIntegrityPct: online ? Number((99.4 - (index % 4) * 0.2).toFixed(1)) : 68.0,
    shieldProtocol: ship.shipId === 'OMEGA-1' ? 'Ironclad 960 GHz · ML-KEM-1024' : 'Ironclad Mesh · Dilithium-5',
    hullIntegrityPct: Number(ship.hullIntegrityPct.toFixed(1)),
    missionCode: primary?.codeName || `OP-${ship.shipId}`,
    missionObjective: primary?.objective || `Zadanie orbitalne jednostki ${ship.shipId}.`,
    missionProgressPct: primary?.progressPct ?? 98,
    sector: ship.sector,
    distanceAu: ship.distanceAu,
    coordinates3d: coords.vectorDisplay,
    transmissionBandGhz: bandGhz,
    transmissionSignalDbm: -24 - (index % 5),
    transmissionChannel:
      ship.shipId === 'OMEGA-1'
        ? 'SSH Ed25519 + MCP /mcp/omega_1 + noVNC WSS'
        : `br-omega-jedi-all · ${bandGhz} GHz`,
    transmissionLinkStatus: ship.shipId === 'OMEGA-1' ? 'LIVE_RING0_ENCRYPTED' : online ? 'LIVE_RF_BRIDGE' : 'STANDBY_BEACON',
    staticIp: ship.staticIp,
  };
}

export function buildDetectedFleetRegistry(state: OmegaSystemState): {
  vessels: DetectedFleetVessel[];
  summary: DetectedFleetSummary;
} {
  const procTotal = Math.max(
    state.fleetShips?.length || 9,
    state.linuxJediDirectives?.fleetRegistryTotalUnits || 214
  );
  const desiredTotal = Math.max(
    procTotal,
    state.linuxJediDirectives?.fleetDetectedDeepSpaceCount || (procTotal >= 214 ? 218 : procTotal)
  );

  const vessels: DetectedFleetVessel[] = [];
  const usedIds = new Set<string>();

  // 1. Live Flagships from Kernel State (OMEGA-1..OMEGA-9)
  const flagships = state.fleetShips || [];
  flagships.forEach((ship, idx) => {
    usedIds.add(ship.shipId.toUpperCase());
    vessels.push(buildFlagshipDetectedVessel(ship, state, idx));
  });

  // 2. Remaining /proc/omega_fleet_registry Units up to procTotal (OMEGA-1..OMEGA-214)
  for (let num = 1; vessels.length < procTotal; num += 1) {
    const shipId = `OMEGA-${num}`;
    if (usedIds.has(shipId)) continue;
    usedIds.add(shipId);

    const tpl = REGISTRY_SECTORS[(num - 1) % REGISTRY_SECTORS.length];
    const angle = ((num * 37) % 360) * (Math.PI / 180);
    const radialJitter = ((num % 11) - 5) * 0.04;
    const dist = Number(Math.max(0.25, tpl.baseAu + radialJitter).toFixed(2));
    const x = Number((Math.cos(angle) * dist).toFixed(3));
    const y = Number((Math.sin(angle) * dist).toFixed(3));
    const z = Number((Math.sin(angle * 2) * dist * 0.06).toFixed(3));
    const powerMw = Number((46.0 + ((num * 13) % 34)).toFixed(1));
    const o2KgDay = Number((18.0 + ((num * 7) % 24) * 0.6).toFixed(1));
    const shieldGhz = Number((880 + ((num * 11) % 81)).toFixed(1));
    const shieldIntegrityPct = Number((95.2 + ((num * 3) % 48) * 0.1).toFixed(1));
    const hullIntegrityPct = Number((94.0 + ((num * 5) % 60) * 0.1).toFixed(1));
    const bandGhz = Number((958.2 + ((num * 3) % 90) * 0.1).toFixed(1));
    const signalDbm = -27 - (num % 14);
    const latencyMs = Number((0.18 + (num % 25) * 0.03).toFixed(2));
    const progressPct = 82 + (num % 19);

    vessels.push({
      shipId,
      name: `Omega_${num} — ${tpl.roleClass}`,
      classRole: `${tpl.roleClass} · Rejestr /proc/omega_fleet_registry`,
      source: 'proc_registry',
      status: 'ONLINE',
      online: true,
      reactorPowerMw: powerMw,
      o2ProductionKgDay: o2KgDay,
      orbitalVelocityKmS: tpl.baseVelKmS,
      telemetryLatencyMs: latencyMs,
      shieldFrequencyGhz: shieldGhz,
      shieldIntegrityPct,
      shieldProtocol: 'Ironclad Mesh · ML-KEM-1024',
      hullIntegrityPct,
      missionCode: `${tpl.missionPrefix}-${String(num).padStart(3, '0')}`,
      missionObjective: tpl.objectiveTemplate,
      missionProgressPct: progressPct,
      sector: tpl.sector,
      distanceAu: dist,
      coordinates3d: `[X: ${x >= 0 ? '+' : ''}${x.toFixed(3)} AU, Y: ${y >= 0 ? '+' : ''}${y.toFixed(3)} AU, Z: ${z >= 0 ? '+' : ''}${z.toFixed(3)} AU]`,
      transmissionBandGhz: bandGhz,
      transmissionSignalDbm: signalDbm,
      transmissionChannel: `br-omega-jedi-all · ${bandGhz} GHz`,
      transmissionLinkStatus: 'LIVE_RF_BRIDGE',
      staticIp: `10.240.${Math.floor(num / 200) + 1}.${(num % 240) + 10}`,
    });
  }

  // 3. Extra Deep-Space / Sector Detected Contacts (> 214)
  if (desiredTotal > procTotal) {
    DEEP_SCAN_CONTACTS.slice(0, desiredTotal - procTotal).forEach((c, idx) => {
      if (usedIds.has(c.shipId)) return;
      usedIds.add(c.shipId);
      const angle = ((220 + idx * 45) * Math.PI) / 180;
      const x = Number((Math.cos(angle) * c.distanceAu).toFixed(3));
      const y = Number((Math.sin(angle) * c.distanceAu).toFixed(3));
      const z = Number((Math.sin(angle * 2) * c.distanceAu * 0.04).toFixed(3));
      vessels.push({
        shipId: c.shipId,
        name: c.name,
        classRole: c.classRole,
        source: 'deep_scan',
        status: 'DETECTED_LIVE_RX',
        online: true,
        reactorPowerMw: c.reactorPowerMw,
        o2ProductionKgDay: 24.0,
        orbitalVelocityKmS: Number((29.8 / Math.sqrt(Math.max(0.2, c.distanceAu))).toFixed(2)),
        telemetryLatencyMs: Number((0.65 + idx * 0.14).toFixed(2)),
        shieldFrequencyGhz: c.shieldFrequencyGhz,
        shieldIntegrityPct: Number((91.5 + idx * 1.4).toFixed(1)),
        shieldProtocol: 'Hyper-Spatial Auto-RX · 960 GHz',
        hullIntegrityPct: c.hullIntegrityPct,
        missionCode: c.missionCode,
        missionObjective: c.missionObjective,
        missionProgressPct: 76 + idx * 4,
        sector: c.sector,
        distanceAu: c.distanceAu,
        coordinates3d: `[X: ${x >= 0 ? '+' : ''}${x.toFixed(3)} AU, Y: ${y >= 0 ? '+' : ''}${y.toFixed(3)} AU, Z: ${z >= 0 ? '+' : ''}${z.toFixed(3)} AU]`,
        transmissionBandGhz: c.transmissionBandGhz,
        transmissionSignalDbm: c.transmissionSignalDbm,
        transmissionChannel: `Hyper-Spatial RX · ${c.transmissionBandGhz} GHz`,
        transmissionLinkStatus: 'LIVE_RF_BRIDGE',
        staticIp: `10.244.10.${215 + idx}`,
      });
    });
  }

  const onlineCount = vessels.filter((v) => v.online).length;
  const totalPowerMw = Number(vessels.reduce((acc, v) => acc + v.reactorPowerMw, 0).toFixed(1));
  const avgHullPct =
    vessels.length > 0
      ? Number((vessels.reduce((acc, v) => acc + v.hullIntegrityPct, 0) / vessels.length).toFixed(1))
      : 0;
  const avgShieldPct =
    vessels.length > 0
      ? Number((vessels.reduce((acc, v) => acc + v.shieldIntegrityPct, 0) / vessels.length).toFixed(1))
      : 0;

  return {
    vessels,
    summary: {
      totalDetectedCount: vessels.length,
      procRegistryCount: vessels.filter((v) => v.source === 'flagship' || v.source === 'proc_registry').length,
      flagshipCount: vessels.filter((v) => v.source === 'flagship').length,
      deepScanCount: vessels.filter((v) => v.source === 'deep_scan').length,
      onlineCount,
      totalPowerMw,
      avgHullPct,
      avgShieldPct,
      shieldFrequencyGhz: state.linuxJediDirectives?.shieldFrequencyGHz || 960,
    },
  };
}

export function filterDetectedFleetRegistry(
  vessels: DetectedFleetVessel[],
  query: string,
  sourceFilter: 'all' | DetectedVesselSource | 'proc_total'
): DetectedFleetVessel[] {
  const q = query.trim().toLowerCase();
  return vessels.filter((v) => {
    if (sourceFilter === 'flagship' && v.source !== 'flagship') return false;
    if (sourceFilter === 'deep_scan' && v.source !== 'deep_scan') return false;
    if (sourceFilter === 'proc_total' && v.source === 'deep_scan') return false;
    if (!q) return true;
    return (
      v.shipId.toLowerCase().includes(q) ||
      v.name.toLowerCase().includes(q) ||
      v.sector.toLowerCase().includes(q) ||
      v.missionCode.toLowerCase().includes(q) ||
      v.missionObjective.toLowerCase().includes(q)
    );
  });
}
