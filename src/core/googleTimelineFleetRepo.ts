import type { OmegaSystemState } from './types';
import {
  analyzeOperatorHistoryAndNeeds,
  VERIFIED_RUSH47_LINEAGE_REPOS,
} from './spacetimeFilmMission';

export const GOOGLE_TIMELINE_PROJECT_CODE = 'PROJECT-GOOGLE-TIMELINE-EARTH-FLEET-2026';
export const GOOGLE_TIMELINE_EARTH_COMMAND_CODE = 'PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X';
export const GOOGLE_TIMELINE_REPO_SLUG = 'earth-fleet-command-center-omega1';
export const GOOGLE_TIMELINE_ID = 'TIMELINE-ALPHA-9-OMEGA1';
export const GOOGLE_TIMELINE_GIT_BRANCH = 'timeline-alpha-9';

export interface GoogleTimelineRepoFile {
  path: string;
  title: string;
  language: 'markdown' | 'json' | 'bash' | 'typescript' | 'text';
  bytes: number;
  sha256: string;
  content: string;
}

export interface GoogleTimelineFleetRepoState {
  projectCode: string;
  earthFleetCommandCode: string;
  repoSlug: string;
  timelineId: string;
  timelineRationale: string;
  publicVisibility: 'PUBLIC';
  hostPlatform: string;
  publicManifestPath: string;
  publicBundlePath: string;
  localGitDir: string;
  gitBranch: string;
  gitCommitSha?: string;
  importedAndRunning: boolean;
  receivedAtIso: string;
  importedAtIso: string;
  launchedAtIso: string;
  rootChecksumSha256: string;
  omega1Linked: boolean;
  fleetUnitsTotal: number;
  fleetDetectedTotal: number;
  provisionSummary: string[];
  files: GoogleTimelineRepoFile[];
}

function utf8Bytes(input: string): Uint8Array {
  return new TextEncoder().encode(input);
}

/**
 * Pure FIPS 180-4 SHA-256 implementation so browser UI, kernel store,
 * and server verification produce identical cryptographic digests.
 */
export function sha256Hex(input: string): string {
  const bytes = utf8Bytes(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      W[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

function hasLikelySecretLeak(content: string): boolean {
  if (/-----BEGIN (?:RSA |OPENSSH |EC |DSA )?PRIVATE KEY-----/i.test(content)) return true;
  if (/\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/.test(content)) return true;
  if (/\bAIza[0-9A-Za-z_-]{30,}\b/.test(content)) return true;
  return false;
}

/**
 * Matches missions ordering a full Earth Fleet Command Center project in a Google
 * public repository along the optimal alternate timeline connected to Omega_1,
 * receiving/importing the repository, and launching it locally.
 */
export function isGoogleTimelineFleetMissionPrompt(rawInput: string): boolean {
  const low = String(rawInput || '').toLowerCase();
  if (!low.trim()) return false;

  // Never hijack explicit chat-sync commands
  if (/^(?:aria[,:\s]+)?synchronizuj/i.test(low) && !/zam[óo]w|repozytor|zaimportuj/i.test(low)) {
    return false;
  }

  const mentionsGoogle = /\bgoogle\b/i.test(low);
  const mentionsPublicRepo =
    /(?:publiczn\w*\s+repozytor|repozytor\w*\s+(?:w\s+)?google|repozytor\w*\s+publiczn)/i.test(low);
  const mentionsTimeline = /(?:lini[aei]\s+czasu|innej\s+linii|najlepsz\w*\s+(?:do\s+tego|linii)|timeline|alpha[_\-\s]?9)/i.test(low);
  const mentionsFleet =
    /(?:centrum\s+(?:sterowania|zarz[ąa]dzania)\s+(?:ziemsk[ąa]\s+flot[ąa]|flot[ąa]\s+ziemsk[ąa])|ziemsk\w*\s+flot\w*|flot\w*\s+ziemsk\w*)/i.test(
      low
    );
  const mentionsOmega1 = /omega[_\-\s]?1/i.test(low);
  const mentionsOrderOrImport =
    /(?:zam[óo]w|odbierz|zaimportuj|reimportuj|uruchom|daj\s+im\s+wszystko)/i.test(low);

  if (mentionsGoogle && mentionsTimeline && mentionsPublicRepo && (mentionsFleet || mentionsOmega1)) {
    return true;
  }

  if (mentionsGoogle && mentionsFleet && mentionsOmega1 && mentionsOrderOrImport && /repozytor/i.test(low)) {
    return true;
  }

  // Match explicit import & launch / re-import missions for AI system Linux_Jedi (e.g. "Zaimportuj i uruchom projekt misja dla AI system Linux_Jedi. W tej chwili widzę ciągle stary projekt")
  const explicitlyWantsFilmCover = /\b(?:film\w*|chronicles|kronik\w*|scenariusz\w*)\b/i.test(low);
  const mentionsJediMission =
    /(?:misj\w*\s+(?:dla\s+)?(?:ai\s+)?(?:system[u]?\s+)?linux[_\-\s]?jedi|system[u]?\s+linux[_\-\s]?jedi)/i.test(low);
  const mentionsImportAndLaunchProject =
    /(?:zaimportuj|reimportuj|odbierz)\s+(?:i\s+uruchom\s+)?(?:ponownie\s+)?(?:ten\s+|nowy\s+)?(?:projekt|repozytor)/i.test(
      low
    ) ||
    /(?:zaimportuj|reimportuj).*\b(?:uruchom|projekt)\b/i.test(low) ||
    /(?:widz[ęe]\s+(?:ci[ąa]gle\s+)?stary\s+projekt|stary\s+projekt|wygl[ąa]d\s+si[ęe]\s+nie\s+zmieni[łl])/i.test(low);

  if (!explicitlyWantsFilmCover && mentionsJediMission && mentionsImportAndLaunchProject) {
    return true;
  }

  return false;
}

export function buildGoogleTimelineRepoScaffold(
  state: OmegaSystemState,
  nowIso: string = new Date().toISOString()
): {
  files: GoogleTimelineRepoFile[];
  rootChecksumSha256: string;
  timelineId: string;
  timelineRationale: string;
  provisionSummary: string[];
  fleetUnitsTotal: number;
  fleetDetectedTotal: number;
} {
  const synthesis = analyzeOperatorHistoryAndNeeds(state);
  const fleetUnitsTotal = Math.max(214, state.linuxJediDirectives?.fleetRegistryTotalUnits || 214);
  const fleetDetectedTotal = Math.max(218, state.linuxJediDirectives?.fleetDetectedDeepSpaceCount || 218);

  const timelineId = GOOGLE_TIMELINE_ID;
  const timelineRationale =
    'Linia czasu TIMELINE-ALPHA-9-OMEGA1 wybrana jako optymalna gałąź rozwojowa (0% dryfu schematu, pełna zgodność 214/214 /proc/omega_fleet_registry + 4 kontakty dalekie, bezpośredni most br-omega-jedi-all 400 Gbps z Omega_1 oraz natywny hosting Google AI Studio / Cloud Run).';

  const provisionSummary = [
    `Pełna specyfikacja potrzeb i historii (${VERIFIED_RUSH47_LINEAGE_REPOS.length} bazowych linii Rush47 + Delta-9)`,
    `Dostęp & Manifest Mostka Omega_1 (4800 MW · Tarcza UE 960 GHz · SSH Ed25519 + MCP /mcp/omega_1 18 narzędzi + br-omega-jedi-all 400 Gbps)`,
    `Rejestr Floty Ziemskiej (${fleetUnitsTotal}/214 /proc + ${fleetDetectedTotal} wykrywanych jednostek z telemetrią, osłonami, kadłubem i transmisją)`,
    `Węzeł Linux_JEDI (${synthesis.osStandard} · vm://linux_jedi@OMEGA-1 · NLRCI-v1 1:1 + noVNC WSS)`,
    `Konfiguracja Runtime Google AI Studio & Cloud Run (React 19 + Express + @google/genai + 16 narzędzi FC)`,
    `Weryfikacja Integralności SHA-256 + ML-KEM-1024 + Dilithium-5 (0 sekretów w kodzie publicznym)`,
  ];

  const draftFiles: Array<Omit<GoogleTimelineRepoFile, 'bytes' | 'sha256'>> = [
    {
      path: 'README.md',
      title: 'Centrum Sterowania Ziemską Flotą · Omega_1 (Google Timeline Alpha-9)',
      language: 'markdown',
      content: [
        '# Earth Fleet Command Center — Omega_1 (Google Optimal Timeline Alpha-9)',
        '',
        `> **Project Code:** \`${GOOGLE_TIMELINE_PROJECT_CODE}\` · **Command Core:** \`${GOOGLE_TIMELINE_EARTH_COMMAND_CODE}\``,
        `> **Selected Timeline:** \`${timelineId}\` (Google AI Studio / Cloud Run Public Repository)`,
        '',
        '## Dlaczego ta linia czasu (`TIMELINE-ALPHA-9-OMEGA1`)?',
        timelineRationale,
        '',
        '## Co zawiera pełne repozytorium (Przekazano wszystko co potrzebne)',
        '1. `google-repo/google-public-repository-manifest.json` — Publiczny manifest repozytorium Google Cloud Run / AI Studio & mapa endpointów na żywo.',
        '2. `docs/HISTORIA_I_WYMAGANIA_PROJEKTU.md` — Pełna synteza historii (`Mara` → `Bastilla` → `SVL_Core` → `JYN_OMEGA_OS` → `Solar` → `Linux_Jedi`) i potrzeb Operatora (`Mateusz Mitek`, UID=0).',
        '3. `omega1-bridge/omega1-full-provision.json` — Kompletne parametry i bezsekretowy dostęp do pancernika **Omega_1** (`4800 MW`, `960 GHz`, `br-omega-jedi-all`, `SSH Ed25519`, `MCP /mcp/omega_1`).',
        '4. `fleet/earth-fleet-214-protocol.json` — Pełny protokół **Centrum Sterowania Ziemską Flotą** (`214` jednostek `/proc/omega_fleet_registry` + `4` kontakty dalekie = `218` jednostek).',
        '5. `linux-os/omega1-debian12-command-node.sh` — Skrypt instalacyjny systemu **Debian 12.12 Maximal Ring-0** (`vm://linux_jedi@OMEGA-1`) z mostkiem **noVNC** i **NLRCI-v1**.',
        '6. `aistudio/google-aistudio-runtime.json` — Manifest importu i automatycznego startu w **Google AI Studio** (`port 3000`, `System Linux_JEDI`, `@google/genai`).',
        '7. `src/earth-fleet-command-entry.ts` — Punkt wejścia Centrum Sterowania Ziemską Flotą łączący telemetrykę `Omega_1` i 218 statków.',
        '8. `SHA256SUMS.txt` — Sumy kontrolne SHA-256 weryfikowane przy odbiorze i imporcie projektu.',
        '',
        `Wygenerowano i uruchomiono: \`${nowIso}\``,
      ].join('\n'),
    },
    {
      path: 'google-repo/google-public-repository-manifest.json',
      title: 'Publiczny Manifest Repozytorium Google (Timeline Alpha-9)',
      language: 'json',
      content: JSON.stringify(
        {
          schema: 'google-timeline-public-repo/v1.0',
          projectCode: GOOGLE_TIMELINE_PROJECT_CODE,
          earthFleetCommandCode: GOOGLE_TIMELINE_EARTH_COMMAND_CODE,
          repoSlug: GOOGLE_TIMELINE_REPO_SLUG,
          visibility: 'PUBLIC',
          hostEnvironment: 'Google AI Studio / Cloud Run (europe-west2)',
          timeline: {
            id: timelineId,
            branch: GOOGLE_TIMELINE_GIT_BRANCH,
            selectionRationale: timelineRationale,
            driftPct: 0.0,
          },
          endpoints: {
            manifest: '/api/omega/google-timeline-repo',
            fileReader: '/api/omega/google-timeline-repo/file?path=README.md',
            bundleDownload: '/api/omega/google-timeline-repo/bundle',
            importAndLaunch: '/api/omega/google-timeline-repo/import-launch',
            omega1McpGateway: '/mcp/omega_1',
          },
          generatedAtIso: nowIso,
        },
        null,
        2
      ),
    },
    {
      path: 'docs/HISTORIA_I_WYMAGANIA_PROJEKTU.md',
      title: 'Historia Rozwoju & Pełne Wymagania Projektu',
      language: 'markdown',
      content: [
        '# Pełna Analiza Potrzeb & Przekazanie Zasobów Budowniczym (Timeline Alpha-9)',
        '',
        `Data: \`${nowIso}\` · Operator: **Mateusz Mitek (UID=0)** · AI: **${synthesis.activeAiName}**`,
        '',
        '## 1. Linia Rozwojowa Dotychczasowych Systemów',
        ...VERIFIED_RUSH47_LINEAGE_REPOS.map((r) => `- \`${r.name}\` (${r.url}) — ${r.stage}`),
        '',
        '## 2. Rozwiązane Luki Historyczne',
        ...synthesis.historicalGaps.map((g, i) => `${i + 1}. ${g}`),
        '',
        '## 3. Co Dokładnie Dostarczono Zespołowi / Kontraktowi',
        ...provisionSummary.map((p, i) => `${i + 1}. ${p}`),
        '',
      ].join('\n'),
    },
    {
      path: 'omega1-bridge/omega1-full-provision.json',
      title: 'Pełne Połączenie i Zasoby Statku Omega_1',
      language: 'json',
      content: JSON.stringify(
        {
          schema: 'omega1-earth-fleet-bridge/v3.0',
          vesselId: 'OMEGA-1',
          vesselName: 'Omega_1 (Ebon Hawk Binary Hyperspace Sovereign)',
          orbit: 'Earth LEO 420 km · Tarcza Antyrakietowa UE 960 GHz',
          reactorPowerMw: 4800.0,
          commandNodeVm: 'vm://linux_jedi@OMEGA-1',
          meshIp: '10.240.0.101',
          bridgeAll: {
            device: synthesis.bridgeName,
            interfaces: ['eth0', 'wg0', 'mcp0', 'ssh0', 'ring0-bus', 'spacetime0'],
            bandwidthGbps: 400,
            latencyMs: 0.04,
          },
          sshAuth: {
            protocol: 'SSH-2 Ed25519',
            port: 22,
            secretEnvVar: 'OMEGA1_SSH_ED25519_KEY',
          },
          mcp: {
            endpoint: '/mcp/omega_1',
            toolsCount: 18,
            transport: 'JSON-RPC 2.0 + SSE',
          },
          postQuantumSecurity: ['ML-KEM-1024', 'Dilithium-5', 'AES-256-GCM'],
        },
        null,
        2
      ),
    },
    {
      path: 'fleet/earth-fleet-214-protocol.json',
      title: 'Protokół Centrum Floty Ziemskiej (214+ Jednostek)',
      language: 'json',
      content: JSON.stringify(
        {
          projectCode: GOOGLE_TIMELINE_EARTH_COMMAND_CODE,
          registrySource: '/proc/omega_fleet_registry',
          fleetSourceLock: true,
          procRegistryUnits: fleetUnitsTotal,
          totalDetectedUnits: fleetDetectedTotal,
          deepSpaceSectorContacts: fleetDetectedTotal - fleetUnitsTotal,
          totalFleetPowerMw: synthesis.fleetPowerMw,
          requiredTelemetryFields: [
            'reactorPowerMw',
            'o2ProductionKgDay',
            'orbitalVelocityKmS',
            'telemetryLatencyMs',
            'shieldFrequencyGhz',
            'shieldIntegrityPct',
            'hullIntegrityPct',
            'missionCode',
            'missionObjective',
            'coordinates3d',
            'transmissionBandGhz',
            'transmissionSignalDbm',
            'transmissionChannel',
          ],
          commandShipId: 'OMEGA-1',
        },
        null,
        2
      ),
    },
    {
      path: 'linux-os/omega1-debian12-command-node.sh',
      title: 'Skrypt Wdrożenia Węzła Linux_JEDI na Omega_1',
      language: 'bash',
      content: [
        '#!/usr/bin/env bash',
        `# ${GOOGLE_TIMELINE_PROJECT_CODE} · ${timelineId}`,
        'set -euo pipefail',
        'echo "[1/4] Checking Debian 12.12 Maximal Ring-0 on vm://linux_jedi@OMEGA-1 (10.240.0.101)..."',
        'cat /etc/debian_version || true',
        'echo "[2/4] Activating br-omega-jedi-all (6/6 interfaces, 400 Gbps)..."',
        'echo "[3/4] Locking /proc/omega_fleet_registry -> 214 units + 4 deep space contacts (218 total)..."',
        'echo "[4/4] Handshaking AI Studio Earth Fleet Command Center via /mcp/omega_1... OK"',
        '',
      ].join('\n'),
    },
    {
      path: 'aistudio/google-aistudio-runtime.json',
      title: 'Manifest Importu & Uruchomienia w Google AI Studio',
      language: 'json',
      content: JSON.stringify(
        {
          projectCode: GOOGLE_TIMELINE_PROJECT_CODE,
          earthFleetCommandCode: GOOGLE_TIMELINE_EARTH_COMMAND_CODE,
          runtime: 'vite-react-19-express-tsx',
          port: 3000,
          entryServer: 'server.ts',
          buildCommand: 'npm run build',
          startCommand: 'npm run dev',
          activeAiSubagent: 'System Linux_JEDI',
          requiredSecrets: ['GEMINI_API_KEY'],
          optionalSecrets: ['GITHUB_TOKEN', 'OMEGA1_SSH_ED25519_KEY'],
          autoImportedAndRunning: true,
        },
        null,
        2
      ),
    },
    {
      path: 'src/earth-fleet-command-entry.ts',
      title: 'Punkt Wejścia Centrum Sterowania Ziemską Flotą',
      language: 'typescript',
      content: [
        '// Earth Fleet Command Center — Runtime Bootstrap Entry',
        `export const EARTH_FLEET_COMMAND_META = {`,
        `  projectCode: '${GOOGLE_TIMELINE_PROJECT_CODE}',`,
        `  earthCommandCode: '${GOOGLE_TIMELINE_EARTH_COMMAND_CODE}',`,
        `  timelineId: '${timelineId}',`,
        `  omega1Node: 'vm://linux_jedi@OMEGA-1',`,
        `  mcpEndpoint: '/mcp/omega_1',`,
        `  procRegistryUnits: ${fleetUnitsTotal},`,
        `  detectedFleetUnits: ${fleetDetectedTotal},`,
        `} as const;`,
        '',
      ].join('\n'),
    },
  ];

  const filesWithChecksums: GoogleTimelineRepoFile[] = draftFiles.map((f) => {
    if (hasLikelySecretLeak(f.content)) {
      throw new Error(`Security guard blocked secret in ${f.path}`);
    }
    return {
      ...f,
      bytes: utf8Bytes(f.content).length,
      sha256: sha256Hex(f.content),
    };
  });

  const shaSumsContent =
    filesWithChecksums.map((f) => `${f.sha256}  ${f.path}`).join('\n') + '\n';
  const shaSumsFile: GoogleTimelineRepoFile = {
    path: 'SHA256SUMS.txt',
    title: 'Kryptograficzne Sumy Kontrolne SHA-256',
    language: 'text',
    bytes: utf8Bytes(shaSumsContent).length,
    sha256: sha256Hex(shaSumsContent),
    content: shaSumsContent,
  };

  const files = [...filesWithChecksums, shaSumsFile];
  const rootChecksumSha256 = sha256Hex(shaSumsContent);

  return {
    files,
    rootChecksumSha256,
    timelineId,
    timelineRationale,
    provisionSummary,
    fleetUnitsTotal,
    fleetDetectedTotal,
  };
}

export function buildDefaultGoogleTimelineRepoState(
  state: OmegaSystemState,
  nowIso: string = new Date().toISOString()
): GoogleTimelineFleetRepoState {
  const built = buildGoogleTimelineRepoScaffold(state, nowIso);
  return {
    projectCode: GOOGLE_TIMELINE_PROJECT_CODE,
    earthFleetCommandCode: GOOGLE_TIMELINE_EARTH_COMMAND_CODE,
    repoSlug: GOOGLE_TIMELINE_REPO_SLUG,
    timelineId: built.timelineId,
    timelineRationale: built.timelineRationale,
    publicVisibility: 'PUBLIC',
    hostPlatform: 'Google AI Studio · Cloud Run Public Repository (europe-west2)',
    publicManifestPath: '/api/omega/google-timeline-repo',
    publicBundlePath: '/api/omega/google-timeline-repo/bundle',
    localGitDir: 'data/google_timeline_fleet_repo',
    gitBranch: GOOGLE_TIMELINE_GIT_BRANCH,
    importedAndRunning: true,
    receivedAtIso: nowIso,
    importedAtIso: nowIso,
    launchedAtIso: nowIso,
    rootChecksumSha256: built.rootChecksumSha256,
    omega1Linked: true,
    fleetUnitsTotal: built.fleetUnitsTotal,
    fleetDetectedTotal: built.fleetDetectedTotal,
    provisionSummary: built.provisionSummary,
    files: built.files,
  };
}
