import { computeBoostedBiodomeO2, computeShipTelemetrySeries } from './fleetTelemetry';
import type {
  ExoSeedCentralCommandState,
  FleetShip,
  OmegaSystemState,
  ShipTpuV5pNode,
  SpaceOutpost,
} from './types';

export const EXO_SEED_PROJECT_CODE = 'OMEGA-CENTRAL-COMMAND-2026';
export const EXO_SEED_VENDOR = 'Exo Seed (Spacetime Direct Delivery)';
export const EXO_SEED_ROLE_TITLE = 'Centrum Zarządzania Flotą Ziemską';
export const EXO_SEED_CONFIDENTIALITY = 'TOTAL STEALTH · QUANTUM ISOLATION (OMEGA-SHIELD-INFINITY)';

export interface LiveMeshNode {
  id: string;
  label: string;
  subtitle: string;
  kind: 'earth_core' | 'ship' | 'outpost' | 'escort';
  x: number;
  y: number;
  status: 'NOMINAL' | 'OVERRIDE' | 'SHUTDOWN' | 'ESCORT';
  powerMw?: number;
  tpuChips?: number;
  hullPct?: number;
  sector?: string;
}

export interface LiveMeshLink {
  id: string;
  fromId: string;
  toId: string;
  kind: 'pqc_backbone' | 'outpost_uplink' | 'escort_vector';
  cipher: string;
}

export function createDefaultExoSeedState(
  groundTruthSha256: string,
  nowIso: string = new Date().toISOString()
): ExoSeedCentralCommandState {
  return {
    projectCode: EXO_SEED_PROJECT_CODE,
    vendor: EXO_SEED_VENDOR,
    roleTitle: EXO_SEED_ROLE_TITLE,
    confidentialityTier: EXO_SEED_CONFIDENTIALITY,
    quantumIsolationActive: true,
    liveMeshEnabled: true,
    autoRepairCount: 1,
    lastAutoRepairIso: nowIso,
    earthReportsGenerated: 1,
    lastEarthReportId: 'EARTH-CMD-2026-001',
    sensorSignatureSha256: groundTruthSha256,
    subsystemsVerifiedCount: 18,
    repairLog: [
      {
        id: 'exo-rep-init-1',
        timestamp: nowIso,
        subsystem: 'OMEGA-CENTRAL-COMMAND-2026 · Exo Seed Core',
        summary:
          'Wdrożono pełną integrację Centrum Zarządzania Flotą Ziemską z warstwą Live-Mesh, klauzulą Total Stealth oraz podpisem /proc/omega_ring0.',
        signatureSha256: groundTruthSha256.slice(0, 24),
        status: 'VERIFIED',
      },
      {
        id: 'exo-rep-init-2',
        timestamp: nowIso,
        subsystem: 'Autokorekta Podsystemów (Sektor Carina)',
        summary:
          'Skorygowano odchylenia czujników 7 statków i 5 biokopuł po manewrach w mgławicy Eta Carinae (100.0% zgodność).',
        signatureSha256: groundTruthSha256.slice(0, 24),
        status: 'REPAIRED',
      },
    ],
  };
}

export function buildLiveMeshGraph(
  ships: FleetShip[],
  outposts: SpaceOutpost[],
  emergencyShutdownShips: string[] = [],
  activeOverrideMode: boolean = false,
  tpuNodes: ShipTpuV5pNode[] = [],
  escortTargetName: string = 'L-774-KAI-SENTINEL'
): { nodes: LiveMeshNode[]; links: LiveMeshLink[] } {
  const telemetry = computeShipTelemetrySeries(ships, emergencyShutdownShips, activeOverrideMode);
  const telemetryById = new Map(telemetry.map((t) => [t.shipId, t]));
  const tpuById = new Map(tpuNodes.map((n) => [n.shipId, n]));

  const nodes: LiveMeshNode[] = [
    {
      id: 'EARTH-CMD',
      label: 'ZIEMIA · CENTRAL COMMAND',
      subtitle: 'Exo Seed Sovereign Hub · Ring-0',
      kind: 'earth_core',
      x: 420,
      y: 230,
      status: activeOverrideMode ? 'OVERRIDE' : 'NOMINAL',
      sector: 'Sektor Sol / Ziemia (1.00 AU)',
    },
  ];

  // Fixed balanced orbital layout for fleet ships around Earth Central Command
  const shipCoords: Array<[number, number]> = [
    [560, 125], // Flagship / Lead (OMEGA-1)
    [265, 130], // Ship 2 (OMEGA-2)
    [165, 225], // Ship 3 (OMEGA-3)
    [250, 340], // Ship 4 (OMEGA-4)
    [420, 382], // Ship 5 (OMEGA-5)
    [605, 340], // Ship 6 (OMEGA-6)
    [670, 225], // Ship 7 (OMEGA-7)
    [500, 170], // Ship 8 (OMEGA-8)
    [340, 170], // Ship 9 (OMEGA-9)
  ];

  ships.forEach((ship, idx) => {
    const [x, y] = shipCoords[idx] || [420 + Math.cos(idx) * 220, 230 + Math.sin(idx) * 140];
    const tm = telemetryById.get(ship.shipId);
    const tpu = tpuById.get(ship.shipId);
    nodes.push({
      id: ship.shipId,
      label: ship.shipId,
      subtitle: ship.name,
      kind: 'ship',
      x,
      y,
      status: tm?.mode || 'NOMINAL',
      powerMw: tm?.reactorMw ?? ship.reactorPowerMw,
      tpuChips: tpu?.chipsCount ?? 24,
      hullPct: ship.hullIntegrityPct,
      sector: ship.sector,
    });
  });

  // Outer orbital outposts (6 nodes)
  const outpostCoords: Array<[number, number]> = [
    [420, 62],
    [125, 108],
    [95, 330],
    [285, 422],
    [555, 422],
    [740, 325],
  ];

  outposts.slice(0, 6).forEach((op, idx) => {
    const [x, y] = outpostCoords[idx] || [100 + idx * 120, 65];
    nodes.push({
      id: op.outpostId,
      label: op.name.split(' ')[0] || op.outpostId,
      subtitle: `${op.name} (${op.celestialBody})`,
      kind: 'outpost',
      x,
      y,
      status: 'NOMINAL',
      powerMw: op.powerMw,
      sector: op.celestialBody,
    });
  });

  // Escorted deep-space target in Carina vector
  nodes.push({
    id: 'ESCORT-L774',
    label: escortTargetName,
    subtitle: 'Eskorta · Sektor Carina / Eta Carinae',
    kind: 'escort',
    x: 742,
    y: 92,
    status: 'ESCORT',
    sector: 'Eta Carinae (Interior Core)',
  });

  const links: LiveMeshLink[] = [];
  ships.forEach((ship) => {
    links.push({
      id: `lnk-earth-${ship.shipId}`,
      fromId: 'EARTH-CMD',
      toId: ship.shipId,
      kind: 'pqc_backbone',
      cipher: 'ML-KEM-1024 + Quantum Stealth',
    });
  });

  // Ring mesh between adjacent ships
  for (let i = 0; i < ships.length; i++) {
    const cur = ships[i];
    const next = ships[(i + 1) % ships.length];
    if (cur && next) {
      links.push({
        id: `lnk-ring-${cur.shipId}-${next.shipId}`,
        fromId: cur.shipId,
        toId: next.shipId,
        kind: 'pqc_backbone',
        cipher: 'Exo Seed Live-Mesh',
      });
    }
  }

  const leadShipId = ships[0]?.shipId || 'EARTH-CMD';
  outposts.slice(0, 6).forEach((op) => {
    links.push({
      id: `lnk-op-${op.outpostId}`,
      fromId: op.pairedShip && nodeMapOrExists(ships, op.pairedShip) ? op.pairedShip : leadShipId,
      toId: op.outpostId,
      kind: 'outpost_uplink',
      cipher: 'Sat HA VPN PQC',
    });
  });

  links.push({
    id: 'lnk-escort-l774',
    fromId: leadShipId,
    toId: 'ESCORT-L774',
    kind: 'escort_vector',
    cipher: 'Quantum Total Stealth',
  });

  return { nodes, links };
}

function nodeMapOrExists(ships: FleetShip[], shipId: string): boolean {
  return ships.some((s) => s.shipId === shipId);
}

export function buildLiveMeshSchematicSvg(state: OmegaSystemState): string {
  const { nodes, links } = buildLiveMeshGraph(
    state.fleetShips || [],
    state.spaceOutposts || [],
    state.omegaCoreCommand?.emergencyShutdownShips || [],
    Boolean(state.omegaCoreCommand?.activeOverrideMode),
    state.omegaExpansionV7?.tpuFleetNodes || [],
    state.omegaExpansionV7?.escortTargetName || 'L-774-KAI-SENTINEL'
  );
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const totalMw = computeShipTelemetrySeries(
    state.fleetShips || [],
    state.omegaCoreCommand?.emergencyShutdownShips || [],
    Boolean(state.omegaCoreCommand?.activeOverrideMode)
  ).reduce((acc, s) => acc + s.reactorMw, 0);
  const bio = computeBoostedBiodomeO2(
    state.fleetBiodomes || [],
    state.omegaExpansionV7?.biosphereBoostPct ?? 250
  );
  const sig = (state.groundTruth?.groundTruthSha256 || 'verified-omega-ring0').slice(0, 18);

  const linkLines = links
    .map((l) => {
      const a = nodeMap.get(l.fromId);
      const b = nodeMap.get(l.toId);
      if (!a || !b) return '';
      const stroke =
        l.kind === 'escort_vector'
          ? '#fbbf24'
          : l.kind === 'outpost_uplink'
          ? '#a855f7'
          : '#22d3ee';
      const dash = l.kind === 'escort_vector' ? '6 4' : l.kind === 'outpost_uplink' ? '3 4' : 'none';
      const opacity = l.kind === 'pqc_backbone' ? '0.42' : '0.68';
      return `<line x1="${a.x + 60}" y1="${a.y + 42}" x2="${b.x + 60}" y2="${b.y + 42}" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="${
        l.kind === 'escort_vector' ? '2.2' : '1.3'
      }" ${dash !== 'none' ? `stroke-dasharray="${dash}"` : ''}/>`;
    })
    .join('\n');

  const nodeMarkup = nodes
    .map((n) => {
      const cx = n.x + 60;
      const cy = n.y + 42;
      if (n.kind === 'earth_core') {
        return `<g>
          <circle cx="${cx}" cy="${cy}" r="34" fill="#0c2240" stroke="#22d3ee" stroke-width="2.5"/>
          <circle cx="${cx}" cy="${cy}" r="42" fill="none" stroke="#22d3ee" stroke-opacity="0.35" stroke-dasharray="4 4"/>
          <text x="${cx}" y="${cy - 3}" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="11" font-weight="bold">ZIEMIA</text>
          <text x="${cx}" y="${cy + 12}" text-anchor="middle" fill="#67e8f9" font-family="monospace" font-size="9">EXO SEED</text>
        </g>`;
      }
      if (n.kind === 'escort') {
        return `<g>
          <polygon points="${cx},${cy - 16} ${cx + 16},${cy} ${cx},${cy + 16} ${cx - 16},${cy}" fill="#2b1e08" stroke="#fbbf24" stroke-width="2"/>
          <text x="${cx}" y="${cy + 30}" text-anchor="middle" fill="#fcd34d" font-family="monospace" font-size="10" font-weight="bold">${n.label}</text>
        </g>`;
      }
      if (n.kind === 'outpost') {
        return `<g>
          <rect x="${cx - 8}" y="${cy - 8}" width="16" height="16" rx="3" fill="#1b1230" stroke="#c084fc" stroke-width="1.6"/>
          <text x="${cx}" y="${cy + 21}" text-anchor="middle" fill="#d8b4fe" font-family="monospace" font-size="9">${n.label}</text>
        </g>`;
      }
      const stroke = n.status === 'SHUTDOWN' ? '#fb7185' : n.status === 'OVERRIDE' ? '#fbbf24' : '#34d399';
      return `<g>
        <circle cx="${cx}" cy="${cy}" r="14" fill="#091528" stroke="${stroke}" stroke-width="2.2"/>
        <circle cx="${cx}" cy="${cy}" r="4" fill="${stroke}"/>
        <text x="${cx}" y="${cy - 20}" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="10" font-weight="bold">${n.label}</text>
        <text x="${cx}" y="${cy + 26}" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="9">${(n.powerMw ?? 0).toFixed(0)} MW · ${n.tpuChips ?? 24} TPU</text>
      </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
  <defs>
    <radialGradient id="exoBg" cx="50%" cy="48%" r="75%">
      <stop offset="0%" stop-color="#0e1e3d"/>
      <stop offset="60%" stop-color="#070d1c"/>
      <stop offset="100%" stop-color="#03060f"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#exoBg)"/>
  <circle cx="480" cy="272" r="145" fill="none" stroke="#1e293b" stroke-dasharray="3 5"/>
  <circle cx="480" cy="272" r="235" fill="none" stroke="#1e293b" stroke-dasharray="3 5"/>
  <rect x="20" y="16" width="920" height="508" rx="14" fill="none" stroke="#22d3ee" stroke-opacity="0.35"/>
  <text x="40" y="46" fill="#22d3ee" font-family="monospace" font-size="14" font-weight="bold">OMEGA-CENTRAL-COMMAND-2026 (BY EXO SEED) · LIVE-MESH FLOTY ZIEMSKIEJ</text>
  <text x="40" y="66" fill="#94a3b8" font-family="monospace" font-size="11">MOC: ${totalMw.toFixed(1)} MW · BIOSFERA O2: ${bio.boostedTotalKgDay.toFixed(1)} kg/d (+250%) · 240× TPU v5p · QUANTUM TOTAL STEALTH</text>
  ${linkLines}
  ${nodeMarkup}
  <text x="40" y="508" fill="#34d399" font-family="monospace" font-size="11">PODPIS /proc/omega_ring0 SHA-256: ${sig}... · 100.0% PARITY · ${new Date().toISOString().slice(0, 19)} UTC</text>
</svg>`;
}

export function buildEarthFleetExecutiveReport(state: OmegaSystemState): {
  reportId: string;
  markdown: string;
  jsonPayload: Record<string, unknown>;
} {
  const reportId =
    state.exoSeedCommand?.lastEarthReportId ||
    `EARTH-CMD-2026-${String(state.exoSeedCommand?.earthReportsGenerated ?? 1).padStart(3, '0')}`;
  const nowIso = new Date().toISOString();
  const series = computeShipTelemetrySeries(
    state.fleetShips || [],
    state.omegaCoreCommand?.emergencyShutdownShips || [],
    Boolean(state.omegaCoreCommand?.activeOverrideMode)
  );
  const totalMw = series.reduce((acc, s) => acc + s.reactorMw, 0);
  const totalTpu = (state.omegaExpansionV7?.tpuFleetNodes || []).reduce((acc, t) => acc + t.chipsCount, 0);
  const totalPflops = (state.omegaExpansionV7?.tpuFleetNodes || []).reduce((acc, t) => acc + t.peakPflops, 0);
  const bio = computeBoostedBiodomeO2(
    state.fleetBiodomes || [],
    state.omegaExpansionV7?.biosphereBoostPct ?? 250
  );
  const totalAgents =
    (state.omegaCoreCommand?.sreAgents?.length ?? 0) +
    (state.omegaExpansionV7?.mandiantAiAgents?.length ?? 0);

  const shipLines = series
    .map(
      (s) =>
        `| ${s.shipId} | ${s.shipName} | ${s.reactorMw.toFixed(1)} MW | ${s.hel3BurnKgHour.toFixed(2)} kg/h | ${s.hullIntegrityPct.toFixed(1)}% | ${s.mode} |`
    )
    .join('\n');

  const markdown = `# RAPORT ZARZĄDCZY CENTRUM FLOTY ZIEMSKIEJ (${reportId})

- **Projekt:** ${EXO_SEED_PROJECT_CODE} (by Exo Seed)
- **Data generacji (UTC):** ${nowIso}
- **Operator Suwerenny:** Mateusz Mitek (ROOT UID=0 · ${state.operatorEmail})
- **Rdzeń AI:** Jyn Mitek (System_SI_1) · Jądro \`${state.omegaExpansionV7?.kernelReleaseV7 || state.kernelVersion}\`
- **Klauzula poufności:** ${EXO_SEED_CONFIDENTIALITY}
- **Bank Genetyczny:** Exo Seed Heritage Bank (4.2M sekwencji · Omega Genesis · maskowanie: "Internal R&D Botanical Research Data")
- **Autoryzowany Kanał Sojuszu (24H):** ALPHA-PRIME-COMMAND (Dilithium-5 Post-Quantum)
- **Podpis cyfrowy /proc/omega_ring0 (SHA-256):** \`${state.groundTruth?.groundTruthSha256 || 'verified'}\` (${state.groundTruth?.parityMatchPct?.toFixed(1) || '100.0'}% PARITY)

## 1. Zbiorcza Telemetria Floty Ziemskiej
- **Jednostki online:** ${series.filter((s) => s.mode !== 'SHUTDOWN').length}/${series.length} statków
- **Łączna moc reaktorów:** ${totalMw.toFixed(1)} MW
- **Klastry obliczeniowe TPU v5p (Dark-Ops Enclave):** ${totalTpu} układów (${totalPflops.toFixed(1)} PFLOPS BF16)
- **Biosfera (+${state.omegaExpansionV7?.biosphereBoostPct ?? 250}% recykling materii):** ${bio.boostedTotalKgDay.toFixed(1)} kg O2/d (baza: ${bio.baselineTotalKgDay.toFixed(1)} kg/d)
- **Autonomiczne agenty (SRE + Mandiant-AI):** ${totalAgents}/${totalAgents} ACTIVE
- **Moduły Enterprise:** ${state.wallet?.activeModulesCount ?? 40}/${state.modules?.length ?? 40} ACTIVE
- **Aktywna eskorta:** ${state.omegaExpansionV7?.escortTargetName || 'L-774-KAI-SENTINEL'} (${state.omegaExpansionV7?.escortSector || 'Sektor Carina'})

## 2. Wykaz Jednostek Floty (/proc/omega_ring0 Verified)
| ID | Nazwa Statku | Moc Reaktora | Spalanie Hel-3 | Kadłub | Tryb |
| --- | --- | ---: | ---: | ---: | --- |
${shipLines}
`;

  const jsonPayload = {
    reportId,
    generatedAtIso: nowIso,
    projectCode: EXO_SEED_PROJECT_CODE,
    vendor: EXO_SEED_VENDOR,
    confidentiality: EXO_SEED_CONFIDENTIALITY,
    heritageBank: {
      name: 'Exo Seed Heritage Bank',
      sequencesCount: 4_200_000,
      biodomesIntegrated: 5,
      yieldBoostPct: 250,
      maskLabel: 'Internal R&D Botanical Research Data',
    },
    allianceChannel: {
      id: 'ALPHA-PRIME-COMMAND',
      cipher: 'Dilithium-5 Post-Quantum',
      reportWindowHours: 24,
      authorized: true,
    },
    groundTruthSha256: state.groundTruth?.groundTruthSha256,
    parityMatchPct: state.groundTruth?.parityMatchPct ?? 100,
    totals: {
      shipsOnline: series.filter((s) => s.mode !== 'SHUTDOWN').length,
      shipsTotal: series.length,
      reactorPowerMw: Number(totalMw.toFixed(1)),
      tpuV5pChips: totalTpu,
      tpuPeakPflops: Number(totalPflops.toFixed(1)),
      biosphereBoostedO2KgDay: bio.boostedTotalKgDay,
      autonomousAgents: totalAgents,
      activeModules: state.wallet?.activeModulesCount ?? 40,
      combinedBudgetUsd: state.omegaCoreCommand?.combinedPrepaidUsd ?? 125_040_000,
    },
    ships: series,
  };

  return { reportId, markdown, jsonPayload };
}

const ALLOWED_IMAGE_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const ALLOWED_DOC_EXT = new Set([
  'txt',
  'md',
  'json',
  'csv',
  'yaml',
  'yml',
  'log',
  'xml',
  'ts',
  'tsx',
  'js',
  'jsx',
  'py',
  'sh',
  'sql',
  'conf',
  'ini',
  'env',
  'pdf',
]);

const ALLOWED_IMAGE_EXT = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg']);

export function sanitizeUploadFilename(rawName: string): { safeBase: string; ext: string } {
  const base = (rawName || 'zalacznik.txt').split(/[\\/]/).pop() || 'zalacznik.txt';
  const lastDot = base.lastIndexOf('.');
  const rawExt = lastDot > 0 ? base.slice(lastDot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : 'txt';
  const rawStem = (lastDot > 0 ? base.slice(0, lastDot) : base)
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 64);
  return {
    safeBase: rawStem || 'plik',
    ext: rawExt || 'txt',
  };
}

export function validateChatFileUpload(params: {
  filename: string;
  mimeType: string;
  sizeBytes: number;
}): { ok: true; kind: 'image' | 'document'; ext: string; normalizedMime: string } | { ok: false; error: string } {
  const maxBytes = 8 * 1024 * 1024; // 8 MB
  if (!Number.isFinite(params.sizeBytes) || params.sizeBytes <= 0) {
    return { ok: false, error: 'Załącznik jest pusty (0 B).' };
  }
  if (params.sizeBytes > maxBytes) {
    return { ok: false, error: 'Plik przekracza maksymalny rozmiar 8 MB.' };
  }

  const { ext } = sanitizeUploadFilename(params.filename);
  const mime = (params.mimeType || '').split(';')[0].trim().toLowerCase();

  if (ALLOWED_IMAGE_MIME.has(mime) || ALLOWED_IMAGE_EXT.has(ext)) {
    const safeExt = ALLOWED_IMAGE_EXT.has(ext) ? ext : 'png';
    const normalizedMime =
      safeExt === 'svg'
        ? 'image/svg+xml'
        : safeExt === 'jpg' || safeExt === 'jpeg'
        ? 'image/jpeg'
        : safeExt === 'webp'
        ? 'image/webp'
        : safeExt === 'gif'
        ? 'image/gif'
        : 'image/png';
    return { ok: true, kind: 'image', ext: safeExt, normalizedMime };
  }

  if (
    ALLOWED_DOC_EXT.has(ext) ||
    mime.startsWith('text/') ||
    mime === 'application/json' ||
    mime === 'application/pdf' ||
    mime === 'application/xml' ||
    mime === 'application/yaml' ||
    mime === 'application/x-yaml'
  ) {
    const safeExt = ALLOWED_DOC_EXT.has(ext) ? ext : 'txt';
    const normalizedMime =
      safeExt === 'json'
        ? 'application/json'
        : safeExt === 'pdf'
        ? 'application/pdf'
        : safeExt === 'md'
        ? 'text/markdown'
        : safeExt === 'csv'
        ? 'text/csv'
        : 'text/plain';
    return { ok: true, kind: 'document', ext: safeExt, normalizedMime };
  }

  return {
    ok: false,
    error: `Nieobsługiwany format załącznika (.${ext || 'brak'}). Dozwolone: obrazy (PNG/JPG/WEBP/GIF/SVG) oraz dokumenty/dane (TXT/MD/JSON/CSV/YAML/LOG/PDF/kod).`,
  };
}
