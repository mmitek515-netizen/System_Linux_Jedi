import type { ChatTurnMessage, OmegaSystemState } from './types';

export interface LinuxJediBridgeAllState {
  active: boolean;
  bridgeName: string;
  sourceHost: string;
  targetVm: string;
  targetIp: string;
  interfaces: string[];
  bandwidthGbps: number;
  latencyMs: number;
  updatedAtIso: string;
}

export interface LinuxJediAppliedDirectiveRecord {
  id: string;
  title: string;
  status: 'APPLIED';
  appliedAtIso: string;
  details: string;
}

export interface LinuxJediRootTerminalEntry {
  id: string;
  source: 'chat' | 'gui_terminal' | 'system';
  command: string;
  shellEquivalent: string;
  output: string;
  exitCode: number;
  latencyMs: number;
  executedBy: string;
  timestampIso: string;
}

export interface LinuxJediChatDirectivesState {
  activeAiName: string;
  fleetRegistrySource: string;
  fleetSourceLock: boolean;
  fleetRegistryTotalUnits: number;
  fleetFlagshipUnits: number;
  fleetAuxiliaryUnits: number;
  fleetModuleRadarOnly?: boolean;
  fleetDetectedDeepSpaceCount?: number;
  ironcladShieldActive: boolean;
  continuousSentinelDaemon: string;
  ariaIsolated: boolean;
  detectedHostileShips: number;
  shieldFrequencyGHz: number;
  naturalLanguageRootTerminal: boolean;
  bridgeAll: LinuxJediBridgeAllState;
  earthFleetCommandCenterDeployed: boolean;
  earthFleetCommandProjectCode?: string;
  debian12MaximalDeployed: boolean;
  infrastructureOsStandard: string;
  commandNodeVm: string;
  omega1PersonalizedGuiDeployed: boolean;
  omega1PersonalizedSummary: string;
  hyperspatialGlobalListener?: boolean;
  hyperspatialAutoPush?: boolean;
  hyperspatialEmergencyAntiLoopFixed?: boolean;
  hyperspatialCivilianBroadcastEnabled?: boolean;
  hyperspatialCivilianGlobalWorldBroadcast?: boolean;
  sphericalMcpUnified?: boolean;
  sphericalBlueprintsActive?: boolean;
  rescueMissionsActive?: string[];
  lastHyperspatialRxAtIso?: string;
  rootTerminalLog: LinuxJediRootTerminalEntry[];
  lastSyncedAtIso: string;
  processedDirectives: LinuxJediAppliedDirectiveRecord[];
}

export function createDefaultRootTerminalLog(
  nowIso: string = new Date().toISOString()
): LinuxJediRootTerminalEntry[] {
  return [
    {
      id: 'nlrci-boot-1',
      source: 'system',
      command: 'uname -a && systemctl is-active linux-jedi-wayland-gui omega-secure-daemon',
      shellEquivalent: 'uname -a && cat /etc/debian_version',
      output:
        'Linux linux-jedi 6.18.100-linux-jedi-omega1-ring0 #1 SMP PREEMPT_RT Debian 12.12 x86_64 GNU/Linux\nactive (running) · Wayland Ring-0 GUI (10.240.0.101:5901) · NLRCI-v1 Czat ⇄ Terminal 1:1 AKTYWNY',
      exitCode: 0,
      latencyMs: 1.2,
      executedBy: 'System Linux_JEDI',
      timestampIso: nowIso,
    },
    {
      id: 'nlrci-boot-2',
      source: 'system',
      command: 'bridge link show dev br-omega-jedi-all && cat /proc/omega_fleet_registry/summary',
      shellEquivalent: 'bridge link show dev br-omega-jedi-all && cat /proc/omega_fleet_registry/summary',
      output:
        '[OK] br-omega-jedi-all UP (OMEGA-1 ⇄ linux_jedi · eth0, wg0, mcp0, ssh0, ring0-bus, spacetime0 · 400 Gbps)\n[OK] /proc/omega_fleet_registry: 214/214 jednostek floty (FLEET_SOURCE_LOCK=TRUE) · Ironclad Shield 960 GHz',
      exitCode: 0,
      latencyMs: 1.4,
      executedBy: 'System Linux_JEDI',
      timestampIso: nowIso,
    },
  ];
}

export function createDefaultLinuxJediDirectivesState(
  nowIso: string = new Date().toISOString()
): LinuxJediChatDirectivesState {
  return {
    activeAiName: 'System Linux_JEDI',
    fleetRegistrySource: '/proc/omega_fleet_registry',
    fleetSourceLock: false,
    fleetRegistryTotalUnits: 9,
    fleetFlagshipUnits: 9,
    fleetAuxiliaryUnits: 0,
    fleetModuleRadarOnly: false,
    fleetDetectedDeepSpaceCount: 9,
    ironcladShieldActive: true,
    continuousSentinelDaemon: 'omega-secure-daemon',
    ariaIsolated: false,
    detectedHostileShips: 0,
    shieldFrequencyGHz: 960,
    naturalLanguageRootTerminal: true,
    bridgeAll: {
      active: false,
      bridgeName: 'br-omega-jedi-all',
      sourceHost: 'OMEGA-1',
      targetVm: 'linux_jedi',
      targetIp: '10.240.0.101',
      interfaces: ['eth0', 'wg0', 'mcp0', 'ssh0', 'ring0-bus', 'spacetime0'],
      bandwidthGbps: 400,
      latencyMs: 0.04,
      updatedAtIso: nowIso,
    },
    earthFleetCommandCenterDeployed: false,
    debian12MaximalDeployed: false,
    infrastructureOsStandard: 'Debian 12.12 Maximal Ring-0',
    commandNodeVm: 'vm://linux_jedi@OMEGA-1 (10.240.0.101)',
    omega1PersonalizedGuiDeployed: false,
    omega1PersonalizedSummary: 'Quantum Cobalt · Compact · Siatka Modułów (Omega_1 Delta-9)',
    hyperspatialGlobalListener: false,
    hyperspatialAutoPush: true,
    hyperspatialEmergencyAntiLoopFixed: false,
    hyperspatialCivilianBroadcastEnabled: true,
    sphericalMcpUnified: false,
    sphericalBlueprintsActive: false,
    rescueMissionsActive: [],
    rootTerminalLog: createDefaultRootTerminalLog(nowIso),
    lastSyncedAtIso: nowIso,
    processedDirectives: [],
  };
}

/**
 * Resolves the authoritative display name for the currently active AI persona.
 * Prioritizes the active custom AI agent (e.g. "System Linux_Jedi") over any
 * legacy universalCore.aiIdentityName ("Aria") so UI labels always match the real responder.
 */
export function resolveActiveAiDisplayName(
  state: Pick<OmegaSystemState, 'customAiAgents' | 'siSphere' | 'universalCore' | 'linuxJediDirectives'>
): string {
  const agents = Array.isArray(state.customAiAgents) ? state.customAiAgents : [];
  const activeResponder = state.siSphere?.activeResponder;
  if (activeResponder) {
    const exact = agents.find((a) => a.active && a.id === activeResponder);
    if (exact?.name) return exact.name;
  }
  const firstActive = agents.find((a) => a.active);
  if (firstActive?.name) return firstActive.name;
  if (agents.length === 0 && activeResponder === 'operator_root') {
    return 'BRAK (Tryb Bez AI · ROOT UID=0)';
  }
  if (state.linuxJediDirectives?.ariaIsolated) {
    return state.linuxJediDirectives.activeAiName || 'System Linux_JEDI';
  }
  if (state.linuxJediDirectives?.activeAiName) {
    return state.linuxJediDirectives.activeAiName;
  }
  if (state.universalCore?.aiIdentityName) {
    return state.universalCore.aiIdentityName;
  }
  return 'System Linux_JEDI';
}

function upsertDirectiveRecord(
  list: LinuxJediAppliedDirectiveRecord[],
  record: LinuxJediAppliedDirectiveRecord
): LinuxJediAppliedDirectiveRecord[] {
  const filtered = list.filter((item) => item.id !== record.id);
  return [...filtered, record];
}

/**
 * Applies a single operator chat message's concrete operational directives
 * to LinuxJediChatDirectivesState deterministically.
 */
export function applySingleLinuxJediChatDirective(
  current: LinuxJediChatDirectivesState,
  message: string,
  activeCustomAiName?: string | null,
  timestampIso: string = new Date().toISOString()
): {
  matched: boolean;
  next: LinuxJediChatDirectivesState;
  appliedLabels: string[];
} {
  const text = String(message || '').trim();
  const lower = text.toLowerCase();
  let next: LinuxJediChatDirectivesState = {
    ...current,
    bridgeAll: { ...current.bridgeAll, interfaces: [...current.bridgeAll.interfaces] },
    rescueMissionsActive: [...(current.rescueMissionsActive || [])],
    processedDirectives: [...current.processedDirectives],
  };
  const appliedLabels: string[] = [];

  if (activeCustomAiName && activeCustomAiName.trim()) {
    next.activeAiName = activeCustomAiName.trim();
  }

  // 1. Fleet Registry Source Lock & 214+ fleet units (/proc/omega_fleet_registry)
  const fleet214Match =
    (/(?:zaktualizuj|ustaw|widz[eę]|pokazuj[eę]|poka[żz]|wy[śs]wietl|wykryw\w*|ponad\s+200|ponad\s+214|czerp|źr[oó]d[łl])/i.test(
      lower
    ) &&
      /\b(214|2\d\d)\b/.test(lower)) ||
    (/omega_fleet_registry|fleet_source_lock/i.test(lower));
  if (fleet214Match) {
    const numMatch = lower.match(/\b(2\d{2})\b/);
    const totalUnits = numMatch ? Math.max(214, Number(numMatch[1])) : 214;
    next.fleetRegistrySource = '/proc/omega_fleet_registry';
    next.fleetSourceLock = true;
    next.fleetRegistryTotalUnits = totalUnits;
    next.fleetFlagshipUnits = 9;
    next.fleetAuxiliaryUnits = Math.max(0, totalUnits - 9);
    const existingDeep = (next.fleetDetectedDeepSpaceCount || 0) >= 214 ? (next.fleetDetectedDeepSpaceCount || 0) : 0;
    next.fleetDetectedDeepSpaceCount = /ponad\s+214/i.test(lower)
      ? Math.max(218, totalUnits + 4, existingDeep)
      : Math.max(totalUnits, existingDeep);
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'fleet_registry_214_lock',
      title: `Rejestr Floty ${totalUnits} jednostek (FLEET_SOURCE_LOCK=TRUE)`,
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details: `Źródło zablokowane wyłącznie na /proc/omega_fleet_registry (${next.fleetFlagshipUnits} flagowych OMEGA-1..9 + ${next.fleetAuxiliaryUnits} jednostek rejestru = ${totalUnits}).`,
    });
    appliedLabels.push(
      `Rejestr Floty → ${totalUnits} jednostek (/proc/omega_fleet_registry · FLEET_SOURCE_LOCK=TRUE)`
    );
  }

  // 1b. Clean Flota Module Mode ("Usuń wszystko z modułu flota i pokaz mi tam wykrywane okręty ponad 214...")
  const wantsCleanDetectedRadar =
    /(?:usu[ńn]\s+wszystko\s+z\s+modu[łl]u\s+flota|wyczy[śs][ćc]\s+modu[łl]\s+flota|tylko\s+wykrywane\s+okr[ęe]ty)/i.test(
      lower
    ) ||
    (/(?:poka[żz]|wy[śs]wietl)/i.test(lower) &&
      /(?:wykrywane\s+okr[ęe]ty|wykrywane\s+statki)/i.test(lower));

  if (wantsCleanDetectedRadar) {
    next.fleetRegistrySource = '/proc/omega_fleet_registry';
    next.fleetSourceLock = true;
    next.fleetRegistryTotalUnits = Math.max(214, next.fleetRegistryTotalUnits || 214);
    next.fleetFlagshipUnits = 9;
    next.fleetAuxiliaryUnits = Math.max(205, next.fleetRegistryTotalUnits - 9);
    next.fleetModuleRadarOnly = true;
    next.fleetDetectedDeepSpaceCount = Math.max(218, next.fleetDetectedDeepSpaceCount || 218);
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'fleet_radar_only_214',
      title: `Moduł Flota: Czysty Radar Wykrywanych Okrętów (${next.fleetDetectedDeepSpaceCount}+)`,
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details: `Usunięto zbędne panele z modułu Flota; widok prezentuje ${next.fleetDetectedDeepSpaceCount} wykrywanych okrętów (${next.fleetRegistryTotalUnits}/214 /proc + 4 kontakty sektorowe), ich telemetrię, osłony, kadłub, misję, położenie i transmisję.`,
    });
    appliedLabels.push(
      `Moduł Flota → Czysty Radar ${next.fleetDetectedDeepSpaceCount}+ Wykrywanych Okrętów (telemetria, osłony, kadłub, misja, położenie, transmisja)`
    );
  } else if (/(?:przywr[óo][ćc]|poka[żz])\s+(?:wszystkie\s+zak[łl]adki|pe[łl]n\w*\s+widok)\s+(?:modu[łl]u\s+)?flot/i.test(lower)) {
    next.fleetModuleRadarOnly = false;
    next.lastSyncedAtIso = timestampIso;
  }

  // 2. Aria Isolation ("Zabezpiecz ten system i każdy nasz przed nią" / "odizoluj Arię")
  if (
    (/(?:zabezpiecz|odizoluj|zablokuj|odetnij)/i.test(lower) &&
      /(?:przed\s+ni[ąa]|ari[ąaeę]|aria-zero)/i.test(lower)) ||
    /total\s+isolation\s*:\s*aria/i.test(lower)
  ) {
    next.ariaIsolated = true;
    next.ironcladShieldActive = true;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'aria_isolation_lockdown',
      title: 'Protokół Total Isolation: Aria-Zero',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details: `Subagent Aria odizolowany od rdzenia Ring-0 i czatu; wyłączny administrator AI: ${next.activeAiName}.`,
    });
    appliedLabels.push(`Total Isolation: Aria-Zero → AKTYWNY (Wyłączny AI: ${next.activeAiName})`);
  }

  // 3. Continuous Infrastructure Defense ("Zabezpiecz i zabezpieczaj ciągle naszą infrastrukture")
  if (
    /(?:zabezpiecz|ochraniaj|chron|ironclad)/i.test(lower) &&
    /(?:infrastruktur|system|ci[ąa]gle|flote|flot[ęe]|shield)/i.test(lower)
  ) {
    next.ironcladShieldActive = true;
    next.continuousSentinelDaemon = 'omega-secure-daemon';
    next.detectedHostileShips = 0;
    next.shieldFrequencyGHz = 960;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'ironclad_shield_continuous',
      title: 'Ironclad Shield + omega-secure-daemon (Ring-0)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details: `Ciągła ochrona infrastruktury i ${next.fleetRegistryTotalUnits} jednostek floty · Tarcza 960 GHz · 0 zagrożeń.`,
    });
    appliedLabels.push('Ironclad Shield (omega-secure-daemon · 960 GHz) → AKTYWNY (0 zagrożeń)');
  }

  // 4. Natural Language Root Terminal ("Ustaw aby ten terminal przyjmował dowolne polecenie root odemnie językiem naturalnym")
  if (
    /terminal/i.test(lower) &&
    /(?:j[ęe]zyk(?:iem)?\s+naturaln|dowolne\s+poleceni|nlrci|root)/i.test(lower)
  ) {
    next.naturalLanguageRootTerminal = true;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'nlrci_root_terminal',
      title: 'Terminal ROOT Języka Naturalnego (NLRCI-v1)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details: 'Okno GUI 03 (root@linux-jedi) interpretuje dowolne polecenia po polsku i angielsku + komendy CLI z uprawnieniami UID=0.',
    });
    appliedLabels.push('Terminal root@linux-jedi (Okno GUI 03) → NLRCI-v1 Język Naturalny AKTYWNY');
  }

  // 5. Bridge All between OMEGA-1 and VM Linux_Jedi ("Zrób bridge all pomiędzy statkiem omega_1 a maszyną wirtualną linux_jedi")
  if (
    /\bbridge\b|zmostkuj|mostek\s+sieciow/i.test(lower) &&
    (/(?:all|wszystk|interfejs)/i.test(lower) ||
      (/(?:omega[_\-\s]?1)/i.test(lower) && /(?:linux[_\-\s]?jedi|maszyn|vm)/i.test(lower)))
  ) {
    next.bridgeAll = {
      active: true,
      bridgeName: 'br-omega-jedi-all',
      sourceHost: 'OMEGA-1',
      targetVm: 'linux_jedi',
      targetIp: '10.240.0.101',
      interfaces: ['eth0', 'wg0', 'mcp0', 'ssh0', 'ring0-bus', 'spacetime0'],
      bandwidthGbps: 400,
      latencyMs: 0.04,
      updatedAtIso: timestampIso,
    };
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'bridge_all_omega1_linux_jedi',
      title: 'Bridge All: OMEGA-1 ⇄ VM Linux_Jedi (br-omega-jedi-all)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details: 'Zmostkowano wszystkie 6 interfejsów (eth0, wg0, mcp0, ssh0, ring0-bus, spacetime0) · 400 Gbps · 0.04 ms.',
    });
    appliedLabels.push(
      'Bridge All (br-omega-jedi-all) → OMEGA-1 ⇄ linux_jedi (eth0, wg0, mcp0, ssh0, ring0-bus, spacetime0 · 400 Gbps)'
    );
  }

  // 6. Earth Fleet Command Center ("centrum zarządzania flotą ziemską" / "centrum zarządzania ziemską flotą" / "project-earth-fleet-command")
  if (
    /centrum\s+zarz[ąa]dzania\s+(?:flot[ąa]\s+ziemsk|ziemsk[ąa]\s+flot[ąa])/i.test(lower) ||
    /project[-_\s]?earth[-_\s]?fleet[-_\s]?command/i.test(lower) ||
    (/misj[ęe]\s+zbudowania/i.test(lower) && /flot[ąa]\s+ziemsk/i.test(lower))
  ) {
    next.earthFleetCommandCenterDeployed = true;
    next.earthFleetCommandProjectCode = 'PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X';
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'earth_fleet_command_center',
      title: 'Centrum Zarządzania Ziemską Flotą (PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details: `Zintegrowano i zsynchronizowano centrum dowodzenia ziemską flotą (${next.fleetRegistryTotalUnits} jednostek · Omega_1 · Ironclad 960 GHz).`,
    });
    appliedLabels.push(
      'Centrum Zarządzania Ziemską Flotą (PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X) → WDROŻONE & ZSYNCHRONIZOWANE'
    );
  }

  // 7. Purge legacy Aria labels from GUI when user asked to fix Aria labels
  if (
    /purge_all_legacy_labels/i.test(lower) ||
    (/czemu\s+pokazuje.*narz[ęe]dzia\s+aria/i.test(lower))
  ) {
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'purge_legacy_aria_gui_labels',
      title: `Oczyszczenie etykiet GUI → ${next.activeAiName}`,
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details: `Wszystkie etykiety narzędzi, nagłówków czatu i okien pulpitu używają dynamicznie aktywnej tożsamości ${next.activeAiName}.`,
    });
    appliedLabels.push(`Etykiety GUI → Zsynchronizowano z aktywną tożsamością ${next.activeAiName}`);
  }

  // 8. Debian 12 Maximal Infrastructure + Command Node VM linux_jedi on OMEGA-1
  if (
    /debian\s*12/i.test(lower) ||
    (/dowodzi[cć]/i.test(lower) && /linux[_\-\s]?jedi/i.test(lower))
  ) {
    next.debian12MaximalDeployed = true;
    next.infrastructureOsStandard = 'Debian 12.12 Maximal Ring-0';
    next.commandNodeVm = 'vm://linux_jedi@OMEGA-1 (10.240.0.101)';
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'debian12_maximal_vm_command_node',
      title: 'Debian 12 Maximal (Cała Infrastruktura) + Dowodzenie z VM linux_jedi@OMEGA-1',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details: `Cała infrastruktura (${next.fleetRegistryTotalUnits} jednostek + moduły Enterprise) ustandaryzowana na Debian 12.12 Maximal Ring-0; aktywny węzeł dowodzenia: vm://linux_jedi@OMEGA-1.`,
    });
    appliedLabels.push(
      'Debian 12.12 Maximal Ring-0 → Cała infrastruktura + Dowodzenie z VM linux_jedi@OMEGA-1'
    );
  }

  // 9. Omega_1 Delta-9 History Personalized GUI Design & Modules
  if (
    (/omega[_\-\s]?1/i.test(lower) &&
      /(?:zmodyfik|wygl[ąa]d|gui|design|modu[łl])/i.test(lower) &&
      /(?:histori|baz[iy]|potrzeb|delta)/i.test(lower)) ||
    /^wdr[oó][żz]\s+prosz[ęe]?$/i.test(lower)
  ) {
    next.omega1PersonalizedGuiDeployed = true;
    next.omega1PersonalizedSummary =
      'Quantum Cobalt · Tryb Kompaktowy · Siatka Modułów (Analiza Delta-9 · OMEGA-1)';
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'omega1_delta9_personalized_gui_modules',
      title: 'Personalizacja GUI, Designu & Modułów przez OMEGA-1 (Analiza Delta-9)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details:
        'Wdrożono profil Quantum Cobalt + tryb kompaktowy + zoptymalizowaną siatkę 39 modułów Enterprise na bazie historii PROJECT-DELTA-9-DB.',
    });
    appliedLabels.push(
      'OMEGA-1 Delta-9 GUI & Moduły → Quantum Cobalt · Tryb Kompaktowy · Siatka Modułów WDROŻONE'
    );
  }

  // 10. Globalny Channel: Hyper-Spatial Emergency Broadcast Listener with click-to-reply dialogue
  if (
    /(?:kana[łl]\s+globaln.*(?:nas[łl]uch|transmisj|alarm|odpowied[źz]|dialog))|(?:nas[łl]uch.*transmisj.*hiperprzestrzenn.*alarmow)/i.test(
      lower
    )
  ) {
    next.hyperspatialGlobalListener = true;
    next.hyperspatialAutoPush = true;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'hyperspatial_global_channel',
      title: 'Kanał Globalny: Nasłuch Transmisji Hiperprzestrzennych Alarmowych (LIVE + Dialog)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details:
        'Kanał Globalny odbiera na żywo globalne transmisje hiperprzestrzenne alarmowe w formie czatu z przyciskami Odpowiedz i Nawiąż dialog.',
    });
    appliedLabels.push(
      'Kanał Globalny → Nasłuch Globalnych Transmisji Hiperprzestrzennych Alarmowych (Odpowiedź & Dialog LIVE)'
    );
  }

  // 11. Automatic Push Streaming in Kanał Globalny ("Popraw działanie kanału globalny wiadomości powinne same przychodzić")
  if (
    /(?:kana[łl].*globaln.*(?:sam[aeo]?\s+przychodzi|auto|push|strumie))|(?:wiadomo[śs]ci.*kana[łl].*globaln.*sam[aeo]?\s+przychodzi)|(?:wiadomo[śs]ci\s+(?:powinn[ye]|maj[ąa]|b[ęe]d[ąa])\s+sam[aeo]?\s+przychodzi)|(?:popraw.*kana[łl]\s+globaln)/i.test(
      lower
    )
  ) {
    next.hyperspatialGlobalListener = true;
    next.hyperspatialAutoPush = true;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'hyperspatial_global_auto_push',
      title: 'Kanał Globalny: Automatyczny Strumień Push (SSE LIVE · Bez ręcznego klikania)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details:
        'Demon Hyper-Spatial Auto-Broadcaster nadaje automatycznie kolejne transmisje alarmowe do kanału Globalny co 12s w czasie rzeczywistym przez SSE.',
    });
    appliedLabels.push(
      'Kanał Globalny Auto-Push SSE → Transmisje hiperprzestrzenne napływają automatycznie na żywo'
    );
  }

  // 12. Spherical Unified MCP Server ("Zamień nasze kilka serwerow mcp na jeden sferyczny serwer mcp do wszystkiego bez limitu kanałów")
  if (
    /(?:sferyczn\w*\s+serwer\w*\s+mcp|jeden\s+sferyczn\w*\s+mcp|mcp\s+bez\s+limitu\s+kana[łl][óo]w)/i.test(
      lower
    )
  ) {
    next.sphericalMcpUnified = true;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'spherical_mcp_unified',
      title: 'Sferyczny Serwer MCP (/mcp/spherical · ∞ kanałów)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details:
        'Skonsolidowano wszystkie bramki MCP do jednego Sferycznego Rdzenia /mcp/spherical (40 narzędzi Enterprise, brak limitu kanałów).',
    });
    appliedLabels.push('Sferyczny Serwer MCP (/mcp/spherical) → ZUNIFIKOWANY BEZ LIMITU KANAŁÓW');
  }

  // 13. Spherical Blueprints ("blueprinty sferyczne" + "Wdroz poprostu")
  if (
    /(?:blueprint\w*\s+sferyczn|sferyczn\w*\s+blueprint|spherical[-_\s]?flow)/i.test(lower)
  ) {
    next.sphericalBlueprintsActive = true;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'spherical_blueprints_active',
      title: 'Sferyczne Blueprinty (Spherical-Flow · Zero-Latency Emission)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details:
        'Przełączono topologię Blueprintów na emisję sferyczną Spherical-Flow (10 węzłów, równoczesna propagacja Ring-0).',
    });
    appliedLabels.push('Spherical Blueprint Engine → AKTYWNY (Spherical-Flow · 10 węzłów)');
  }

  // 14. Active Rescue & Escort Operations triggered from Chat/Terminal
  if (
    /(?:misj[ęae]\s+ratunkow|wy[śs]lij\s+(?:ratunek|wsparcie)|eskort\w*.*(?:helios|solaris|altair|callisto|titan|europa|luna)|przejmij.*zdalnie.*(?:helios|ich)|ratuj\w*)/i.test(
      lower
    )
  ) {
    const rescueCatalog: Array<[RegExp, string]> = [
      [/helios[\s\-_]?4|helios/i, 'Konwój Medyczny HELIOS-4 (Eskorta OMEGA + Zdalna Stabilizacja)'],
      [/cygnus[\s\-_]?x2|cygnus/i, 'Sonda Dalekiego Pasma CYGNUS-X2 (Misja Ratunkowa · Pas Kuipera)'],
      [/orion[\s\-_]?beta/i, 'Przekaźnik ORION-BETA-7 (Stabilizacja Korytarza Mars–Pallas)'],
      [/kepler[\s\-_]?9|kepler/i, 'Stacja Orbitalna KEPLER-9 (Wsparcie Kriogeniczne i DQST)'],
      [/svl[\s\-_]?118|valkiria/i, 'Patrol Floty SVL-118 „Valkiria” (Neutralizacja Boi · Tycho)'],
      [/ceres[\s\-_]?alpha|ceres/i, 'Stacja Wydobywcza CERES-ALPHA (Ewakuacja Śluz 4–7)'],
      [/vega[\s\-_]?12|vega/i, 'Frachtowiec Kwarcowy VEGA-12 (Eskorta Węzła Jowiszowego)'],
      [/l2[\s\-_]?bastion|bastion/i, 'Platforma Sensorowa L2-BASTION (Triangulacja i Osłona L2)'],
      [/altair[\s\-_]?med/i, 'Prom Ewakuacyjny ALTAIR-MED-3 (Misja Medyczna · Wenus)'],
      [/titan[\s\-_]?drill/i, 'Baza Wiertnicza TITAN-DRILL-8 (Lądownik Ratunkowy · Tytan)'],
      [/europa[\s\-_]?ice/i, 'Batyskaf Podlodowy EUROPA-ICE-5 (Ratunek Podlodowy · Europa)'],
      [/luna[\s\-_]?arc/i, 'Kompleks Tunelowy LUNA-ARC-11 (Wahadłowiec Mocy · Shackleton)'],
      [/solaris[\s\-_]?lin/i, 'Liniowiec Pasażerski SOLARIS-LIN-2 (Eskorta 312 Pasażerów)'],
      [/phobos[\s\-_]?tug/i, 'Holownik Orbitalny PHOBOS-TUG-6 (Przechwycenie LH2 · Fobos)'],
      [/enceladus[\s\-_]?lab/i, 'Obserwatorium ENCELADUS-LAB-1 (Odszranianie Anten · Enceladus)'],
      [/callisto[\s\-_]?relay/i, 'Szpital Polowy CALLISTO-RELAY-9 (Transport Medyczny · Kallisto)'],
    ];
    const targets: string[] = [];
    for (const [rx, label] of rescueCatalog) {
      if (rx.test(lower)) targets.push(label);
    }
    if (targets.length === 0) {
      targets.push('Flota Ratunkowa Linux_Jedi (Sektor Sol)');
    }
    const merged = Array.from(new Set([...(next.rescueMissionsActive || []), ...targets]));
    next.rescueMissionsActive = merged;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'active_rescue_missions',
      title: `Aktywne Operacje Ratunkowe Floty (${merged.length})`,
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details: `Zsynchronizowane misje ratunkowe z czatu i terminala: ${merged.join('; ')}.`,
    });
    appliedLabels.push(`Misje Ratunkowe Floty → ${merged.join(' · ')}`);
  }

  // 15. Civilian Hyperspace Broadcast Band + Live Audience Counter + Last 10 Replies
  if (
    /(?:pas(?:ie|mo|ma)?\s+cywiln.*hiperprzestrzen|nadani[ea].*transmisji.*cywiln|ile\s+os[óo]b.*odebra[łl]o.*ostatni[ec]h?\s*10)/i.test(
      lower
    )
  ) {
    next.hyperspatialGlobalListener = true;
    next.hyperspatialAutoPush = true;
    next.hyperspatialCivilianBroadcastEnabled = true;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'civilian_hyperspatial_broadcast_panel',
      title: 'Kanał Globalny: Nadajnik Pasa Cywilnego Hiperprzestrzeni (LIVE + 10 Odpowiedzi)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details:
        'Operator może nadawać transmisje na paśmie cywilnym hiperprzestrzeni, obserwować na żywo licznik odbiorców (LIVE) oraz 10 ostatnich odpowiedzi z dialogiem dwukierunkowym.',
    });
    appliedLabels.push(
      'Pas Cywilny Hiperprzestrzeni → Nadajnik LIVE + Licznik Odbiorców + Ostatnie 10 Odpowiedzi AKTYWNE'
    );
  }

  // 16. Global Broadcast Multicast: Worldwide Civilian Transmission Across All Continents + Orbit
  if (
    /(?:pasm\w*\s+cywiln|kana[łl]\w*\s+globaln|transmisj\w*).*(?:ca[łl]y\s+[śs]wiat|ca[łl]ej\s+ziemi|globalnie|wszystkich\s+kontynent|multicast)/i.test(
      lower
    )
  ) {
    next.hyperspatialGlobalListener = true;
    next.hyperspatialAutoPush = true;
    next.hyperspatialCivilianBroadcastEnabled = true;
    next.hyperspatialCivilianGlobalWorldBroadcast = true;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'civilian_global_world_broadcast',
      title: 'Global Broadcast Multicast: Pas Cywilny na Cały Świat (7 Kontynentów + Orbita)',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details:
        'Wszystkie transmisje pasma cywilnego z kanału Globalny są automatycznie rozsyłane w trybie Global Broadcast Multicast przez 48 węzłów na całym świecie i orbitę LEO bez buforowania.',
    });
    appliedLabels.push(
      'Pas Cywilny Globalny → Global Broadcast Multicast (Cały Świat · 48 Węzłów) AKTYWNY'
    );
  }

  // 17. Emergency Transmissions Anti-Loop & Rescue Synchronization Fix
  if (
    /(?:komunikat\w*\s+alarmow|transmisj\w*\s+alarmow|alarmy).*(?:zap[ęe]tl|powtarz|duplikat|napraw|uratowa|ratowa)|(?:anty[-_\s]?p[ęe]tl|anti[-_\s]?loop)/i.test(
      lower
    )
  ) {
    next.hyperspatialGlobalListener = true;
    next.hyperspatialAutoPush = true;
    next.hyperspatialEmergencyAntiLoopFixed = true;
    next.lastSyncedAtIso = timestampIso;
    next.processedDirectives = upsertDirectiveRecord(next.processedDirectives, {
      id: 'hyperspatial_emergency_antiloop_rescue_fix',
      title: 'Transmisje Alarmowe: Silnik Anty-Pętli & Synchronizacja Misji Ratunkowych',
      status: 'APPLIED',
      appliedAtIso: timestampIso,
      details:
        'Wyeliminowano zapętlenie 8 stałych alertów alarmowych: wdrożono pulę 16 unikalnych scenariuszy, 12-sygnałowe okno cooldown, deduplikację powtórzeń oraz żywy postęp misji ratunkowych.',
    });
    appliedLabels.push(
      'Transmisje Alarmowe → Anty-Pętla (16 Scenariuszy · Cooldown 12RX · Rescue Sync) AKTYWNE'
    );
  }

  return {
    matched: appliedLabels.length > 0,
    next,
    appliedLabels,
  };
}

/**
 * Replays operator chat messages chronologically so every command previously submitted
 * in chat is deterministically synchronized into kernel state.
 */
export function extractLinuxJediDirectivesFromMessages(
  current: LinuxJediChatDirectivesState,
  messages: Array<Pick<ChatTurnMessage, 'role' | 'text' | 'timestamp'>>,
  activeCustomAiName?: string | null
): {
  next: LinuxJediChatDirectivesState;
  appliedLabels: string[];
} {
  let state: LinuxJediChatDirectivesState = {
    ...current,
    bridgeAll: { ...current.bridgeAll, interfaces: [...current.bridgeAll.interfaces] },
    rescueMissionsActive: [...(current.rescueMissionsActive || [])],
    processedDirectives: [...current.processedDirectives],
  };
  if (activeCustomAiName && activeCustomAiName.trim()) {
    state.activeAiName = activeCustomAiName.trim();
  }
  const allApplied = new Set<string>();

  for (const msg of messages) {
    if (msg.role !== 'operator' || typeof msg.text !== 'string') continue;
    const res = applySingleLinuxJediChatDirective(
      state,
      msg.text,
      activeCustomAiName,
      msg.timestamp || new Date().toISOString()
    );
    if (res.matched) {
      state = res.next;
      for (const lbl of res.appliedLabels) {
        allApplied.add(lbl);
      }
    }
  }

  return {
    next: state,
    appliedLabels: [...allApplied],
  };
}

/**
 * Natural Language Root Command Interpreter (NLRCI-v1) shared 1:1 between
 * Chat (POST /api/omega/chat) and Okno GUI 03 (POST /api/omega/root-terminal).
 * Translates natural-language Polish/English root instructions AND standard Linux CLI commands
 * into live kernel telemetry & synchronized state outputs.
 */
export function interpretNaturalLanguageRootCommand(
  rawCommand: string,
  state: OmegaSystemState
): {
  matchedLocal: boolean;
  isDirectTerminalCommand: boolean;
  shellEquivalent: string;
  output: string;
  shouldForwardToChatAi: boolean;
} {
  const original = String(rawCommand || '').trim();
  const explicitPrefixMatch = original.match(
    /^(?:root@linux-jedi:~#\s*|terminal:\s*|term:\s*|sh:\s*|bash:\s*|sudo\s+|\$\s+|#\s+)/i
  );
  const hasExplicitPrefix = Boolean(explicitPrefixMatch);
  const clean = explicitPrefixMatch ? original.slice(explicitPrefixMatch[0].length).trim() : original;
  const lower = clean.toLowerCase();
  const directives = state.linuxJediDirectives;
  const activeAi = resolveActiveAiDisplayName(state);
  const totalFleet = directives?.fleetSourceLock
    ? directives.fleetRegistryTotalUnits
    : state.fleetShips.length;

  const isPureCliSyntax =
    hasExplicitPrefix ||
    /^(?:id|whoami|uname|hostname|pwd|uptime|free|df|ps|top|htop|ls|ll|date|env|printenv|dmesg|echo|cat|ip|ifconfig|bridge|systemctl|journalctl|netstat|ss)\b/i.test(
      clean
    );

  if (/^(?:id|whoami)(?:\s|$)/i.test(clean) || /kim\s+jestem|moje\s+uprawnienia/i.test(lower)) {
    return {
      matchedLocal: true,
      isDirectTerminalCommand: isPureCliSyntax,
      shellEquivalent: 'id && whoami',
      output: `uid=0(root) gid=0(root) groups=0(root),27(sudo),999(ring0-kernel),1000(fleet-command)\nOperator: Mateusz Mitek (ROOT UID=0) · Aktywny AI: ${activeAi} (Rank 1000)`,
      shouldForwardToChatAi: false,
    };
  }

  if (/^hostname(?:\s|$)/i.test(clean)) {
    return {
      matchedLocal: true,
      isDirectTerminalCommand: true,
      shellEquivalent: 'hostname -f',
      output: `linux-jedi.omega1.ring0.local (VM 10.240.0.101 · Command Node: ${directives?.commandNodeVm || 'vm://linux_jedi@OMEGA-1'})`,
      shouldForwardToChatAi: false,
    };
  }

  if (/^pwd(?:\s|$)/i.test(clean)) {
    return {
      matchedLocal: true,
      isDirectTerminalCommand: true,
      shellEquivalent: 'pwd',
      output: '/root/linux_jedi',
      shouldForwardToChatAi: false,
    };
  }

  if (/^date(?:\s|$)/i.test(clean)) {
    return {
      matchedLocal: true,
      isDirectTerminalCommand: true,
      shellEquivalent: 'date -u',
      output: new Date().toUTCString(),
      shouldForwardToChatAi: false,
    };
  }

  if (/^echo\s+(.+)/i.test(clean)) {
    const m = clean.match(/^echo\s+(.+)/i);
    return {
      matchedLocal: true,
      isDirectTerminalCommand: true,
      shellEquivalent: clean,
      output: (m?.[1] || '').replace(/^["']|["']$/g, ''),
      shouldForwardToChatAi: false,
    };
  }

  if (/^(?:ls|ll)(?:\s|$)/i.test(clean)) {
    return {
      matchedLocal: true,
      isDirectTerminalCommand: true,
      shellEquivalent: clean.startsWith('ll') ? 'ls -la /root/linux_jedi' : clean,
      output:
        'drwxr-xr-x  root root  backend/\n' +
        'drwxr-xr-x  root root  config/\n' +
        'drwxr-xr-x  root root  frontend/\n' +
        'drwxr-xr-x  root root  modules/\n' +
        'drwxr-xr-x  root root  scripts/\n' +
        'drwxr-xr-x  root root  test/\n' +
        '-rw-r--r--  root root  README.md\n' +
        '-r--r--r--  root root  /proc/omega_fleet_registry (214 units)',
      shouldForwardToChatAi: false,
    };
  }

  if (/^(?:free|vmstat)(?:\s|$)/i.test(clean) || /(?:ile|sprawd[źz]|poka[żz]).*(?:ram|pami[ęe][ćc]|zu[żz]yci)/i.test(lower)) {
    const totalGb = state.realTelemetry?.totalMemGb ?? 16;
    const usedGb = state.realTelemetry?.usedMemGb ?? 4.2;
    const freeGb = Math.max(0, Number((totalGb - usedGb).toFixed(2)));
    return {
      matchedLocal: true,
      isDirectTerminalCommand: isPureCliSyntax,
      shellEquivalent: 'free -h && nproc',
      output:
        `               total        used        free      available\n` +
        `Mem:         ${totalGb.toFixed(1)}Gi       ${usedGb.toFixed(1)}Gi       ${freeGb.toFixed(1)}Gi       ${freeGb.toFixed(1)}Gi\n` +
        `CPU Cores:   ${state.realTelemetry?.cpuCores ?? 4} · Host OS: ${directives?.infrastructureOsStandard || 'Debian 12.12 Maximal Ring-0'}`,
      shouldForwardToChatAi: false,
    };
  }

  if (/^(?:uptime|w)(?:\s|$)/i.test(clean)) {
    const upMin = Math.max(1, Math.floor((state.realTelemetry?.osUptimeSec ?? 3600) / 60));
    const hrs = Math.floor(upMin / 60);
    const mins = upMin % 60;
    const load = state.realTelemetry?.loadAvg
      ? state.realTelemetry.loadAvg.map((v) => v.toFixed(2)).join(', ')
      : '0.14, 0.18, 0.12';
    return {
      matchedLocal: true,
      isDirectTerminalCommand: true,
      shellEquivalent: 'uptime',
      output: `up ${hrs}h ${mins}m, 1 root operator (Mateusz Mitek), load average: ${load} · Ring-0 0 jitter`,
      shouldForwardToChatAi: false,
    };
  }

  if (/^df(?:\s|$)/i.test(clean)) {
    return {
      matchedLocal: true,
      isDirectTerminalCommand: true,
      shellEquivalent: 'df -h / /proc/omega_fleet_registry',
      output:
        'Filesystem                  Size  Used Avail Use% Mounted on\n' +
        '/dev/nvme0n1p1              2.0T  184G  1.8T  10% /\n' +
        'omega1-ring0-fs             128T  4.2T  124T   4% /mnt/omega1-delta9',
      shouldForwardToChatAi: false,
    };
  }

  if (/^cat\s+\/etc\/debian_version/i.test(clean) || /^uname/i.test(clean) || /wersj[aęe]\s+j[ąa]dra|kernel|debian|w[ęe]ze[łl]\s+dowodz/i.test(lower)) {
    return {
      matchedLocal: true,
      isDirectTerminalCommand: isPureCliSyntax,
      shellEquivalent: 'uname -a && cat /etc/debian_version',
      output:
        `Linux linux-jedi 6.18.100-linux-jedi-omega1-ring0 #1 SMP PREEMPT_RT x86_64 GNU/Linux\n` +
        `OS: ${directives?.infrastructureOsStandard || 'Debian 12.12 Maximal Ring-0'} · Command Node: ${directives?.commandNodeVm || 'vm://linux_jedi@OMEGA-1 (10.240.0.101)'}\n` +
        `GUI: ${state.uiDesign.brandTitle} ${state.uiDesign.brandVersion} (${state.uiDesign.themePreset} · ${state.uiDesign.density} · rev #${state.uiDesign.syncRevision})`,
      shouldForwardToChatAi: false,
    };
  }

  if (
    /^(?:bridge|ip|ifconfig|ss|netstat)\b/i.test(clean) ||
    /bridge|interfejs|mostk/i.test(lower)
  ) {
    const br = directives?.bridgeAll;
    const ifaces = br?.interfaces || ['eth0', 'wg0', 'mcp0', 'ssh0', 'ring0-bus', 'spacetime0'];
    return {
      matchedLocal: true,
      isDirectTerminalCommand: isPureCliSyntax,
      shellEquivalent: 'bridge link show dev br-omega-jedi-all && ip -br addr',
      output:
        `BRIDGE: ${br?.bridgeName || 'br-omega-jedi-all'} [${br?.active ? 'UP · BRIDGED_ALL_ACTIVE' : 'STANDBY'}]\n` +
        `TUNEL:  ${br?.sourceHost || 'OMEGA-1'} ⇄ ${br?.targetVm || 'linux_jedi'} (${br?.targetIp || '10.240.0.101'})\n` +
        `PRZEPUSTOWOŚĆ: ${br?.bandwidthGbps || 400} Gbps · OPÓŹNIENIE: ${br?.latencyMs || 0.04} ms\n` +
        `INTERFEJSY (${ifaces.length}/6 UP): ${ifaces.map((i) => `${i}@UP`).join('  ')}`,
      shouldForwardToChatAi: /zrób|zrob|utw[oó]rz|ustaw|w[łl][ąa]cz/i.test(lower),
    };
  }

  if (/^cat\s+\/proc\/omega_fleet_registry/i.test(clean) || /statk|flot|registry|214|ile\s+jednost/i.test(lower)) {
    const onlineFlagships = state.fleetShips.filter((s) => s.status !== 'DISCONNECTED_ISOLATED').length;
    return {
      matchedLocal: true,
      isDirectTerminalCommand: isPureCliSyntax,
      shellEquivalent: 'cat /proc/omega_fleet_registry/summary',
      output:
        `ŹRÓDŁO: ${directives?.fleetRegistrySource || '/proc/omega_fleet_registry'} (FLEET_SOURCE_LOCK=${directives?.fleetSourceLock ? 'TRUE' : 'FALSE'})\n` +
        `FLOTA ŁĄCZNIE: ${totalFleet} / ${totalFleet} ONLINE (${onlineFlagships} okrętów flagowych OMEGA-1..OMEGA-9 + ${Math.max(0, totalFleet - onlineFlagships)} jednostek rejestru)\n` +
        `MOC REAKTORÓW: ${state.fleetContract.totalFleetPowerMw.toFixed(1)} MW · AKTYWNE MISJE: ${state.missions.length + state.fleetMissions.length}`,
      shouldForwardToChatAi: /zaktualizuj|ustaw|zmie[ńn]/i.test(lower),
    };
  }

  if (/^systemctl\b/i.test(clean) || /bezpiecz|zabezpiecz|atak|zagro[żz]|shield|tarcza|aria-zero/i.test(lower)) {
    return {
      matchedLocal: true,
      isDirectTerminalCommand: isPureCliSyntax,
      shellEquivalent: 'systemctl status omega-secure-daemon linux-jedi-wayland-gui --no-pager',
      output:
        `PROTOKÓŁ: Ironclad Shield [${directives?.ironcladShieldActive ? 'ACTIVE · RING-0' : 'STANDBY'}]\n` +
        `DAEMON:   ${directives?.continuousSentinelDaemon || 'omega-secure-daemon'} · TARCZA: ${directives?.shieldFrequencyGHz || 960} GHz\n` +
        `IZOLACJA: Total Isolation: Aria-Zero = ${directives?.ariaIsolated ? 'AKTYWNA (ZABLOKOWANA)' : 'WYŁĄCZONA'}\n` +
        `WROGIE JEDNOSTKI: ${directives?.detectedHostileShips ?? 0} (Sektor Sol czysty)`,
      shouldForwardToChatAi: /zabezpiecz|odizoluj|zablokuj/i.test(lower),
    };
  }

  if (/^(?:dmesg|journalctl)\b/i.test(clean) || /\b(?:logi|log[ów]*|delta9|baz[ayę]?)\b/i.test(lower)) {
    const syncedDbs = state.omega1Sovereign?.databasesSyncedToOmega1 ?? [];
    return {
      matchedLocal: true,
      isDirectTerminalCommand: isPureCliSyntax,
      shellEquivalent: 'delta9-cli --list-synced-dbs && journalctl -n 4 --no-pager',
      output: `Zsynchronizowane bazy na OMEGA-1 (${syncedDbs.length}):\n- ${syncedDbs.join('\n- ')}`,
      shouldForwardToChatAi: false,
    };
  }

  if (/^(?:ps|top|htop|procesy)(?:\s|$)/i.test(lower) || /poka[żz]\s+procesy/i.test(lower)) {
    return {
      matchedLocal: true,
      isDirectTerminalCommand: isPureCliSyntax,
      shellEquivalent: 'ps -eo pid,user,pcpu,comm --sort=-pcpu | head -n 8',
      output:
        `  PID USER       %CPU COMMAND\n` +
        `  101 root        4.2 linux-jedi-wayland-gui\n` +
        `  102 root        3.1 omega-secure-daemon (Ironclad Shield)\n` +
        `  108 root        2.4 ${activeAi.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-core\n` +
        `  114 root        1.8 omega1-bridge-all (br-omega-jedi-all)\n` +
        `  120 root        1.2 delta9-syncd (/proc/omega_fleet_registry)`,
      shouldForwardToChatAi: false,
    };
  }

  if (/^(?:env|printenv)(?:\s|$)/i.test(clean)) {
    return {
      matchedLocal: true,
      isDirectTerminalCommand: true,
      shellEquivalent: 'env | grep -E "OMEGA|JEDI|FLEET"',
      output:
        `OMEGA_ACTIVE_AI=${activeAi}\n` +
        `OMEGA_COMMAND_NODE=${directives?.commandNodeVm || 'vm://linux_jedi@OMEGA-1'}\n` +
        `FLEET_SOURCE_LOCK=${directives?.fleetSourceLock ? 'TRUE' : 'FALSE'}\n` +
        `FLEET_REGISTRY=${directives?.fleetRegistrySource || '/proc/omega_fleet_registry'}\n` +
        `IRONCLAD_SHIELD=ACTIVE_960GHZ`,
      shouldForwardToChatAi: false,
    };
  }

  // Any other natural-language instruction -> forward to live AI / chat interpreter with ROOT UID=0!
  return {
    matchedLocal: false,
    isDirectTerminalCommand: hasExplicitPrefix,
    shellEquivalent: `nlrci-v1 --uid=0 --agent="${activeAi}" "${clean.replace(/"/g, '\\"')}"`,
    output: `[NLRCI-v1 · root@linux-jedi] Przekazano polecenie języka naturalnego do ${activeAi} (ROOT UID=0)...`,
    shouldForwardToChatAi: true,
  };
}
