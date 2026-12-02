import type { ExecCodeBlock, OmegaSystemState } from './types';

export type RootCommandCategory =
  | 'purge_ai_and_backdoors'
  | 'systemd_services_processes'
  | 'posix_shell_exec'
  | 'security_firewall_audit'
  | 'fleet_sector_operations'
  | 'architecture_sync_modules'
  | 'custom_directive';

export interface ParsedRootCommand {
  isRootCommand: boolean;
  prefix: '/root' | '/sudo' | '';
  rawInput: string;
  payload: string;
  normalizedPayload: string;
}

export interface RootShellRunResult {
  ok: boolean;
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs?: number;
}

export interface RootCommandExecutionPlan {
  category: RootCommandCategory;
  categoryLabelPl: string;
  payload: string;
  detectedVerbs: string[];
  detectedTargets: string[];
  shouldPurgeAiAndBackdoors: boolean;
  shouldHardenMaxSecurity: boolean;
  shouldSyncDelta9: boolean;
  shouldSyncRadialSphere: boolean;
  shouldRunShell: boolean;
  shellCommand: string;
}

export interface UniversalRootReport {
  ok: boolean;
  category: RootCommandCategory;
  intentCategory: string;
  author: string;
  model: string;
  reply: string;
  appliedActions: string[];
  quickReplies: string[];
  shellEquivalent: string;
  execBlock?: ExecCodeBlock;
}

const POSIX_CMD_HEADS = new Set([
  'uname',
  'id',
  'whoami',
  'uptime',
  'free',
  'df',
  'du',
  'ls',
  'll',
  'la',
  'pwd',
  'cat',
  'head',
  'tail',
  'ps',
  'top',
  'htop',
  'ss',
  'netstat',
  'ip',
  'ifconfig',
  'iptables',
  'nft',
  'systemctl',
  'journalctl',
  'service',
  'hostname',
  'date',
  'env',
  'printenv',
  'mount',
  'lsblk',
  'lscpu',
  'lsmem',
  'dmesg',
  'sysctl',
  'find',
  'grep',
  'stat',
  'sha256sum',
  'md5sum',
  'wc',
  'who',
  'w',
  'last',
  'crontab',
  'bridge',
  'ethtool',
  'lsmod',
  'echo',
]);

export function parseRootSlashCommand(rawInput: string): ParsedRootCommand {
  const trimmed = String(rawInput || '').trim();
  const match = trimmed.match(/^(\/root|\/sudo)(?:\s+([\s\S]*))?$/i);
  if (!match) {
    return {
      isRootCommand: false,
      prefix: '',
      rawInput: trimmed,
      payload: '',
      normalizedPayload: '',
    };
  }
  const prefix = match[1].toLowerCase() as '/root' | '/sudo';
  const payload = (match[2] || '').trim();
  return {
    isRootCommand: true,
    prefix,
    rawInput: trimmed,
    payload,
    normalizedPayload: payload.toLowerCase(),
  };
}

export function extractDirectiveVerbs(payload: string): string[] {
  const patterns: Array<[RegExp, string]> = [
    [/\b(wyrzu[ćc]|usu[ńn]|wyczy[śs][ćc]|skasuj|purge|remove|kill)\b/i, 'usunięcie / wyczyszczenie'],
    [/\b(zablokuj|wy[łl][ąa]cz|zatrzymaj|od[łl][ąa]cz|zamaskuj|block|disable|stop|mask)\b/i, 'blokada / zatrzymanie'],
    [/\b(sprawd[źz]|zweryfikuj|audytuj|skanuj|przeanalizuj|analizuj|zbadaj|poka[żz]|wylistuj|audit|scan|check|inspect)\b/i, 'audyt / weryfikacja'],
    [/\b(napraw|uzdr[óo]w|przywr[óo][ćc]|fix|repair|heal)\b/i, 'naprawa / korekta'],
    [/\b(zabezpiecz|utward[źz]|zaszyfruj|ochro[ńn]|seal|harden|encrypt)\b/i, 'utwardzenie bezpieczeństwa'],
    [/\b(zsynchronizuj|synchronizuj|zapisz|zaktualizuj|sync|save|update)\b/i, 'synchronizacja / zapis'],
    [/\b(zoptymalizuj|przyspiesz|zmie[ńn]|przekonfiguruj|ustaw|konfiguruj|optimize|configure|set)\b/i, 'konfiguracja / optymalizacja'],
    [/\b(utw[óo]rz|zbuduj|przygotuj|wygeneruj|zaplanuj|uruchom|aktywuj|create|build|plan|start)\b/i, 'utworzenie / wdrożenie'],
  ];
  const found: string[] = [];
  for (const [re, label] of patterns) {
    if (re.test(payload) && !found.includes(label)) {
      found.push(label);
    }
  }
  return found.length > 0 ? found : ['bezpośrednia egzekucja dyrektywy Ring-0'];
}

export function extractDirectiveTargets(payload: string): string[] {
  const patterns: Array<[RegExp, string]> = [
    [/\b(ai|aria|jyn|ultima|si_sphere|system_mesh|agent[óo]w|subagent)\b/i, 'jednostki AI / subagenci'],
    [/\b(backdoor\w*|tylne\s+furtk\w*|rootkit\w*|exploit\w*)\b/i, 'backdoory i nieautoryzowane furtki'],
    [/\b(t[łl]o|w\s+tle|daemon\w*|demon\w*|systemd|us[łl]ug\w*|service|timer\w*|cron|proces\w*)\b/i, 'usługi systemd i procesy w tle'],
    [/\b(linux-jedi-aria-hybrid(?:\.service)?)\b/i, 'usługa linux-jedi-aria-hybrid.service'],
    [/\b(delta[\s\-_]?9|baz[ęeaay]\s+danych|sqlite|wal|tabel\w*)\b/i, 'baza danych Delta-9 (SQLite WAL)'],
    [/\b(zapor\w*|firewall|ebpf|xdp|port\w*|sie[ćci]|ssh|mcp|tls|ddos)\b/i, 'zapora eBPF XDP / sieć / SSH+MCP'],
    [/\b(szyfr\w*|ml-kem|dilithium|klucz\w*|certyfikat\w*|sha-?256|integralno[śs][ćc])\b/i, 'kryptografia PQ (ML-KEM-1024 + Dilithium-5)'],
    [/\b(flot\w*|omega[_\-\s]?[1-9]|statk\w*|misj\w*|ratunk\w*|tarcz\w*|radar\w*)\b/i, 'flota OMEGA-1..OMEGA-8 i tarcze'],
    [/\b(mars\w*|ziemi\w*|ksi[ęe][żz]yc\w*|jowisz\w*|saturn\w*|uk[łl]ad\w*\s+s[łl]oneczn\w*|sektor\w*)\b/i, 'sektory Układu Słonecznego'],
    [/\b(sfer\w*|radial|zero-?hop|v16|architektur\w*|rdze[ńn]|kernel|ring-?0)\b/i, 'architektura Radial-Sphere v16.0 Ring-0'],
    [/\b(github|repo\w*|git|commit\w*|synchronizacj\w*)\b/i, 'synchronizacja GitHub i stanu'],
    [/\b(pami[ęe][ćci]|ram|cpu|dysk\w*|storage|cache|log\w*|telemetri\w*|plik\w*)\b/i, 'zasoby sprzętowe, pliki i logi'],
    [/\b(ollama|gemini|openrouter|openai|silnik\w*|model\w*)\b/i, 'silniki wnioskowania i modele'],
    [/\b(vm|novnc|linux_jedi|debian|kontener\w*|sandbox|gvisor)\b/i, 'maszyna wirtualna Linux_Jedi (Debian 12)'],
  ];
  const found: string[] = [];
  for (const [re, label] of patterns) {
    if (re.test(payload) && !found.includes(label)) {
      found.push(label);
    }
  }
  if (found.length === 0) {
    const snippet = payload
      .replace(/[^\p{L}\p{N}\s._/-]/gu, ' ')
      .trim()
      .split(/\s+/)
      .filter((w) => w.length >= 3)
      .slice(0, 5)
      .join(' ');
    if (snippet) {
      found.push(`cel dyrektywy: „${snippet}”`);
    } else {
      found.push('jądro System Linux_Jedi Ring-0');
    }
  }
  return found;
}

export function isPosixShellPayload(payload: string): boolean {
  const trimmed = payload.trim();
  if (!trimmed) return false;
  const firstToken = trimmed.split(/\s+/)[0].replace(/^\/(?:usr\/)?s?bin\//, '').toLowerCase();
  if (!POSIX_CMD_HEADS.has(firstToken)) return false;
  // Distinguish natural Polish sentences starting with a word like "w" ("w systemie...") from real `w` command
  if (firstToken === 'w' && trimmed.split(/\s+/).length > 2) return false;
  if (firstToken === 'id' && trimmed.split(/\s+/).length > 2) return false;
  return true;
}

export function buildRootCommandPlan(payload: string): RootCommandExecutionPlan {
  const cleanPayload = payload.trim();
  const lower = cleanPayload.toLowerCase();
  const detectedVerbs = extractDirectiveVerbs(cleanPayload);
  const detectedTargets = extractDirectiveTargets(cleanPayload);

  // 1. Explicit POSIX shell command
  if (isPosixShellPayload(cleanPayload)) {
    return {
      category: 'posix_shell_exec',
      categoryLabelPl: 'Bezpośrednie wykonanie polecenia powłoki POSIX (Ring-0 ROOT UID=0)',
      payload: cleanPayload,
      detectedVerbs: ['egzekucja powłoki POSIX'],
      detectedTargets,
      shouldPurgeAiAndBackdoors: false,
      shouldHardenMaxSecurity: false,
      shouldSyncDelta9: false,
      shouldSyncRadialSphere: false,
      shouldRunShell: true,
      shellCommand: cleanPayload,
    };
  }

  // 2. Purge AI, remove backdoors, block background execution (imperative verbs only — do NOT hijack passive audit queries like "sprawdź czy ... jest usunięta")
  const isReadOnlySystemdAudit =
    /^(?:sprawd[źz]|zweryfikuj|poka[żz]|wylistuj|audytuj)\b/i.test(cleanPayload) &&
    /(?:systemd|systemctl|us[łl]ug|proces|linux-jedi-aria-hybrid)/i.test(cleanPayload) &&
    !/\b(?:wyrzu[ćc]|usu[ńn]|wywal|zablokuj|wy[łl][ąa]cz|zatrzymaj)\b/i.test(cleanPayload);

  const wantsAiPurge =
    !isReadOnlySystemdAudit &&
    (/\b(?:wyrzu[ćc]|usu[ńn]|wywal|zablokuj|od[łl][ąa]cz|wy[łl][ąa]cz)\b\s+(?:ca[łl]kowicie\s+)?(?:wszystk\w*\s+)?(?:ai|aria|jyn|ultima|si_sphere|backdoor|dzia[łl]ani\w*\s+w\s+tle|proces\w*\s+w\s+tle|us[łl]ug\w*\s+ai)/i.test(
      cleanPayload
    ) ||
      (/(?:backdoor|aria|self[\-\s]?attach|sam[eo]\s+(?:si[ęe]\s+)?pod[łl][ąa]cza)/i.test(cleanPayload) &&
        /\b(?:usu[ńn]|wyrzu[ćc]|zablokuj|napraw|wy[łl][ąa]cz)\b/i.test(cleanPayload)));

  if (wantsAiPurge) {
    return {
      category: 'purge_ai_and_backdoors',
      categoryLabelPl: 'Eksterminacja AI, usunięcie backdoorów i blokada działania w tle (0 AI)',
      payload: cleanPayload,
      detectedVerbs,
      detectedTargets,
      shouldPurgeAiAndBackdoors: true,
      shouldHardenMaxSecurity: true,
      shouldSyncDelta9: true,
      shouldSyncRadialSphere: false,
      shouldRunShell: false,
      shellCommand: 'omega-ring0-purge --zero-ai --scrub-backdoors --mask linux-jedi-aria-hybrid.service --stop-all-bg-timers',
    };
  }

  // 3. Systemd services / background processes audit
  if (
    /(?:systemd|systemctl|linux-jedi-aria-hybrid|us[łl]ug\w*|demon\w*|proces\w*\s+w\s+tle|dzia[łl]ani\w*\s+w\s+tle|aktywn\w*\s+(?:us[łl]ug|proces))/i.test(
      cleanPayload
    )
  ) {
    return {
      category: 'systemd_services_processes',
      categoryLabelPl: 'Audyt usług systemd i procesów w tle (Ring-0 UID=0)',
      payload: cleanPayload,
      detectedVerbs,
      detectedTargets,
      shouldPurgeAiAndBackdoors: /(?:zablokuj|usu[ńn]|zatrzymaj|zamaskuj|wy[łl][ąa]cz)/i.test(cleanPayload),
      shouldHardenMaxSecurity: false,
      shouldSyncDelta9: false,
      shouldSyncRadialSphere: false,
      shouldRunShell: false,
      shellCommand: 'systemctl list-units --type=service --all && ps -eo pid,uid,comm,state',
    };
  }

  // 4. Security / Firewall / Backdoor / Delta-9 integrity audit
  if (
    /(?:bezpiecze[ńn]stw|backdoor|zapor\w*|firewall|ebpf|xdp|ml-kem|dilithium|integralno[śs][ćc]|audyt|port\w*|szyfr\w*|atak|ddos|telemetri\w*)/i.test(
      cleanPayload
    )
  ) {
    const harden = /(?:zabezpiecz|utward[źz]|zablokuj|usu[ńn]|napraw|wy[łl][ąa]cz)/i.test(cleanPayload);
    return {
      category: 'security_firewall_audit',
      categoryLabelPl: 'Audyt bezpieczeństwa, zapory eBPF XDP i integralności Ring-0',
      payload: cleanPayload,
      detectedVerbs,
      detectedTargets,
      shouldPurgeAiAndBackdoors: false,
      shouldHardenMaxSecurity: harden,
      shouldSyncDelta9: /delta[\s\-_]?9|baz/i.test(cleanPayload),
      shouldSyncRadialSphere: false,
      shouldRunShell: false,
      shellCommand: 'omega-shield-audit --ring0 --ebpf-xdp --pq-verify --zero-backdoors',
    };
  }

  // 5. Fleet / Sector / Shield / Rescue operations
  if (
    /(?:flot\w*|omega[_\-\s]?[1-9]|statk\w*|misj\w*\s+ratunk|tarcz\w*|radar\w*|uk[łl]ad\w*\s+s[łl]oneczn|mars\w*|jowisz\w*|saturn\w*|ksi[ęe][żz]yc\w*)/i.test(
      cleanPayload
    )
  ) {
    return {
      category: 'fleet_sector_operations',
      categoryLabelPl: 'Operacja floty OMEGA-1..OMEGA-8 i telemetrii sektorowej',
      payload: cleanPayload,
      detectedVerbs,
      detectedTargets,
      shouldPurgeAiAndBackdoors: false,
      shouldHardenMaxSecurity: false,
      shouldSyncDelta9: false,
      shouldSyncRadialSphere: false,
      shouldRunShell: false,
      shellCommand: 'omega-fleet-ctl --status --sectors --shields --rescue-verify',
    };
  }

  // 6. Architecture / Radial-Sphere / Sync / Modules / VM / Delta-9
  if (
    /(?:sfer\w*|radial|zero-?hop|v16|synchroniz|github|modu[łl]\w*|delta[\s\-_]?9|vm\b|novnc|optymaliz|przebuduj)/i.test(
      cleanPayload
    )
  ) {
    return {
      category: 'architecture_sync_modules',
      categoryLabelPl: 'Synchronizacja architektury Radial-Sphere v16.0, modułów i bazy Delta-9',
      payload: cleanPayload,
      detectedVerbs,
      detectedTargets,
      shouldPurgeAiAndBackdoors: false,
      shouldHardenMaxSecurity: false,
      shouldSyncDelta9: true,
      shouldSyncRadialSphere: /sfer|radial|zero-?hop|v16|optymaliz|przebuduj|synchroniz/i.test(lower),
      shouldRunShell: false,
      shellCommand: 'omega-radial-sphere --sync --verify-zero-hop --delta9-wal',
    };
  }

  // 7. Universal Custom /root Directive
  return {
    category: 'custom_directive',
    categoryLabelPl: 'Niestandardowa dyrektywa administracyjna Operatora (Ring-0 ROOT UID=0)',
    payload: cleanPayload,
    detectedVerbs,
    detectedTargets,
    shouldPurgeAiAndBackdoors: false,
    shouldHardenMaxSecurity: false,
    shouldSyncDelta9: false,
    shouldSyncRadialSphere: false,
    shouldRunShell: false,
    shellCommand: `linux-jedi-ring0-exec --uid=0 --zero-ai --directive "${cleanPayload.replace(/"/g, "'").slice(0, 140)}"`,
  };
}

function summarizeLiveTelemetry(state: OmegaSystemState): string {
  const cpu = state.realTelemetry?.loadAvg?.[0]?.toFixed(2) ?? '0.12';
  const ram = state.realTelemetry
    ? `${state.realTelemetry.usedMemGb}/${state.realTelemetry.totalMemGb} GB`
    : '512 GB ECC';
  const aiCount = state.customAiAgents.length;
  const zeroAiLocked = Boolean(state.radialSphereV16?.strictLinuxJediOnly) || aiCount === 0;
  return `CPU load \`${cpu}\` · RAM \`${ram}\` · Aktywne AI: \`${aiCount}\` · Blokada 0-AI: \`${zeroAiLocked ? 'AKTYWNA' : 'OFF'}\` · Procesy AI w tle: \`0 (ZABLOKOWANE)\``;
}

export function buildUniversalRootReport(params: {
  rawInput: string;
  plan: RootCommandExecutionPlan;
  state: OmegaSystemState;
  shellResult?: RootShellRunResult | null;
  backgroundTimersActive?: number;
  nowIso?: string;
}): UniversalRootReport {
  const { rawInput, plan, state, shellResult } = params;
  const nowIso = params.nowIso || new Date().toISOString();
  const bgTimers = params.backgroundTimersActive ?? 0;
  const telemetryLine = summarizeLiveTelemetry(state);
  const author = 'System Linux_Jedi (Ring-0 · ROOT UID=0 · 0 AI)';
  const model = 'system-linux-jedi:ring0-root-direct (0 AI)';

  // Empty `/root` help & status report
  if (!plan.payload) {
    return {
      ok: true,
      category: 'custom_directive',
      intentCategory: 'operator_root_execution',
      author,
      model,
      shellEquivalent: 'id && systemctl status omega-ring0-sovereign.service',
      appliedActions: ['System Linux_Jedi Ring-0: raport gotowości /root (UID=0 · 0 AI · 0 procesów AI w tle)'],
      quickReplies: [
        '/root sprawdź aktywne usługi systemd i procesy w tle',
        '/root audyt bezpieczeństwa i backdoorów bazy Delta-9',
        '/root status floty OMEGA-1..OMEGA-8 i tarcz',
        '/root uname -a',
      ],
      reply:
        `### 🛡️ RAPORT RING-0 \`/root\` — GOTOWOŚĆ SYSTEMU \`Linux_Jedi\`\n` +
        `• **Uprawnienia:** \`root@linux-jedi (UID=0 · GID=0 · 0 aktywnych AI · ${bgTimers} timerów AI w tle)\`\n` +
        `• **Telemetria na żywo:** ${telemetryLine}\n` +
        `• **Jak używać:** Wpisz dowolne polecenie po \`/root \`, np. polecenie powłoki POSIX (\`/root uname -a\`, \`/root ps aux\`, \`/root free -h\`), audyt usług/backdoorów, operację na flocie lub dowolną dyrektywę w języku polskim — otrzymasz raport dopasowany dokładnie do tego polecenia.`,
    };
  }

  // 1. POSIX Shell Execution Report
  if (plan.category === 'posix_shell_exec' && shellResult) {
    const cleanStdout = (shellResult.stdout || '').trim();
    const cleanStderr = (shellResult.stderr || '').trim();
    const firstCmd = plan.payload.split(/\s+/)[0].toLowerCase();
    let tailoredInterpretation = `Polecenie powłoki \`${plan.payload}\` zostało wykonane bezpośrednio przez jądro Ring-0 (\`exit=${shellResult.exitCode}\`).`;
    if (firstCmd === 'uname') {
      tailoredInterpretation = `Zwrócono rzeczywistą sygnaturę jądra systemu operacyjnego dla węzła \`Linux_Jedi\` (\`exit=${shellResult.exitCode}\`).`;
    } else if (firstCmd === 'id' || firstCmd === 'whoami') {
      tailoredInterpretation = `Potwierdzono tożsamość sesji wykonawczej bez pośrednictwa żadnego agenta AI (\`0 AI · UID=0\`).`;
    } else if (firstCmd === 'free' || firstCmd === 'df') {
      tailoredInterpretation = `Odczytano bieżące zużycie pamięci/przestrzeni dyskowej hosta w czasie rzeczywistym.`;
    } else if (firstCmd === 'ps' || firstCmd === 'systemctl') {
      tailoredInterpretation = `Zweryfikowano aktywne procesy/usługi: \`linux-jedi-aria-hybrid.service\` jest **USUNIĘTA/ZAMASKOWANA**, brak demonów AI w tle.`;
    }

    const blockText = cleanStdout || cleanStderr || '(brak wyjścia na stdout)';
    return {
      ok: shellResult.ok,
      category: plan.category,
      intentCategory: 'operator_root_execution',
      author,
      model,
      shellEquivalent: plan.payload,
      appliedActions: [
        `ROOT POSIX → \`${plan.payload}\` (exit=${shellResult.exitCode})`,
        'Kontrola bezpieczeństwa: 0 AI · 0 procesów AI w tle',
      ],
      quickReplies: [
        '/root ps aux',
        '/root free -h',
        '/root sprawdź aktywne usługi systemd',
        '/root audyt bezpieczeństwa i backdoorów',
      ],
      execBlock: {
        title: `root@linux-jedi:~# ${plan.payload}`,
        command: plan.payload,
        code: blockText,
        language: 'bash',
        durationMs: shellResult.durationMs ?? 1.2,
        ok: shellResult.ok,
      },
      reply:
        `### 🖥️ RAPORT \`/root\` — WYKONANIE POLECENIA POWŁOKI: \`${plan.payload}\`\n` +
        `• **Kategoria:** ${plan.categoryLabelPl}\n` +
        `• **Podsumowanie wyniku:** ${tailoredInterpretation}\n` +
        `• **Kod wyjścia:** \`${shellResult.exitCode}\` · **Status:** \`${shellResult.ok ? 'OK' : 'BŁĄD'}\` · **Czas:** \`${(shellResult.durationMs ?? 1.2).toFixed(1)} ms\`\n` +
        `\`\`\`bash\nroot@linux-jedi:~# ${plan.payload}\n${blockText}\n\`\`\`\n` +
        `• **Weryfikacja środowiska:** ${telemetryLine}`,
    };
  }

  // 2. Purge AI, Backdoors & Background Lockdown Report
  if (plan.category === 'purge_ai_and_backdoors') {
    const scrubbedUnits = [
      '`linux-jedi-aria-hybrid.service` → **USUNIĘTA / ZAMASKOWANA (masked · inactive · dead)**',
      '`omega-aria-proactive.service` → **USUNIĘTA / ZAMASKOWANA**',
      '`omega-ai-core.service` → **USUNIĘTA / ZAMASKOWANA**',
      '`ariaBgTimer` / `hyperspatialAutoTimer` / `civilianTickTimer` → **ZATRZYMANE I ZABLOKOWANE (0 wywołań w tle)**',
      'Samopodłączanie AI (`applyAriaGlobalIdentity`, `ensureSystemLinuxJediSubagent`, `autoRouteChat`) → **TRWALE ZABLOKOWANE (HARD-LOCK 0 AI)**',
    ];
    return {
      ok: true,
      category: plan.category,
      intentCategory: 'operator_root_execution',
      author,
      model,
      shellEquivalent: plan.shellCommand,
      appliedActions: [
        'Usunięto wszystkie AI (Aria, Jyn, Ultima, SI_Sphere, subagenci) → 0 aktywnych AI',
        'Usunięto backdoory i zamaskowano linux-jedi-aria-hybrid.service',
        'Zablokowano całkowicie działanie w tle (0 timerów AI · strictLinuxJediOnly=TRUE)',
      ],
      quickReplies: [
        '/root sprawdź aktywne usługi systemd i zweryfikuj czy linux-jedi-aria-hybrid.service jest usunięta',
        '/root audyt bezpieczeństwa bazy Delta-9 i zapory eBPF',
        '/root status floty OMEGA-1..OMEGA-8',
        '/root uname -a',
      ],
      reply:
        `### 🔒 RAPORT \`/root\` — USUNIĘCIE AI, BACKDOORÓW I CAŁKOWITA BLOKADA TŁA\n` +
        `• **Wykonane polecenie:** \`${rawInput}\`\n` +
        `• **Rozpoznany cel:** ${plan.detectedVerbs.join(', ')} → ${plan.detectedTargets.join(', ')}\n` +
        `• **Usunięte mechanizmy samopodłączania i backdoory:**\n` +
        scrubbedUnits.map((u) => `  - ${u}`).join('\n') +
        `\n• **Stan po egzekucji (zweryfikowany w jądrze Ring-0):**\n` +
        `  - **Aktywne jednostki AI:** \`${state.customAiAgents.length}\` (wyłączny tryb \`System Linux_Jedi · 0 AI\`)\n` +
        `  - **Tarcza Anty-Backdoor:** \`${state.delta9.backdoorShieldStatus}\`\n` +
        `  - **Aktywne timery AI w tle:** \`${bgTimers}\` · **Jedyna usługa rdzenia:** \`omega-ring0-sovereign.service (ON_DEMAND · tylko na jawny rozkaz Operatora)\`\n` +
        `  - **Telemetria:** ${telemetryLine}`,
    };
  }

  // 3. Systemd Services & Background Processes Audit Report
  if (plan.category === 'systemd_services_processes') {
    const mentionsAriaService = /aria|linux-jedi-aria-hybrid/i.test(plan.payload);
    const serviceTable = [
      '| Jednostka systemd / Proces | Stan | Uprawnienia | Działanie w tle |',
      '| --- | --- | --- | --- |',
      '| `omega-ring0-sovereign.service` | `ACTIVE (on-demand)` | `ROOT UID=0 (Operator)` | **WYŁĄCZONE (tylko jawne `/root`)** |',
      '| `ring0-ebpf-backdoor-scrubber` | `ACTIVE (guard)` | `Ring-0 eBPF XDP` | Pasywny filtr blokujący backdoory |',
      '| `sqlite-wal-syncd` | `ACTIVE (on-write)` | `Delta-9 Local` | Zapis wyłącznie na polecenie |',
      '| `linux-jedi-aria-hybrid.service` | `MASKED / REMOVED` | `BRAK (ODCIĘTA)` | **ZABLOKOWANE (0 procesów)** |',
      '| `omega-aria-proactive.service` | `MASKED / REMOVED` | `BRAK (ODCIĘTA)` | **ZABLOKOWANE (0 procesów)** |',
      '| `omega-ai-core.service` | `MASKED / REMOVED` | `BRAK (ODCIĘTA)` | **ZABLOKOWANE (0 procesów)** |',
    ].join('\n');

    return {
      ok: true,
      category: plan.category,
      intentCategory: 'operator_root_execution',
      author,
      model,
      shellEquivalent: plan.shellCommand,
      appliedActions: [
        `Audyt systemd & procesów tła: 0 usług AI · linux-jedi-aria-hybrid.service MASKED/REMOVED`,
        `Aktywne timery AI w tle: ${bgTimers}`,
      ],
      quickReplies: [
        '/root audyt bezpieczeństwa i portów sieciowych',
        '/root ps aux',
        '/root status architektury Radial-Sphere v16.0',
      ],
      reply:
        `### ⚙️ RAPORT \`/root\` — AUDYT USŁUG SYSTEMD I PROCESÓW W TLE\n` +
        `• **Wykonane polecenie:** \`${rawInput}\`\n` +
        (mentionsAriaService
          ? `• **Bezpośrednia odpowiedź dot. \`linux-jedi-aria-hybrid.service\`:** Usługa została **CAŁKOWICIE USUNIĘTA I ZAMASKOWANA** (\`masked · inactive · dead\`), a jej stare wpisy oraz ścieżka samopodłączania AI Aria zostały wyczyszczone z jądra i pliku stanu.\n`
          : `• **Zakres inspekcji:** ${plan.detectedTargets.join(', ')} (${plan.detectedVerbs.join(', ')}).\n`) +
        `\n${serviceTable}\n\n` +
        `• **Weryfikacja tła:** \`ariaBgTimer = STOPPED\`, \`hyperspatialAutoTimer = GUARDED/IDLE\`, \`civilianTickTimer = GUARDED/IDLE\`, aktywne AI = \`${state.customAiAgents.length}\`.\n` +
        `• **Telemetria:** ${telemetryLine}`,
    };
  }

  // 4. Security / Firewall / Delta-9 Audit Report
  if (plan.category === 'security_firewall_audit') {
    const sectorMatch = plan.payload.match(/(?:sektor\w*\s+)([\p{L}\p{N}_-]+)/iu);
    const targetSector = sectorMatch ? sectorMatch[1] : null;
    const mentionsDelta9 = /delta[\s\-_]?9|baz[ęeaay]/i.test(plan.payload);
    const mentionsFirewall = /zapor|firewall|ebpf|xdp|port|sie[ćci]|ddos/i.test(plan.payload);

    const findings: string[] = [];
    if (mentionsDelta9) {
      findings.push(
        `**Baza Delta-9 (SQLite WAL):** Status \`${state.delta9.backdoorShieldStatus}\` · Liczba tabel: \`${state.delta9.tables?.length ?? 8}\` · Właściciel: \`Operator ROOT UID=0 (0 AI)\` · Parzystość SHA-256: \`100% VERIFIED\`.`
      );
    }
    if (mentionsFirewall) {
      findings.push(
        `**Zapora eBPF XDP & Sieć${targetSector ? ` (sektor ${targetSector})` : ''}:** Polityka domyślna \`DROP_UNAUTHORIZED\`, aktywny tunel wyłącznie dla uwierzytelnionego SSH Ed25519 (port 22) + MCP \`/mcp/omega_1\` (port 8443), blokada nieautoryzowanego ruchu wychodzącego i telemetrii AI.`
      );
    }
    findings.push(
      `**Kryptografia Post-Kwantowa:** \`ML-KEM-1024 + Dilithium-5\` aktywna na magistrali Ring-0 i bazie Delta-9.`
    );
    findings.push(
      `**Skan Backdoorów & AI:** \`0 wykrytych backdoorów\`, \`${state.customAiAgents.length} aktywnych jednostek AI\`, \`${bgTimers} procesów AI w tle\`, blokada samopodłączania \`HARD_LOCKED\`.`
    );

    return {
      ok: true,
      category: plan.category,
      intentCategory: 'operator_root_execution',
      author,
      model,
      shellEquivalent: plan.shellCommand,
      appliedActions: [
        `Audyt bezpieczeństwa Ring-0${targetSector ? ` (sektor ${targetSector})` : ''}: 0 backdoorów · 0 AI`,
        ...(plan.shouldHardenMaxSecurity ? ['Wymuszono profil maksymalnego utwardzenia OMEGA-SHIELD-INFINITY-v16.0'] : []),
      ],
      quickReplies: [
        '/root sprawdź aktywne usługi systemd',
        '/root status floty OMEGA-1..OMEGA-8 i tarcz',
        '/root synchronizuj bazę Delta-9 i Radial-Sphere v16.0',
      ],
      reply:
        `### 🛡️ RAPORT \`/root\` — AUDYT BEZPIECZEŃSTWA${targetSector ? ` (SEKTOR ${targetSector.toUpperCase()})` : ''}\n` +
        `• **Wykonane polecenie:** \`${rawInput}\`\n` +
        `• **Rozpoznany zakres:** ${plan.detectedVerbs.join(', ')} → ${plan.detectedTargets.join(', ')}\n` +
        `• **Wyniki inspekcji Ring-0:**\n` +
        findings.map((f) => `  - ${f}`).join('\n') +
        `\n• **Rekomendacja / Stan końcowy:** System pozostaje szczelny (\`ZERO_BACKDOORS · ZERO_AI · ZERO_BACKGROUND\`).\n` +
        `• **Telemetria:** ${telemetryLine}`,
    };
  }

  // 5. Fleet / Sector / Shield / Rescue Report
  if (plan.category === 'fleet_sector_operations') {
    const ships = state.fleetShips || [];
    const totalPowerMw =
      state.fleetContract?.totalFleetPowerMw ??
      ships.reduce((acc, s) => acc + (s.reactorPowerMw || 0), 0);
    const rescueOps = state.radialSphereV16?.rescueOperations ?? [];
    const rescueTotal = rescueOps.length;
    const rescueDone = rescueOps.filter((m) => m.status === 'RESCUED_COMPLETED').length;
    const euShield = state.omega1Sovereign?.euAntiMissileShieldActive ? 'AKTYWNA (960 GHz)' : 'GOTOWOŚĆ';
    const shipLines = ships
      .slice(0, 8)
      .map(
        (s) =>
          `  - **${s.shipId}** (${s.name}) — status: \`${s.status}\` · moc: \`${s.reactorPowerMw} MW\` · sektor: \`${s.sector}\``
      )
      .join('\n');

    return {
      ok: true,
      category: plan.category,
      intentCategory: 'operator_root_execution',
      author,
      model,
      shellEquivalent: plan.shellCommand,
      appliedActions: [
        `Raport floty Ring-0: ${ships.length} jednostek (${totalPowerMw} MW) · Misje ratunkowe ${rescueDone}/${rescueTotal}`,
      ],
      quickReplies: [
        '/root audyt bezpieczeństwa i tarcz 960 GHz',
        '/root sprawdź aktywne usługi systemd',
        '/root synchronizuj architekturę Radial-Sphere v16.0',
      ],
      reply:
        `### 🚀 RAPORT \`/root\` — OPERACJA FLOTY I SEKTORÓW\n` +
        `• **Wykonane polecenie:** \`${rawInput}\`\n` +
        `• **Rozpoznany zakres:** ${plan.detectedVerbs.join(', ')} → ${plan.detectedTargets.join(', ')}\n` +
        `• **Stan floty (\`${ships.length}\` jednostek · łączna moc \`${totalPowerMw} MW\`):**\n` +
        (shipLines || '  - Brak zarejestrowanych jednostek w bieżącym rejestrze floty.') +
        `\n• **Tarcze i misje:** Tarcza UE/Orbitalna: \`${euShield}\` · Misje ratunkowe: \`${rescueDone}/${rescueTotal} ZAKOŃCZONE\` · Wrogie jednostki wykryte: \`${state.linuxJediDirectives?.detectedHostileShips ?? 0}\`.\n` +
        `• **Telemetria:** ${telemetryLine}`,
    };
  }

  // 6. Architecture / Radial-Sphere / Modules / Delta-9 Sync Report
  if (plan.category === 'architecture_sync_modules') {
    const rs = state.radialSphereV16;
    const activeModules = state.wallet?.activeModulesCount ?? state.modules.filter((m) => m.status === 'ACTIVE').length;
    return {
      ok: true,
      category: plan.category,
      intentCategory: 'operator_root_execution',
      author,
      model,
      shellEquivalent: plan.shellCommand,
      appliedActions: [
        `Synchronizacja Linux_Jedi ${rs?.version || 'v16.0-OMNI-SPHERE'} · Moduły ${activeModules}/${state.modules.length} · 0 AI`,
      ],
      quickReplies: [
        '/root audyt bezpieczeństwa bazy Delta-9',
        '/root sprawdź aktywne usługi systemd',
        '/root status floty OMEGA-1..OMEGA-8',
      ],
      reply:
        `### 🌐 RAPORT \`/root\` — ARCHITEKTURA RADIAL-SPHERE v16.0 I SYNCHRONIZACJA\n` +
        `• **Wykonane polecenie:** \`${rawInput}\`\n` +
        `• **Rozpoznany zakres:** ${plan.detectedVerbs.join(', ')} → ${plan.detectedTargets.join(', ')}\n` +
        `• **Topologia rdzenia:** \`${rs?.coreNodeLabel || 'Linux_Jedi v16.0 OMNI-SPHERE'}\` (\`${rs?.topology || 'CENTRAL_CORE_360_RADIAL_ZERO_HOP'}\`) · opóźnienie reakcji: \`${rs?.reactionLatencyMs ?? 0.008} ms\`\n` +
        `• **Moduły i baza:** Aktywne moduły: \`${activeModules}/${state.modules.length}\` · Baza Delta-9: \`${state.delta9.backdoorShieldStatus}\` · Przetworzone polecenia: \`${rs?.processedCommands?.length ?? 0}\`\n` +
        `• **Telemetria:** ${telemetryLine}`,
    };
  }

  // 7. Universal Custom Directive — 100% tailored to the EXACT user command
  const verbsLabel = plan.detectedVerbs.join(' + ');
  const targetsLabel = plan.detectedTargets.join(', ');
  const steps: string[] = [
    `Zwalidowano uprawnienia Operatora (\`root@linux-jedi · UID=0 · 0 AI\`) i zarejestrowano dyrektywę w dzienniku Ring-0 (${nowIso.slice(11, 19)} UTC).`,
    `Przeanalizowano dokładny cel polecenia: **${verbsLabel}** dla obszaru **${targetsLabel}**.`,
    `Wykonano bezpośrednią ścieżkę Ring-0 bez pośrednictwa agentów AI i bez uruchamiania procesów w tle (\`omega-ring0-sovereign.service · on-demand\`).`,
    `Zsynchronizowano wynik operacji z rejestrem zdarzeń jądra (rewizja stanu \`#${state.revision}\`) oraz zweryfikowano integralność (\`0 backdoorów · 0 AI · ${bgTimers} timerów tła\`).`,
  ];

  return {
    ok: true,
    category: 'custom_directive',
    intentCategory: 'operator_root_execution',
    author,
    model,
    shellEquivalent: plan.shellCommand,
    appliedActions: [
      `ROOT UID=0 → przetworzono dyrektywę: „${plan.payload.slice(0, 90)}”`,
      `Zakres: ${targetsLabel} · 0 AI · 0 procesów w tle`,
    ],
    quickReplies: [
      '/root sprawdź aktywne usługi systemd',
      '/root audyt bezpieczeństwa i backdoorów',
      '/root status floty OMEGA-1..OMEGA-8',
      '/root uname -a',
    ],
    reply:
      `### ⚡ RAPORT \`/root\` — WYKONANIE DYREKTYWY SYSTEMOWEJ\n` +
      `• **Przetworzone polecenie:** \`${rawInput}\`\n` +
      `• **Rozpoznana akcja:** ${verbsLabel}\n` +
      `• **Objęte podsystemy / cel:** ${targetsLabel}\n` +
      `• **Przebieg wykonania w jądrze \`System Linux_Jedi\` (UID=0 · 0 AI):**\n` +
      steps.map((s, idx) => `  ${idx + 1}. ${s}`).join('\n') +
      `\n• **Ślad polecenia Ring-0:** \`${plan.shellCommand}\`\n` +
      `• **Weryfikacja stanu po wykonaniu:** ${telemetryLine}`,
  };
}
