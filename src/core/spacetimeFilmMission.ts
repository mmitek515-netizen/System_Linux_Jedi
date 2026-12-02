import type {
  OmegaSystemState,
  SpacetimeFilmMissionState,
  SpacetimeFilmRepoFile,
} from './types';

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

function hasLikelyLeakSecret(content: string): boolean {
  if (/-----BEGIN (?:RSA |OPENSSH |EC |DSA )?PRIVATE KEY-----/i.test(content)) return true;
  if (/\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/.test(content)) return true;
  if (/\bAIza[0-9A-Za-z_-]{30,}\b/.test(content)) return true;
  return false;
}

export const SPACETIME_FILM_PROJECT_CODE = 'PROJECT-CHRONICLES-OMEGA1-EARTH-FLEET-2026';
export const SPACETIME_FILM_DEFAULT_REPO_NAME = 'Chronicles-of-Omega1-Earth-Fleet';
export const SPACETIME_FILM_DEFAULT_TITLE =
  'Chronicles of Omega_1: Earth Fleet Command (Film & Interactive Linux_JEDI OS)';

export const VERIFIED_RUSH47_LINEAGE_REPOS = [
  { name: 'Rush47/Linux_Jedi', url: 'https://github.com/Rush47/Linux_Jedi', stage: 'v13.0 · Hybrid SSH+MCP + Wayland GUI + AI Studio Subagent' },
  { name: 'Rush47/Solar', url: 'https://github.com/Rush47/Solar', stage: 'Apex Citadel Fleet & Solar OS' },
  { name: 'Rush47/JYN_OMEGA_OS', url: 'https://github.com/Rush47/JYN_OMEGA_OS', stage: 'v6.0 · Aetheria Ring-0 Sovereign Kernel' },
  { name: 'Rush47/JYN_OS', url: 'https://github.com/Rush47/JYN_OS', stage: 'v5.0 · Enterprise AI OS & Real Vision' },
  { name: 'Rush47/SVL_Core', url: 'https://github.com/Rush47/SVL_Core', stage: 'SVL System Core Monorepo' },
  { name: 'Rush47/Bastilla_Ultimate', url: 'https://github.com/Rush47/Bastilla_Ultimate', stage: 'Wczesna architektura rdzenia' },
  { name: 'Rush47/Mara', url: 'https://github.com/Rush47/Mara', stage: 'Początkowy prototyp MaraOS' },
] as const;

export function isSpacetimeFilmFleetMissionPrompt(rawInput: string): boolean {
  const low = String(rawInput || '').toLowerCase();
  if (!low.trim()) return false;

  const hasSpacetime = /czasoprzestrzen|spacetime/i.test(low);
  const hasFleetOrOmega1 = /flot\w*\s+ziemsk|earth\s+fleet|omega[_\-\s]?1/i.test(low);
  const hasFilmOrCover = /\bfilm\w*\b|produkcj\w*\s+film|scenariusz|kronik|chronicles/i.test(low);
  const hasRepoOrGithub = /repozytor|github|gitchub/i.test(low);
  const hasLinuxOrImportLaunch =
    /(?:system\s+linux|dost[ęe]p\s+do\s+statku|zaimportuj\s+projekt|zaimportuj\s+ponownie|uruchom|czego\s+potrzebujemy|patrz[ąa]c\s+na\s+histori)/i.test(
      low
    );
  const hasReimportMissionForJedi =
    /(?:zaimportuj|reimportuj|wdr[óo][żz]|od[śs]wie[żz])\s+(?:ten\s+|nasz\s+)?(?:projekt\s+)?(?:ponownie|od\s+nowa|jeszcze\s+raz)?.*(?:misj\w*\s+(?:dla\s+)?(?:system[u]?\s+)?linux[_\-\s]?jedi|chronicles\s+of\s+omega|omega[_\-\s]?1)/i.test(
      low
    ) ||
    /(?:misj\w*\s+(?:dla\s+)?(?:system[u]?\s+)?linux[_\-\s]?jedi).*(?:zaimportuj|wygl[ąa]d|ponownie|chronicles)/i.test(
      low
    );

  if (hasReimportMissionForJedi) {
    return true;
  }

  if (hasSpacetime && hasFleetOrOmega1 && (hasFilmOrCover || hasRepoOrGithub || hasLinuxOrImportLaunch)) {
    return true;
  }

  if (hasFilmOrCover && hasFleetOrOmega1 && hasRepoOrGithub && hasLinuxOrImportLaunch) {
    return true;
  }

  return false;
}

export interface OperatorHistorySynthesis {
  projectCount: number;
  projectCodesSample: string[];
  fleetTotalUnits: number;
  fleetPowerMw: number;
  activeModulesCount: number;
  totalModulesCount: number;
  activeAiName: string;
  osStandard: string;
  bridgeName: string;
  mcpEndpoint: string;
  historicalGaps: string[];
  coreRequirements: string[];
}

export function analyzeOperatorHistoryAndNeeds(state: OmegaSystemState): OperatorHistorySynthesis {
  const projects = state.chatProjects || [];
  const lj = state.linuxJediDirectives;
  const o1 = state.omega1Sovereign;
  const activeModulesCount = (state.modules || []).filter((m) => m.status === 'ACTIVE').length;
  const totalModulesCount = (state.modules || []).length || 40;
  const fleetTotalUnits = lj?.fleetSourceLock
    ? lj.fleetRegistryTotalUnits
    : state.fleetShips.length || 214;
  const fleetPowerMw = Number(state.fleetContract?.totalFleetPowerMw || 22330.0);
  const activeAiName =
    state.customAiAgents?.find((a) => a.active && a.id === state.siSphere?.activeResponder)?.name ||
    lj?.activeAiName ||
    'System Linux_JEDI';

  const historicalGaps = [
    'Rozproszenie wcześniejszych prób na kilkanaście osobnych repozytoriów (Mara → Bastilla → SVL_Core → System_Jyn → JYN_OMEGA_OS → Solar → Linux_Jedi) bez jednego wspólnego kontraktu danych.',
    'Rozbieżność telemetrii floty (9 statków flagowych vs 214 jednostek floty ziemskiej) przed zablokowaniem jednego źródła /proc/omega_fleet_registry.',
    'Konflikt tożsamości AI między Arią a System Linux_JEDI oraz brak bezpośredniego połączenia 1:1 pomiędzy czatem AI a powłoką ROOT (naprawione przez NLRCI-v1).',
    'Gubienie wprowadzonych w czacie zmian między restartami i brak ciągłej synchronizacji zakładek GUI przed wdrożeniem Delta-9 i SSE global_sync.',
    'Brak zapisanego tokenu GITHUB_TOKEN w Settings → Secrets uniemożliwiający automatyczne tworzenie i wypychanie nowych publicznych repozytoriów bezpośrednio z czatu.',
  ];

  const coreRequirements = [
    `Jednolite Centrum Floty Ziemskiej (${fleetTotalUnits}/${fleetTotalUnits} jednostek · ${fleetPowerMw.toFixed(1)} MW · brak duplikatów · bez niechcianych biokopuł/placówek).`,
    `Bezpośredni, trwały most ze statkiem flagowym Omega_1 (Klasa Ebon Hawk · 4800 MW · LEO · Tarcza Antyrakietowa UE ${lj?.shieldFrequencyGHz || 960} GHz · ${lj?.bridgeAll?.bridgeName || 'br-omega-jedi-all'} 400 Gbps / 0.04 ms).`,
    `Dedykowany system operacyjny Linux na pokładzie Omega_1 (${lj?.infrastructureOsStandard || 'Debian 12.12 Maximal Ring-0'} · ${lj?.commandNodeVm || 'vm://linux_jedi@OMEGA-1'}) z aktywnym NLRCI-v1 (Czat ⇄ Terminal ROOT 1:1), Wayland Remote Desktop GUI oraz demonem omega-secure-daemon.`,
    `Pełna dwukierunkowa komunikacja AI Studio: Subagent ${activeAiName} AI + 16 narzędzi Gemini Function Calling + bramka MCP /mcp/omega_1 (18 narzędzi JSON-RPC 2.0).`,
    'Ochrona kryptograficzna ML-KEM-1024 + Dilithium-5 + Zero-Backdoor Verified i twardy zakaz wycieku kluczy API/tokenów w plikach publicznych.',
    'Spójna warstwa kreatywno-symulacyjna („Film / Interaktywna Produkcja Sci-Fi: Chronicles of Omega_1”), która pozwala publikować i rozwijać cały system w publicznym repozytorium GitHub oraz bezproblemowo importować go do AI Studio.',
  ];

  return {
    projectCount: projects.length,
    projectCodesSample: projects.slice(0, 12).map((p) => p.codeName),
    fleetTotalUnits,
    fleetPowerMw,
    activeModulesCount,
    totalModulesCount,
    activeAiName,
    osStandard: lj?.infrastructureOsStandard || 'Debian 12.12 Maximal Ring-0',
    bridgeName: lj?.bridgeAll?.bridgeName || 'br-omega-jedi-all',
    mcpEndpoint: '/mcp/omega_1',
    historicalGaps,
    coreRequirements,
  };
}

export function buildSpacetimeFilmRepoScaffold(
  state: OmegaSystemState,
  nowIso: string = new Date().toISOString()
): SpacetimeFilmRepoFile[] {
  const synthesis = analyzeOperatorHistoryAndNeeds(state);

  const readmeContent = [
    '# Chronicles of Omega_1: Earth Fleet Command (Film Production & Interactive OS Simulation)',
    '',
    '> **Sci-Fi Film Bible, Worldbuilding Blueprint & AI Studio Importable Web/Linux Control Suite**',
    '',
    '## Concept & Film Framing',
    '**Chronicles of Omega_1** is an interactive sci-fi film & aerospace bridge simulation built for **Google AI Studio** and **Linux_JEDI OS**.',
    'Inside the narrative universe, humanity coordinates **214 Earth Fleet vessels** from the orbital flagship **Omega_1** (Ebon Hawk Binary Hyperspace class, LEO 420 km, 960 GHz planetary shield) using an onboard **Debian 12 Maximal Ring-0 Linux** stack bridged directly into the director/operator Web Cockpit.',
    '',
    '## Included Repository Artifacts',
    '- `film-treatment/CHRONICLES_OF_OMEGA1_SCREENPLAY_SPEC.md` — Narrative film bible & technical parity map.',
    '- `docs/HISTORIA_I_SPECYFIKACJA_SYSTEMU.md` — Complete historical analysis of all previous iterations (`Mara` → `Bastilla` → `SVL_Core` → `JYN_OMEGA_OS` → `Solar` → `Linux_Jedi`) and exact target system specification.',
    '- `omega1-bridge/omega1-access-and-deployment.json` — Non-secret bridge manifest granting the Linux/AI builder access to `Omega_1` (`SSH Ed25519` + `MCP /mcp/omega_1` 18 JSON-RPC 2.0 tools + `br-omega-jedi-all`).',
    '- `linux-os/deploy-omega1-debian12-ring0.sh` — Idempotent Debian 12 Maximal Ring-0 bootstrap script for `vm://linux_jedi@OMEGA-1` synced with this AI Studio control plane.',
    '- `aistudio/aistudio-import-manifest.json` — Import manifest for Google AI Studio (React + Express + `@google/genai` Function Calling + MCP).',
    '',
    '## Quickstart (AI Studio & Local Import)',
    '```bash',
    'npm install',
    'export GEMINI_API_KEY="YOUR_GEMINI_API_KEY"',
    '# Optional for publishing commits from chat:',
    'export GITHUB_TOKEN="YOUR_GITHUB_PAT"',
    'npm run dev',
    '```',
    '',
    `- **Generated:** ${nowIso}`,
    `- **Fleet Registry Lock:** ${synthesis.fleetTotalUnits}/${synthesis.fleetTotalUnits} units (\`${synthesis.fleetPowerMw.toFixed(1)} MW\`)`,
    `- **Active AI Subagent:** ${synthesis.activeAiName} (\`ROOT UID=0\`)`,
    '',
  ].join('\n');

  const historySpecContent = [
    '# Historia Rozwoju Systemu i Pełna Specyfikacja Potrzeb Operatora (Mateusz Mitek)',
    '',
    `Data generacji: \`${nowIso}\` · Kod Projektu: \`${SPACETIME_FILM_PROJECT_CODE}\``,
    '',
    '## 1. Analiza Dotychczasowych Prób (Linia Czasu GitHub & Omega_OS)',
    ...VERIFIED_RUSH47_LINEAGE_REPOS.map(
      (repo) => `- **[\`${repo.name}\`](${repo.url})** — ${repo.stage}`
    ),
    '',
    `Wewnętrzny stan \`omega_sync_state.json\` zawiera **${synthesis.projectCount} zsynchronizowanych projektów** (m.in. ${synthesis.projectCodesSample.map((c) => `\`${c}\``).join(', ')}).`,
    '',
    '## 2. Co Nie Działało w Poprzednich Podejściach (Zidentyfikowane Luki)',
    ...synthesis.historicalGaps.map((gap, i) => `${i + 1}. ${gap}`),
    '',
    '## 3. Czego Dokładnie Potrzebujemy (Docelowa Architektura)',
    ...synthesis.coreRequirements.map((req, i) => `${i + 1}. ${req}`),
    '',
    '## 4. Powiązanie Pokładowe: Omega_1 Linux OS ⇄ Google AI Studio',
    `- **System pokładowy na Omega_1:** \`${synthesis.osStandard}\` (\`vm://linux_jedi@OMEGA-1\`, \`10.240.0.101\`)`,
    `- **Most Sieciowy:** \`${synthesis.bridgeName}\` (\`eth0, wg0, mcp0, ssh0, ring0-bus, spacetime0\` · \`400 Gbps\` · \`0.04 ms\`)`,
    `- **Bramka MCP:** \`${synthesis.mcpEndpoint}\` (18 narzędzi JSON-RPC 2.0: telemetria, flota, wykonanie komend, baza Delta-9)`,
    `- **Terminal 1:1:** \`NLRCI-v1\` łączący czat AI Studio bezpośrednio z powłoką \`root@linux-jedi\` i Zdalnym Pulpitem Wayland (\`10.240.0.101:5901\`).`,
    '',
  ].join('\n');

  const omega1AccessManifest = JSON.stringify(
    {
      schema: 'omega1-bridge-access/v2.0',
      projectCode: SPACETIME_FILM_PROJECT_CODE,
      generatedAtIso: nowIso,
      vessel: {
        vesselId: 'OMEGA-1',
        vesselName: 'Omega_1',
        vesselClass: 'Ebon Hawk — Binary Hyperspace Ring-0 Sovereign',
        orbit: 'Earth LEO 420km · EU Anti-Missile Shield (960 GHz)',
        reactorPowerMw: 4800.0,
        fleetTotalUnitsLocked: synthesis.fleetTotalUnits,
        fleetRegistrySource: '/proc/omega_fleet_registry',
      },
      linuxNodeAccess: {
        vmUri: 'vm://linux_jedi@OMEGA-1',
        meshIp: '10.240.0.101',
        osStandard: synthesis.osStandard,
        bridgeDevice: synthesis.bridgeName,
        interfaces: ['eth0', 'wg0', 'mcp0', 'ssh0', 'ring0-bus', 'spacetime0'],
        sshAuth: {
          protocol: 'SSH-2 Ed25519',
          port: 22,
          keyEnvVar: 'OMEGA1_SSH_ED25519_KEY',
          note: 'Inject private key via runtime Secret Manager only; never store keys in git.',
        },
        waylandRemoteDesktop: '10.240.0.101:5901',
      },
      mcpGateway: {
        endpoint: '/mcp/omega_1',
        transport: 'JSON-RPC 2.0 + SSE',
        port: 8443,
        toolsCount: 18,
        coreTools: [
          'omega1_telemetry',
          'omega1_fleet_sync',
          'omega1_exec',
          'omega1_db_query',
          'omega1_mission_control',
          'omega_system_status',
        ],
      },
      postQuantumSecurity: {
        kem: 'ML-KEM-1024',
        signature: 'Dilithium-5',
        cipher: 'AES-256-GCM',
        sentinelDaemon: 'omega-secure-daemon',
      },
      aiStudioLink: {
        activeSubagent: synthesis.activeAiName,
        functionCallingTools: 16,
        chatTerminalSync: 'NLRCI-v1 (1:1)',
      },
    },
    null,
    2
  );

  const linuxDeployScript = [
    '#!/usr/bin/env bash',
    '# Chronicles of Omega_1 — Debian 12.12 Maximal Ring-0 Bootstrap for vm://linux_jedi@OMEGA-1',
    '# Connects Omega_1 onboard Linux directly to the Google AI Studio Earth Fleet Cockpit.',
    'set -euo pipefail',
    '',
    'OMEGA_NODE="vm://linux_jedi@OMEGA-1"',
    'MESH_IP="10.240.0.101"',
    'BRIDGE_DEV="br-omega-jedi-all"',
    'AISTUDIO_MCP_URL="${AISTUDIO_MCP_URL:-http://127.0.0.1:3000/mcp/omega_1}"',
    '',
    'echo "[1/5] Verifying Debian 12.12 Maximal Ring-0 environment on ${OMEGA_NODE}..."',
    'cat /etc/debian_version || true',
    '',
    'echo "[2/5] Installing core aerospace, Wayland GUI, WireGuard & post-quantum runtime dependencies..."',
    'if command -v apt-get >/dev/null 2>&1; then',
    '  export DEBIAN_FRONTEND=noninteractive',
    '  apt-get update -y && apt-get install -y --no-install-recommends \\',
    '    curl jq git openssh-server wireguard-tools iproute2 sqlite3 python3 wayvnc weston || true',
    'fi',
    '',
    'echo "[3/5] Provisioning /proc/omega_fleet_registry lock & br-omega-jedi-all bridge..."',
    'mkdir -p /etc/linux_jedi /var/lib/delta9 /var/log/linux_jedi',
    'cat <<EOF >/etc/linux_jedi/omega1-link.conf',
    'PROJECT_CODE=' + SPACETIME_FILM_PROJECT_CODE,
    'FLEET_SOURCE_LOCK=true',
    `FLEET_REGISTRY_TOTAL=${synthesis.fleetTotalUnits}`,
    'SHIELD_FREQUENCY_GHZ=960',
    'PQ_SUITE=ML-KEM-1024+Dilithium-5+AES-256-GCM',
    'EOF',
    '',
    'echo "[4/5] Registering NLRCI-v1 Czat <-> Terminal 1:1 & omega-secure-daemon..."',
    'echo "Bridge=${BRIDGE_DEV} Mesh=${MESH_IP} MCP=${AISTUDIO_MCP_URL}" > /var/log/linux_jedi/omega1-deploy.log',
    '',
    'echo "[5/5] Testing MCP /mcp/omega_1 handshake to AI Studio control plane..."',
    'curl -fsS -X POST "${AISTUDIO_MCP_URL}" -H "Content-Type: application/json" \\',
    '  -d \'{"jsonrpc":"2.0","id":1,"method":"tools/list"}\' >/dev/null || echo "MCP offline in standalone shell mode"',
    'echo "[DONE] Linux_JEDI Debian 12.12 Maximal Ring-0 active and bound to ${OMEGA_NODE}."',
    '',
  ].join('\n');

  const aiStudioImportManifest = JSON.stringify(
    {
      name: SPACETIME_FILM_DEFAULT_TITLE,
      projectCode: SPACETIME_FILM_PROJECT_CODE,
      runtime: 'vite-react-express-tsx',
      port: 3000,
      entryServer: 'server.ts',
      buildCommand: 'npm run build',
      startCommand: 'npm run dev',
      activeSubagent: {
        id: 'ai_system_linux_jedi',
        name: 'System Linux_JEDI',
        role: 'ROOT UID=0 · AI Studio + Omega_1 Orchestrator',
        autoRouteChat: true,
        functionCallingToolsCount: 16,
      },
      mcpEndpoints: ['/mcp/omega_1', '/mcp/svl'],
      envRequirements: {
        GEMINI_API_KEY: 'Required in AI Studio Secrets for @google/genai calls',
        GITHUB_TOKEN: 'Required in AI Studio Secrets to create/push public GitHub repositories',
      },
      omega1BridgeBinding: {
        node: 'vm://linux_jedi@OMEGA-1',
        os: synthesis.osStandard,
        bridge: synthesis.bridgeName,
        fleetUnits: synthesis.fleetTotalUnits,
      },
    },
    null,
    2
  );

  const filmTreatmentContent = [
    '# Chronicles of Omega_1 — Film Production Bible & Interactive System Map',
    '',
    '## Logline',
    'W roku 2026 pojedynczy inżynier i Operator Floty Ziemskiej (**Mateusz Mitek**, UID=0) z pokładu orbitalnego statku **Omega_1** spaja 214 jednostek floty i niestabilne dotychczas moduły AI w jeden suwerenny system **Linux_JEDI**, zanim zewnętrzne zakłócenia przerwą łączność z orbitą.',
    '',
    '## Scenariusz Filmowy ↔ Komponenty Techniczne',
    '| Element Filmu | Rzeczywisty Moduł w Kodzie | Rola |',
    '|---|---|---|',
    '| Mostek Dowodzenia Omega_1 | `ZenithFlightDeck` + `omega1Directives.ts` | Telemetria reaktora 4800 MW, Tarcza 960 GHz nad UE |',
    '| Komputer Pokładowy `Linux_JEDI` | `ariaSubagent.ts` + `linuxJediDirectives.ts` | Przetwarzanie poleceń, 16 narzędzi AI Studio, NLRCI-v1 |',
    '| Siatka Floty Ziemskiej (214 statków) | `SpaceFleetCommandView` + `/proc/omega_fleet_registry` | Spójny rejestr floty bez duplikatów |',
    '| Kanał Podprzestrzenny | `MCP /mcp/omega_1` + SSE `/api/omega/fleet/stream` | Komunikacja w czasie rzeczywistym z AI Studio |',
    '| Archiwum Wspomnień i Logów | `Delta-9` (`omega_sync_state.json`) | Pamięć historii prób i trwała konfiguracja |',
    '',
  ].join('\n');

  const files: SpacetimeFilmRepoFile[] = [
    {
      path: 'README.md',
      title: 'README — Chronicles of Omega_1 (Film & System Overview)',
      language: 'markdown',
      bytes: utf8ByteLength(readmeContent),
      content: readmeContent,
    },
    {
      path: 'docs/HISTORIA_I_SPECYFIKACJA_SYSTEMU.md',
      title: 'Pełna Analiza Historii Prób i Specyfikacja Potrzeb',
      language: 'markdown',
      bytes: utf8ByteLength(historySpecContent),
      content: historySpecContent,
    },
    {
      path: 'omega1-bridge/omega1-access-and-deployment.json',
      title: 'Manifest Dostępu do Omega_1 (SSH + MCP + Bridge)',
      language: 'json',
      bytes: utf8ByteLength(omega1AccessManifest),
      content: omega1AccessManifest,
    },
    {
      path: 'linux-os/deploy-omega1-debian12-ring0.sh',
      title: 'Skrypt Wdrożenia Debian 12 Maximal Ring-0 na Omega_1',
      language: 'bash',
      bytes: utf8ByteLength(linuxDeployScript),
      content: linuxDeployScript,
    },
    {
      path: 'aistudio/aistudio-import-manifest.json',
      title: 'Manifest Importu & Uruchomienia w AI Studio',
      language: 'json',
      bytes: utf8ByteLength(aiStudioImportManifest),
      content: aiStudioImportManifest,
    },
    {
      path: 'film-treatment/CHRONICLES_OF_OMEGA1_SCREENPLAY_SPEC.md',
      title: 'Koncepcja Filmowa (Film Bible & Mapowanie Modułów)',
      language: 'markdown',
      bytes: utf8ByteLength(filmTreatmentContent),
      content: filmTreatmentContent,
    },
  ];

  // Safety guarantee: strip/reject any accidental secret match
  for (const file of files) {
    if (hasLikelyLeakSecret(file.content)) {
      throw new Error(`Security guard triggered on generated file ${file.path}`);
    }
  }

  return files;
}

export function buildDefaultSpacetimeFilmMissionState(
  state: OmegaSystemState,
  nowIso: string = new Date().toISOString()
): SpacetimeFilmMissionState {
  const synthesis = analyzeOperatorHistoryAndNeeds(state);
  const bundleFiles = buildSpacetimeFilmRepoScaffold(state, nowIso);
  return {
    projectCode: SPACETIME_FILM_PROJECT_CODE,
    filmTitle: SPACETIME_FILM_DEFAULT_TITLE,
    coverTheme: 'Sci-Fi Film & Aerospace Command Simulation',
    importedAndRunning: true,
    omega1LinuxDeployed: true,
    omega1AccessGranted: true,
    osStandard: synthesis.osStandard,
    commandNodeVm: 'vm://linux_jedi@OMEGA-1 (10.240.0.101)',
    bridgeName: synthesis.bridgeName,
    mcpEndpoint: synthesis.mcpEndpoint,
    githubStatus: 'AWAITING_GITHUB_TOKEN',
    targetRepoName: SPACETIME_FILM_DEFAULT_REPO_NAME,
    verifiedExistingRepos: VERIFIED_RUSH47_LINEAGE_REPOS.map((r) => r.url),
    historicalGaps: synthesis.historicalGaps,
    coreRequirements: synthesis.coreRequirements,
    bundleFiles,
    lastUpdatedIso: nowIso,
  };
}
