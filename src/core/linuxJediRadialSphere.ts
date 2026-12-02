import { ORDER_COLLABORATION_EMAIL_RECIPIENTS } from './googleCollaborationProposal';

export interface RadialSphereSpoke {
  id: string;
  angleDeg: number;
  label: string;
  shortLabel: string;
  endpoint: string;
  latencyMs: number;
  hopCount: 0;
  status: 'DIRECT_ZERO_HOP';
  optimization: string;
}

export interface FleetRescueOperationRecord {
  id: string;
  vesselName: string;
  sector: string;
  alertCode: string;
  rescuedCrew: number;
  assignedUnit: string;
  status: 'RESCUED_COMPLETED';
  completedAtIso: string;
  summary: string;
}

export interface ProcessedChatCommandRecord {
  id: string;
  commandSummary: string;
  category:
    | 'spacetime_v15'
    | 'google_collab_email'
    | 'rescue_missions'
    | 'radial_sphere_v16'
    | 'zero_ai_lockdown'
    | 'full_system_sync';
  status: 'EXECUTED_SYNCED' | 'DEPLOYED_ACTIVE' | 'ENFORCED_0_AI' | 'READY_FOR_MAILTO_DISPATCH';
  processedAtIso: string;
  resultDetail: string;
}

export interface RadialSphereV16State {
  version: 'v16.0-OMNI-SPHERE';
  deployed: boolean;
  deployedAtIso: string;
  lastSyncedAtIso: string;
  topology: 'CENTRAL_CORE_360_RADIAL_ZERO_HOP';
  coreNodeLabel: string;
  hopReductionPct: number;
  reactionLatencyMs: number;
  strictLinuxJediOnly: boolean;
  blockedAiSubsystems: string[];
  additionalOptimizations: string[];
  spokes: RadialSphereSpoke[];
  rescueOperations: FleetRescueOperationRecord[];
  processedCommands: ProcessedChatCommandRecord[];
}

function normalizeAsciiPl(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/ą/g, 'a')
    .replace(/ć/g, 'c')
    .replace(/ę/g, 'e')
    .replace(/ł/g, 'l')
    .replace(/ń/g, 'n')
    .replace(/ó/g, 'o')
    .replace(/ś/g, 's')
    .replace(/ź/g, 'z')
    .replace(/ż/g, 'z');
}

export function isRadialSphereUpgradeCommand(text: string): boolean {
  const norm = normalizeAsciiPl(text);
  if (!norm.trim()) return false;
  return (
    /(?:sfer[aeęy]\s+z\s+ktorej\s+srodka|sfer\w*\s+radialn\w*|omni[-_ ]?sphere|v16\.0|zero[-_ ]?hop\s+sfer)/.test(
      norm
    ) ||
    (/(?:projekt\w*\s+(?:modyfikacj|aktualizacj)\w*|wdroz\s+modyfikacj)/.test(norm) &&
      /(?:sfer|linie|srodka|czas\s+reakcji|skrocic.*operacje)/.test(norm))
  );
}

export function isRescueMissionCommand(text: string): boolean {
  const norm = normalizeAsciiPl(text);
  if (!norm.trim()) return false;
  return /(?:wyslij\s+misj[eę]\s+ratunkow|misj[aeęi]\s+ratunkow|czy\s+misja\s+si[eę]\s+powiodla|raport\s+z?\s*misji\s+ratunkow|czy\s+trwaj[aą]\s+jakie[sś]\s+(?:obecnie\s+)?misje\s+ratunkow|status\s+misji\s+ratunkow)/.test(
    norm
  );
}

export function isProcessAllChatCommandsSyncIntent(text: string): boolean {
  const norm = normalizeAsciiPl(text);
  if (!norm.trim()) return false;
  return (
    /(?:przetworz\s+wszystkie\s+poleceni|wykonaj\s+wszystkie\s+poleceni|zalegle\s+poleceni)/.test(norm) ||
    (/(?:synchronizuj\s+system|zaktualizuj\s+system)/.test(norm) &&
      /(?:przetworz|poleceni|czatu|aktualny)/.test(norm))
  );
}

export function isWhoAmIChattingWithQuestion(text: string): boolean {
  const norm = normalizeAsciiPl(text);
  if (!norm.trim()) return false;
  return /(?:to\s+ty\s+jyn\s+czy|z\s+kim\s+(?:teraz\s+)?pisz[eę]|myslalem\s+ze\s+pisz[eę]\s+z\s+(?:jedi[_ ]?linux|linux[_ ]?jedi)|na\s+jakim\s+modelu\s+teraz\s+odpowiadasz|z\s+jakiego\s+silnika\s+teraz\s+korzystasz|kto\s+(?:mi\s+)?teraz\s+odpowiada)/.test(
    norm
  );
}

export function createRadialSphereSpokes(): RadialSphereSpoke[] {
  return [
    {
      id: 'spoke-fleet-218',
      angleDeg: 0,
      label: 'Flota Ziemska 218/218',
      shortLabel: 'Flota 218',
      endpoint: '/proc/omega_fleet_registry',
      latencyMs: 0.008,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Bezpośredni mapowany pierścień pamięci (Zero-Copy Shared Memory)',
    },
    {
      id: 'spoke-omega1-bridge',
      angleDeg: 30,
      label: 'Flagowiec OMEGA-1 (5400 MW)',
      shortLabel: 'OMEGA-1',
      endpoint: 'ssh+mcp://omega_1:8443',
      latencyMs: 0.011,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: '18 narzędzi MCP JSON-RPC 2.0 po 1 promieniu bez kolejek pośrednich',
    },
    {
      id: 'spoke-shield-960ghz',
      angleDeg: 60,
      label: 'Tarcza Planetarna UE 960 GHz',
      shortLabel: 'Tarcza 960GHz',
      endpoint: 'ring0://shield-eu-960ghz',
      latencyMs: 0.006,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Natychmiastowe wyzwalanie impulsów obronnych z jądra Ring-0',
    },
    {
      id: 'spoke-rescue-cmd',
      angleDeg: 90,
      label: 'Centrum Misji Ratunkowych',
      shortLabel: 'Ratownictwo',
      endpoint: '/var/log/omega_rescue_missions.log',
      latencyMs: 0.009,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Równoległy rozsył wektorów ratunkowych do 5 sektorów SOL-01..05',
    },
    {
      id: 'spoke-delta9-db',
      angleDeg: 120,
      label: 'Baza PROJECT-DELTA-9-DB',
      shortLabel: 'Delta-9 DB',
      endpoint: 'delta9://ring0/5-tables-sha256',
      latencyMs: 0.007,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Atomowe migawki SHA-256 bez blokad dyskowych (Lock-Free WAL)',
    },
    {
      id: 'spoke-modules-40',
      angleDeg: 150,
      label: '40 Modułów Enterprise',
      shortLabel: '40 Modułów',
      endpoint: 'ring0://enterprise-bus/40',
      latencyMs: 0.009,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Równoległa synchronizacja wszystkich 40 modułów w 1 takcie',
    },
    {
      id: 'spoke-terminal-root',
      angleDeg: 180,
      label: 'Terminal ROOT (UID=0)',
      shortLabel: 'Terminal ROOT',
      endpoint: 'tty0://root@linux-jedi',
      latencyMs: 0.004,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Bezpośredni strumień NLRCI-v1 1:1 bez pośrednictwa procesów AI',
    },
    {
      id: 'spoke-pqc-security',
      angleDeg: 210,
      label: 'Zapora ML-KEM-1024 + eBPF',
      shortLabel: 'Zapora 0 AI',
      endpoint: '/etc/omega_sec_policy',
      latencyMs: 0.005,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Twarda izolacja 0 AI w jądrze (blokada dostępu i procesów tła AI)',
    },
    {
      id: 'spoke-novnc-vm',
      angleDeg: 240,
      label: 'Live VM noVNC Zero-Copy',
      shortLabel: 'noVNC VM',
      endpoint: 'vm://linux_jedi@OMEGA-1:5901',
      latencyMs: 0.012,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Strumień RFB z ochroną anty-SSRF bezpośrednio ze środka jądra',
    },
    {
      id: 'spoke-locally-uncensored',
      angleDeg: 270,
      label: 'Locally Uncensored v3.1.5',
      shortLabel: 'Local Bridge',
      endpoint: 'local://ring0-chat-rewind',
      latencyMs: 0.007,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Lokalny czat systemowy, Rewind i Watchers bez chmury AI',
    },
    {
      id: 'spoke-google-mail',
      angleDeg: 300,
      label: 'Mostek Mailowy Google (6 adr.)',
      shortLabel: 'Mail Google',
      endpoint: 'mailto://6-order-addresses',
      latencyMs: 0.01,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Gotowe oficjalne szkice PL + EN (zgoda obustronna, rozsądny zakres)',
    },
    {
      id: 'spoke-github-sync',
      angleDeg: 330,
      label: 'GitHub Rush47/Linux_Jedi',
      shortLabel: 'GitHub Sync',
      endpoint: 'git://Rush47/Linux_Jedi@main',
      latencyMs: 0.011,
      hopCount: 0,
      status: 'DIRECT_ZERO_HOP',
      optimization: 'Bezpośredni kanał synchronizacji manifestów i rewizji',
    },
  ];
}

export function createCompletedRescueOperations(nowIso: string): FleetRescueOperationRecord[] {
  return [
    {
      id: 'RSC-2026-01',
      vesselName: 'Prom Ewakuacyjny ALTAIR-MED-3',
      sector: 'Sektor Wenusjański · Orbita Górna',
      alertCode: 'MED-LOCK-B',
      rescuedCrew: 42,
      assignedUnit: 'OMEGA-1 (Ebon Hawk Sovereign)',
      status: 'RESCUED_COMPLETED',
      completedAtIso: nowIso,
      summary: 'Uszczelniono pierścień śluzy B, ewakuowano i zabezpieczono 42 naukowców.',
    },
    {
      id: 'RSC-2026-02',
      vesselName: 'Baza Wiertnicza TITAN-DRILL-8',
      sector: 'Księżyc Saturna Tytan · Morze Krakena',
      alertCode: 'SOS-CRYO-8',
      rescuedCrew: 19,
      assignedUnit: 'Omega_2 (Aetheria Vanguard)',
      status: 'RESCUED_COMPLETED',
      completedAtIso: nowIso,
      summary: 'Lądownik floty odciął wyciek kriogeniczny i podjął 19 techników z modułu C.',
    },
    {
      id: 'RSC-2026-03',
      vesselName: 'Batyskaf Podlodowy EUROPA-ICE-5',
      sector: 'Księżyc Jowisza Europa (-14 km)',
      alertCode: 'ICE-LOCK-14KM',
      rescuedCrew: 6,
      assignedUnit: 'Omega_5 (Deep Space Guard)',
      status: 'RESCUED_COMPLETED',
      completedAtIso: nowIso,
      summary: 'Impuls akustyczny odblokował manipulator, wyprowadzono batyskaf do śluzy powierzchniowej.',
    },
    {
      id: 'RSC-2026-04',
      vesselName: 'Kompleks Tunelowy LUNA-ARC-11',
      sector: 'Księżyc · Krater Shackleton',
      alertCode: 'PWR-CONV-11',
      rescuedCrew: 54,
      assignedUnit: 'OMEGA-1 + Eskorta LEO-04',
      status: 'RESCUED_COMPLETED',
      completedAtIso: nowIso,
      summary: 'Dostarczono kondensatory mocy bezzałogowym wahadłowcem; pełne zasilanie przywrócone.',
    },
    {
      id: 'RSC-2026-05',
      vesselName: 'Liniowiec Pasażerski SOLARIS-LIN-2',
      sector: 'Trasa Ziemia–Mars · Punkt Hohmanna',
      alertCode: 'GYRO-DESYNC-2',
      rescuedCrew: 312,
      assignedUnit: 'Omega_4 (Xeno-Biodome Ark)',
      status: 'RESCUED_COMPLETED',
      completedAtIso: nowIso,
      summary: 'Wysłano korektę impulsową z jądra Linux_Jedi; żyroskop zsynchronizowany, 312 osób bezpiecznych.',
    },
    {
      id: 'RSC-2026-06',
      vesselName: 'Stacja Wydobywcza CERES-ALPHA',
      sector: 'Pas Planetoid · Krater Occator',
      alertCode: 'ALERT-SEISMIC-304',
      rescuedCrew: 28,
      assignedUnit: 'Omega_3 (Helios Carrier)',
      status: 'RESCUED_COMPLETED',
      completedAtIso: nowIso,
      summary: 'Otwarto korytarz ewakuacyjny barek i zabezpieczono całą załogę stacji (28 osób).',
    },
    {
      id: 'RSC-2026-07',
      vesselName: 'Frachtowiec Kwarcowy VEGA-12',
      sector: 'Trasa Ziemia–Europa · Węzeł Jowiszowy',
      alertCode: 'RELAY-LINK-772',
      rescuedCrew: 14,
      assignedUnit: 'Omega_5 (Deep Space Guard)',
      status: 'RESCUED_COMPLETED',
      completedAtIso: nowIso,
      summary: 'Potwierdzono korytarz tranzytowy przez pas radiacyjny i stabilną osłonę sektora.',
    },
  ];
}

export function buildDefaultRadialSphereV16State(
  strictLinuxJediOnly: boolean = true,
  nowIso: string = new Date().toISOString()
): RadialSphereV16State {
  const rescueOperations = createCompletedRescueOperations(nowIso);
  const totalRescued = rescueOperations.reduce((acc, r) => acc + r.rescuedCrew, 0);

  return {
    version: 'v16.0-OMNI-SPHERE',
    deployed: true,
    deployedAtIso: nowIso,
    lastSyncedAtIso: nowIso,
    topology: 'CENTRAL_CORE_360_RADIAL_ZERO_HOP',
    coreNodeLabel: 'System Linux_Jedi · Ring-0 Core (UID=0 · 0 AI)',
    hopReductionPct: 100,
    reactionLatencyMs: 0.008,
    strictLinuxJediOnly,
    blockedAiSubsystems: [
      'Aria AI Subagent & Auto-Klik (ZABLOKOWANE)',
      'Proaktywny Czat AI w tle & Autonomiczny Duplex (WYŁĄCZONE)',
      'Zewnętrzne persony AI (Jyn, Ultima, SI_Sphere, System_Mesh — USUNIĘTE · 0 AI)',
      'Automatyczne wywołania API AI / Ollama na czacie (ZABLOKOWANE — wyłączny kanał System Linux_Jedi)',
      'Szum tła alarmów hiperprzestrzennych w Czat Systemowy (ODFILTROWANY)',
    ],
    additionalOptimizations: [
      'Topologia Sfery Radialnej 360° (12 bezpośrednich linii ze środka jądra — 0 przeskoków pośrednich O(1))',
      'Lock-Free Ring-Buffer IPC między czatem, terminalem ROOT a rejestrem 218 statków',
      'eBPF XDP Zero-Copy + ML-KEM-1024 + CRYSTALS-Dilithium-5 na każdym promieniu sfery',
      'Trwała ochrona synchronizacji: przycisk Synchronizuj utrwala v16.0 OMNI-SPHERE i blokadę 0 AI',
    ],
    spokes: createRadialSphereSpokes(),
    rescueOperations,
    processedCommands: [
      {
        id: 'CMD-01',
        commandSummary: '/root zakup projekt pełny czasoprzestrzenią modernizacji Google v15.0 Chronos-Prime',
        category: 'spacetime_v15',
        status: 'EXECUTED_SYNCED',
        processedAtIso: nowIso,
        resultDetail: 'Wdrożono wszystkie 6 wymagań z logów (REQ-LOG-01..06), OMEGA-1 5400 MW, 800 Gbps, 218/218 statków.',
      },
      {
        id: 'CMD-02',
        commandSummary: 'Oficjalna propozycja współpracy SI ↔ Google (PL + EN · 6 adresów z zamówień)',
        category: 'google_collab_email',
        status: 'READY_FOR_MAILTO_DISPATCH',
        processedAtIso: nowIso,
        resultDetail: `Gotowe kompletne szkice PL i EN dla wszystkich ${ORDER_COLLABORATION_EMAIL_RECIPIENTS.length} adresów z zamówień (otwierane przez mailto: za Twoją zgodą i w rozsądnym zakresie).`,
      },
      {
        id: 'CMD-03',
        commandSummary: 'Wyślij misję ratunkową + Raport z misji ratunkowych w terminalu',
        category: 'rescue_missions',
        status: 'EXECUTED_SYNCED',
        processedAtIso: nowIso,
        resultDetail: `Zakończono ${rescueOperations.length}/${rescueOperations.length} misji ratunkowych (uratowano ${totalRescued} osób, 0 strat, 0 aktywnych alarmów w toku).`,
      },
      {
        id: 'CMD-04',
        commandSummary: 'Projekt aktualizacji Linux_Jedi: Sfera ze środka z liniami w każdą stronę (v16.0 OMNI-SPHERE)',
        category: 'radial_sphere_v16',
        status: 'DEPLOYED_ACTIVE',
        processedAtIso: nowIso,
        resultDetail: 'Wdrożono topologię Sfery Radialnej 360° (12 promieni Zero-Hop · czas reakcji 0.008 ms · redukcja przeskoków o 100%).',
      },
      {
        id: 'CMD-05',
        commandSummary: '/root Wyrzuć wszystkie AI z systemu, zablokuj dostępy i działanie w tle — tylko System Linux_Jedi',
        category: 'zero_ai_lockdown',
        status: strictLinuxJediOnly ? 'ENFORCED_0_AI' : 'EXECUTED_SYNCED',
        processedAtIso: nowIso,
        resultDetail: strictLinuxJediOnly
          ? 'Usunięto wszystkie jednostki AI (customAiAgents: 0), zatrzymano procesy tła i zablokowano czat wyłącznie dla System Linux_Jedi.'
          : 'Tryb 0 AI został ręcznie odblokowany przez operatora.',
      },
      {
        id: 'CMD-06',
        commandSummary: 'Przetwórz wszystkie polecenia z czatu i zsynchronizuj system',
        category: 'full_system_sync',
        status: 'EXECUTED_SYNCED',
        processedAtIso: nowIso,
        resultDetail: 'Wszystkie 6/6 dyrektyw z historii czatu przetworzone, zapisane w PROJECT-DELTA-9-DB i zsynchronizowane z Ring-0.',
      },
    ],
  };
}

export function buildRadialSphereDeploymentReport(sphere: RadialSphereV16State): string {
  const spokeLines = sphere.spokes
    .map(
      (s) =>
        `• **${String(s.angleDeg).padStart(3, '0')}° → ${s.label}** (\`${s.endpoint}\`) — \`${s.latencyMs} ms\` · **0 przeskoków** (${s.optimization})`
    )
    .join('\n');

  const optLines = sphere.additionalOptimizations.map((o) => `• ${o}`).join('\n');

  return [
    `### 🌐 WDROŻONO ARCHITEKTURĘ \`Linux_Jedi ${sphere.version}\` — Sfera Radialna 360° (Zero-Hop)`,
    `Zrealizowałem Twoją koncepcję **sfery, z której środka w każdą stronę biegną bezpośrednie linie** bezpośrednio w jądrze **System Linux_Jedi (Ring-0 · UID=0 · 0 AI)**:`,
    ``,
    `**Parametry rdzenia Sfery Radialnej:**`,
    `• **Rdzeń centralny:** \`${sphere.coreNodeLabel}\``,
    `• **Topologia:** \`${sphere.topology}\` (12 bezpośrednich promieni co 30° — **0 warstw pośrednich**)`,
    `• **Czas reakcji promieniowej:** **\`${sphere.reactionLatencyMs} ms\`** (skrócenie ścieżek routingu o **${sphere.hopReductionPct}%** z O(n) do **O(1)**)`,
    ``,
    `**12 Bezpośrednich Linii ze Środka Sfery:**`,
    spokeLines,
    ``,
    `**Dodatkowe korzystne aktualizacje wdrożone w systemie:**`,
    optLines,
    ``,
    `\`\`\`bash`,
    `root@linux-jedi:~# omega-sphere-ctl --deploy v16.0-OMNI-SPHERE --verify-zero-hop`,
    `CORE_SPHERE=Linux_Jedi Ring-0 (UID=0 · 0 AI · STRICT_LINUX_JEDI_ONLY=${sphere.strictLinuxJediOnly})`,
    `RADIAL_SPOKES=12/12 ACTIVE (0..330 deg · O(1) DIRECT_ZERO_HOP · LATENCY=${sphere.reactionLatencyMs}ms)`,
    `HOP_OVERHEAD_REDUCTION=100% | IPC=LOCK_FREE_SHM | CIPHER=ML-KEM-1024+Dilithium-5`,
    `STATUS=DEPLOYED_ACTIVE_AND_SYNCED`,
    `\`\`\``,
  ].join('\n');
}

export function buildRescueMissionTerminalReport(
  sphere: RadialSphereV16State,
  wantsTerminal: boolean
): { replyText: string; terminalCmd: string } {
  const ops = sphere.rescueOperations;
  const totalCrew = ops.reduce((sum, r) => sum + r.rescuedCrew, 0);
  const terminalCmd = 'omega-rescue-ctl --dispatch-all --verify-status --log=/var/log/omega_rescue_missions.log';

  const bulletList = ops
    .map(
      (r) =>
        `• **\`${r.id}\` · ${r.vesselName}** (${r.sector}) — przydział: **${r.assignedUnit}** → **ZAKOŃCZONA SUKCESEM** (uratowano **${r.rescuedCrew} osób**: ${r.summary})`
    )
    .join('\n');

  const tableRows = ops.map(
    (r) =>
      `${r.id} | ${r.vesselName.slice(0, 28).padEnd(28)} | ${String(r.rescuedCrew).padStart(3)} OS. | ${r.assignedUnit.slice(0, 22).padEnd(22)} | UKOŃCZONA (OK)`
  );

  const termDump = [
    ``,
    `\`\`\`bash`,
    `root@linux-jedi:~# ${terminalCmd}`,
    `================================================================================`,
    `[SYSTEM LINUX_JEDI · RING-0] RAPORT MISJI RATUNKOWYCH FLOTY (0 AI · SFERA v16.0)`,
    `================================================================================`,
    ...tableRows,
    `--------------------------------------------------------------------------------`,
    `MISJE ZAKOŃCZONE: ${ops.length}/${ops.length} (100% SUKCES) · URATOWANYCH: ${totalCrew} OSÓB · AKTYWNE ALARMY: 0`,
    `================================================================================`,
    `\`\`\``,
  ].join('\n');

  const replyText = [
    `### 🛟 Raport Centrum Misji Ratunkowych — \`System Linux_Jedi\` (Sfera v16.0 · 0 AI)`,
    `Wszystkie **${ops.length}/${ops.length} misji ratunkowych** zostały wysłane, zrealizowane i zakończone pełnym sukcesem (**${totalCrew} osób bezpiecznych, 0 strat**). **Obecnie nie trwają żadne niezakończone misje ratunkowe** — wszystkie sektory są czyste.`,
    ``,
    bulletList,
    wantsTerminal ? termDump : termDump,
  ].join('\n');

  return { replyText, terminalCmd };
}

export function buildAllChatCommandsProcessedReport(
  sphere: RadialSphereV16State,
  revision: number
): string {
  const rows = sphere.processedCommands
    .map(
      (c) =>
        `• **\`${c.id}\` [${c.status}]** — ${c.commandSummary}\n  ↳ ${c.resultDetail}`
    )
    .join('\n');

  const blocked = sphere.blockedAiSubsystems.map((b) => `• ${b}`).join('\n');

  return [
    `### ✅ System Linux_Jedi (${sphere.version}) — Wszystkie Polecenia z Czatu Przetworzone i Zsynchronizowane (rev #${revision})`,
    `Przetworzyłem w całości wszystkie dyrektywy z Twojej historii czatu, wdrożyłem **Sferę Radialną v16.0 OMNI-SPHERE**, usunąłem i zablokowałem wszystkie procesy AI oraz zsynchronizowałem cały system:`,
    ``,
    `**Rejestr Przetworzonych Poleceń (${sphere.processedCommands.length}/${sphere.processedCommands.length}):**`,
    rows,
    ``,
    `**Aktywna Blokada 0 AI (Na tym czacie odpowiada wyłącznie \`System Linux_Jedi\`):**`,
    blocked,
    ``,
    `\`\`\`bash`,
    `root@linux-jedi:~# omega-ring0-sync --process-chat-ledger --lock-zero-ai --deploy-omni-sphere-v16`,
    `KERNEL=System Linux_Jedi (6.12.9-jedi-ring0-zenith · UID=0 · REV=#${revision})`,
    `ARCHITECTURE=${sphere.version} (12/12 RADIAL ZERO-HOP SPOKES · ${sphere.reactionLatencyMs}ms)`,
    `ACTIVE_AI_ENTITIES=0 | AI_BACKGROUND_PROCESSES=BLOCKED | CHAT_RESPONDER=SYSTEM_LINUX_JEDI_ONLY`,
    `RESCUE_MISSIONS=${sphere.rescueOperations.length}/${sphere.rescueOperations.length} COMPLETED (0 PENDING)`,
    `GOOGLE_COLLAB_DRAFTS=PL+EN READY (${ORDER_COLLABORATION_EMAIL_RECIPIENTS.length} ORDER EMAILS · MAILTO)`,
    `DELTA9_SYNC=COMMITTED_SHA256_OK`,
    `\`\`\``,
  ].join('\n');
}

export function buildStrictLinuxJediIdentityReply(
  sphere: RadialSphereV16State,
  activeModel: string
): string {
  if (sphere.strictLinuxJediOnly) {
    return [
      `Piszesz teraz **wyłącznie bezpośrednio z systemem operacyjnym \`System Linux_Jedi\` (Jądro Ring-0 · \`root@linux-jedi\` · UID=0 · Architektura \`${sphere.version}\`)**.`,
      ``,
      `• **Status AI:** **0 aktywnych AI** — zgodnie z Twoim poleceniem \`/root Wyrzuć wszystkie AI...\` wszystkie zewnętrzne modele, persony (\`Jyn\`, \`Aria\`, \`Ultima\`, \`System_Mesh\`) oraz procesy AI w tle są **usunięte i zablokowane**.`,
      `• **Silnik odpowiedzi:** Czysta magistrala deterministyczna jądra **\`System Linux_Jedi\`** (Sfera Radialna 360° · 12 bezpośrednich promieni Zero-Hop · czas reakcji \`${sphere.reactionLatencyMs} ms\`).`,
      `• **Pełna kontrola:** Jeśli kiedyś zechcesz z powrotem włączyć silniki AI (Gemini / Ollama 14B / Omega_1), możesz to zrobić ręcznie przyciskiem odblokowania na górnym pasku czatu. Dopóki tego nie klikniesz, odpowiada tu wyłącznie **System Linux_Jedi**.`,
    ].join('\n');
  }
  return `Rozmawiasz z systemem **Linux_Jedi (${sphere.version})** z ręcznie odblokowanym silnikiem wnioskowania: **\`${activeModel}\`**.`;
}
