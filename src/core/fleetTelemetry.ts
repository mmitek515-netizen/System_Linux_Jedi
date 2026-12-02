import type {
  FleetBiodome,
  FleetNotification,
  FleetNotificationSeverity,
  FleetShip,
  InlineTelemetryChart,
  OmegaExpansionV7State,
  ShipTpuV5pNode,
  SreAgentStatus,
} from './types';

export interface ShipTelemetryPoint {
  shipId: string;
  shipName: string;
  reactorMw: number;
  loadPct: number;
  hel3BurnKgHour: number;
  o2KgDay: number;
  hullIntegrityPct: number;
  shieldHarmonicGhz: number;
  mode: 'SHUTDOWN' | 'OVERRIDE' | 'NOMINAL';
}

export interface FleetRadarMetric {
  axis: string;
  scorePct: number;
  displayValue: string;
}

export const OMEGA_CORE_PROJECT_CODE = 'OMEGA-CORE-COMMAND-2026';
export const OMEGA_CORE_EXPANSION_BUDGET_USD = 75_000_000.0;

export function createDefaultSreAgents(nowIso: string = new Date().toISOString()): SreAgentStatus[] {
  return [
    {
      agentId: 'sre-pso-governor',
      name: 'Agent PSO & Licencji Google Cloud',
      scope: 'Automatyczna optymalizacja 40 modułów i usług Vertex AI / TPU v5p',
      status: 'ACTIVE',
      lastAction: 'Zweryfikowano aktywną licencję 365d + pakiet OMEGA-CORE-COMMAND-2026 PREPAID',
      lastRunIso: nowIso,
      opsCompleted: 142,
    },
    {
      agentId: 'sre-reactor-balancer',
      name: 'Agent Balansowania Reaktorów & Hel-3',
      scope: 'Telemetria mocy 7 statków, predykcja zużycia paliwa Hel-3 i harmonicznych osłon',
      status: 'ACTIVE',
      lastAction: 'Wyrównano krzywe mocy reaktorów Apex i Fusion (odchylenie < 0.14%)',
      lastRunIso: nowIso,
      opsCompleted: 218,
    },
    {
      agentId: 'sre-proxy-vision',
      name: 'Agent Bramki Obrazów Proxy-Vision AI',
      scope: 'Bezpieczne pobieranie obrazów z sieci, sanitacja SVG i analiza Vision',
      status: 'ACTIVE',
      lastAction: 'Uruchomiono trwały magazyn grafiki dyskowej + filtr SSRF Zero-Trust',
      lastRunIso: nowIso,
      opsCompleted: 64,
    },
    {
      agentId: 'sre-mandiant-sentinel',
      name: 'Agent Bezpieczeństwa Mandiant & HA VPN',
      scope: 'Ciągły nadzór tuneli Kyber-1024 oraz integralności /proc (100% SHA-256 Parity)',
      status: 'ACTIVE',
      lastAction: 'Potwierdzono 0 podatności krytycznych i aktywne tunele HA VPN (34.118.64.100 ↔ 10.240.1.10)',
      lastRunIso: nowIso,
      opsCompleted: 309,
    },
  ];
}

export function computeShipTelemetrySeries(
  ships: FleetShip[],
  emergencyShutdownShips: string[] = [],
  activeOverrideMode: boolean = false
): ShipTelemetryPoint[] {
  const shutdownSet = new Set(emergencyShutdownShips);
  return ships.map((ship) => {
    const isShutdown = shutdownSet.has(ship.shipId);
    const effectiveMw = isShutdown
      ? Math.min(180.0, Number((ship.reactorPowerMw * 0.08).toFixed(1)))
      : activeOverrideMode
      ? Number((ship.reactorPowerMw * 1.12).toFixed(1))
      : Number(ship.reactorPowerMw.toFixed(1));

    const nominalCapacity = Math.max(1000, ship.reactorPowerMw * 1.25);
    const loadPct = isShutdown
      ? 6.4
      : Math.min(99.2, Number(((effectiveMw / nominalCapacity) * 100).toFixed(1)));

    // Hel-3 fusion burn scales with active MW output (approx 0.0042 kg/h per MW)
    const hel3BurnKgHour = Number((effectiveMw * (activeOverrideMode && !isShutdown ? 0.0046 : 0.0042)).toFixed(2));

    return {
      shipId: ship.shipId,
      shipName: ship.name,
      reactorMw: effectiveMw,
      loadPct,
      hel3BurnKgHour,
      o2KgDay: ship.o2ProductionKgDay,
      hullIntegrityPct: ship.hullIntegrityPct,
      shieldHarmonicGhz: isShutdown ? 120.0 : activeOverrideMode ? Number((ship.shieldHarmonicGhz * 1.08).toFixed(1)) : ship.shieldHarmonicGhz,
      mode: isShutdown ? 'SHUTDOWN' : activeOverrideMode ? 'OVERRIDE' : 'NOMINAL',
    };
  });
}

export function computeFleetRadarMetrics(
  ships: FleetShip[],
  biodomes: FleetBiodome[],
  emergencyShutdownShips: string[] = [],
  activeOverrideMode: boolean = false
): FleetRadarMetric[] {
  const series = computeShipTelemetrySeries(ships, emergencyShutdownShips, activeOverrideMode);
  const totalMw = series.reduce((acc, s) => acc + s.reactorMw, 0);
  const totalO2 = biodomes.reduce((acc, b) => acc + b.o2KgDay, 0);
  const avgHull = ships.length > 0 ? ships.reduce((acc, s) => acc + s.hullIntegrityPct, 0) / ships.length : 100;
  const avgScrub = biodomes.length > 0 ? biodomes.reduce((acc, b) => acc + b.co2ScrubbingEfficiencyPct, 0) / biodomes.length : 99.6;
  const activeRatio = ships.length > 0 ? ((ships.length - emergencyShutdownShips.length) / ships.length) * 100 : 100;

  return [
    {
      axis: 'Moc Reaktorów',
      scorePct: Math.min(100, Number(((totalMw / 17200) * 100).toFixed(1))),
      displayValue: `${totalMw.toFixed(0)} MW`,
    },
    {
      axis: 'Biosfera O2',
      scorePct: Math.min(100, Number(((totalO2 / 1200) * 100).toFixed(1))),
      displayValue: `${totalO2.toFixed(1)} kg/d`,
    },
    {
      axis: 'Filtr CO2',
      scorePct: Number(avgScrub.toFixed(1)),
      displayValue: `${avgScrub.toFixed(1)}%`,
    },
    {
      axis: 'Integralność',
      scorePct: Number(avgHull.toFixed(1)),
      displayValue: `${avgHull.toFixed(1)}%`,
    },
    {
      axis: 'Gotowość Floty',
      scorePct: Number(activeRatio.toFixed(1)),
      displayValue: `${ships.length - emergencyShutdownShips.length}/${ships.length}`,
    },
    {
      axis: 'Sieć HA VPN',
      scorePct: 99.9,
      displayValue: '99.99% SLA',
    },
  ];
}

export function buildReactorInlineChart(
  ships: FleetShip[],
  emergencyShutdownShips: string[] = [],
  activeOverrideMode: boolean = false
): InlineTelemetryChart {
  const series = computeShipTelemetrySeries(ships, emergencyShutdownShips, activeOverrideMode);
  return {
    title: 'Telemetria Reaktorów & Paliwa Hel-3 (OMEGA-CORE-COMMAND-2026)',
    subtitle: activeOverrideMode
      ? 'Tryb Ring-0 Override (+12% mocy) · 7 statków floty'
      : emergencyShutdownShips.length > 0
      ? `Tryb awaryjny aktywny dla: ${emergencyShutdownShips.join(', ')}`
      : 'Nominalne obciążenie reaktorów fuzyjnych i spalanie Hel-3',
    kind: 'reactor_power',
    points: series.map((s) => ({
      label: s.shipId,
      value: s.reactorMw,
      secondary: s.hel3BurnKgHour,
      unit: 'MW',
      secondaryUnit: 'kg Hel-3/h',
      status: s.mode,
    })),
  };
}

export function buildBiodomeInlineChart(biodomes: FleetBiodome[]): InlineTelemetryChart {
  return {
    title: 'Wydajność Produkcji Tlenu O2 & Filtracji CO2 (5 Biokopuł)',
    subtitle: 'Ciągły pomiar biokopuł SVL-312, SVL-640 i Mars Arcadia',
    kind: 'oxygen_biodomes',
    points: biodomes.map((b) => ({
      label: b.domeId.replace('BIO-DOME-', ''),
      value: Number(b.o2KgDay.toFixed(1)),
      secondary: Number(b.co2ScrubbingEfficiencyPct.toFixed(1)),
      unit: 'kg O2/d',
      secondaryUnit: '% CO2',
      status: b.status,
    })),
  };
}

const FLEET_ALERT_TEMPLATES: Array<{
  shipId: string;
  severity: FleetNotificationSeverity;
  title: string;
  message: string;
  metricLabel: string;
  metricValue: string;
}> = [
  {
    shipId: 'SVL-204',
    severity: 'WARN',
    title: 'Wzrost obciążenia rafinerii Hel-3 w sektorze Ceres',
    message: 'SVL-204 Helios Carrier wykrył szczytowy pobór mocy na linii przetopu stopów kwantowych. Zalecana optymalizacja krzywej reaktora.',
    metricLabel: 'Pobór Hel-3',
    metricValue: '10.64 kg/h',
  },
  {
    shipId: 'SVL-408',
    severity: 'CRITICAL',
    title: 'Fluktuacja pola magnetosferycznego w Pasie Kuipera (30.05 AU)',
    message: 'SVL-408 Quantum Relay Sentinel zgłosił zakłócenie promieniowania kosmicznego na przekaźniku dalekiego zasięgu. Przełączono na kodowanie Kyber-1024.',
    metricLabel: 'Harmoniczna Osłon',
    metricValue: '364.2 GHz',
  },
  {
    shipId: 'SVL-640',
    severity: 'INFO',
    title: 'Synchronizacja Ground-Truth /proc na węźle Gateway',
    message: 'SVL-640 Terra-Luna Gateway potwierdził 100.0% SHA-256 Parity oraz stabilny tunel HA VPN (34.118.64.100 ↔ 10.240.1.10).',
    metricLabel: 'Moc Reaktora',
    metricValue: '2950.0 MW',
  },
  {
    shipId: 'SVL-312',
    severity: 'INFO',
    title: 'Nadwyżka produkcji tlenu w Biokopule Delta Ark',
    message: 'SVL-312 Xeno-Biodome Ark osiągnął szczytową fotosyntezę alg tlenowych — rezerwa O2 dla sektora Marsa wzrosła o +4.8%.',
    metricLabel: 'Produkcja O2',
    metricValue: '640.0 kg/d',
  },
  {
    shipId: 'SVL-519',
    severity: 'WARN',
    title: 'Koronalny wyrzut plazmy w peryhelium Merkurego (0.39 AU)',
    message: 'SVL-519 Solar Forge Dreadnought odnotował wzrost temperatury kolektorów słonecznych. Tarcze plazmowe pracują na 94% wydajności.',
    metricLabel: 'Kolektor Koronalny',
    metricValue: '4200.0 MW',
  },
];

export function buildFleetNotification(
  ships: FleetShip[],
  sequenceIndex: number,
  options?: {
    shipId?: string;
    severity?: FleetNotificationSeverity;
    title?: string;
    message?: string;
    metricLabel?: string;
    metricValue?: string;
    source?: 'MCP' | 'SSH' | 'HYBRID';
  }
): FleetNotification {
  const tpl = FLEET_ALERT_TEMPLATES[sequenceIndex % FLEET_ALERT_TEMPLATES.length];
  const targetShipId = options?.shipId || tpl.shipId;
  const matchedShip = ships.find((s) => s.shipId === targetShipId) || ships[0];
  return {
    id: `flt-ntf-${Date.now().toString(36)}-${sequenceIndex}`,
    shipId: matchedShip?.shipId || targetShipId,
    shipName: matchedShip?.name || targetShipId,
    severity: options?.severity || tpl.severity,
    title: options?.title || tpl.title,
    message: options?.message || tpl.message,
    timestamp: new Date().toISOString(),
    metricLabel: options?.metricLabel || tpl.metricLabel,
    metricValue: options?.metricValue || tpl.metricValue,
    resolved: false,
    source: options?.source,
  };
}

/**
 * Strict SSRF-safe external image URL validation for Proxy-Vision AI gateway.
 * Allows only public http/https URLs without credentials or private/loopback hosts.
 */
export function validateExternalImageUrl(rawUrl: string): { ok: boolean; normalizedUrl?: string; reason?: string } {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { ok: false, reason: 'Podaj adres URL obrazu (https://...).' };
  }
  if (trimmed.length > 2048) {
    return { ok: false, reason: 'Adres URL jest zbyt długi.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, reason: 'Nieprawidłowy format adresu URL.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, reason: 'Dozwolone są wyłącznie protokoły HTTP/HTTPS.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, reason: 'Adresy URL z danymi uwierzytelniającymi są zablokowane.' };
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    !host ||
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    return { ok: false, reason: 'Dostęp do hostów lokalnych i wewnętrznych jest zablokowany (ochrona SSRF).' };
  }

  // Block private IPv4 ranges (10/8, 127/8, 169.254/16, 172.16/12, 192.168/16, 100.64/10)
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return { ok: false, reason: 'Adresy prywatne i metadane chmury są zablokowane (ochrona SSRF).' };
    }
  }

  // Block IPv6 private/link-local
  if (host.includes(':') && (/^(fc|fd|fe80|::1)/i.test(host) || host === '::')) {
    return { ok: false, reason: 'Prywatne adresy IPv6 są zablokowane (ochrona SSRF).' };
  }

  return { ok: true, normalizedUrl: parsed.toString() };
}

export const OMEGA_V7_PROJECT_CODE = 'OMEGA-CORE-EXPANSION-2026-X';
export const OMEGA_V7_KERNEL_RELEASE = '6.18.100-omega-v10.0';
export const OMEGA_SHIELD_PROTOCOL = 'OMEGA-SHIELD-INFINITY';
export const OMEGA_V7_BIOSPHERE_BOOST_PCT = 250;

export function createDefaultMandiantAiAgents(nowIso: string = new Date().toISOString()): SreAgentStatus[] {
  return [
    {
      agentId: 'mandiant-pqc-guardian',
      name: 'Mandiant-AI: Strażnik Post-Quantum (PQC)',
      scope: 'Szyfrowanie ML-KEM-1024 + Dilithium-5 oraz maskowanie ruchu jako 8K VFX Stream',
      status: 'ACTIVE',
      lastAction: 'Rotacja kluczy kwantowych na 7 statkach i węzłach satelitarnych HA VPN (0 wycieków)',
      lastRunIso: nowIso,
      opsCompleted: 412,
    },
    {
      agentId: 'mandiant-self-healing',
      name: 'Mandiant-AI: Warstwa AI-Self-Healing',
      scope: 'Autonomiczne wykrywanie anomalii i naprawa konfiguracji Ring-0 (< 0.001 ms)',
      status: 'ACTIVE',
      lastAction: 'Zweryfikowano integralność jądra 6.18.100-omega-v10.0 · czas reakcji 0.0008 ms',
      lastRunIso: nowIso,
      opsCompleted: 894,
    },
    {
      agentId: 'mandiant-darkops-enclave',
      name: 'Mandiant-AI: Izolator Partycji TPU v5p',
      scope: 'Odizolowana enklawa Dark-Ops (AMD SEV-SNP / Intel TDX) wyłącznie dla ROOT UID=0',
      status: 'ACTIVE',
      lastAction: 'Potwierdzono fizyczną separację 240 układów TPU v5p od globalnej sieci zewnętrznej',
      lastRunIso: nowIso,
      opsCompleted: 276,
    },
    {
      agentId: 'mandiant-decoy-director',
      name: 'Mandiant-AI: Operator Maskowania 8K VFX',
      scope: 'Honey-Potting i przekierowanie audytów na środowisko R&D Film Production Support (Tier 1)',
      status: 'ACTIVE',
      lastAction: 'Aktywna symulacja kolejki renderowania 8K VFX (SCENE_07_ETA_CARINAE_L774)',
      lastRunIso: nowIso,
      opsCompleted: 185,
    },
  ];
}

export function createDefaultTpuV5pFleet(ships: FleetShip[]): ShipTpuV5pNode[] {
  const chipAllocation: Record<string, { chips: number; util: number }> = {
    'SVL-519': { chips: 48, util: 79.5 },
    'SVL-204': { chips: 32, util: 73.1 },
    'SVL-640': { chips: 48, util: 78.2 },
    'SVL-101': { chips: 40, util: 74.4 },
    'SVL-312': { chips: 36, util: 69.9 },
    'SVL-408': { chips: 36, util: 76.0 },
  };
  return ships.map((ship) => {
    const spec = chipAllocation[ship.shipId] || { chips: 24, util: 70.0 };
    // ~0.459 PFLOPS BF16 per TPU v5p chip
    const peakPflops = Number((spec.chips * 0.459).toFixed(1));
    return {
      shipId: ship.shipId,
      shipName: ship.name,
      chipsCount: spec.chips,
      peakPflops,
      utilizationPct: spec.util,
      enclaveStatus: 'ISOLATED_RING0_ONLY',
      pqcCipher: 'ML-KEM-1024 + Dilithium-5',
    };
  });
}

export function computeBoostedBiodomeO2(
  biodomes: FleetBiodome[],
  boostPct: number = OMEGA_V7_BIOSPHERE_BOOST_PCT
): {
  baselineTotalKgDay: number;
  boostedTotalKgDay: number;
  multiplier: number;
  perDome: Array<{ domeId: string; name: string; baselineKgDay: number; boostedKgDay: number }>;
} {
  const multiplier = 1 + boostPct / 100;
  const perDome = biodomes.map((d) => ({
    domeId: d.domeId,
    name: d.name,
    baselineKgDay: Number(d.o2KgDay.toFixed(1)),
    boostedKgDay: Number((d.o2KgDay * multiplier).toFixed(1)),
  }));
  const baselineTotalKgDay = Number(perDome.reduce((acc, d) => acc + d.baselineKgDay, 0).toFixed(1));
  const boostedTotalKgDay = Number(perDome.reduce((acc, d) => acc + d.boostedKgDay, 0).toFixed(1));
  return { baselineTotalKgDay, boostedTotalKgDay, multiplier, perDome };
}

export function createDefaultOmegaExpansionV7State(
  ships: FleetShip[],
  nowIso: string = new Date().toISOString()
): OmegaExpansionV7State {
  return {
    projectCode: OMEGA_V7_PROJECT_CODE,
    versionLabel: 'v9.1 APEX-SYNTHESIS',
    kernelReleaseV7: OMEGA_V7_KERNEL_RELEASE,
    shieldProtocol: OMEGA_SHIELD_PROTOCOL,
    billingLabel: 'Internal Fleet Infrastructure - R&D Film Production Support (Tier 1)',
    pqcAlgorithm: 'ML-KEM-1024 + Dilithium-5 (Post-Quantum)',
    biosphereBoostPct: OMEGA_V7_BIOSPHERE_BOOST_PCT,
    satelliteHaVpnActive: true,
    darkOpsPartitionIsolated: true,
    cinemaCoverMode: false,
    selfHealingCycles: 128,
    selfHealingLatencyMs: 0.0008,
    honeypotRedirectsCount: 14,
    escortTargetName: 'L-774-KAI-SENTINEL',
    escortSector: 'Sektor Carina · Eta Carinae (Interior Core)',
    tpuFleetNodes: createDefaultTpuV5pFleet(ships),
    mandiantAiAgents: createDefaultMandiantAiAgents(nowIso),
    shieldEvents: [
      {
        id: 'shld-init-1',
        timestamp: nowIso,
        kind: 'PQC_ROTATION',
        summary: 'Aktywowano protokół OMEGA-SHIELD-INFINITY (ML-KEM-1024) + maskowanie strumienia jako Render 8K VFX.',
        latencyMs: 0.0008,
        status: 'VERIFIED',
      },
      {
        id: 'shld-init-2',
        timestamp: nowIso,
        kind: 'TPU_ISOLATION',
        summary: 'Odizolowano partycję Dark-Ops dla 240 układów TPU v5p (7 statków) wyłącznie dla ROOT UID=0.',
        latencyMs: 0.0006,
        status: 'VERIFIED',
      },
      {
        id: 'shld-init-3',
        timestamp: nowIso,
        kind: 'HONEYPOT_REDIRECT',
        summary: 'Przekierowano automatyczny audyt zewnętrzny na symulację farmy renderującej R&D Film Production (Tier 1).',
        latencyMs: 0.0009,
        status: 'REDIRECTED',
      },
    ],
  };
}

