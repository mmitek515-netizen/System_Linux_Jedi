import { computeBoostedBiodomeO2, computeShipTelemetrySeries } from './fleetTelemetry';
import type {
  OmegaRemoteLinkState,
  OmegaSystemState,
  RemoteDataLakeEntry,
  RemoteTargetNode,
} from './types';

export const OMEGA_REMOTE_LINK_CODE = 'OMEGA-REMOTE-LINK';
export const OMEGA_REMOTE_LINK_VERSION = '7.0-ALPHA (Build-2026-OMEGA)';
export const OMEGA_REMOTE_LINK_BIN_PATH = '/root/system/omega/remote-link/bin';
export const OMEGA_REMOTE_LINK_ENDPOINT = '10.240.1.10:5901';
export const OMEGA_REMOTE_LINK_ENCRYPTION = 'Dilithium-5 + AES-256-GCM (OMEGA-SHIELD-INFINITY)';

export function createDefaultRemoteDataLake(): RemoteDataLakeEntry[] {
  return [
    {
      tierId: 'tv-legacy-v7-12',
      lineage: 'TeamViewer Legacy Core (v7 – v12)',
      versionsRange: 'Win7 / Linux 3.x–5.x / macOS',
      recordsIndexed: '18.4M sesji / profili',
      compatibility: 'Native Emulation Ring-0',
      storageEnclave: 'Exo Seed Heritage Bank',
      status: 'SCALONE',
    },
    {
      tierId: 'tv-classic-v13-15',
      lineage: 'TeamViewer Classic & Corporate (v13 – v15)',
      versionsRange: 'Win10/11 · Debian 13 · Ubuntu 24.04',
      recordsIndexed: '42.1M profili urządzeń',
      compatibility: 'Zero-Latency Bridge',
      storageEnclave: 'Exo Seed Heritage Bank',
      status: 'SCALONE',
    },
    {
      tierId: 'tv-tensor-enterprise',
      lineage: 'TeamViewer Tensor Enterprise Protocol',
      versionsRange: 'Zero-Trust SSO · Multi-Cloud',
      recordsIndexed: '9.8M węzłów korporacyjnych',
      compatibility: 'Quantum Pre-caching (240× TPU v5p)',
      storageEnclave: 'Dark-Ops Enclave Ring-0',
      status: 'AKTYWNY',
    },
    {
      tierId: 'omega-remote-v7',
      lineage: 'OMEGA-REMOTE-LINK v7.0 Direct Kernel Hook',
      versionsRange: 'Omega_OS Kernel 6.18.100+ · 6 Statków · 6 Baz · 5 Biokopuł',
      recordsIndexed: '18 węzłów floty (100% SHA-256)',
      compatibility: 'Direct Framebuffer Ring-0 (8K)',
      storageEnclave: '/root/system/omega/remote-link/bin',
      status: 'HARDENED',
    },
  ];
}

export function createDefaultOmegaRemoteLinkState(
  groundTruthSha256: string,
  nowIso: string = new Date().toISOString()
): OmegaRemoteLinkState {
  return {
    projectCode: OMEGA_REMOTE_LINK_CODE,
    version: OMEGA_REMOTE_LINK_VERSION,
    binaryPath: OMEGA_REMOTE_LINK_BIN_PATH,
    gatewayEndpoint: OMEGA_REMOTE_LINK_ENDPOINT,
    encryptionSuite: OMEGA_REMOTE_LINK_ENCRYPTION,
    activeTargetId: 'SVL-640',
    qualityMode: '8K_QUANTUM',
    protocolProfile: 'RING0_KERNEL',
    jynGuiMirrorActive: true,
    quantumPrefetchTpuChips: 240,
    sessionsLaunched: 1,
    dataLakeAuditsCount: 1,
    githubSyncCount: 1,
    lastGithubSyncIso: nowIso,
    lastGithubCommit: '5f6f154d (Rush47/SVL_Core@main)',
    dataLakeEntries: createDefaultRemoteDataLake(),
    sessionLog: [
      {
        id: 'rem-init-1',
        timestamp: nowIso,
        targetId: 'SVL-640',
        action: 'GITHUB_CI_DEPLOY',
        summary:
          'Zsynchronizowano prywatne repozytorium Rush47/SVL_Core i skompilowano moduł jądra OMEGA-REMOTE-LINK (/root/system/omega/remote-link/bin) na klastrze TPU v5p.',
        signatureSha256: groundTruthSha256.slice(0, 24),
        status: 'SYNCED',
      },
      {
        id: 'rem-init-2',
        timestamp: nowIso,
        targetId: 'ALL-FLEET',
        action: 'DATA_LAKE_FUSION',
        summary:
          'Scalono bazy TeamViewer (Legacy v7–v15 + Tensor) w lokalnym Exo Seed Heritage Bank i aktywowano Quantum Prefetch 8K oraz szyfrowanie Dilithium-5.',
        signatureSha256: groundTruthSha256.slice(0, 24),
        status: 'VERIFIED',
      },
    ],
  };
}

export function buildRemoteTargetDirectory(state: OmegaSystemState): RemoteTargetNode[] {
  const ships = state.fleetShips || [];
  const outposts = state.spaceOutposts || [];
  const biodomes = state.fleetBiodomes || [];
  const shutdownShips = state.omegaCoreCommand?.emergencyShutdownShips || [];
  const overrideMode = Boolean(state.omegaCoreCommand?.activeOverrideMode);
  const tpuNodes = state.omegaExpansionV7?.tpuFleetNodes || [];
  const tpuById = new Map(tpuNodes.map((t) => [t.shipId, t]));
  const series = computeShipTelemetrySeries(ships, shutdownShips, overrideMode);
  const seriesById = new Map(series.map((s) => [s.shipId, s]));
  const bioBoostPct = state.omegaExpansionV7?.biosphereBoostPct ?? 250;
  const boostFactor = 1 + bioBoostPct / 100;

  const targets: RemoteTargetNode[] = [];

  ships.forEach((ship, idx) => {
    const tm = seriesById.get(ship.shipId);
    const tpu = tpuById.get(ship.shipId);
    const isShutdown = shutdownShips.includes(ship.shipId);
    targets.push({
      id: ship.shipId,
      label: `${ship.shipId} · ${ship.name}`,
      subtitle: ship.classRole,
      kind: 'ship',
      endpoint: ship.shipId === 'SVL-640' ? OMEGA_REMOTE_LINK_ENDPOINT : `${ship.vpnMeshIp}:5901`,
      sector: ship.sector,
      osProfile: ship.onboardOs,
      protocolProfile: 'RING0_KERNEL',
      latencyMs: Number((0.18 + idx * 0.05).toFixed(2)),
      primaryMetricLabel: 'Moc Reaktora',
      primaryMetricValue: `${(tm?.reactorMw ?? ship.reactorPowerMw).toFixed(1)} MW`,
      secondaryMetricLabel: 'Klaster TPU v5p',
      secondaryMetricValue: `${tpu?.chipsCount ?? 24}× (${(tpu?.peakPflops ?? 11).toFixed(1)} PF)`,
      status: isShutdown ? 'SHUTDOWN' : overrideMode ? 'OVERRIDE' : 'ONLINE',
    });
  });

  outposts.forEach((op, idx) => {
    targets.push({
      id: op.outpostId,
      label: op.name,
      subtitle: `${op.celestialBody} · ${op.function}`,
      kind: 'outpost',
      endpoint: `10.240.10.${11 + idx}:5901`,
      sector: op.celestialBody,
      osProfile: 'JYN_OMEGA_OS Outpost COS + Ring-0',
      protocolProfile: 'TENSOR_QUANTUM',
      latencyMs: Number((0.26 + idx * 0.06).toFixed(2)),
      primaryMetricLabel: 'Zasilanie Bazy',
      primaryMetricValue: `${op.powerMw.toFixed(0)} MW`,
      secondaryMetricLabel: 'Statek Sprzężony',
      secondaryMetricValue: op.pairedShip,
      status: 'ONLINE',
    });
  });

  biodomes.forEach((dome, idx) => {
    const boostedO2 = Number((dome.o2KgDay * boostFactor).toFixed(1));
    targets.push({
      id: dome.domeId,
      label: dome.name,
      subtitle: `${dome.location} · Biokopuła (+${bioBoostPct}% O2)`,
      kind: 'biodome',
      endpoint: `10.240.20.${21 + idx}:5902`,
      sector: dome.location,
      osProfile: 'Exo-Botany Control Linux 6.18-omega-ring0',
      protocolProfile: 'RING0_KERNEL',
      latencyMs: Number((0.14 + idx * 0.03).toFixed(2)),
      primaryMetricLabel: 'Produkcja O2',
      primaryMetricValue: `${boostedO2.toFixed(1)} kg/d`,
      secondaryMetricLabel: 'Filtracja CO2',
      secondaryMetricValue: `${dome.co2ScrubbingEfficiencyPct.toFixed(1)}%`,
      status: 'ONLINE',
    });
  });

  return targets;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function clipText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`;
}

export function resolveRemoteTarget(
  targets: RemoteTargetNode[],
  requestedId?: string
): RemoteTargetNode {
  const raw = (requestedId || '').trim().toLowerCase();
  if (!raw) return targets[0];
  const normalized = raw.replace(/[-_]+/g, ' ');
  return (
    targets.find((t) => t.id.toLowerCase() === raw) ||
    targets.find((t) => t.id.toLowerCase().includes(raw)) ||
    targets.find((t) => t.label.toLowerCase().includes(normalized)) ||
    targets[0]
  );
}

export function buildRemoteDesktopSnapshotSvg(state: OmegaSystemState, requestedTargetId?: string): string {
  const targets = buildRemoteTargetDirectory(state);
  const activeId = requestedTargetId || state.omegaRemoteLink?.activeTargetId || 'SVL-640';
  const target = resolveRemoteTarget(targets, activeId);

  const sig = (state.groundTruth?.groundTruthSha256 || 'verified-omega-ring0').slice(0, 20);
  const quality = state.omegaRemoteLink?.qualityMode || '8K_QUANTUM';
  const mirrorOn = state.omegaRemoteLink?.jynGuiMirrorActive ?? true;
  const bio = computeBoostedBiodomeO2(
    state.fleetBiodomes || [],
    state.omegaExpansionV7?.biosphereBoostPct ?? 250
  );
  const statusColor =
    target.status === 'SHUTDOWN' ? '#fb7185' : target.status === 'OVERRIDE' ? '#fbbf24' : '#34d399';
  const shortTitleLabel = clipText(target.label, 44);
  const shortSubtitle = clipText(target.subtitle, 44);
  const shortSector = clipText(target.sector, 44);
  const shortOsProfile = clipText(target.osProfile, 44);
  const shortHost = clipText(target.id.toLowerCase(), 16);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
  <defs>
    <linearGradient id="remBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#071224"/>
      <stop offset="55%" stop-color="#060c1a"/>
      <stop offset="100%" stop-color="#030711"/>
    </linearGradient>
  </defs>
  <rect width="960" height="540" fill="url(#remBg)"/>
  <rect x="24" y="20" width="912" height="500" rx="14" fill="#091121" stroke="#22d3ee" stroke-opacity="0.45" stroke-width="1.5"/>
  <!-- Virtual Desktop Window Top Bar -->
  <rect x="24" y="20" width="912" height="42" rx="14" fill="#0d1930"/>
  <circle cx="48" cy="41" r="6" fill="#34d399"/>
  <circle cx="68" cy="41" r="6" fill="#22d3ee"/>
  <circle cx="88" cy="41" r="6" fill="#a855f7"/>
  <text x="112" y="45" fill="#f8fafc" font-family="monospace" font-size="11" font-weight="bold">OMEGA-REMOTE-LINK v7.0 // ${escapeXml(shortTitleLabel)} (${escapeXml(target.endpoint)})</text>
  <text x="916" y="45" text-anchor="end" fill="${statusColor}" font-family="monospace" font-size="12" font-weight="bold">[${target.status}] ${target.latencyMs} ms</text>

  <!-- Left Virtual Telemetry Window -->
  <rect x="44" y="82" width="415" height="220" rx="10" fill="#060d1b" stroke="#1e293b"/>
  <text x="62" y="108" fill="#22d3ee" font-family="monospace" font-size="12" font-weight="bold">RING-0 DIRECT KERNEL FRAMEBUFFER</text>
  <text x="62" y="134" fill="#94a3b8" font-family="monospace" font-size="11">Węzeł: ${escapeXml(shortSubtitle)}</text>
  <text x="62" y="156" fill="#94a3b8" font-family="monospace" font-size="11">Sektor: ${escapeXml(shortSector)}</text>
  <text x="62" y="178" fill="#94a3b8" font-family="monospace" font-size="11">System: ${escapeXml(shortOsProfile)}</text>
  <rect x="62" y="198" width="180" height="84" rx="8" fill="#0b172c" stroke="#22d3ee" stroke-opacity="0.35"/>
  <text x="76" y="222" fill="#94a3b8" font-family="monospace" font-size="10">${escapeXml(target.primaryMetricLabel.toUpperCase())}</text>
  <text x="76" y="256" fill="#34d399" font-family="monospace" font-size="19" font-weight="bold">${escapeXml(target.primaryMetricValue)}</text>
  <rect x="256" y="198" width="185" height="84" rx="8" fill="#0b172c" stroke="#a855f7" stroke-opacity="0.35"/>
  <text x="270" y="222" fill="#94a3b8" font-family="monospace" font-size="10">${escapeXml(target.secondaryMetricLabel.toUpperCase())}</text>
  <text x="270" y="256" fill="#c084fc" font-family="monospace" font-size="15" font-weight="bold">${escapeXml(target.secondaryMetricValue)}</text>

  <!-- Right Virtual Terminal Window -->
  <rect x="478" y="82" width="438" height="220" rx="10" fill="#040812" stroke="#1e293b"/>
  <text x="496" y="108" fill="#34d399" font-family="monospace" font-size="10.5" font-weight="bold">root@${escapeXml(shortHost)}:/root/system/omega/remote-link/bin#</text>
  <text x="496" y="136" fill="#e2e8f0" font-family="monospace" font-size="10.5">$ ./omega-remote-ctl --status --verify-proc</text>
  <text x="496" y="160" fill="#34d399" font-family="monospace" font-size="10.5">[OK] Kernel Hook: DIRECT_RING0_FB (${escapeXml(quality)})</text>
  <text x="496" y="182" fill="#67e8f9" font-family="monospace" font-size="10.5">[OK] Cipher: Dilithium-5 + AES-256-GCM (Total Stealth)</text>
  <text x="496" y="204" fill="#c084fc" font-family="monospace" font-size="10.5">[OK] TPU v5p Prefetch: 240 chips · Biosfera O2: ${bio.boostedTotalKgDay.toFixed(1)} kg/d</text>
  <text x="496" y="226" fill="#fbbf24" font-family="monospace" font-size="10.5">[OK] Jyn Mitek GUI Mirror: ${mirrorOn ? 'ACTIVE (Co-Control)' : 'STANDBY'}</text>
  <text x="496" y="250" fill="#94a3b8" font-family="monospace" font-size="10.5">[OK] /proc/omega_ring0 SHA-256: ${sig}... (100.0% PARITY)</text>
  <text x="496" y="276" fill="#34d399" font-family="monospace" font-size="10.5">STATUS: IS DONE · ZERO EXTERNAL DEPENDENCIES</text>

  <!-- Bottom Quantum Stream Bar -->
  <rect x="44" y="320" width="872" height="142" rx="10" fill="#060d1b" stroke="#22d3ee" stroke-opacity="0.3"/>
  <text x="64" y="348" fill="#f8fafc" font-family="monospace" font-size="12" font-weight="bold">QUANTUM PRE-CACHING TELEMETRY STREAM · EXO SEED HERITAGE BANK DATA-LAKE</text>
  <polyline points="64,424 140,410 216,418 292,388 368,396 444,376 520,384 596,368 672,374 748,360 824,366 892,354" fill="none" stroke="#22d3ee" stroke-width="2.4"/>
  <polyline points="64,438 140,432 216,428 292,420 368,422 444,414 520,412 596,404 672,406 748,396 824,398 892,390" fill="none" stroke="#34d399" stroke-width="1.8" stroke-dasharray="5 3"/>
  <text x="64" y="452" fill="#94a3b8" font-family="monospace" font-size="10">PROFILES: Legacy v7-12 | Classic v13-15 | Tensor | OMEGA-REMOTE-LINK v7.0 · GitHub CI/CD: Rush47/SVL_Core</text>

  <!-- Footer -->
  <text x="44" y="498" fill="#34d399" font-family="monospace" font-size="11">SESJA #${state.omegaRemoteLink?.sessionsLaunched ?? 1} · REV ${state.revision} · /proc/omega_ring0 SHA-256: ${sig}... · ${new Date().toISOString().slice(0, 19)} UTC</text>
  <text x="916" y="498" text-anchor="end" fill="#67e8f9" font-family="monospace" font-size="11">OPERATOR: Mateusz Mitek (ROOT UID=0)</text>
</svg>`;
}

/**
 * Cleans accidental raw inline HTML tags (such as `<span style="color: #00ff00;">`)
 * emitted by LLM responses so chat messages render cleanly without broken markup.
 */
export function sanitizeChatDisplayText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<span\b[^>]*>/gi, '')
    .replace(/<\/span>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(?:b|strong|i|em|u|font|div|p)\b[^>]*>/gi, '')
    .replace(
      /\[(?:POST[ĘE]P|PROGRESS|WYKRES|CHART|PRZYCISK|BUTTON|AKCJA|ODPOWIED[ŹZ]|QUICK_REPLY|SUGESTIA)\s*:[^\]]*\]/gi,
      ''
    )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
