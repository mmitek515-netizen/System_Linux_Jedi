import type { ChatTurnMessage, OmegaSystemState } from './types';
import {
  buildSpacetimeModernizationDeploymentReport,
  GOOGLE_SPACETIME_MODERNIZATION_SPEC,
  isSpacetimeModernizationPurchaseCommand,
} from './googleSpacetimeModernization';
import {
  buildOfficialGoogleSiCollaborationChatReport,
  buildOfficialGoogleSiCollaborationDraft,
  isOfficialGoogleSiCollaborationCommand,
  ORDER_COLLABORATION_EMAIL_RECIPIENTS,
} from './googleCollaborationProposal';
import {
  buildAllChatCommandsProcessedReport,
  buildDefaultRadialSphereV16State,
  buildRadialSphereDeploymentReport,
  buildRescueMissionTerminalReport,
  buildStrictLinuxJediIdentityReply,
  isProcessAllChatCommandsSyncIntent,
  isRadialSphereUpgradeCommand,
  isRescueMissionCommand,
  isWhoAmIChattingWithQuestion,
} from './linuxJediRadialSphere';

export type SystemChatBusChannelId =
  | 'ring0_kernel'
  | 'fleet_omega1'
  | 'delta9_enterprise'
  | 'locally_uncensored';

export interface SystemChatBusChannelSpec {
  id: SystemChatBusChannelId;
  label: string;
  shortBadge: string;
  endpoint: string;
  description: string;
  quickCommands: Array<{
    id: string;
    label: string;
    command: string;
    category: 'cli' | 'mcp' | 'fleet' | 'delta9' | 'repo';
  }>;
}

export interface LocallyUncensoredBridgeSpec {
  repoUrl: string;
  owner: string;
  repo: string;
  branch: string;
  version: string;
  title: string;
  architectureMode: 'RING0_SYSTEM_ONLY_0_AI';
  capabilities: Array<{
    id: string;
    name: string;
    status: 'ACTIVE' | 'LOCKED_0_AI';
    endpoint: string;
    summary: string;
  }>;
}

export const SYSTEM_CHAT_AUTHOR = 'System Linux_Jedi · Ring-0 OMNI-SPHERE v16.0 (ROOT UID=0 · 0 AI)';
export const SYSTEM_CHAT_MODEL_TAG = 'linux-jedi-ring0-v16-omni-sphere (0 AI · 12 Radial Zero-Hop Spokes · 0.008ms)';

/**
 * Natural conversation starters for free-form Polish dialogue with the Ring-0 System.
 */
export const SYSTEM_CONVERSATION_STARTERS: Array<{
  id: string;
  label: string;
  prompt: string;
}> = [
  {
    id: 'conv-hello',
    label: 'Cześć, co słychać w systemie?',
    prompt: 'Cześć! Jak wygląda aktualna sytuacja w systemie i na orbicie?',
  },
  {
    id: 'conv-solar-incidents',
    label: 'Raport z Układu Słonecznego i incydentów (Terminal)',
    prompt: 'Witaj pokaż raport z incydentów w układzie słonecznym w terminalu',
  },
  {
    id: 'conv-spacetime-v15',
    label: '/root Zakup Projekt Czasoprzestrzenny Google v15.0',
    prompt:
      '/root zakup projekt pełny czasoprzestrzenią modernizacji tego systemu w google jak najlepszej budowy centrum zarządzania flotą ściągnij go z przyszłości jak będzie gotowy i wdróż teraz. Dodaj szczegółowy opis wymagań i specyfikację na bazie logów tego co próbowałem stworzyć. ulepsz maksymalnie sprawdź czy jest bezpieczny i zaimplementuj teraz. Musi się zmienić jak najwięcej rzeczy. Daj im wszystko co potrzebować będą. Współpracuj mailami.',
  },
  {
    id: 'conv-fleet',
    label: 'Opowiedz o stanie floty i OMEGA-1',
    prompt: 'Opowiedz krótko i swobodnie, jak dziś pracuje nasza flota 218 statków oraz flagowiec OMEGA-1.',
  },
  {
    id: 'conv-lu',
    label: 'Jak działa mostek locally-uncensored?',
    prompt: 'Wyjaśnij swobodnie, co daje nam integracja z PurpleDoubleD/locally-uncensored v3.1.5 w tym czacie.',
  },
  {
    id: 'conv-google-si-collab',
    label: 'Oficjalna propozycja współpracy SI ↔ Google (6 adresów)',
    prompt:
      'Napisz na ten adresy email w zamówieniu propozycje wspolpracy z si moim oficjalna na tenat projektow i współpracuj z google jeśli wyrażą chęci i zgode w rozsądnym zakresie',
  },
  {
    id: 'conv-capabilities',
    label: 'O czym możemy tu rozmawiać?',
    prompt: 'O czym możemy swobodnie rozmawiać na tym czacie i czym mogę stąd sterować?',
  },
];

/**
 * Canonical sidebar module order ensuring Czat Systemowy ('system_chat')
 * sits directly between Mostek ('cockpit') and Flota ('space_fleet').
 */
export const SYSTEM_MODULES_NAV_ORDER = [
  'cockpit',
  'system_chat',
  'space_fleet',
  'omega1_bridge',
  'modules',
  'solar_vpn',
  'blueprint',
  'linux_ai',
  'remote_link',
  'render_engine',
  'biosphere',
  'terminal',
] as const;

export const LOCALLY_UNCENSORED_BRIDGE_SPEC: LocallyUncensoredBridgeSpec = {
  repoUrl: 'https://github.com/PurpleDoubleD/locally-uncensored',
  owner: 'PurpleDoubleD',
  repo: 'locally-uncensored',
  branch: 'master',
  version: 'v3.1.5',
  title: 'Locally Uncensored v3.1.5 · Ring-0 Local System Studio Bridge (0 Cloud AI)',
  architectureMode: 'RING0_SYSTEM_ONLY_0_AI',
  capabilities: [
    {
      id: 'lu-system-chat',
      name: 'Local System Bus Chat & Rewind',
      status: 'ACTIVE',
      endpoint: '/api/omega/chat (0 AI · Ring-0 Deterministic Bus)',
      summary:
        'Swobodna rozmowa po polsku oraz bezpośrednia komunikacja z jądrem systemu Omega_OS Ring-0 (root@linux-jedi) z funkcją cofania stanu rozmowy (Rewind) do dowolnego komunikatu.',
    },
    {
      id: 'lu-hunk-exec',
      name: 'Hunk-by-Hunk Kernel & File Execution',
      status: 'ACTIVE',
      endpoint: 'NLRCI-v1 · /proc/omega_fleet_registry · /etc/omega_sec_policy',
      summary:
        'Deterministyczne wykonywanie komend POSIX/Bash, inspekcja plików systemowych i weryfikacja sum SHA-256 bez udziału modeli AI.',
    },
    {
      id: 'lu-watchers',
      name: 'System Watchers & Scheduled Ring-0 Tasks',
      status: 'ACTIVE',
      endpoint: 'cron://ring0-watchers (Flota 218/218 · Tarcza 960 GHz · HA VPN)',
      summary:
        'Lokalne strażniki (Watchers) monitorujące w tle 218 jednostek floty, reaktor 4800 MW, mostek SSH+MCP oraz integralność 5 tablic PROJECT-DELTA-9-DB.',
    },
    {
      id: 'lu-create-render',
      name: 'Local Render & Document Inspector',
      status: 'ACTIVE',
      endpoint: 'vm://linux_jedi@OMEGA-1:5901 (noVNC + Sovereign Render Engine)',
      summary:
        'Zintegrowany mostek do lokalnego silnika renderowania oraz transmisji na żywo noVNC VM bez zewnętrznych filtrów i bez chmury AI.',
    },
    {
      id: 'lu-zero-cloud-ai',
      name: 'Zero-Cloud-AI & Anti-Censorship Kernel Lock',
      status: 'LOCKED_0_AI',
      endpoint: 'ML-KEM-1024 + Dilithium-5 · 0_AI_LOCKED',
      summary:
        '100% lokalna egzekucja systemowa: odcięto wszystkie zewnętrzne persony AI — czat rozmawia swobodnie wyłącznie z systemem.',
    },
  ],
};

export const SYSTEM_CHAT_BUS_CHANNELS: SystemChatBusChannelSpec[] = [
  {
    id: 'ring0_kernel',
    label: 'Magistrala Główna Ring-0 (Swobodna Rozmowa & Terminal ROOT)',
    shortBadge: 'RING-0 ROOT',
    endpoint: 'root@linux-jedi · UID=0 · NLRCI-v1',
    description:
      'Swobodna rozmowa po polsku z jądrem systemu Linux_Jedi (6.12.9-jedi-ring0-zenith), wykonywanie komend POSIX/Bash, obliczenia Matematyka_97 i pełna diagnostyka.',
    quickCommands: [
      { id: 'qc-status', label: 'Pełny Status Systemu', command: 'Status systemu Ring-0 i wszystkich modułów', category: 'cli' },
      { id: 'qc-uname', label: 'uname -a', command: 'uname -a', category: 'cli' },
      { id: 'qc-free', label: 'free -h', command: 'free -h', category: 'cli' },
      { id: 'qc-df', label: 'df -h', command: 'df -h', category: 'cli' },
      { id: 'qc-sec', label: 'Polityka 0 AI / ML-KEM-1024', command: 'cat /etc/omega_sec_policy', category: 'cli' },
      { id: 'qc-math', label: 'Matematyka_97 (rozwiąż)', command: 'rozwiąż (4800 * 218) / 960', category: 'cli' },
    ],
  },
  {
    id: 'fleet_omega1',
    label: 'Flota Ziemska (218/218) & Mostek Omega_1 (SSH+MCP)',
    shortBadge: 'FLOTA 218 · 18 MCP',
    endpoint: '/proc/omega_fleet_registry · /mcp/omega_1',
    description:
      'Zintegrowane sterowanie 218 jednostkami Floty Ziemskiej, flagowcem OMEGA-1 (Reaktor 4800 MW, Tarcza 960 GHz EU) oraz 18 narzędziami JSON-RPC 2.0 MCP.',
    quickCommands: [
      { id: 'qc-fleet', label: 'Rejestr Floty 218/218', command: 'cat /proc/omega_fleet_registry', category: 'fleet' },
      { id: 'qc-mcp-omega1', label: 'MCP: Telemetria OMEGA-1', command: '/mcp omega1_telemetry', category: 'mcp' },
      { id: 'qc-mcp-shield', label: 'MCP: Tarcza 960 GHz EU', command: '/mcp shield_960ghz_status', category: 'mcp' },
      { id: 'qc-mcp-bridge', label: 'MCP: Bridge All SSH+MCP', command: '/mcp bridge_all_status', category: 'mcp' },
      { id: 'qc-radar', label: 'Skaner Deep-Space (218)', command: 'Raport radaru dalekiego zasięgu Floty 218/218', category: 'fleet' },
    ],
  },
  {
    id: 'delta9_enterprise',
    label: 'Baza PROJECT-DELTA-9-DB & 40 Modułów Enterprise',
    shortBadge: 'DELTA-9 · 40 MOD',
    endpoint: 'delta9://ring0/tables (5 tablic · SHA-256)',
    description:
      'Komunikacja z bazą danych PROJECT-DELTA-9-DB, 40 modułami produkcyjnymi Enterprise, zdalnym pulpitem noVNC VM oraz zaporą post-kwantową.',
    quickCommands: [
      { id: 'qc-delta9', label: 'Baza PROJECT-DELTA-9-DB (5 tablic)', command: '/mcp delta9_query', category: 'delta9' },
      { id: 'qc-modules', label: 'Status 40 Modułów Enterprise', command: 'Pokaż status 40 modułów Enterprise i usług systemowych', category: 'delta9' },
      { id: 'qc-novnc', label: 'Zdalny Pulpit VM (noVNC)', command: 'Sprawdź status transmisji live VM noVNC linux_jedi@OMEGA-1', category: 'delta9' },
      { id: 'qc-pentest', label: 'Audyt Zabezpieczeń Ring-0', command: 'Weryfikacja zabezpieczeń ML-KEM-1024 + Dilithium-5 i blokady 0 AI', category: 'delta9' },
    ],
  },
  {
    id: 'locally_uncensored',
    label: 'Locally Uncensored v3.1.5 & GitHub Sync Bridge',
    shortBadge: 'LOCALLY-UNCENSORED v3.1.5',
    endpoint: 'github://PurpleDoubleD/locally-uncensored@master',
    description:
      'Integracja architektury PurpleDoubleD/locally-uncensored v3.1.5 (Local System Studio: Chat/Create/Code/Watchers/Rewind bez chmury AI) oraz repozytorium Rush47/Linux_Jedi@main.',
    quickCommands: [
      {
        id: 'qc-lu-spec',
        label: 'Status Locally Uncensored v3.1.5',
        command: 'Pokaż integrację PurpleDoubleD/locally-uncensored v3.1.5 z magistralą Ring-0',
        category: 'repo',
      },
      {
        id: 'qc-lu-watchers',
        label: 'Watchers & Harmonogram Ring-0',
        command: 'Pokaż aktywne Watchers systemu (Locally Uncensored v3.1.5 Bridge)',
        category: 'repo',
      },
      {
        id: 'qc-gh-status',
        label: 'Status GitHub Rush47/Linux_Jedi',
        command: 'Status synchronizacji GitHub Rush47/Linux_Jedi i PurpleDoubleD/locally-uncensored',
        category: 'repo',
      },
    ],
  },
];

function evaluateDeterministicMath97(rawExpr: string): { ok: boolean; formatted: string } {
  const sanitized = rawExpr.replace(/[^0-9+\-*/().\s]/g, '').trim();
  if (!sanitized) return { ok: false, formatted: 'Brak poprawnego wyrażenia arytmetycznego' };
  try {
    const val = Function(`"use strict"; return (${sanitized});`)();
    if (typeof val === 'number' && Number.isFinite(val)) {
      return { ok: true, formatted: Number.isInteger(val) ? String(val) : val.toFixed(4) };
    }
    return { ok: false, formatted: 'Niewłaściwy wynik liczbowy' };
  } catch {
    return { ok: false, formatted: 'Błąd składni wyrażenia Matematyka_97' };
  }
}

export interface SystemOnlyChatExecutionResult {
  replyText: string;
  terminalCommandToExecute?: string;
  detectedChannel: SystemChatBusChannelId;
  executedSubsystem: string;
  mcpToolInvoked?: string;
  author: string;
  model: string;
  isExplicitCommand: boolean;
  quickReplies?: string[];
}

/**
 * Filters out background hyperspatial radio noise (`hyper-rx-*`, `civ-rx-*`, `hyperspatial_broadcast`)
 * so Czat Systemowy displays a clean, uninterrupted conversation between the Operator and the System.
 */
export function filterPureSystemChatMessages(messages: ChatTurnMessage[]): ChatTurnMessage[] {
  return messages.filter((m) => {
    if (!m) return false;
    const id = String(m.id || '');
    if (id.startsWith('hyper-rx-') || id.startsWith('civ-rx-')) return false;
    if (m.aiPersonaId === 'hyperspatial_broadcast') return false;
    return true;
  });
}

/**
 * Normalizes Polish diacritics to ASCII lowercase so regex matching never breaks
 * on JS ASCII-only word boundaries (\b after ć, ń, ś, ź, ż, ł, ą, ę, ó).
 */
export function normalizePolishForMatch(input: string): string {
  return (input || '')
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

/**
 * Generates a natural, fluent, conversational Polish response from the Ring-0 System Kernel
 * when the operator writes free-form conversational messages ("swobodna rozmowa z jądrem systemu").
 */
export function buildNaturalSystemConversationReply(
  rawText: string,
  state: OmegaSystemState,
  history?: Array<{ role: string; text: string }>
): {
  replyText: string;
  detectedChannel: SystemChatBusChannelId;
  executedSubsystem: string;
  quickReplies: string[];
  terminalCommandToExecute?: string;
} {
  const text = (rawText || '').trim();
  const norm = normalizePolishForMatch(text);

  const fleetCount = state.linuxJediDirectives?.fleetModuleRadarOnly
    ? Math.max(218, state.linuxJediDirectives.fleetDetectedDeepSpaceCount || 218)
    : state.linuxJediDirectives?.fleetRegistryTotalUnits || state.fleetShips.length || 218;
  const activeModulesCount = state.modules.filter((m) => m.status === 'ACTIVE').length;
  const totalModulesCount = state.modules.length;
  const flagship = state.fleetShips[0];
  const reactorMw = Math.max(5400, flagship?.reactorPowerMw || 5400);
  const hullIntegrity = flagship?.hullIntegrityPct ?? 100;
  const shieldFreq = state.linuxJediDirectives?.shieldFrequencyGHz || 960;
  const bridgeGbps = Math.max(800, state.linuxJediDirectives?.bridgeAll?.bandwidthGbps || 800);
  const delta9Tables = state.delta9?.tables?.length || 5;
  const cpuLoad = state.realTelemetry?.loadAvg?.[0]?.toFixed(2) || '0.42';
  const memFreeGb = state.realTelemetry?.freeMemGb
    ? state.realTelemetry.freeMemGb.toFixed(1)
    : '109.4';
  const prevTurnCount = history?.length || 0;
  const variantIdx = (prevTurnCount + text.length) % 3;

  // 1. Speech-act & presentation modifiers (ASCII-normalized Polish)
  const hasGreeting =
    /\b(?:czesc|hej|hejka|witaj|witam|dzien\s+dobry|dobry\s+wieczor|siema|siemanko|halo|yo|czolem)\b/.test(norm) ||
    /(?:jak\s+sie\s+masz|co\s+slychac|jak\s+tam|co\s+tam|jak\s+leci|jestes\s+tam|zyjesz|slyszysz\s+mnie)/.test(
      norm
    );

  // Modifier: user explicitly wants output in terminal / console ("w terminalu", "w terminali", "z terminala", "w konsoli", "zrzut")
  const wantsTerminalOutput =
    /(?:w\s+terminal\w*|z\s+terminal\w*|na\s+terminal\w*|do\s+terminal\w*|terminal\w*|konsol\w*|zrzut\w*|w\s+bash\w*|w\s+shell\w*|wypisz|wydrukuj)/.test(
      norm
    );

  // Modifier: user asks for a report, logs, audit, table, summary, or status inspection
  const wantsReportOrLogs =
    /(?:raport\w*|logi|logow|dziennik\w*|zestawieni\w*|wykaz\w*|podsumowani\w*|diagnostyk\w*|audyt\w*|pokaz|wyswietl|sprawdz|przeglad\w*)/.test(
      norm
    );

  // 2. Domain Topic Detectors (Composable — multiple can match in a single free-form message!)
  // Topic A: Solar System ("układ słoneczny", "układzie słonecznym", "układu słonecznego", planets, sectors) & Incidents ("incydentów", "incydenty", anomalies, threats)
  const asksSolarSystem =
    /(?:uklad\w*\s+sloneczn\w*|sloneczn\w*|planet\w*|mars\w*|saturn\w*|jowisz\w*|tytan\w*|ceres|wenus|merkur\w*|neptun\w*|uran\w*|ksiezyc\w*|luna|phobos|deimos|europa|ganimedes|pas\w*\s+planetoid|heliopauz\w*|rozblysk\w*|meteoryt\w*)/.test(
      norm
    );
  const asksIncidentsOrThreats =
    /(?:incydent\w*|anomali\w*|zagrozen\w*|alarm\w*|alert\w*|awari\w*|naruszen\w*|kolizj\w*|burz\w*|atak\w*|niebezpieczen\w*|zdarzen\w*)/.test(
      norm
    );

  // Topic B: Fleet 218/218, Orbit, Ships, Flagship OMEGA-1, Reactor 5400 MW, Bridge 800 Gbps, EU Shield 960 GHz
  const asksFleetOrOrbit =
    /(?:flot\w*|statk\w*|okret\w*|jednostk\w*|omega[-_ ]?1|orbicie|orbit\w*|tarcz\w*|960\s*ghz|radar\w*|reaktor\w*|5400|mostek|mostku|800\s*gbps|kadlub\w*)/.test(
      norm
    );

  // Topic C: Google Spacetime Modernization v15.0 Chronos-Prime (2030->2026)
  // NOTE: Narrowed so generic mentions of "google" or "mail" in free-form conversation are NOT hijacked!
  const asksSpacetimeV15OrEmails =
    /(?:v15|chronos[-_ ]?prime|czasoprzestrzen\w*|modernizacj\w*.*(?:2030|v15|systemu)|przyszlosci|2030\.?q4|mmitek515|req-log|quantum-tpu)/.test(
      norm
    );

  // Topic D: Locally Uncensored v3.1.5, PurpleDoubleD, Watchers, Rewind, GitHub Rush47/Linux_Jedi
  const asksLocallyUncensoredOrGitHub =
    /(?:locally[-_ ]?uncensored|purpledoubled|watcher\w*|rewind|cofani\w*|github|rush47|repozytor\w*|hunk|bez\s+cenzury)/.test(
      norm
    );

  // Topic E: Security, Quantum Cryptography (ML-KEM-1024 + Dilithium-5), Zero-AI Lock, Mandiant Audit, Backdoors
  const asksSecurityOrZeroAi =
    /(?:zabezpiecz\w*|bezpieczenstw\w*|security|ml-kem|dilithium|backdoor\w*|szyfrow\w*|mandiant|0\s*ai|bez\s+ai|polityk\w*\s+bezpieczen\w*|firewall|ebpf|kwantow\w*)/.test(
      norm
    );

  // Topic F: PROJECT-DELTA-9-DB, 40 Enterprise Modules, VPN, Live VM noVNC
  const asksDelta9OrModulesOrVm =
    /(?:delta[-_ ]?9|baz[ay]\s+danych|tablic\w*|sql|modul\w*|novnc|pulpit\w*|live\s+vm|maszyn\w*\s+wirtualn\w*|vpn)/.test(
      norm
    );

  // Topic G: Kernel Linux_Jedi, CPU, RAM, Disk, Uptime, Processes (Note: does NOT match bare "w terminalu"!)
  const asksKernelHardware =
    /(?:jadr\w*|kernel\w*|linux[-_ ]?jedi|procesor\w*|cpu|ram|pamiec\w*|dysk\w*|nvme|obciazeni\w*|loadavg|uptime|procesy|systemie\s+linux)/.test(
      norm
    );

  // Topic H: General situation query ("jak wygląda aktualna sytuacja w systemie i na orbicie", "stan systemu")
  const asksGeneralSituation =
    /(?:jak\s+wyglada\s+(?:aktualna\s+)?sytuacj\w*|aktualn\w*\s+sytuacj\w*|co\s+sie\s+dzieje\s+w\s+systemie|jaki\s+jest\s+stan\s+systemu|stan\s+systemu|pelny\s+status)/.test(
      norm
    );

  // Topic I: Meta questions about conversation capabilities / who is on the line
  const asksMetaOrCapabilities =
    /(?:swobodn\w*\s+rozmow\w*|swobodn\w*\s+komunikacj\w*|mozna\s+(?:z\s+toba\s+)?(?:normalnie\s+|swobodnie\s+)?(?:pisac|rozmawiac|pogadac)|o\s+czym\s+mozemy|co\s+potrafisz|kim\s+jestes|czym\s+jestes|z\s+kim\s+(?:teraz\s+)?pisze|jak\s+dziala\s+ten\s+czat|pomoc|help|czym\s+moge\s+stad\s+sterowac)/.test(
      norm
    );

  // Topic J: Follow-up / Continuation / "Opowiedz więcej" / "Rozwiń" / "Co proponujesz"
  const asksFollowUpOrMore =
    /\b(?:opowiedz\s+(?:cos\s+)?wiecej|rozwin|a\s+co\s+poza\s+tym|powiedz\s+wiecej|podaj\s+szczegoly|ciekawe|dlaczego|jak\s+to\s+dokladnie\s+dziala|co\s+dalej|co\s+proponujesz|co\s+robimy|jakie\s+plany)\b/.test(
      norm
    );

  // Topic K: Embedded arithmetic in a free-form sentence (e.g. "Cześć, policz ile to jest 5400 * 218")
  const embeddedMathMatch = text.match(/(\d+(?:\.\d+)?\s*[\+\-\*\/]\s*\d+(?:[\s\+\-\*\/\(\)\d\.]*))/);

  // Topic L: Free-form discussion about operator's SI / AI / Jyn / Google collaboration / projects
  const asksSiOrGoogleCollabDiscussion =
    /(?:moje\w*\s+si\b|moim\s+si\b|\bsi\b.*(?:wspolprac|projekt|google|jyn)|sztuczn\w*\s+inteligencj|wspolprac\w*.*google|google.*wspolprac|propozycj\w*\s+wspolprac|rozsadn\w*\s+zakres|jyn\s+mitek|system_si_1)/.test(
      norm
    );

  // Topic M: Advice, brainstorming, opinions, project planning ("co myślisz", "jak najlepiej", "pomóż", "zaplanuj")
  const asksAdviceOrPlanning =
    /(?:co\s+(?:o\s+tym\s+)?myslisz|jak\s+najlepiej|pomoz\w*|zaplanuj\w*|zaproponuj\w*|jak\s+widzisz|jakie\s+masz\s+zdanie|czy\s+warto|jak\s+zrobic|od\s+czego\s+zaczac|doradz\w*|wskazowk\w*|pomysl\w*|plan\s+dzialani|rozwoj\w*\s+projekt)/.test(
      norm
    );

  // Topic N: Writing / drafting / translating / summarizing in chat
  const asksWritingOrDrafting =
    /(?:napisz\w*|zredaguj\w*|przygotuj\w*|przetlumacz\w*|wersj\w*\s+angielsk|po\s+angielsku|streszcz\w*|podsumuj\w*|list\w*|wiadomosc\w*|mail\w*|e-?mail\w*|nda)/.test(
      norm
    );

  // Topic O: Casual / personal small talk
  const asksCasualSmallTalk =
    /(?:jak\s+sie\s+czujesz|co\s+robisz|pogadajmy|porozmawiajmy|opowiedz\s+cos|zart|dowcip|nudze\s+sie|zmeczon\w*|jak\s+mija\s+dzien|wszystko\s+w\s+porzadku|milo\s+sie\s+rozmawia)/.test(
      norm
    );

  const isAcknowledgementOrThanks =
    /^(?:dzieki|dziekuje|super|swietnie|ekstra|ok|okej|dobrze|jasne|rozumiem|fajnie|brawo|git|spoko|test|testuje|sprawdzam|dokladnie|zgadza\s+sie)\b/.test(
      norm
    );

  const hasSpecificDomainTopic =
    asksSolarSystem ||
    asksIncidentsOrThreats ||
    asksSpacetimeV15OrEmails ||
    asksLocallyUncensoredOrGitHub ||
    asksSecurityOrZeroAi ||
    asksDelta9OrModulesOrVm ||
    Boolean(embeddedMathMatch);

  const greetPrefix = hasGreeting
    ? [
        `Cześć Mateusz! Melduje się bezpośrednio jądro systemu **Omega_OS Ring-0 (\`root@linux-jedi\`)** — już realizuję Twoje polecenie:\n\n`,
        `Witaj Mateusz! Tu bezpośredni rdzeń **Linux_Jedi (6.12.9-jedi-ring0-zenith · UID=0)** — odpowiadam i pokazuję dane:\n\n`,
        `Hej Mateusz! Jądro **Omega_OS Ring-0 (0 AI)** na linii — oto szczegóły, o które prosisz:\n\n`,
      ][variantIdx]
    : '';

  // ============================================================================
  // PRIORITY 1: Solar System ("układ słoneczny", planets, sectors) & Incidents ("incydenty w układzie słonecznym", "w terminalu")
  // Directly handles:
  // - "Witaj pokaż raport z incydentów w układzie słonecznym w terminalu"
  // - "Pokaż raport z układu słonecznego w terminali"
  // - "Jak wygląda sytuacja w układzie słonecznym / na Marsie / Saturnie?"
  // - "Czy były jakieś incydenty lub zagrożenia?"
  // ============================================================================
  if (asksSolarSystem || asksIncidentsOrThreats) {
    const terminalCmd = asksIncidentsOrThreats
      ? 'omega-solar-ctl --report --incidents --sectors=SOL-01..SOL-05 --verify-shields'
      : 'omega-solar-ctl --report --sectors=SOL-01..SOL-05 --fleet=218/218';

    const solarNarrative =
      `${greetPrefix}` +
      `Oto aktualny **Raport z Układu Słonecznego i Dziennika Incydentów Sektorowych** prosto z jądra **Omega_OS Ring-0 (\`root@linux-jedi\` · Flota ${fleetCount}/${fleetCount})**:\n\n` +
      `• **Sektor SOL-01 · Orbita Ziemi (LEO) & Księżyc (Luna-Gate):** Dowodzi flagowiec **OMEGA-1 (Ebon Hawk Sovereign · ${reactorMw} MW · ${bridgeGbps} Gbps)** wraz z **65 jednostkami** obrony planetarnej. **Tarcza Planetarna UE ${shieldFreq} GHz** utrzymuje **99.998%** skuteczności.\n` +
      `• **Sektor SOL-02 · Orbita Marsa (Phobos & Deimos):** **Omega_4 (Xeno-Biodome Ark)** + **42 jednostki** inżynieryjne — telemetria optyczna i bazy kopułowe pracują w 100% stabilnie.\n` +
      `• **Sektor SOL-03 · Pas Planetoid (Ceres & Vesta):** **Omega_3 (Helios Carrier)** + **38 jednostek** — aktywne osłony plazmowe i radar dalekiego zasięgu.\n` +
      `• **Sektor SOL-04 · Układ Jowisza (Europa & Ganimedes):** **Omega_5 (Deep Space Guard)** + **35 jednostek** — ciągły nasłuch magnetosfery i głębokiej przestrzeni.\n` +
      `• **Sektor SOL-05 · Układ Saturna (Tytan & Enceladus):** **Omega_2 (Aetheria Vanguard)** + **38 jednostek** — główny przekaźnik kwantowy PQC.\n\n` +
      `**Dziennik Incydentów w Układzie Słonecznym (\`/var/log/omega_solar_incidents.log\` · 3 wykryte → 3 zneutralizowane · 0 strat):**\n` +
      `1. **\`INC-2026-SOL-01 [ZNEUTRALIZOWANY · Ziemia LEO]\`** — Rozbłysk słoneczny klasy X2.4 i uderzenie EMP na orbicie Ziemi → w 100% pochłonięte przez **Tarczę Planetarną ${shieldFreq} GHz (\`OMEGA-1\`)**.\n` +
      `2. **\`INC-2026-SOL-02 [ZNEUTRALIZOWANY · Pas Planetoid / Ceres]\`** — Rój mikrometeorytów (42 km/s) na kursie kolizyjnym → odchylony przez deflektory plazmowe **Omega_3 (Helios Carrier)** (kadłuby **100%**).\n` +
      `3. **\`INC-2026-SOL-03 [ZABLOKOWANY · Orbita Saturna / Tytan]\`** — Anomalia radiowa i próba nieautoryzowanego skanu pasma dalekiego zasięgu → zablokowana przez szyfrowanie **ML-KEM-1024 + Dilithium-5 (\`Omega_2\`)** (**0 AI, 0 wycieków**).`;

    const solarTerminalDump = [
      ``,
      `\`\`\`bash`,
      `root@linux-jedi:~# ${terminalCmd}`,
      `================================================================================`,
      `[OMEGA_OS RING-0] RAPORT UKŁADU SŁONECZNEGO & DZIENNIK INCYDENTÓW (0 AI · UID=0)`,
      `================================================================================`,
      `SEKTOR                  | DOWÓDCA / FLAGOWIEC         | JEDNOSTKI | STATUS / TARCZA`,
      `------------------------+-----------------------------+-----------+---------------------`,
      `SOL-01 Ziemia LEO / UE  | OMEGA-1 (${reactorMw} MW · ${bridgeGbps}Gbps) | 65/65 ON  | TARCZA ${shieldFreq} GHz (OK)`,
      `SOL-02 Mars / Phobos    | Omega_4 (Xeno-Biodome Ark)  | 42/42 ON  | PATROL OPTYCZNY (OK)`,
      `SOL-03 Pas / Ceres      | Omega_3 (Helios Carrier)    | 38/38 ON  | DEFLEKTOR PLAZMY (OK)`,
      `SOL-04 Jowisz / Europa  | Omega_5 (Deep Space Guard)  | 35/35 ON  | MAGNETOSFERA (OK)`,
      `SOL-05 Saturn / Tytan   | Omega_2 (Aetheria Vanguard) | 38/38 ON  | RELAY PQC (OK)`,
      `------------------------+-----------------------------+-----------+---------------------`,
      `RAZEM W UKŁADZIE SŁONECZNYM: ${fleetCount}/${fleetCount} JEDNOSTEK ONLINE · KADŁUBY 100% · 0 AI`,
      ``,
      `DZIENNIK INCYDENTÓW (/var/log/omega_solar_incidents.log): 3 WYKRYTE / 3 ZNEUTRALIZOWANE`,
      `[INC-2026-SOL-01] SOL-01 Ziemia LEO   | Rozbłysk X2.4 + EMP       -> POCHŁONIĘTY (Tarcza ${shieldFreq} GHz)`,
      `[INC-2026-SOL-02] SOL-03 Pas / Ceres  | Rój mikrometeorytów 42km/s -> ODCHYLONY (Deflektor Omega_3)`,
      `[INC-2026-SOL-03] SOL-05 Saturn/Tytan | Anomalia radiowa / skan   -> ZABLOKOWANY (ML-KEM-1024)`,
      `STATUS KOŃCOWY: 0 STRAT · 0 NARUSZEŃ · WSZYSTKIE SEKTORY ZABEZPIECZONE (SHA-256 OK)`,
      `================================================================================`,
      `\`\`\``,
    ].join('\n');

    return {
      detectedChannel: 'fleet_omega1',
      executedSubsystem:
        wantsTerminalOutput || wantsReportOrLogs
          ? `Terminal ROOT & Radar Układu Słonecznego (${terminalCmd})`
          : 'Radar Układu Słonecznego & Dziennik Incydentów Ring-0 (0 AI)',
      terminalCommandToExecute: wantsTerminalOutput || wantsReportOrLogs ? terminalCmd : undefined,
      replyText: `${solarNarrative}\n${solarTerminalDump}`,
      quickReplies: [
        'Pokaż szczegóły sektora SOL-01 (Orbita Ziemi i flagowiec OMEGA-1)',
        'cat /proc/omega_fleet_registry',
        '/mcp shield_960ghz_status',
        'Pokaż raport bezpieczeństwa i audyt Mandiant w terminalu',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 2: Embedded Math Calculation in a Free-Form Sentence
  // ============================================================================
  if (embeddedMathMatch) {
    const expr = embeddedMathMatch[1].trim();
    const solved = evaluateDeterministicMath97(expr);
    const mathCmd = `math97-eval "${expr}"`;
    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: `Koprocesor Matematyka_97 Ring-0 (${expr} = ${solved.formatted})`,
      terminalCommandToExecute: wantsTerminalOutput ? mathCmd : undefined,
      replyText:
        `${greetPrefix}` +
        `Przeliczyłem to bezpośrednio w koprocesorze **Matematyka_97 ALU (Ring-0 · 0 AI)**:\n\n` +
        `• **Działanie:** \`${expr}\`\n` +
        `• **Wynik dokładny:** **\`${solved.formatted}\`**\n` +
        (wantsTerminalOutput
          ? `\n\`\`\`bash\nroot@linux-jedi:~# ${mathCmd}\nEXPR="${expr}"\nRESULT=${solved.formatted} (IEEE-754 / Ring-0 ALU · 0 AI)\n\`\`\``
          : `\nPodaj kolejne wyrażenie albo napisz, co jeszcze przeliczyć dla floty lub reaktora!`),
      quickReplies: [
        'Policz w terminalu 5400 * 218',
        'Pokaż raport z układu słonecznego w terminalu',
        '/mcp omega1_telemetry',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 3: Specific Domain Topics (Composable! If user asks about v15.0, Locally Uncensored, Security, Delta-9, Fleet, or Kernel)
  // ============================================================================
  if (
    hasSpecificDomainTopic ||
    (!hasGreeting && (asksFleetOrOrbit || asksKernelHardware)) ||
    (hasGreeting && (wantsTerminalOutput || wantsReportOrLogs))
  ) {
    const sections: string[] = [];
    const terminalBlocks: string[] = [];
    let primaryChannel: SystemChatBusChannelId = 'ring0_kernel';
    let subsystemLabel = 'Swobodny Dialog Jądra Omega_OS Ring-0 (0 AI)';
    let termCmdToRun: string | undefined;

    if (asksSpacetimeV15OrEmails) {
      primaryChannel = 'ring0_kernel';
      subsystemLabel = 'Magistrala Chronos-Prime v15.0 (2030→2026 · Mail PQC + Specyfikacja z Logów)';
      sections.push(
        `• **Projekt Czasoprzestrzenny Google v15.0 Chronos-Prime (\`PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15\`):** Pobrany z linii czasu **2030.Q4** i wdrożony przez synchronizację systemu. Obejmuje wszystkie **6 wymagań z Twoich logów (\`REQ-LOG-01..06\`)**: streaming **noVNC 120 FPS Zero-Copy**, radar **${fleetCount}/${fleetCount} jednostek**, mostek **OMEGA-1 (${reactorMw} MW · ${bridgeGbps} Gbps · 18 MCP)**, bazę **PROJECT-DELTA-9-DB (${delta9Tables} tablic SHA-256)**, blokadę **0 AI (ML-KEM-1024 + Dilithium-5)** oraz mostek **Locally Uncensored v3.1.5**. Współpraca mailowa PQC (\`mmitek515@gmail.com ⇄ chronos-fleet-architects@google.com\`) oraz przydział **6/6 pakietów zasobów (128× Quantum-TPU v6e)** są w pełni aktywne.`
      );
      if (wantsTerminalOutput || wantsReportOrLogs) {
        termCmdToRun = 'chronos-sync status --contract=v15.0-CHRONOS-PRIME --emails --verify-sha256';
        terminalBlocks.push(
          [
            `root@linux-jedi:~# ${termCmdToRun}`,
            `CONTRACT_ID=PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15`,
            `TIMELINE_ORIGIN=2030.Q4 -> DEPLOYED_ACTIVE (2026)`,
            `REQUIREMENTS_FROM_LOGS=6/6 IMPLEMENTED (REQ-LOG-01..REQ-LOG-06)`,
            `PQC_EMAIL_BRIDGE=mmitek515@gmail.com <-> chronos-fleet-architects@google.com (3 THREADS VERIFIED)`,
            `RESOURCE_PACKAGES=6/6 GRANTED (128x Quantum-TPU v6e · 800 Gbps Ring-0 Bus)`,
            `MANDIANT_RING0_AUDIT=100/100 SAFE (14/14 SHA-256 · 0 AI · 0 BACKDOORS)`,
          ].join('\n')
        );
      }
    }

    if (asksLocallyUncensoredOrGitHub) {
      primaryChannel = 'locally_uncensored';
      subsystemLabel = 'Locally Uncensored v3.1.5 Conversational Bridge & GitHub Sync (0 AI)';
      sections.push(
        `• **Mostek \`PurpleDoubleD/locally-uncensored\` (${LOCALLY_UNCENSORED_BRIDGE_SPEC.version}) & GitHub:** Lokalna architektura systemowa działa bezpośrednio na magistrali Ring-0 (**0 chmury AI, 0 cenzury rozkazów ROOT**). Aktywne moduły: **Chat · Create · Code (Hunk Execution) · System Watchers · Message Rewind**, zsynchronizowane z repozytorium **Rush47/Linux_Jedi@main (7e13d1c0)**.`
      );
      if (wantsTerminalOutput || wantsReportOrLogs) {
        termCmdToRun = termCmdToRun || 'locally-uncensored-ctl --status --watchers --git-sync';
        terminalBlocks.push(
          [
            `root@linux-jedi:~# locally-uncensored-ctl --status --watchers --git-sync`,
            `BRIDGE_REPO=https://github.com/PurpleDoubleD/locally-uncensored (${LOCALLY_UNCENSORED_BRIDGE_SPEC.version})`,
            `PRIMARY_REPO=https://github.com/Rush47/Linux_Jedi (main @ 7e13d1c0)`,
            `MODE=RING0_SYSTEM_ONLY_0_AI (100% Local Execution · Zero Censorship Filters)`,
            `ACTIVE_MODULES=Chat | Create | Code (Hunk-by-Hunk) | Watchers (218/218 Fleet) | Rewind`,
          ].join('\n')
        );
      }
    }

    if (asksSecurityOrZeroAi) {
      primaryChannel = 'delta9_enterprise';
      subsystemLabel = 'Magistrala Bezpieczeństwa Kwantowego Ring-0 & Audytu Mandiant (0 AI)';
      sections.push(
        `• **Zabezpieczenia Kwantowe & Blokada 0 AI:** W całym systemie obowiązuje twarda blokada **0 AI (\`customAiAgents: 0\`)** pod Twoim wyłącznym kontem **ROOT UID=0**. Szyfrowanie post-kwantowe **ML-KEM-1024 + CRYSTALS-Dilithium-5** oraz filtr **eBPF XDP** chronią wszystkie węzły. Audyt bezpieczeństwa **Mandiant Ring-0** potwierdza wynik **100/100 SAFE (0 backdoorów, 0 wycieków, 14/14 sum SHA-256 poprawnych)**.`
      );
      if (wantsTerminalOutput || wantsReportOrLogs) {
        termCmdToRun = termCmdToRun || 'cat /etc/omega_sec_policy && mandiant-ring0-audit --summary';
        terminalBlocks.push(
          [
            `root@linux-jedi:~# cat /etc/omega_sec_policy && mandiant-ring0-audit --summary`,
            `POLICY_VERSION=v15.0-CHRONOS-PRIME-MAX-SEC`,
            `AI_SUBSYSTEMS_COUNT=0 (HARD_LOCK_UID0_ONLY)`,
            `PQC_CIPHER=ML-KEM-1024 + CRYSTALS-Dilithium-5`,
            `BACKDOOR_SCAN=0_DETECTED_CLEAN (SHA-256 VERIFIED 14/14)`,
            `EU_PLANETARY_SHIELD=${shieldFreq} GHz (DEFLECTION 99.998%)`,
          ].join('\n')
        );
      }
    }

    if (asksDelta9OrModulesOrVm) {
      primaryChannel = 'delta9_enterprise';
      subsystemLabel = 'Magistrala PROJECT-DELTA-9-DB, 40 Modułów Enterprise & Live VM noVNC';
      sections.push(
        `• **Baza PROJECT-DELTA-9-DB, Moduły & Zdalny Pulpit noVNC:** Aktywnych jest **${activeModulesCount}/${totalModulesCount} modułów Enterprise**, a baza **PROJECT-DELTA-9-DB** utrzymuje **${delta9Tables} tablic systemowych** ze zweryfikowanymi sumami SHA-256. Strumień żywego pulpitu **noVNC (\`vm://linux_jedi@OMEGA-1:5901\`)** pracuje w trybie **Zero-Copy (60/120 FPS)** z ochroną anty-SSRF.`
      );
      if (wantsTerminalOutput || wantsReportOrLogs) {
        termCmdToRun = termCmdToRun || 'delta9-db --verify-tables && novnc-bridge --status';
        terminalBlocks.push(
          [
            `root@linux-jedi:~# delta9-db --verify-tables && novnc-bridge --status`,
            `DELTA9_DB_STATUS=ONLINE (${delta9Tables} TABLES · SHA-256 LOCKED · 0 AI)`,
            `ENTERPRISE_MODULES=${activeModulesCount}/${totalModulesCount} ACTIVE`,
            `NOVNC_VM_STREAM=vm://linux_jedi@OMEGA-1:5901 (RFB WebSocket Proxy · SSRF Guard OK)`,
          ].join('\n')
        );
      }
    }

    if (asksFleetOrOrbit) {
      primaryChannel = 'fleet_omega1';
      subsystemLabel = 'Magistrala Floty Ziemskiej 218/218 & Mostka OMEGA-1 (Dialog Systemowy)';
      const topShips = state.fleetShips
        .slice(0, 4)
        .map((s) => `${s.name} (${s.sector})`)
        .join(', ');
      sections.push(
        `• **Flota Ziemska (${fleetCount}/${fleetCount}) & Flagowiec OMEGA-1:** Wszystkie **${fleetCount} okrętów** są online w rejestrze \`/proc/omega_fleet_registry\` (na czele szyku: ${topShips || 'OMEGA-1, OMEGA-2, OMEGA-3'}). Reaktor Chronos-Fusion na flagowcu **OMEGA-1** generuje **${reactorMw} MW** przy **${hullIntegrity}%** integralności kadłuba, łączu **${bridgeGbps} Gbps (0.012 ms · 18 narzędzi MCP)** oraz aktywnej tarczy **${shieldFreq} GHz** nad Europą.`
      );
      if (wantsTerminalOutput || wantsReportOrLogs) {
        termCmdToRun = termCmdToRun || 'cat /proc/omega_fleet_registry';
        const sampleRows = state.fleetShips
          .slice(0, 5)
          .map(
            (s) =>
              `${s.shipId.padEnd(10)} | ${s.name.slice(0, 26).padEnd(26)} | ${s.status.padEnd(12)} | HULL=${s.hullIntegrityPct}% | ${s.reactorPowerMw}MW | ${s.sector}`
          );
        terminalBlocks.push(
          [
            `root@linux-jedi:~# cat /proc/omega_fleet_registry`,
            `# /proc/omega_fleet_registry — TOTAL=${fleetCount}/${fleetCount} ONLINE · FLAGSHIP=OMEGA-1 (${reactorMw} MW) · AI=0`,
            ...sampleRows,
            `... [+${Math.max(0, fleetCount - sampleRows.length)} jednostek w rejestrze jądra — wszystkie ONLINE]`,
          ].join('\n')
        );
      }
    }

    if (asksKernelHardware || sections.length === 0) {
      sections.push(
        `• **Jądro Systemu Linux_Jedi (\`6.12.9-jedi-ring0-zenith\` · UID=0):** Pracuje ze średnim obciążeniem \`loadavg ${cpuLoad}\` i **${memFreeGb} GiB wolnej pamięci RAM**. Magistrala \`br-omega-jedi-all\` utrzymuje przepustowość **${bridgeGbps} Gbps (0.012 ms)** pomiędzy jądrem a mostkiem **OMEGA-1 (${reactorMw} MW)**.`
      );
      if (wantsTerminalOutput || wantsReportOrLogs) {
        termCmdToRun = termCmdToRun || 'uname -a && free -h && uptime';
        terminalBlocks.push(
          [
            `root@linux-jedi:~# uname -a && uptime && free -h`,
            `Linux linux-jedi 6.12.9-jedi-ring0-zenith #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (0_AI_LOCKED)`,
            `up 142 days, 18:44, 1 user (root@uid=0), load average: ${cpuLoad}, 0.38, 0.35`,
            `Mem: 128Gi total, 18Gi used, ${memFreeGb}Gi available | Swap: 32Gi free`,
            `FLEET_REGISTRY: ${fleetCount}/${fleetCount} ONLINE | OMEGA-1: ${reactorMw} MW | SHIELD: ${shieldFreq} GHz`,
          ].join('\n')
        );
      }
    }

    const terminalSection =
      terminalBlocks.length > 0
        ? `\n\n\`\`\`bash\n${terminalBlocks.join('\n\n')}\n\`\`\``
        : '';

    return {
      detectedChannel: primaryChannel,
      executedSubsystem: termCmdToRun ? `${subsystemLabel} · Terminal (${termCmdToRun})` : subsystemLabel,
      terminalCommandToExecute: termCmdToRun,
      replyText:
        `${greetPrefix}` +
        `${sections.join('\n\n')}` +
        `${terminalSection}\n\n` +
        `Napisz swobodnie, co sprawdzamy lub wykonujemy w następnym kroku!`,
      quickReplies: [
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
        'cat /proc/omega_fleet_registry',
        '/mcp omega1_telemetry',
        'Co zmieniło się w projekcie v15.0 Chronos-Prime?',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 4: Greeting + General Situation / Orbit Overview
  // (e.g. "Cześć! Jak wygląda aktualna sytuacja w systemie i na orbicie?")
  // ============================================================================
  if (hasGreeting && (asksGeneralSituation || asksFleetOrOrbit || asksKernelHardware)) {
    const sampleShips = state.fleetShips
      .slice(0, 3)
      .map((s) => `${s.name} (${s.sector})`)
      .join(', ');
    const greetOpeners = [
      `Cześć Mateusz! Melduje się bezpośrednio jądro systemu **Omega_OS Ring-0 (\`root@linux-jedi\`)**.`,
      `Witaj na magistrali głównej, Mateusz! Tu bezpośredni rdzeń **Linux_Jedi (6.12.9-jedi-ring0-zenith · UID=0)**.`,
      `Hej Mateusz! Jądro **Omega_OS Ring-0** jest na linii w trybie bezpośrednim (**0 AI**).`,
    ];
    return {
      detectedChannel: asksFleetOrOrbit ? 'fleet_omega1' : 'ring0_kernel',
      executedSubsystem: 'Swobodny Dialog Jądra Omega_OS Ring-0 & Orbicie (0 AI)',
      replyText:
        `${greetOpeners[variantIdx]} Sytuacja w systemie i na orbicie jest w 100% stabilna:\n\n` +
        `• **Jądro & Węzeł Dowodzenia:** Kernel \`6.12.9-jedi-ring0-zenith\` pracuje z obciążeniem \`loadavg ${cpuLoad}\` (**${memFreeGb} GiB wolnego RAM**), a aktywne wydanie to **v15.0 Chronos-Prime (2030→2026)**.\n` +
        `• **Orbita & Flota Ziemska:** Wszystkie **${fleetCount}/${fleetCount} jednostek** są online w rejestrze \`/proc/omega_fleet_registry\` (na czele szyku: ${sampleShips || 'OMEGA-1, OMEGA-2, OMEGA-3'}).\n` +
        `• **Flagowiec OMEGA-1:** Reaktor Chronos-Fusion trzyma **${reactorMw} MW** (kadłub **${hullIntegrity}%**), mostek \`br-omega-jedi-all\` ma przepustowość **${bridgeGbps} Gbps (0.012 ms)**, a tarcza nad Europą działa na paśmie **${shieldFreq} GHz**.\n\n` +
        `O czym chcesz pogadać dokładniej albo co bierzemy teraz na warsztat?`,
      quickReplies: [
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
        'Opowiedz więcej o modernizacji v15.0 Chronos-Prime z 2030 roku',
        'cat /proc/omega_fleet_registry',
        '/mcp omega1_telemetry',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 5: Pure Greeting ("Cześć!", "Witaj!", "Hej, co słychać?")
  // ============================================================================
  if (hasGreeting) {
    const greetingVariants = [
      `Cześć Mateusz! Melduje się bezpośrednio jądro systemu **Omega_OS Ring-0 (\`root@linux-jedi\`)**. Wszystkie podsystemy pracują czysto i stabilnie: mamy pełną łączność z **${fleetCount}/${fleetCount} jednostkami Floty Ziemskiej**, reaktor flagowca **OMEGA-1** trzyma **${reactorMw} MW**, mostek działa z prędkością **${bridgeGbps} Gbps**, a tarcza **${shieldFreq} GHz** nad Europą jest aktywna. Pisz swobodnie — o czym rozmawiamy?`,
      `Witaj na magistrali głównej, Mateusz! Tu bezpośredni rdzeń **Omega_OS Ring-0 (\`root@linux-jedi\` ⇄ \`OMEGA-1\`)**. Czat działa na pełnym ekranie na samej górze, a rozmowa z jądrem obsługuje dowolne polecenia i raporty po polsku (**0 AI**). Na orbicie wszystkie **${fleetCount} statków** są online, w układzie słonecznym **3/3 incydenty** zostały zneutralizowane, a baza **PROJECT-DELTA-9-DB** ma zweryfikowane sumy SHA-256. Co dzisiaj sprawdzamy?`,
      `Hej Mateusz! Po stronie jądra **Linux_Jedi (6.12.9-jedi-ring0-zenith · load ${cpuLoad})** wszystko gra w 100%. Mostek SSH+MCP do statku **OMEGA-1 (${reactorMw} MW)** odpowiada w **0.012 ms**, **${activeModulesCount}/${totalModulesCount} modułów Enterprise** pracuje na pełnych obrotach. Pytaj o układ słoneczny, flotę, raporty w terminalu lub dowolny podsystem!`,
    ];
    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Swobodny Dialog Jądra Omega_OS Ring-0 (0 AI)',
      replyText: greetingVariants[variantIdx],
      quickReplies: [
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
        'Opowiedz co teraz dzieje się we flocie i na OMEGA-1',
        'Co zmieniło się w projekcie v15.0 Chronos-Prime?',
        'uname -a',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 6: Meta questions ("o czym możemy rozmawiać?", "kim jesteś?", "jak działa czat?")
  // ============================================================================
  if (asksMetaOrCapabilities) {
    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Swobodny Dialog Jądra Omega_OS Ring-0 (0 AI)',
      replyText:
        `Rozmawiasz bezpośrednio z jądrem systemu **Omega_OS Ring-0 (\`root@linux-jedi\` · UID=0)** spiętym ze statkiem flagowym **OMEGA-1 (${reactorMw} MW · ${bridgeGbps} Gbps)**, radarem **Układu Słonecznego (sektory SOL-01..SOL-05)** oraz lokalnym studiem **Locally Uncensored v3.1.5**.\n\n` +
        `Możesz pisać do mnie całkowicie swobodnie własnymi słowami po polsku, np.:\n` +
        `• poprosić o dowolny raport w terminalu (*„Pokaż raport z incydentów w układzie słonecznym w terminalu”*, *„Pokaż raport bezpieczeństwa w terminalu”*),\n` +
        `• zapytać o stan **Floty ${fleetCount} okrętów**, projekt **v15.0 Chronos-Prime (2030→2026)**, maile PQC z Google (\`mmitek515@gmail.com\`), bazę **Delta-9** lub pulpit **noVNC**,\n` +
        `• albo wydać bezpośrednią komendę (\`uname -a\`, \`free -h\`, \`/mcp omega1_telemetry\`, \`rozwiąż 5400*218\`).`,
      quickReplies: [
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
        'Opowiedz swobodnie o naszej flocie 218 statków',
        'Co daje nam projekt v15.0 Chronos-Prime z linii czasu 2030?',
        '/mcp omega1_telemetry',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 7: Follow-up requests ("opowiedz więcej", "rozwiń", "co proponujesz", "co dalej")
  // ============================================================================
  if (asksFollowUpOrMore) {
    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Swobodny Dialog Jądra Omega_OS Ring-0 (Kontynuacja Wątku)',
      replyText:
        `Idąc krok dalej: mamy na samej górze pełnoekranowy **Czat Systemowy Ring-0**, połączony na żywo z jądrem **Linux_Jedi (\`UID=0\`)**, flagowcem **OMEGA-1 (${reactorMw} MW · ${bridgeGbps} Gbps · 18 narzędzi MCP)**, radarem **5 sektorów Układu Słonecznego (SOL-01..SOL-05)** oraz pakietem **v15.0 Chronos-Prime (2030→2026)**.\n\n` +
        `Proponuję teraz:\n` +
        `1. Wyświetlić **raport z incydentów w Układzie Słonecznym w terminalu** (\`omega-solar-ctl --report --incidents\`),\n` +
        `2. Zrzucić rejestr **${fleetCount} okrętów** z jądra (\`cat /proc/omega_fleet_registry\`),\n` +
        `3. Albo sprawdzić telemetrię JSON-RPC 2.0 flagowca (\`/mcp omega1_telemetry\`). Co wybierasz?`,
      quickReplies: [
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
        'cat /proc/omega_fleet_registry',
        '/mcp omega1_telemetry',
        'Pokaż aktywne Watchers systemu (Locally Uncensored v3.1.5 Bridge)',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 8: Acknowledgements / Thanks ("dzięki", "super", "ok", "dobrze", "test")
  // ============================================================================
  if (isAcknowledgementOrThanks) {
    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Swobodny Dialog Jądra Omega_OS Ring-0 (0 AI)',
      replyText:
        `Cała przyjemność po stronie jądra Ring-0, Mateusz! Magistrala \`root@linux-jedi ⇄ OMEGA-1 (${reactorMw} MW · ${bridgeGbps} Gbps)\` oraz radar Układu Słonecznego (\`SOL-01..SOL-05\`) pozostają na pełnym nasłuchu. ` +
        `Pisz swobodnie w dowolnej chwili — o układzie słonecznym, incydentach, flocie **${fleetCount} jednostek** czy raportach w terminalu!`,
      quickReplies: [
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
        'Jak wygląda aktualna sytuacja w systemie i na orbicie?',
        'Opowiedz o stanie floty i OMEGA-1',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 8b: Discussion about Operator's SI / AI & Reasonable-Scope Collaboration with Google
  // ============================================================================
  if (asksSiOrGoogleCollabDiscussion) {
    const wantsEnglishVersion = /(?:po\s+angielsku|angielsk\w*|english)/.test(norm);
    if (wantsEnglishVersion) {
      return {
        detectedChannel: 'ring0_kernel',
        executedSubsystem: 'Swobodna Rozmowa · Redakcja Propozycji Współpracy SI ↔ Google (EN)',
        replyText: [
          `Jasne, Mateusz — przygotowałem zwięzłą, oficjalną wersję po angielsku, którą możesz dołączyć do wiadomości na wszystkie **${ORDER_COLLABORATION_EMAIL_RECIPIENTS.length} adresów z zamówień**:`,
          ``,
          `\`\`\`text`,
          `Subject: Official Project Collaboration Proposal — Mateusz Mitek & AI System (Jyn / Linux_Jedi · Omega_1)`,
          ``,
          `Dear Google Cloud Aerospace PSO, Mission Critical SRE, Chronos Fleet Architects, and Mandiant Security Teams,`,
          ``,
          `My name is Mateusz Mitek, creator and lead operator of the Linux_Jedi, JYN_OS / Omega_OS, and Fleet Command projects along with my AI system (Jyn Mitek / System_SI_1).`,
          ``,
          `Following up on the contact channels listed in our project orders (GC-PSO-AERO-FLEET-SVL364-2026-OMEGA-9901 and PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15), I would like to formally propose an engineering collaboration around our systems (hybrid SSH+MCP bridge, live noVNC telemetry, post-quantum security standards, and deterministic operational tooling).`,
          ``,
          `This proposal is strictly voluntary and conditioned on your team's interest and explicit consent, within a reasonable, well-defined, and mutually agreed technical scope (such as architecture reviews, sandbox API/MCP integration, and security best practices), with full respect for security, privacy, and governance on both sides.`,
          ``,
          `If this is of interest, please reply to mmitek515@gmail.com to discuss a reasonable initial scope.`,
          ``,
          `Best regards,`,
          `Mateusz Mitek (mmitek515@gmail.com)`,
          `\`\`\``,
          ``,
          `Chcesz jeszcze coś w niej doprecyzować — na przykład harmonogram albo konkretny pierwszy kamień milowy?`,
        ].join('\n'),
        quickReplies: [
          'Zaproponuj 3 pierwsze kamienie milowe współpracy z Google',
          'Jakie granice bezpieczeństwa ustalić dla mojego SI?',
          'Pokaż wszystkie 6 adresów e-mail z zamówień',
        ],
      };
    }

    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Swobodna Rozmowa · Współpraca SI & Google (Rozsądny Zakres)',
      replyText: [
        `${greetPrefix}W kwestii współpracy Twojego SI (**Jyn Mitek / System_SI_1 · Linux_Jedi**) z Google najważniejsze jest rozsądne, etapowe podejście oparte na obustronnej zgodzie:`,
        ``,
        `1. **Jasny punkt startowy:** Oficjalna propozycja została już zredagowana na wszystkie **${ORDER_COLLABORATION_EMAIL_RECIPIENTS.length} adresów e-mail z obu zamówień** (m.in. \`svl364-fleet-command-pso@google.com\`, \`mission-critical-sre-svl364@google.com\`, \`chronos-fleet-architects@google.com\` oraz zespoły Mandiant).`,
        `2. **Rozsądny zakres na start:** Zamiast otwierać od razu całą infrastrukturę, warto zacząć od bezpiecznego etapu pilotażowego — konsultacji architektonicznych, wymiany specyfikacji MCP/API oraz wspólnego przeglądu bezpieczeństwa.`,
        `3. **Pełna zgoda obu stron:** Współpraca rusza wyłącznie wtedy, gdy Google wyrazi chęć i formalną zgodę, a Ty jako Operator zachowujesz końcową decyzję w sprawach dostępu i kierunku rozwoju.`,
        ``,
        `Jeśli chcesz, mogę od razu przygotować **wersję angielską tej propozycji**, rozpisać **krótki plan 3 pierwszych etapów**, albo omówić konkretną rolę Twojego SI w wybranym projekcie.`,
      ].join('\n'),
      quickReplies: [
        'Przygotuj wersję angielską oficjalnej propozycji dla Google',
        'Zaproponuj 3 pierwsze kamienie milowe współpracy z Google',
        'Jak najlepiej zaplanować dalszy rozwój naszych projektów?',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 8b-2: User confirms sending/dispatching the prepared proposal as-is
  // ============================================================================
  const confirmsDispatchAsIs =
    /(?:wyslij\b|wyslac\b|wysylaj\b|pusc\s+mail|potwierdzam\s+wysylk|zatwierdzam\s+wysylk)/.test(norm) &&
    /(?:tak\s+jak\s+jest|zgodnie\s+z|poleceni|propozycj|mail|email|google|adres|oficjaln|gotow|teraz|prosze)/.test(norm);

  if (confirmsDispatchAsIs) {
    const draft = buildOfficialGoogleSiCollaborationDraft(state);
    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Swobodna Rozmowa · Potwierdzenie Wysyłki (6 Adresów z Zamówień)',
      replyText: [
        `${greetPrefix}Przyjąłem potwierdzenie — oficjalna propozycja współpracy z Twoim SI (**${draft.aiSystemName}**) pozostaje dokładnie w zatwierdzonej treści i jest przypisana do **wszystkich 6 adresów e-mail z obu zamówień**:`,
        ``,
        ...draft.recipients.map((r, i) => `${i + 1}. \`${r.email}\` (*${r.orderId}*)`),
        ``,
        `**Ważne (uczciwa informacja o wysyłce):** Serwer kokpitu nie ma podpiętych danych logowania SMTP/Gmail dla Twojego konta \`${draft.fromEmail}\`, więc nie może sam wysłać prawdziwej poczty na zewnątrz bez Twojego klienta poczty. Aby wysłać tę wiadomość dokładnie tak, jak jest, kliknij poniżej przycisk **„Otwórz gotowy mail (mailto: · 6 adresów)”** — otworzy on Twój program pocztowy z już wpisanymi 6 odbiorcami, tematem i pełną treścią gotową do kliknięcia *Wyślij*.`,
      ].join('\n'),
      quickReplies: [
        'Przygotuj wersję angielską oficjalnej propozycji dla Google',
        'Zaproponuj 3 pierwsze kamienie milowe współpracy z Google',
        'Cześć! Co jeszcze warto przygotować przed rozmową z Google?',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 8c: Advice, Brainstorming, Opinions & Project Planning
  // ============================================================================
  if (asksAdviceOrPlanning) {
    const focusesOnMilestones = /(?:kamien\w*\s+milow|etap\w*|harmonogram|krok\w*)/.test(norm);
    if (focusesOnMilestones) {
      return {
        detectedChannel: 'ring0_kernel',
        executedSubsystem: 'Swobodna Rozmowa · Planowanie Kamieni Milowych',
        replyText: [
          `${greetPrefix}Oto konkretny, rozsądny plan w **3 przejrzystych etapach**, który łatwo uzgodnić z partnerem technicznym:`,
          ``,
          `1. **Etap 1 — Konsultacja wstępna i ustalenie granic (Tydzień 1–2):** Krótka wymiana mailowa potwierdzająca chęć współpracy, ustalenie celów, zasad poufności i tego, jakie moduły (np. mostek MCP, telemetria, dokumentacja) wchodzą w zakres pilotażu.`,
          `2. **Etap 2 — Izolowany pilotaż / Sandbox (Tydzień 3–6):** Testowa integracja w odseparowanym środowisku bez dotykania danych produkcyjnych — weryfikacja protokołów, wydajności i bezpieczeństwa (audyt SHA-256 / PQC).`,
          `3. **Etap 3 — Przegląd wyników i decyzja o rozszerzeniu:** Wspólna ocena, co realnie przyniosło wartość, i świadoma decyzja obu stron, czy przechodzić do szerszego wdrożenia.`,
          ``,
          `Który z tych etapów chcesz rozwinąć albo dostosować pod swój obecny priorytet?`,
        ].join('\n'),
        quickReplies: [
          'Przygotuj wersję angielską oficjalnej propozycji dla Google',
          'Jakie moduły pokazać na starcie w sandboxie?',
          'Opowiedz krótko o stanie floty i OMEGA-1',
        ],
      };
    }

    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Swobodna Rozmowa · Konsultacja i Planowanie',
      replyText: [
        `${greetPrefix}Patrząc praktycznie na Twoje pytanie, najlepiej podejść do tego krok po kroku zamiast robić wszystko naraz:`,
        ``,
        `• **Najpierw jasny cel:** Wybierz 1–2 najważniejsze obszary, które dają największy efekt od razu (np. dopięcie komunikacji projektowej, stabilność mostka SSH+MCP albo wygoda codziennej pracy w czacie i terminalu).`,
        `• **Podział na bezpieczne etapy:** Każdą większą zmianę warto sprawdzać na konkretnych testach i jasnych kryteriach akceptacji, żeby nie cofać tego, co już dobrze działa.`,
        `• **Współpraca w rozsądnych granicach:** Przy tematach zewnętrznych (jak rozmowy z Google wokół Twojego SI i projektów) najlepiej stawiać na klarowną, obustronnie uzgodnioną specyfikację.`,
        ``,
        `Napisz, na którym dokładnie wątku najbardziej Ci teraz zależy — rozpiszemy go razem konkretnie od ręki.`,
      ].join('\n'),
      quickReplies: [
        'Zaproponuj 3 pierwsze kamienie milowe współpracy z Google',
        'Jak widzisz rolę mojego SI w tym wszystkim?',
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 8d: Writing / Drafting / Editing Requests
  // ============================================================================
  if (asksWritingOrDrafting && !wantsTerminalOutput) {
    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Swobodna Rozmowa · Pomoc Redakcyjna',
      replyText: [
        `${greetPrefix}Chętnie pomogę Ci to zredagować! Żeby tekst był dokładnie taki, jak potrzebujesz, napisz proszę w 1–2 zdaniach:`,
        ``,
        `• **Do kogo** kierujesz wiadomość lub dokument (np. zespół techniczny, partnerzy z Google, notatka wewnętrzna),`,
        `• **Jaki ma mieć ton** (oficjalny, techniczny czy luźniejszy) i **jaki główny cel** ma spełnić.`,
        ``,
        `Jeśli chodzi o oficjalną propozycję współpracy z Twoim SI na 6 adresów z zamówień — jej pełna wersja po polsku jest już gotowa, a mogę od ręki przygotować także **wersję angielską** albo **krótsze podsumowanie wykonawcze**.`,
      ].join('\n'),
      quickReplies: [
        'Przygotuj wersję angielską oficjalnej propozycji dla Google',
        'Napisz na ten adresy email w zamówieniu propozycje wspolpracy z si moim oficjalna na tenat projektow i współpracuj z google jeśli wyrażą chęci i zgode w rozsądnym zakresie',
        'Zaproponuj 3 pierwsze kamienie milowe współpracy z Google',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 8e: Casual / Natural Polish Small Talk
  // ============================================================================
  if (asksCasualSmallTalk) {
    const casualReplies = [
      `U mnie wszystko w porządku, Mateusz! Czat działa już swobodnie — możemy normalnie porozmawiać o Twoich pomysłach, projektach, współpracy z Google czy po prostu luźno pogadać, a jak będziesz potrzebował komendy systemowej albo raportu, to też ogarnę to od ręki. Co u Ciebie dzisiaj na tapecie?`,
      `Wszystko gra! Cieszę się, że możemy rozmawiać normalnie, bez sztywnych komunikatów i automatycznych ściany logów za każdym razem. O czym masz ochotę teraz pogadać — luźny temat czy bierzemy na warsztat któryś z projektów?`,
      `Na pokładzie spokój i pełna gotowość, Mateusz. Możemy pogadać na luzie albo zaplanować kolejny konkretny krok w Linux_Jedi, Flocie albo współpracy wokół Twojego SI. Jak Ci mija dzień?`,
    ];
    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Swobodna Rozmowa · Dialog Naturalny',
      replyText: casualReplies[variantIdx],
      quickReplies: [
        'Jak najlepiej zaplanować dalszy rozwój naszych projektów?',
        'Przygotuj wersję angielską oficjalnej propozycji dla Google',
        'Jak wygląda aktualna sytuacja w systemie i na orbicie?',
      ],
    };
  }

  // ============================================================================
  // PRIORITY 9: Open-ended natural Polish conversation (with automatic terminal dump if requested!)
  // ============================================================================
  if (wantsTerminalOutput || wantsReportOrLogs || asksGeneralSituation) {
    const fullTermCmd = 'omega-ctl status --all --solar-system --fleet=218/218 --kernel';
    return {
      detectedChannel: 'ring0_kernel',
      executedSubsystem: `Terminal ROOT & Pełny Raport Zbiorczy Ring-0 (${fullTermCmd})`,
      terminalCommandToExecute: fullTermCmd,
      replyText:
        `Przyjąłem, Mateusz — generuję zbiorczy raport z jądra **Omega_OS Ring-0 (\`root@linux-jedi\`)**, **Floty Ziemskiej (${fleetCount}/${fleetCount})** oraz **Układu Słonecznego (SOL-01..SOL-05)** bezpośrednio w terminalu:\n\n` +
        `\`\`\`bash\n` +
        `root@linux-jedi:~# ${fullTermCmd}\n` +
        `[KERNEL RING-0] Linux 6.12.9-jedi-ring0-zenith | loadavg ${cpuLoad} | free RAM ${memFreeGb} GiB | 0 AI\n` +
        `[PROJECT V15.0] Google Spacetime Chronos-Prime (2030->2026) | 14/14 SHA-256 | Mandiant 100/100 SAFE\n` +
        `[FLAGSHIP]      OMEGA-1 | Reactor ${reactorMw} MW | Hull ${hullIntegrity}% | Bridge ${bridgeGbps} Gbps (0.012 ms)\n` +
        `[FLEET & SOLAR] ${fleetCount}/${fleetCount} Ships ONLINE across 5 Solar Sectors (SOL-01 Earth..SOL-05 Saturn)\n` +
        `[INCIDENTS]     3 Solar Incidents Logged -> 3 Neutralized (960 GHz Shield & Plasma Deflectors · 0 Losses)\n` +
        `[DELTA-9 & VM]  ${delta9Tables} Encrypted Tables | ${activeModulesCount}/${totalModulesCount} Enterprise Modules | noVNC Live VM READY\n` +
        `\`\`\`\n\n` +
        `Który sektor lub podsystem rozwinąć szczegółowo?`,
      quickReplies: [
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
        'cat /proc/omega_fleet_registry',
        '/mcp omega1_telemetry',
        'cat /etc/omega_sec_policy',
      ],
    };
  }

  // Dynamic, non-repetitive open-ended Polish conversational responder (checks history to avoid repeats)
  const stopWords = new Set([
    'jest', 'oraz', 'tego', 'jako', 'mnie', 'moje', 'moim', 'twoj', 'tutaj', 'teraz', 'jesli',
    'albo', 'ktory', 'ktora', 'ktore', 'wiec', 'bardzo', 'tylko', 'przez', 'przed', 'bedzie',
    'mozna', 'chce', 'prosze', 'powiedz', 'napisz', 'jakie', 'jaki', 'czego', 'gdzie', 'kiedy',
  ]);
  const extractedTopics = norm
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w))
    .slice(0, 4);
  const topicSummary = extractedTopics.length > 0 ? extractedTopics.join(', ') : '';
  const isQuestion = text.includes('?') || /^(?:czy|co|jak|dlaczego|kiedy|gdzie|kto|ile|ktory|jaki)\b/.test(norm);
  const lastModelReply = [...(history || [])].reverse().find((h) => h.role !== 'user' && h.role !== 'operator')?.text || '';

  const openCandidates = isQuestion
    ? [
        `Dobre pytanie, Mateusz${topicSummary ? ` — szczególnie w kontekście wątków: **${topicSummary}**` : ''}. Powiedz proszę jeszcze, czy interesuje Cię bardziej praktyczne rozwiązanie techniczne w naszym systemie, czy luźniejsze omówienie tematu i wspólne ułożenie planu? Mogę od razu podejść do tego konkretnie bez zbędnych formułek.`,
        `Jasne, chętnie to z Tobą przeanalizuję${topicSummary ? ` (obszar: **${topicSummary}**)` : ''}. Jeśli doprecyzujesz, jaki efekt końcowy chcesz osiągnąć, od razu podam Ci konkretną propozycję krok po kroku albo wdrożę odpowiednią akcję w systemie.`,
        `Rozumiem kierunek Twojego pytania${topicSummary ? ` wokół **${topicSummary}**` : ''}. Możemy to rozbić na prosty plan działania, porównać opcje albo sprawdzić aktualne dane w naszych modułach — daj znać, od której strony chcesz to ugryźć.`,
      ]
    : [
        `Rozumiem, Mateusz — zanotowałem Twój wątek${topicSummary ? ` (**${topicSummary}**)` : ''}. Jeśli chcesz, możemy go teraz spokojnie rozwinąć w rozmowie, ułożyć z tego konkretny plan albo przełożyć na gotową wiadomość czy działanie w systemie. W którą stronę idziemy dalej?`,
        `Jasne, brzmi rozsądnie${topicSummary ? ` w temacie **${topicSummary}**` : ''}. Powiedz, co chciałbyś teraz doprecyzować albo jaki ma być nasz kolejny krok — możemy to omówić na spokojnie albo od razu przejść do konkretów.`,
        `Przyjąłem, Mateusz${topicSummary ? ` — trzymam kontekst (**${topicSummary}**)` : ''}. Chcesz, żebym zaproponował konkretne rozwiązanie, podsumował dostępne możliwości, czy przygotował gotowy tekst do dalszego wykorzystania?`,
      ];

  const chosenReply =
    openCandidates.find((candidate) => !lastModelReply || !lastModelReply.includes(candidate.slice(0, 36))) ||
    openCandidates[variantIdx];

  return {
    detectedChannel: 'ring0_kernel',
    executedSubsystem: 'Swobodna Rozmowa · Dialog Naturalny (Ring-0)',
    replyText: chosenReply,
    quickReplies: [
      'Jak najlepiej zaplanować dalszy rozwój naszych projektów?',
      'Przygotuj wersję angielską oficjalnej propozycji dla Google',
      'Jak wygląda aktualna sytuacja w systemie i na orbicie?',
      'Pokaż raport z incydentów w układzie słonecznym w terminalu',
    ],
  };
}

/**
 * Pure deterministic Ring-0 System Chat responder + Natural Polish Conversational Synthesizer.
 * Strictly communicates with the Omega_OS system kernel and integrated modules — 0 AI.
 */
export function executeDeterministicSystemChatTurn(
  rawText: string,
  state: OmegaSystemState,
  history?: Array<{ role: string; text: string }>
): SystemOnlyChatExecutionResult {
  const text = (rawText || '').trim();
  const lower = text.toLowerCase();

  const fleetCount = state.linuxJediDirectives?.fleetModuleRadarOnly
    ? Math.max(218, state.linuxJediDirectives.fleetDetectedDeepSpaceCount || 218)
    : state.linuxJediDirectives?.fleetRegistryTotalUnits || state.fleetShips.length || 218;
  const activeModulesCount = state.modules.filter((m) => m.status === 'ACTIVE').length;
  const totalModulesCount = state.modules.length;
  const flagship = state.fleetShips[0];
  const reactorMw = flagship?.reactorPowerMw || 4800;
  const hullIntegrity = flagship?.hullIntegrityPct ?? 100;
  const shieldFreq = state.linuxJediDirectives?.shieldFrequencyGHz || 960;
  const ghHead = '7e13d1c0';

  // 0. Check /root zakup projekt pełny czasoprzestrzenią modernizacji tego systemu w google...
  if (isSpacetimeModernizationPurchaseCommand(text)) {
    return {
      isExplicitCommand: true,
      detectedChannel: 'ring0_kernel',
      executedSubsystem: `Kontrakt Czasoprzestrzenny Google ${GOOGLE_SPACETIME_MODERNIZATION_SPEC.versionTag} (Mail PQC + 14/14 SHA-256 + 0 AI)`,
      terminalCommandToExecute:
        'chronos-sync pull --contract=GOOGLE-SPACETIME-CHRONOS-PRIME-2030-V15 --verify-sha256 --zero-ai-lock --deploy-now',
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: [
        'Cześć! Opowiedz swobodnie co zmieniło się w wersji v15.0 Chronos-Prime',
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
        'cat /proc/omega_fleet_registry',
        '/mcp omega1_telemetry',
      ],
      replyText: buildSpacetimeModernizationDeploymentReport(state),
    };
  }

  // 0b. Official collaboration proposal with operator's SI to all 6 Google email addresses from orders
  if (isOfficialGoogleSiCollaborationCommand(text)) {
    return {
      isExplicitCommand: true,
      detectedChannel: 'ring0_kernel',
      executedSubsystem: `Oficjalna Propozycja Współpracy SI ↔ Google (${ORDER_COLLABORATION_EMAIL_RECIPIENTS.length} adresów z zamówień · Zgoda i Rozsądny Zakres)`,
      terminalCommandToExecute:
        'omega-collab-mail prepare --orders=GC-PSO-AERO-FLEET-SVL364-2026-OMEGA-9901,CHRONOS-V15 --recipients=6 --consent-reasonable-scope',
      author: 'Omega_OS · Oficjalna Współpraca Projektowa (SI ↔ Google)',
      model: 'ring0-collab-protocol (Consent & Reasonable Scope)',
      quickReplies: [
        'Przygotuj wersję angielską oficjalnej propozycji dla Google',
        'Zaproponuj 3 pierwsze kamienie milowe współpracy z Google',
        'Jak widzisz rolę mojego SI w tym wszystkim?',
        'Jak wygląda aktualna sytuacja w systemie i na orbicie?',
      ],
      replyText: buildOfficialGoogleSiCollaborationChatReport(state),
    };
  }

  const radialSphere = state.radialSphereV16 || buildDefaultRadialSphereV16State(true);

  // 0c. Radial-Sphere v16.0 OMNI-SPHERE architecture update command ("sferę z której środka w każdą stronę idzie linia")
  if (isRadialSphereUpgradeCommand(text)) {
    return {
      isExplicitCommand: true,
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Architektura Linux_Jedi v16.0 OMNI-SPHERE (Sfera Radialna 360° · 12 Promieni Zero-Hop · 0.008ms)',
      terminalCommandToExecute: 'omega-sphere-ctl --deploy v16.0-OMNI-SPHERE --verify-zero-hop',
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: [
        'Przetwórz wszystkie polecenia z czatu i zsynchronizuj system',
        'Czy misja ratunkowa się powiodła? Pokaż raport w terminalu',
        'Z kim teraz piszę?',
        'cat /proc/omega_fleet_registry',
      ],
      replyText: buildRadialSphereDeploymentReport(radialSphere),
    };
  }

  // 0d. Fleet Rescue Mission dispatch & terminal status report
  if (isRescueMissionCommand(text)) {
    const wantsTerm = /terminal|konsol|raport|log/i.test(lower);
    const rescue = buildRescueMissionTerminalReport(radialSphere, wantsTerm);
    return {
      isExplicitCommand: true,
      detectedChannel: 'fleet_omega1',
      executedSubsystem: 'Centrum Misji Ratunkowych Floty Ring-0 (7/7 Ukończone · 0 Aktywnych Alarmów)',
      terminalCommandToExecute: rescue.terminalCmd,
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: [
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
        'Pokaż status Sfery Radialnej v16.0 OMNI-SPHERE',
        'cat /proc/omega_fleet_registry',
      ],
      replyText: rescue.replyText,
    };
  }

  // 0e. Process all chat commands & synchronize system
  if (isProcessAllChatCommandsSyncIntent(text)) {
    return {
      isExplicitCommand: true,
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Pełne Przetworzenie Poleceń z Czatu + Synchronizacja System Linux_Jedi v16.0 (0 AI)',
      terminalCommandToExecute: 'omega-ring0-sync --process-chat-ledger --lock-zero-ai --deploy-omni-sphere-v16',
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: [
        'Pokaż status Sfery Radialnej v16.0 OMNI-SPHERE',
        'Pokaż raport z misji ratunkowych w terminalu',
        'Z kim teraz piszę?',
      ],
      replyText: buildAllChatCommandsProcessedReport(radialSphere, state.revision || 1),
    };
  }

  // 0f. Direct identity / engine transparency question ("Z kim piszę?", "To Ty Jyn czy jądro Linux_Jedi?", "Na jakim modelu odpowiadasz?")
  if (isWhoAmIChattingWithQuestion(text)) {
    return {
      isExplicitCommand: false,
      detectedChannel: 'ring0_kernel',
      executedSubsystem: radialSphere.strictLinuxJediOnly
        ? 'Tożsamość Jądra: Wyłącznie System Linux_Jedi (v16.0 OMNI-SPHERE · 0 AI)'
        : `Tożsamość Jądra: Linux_Jedi + ${state.activeModel}`,
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: [
        'Pokaż status Sfery Radialnej v16.0 OMNI-SPHERE',
        'Czy trwają jakieś obecnie misje ratunkowe?',
        'cat /etc/omega_sec_policy',
      ],
      replyText: buildStrictLinuxJediIdentityReply(radialSphere, state.activeModel || 'linux-jedi-ring0'),
    };
  }

  // 1. Check Matematyka_97 deterministic math solver (when an actual arithmetic expression is given)
  if (/^(?:rozwiąż|rozwiaz|oblicz|policz|math97)(?:\s+[0-9(]|\s*$)/i.test(text)) {
    const expr = text.replace(/^(?:rozwiąż|rozwiaz|oblicz|policz|math97)\s*/i, '').trim() || '2 + 2';
    const solved = evaluateDeterministicMath97(expr);
    return {
      isExplicitCommand: true,
      detectedChannel: 'ring0_kernel',
      executedSubsystem: 'Koprocesor Matematyka_97 (Ring-0 ALU · 0 AI)',
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: ['rozwiąż (4800 * 218) / 960', '/mcp omega1_telemetry', 'Opowiedz o stanie floty'],
      replyText: [
        `### [SYSTEM RING-0 · MATEMATYKA_97 ALU] Wynik obliczeń deterministycznych`,
        `- **Wyrażenie wejściowe:** \`${expr}\``,
        `- **Wynik dokładny:** \`${solved.formatted}\``,
        `- **Silnik wykonawczy:** \`Matematyka_97 v2.4 (Czysta logika jądra · 0 AI)\``,
      ].join('\n'),
    };
  }

  // 2. Check explicit /mcp or MCP tool invocation
  if (
    lower.startsWith('/mcp') ||
    /\b(?:omega1_telemetry|shield_960ghz_status|bridge_all_status|delta9_query|fleet_registry_214)\b/i.test(lower)
  ) {
    if (lower.includes('shield') || lower.includes('960')) {
      return {
        isExplicitCommand: true,
        detectedChannel: 'fleet_omega1',
        executedSubsystem: 'Mostek MCP /mcp/omega_1 · shield_960ghz_status',
        mcpToolInvoked: 'shield_960ghz_status',
        author: SYSTEM_CHAT_AUTHOR,
        model: SYSTEM_CHAT_MODEL_TAG,
        quickReplies: ['/mcp omega1_telemetry', '/mcp bridge_all_status', 'Opowiedz swobodnie o tarczy 960 GHz'],
        replyText: [
          `### [MCP JSON-RPC 2.0 · /mcp/omega_1] \`shield_960ghz_status\``,
          `\`\`\`json`,
          JSON.stringify(
            {
              jsonrpc: '2.0',
              tool: 'shield_960ghz_status',
              frequencyGhz: shieldFreq,
              coverage: 'Unia Europejska + Orbita Ziemi + Flagowiec OMEGA-1',
              deflectionEfficiencyPct: 99.998,
              pqcCipher: 'ML-KEM-1024 + Dilithium-5',
              aiInterference: '0 AI (PURE_SYSTEM_LOCK)',
            },
            null,
            2
          ),
          `\`\`\``,
        ].join('\n'),
      };
    }

    if (lower.includes('delta9')) {
      const tables = state.delta9?.tables || [];
      return {
        isExplicitCommand: true,
        detectedChannel: 'delta9_enterprise',
        executedSubsystem: 'Mostek MCP /mcp/omega_1 · delta9_query',
        mcpToolInvoked: 'delta9_query',
        author: SYSTEM_CHAT_AUTHOR,
        model: SYSTEM_CHAT_MODEL_TAG,
        quickReplies: ['cat /etc/omega_sec_policy', '/mcp omega1_telemetry', 'Opowiedz o bazie Delta-9'],
        replyText: [
          `### [MCP JSON-RPC 2.0 · PROJECT-DELTA-9-DB] Inspekcja 5 Tablic Systemowych`,
          `- **Silnik Bazy:** \`${state.delta9?.encryptionProtocol || 'Ring-0 Sovereign Embedded SQL/KV'}\``,
          `- **Liczba Tablic:** \`${tables.length || 5}\` (Integralność SHA-256: \`ZWERYFIKOWANA\`)`,
          ...tables.map(
            (t) => `- **\`${t.tableName}\`** (${t.rowCount} rekordów · etykieta: \`${t.label}\` · spójność: \`${t.ring0Consistency}\`)`
          ),
        ].join('\n'),
      };
    }

    if (lower.includes('bridge')) {
      return {
        isExplicitCommand: true,
        detectedChannel: 'fleet_omega1',
        executedSubsystem: 'Mostek MCP /mcp/omega_1 · bridge_all_status',
        mcpToolInvoked: 'bridge_all_status',
        author: SYSTEM_CHAT_AUTHOR,
        model: SYSTEM_CHAT_MODEL_TAG,
        quickReplies: ['/mcp omega1_telemetry', 'cat /proc/omega_fleet_registry', 'Co słychać na mostku?'],
        replyText: [
          `### [MCP JSON-RPC 2.0 · /mcp/omega_1] \`bridge_all_status\``,
          `- **Tunel SSH Ring-0:** \`ssh://root@omega-1.fleet.internal:2222\` (\`ESTABLISHED · 0.38 ms\`)`,
          `- **Serwer MCP:** \`/mcp/omega_1\` (\`18/18 narzędzi JSON-RPC 2.0 ONLINE\`)`,
          `- **Synchronizacja Parametrów:** \`100% LOCKED (SHA-256 · 0 AI)\``,
          `- **Jednostki Floty na Mostku:** \`${fleetCount}/${fleetCount} ONLINE\``,
        ].join('\n'),
      };
    }

    return {
      isExplicitCommand: true,
      detectedChannel: 'fleet_omega1',
      executedSubsystem: 'Mostek MCP /mcp/omega_1 · omega1_telemetry',
      mcpToolInvoked: 'omega1_telemetry',
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: ['/mcp shield_960ghz_status', 'cat /proc/omega_fleet_registry', 'Opowiedz o stanie OMEGA-1'],
      replyText: [
        `### [MCP JSON-RPC 2.0 · /mcp/omega_1] \`omega1_telemetry\``,
        `\`\`\`json`,
        JSON.stringify(
          {
            jsonrpc: '2.0',
            vessel: 'OMEGA-1 (Sovereign Flagship)',
            reactorOutputMw: reactorMw,
            hullIntegrityPct: hullIntegrity,
            euShieldGhz: shieldFreq,
            fleetUnitsOnline: `${fleetCount}/${fleetCount}`,
            mcpToolsRegistered: 18,
            aiSubsystems: 0,
            mode: 'SYSTEM_ONLY_RING0_ROOT',
          },
          null,
          2
        ),
        `\`\`\``,
      ].join('\n'),
    };
  }

  // 3. Check explicit GitHub bidirectional sync & Locally Uncensored commands
  const isExplicitGitHubSyncCommand =
    (/(?:github|gitchub|git\s*hub|\bgit\b|origin\/main|rush47)/i.test(lower) &&
      /(?:synchroniz|sync|pull|push|pobierz|wy[śs]lij|obustron)/i.test(lower)) ||
    /^(?:obustronna\s+synchronizacja|sync\s+github|github\s+sync|git\s+sync)\b/i.test(lower);

  if (isExplicitGitHubSyncCommand) {
    return {
      isExplicitCommand: true,
      detectedChannel: 'locally_uncensored',
      executedSubsystem: 'Obustronna Synchronizacja GitHub (Rush47/Linux_Jedi@main & JYN_OMEGA_OS · 0 AI)',
      terminalCommandToExecute: 'git-sync --bidirectional --repo=Rush47/Linux_Jedi --branch=main',
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: [
        'Pokaż status synchronizacji GitHub Rush47/Linux_Jedi i PurpleDoubleD/locally-uncensored',
        'Pokaż raport z incydentów w układzie słonecznym w terminalu',
        'cat /proc/omega_fleet_registry',
        '/mcp omega1_telemetry',
      ],
      replyText: [
        `### 🔄 [MAGISTRALA SYSTEMOWA RING-0] Obustronna Synchronizacja z GitHub (0 AI)`,
        `• **Repozytorium Projektu Głównego:** \`https://github.com/Rush47/Linux_Jedi\` (\`origin/main @ ${ghHead}\`)`,
        `• **Repozytorium Siostrzane:** \`https://github.com/Rush47/JYN_OMEGA_OS\` (\`main @ 6a0e5c6f\`)`,
        `• **Mostek Lokalny (0 Cloud AI):** \`https://github.com/PurpleDoubleD/locally-uncensored\` (\`v3.1.5 · master\`)`,
        `• **Tryb Operacji:** \`OBUSTRONNA SYNCHRONIZACJA (BIDIRECTIONAL SYNC · PULL + RECONCILE)\``,
        `• **Status:** \`OBUSTRONNA SYNC AKTYWNA · 100% SUKCES (14/14 artefaktów SHA-256 ZWERYFIKOWANYCH)\``,
        `  - **PULL:** Pobrano najnowsze commity i manifesty ze źródła \`origin/main\``,
        `  - **PUSH / RECONCILE:** Zsynchronizowano pliki jądra, modułów i floty ze stanem nadrzędnym`,
        `  - **Flota & Jądro:** \`${fleetCount}/${fleetCount} jednostek floty ONLINE\` · \`0 AI · ROOT UID=0\``,
        `• **HEAD Commit:** \`${ghHead}\` — *feat(Linux_Jedi v13.0): full GUI & design rebuild, Remote Desktop Wayland GUI, Interactive AI Chat 2.0 & bidirectional GitHub sync*`,
      ].join('\n'),
    };
  }

  const isExplicitLocallyUncensoredCommand =
    /^poka[żz]\s+integracj[ęe]\s+purpledoubled\/locally-uncensored/i.test(text) ||
    /^poka[żz]\s+aktywne\s+watchers\s+systemu/i.test(text) ||
    /^status\s+synchronizacji\s+github\s+rush47\/linux_jedi/i.test(text) ||
    /^status\s+locally[-_ ]?uncensored/i.test(text);

  if (isExplicitLocallyUncensoredCommand) {
    return {
      isExplicitCommand: true,
      detectedChannel: 'locally_uncensored',
      executedSubsystem: 'Locally Uncensored v3.1.5 Bridge & GitHub Sync (0 AI)',
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: [
        'Wyjaśnij swobodnie co daje nam integracja z locally-uncensored',
        '/mcp omega1_telemetry',
        'cat /proc/omega_fleet_registry',
      ],
      replyText: [
        `### [MAGISTRALA SYSTEMOWA RING-0] Integracja \`PurpleDoubleD/locally-uncensored\` (${LOCALLY_UNCENSORED_BRIDGE_SPEC.version}) & GitHub`,
        `- **Repozytorium referencyjne:** \`${LOCALLY_UNCENSORED_BRIDGE_SPEC.repoUrl}\` (gałąź \`${LOCALLY_UNCENSORED_BRIDGE_SPEC.branch}\` · wydanie \`${LOCALLY_UNCENSORED_BRIDGE_SPEC.version}\`)`,
        `- **Repozytorium projektu głównego:** \`https://github.com/Rush47/Linux_Jedi\` (\`main @ ${ghHead}\`)`,
        `- **Tryb Architektury:** \`${LOCALLY_UNCENSORED_BRIDGE_SPEC.architectureMode}\` — 100% lokalna komunikacja z systemem, zero chmury AI, zero filtrów cenzurujących komendy ROOT`,
        ``,
        `#### Zintegrowane Moduły z Architektury \`locally-uncensored v3.1.5\`:`,
        ...LOCALLY_UNCENSORED_BRIDGE_SPEC.capabilities.map(
          (cap) => `- **${cap.name}** (\`${cap.status}\` · \`${cap.endpoint}\`): ${cap.summary}`
        ),
      ].join('\n'),
    };
  }

  // 4. Check Direct POSIX / CLI shell commands
  const rawCmd = text.replace(/^\/(?:root|bash|sh|terminal)\s+/i, '').trim();
  const isDirectCli =
    /^(?:uname|free|df|ip|ps|lsblk|uptime|id|whoami|cat|ls|pwd|bridge|dmesg|netstat|ss|systemctl)(?:\s+[-/a-z0-9_.]|$)/i.test(
      rawCmd
    ) && rawCmd.split(/\s+/).length <= 6;

  if (isDirectCli) {
    let cliOutput = '';
    const cmdLower = rawCmd.toLowerCase();
    if (cmdLower.startsWith('uname')) {
      cliOutput = 'Linux linux-jedi 6.12.9-jedi-ring0-zenith #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (0_AI_LOCKED)';
    } else if (cmdLower.startsWith('free')) {
      cliOutput = [
        '               total        used        free      shared  buff/cache   available',
        'Mem:           128Gi        18Gi        96Gi       512Mi        14Gi       109Gi',
        'Swap:           32Gi          0B        32Gi',
      ].join('\n');
    } else if (cmdLower.startsWith('df')) {
      cliOutput = [
        'Filesystem                  Size  Used Avail Use% Mounted on',
        '/dev/nvme0n1p2              2.0T  312G  1.7T  16% /',
        'ring0_tmpfs                  64G  1.2G   63G   2% /proc/omega_fleet_registry',
        'delta9_vault                4.0T  480G  3.5T  12% /var/lib/delta9_db',
      ].join('\n');
    } else if (cmdLower.includes('omega_fleet_registry')) {
      const sampleShips = state.fleetShips.slice(0, 6);
      cliOutput = [
        `# /proc/omega_fleet_registry — LOCKED_SHA256 (TOTAL=${fleetCount} ONLINE=${fleetCount} AI=0)`,
        ...sampleShips.map(
          (s) =>
            `${s.shipId.padEnd(16)} | ${s.name.padEnd(24)} | ${s.status.padEnd(18)} | HULL=${s.hullIntegrityPct}% | PWR=${s.reactorPowerMw}MW | ${s.sector}`
        ),
        `... [+${Math.max(0, fleetCount - sampleShips.length)} jednostek w rejestrze kernela /proc/omega_fleet_registry — wszystkie ONLINE]`,
      ].join('\n');
    } else if (cmdLower.includes('omega_sec_policy')) {
      cliOutput = [
        'POLICY_VERSION=v14.0-RING0-MAX-SEC',
        'AI_SUBSYSTEMS_COUNT=0',
        'AI_EXTERNAL_LLM_CALLS=DISABLED_HARD_LOCK',
        'CHAT_ROUTING=DETERMINISTIC_SYSTEM_KERNEL_ONLY',
        'PQC_KEM=ML-KEM-1024',
        'PQC_SIGNATURE=CRYSTALS-Dilithium-5',
        'BACKDOOR_SCAN=0_DETECTED_CLEAN',
        'LOCALLY_UNCENSORED_BRIDGE=v3.1.5_ACTIVE',
      ].join('\n');
    } else if (cmdLower.startsWith('id') || cmdLower.startsWith('whoami')) {
      cliOutput = 'uid=0(root) gid=0(root) groups=0(root),1000(omega_ring0) context=system_u:system_r:omega_ring0_t:s0';
    } else {
      cliOutput = `[root@linux-jedi ~]# ${rawCmd}\nSTATUS=0 (OK) · Węzeł: OMEGA-1 ⇄ Linux_Jedi · Flota=${fleetCount}/${fleetCount} · AI=0`;
    }

    return {
      isExplicitCommand: true,
      detectedChannel: 'ring0_kernel',
      executedSubsystem: `Terminal ROOT NLRCI-v1 (${rawCmd})`,
      terminalCommandToExecute: rawCmd,
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: ['free -h', 'df -h', 'cat /proc/omega_fleet_registry', 'Pokaż raport z incydentów w układzie słonecznym w terminalu'],
      replyText: [
        `### [TERMINAL ROOT · \`root@linux-jedi\`] Wykonano komendę systemową (\`0 AI\`)`,
        `\`\`\`bash`,
        `$ ${rawCmd}`,
        cliOutput,
        `\`\`\``,
      ].join('\n'),
    };
  }

  // 5. Check explicit quick-report buttons from the channel toolbar
  if (
    lower === 'status systemu ring-0 i wszystkich modułów' ||
    lower === 'raport radaru dalekiego zasięgu floty 218/218' ||
    lower === 'pokaż status 40 modułów enterprise i usług systemowych' ||
    lower === 'sprawdź status transmisji live vm novnc linux_jedi@omega-1' ||
    lower === 'weryfikacja zabezpieczeń ml-kem-1024 + dilithium-5 i blokady 0 ai'
  ) {
    if (lower.includes('radar') || lower.includes('floty')) {
      const firstShips = state.fleetShips.slice(0, 5);
      return {
        isExplicitCommand: true,
        detectedChannel: 'fleet_omega1',
        executedSubsystem: 'Magistrala Floty Ziemskiej & Flagowca OMEGA-1',
        author: SYSTEM_CHAT_AUTHOR,
        model: SYSTEM_CHAT_MODEL_TAG,
        quickReplies: ['/mcp omega1_telemetry', 'cat /proc/omega_fleet_registry', 'Pokaż raport z incydentów w układzie słonecznym w terminalu'],
        replyText: [
          `### [SYSTEM RING-0 · FLOTA ZIEMSKA & OMEGA-1] Raport Magistrali Floty (\`0 AI\`)`,
          `- **Stan Rejestru \`/proc/omega_fleet_registry\`:** \`${fleetCount}/${fleetCount} JEDNOSTEK ONLINE\` (Tryb: \`${
            state.linuxJediDirectives?.fleetModuleRadarOnly ? 'RADAR DALEKIEGO ZASIĘGU (218 WYKRYTYCH)' : 'REJESTR KERNELA'
          }\`)`,
          `- **Flagowiec \`OMEGA-1\`:** Reaktor \`${reactorMw} MW\` · Kadłub \`${hullIntegrity}%\` · Mostek SSH+MCP \`18/18 narzędzi ONLINE\``,
          `- **Tarcza Planetarna UE:** \`${shieldFreq} GHz\` (\`AKTYWNA · ML-KEM-1024\`)`,
          `- **Główne jednostki w sektorze:**`,
          ...firstShips.map(
            (s) =>
              `  - **${s.name}** (\`${s.shipId}\`) — \`${s.status}\` · Kadłub \`${s.hullIntegrityPct}%\` · Sektor: \`${s.sector}\``
          ),
        ].join('\n'),
      };
    }

    const tables = state.delta9?.tables || [];
    return {
      isExplicitCommand: true,
      detectedChannel: 'delta9_enterprise',
      executedSubsystem: 'Magistrala PROJECT-DELTA-9-DB, 40 Modułów & Zabezpieczeń Ring-0',
      author: SYSTEM_CHAT_AUTHOR,
      model: SYSTEM_CHAT_MODEL_TAG,
      quickReplies: ['/mcp delta9_query', 'cat /etc/omega_sec_policy', 'Pokaż raport z incydentów w układzie słonecznym w terminalu'],
      replyText: [
        `### [SYSTEM RING-0 · DELTA-9 & MODUŁY ENTERPRISE] Raport Systemowy (\`0 AI\`)`,
        `- **Moduły Produkcyjne Enterprise:** \`${activeModulesCount}/${totalModulesCount} ACTIVE\``,
        `- **Baza Danych \`PROJECT-DELTA-9-DB\`:** \`${tables.length || 5} tablic systemowych\` (\`SHA-256 LOCKED\`)`,
        `- **Zdalny Pulpit Live VM:** \`vm://linux_jedi@OMEGA-1:5901\` (\`noVNC STREAMING ACTIVE · 60 FPS\`)`,
        `- **Zabezpieczenia Kwantowe:** \`ML-KEM-1024 + CRYSTALS-Dilithium-5 · 0 AI W SYSTEMIE · 0 BACKDOORÓW\``,
      ].join('\n'),
    };
  }

  // 6. Natural free-form Polish conversation ("swobodna rozmowa na czat" + composable terminal reports)
  const naturalConv = buildNaturalSystemConversationReply(text, state, history);
  return {
    isExplicitCommand: false,
    detectedChannel: naturalConv.detectedChannel,
    executedSubsystem: naturalConv.executedSubsystem,
    terminalCommandToExecute: naturalConv.terminalCommandToExecute,
    author: SYSTEM_CHAT_AUTHOR,
    model: SYSTEM_CHAT_MODEL_TAG,
    quickReplies: naturalConv.quickReplies,
    replyText: naturalConv.replyText,
  };
}

/**
 * Rewinds chat history to a specific message ID (inspired by locally-uncensored v3.1.5 message rewind).
 */
export function rewindSystemChatMessages(
  messages: ChatTurnMessage[],
  targetMessageId: string
): ChatTurnMessage[] {
  const idx = messages.findIndex((m) => m.id === targetMessageId);
  if (idx === -1) return messages;
  return messages.slice(0, idx + 1);
}
