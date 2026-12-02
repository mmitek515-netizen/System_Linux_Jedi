import type {
  ChatInteractiveAction,
  ChatProgressBarItem,
  ChatTurnMessage,
  FleetCommandActionType,
  InlineTelemetryChart,
  OmegaSystemState,
} from './types';

export type InlineChartBuildKind =
  | 'fleet'
  | 'resources'
  | 'delta9'
  | 'biodomes'
  | 'agents'
  | 'terminal'
  | 'modules';

export type ChatHistorySnippet = Pick<
  ChatTurnMessage,
  'role' | 'text' | 'inlineChart' | 'interactiveActions' | 'progressBars' | 'quickReplies'
>;

export interface ParsedAiInteractiveDirectives {
  cleanedText: string;
  interactiveActions: ChatInteractiveAction[];
  progressBars: ChatProgressBarItem[];
  quickReplies: string[];
  requestedChartKind?: InlineChartBuildKind;
}

const VALID_FLEET_ACTIONS = new Set<FleetCommandActionType>([
  'override',
  'emergency_shutdown',
  'fleet_sync',
  'optimize',
  'render_chart',
  'sre_cycle',
  'toggle_cinema_mode',
  'self_healing_test',
  'honeypot_audit',
  'tpu_boost_sync',
  'exo_auto_repair',
  'exo_earth_report',
  'exo_live_mesh',
  'remote_open_session',
  'remote_audit_db',
  'remote_diag',
  'remote_github_sync',
]);

const DISALLOWED_HALLUCINATED_ACTION_RE =
  /^(?:call_number|send_message|phone_call|dial|sms|whatsapp|run_linux_autonomous_task\s*\(|remote_audit_db\s*\()/i;

function parseActionTarget(rawTarget: string, label: string, idx: number): ChatInteractiveAction | null {
  const target = rawTarget.trim();
  const id = `ai-act-${idx}-${target.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`;

  if (/^tab:/i.test(target)) {
    return {
      id,
      label,
      kind: 'tab',
      payload: target.slice(4).trim(),
      actionType: 'fleet_sync',
      tone: 'cyan',
    };
  }
  if (/^theme:/i.test(target)) {
    return {
      id,
      label,
      kind: 'theme',
      payload: target.slice(6).trim(),
      actionType: 'fleet_sync',
      tone: 'emerald',
    };
  }
  if (/^layout:/i.test(target)) {
    return {
      id,
      label,
      kind: 'layout',
      payload: target.slice(7).trim(),
      actionType: 'fleet_sync',
      tone: 'cyan',
    };
  }
  if (/^sync:/i.test(target) || target.toLowerCase() === 'sync') {
    return {
      id,
      label,
      kind: 'sync',
      payload: 'operator_manual_sync',
      actionType: 'fleet_sync',
      tone: 'emerald',
    };
  }
  if (/^module:/i.test(target)) {
    return {
      id,
      label,
      kind: 'module',
      payload: target.slice(7).trim(),
      actionType: 'fleet_sync',
      tone: 'amber',
    };
  }
  if (/^terminal:/i.test(target)) {
    const cmd = target.slice(9).trim();
    if (!cmd) return null;
    return {
      id,
      label,
      kind: 'terminal',
      payload: cmd,
      actionType: 'fleet_sync',
      tone: 'emerald',
    };
  }
  if (/^chart:/i.test(target)) {
    return {
      id,
      label,
      kind: 'chart',
      payload: target.slice(6).trim(),
      actionType: 'render_chart',
      tone: 'cyan',
    };
  }
  if (/^fleet:/i.test(target)) {
    const rest = target.slice(6).trim();
    const [rawAct, shipId] = rest.split(':').map((s) => s.trim());
    if (DISALLOWED_HALLUCINATED_ACTION_RE.test(rawAct)) {
      return null;
    }
    if (!VALID_FLEET_ACTIONS.has(rawAct as FleetCommandActionType)) {
      return null;
    }
    const actionType = rawAct as FleetCommandActionType;
    return {
      id,
      label,
      kind: 'fleet',
      actionType,
      targetShipId: shipId || undefined,
      payload: rest,
      tone: actionType === 'emergency_shutdown' ? 'rose' : actionType === 'optimize' ? 'emerald' : 'cyan',
    };
  }
  if (VALID_FLEET_ACTIONS.has(target as FleetCommandActionType)) {
    return {
      id,
      label,
      kind: 'fleet',
      actionType: target as FleetCommandActionType,
      payload: target,
      tone: 'cyan',
    };
  }

  if (DISALLOWED_HALLUCINATED_ACTION_RE.test(target)) {
    return null;
  }

  // Default: send natural prompt directly to chat
  const promptText = /^prompt:/i.test(target) ? target.slice(7).trim() : target || label;
  if (DISALLOWED_HALLUCINATED_ACTION_RE.test(promptText)) {
    return null;
  }
  return {
    id,
    label,
    kind: 'prompt',
    payload: promptText,
    actionType: 'fleet_sync',
    tone: 'cyan',
  };
}

/**
 * Removes invalid or hallucinated actions (such as non-existent phone/SMS commands)
 * while preserving valid cockpit, terminal, chart, fleet, and prompt actions.
 */
export function sanitizeChatInteractiveActions(items: ChatInteractiveAction[]): ChatInteractiveAction[] {
  return (items || []).filter((item) => {
    if (!item || !item.label?.trim()) return false;
    const payload = (item.payload || '').trim();
    const label = item.label.trim();
    if (DISALLOWED_HALLUCINATED_ACTION_RE.test(payload)) return false;
    if (
      /^(?:nawiąż połączenie|wyślij wiadomość)$/i.test(label) &&
      (!payload || DISALLOWED_HALLUCINATED_ACTION_RE.test(payload) || payload === 'call_number' || payload === 'send_message')
    ) {
      return false;
    }
    return true;
  });
}

/**
 * Extracts explicit interactive UI directives emitted by AI in text:
 * - [PRZYCISK: Etykieta | akcja] or [BUTTON: Label | action]
 * - [POSTĘP: Nazwa | 94% | STATUS | opcjonalna komenda] or [PROGRESS: ...]
 * - [ODPOWIEDŹ: Tekst] or [QUICK_REPLY: Text]
 * - [WYKRES: resources|agents|terminal|modules|fleet|delta9|biodomes] or [CHART: ...]
 */
export function parseAiInteractiveDirectives(rawText: string): ParsedAiInteractiveDirectives {
  const interactiveActions: ChatInteractiveAction[] = [];
  const progressBars: ChatProgressBarItem[] = [];
  const quickReplies: string[] = [];
  let requestedChartKind: ParsedAiInteractiveDirectives['requestedChartKind'];

  let cleaned = rawText || '';

  // 1. Buttons: [PRZYCISK: Label | action] or [BUTTON: Label | action]
  cleaned = cleaned.replace(
    /\[(?:PRZYCISK|BUTTON|AKCJA)\s*:\s*([^\]|]+?)(?:\s*\|\s*([^\]]+?))?\]/gi,
    (_m, rawLabel: string, rawTarget?: string) => {
      const label = (rawLabel || '').trim().slice(0, 60);
      if (!label) return '';
      const target = (rawTarget || label).trim();
      const parsedAct = parseActionTarget(target, label, interactiveActions.length + 1);
      if (parsedAct) {
        interactiveActions.push(parsedAct);
      }
      return '';
    }
  );

  // 2. Progress bars: supports both positional [POSTĘP: Label | 92% | STATUS | cmd] and reordered [POSTĘP: Label | STATUS | 100% | detail]
  cleaned = cleaned.replace(
    /\[(?:POST[ĘE]P|PROGRESS)\s*:\s*([^\]]+?)\]/gi,
    (_m, rawBody: string) => {
      const parts = rawBody
        .split('|')
        .map((p) => p.trim())
        .filter(Boolean);
      const label = (parts[0] || '').slice(0, 80);
      if (!label || /nazwa[_\s]+zadania/i.test(label)) return '';

      let percent = 100;
      let statusLabel = '';
      let commandPrompt: string | undefined;

      const secondPct = parts[1]?.match(/^(\d{1,3})\s*%?$/);
      if (secondPct) {
        percent = Math.max(0, Math.min(100, Number.parseInt(secondPct[1], 10) || 0));
        statusLabel = (parts[2] || (percent >= 95 ? 'NOMINAL' : 'AKTYWNE')).slice(0, 40);
        commandPrompt = parts[3] ? parts[3].slice(0, 140) : undefined;
      } else {
        const statusParts: string[] = [];
        for (const seg of parts.slice(1)) {
          const pctMatch = seg.match(/^(\d{1,3})\s*%?$/);
          if (pctMatch) {
            percent = Math.max(0, Math.min(100, Number.parseInt(pctMatch[1], 10) || 0));
          } else if (/^(?:chat|open|module|fleet|omega1|terminal|chart):/i.test(seg) || seg.length > 28) {
            commandPrompt = seg.slice(0, 140);
          } else {
            statusParts.push(seg);
          }
        }
        statusLabel = (statusParts.join(' · ') || (percent >= 95 ? 'NOMINAL' : 'AKTYWNE')).slice(0, 40);
      }

      const tone: ChatProgressBarItem['tone'] =
        percent >= 90 ? 'emerald' : percent >= 60 ? 'cyan' : percent >= 30 ? 'amber' : 'rose';
      progressBars.push({
        id: `ai-prog-${progressBars.length + 1}-${percent}`,
        label,
        percent,
        statusLabel,
        tone,
        commandPrompt,
      });
      return '';
    }
  );

  // 3. Quick replies: [ODPOWIEDŹ: Tekst] or [QUICK_REPLY: Text]
  cleaned = cleaned.replace(
    /\[(?:ODPOWIED[ŹZ]|QUICK_REPLY|SUGESTIA)\s*:\s*([^\]]+?)\]/gi,
    (_m, rawReply: string) => {
      const reply = (rawReply || '').trim().slice(0, 120);
      if (reply && !quickReplies.includes(reply)) {
        quickReplies.push(reply);
      }
      return '';
    }
  );

  // 4. Live charts: [WYKRES: resources|agents|terminal|modules|fleet|delta9|biodomes] or [CHART: ...]
  cleaned = cleaned.replace(
    /\[(?:WYKRES|CHART)\s*:\s*([^\]]+?)\]/gi,
    (_m, rawKind: string) => {
      const k = (rawKind || '').trim().toLowerCase();
      if (k.includes('agent') || k.includes('subagent') || k.includes('aria') || k.includes('persona')) {
        requestedChartKind = 'agents';
      } else if (k.includes('term') || k.includes('shell') || k.includes('bash') || k.includes('cmd') || k.includes('nlrci')) {
        requestedChartKind = 'terminal';
      } else if (k.includes('modu') || k.includes('uslug') || k.includes('service')) {
        requestedChartKind = 'modules';
      } else if (k.includes('resource') || k.includes('zasob') || k.includes('stat') || k.includes('cpu') || k.includes('ram')) {
        requestedChartKind = 'resources';
      } else if (k.includes('delta') || k.includes('baz') || k.includes('db')) {
        requestedChartKind = 'delta9';
      } else if (k.includes('bio') || k.includes('tlen') || k.includes('o2')) {
        requestedChartKind = 'biodomes';
      } else {
        requestedChartKind = 'fleet';
      }
      return '';
    }
  );

  cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();

  return {
    cleanedText: cleaned,
    interactiveActions: interactiveActions.slice(0, 6),
    progressBars: progressBars.slice(0, 5),
    quickReplies: quickReplies.slice(0, 4),
    requestedChartKind,
  };
}

export function buildLiveInlineChartFromState(
  kind: InlineChartBuildKind,
  state: OmegaSystemState,
  visualStyle?: InlineTelemetryChart['visualStyle']
): InlineTelemetryChart {
  if (kind === 'resources') {
    const rt = state.realTelemetry;
    const cpuCores = rt?.cpuCores || 8;
    const load1m = rt?.loadAvg?.[0] ?? 0.14;
    const cpuUtilPct = Math.min(100, Math.max(4, Number(((load1m / Math.max(1, cpuCores)) * 100).toFixed(1))));
    const ramUsedPct = rt && rt.totalMemGb > 0 ? Number(((rt.usedMemGb / rt.totalMemGb) * 100).toFixed(1)) : 18.4;
    const activeModPct = Number(((state.wallet.activeModulesCount / Math.max(1, state.modules.length)) * 100).toFixed(1));
    const bpPct = state.blueprint?.systemHealthPct ?? 100;
    const d9Pct = state.delta9?.integrityPct ?? 100;
    return {
      title: `${state.uiDesign.brandTitle} ${state.uiDesign.brandVersion} — Zasoby Host & Kernel Ring-0`,
      subtitle: `Host: ${rt?.hostname || 'omega-ring0'} · ${cpuCores} vCPU · RAM ${rt?.usedMemGb ?? 0.7}/${rt?.totalMemGb ?? 4} GB · Load ${load1m.toFixed(2)}`,
      kind: 'system_resources',
      visualStyle: visualStyle || 'bars',
      points: [
        { label: 'CPU Load', value: cpuUtilPct, unit: '%', secondary: cpuCores, secondaryUnit: 'vCPU', status: 'NOMINAL' },
        { label: 'RAM Live', value: ramUsedPct, unit: '%', secondary: rt?.usedMemGb ?? 0.7, secondaryUnit: 'GB', status: 'OPTIMAL' },
        { label: 'Moduły', value: activeModPct, unit: '%', secondary: state.wallet.activeModulesCount, secondaryUnit: 'ACTIVE', status: 'ONLINE' },
        { label: 'Delta-9', value: d9Pct, unit: '%', secondary: state.delta9.tables.length, secondaryUnit: 'tablic', status: 'ENCRYPTED' },
        { label: 'Blueprint', value: bpPct, unit: '%', secondary: state.blueprint.nodes.length, secondaryUnit: 'węzłów', status: 'VERIFIED' },
      ],
    };
  }

  if (kind === 'agents') {
    const agents = state.customAiAgents || [];
    const activeCount = agents.filter((a) => a.active).length;
    const subagentEnabled = Boolean(
      state.autonomousDuplexEnabled || state.linuxJediDirectives?.bridgeAll?.active
    );
    if (agents.length > 0) {
      return {
        title: `Agenci AI & Subagent Linux_Jedi (${activeCount}/${agents.length} aktywnych)`,
        subtitle: `Subagent: ${subagentEnabled ? 'ON' : 'PAUZA'} · Model: ${state.activeModel} · Dostęp ROOT UID=0`,
        kind: 'ai_agents',
        visualStyle: visualStyle || 'donut',
        points: agents.slice(0, 7).map((a) => ({
          label: a.name.slice(0, 14),
          value: a.active ? Math.min(100, Math.max(40, Math.round((a.authorityRank || 800) / 10))) : 20,
          unit: '%',
          secondary: a.authorityRank || 800,
          secondaryUnit: a.rootAccess ? 'UID=0' : 'STD',
          status: a.active ? 'ONLINE' : 'OVERRIDE',
        })),
      };
    }
    return {
      title: 'Rdzeń Suwerenny — Slot Agentów AI & Subagent',
      subtitle: `0 aktywnych AI · Subagent Linux_Jedi: ${subagentEnabled ? 'ON' : 'PAUZA'} · Tryb Ring-0 Direct`,
      kind: 'ai_agents',
      visualStyle: visualStyle || 'donut',
      points: [
        { label: 'Kernel Ring-0', value: 100, unit: '%', secondary: 0, secondaryUnit: 'UID=0', status: 'ONLINE' },
        { label: 'Subagent', value: subagentEnabled ? 96 : 15, unit: '%', secondary: state.linuxJediDirectives?.rootTerminalLog?.length ?? 0, secondaryUnit: 'cmd', status: subagentEnabled ? 'ACTIVE' : 'OVERRIDE' },
        { label: 'Terminal NLRCI', value: 100, unit: '%', secondary: 1, secondaryUnit: 'live', status: 'NOMINAL' },
        { label: 'Sloty AI', value: 25, unit: '%', secondary: 0, secondaryUnit: 'agentów', status: 'STANDBY' },
      ],
    };
  }

  if (kind === 'terminal') {
    const entries = (state.linuxJediDirectives?.rootTerminalLog || []).slice(-7);
    const totalCount = state.linuxJediDirectives?.rootTerminalLog?.length || 0;
    if (entries.length >= 2) {
      return {
        title: `Terminal ROOT (NLRCI-v1) — Latencja Ostatnich ${entries.length} Komend`,
        subtitle: `Łącznie wykonano: ${totalCount} poleceń · Synchronizacja Czat ⇄ GUI 1:1 · Wayland Active`,
        kind: 'terminal_activity',
        visualStyle: visualStyle || 'trend',
        points: entries.map((e, i) => ({
          label: (e.command || `cmd-${i + 1}`).replace(/^\//, '').slice(0, 12),
          value: Math.max(1, Number((e.latencyMs ?? 4.2).toFixed(1))),
          unit: 'ms',
          secondary: e.exitCode ?? 0,
          secondaryUnit: e.source.toUpperCase(),
          status: (e.exitCode ?? 0) === 0 ? 'OK' : 'SHUTDOWN',
        })),
      };
    }
    const rt = state.realTelemetry;
    const l1 = Number(((rt?.loadAvg?.[0] ?? 0.14) * 100).toFixed(1));
    const l5 = Number(((rt?.loadAvg?.[1] ?? 0.12) * 100).toFixed(1));
    const l15 = Number(((rt?.loadAvg?.[2] ?? 0.1) * 100).toFixed(1));
    return {
      title: 'Terminal ROOT & Obciążenie Systemu (/proc/loadavg)',
      subtitle: `Host: ${rt?.hostname || 'linux-jedi'} · Uptime: ${Math.round((rt?.osUptimeSec ?? 120) / 60)} min · NLRCI-v1 Ready`,
      kind: 'terminal_activity',
      visualStyle: visualStyle || 'trend',
      points: [
        { label: 'Load 1m', value: l1, unit: '%', secondary: rt?.cpuCores || 4, secondaryUnit: 'vCPU', status: 'NOMINAL' },
        { label: 'Load 5m', value: l5, unit: '%', secondary: rt?.totalMemGb || 4, secondaryUnit: 'GB', status: 'NOMINAL' },
        { label: 'Load 15m', value: l15, unit: '%', secondary: totalCount, secondaryUnit: 'cmd', status: 'NOMINAL' },
        { label: 'NLRCI Sync', value: 99.4, unit: '%', secondary: 1, secondaryUnit: 'ms', status: 'ONLINE' },
      ],
    };
  }

  if (kind === 'modules') {
    const groups = new Map<string, { total: number; active: number }>();
    for (const m of state.modules) {
      const cat = (m.category || 'Core').slice(0, 12);
      const cur = groups.get(cat) || { total: 0, active: 0 };
      cur.total += 1;
      if (m.status === 'ACTIVE') cur.active += 1;
      groups.set(cat, cur);
    }
    const pts = [...groups.entries()].slice(0, 7).map(([cat, stat]) => ({
      label: cat,
      value: stat.active,
      unit: 'akt.',
      secondary: stat.total,
      secondaryUnit: 'mod.',
      status: stat.active === stat.total ? 'ONLINE' : 'OVERRIDE',
    }));
    return {
      title: `Macierz Modułów (${state.wallet.activeModulesCount}/${state.modules.length} ACTIVE)`,
      subtitle: `Wersja: ${state.uiDesign.modulesVisualVersion} · Układ: ${state.uiDesign.moduleLayout} · Sync #${state.uiDesign.syncRevision}`,
      kind: 'modules_health',
      visualStyle: visualStyle || 'donut',
      points: pts.length > 0 ? pts : [{ label: 'Core', value: state.wallet.activeModulesCount, unit: 'akt.', status: 'ONLINE' }],
    };
  }

  if (kind === 'delta9') {
    return {
      title: `Projekt Delta-9 (${state.delta9.schemaVersion}) — Szyfrowane Tablice Analityczne`,
      subtitle: `Migawka: ${state.delta9.persistenceFileSizeKb.toFixed(1)} KB · Integralność: ${state.delta9.integrityPct}% · ${state.delta9.encryptionProtocol}`,
      kind: 'delta9_tables',
      visualStyle: visualStyle || 'bars',
      points: state.delta9.tables.map((t) => ({
        label: t.tableName.replace(/^delta9_/, ''),
        value: t.rowCount,
        unit: 'rek.',
        status: t.ring0Consistency,
      })),
    };
  }

  if (kind === 'biodomes') {
    return {
      title: 'Ekosystem Biokopuł — Produkcja Tlenu O₂',
      subtitle: `${state.fleetBiodomes.length} aktywnych biokopuł · Ciśnienie i obieg hydrologiczny nominalny`,
      kind: 'oxygen_biodomes',
      visualStyle: visualStyle || 'trend',
      points: state.fleetBiodomes.map((b) => ({
        label: b.domeId,
        value: Number(b.o2KgDay.toFixed(1)),
        unit: 'kg/d',
        secondary: b.humidityPct,
        secondaryUnit: '% RH',
        status: b.status,
      })),
    };
  }

  // Default: fleet reactor power
  return {
    title: `Flota (${state.fleetShips.length} jednostek) — Moc Reaktorów Plazmowych`,
    subtitle: `Moc łączna: ${state.fleetContract.totalFleetPowerMw.toFixed(1)} MW · Ring-0 Fleet Mesh`,
    kind: 'reactor_power',
    visualStyle: visualStyle || 'bars',
    points: state.fleetShips.slice(0, 7).map((s) => ({
      label: s.shipId,
      value: Number(s.reactorPowerMw.toFixed(1)),
      unit: 'MW',
      secondary: Number(s.hullIntegrityPct.toFixed(0)),
      secondaryUnit: '%',
      status: s.status,
    })),
  };
}

export interface LiveChartPresetItem {
  key: InlineChartBuildKind;
  label: string;
  chart: InlineTelemetryChart;
}

export function buildAllLiveChartPresetsFromState(state: OmegaSystemState): LiveChartPresetItem[] {
  const presets: Array<{ key: InlineChartBuildKind; label: string }> = [
    { key: 'resources', label: 'Zasoby' },
    { key: 'agents', label: 'Agenci AI' },
    { key: 'terminal', label: 'Terminal' },
    { key: 'modules', label: 'Moduły' },
    { key: 'fleet', label: 'Flota' },
    { key: 'delta9', label: 'Delta-9' },
  ];
  return presets.map((p) => ({
    key: p.key,
    label: p.label,
    chart: buildLiveInlineChartFromState(p.key, state),
  }));
}

/**
 * Removes exact/semantic duplicates and guarantees every interactive action
 * carries a unique `id` within its message so React list keys never collide.
 */
export function deduplicateChatInteractiveActions(
  items: ChatInteractiveAction[]
): ChatInteractiveAction[] {
  const sanitized = sanitizeChatInteractiveActions(items);
  const seenSignatures = new Set<string>();
  const seenIds = new Set<string>();
  const result: ChatInteractiveAction[] = [];

  for (let i = 0; i < sanitized.length; i++) {
    const item = sanitized[i];
    const signature = [
      item.label.trim().toLowerCase(),
      (item.kind || '').toLowerCase(),
      (item.payload || '').trim().toLowerCase(),
      (item.actionType || '').toLowerCase(),
      (item.targetShipId || '').trim().toLowerCase(),
    ].join('|');

    if (seenSignatures.has(signature)) continue;
    seenSignatures.add(signature);

    const baseId = (item.id || `ai-act-${i + 1}`).trim() || `ai-act-${i + 1}`;
    let uniqueId = baseId;
    let suffix = 2;
    while (seenIds.has(uniqueId)) {
      uniqueId = `${baseId}-${suffix}`;
      suffix += 1;
    }
    seenIds.add(uniqueId);
    result.push(uniqueId === item.id ? item : { ...item, id: uniqueId });
  }

  return result;
}

/**
 * Removes exact/semantic duplicate progress bars and guarantees every bar
 * carries a unique `id` within its message so React list keys never collide.
 */
export function deduplicateChatProgressBars(
  items: ChatProgressBarItem[]
): ChatProgressBarItem[] {
  const seenSignatures = new Set<string>();
  const seenIds = new Set<string>();
  const result: ChatProgressBarItem[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item || !item.label?.trim()) continue;
    const signature = [
      item.label.trim().toLowerCase(),
      String(item.percent),
      (item.statusLabel || '').trim().toLowerCase(),
      (item.commandPrompt || '').trim().toLowerCase(),
    ].join('|');

    if (seenSignatures.has(signature)) continue;
    seenSignatures.add(signature);

    const baseId = (item.id || `ai-prog-${i + 1}-${item.percent}`).trim() || `ai-prog-${i + 1}-${item.percent}`;
    let uniqueId = baseId;
    let suffix = 2;
    while (seenIds.has(uniqueId)) {
      uniqueId = `${baseId}-${suffix}`;
      suffix += 1;
    }
    seenIds.add(uniqueId);
    result.push(uniqueId === item.id ? item : { ...item, id: uniqueId });
  }

  return result;
}

function chartBuildKindFromInlineKind(kind?: InlineTelemetryChart['kind']): InlineChartBuildKind | undefined {
  switch (kind) {
    case 'system_resources':
      return 'resources';
    case 'ai_agents':
      return 'agents';
    case 'terminal_activity':
      return 'terminal';
    case 'modules_health':
      return 'modules';
    case 'delta9_tables':
      return 'delta9';
    case 'oxygen_biodomes':
      return 'biodomes';
    case 'reactor_power':
      return 'fleet';
    default:
      return undefined;
  }
}

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

type TopicId =
  | 'windows_sandbox'
  | 'terminal_cli'
  | 'agents_ai'
  | 'avatar_profile'
  | 'github_git'
  | 'modules_gui'
  | 'fleet_ops'
  | 'delta9_db'
  | 'blueprint_dag'
  | 'stats_telemetry'
  | 'casual';

function classifyConversationTopic(userMsgRaw: string, replyRaw: string): {
  primary: TopicId;
  wantsExplicitTelemetry: boolean;
  wantsProgressReport: boolean;
} {
  const u = (userMsgRaw || '').toLowerCase();
  const r = (replyRaw || '').toLowerCase();
  const score = (re: RegExp): number => (re.test(u) ? 3 : 0) + (re.test(r) ? 1 : 0);

  const scores: Array<{ id: TopicId; val: number }> = [
    {
      id: 'windows_sandbox',
      val: score(/(?:windows|nt-linux|gvisor|piaskownic|ml-kem|dilithium)/i),
    },
    {
      id: 'terminal_cli',
      val: score(/(?:terminal|\/root|nlrci|bash|shell|wayland|uname|komend\w*\s+root|log[iy]?\s+terminal)/i),
    },
    {
      id: 'agents_ai',
      val: score(/(?:agent\w*(?:\s+ai)?|subagent|linux_jedi|dodaj\s+ai|model\w*\s+ai|ollama|gemini|pauz|persona)/i),
    },
    {
      id: 'avatar_profile',
      val: score(/(?:awatar|avatar|m[oó]j\s+profil|profil\w*\s+operator)/i),
    },
    {
      id: 'github_git',
      val: score(/(?:github|origin\/main|commit|branch|repozytor|pull\s*request|rush47)/i),
    },
    {
      id: 'modules_gui',
      val: score(/(?:modu[łl]|gui|design|motyw|wygl[ąa]d|tabela|siatka|przebuduj|kokpit)/i),
    },
    {
      id: 'fleet_ops',
      val: score(/(?:flot|statek|statk|reaktor|mw\b|hel-?3|biokopu[łl]|biosfer|jowisz|europa|omnikey)/i),
    },
    {
      id: 'delta9_db',
      val: score(/(?:delta-?9|baz[aęy]\s+danych|migrac|tablic|persystenc|wal\b)/i),
    },
    {
      id: 'blueprint_dag',
      val: score(/(?:blueprint|zale[żz]no[śs]c|graf\s+ue5|w[ęe]z[łl])/i),
    },
    {
      id: 'stats_telemetry',
      val: score(/(?:wykres|chart|statystyk|telemetr|cpu|ram\b|tpu|obci[ąa][żz]en|raport)/i),
    },
  ];

  scores.sort((a, b) => b.val - a.val);
  const top = scores[0];
  const primary: TopicId = top && top.val >= 2 ? top.id : 'casual';

  const wantsExplicitTelemetry =
    /(?:wykres|chart|statystyk|telemetr|metryk|raport|cpu|ram|tpu|wydajno|piaskownic|reaktor|tablic|agent)/i.test(
      `${u}\n${r}`
    );
  const wantsProgressReport =
    /(?:wdro[żz]|zainstal|migrac|synchroniz|przebud|audyt|zabezpiecz|piaskownic|delta-?9|raport|statystyk)/i.test(
      `${u}\n${r}`
    );

  return { primary, wantsExplicitTelemetry, wantsProgressReport };
}

/**
 * Guarantees AI replies attach fresh, non-repetitive interactive widgets tailored
 * to the actual conversation topic and recent history (rotating charts, actions,
 * progress bars, and quick replies instead of repeating static fallbacks).
 */
export function enrichAiReplyWithInteractiveWidgets(params: {
  rawReply: string;
  userMessage: string;
  state: OmegaSystemState;
  existingActions?: ChatInteractiveAction[];
  existingProgressBars?: ChatProgressBarItem[];
  existingQuickReplies?: string[];
  existingChart?: InlineTelemetryChart;
  recentMessages?: ChatHistorySnippet[];
  turnSeed?: number;
}): {
  text: string;
  interactiveActions: ChatInteractiveAction[];
  progressBars: ChatProgressBarItem[];
  quickReplies: string[];
  inlineChart?: InlineTelemetryChart;
} {
  const parsed = parseAiInteractiveDirectives(params.rawReply);
  const st = params.state;
  const recentAiMsgs = (params.recentMessages || [])
    .filter((m) => m && m.role !== 'operator')
    .slice(-3);

  const lastAiMsg = recentAiMsgs[recentAiMsgs.length - 1];
  const lastChartBuildKind = chartBuildKindFromInlineKind(lastAiMsg?.inlineChart?.kind);
  const recentChartBuildKinds = new Set(
    recentAiMsgs
      .map((m) => chartBuildKindFromInlineKind(m.inlineChart?.kind))
      .filter((k): k is InlineChartBuildKind => Boolean(k))
  );
  const lastChartStyle = lastAiMsg?.inlineChart?.visualStyle;
  const recentActionKeys = new Set(
    recentAiMsgs
      .slice(-2)
      .flatMap((m) => m.interactiveActions || [])
      .map((a) => `${a.label.trim().toLowerCase()}|${(a.payload || a.actionType || '').toLowerCase()}`)
  );
  const recentBarLabels = new Set(
    recentAiMsgs
      .slice(-2)
      .flatMap((m) => m.progressBars || [])
      .map((b) => b.label.trim().toLowerCase())
  );
  const recentQuickReplies = new Set(
    recentAiMsgs
      .slice(-3)
      .flatMap((m) => m.quickReplies || [])
      .map((q) => q.trim().toLowerCase())
  );

  const topicInfo = classifyConversationTopic(params.userMessage, parsed.cleanedText);
  const seed =
    typeof params.turnSeed === 'number'
      ? Math.abs(params.turnSeed)
      : stableHash(`${params.userMessage}|${parsed.cleanedText.slice(0, 120)}|${st.revision}`);

  const actions: ChatInteractiveAction[] = deduplicateChatInteractiveActions([
    ...(params.existingActions || []),
    ...parsed.interactiveActions,
  ]);
  const progressBars: ChatProgressBarItem[] = deduplicateChatProgressBars([
    ...(params.existingProgressBars || []),
    ...parsed.progressBars,
  ]);
  const quickReplies: string[] = [];
  for (const qr of [...(params.existingQuickReplies || []), ...parsed.quickReplies]) {
    const trimmed = (qr || '').trim();
    if (trimmed && !quickReplies.some((q) => q.toLowerCase() === trimmed.toLowerCase())) {
      quickReplies.push(trimmed);
    }
  }

  // Pick chart kind (if requested or topic warrants live telemetry), rotating away from recent messages' charts
  let inlineChart: InlineTelemetryChart | undefined = params.existingChart;
  if (!inlineChart && parsed.requestedChartKind) {
    const styleRotation: Array<'bars' | 'trend' | 'donut'> = ['bars', 'trend', 'donut'];
    const altStyle =
      lastChartBuildKind === parsed.requestedChartKind || recentChartBuildKinds.has(parsed.requestedChartKind)
        ? styleRotation[(styleRotation.indexOf(lastChartStyle || 'bars') + 1) % styleRotation.length]
        : undefined;
    inlineChart = buildLiveInlineChartFromState(parsed.requestedChartKind, st, altStyle);
  } else if (!inlineChart && topicInfo.wantsExplicitTelemetry) {
    const candidateChartKindsByTopic: Record<TopicId, InlineChartBuildKind[]> = {
      windows_sandbox: ['resources', 'terminal', 'modules', 'agents'],
      terminal_cli: ['terminal', 'resources', 'agents', 'modules'],
      agents_ai: ['agents', 'terminal', 'resources', 'modules'],
      avatar_profile: ['agents', 'resources', 'terminal'],
      github_git: ['terminal', 'modules', 'resources'],
      modules_gui: ['modules', 'resources', 'delta9', 'terminal'],
      fleet_ops: ['fleet', 'biodomes', 'resources'],
      delta9_db: ['delta9', 'modules', 'resources'],
      blueprint_dag: ['modules', 'delta9', 'resources'],
      stats_telemetry: ['resources', 'terminal', 'agents', 'fleet', 'delta9', 'modules'],
      casual: ['agents', 'terminal', 'resources'],
    };
    const pool = candidateChartKindsByTopic[topicInfo.primary] || ['resources', 'terminal', 'agents'];
    const nonRepeatingKind =
      pool.find((k) => !recentChartBuildKinds.has(k)) ||
      pool.find((k) => k !== lastChartBuildKind) ||
      pool[seed % pool.length];
    const styles: Array<'bars' | 'trend' | 'donut'> = ['bars', 'trend', 'donut'];
    const variedStyle =
      recentChartBuildKinds.has(nonRepeatingKind)
        ? styles[(styles.indexOf(lastChartStyle || 'bars') + 1 + (seed % 2)) % styles.length]
        : undefined;
    inlineChart = buildLiveInlineChartFromState(nonRepeatingKind, st, variedStyle);
  }

  // Synthesize context-aware, non-repetitive action pools
  const pushPoolActions = (pool: ChatInteractiveAction[], maxTotal: number) => {
    const fresh = pool.filter(
      (a) => !recentActionKeys.has(`${a.label.trim().toLowerCase()}|${(a.payload || a.actionType || '').toLowerCase()}`)
    );
    const ordered = [...fresh, ...pool.filter((a) => !fresh.includes(a))];
    for (const act of ordered) {
      if (actions.length >= maxTotal) break;
      const exists = actions.some(
        (existing) => existing.label.toLowerCase() === act.label.toLowerCase() || existing.id === act.id
      );
      if (!exists) {
        actions.push(act);
      }
    }
  };

  if (actions.length < 3) {
    const topicPools: Record<TopicId, ChatInteractiveAction[]> = {
      windows_sandbox: [
        { id: 'ctx-open-linux', label: 'Otwórz NT-Linux Sandbox', kind: 'tab', payload: 'linux_ai', actionType: 'fleet_sync', tone: 'cyan' },
        { id: 'ctx-tpu-boost', label: 'Optymalizuj 240× TPU v5p', kind: 'fleet', actionType: 'tpu_boost_sync', tone: 'emerald' },
        { id: 'ctx-term-uname', label: 'Terminal: uname -a', kind: 'terminal', payload: 'uname -a', actionType: 'fleet_sync', tone: 'emerald' },
        { id: 'ctx-sync-now', label: 'Synchronizuj Globalnie', kind: 'sync', payload: 'operator_manual_sync', actionType: 'fleet_sync', tone: 'emerald' },
        { id: 'ctx-chart-term', label: 'Wykres Terminala ROOT', kind: 'prompt', payload: 'Pokaż wykres aktywności terminala ROOT', actionType: 'render_chart', tone: 'cyan' },
      ],
      terminal_cli: [
        { id: 'ctx-term-ps', label: 'Terminal: procesy (ps)', kind: 'terminal', payload: 'ps aux | head -n 8', actionType: 'fleet_sync', tone: 'emerald' },
        { id: 'ctx-term-uptime', label: 'Terminal: uptime & load', kind: 'terminal', payload: 'uptime && free -m', actionType: 'fleet_sync', tone: 'cyan' },
        { id: 'ctx-term-id', label: 'Terminal: root id', kind: 'terminal', payload: '/root id', actionType: 'fleet_sync', tone: 'amber' },
        { id: 'ctx-open-term', label: 'Pełne Okno Terminala', kind: 'tab', payload: 'terminal', actionType: 'fleet_sync', tone: 'cyan' },
      ],
      agents_ai: [
        { id: 'ctx-chart-agents', label: 'Wykres Agentów AI', kind: 'prompt', payload: 'Pokaż wykres i status wszystkich agentów AI', actionType: 'render_chart', tone: 'cyan' },
        { id: 'ctx-subagent-status', label: 'Audyt Subagenta Linux_Jedi', kind: 'prompt', payload: 'Pokaż szczegółowy status subagenta Linux_Jedi i uprawnień', actionType: 'fleet_sync', tone: 'emerald' },
        { id: 'ctx-term-agents', label: 'Sprawdź modele lokalne', kind: 'prompt', payload: 'Sprawdź dostępność modeli lokalnych i OpenRouter', actionType: 'fleet_sync', tone: 'amber' },
        { id: 'ctx-sync-agents', label: 'Synchronizuj Agenty AI', kind: 'sync', payload: 'operator_manual_sync', actionType: 'fleet_sync', tone: 'cyan' },
      ],
      avatar_profile: [
        { id: 'ctx-prof-stats', label: 'Wykres Zasobów Operatora', kind: 'prompt', payload: 'Pokaż wykres zasobów hosta i profil operatora', actionType: 'render_chart', tone: 'cyan' },
        { id: 'ctx-prof-theme', label: 'Motyw Obsidian Mono', kind: 'theme', payload: 'obsidian_mono', actionType: 'fleet_sync', tone: 'emerald' },
        { id: 'ctx-prof-emerald', label: 'Motyw Szmaragdowy', kind: 'theme', payload: 'cyber_emerald', actionType: 'fleet_sync', tone: 'cyan' },
      ],
      github_git: [
        { id: 'ctx-gh-status', label: 'Status Repo GitHub', kind: 'prompt', payload: 'Sprawdź status repozytorium GitHub i ostatnie commity', actionType: 'remote_github_sync', tone: 'cyan' },
        { id: 'ctx-gh-sync', label: 'Synchronizuj origin/main', kind: 'fleet', actionType: 'remote_github_sync', tone: 'emerald' },
        { id: 'ctx-gh-term', label: 'Git log w Terminalu', kind: 'terminal', payload: 'git log -n 5 --oneline', actionType: 'fleet_sync', tone: 'amber' },
      ],
      modules_gui: [
        { id: 'ctx-open-modules', label: `Otwórz ${st.modules.length} Modułów`, kind: 'tab', payload: 'modules', actionType: 'fleet_sync', tone: 'cyan' },
        { id: 'ctx-modules-table', label: 'Widok Tabeli Modułów', kind: 'layout', payload: 'table', actionType: 'fleet_sync', tone: 'emerald' },
        { id: 'ctx-theme-amber', label: 'Motyw Taktyczny Bursztyn', kind: 'theme', payload: 'tactical_amber', actionType: 'fleet_sync', tone: 'amber' },
        { id: 'ctx-theme-cobalt', label: 'Motyw Kwantowy Kobalt', kind: 'theme', payload: 'quantum_cobalt', actionType: 'fleet_sync', tone: 'cyan' },
        { id: 'ctx-chart-modules', label: 'Wykres Zdrowia Modułów', kind: 'prompt', payload: 'Pokaż wykres podziału modułów według kategorii', actionType: 'render_chart', tone: 'emerald' },
      ],
      fleet_ops: [
        { id: 'ctx-open-fleet', label: `Otwórz Flotę (${st.fleetShips.length})`, kind: 'tab', payload: 'space_fleet', actionType: 'fleet_sync', tone: 'cyan' },
        { id: 'ctx-fleet-opt', label: 'Optymalizuj Reaktory', kind: 'fleet', actionType: 'optimize', tone: 'emerald' },
        { id: 'ctx-fleet-chart', label: 'Wykres Mocy Floty', kind: 'fleet', actionType: 'render_chart', tone: 'cyan' },
        { id: 'ctx-biodome-chart', label: 'Wykres Biokopuł O₂', kind: 'chart', payload: 'biodomes', actionType: 'render_chart', tone: 'emerald' },
      ],
      delta9_db: [
        { id: 'ctx-d9-chart', label: 'Wykres Tablic Delta-9', kind: 'chart', payload: 'delta9', actionType: 'render_chart', tone: 'emerald' },
        { id: 'ctx-d9-audit', label: 'Audyt Spójności WAL', kind: 'fleet', actionType: 'remote_audit_db', tone: 'cyan' },
        { id: 'ctx-d9-sync', label: 'Zapisz Migawkę Sync', kind: 'sync', payload: 'operator_manual_sync', actionType: 'fleet_sync', tone: 'amber' },
      ],
      blueprint_dag: [
        { id: 'ctx-open-blueprint', label: 'Otwórz Graf Blueprint', kind: 'tab', payload: 'blueprint', actionType: 'fleet_sync', tone: 'cyan' },
        { id: 'ctx-bp-scan', label: 'Skanuj Zależności', kind: 'prompt', payload: 'Przeskanuj zależności Blueprint i pokaż podsumowanie', actionType: 'fleet_sync', tone: 'emerald' },
        { id: 'ctx-bp-chart', label: 'Wykres Węzłów & Zasobów', kind: 'chart', payload: 'resources', actionType: 'render_chart', tone: 'cyan' },
      ],
      stats_telemetry: [
        { id: 'ctx-st-res', label: 'Telemetria CPU/RAM Live', kind: 'chart', payload: 'resources', actionType: 'render_chart', tone: 'cyan' },
        { id: 'ctx-st-term', label: 'Wykres Terminala ROOT', kind: 'chart', payload: 'terminal', actionType: 'render_chart', tone: 'emerald' },
        { id: 'ctx-st-agents', label: 'Wykres Agentów AI', kind: 'chart', payload: 'agents', actionType: 'render_chart', tone: 'amber' },
        { id: 'ctx-st-fleet', label: 'Wykres Mocy Floty', kind: 'fleet', actionType: 'render_chart', tone: 'cyan' },
      ],
      casual: [
        { id: 'ctx-cas-term', label: 'Sprawdź Terminal ROOT', kind: 'terminal', payload: 'uptime', actionType: 'fleet_sync', tone: 'cyan' },
        { id: 'ctx-cas-agents', label: 'Pokaż Wykres Agentów AI', kind: 'chart', payload: 'agents', actionType: 'render_chart', tone: 'emerald' },
        { id: 'ctx-cas-sync', label: 'Synchronizuj Kokpit', kind: 'sync', payload: 'operator_manual_sync', actionType: 'fleet_sync', tone: 'cyan' },
        { id: 'ctx-cas-res', label: 'Telemetria Zasobów', kind: 'chart', payload: 'resources', actionType: 'render_chart', tone: 'amber' },
      ],
    };

    const targetMax = topicInfo.primary === 'casual' && actions.length === 0 ? 2 : 3;
    pushPoolActions(topicPools[topicInfo.primary], targetMax);
  }

  // Synthesize diverse, non-repeating progress bars ONLY for genuine operational/telemetry reports
  if (
    progressBars.length === 0 &&
    (topicInfo.wantsProgressReport || Boolean(parsed.requestedChartKind)) &&
    topicInfo.primary !== 'casual'
  ) {
    const rt = st.realTelemetry;
    const cpuCores = rt?.cpuCores || 8;
    const load1m = rt?.loadAvg?.[0] ?? 0.14;
    const cpuPct = Math.min(100, Math.max(5, Math.round((load1m / Math.max(1, cpuCores)) * 100)));
    const ramPct = rt && rt.totalMemGb > 0 ? Math.round((rt.usedMemGb / rt.totalMemGb) * 100) : 22;
    const activeModPct = Math.round((st.wallet.activeModulesCount / Math.max(1, st.modules.length)) * 100);
    const activeAgentsCount = st.customAiAgents.filter((a) => a.active).length;
    const termCount = st.linuxJediDirectives?.rootTerminalLog?.length ?? 0;

    const barCatalogByTopic: Record<string, ChatProgressBarItem[]> = {
      windows_sandbox: [
        {
          id: `live-bar-modules-${st.revision}`,
          label: `Macierz Modułów (${st.wallet.activeModulesCount}/${st.modules.length} ACTIVE)`,
          percent: activeModPct,
          statusLabel: st.uiDesign.modulesVisualVersion,
          tone: 'emerald',
          commandPrompt: 'Otwórz zakładkę moduły i pokaż status usług',
        },
        {
          id: `live-bar-sandbox-${st.revision}`,
          label: 'Izolacja NT-Linux gVisor · ML-KEM-1024 + Dilithium-5',
          percent: 100,
          statusLabel: 'SECURED RING-0',
          tone: 'cyan',
          commandPrompt: 'Uruchom audyt bezpieczeństwa jądra NT-Linux i pokaż statystyki',
        },
        {
          id: `live-bar-delta9-${st.revision}`,
          label: `Projekt Delta-9 (${st.delta9.schemaVersion}) · Spójność WAL`,
          percent: st.delta9.integrityPct,
          statusLabel: `${st.delta9.persistenceFileSizeKb.toFixed(1)} KB`,
          tone: 'emerald',
        },
      ],
      terminal: [
        {
          id: `live-bar-term-${seed}`,
          label: `Terminal ROOT (NLRCI-v1 · ${termCount} komend w dzienniku)`,
          percent: 100,
          statusLabel: 'SYNC 1:1',
          tone: 'emerald',
          commandPrompt: '/root uname -a',
        },
        {
          id: `live-bar-cpu-${seed}`,
          label: `Obciążenie CPU Hosta (${cpuCores} vCPU · load ${load1m.toFixed(2)})`,
          percent: cpuPct,
          statusLabel: 'LIVE /proc',
          tone: cpuPct > 80 ? 'amber' : 'cyan',
        },
        {
          id: `live-bar-ram-${seed}`,
          label: `Pamięć RAM (${rt?.usedMemGb ?? 0.7}/${rt?.totalMemGb ?? 4} GB)`,
          percent: ramPct,
          statusLabel: 'OPTIMAL',
          tone: 'cyan',
        },
      ],
      agents: [
        {
          id: `live-bar-agents-${seed}`,
          label: `Aktywne Jednostki AI (${activeAgentsCount}/${st.customAiAgents.length})`,
          percent: st.customAiAgents.length > 0 ? Math.round((activeAgentsCount / st.customAiAgents.length) * 100) : 100,
          statusLabel: stateLabelForSubagent(st),
          tone: 'emerald',
          commandPrompt: 'Pokaż wykres i status agentów AI',
        },
        {
          id: `live-bar-subagent-${seed}`,
          label: 'Subagent System Linux_Jedi (Bridge 10.240.0.101)',
          percent: st.autonomousDuplexEnabled || st.linuxJediDirectives?.bridgeAll?.active ? 100 : 30,
          statusLabel:
            st.autonomousDuplexEnabled || st.linuxJediDirectives?.bridgeAll?.active ? 'AUTOPILOT ON' : 'PAUZA',
          tone:
            st.autonomousDuplexEnabled || st.linuxJediDirectives?.bridgeAll?.active ? 'cyan' : 'amber',
        },
      ],
      delta9: [
        {
          id: `live-bar-d9-${seed}`,
          label: `Projekt Delta-9 (${st.delta9.schemaVersion}) · ${st.delta9.tables.length} tablic`,
          percent: st.delta9.integrityPct,
          statusLabel: `${st.delta9.persistenceFileSizeKb.toFixed(1)} KB`,
          tone: 'emerald',
          commandPrompt: 'Pokaż wykres tablic Projektu Delta-9',
        },
        {
          id: `live-bar-bp-${seed}`,
          label: `Graf Zależności Blueprint (${st.blueprint.nodes.length} węzłów)`,
          percent: st.blueprint.systemHealthPct,
          statusLabel: 'ZERO-LATENCY',
          tone: 'cyan',
        },
      ],
      fleet: [
        {
          id: `live-bar-fleet-${seed}`,
          label: `Reaktory Floty (${st.fleetShips.length} jednostek · ${st.fleetContract.totalFleetPowerMw.toFixed(0)} MW)`,
          percent: 100,
          statusLabel: 'RING-0 MESH',
          tone: 'cyan',
          commandPrompt: 'Pokaż wykres mocy reaktorów całej floty',
        },
        {
          id: `live-bar-o2-${seed}`,
          label: `Biokopuły Ekosystem (${st.fleetBiodomes.length} jednostek O₂)`,
          percent: 98,
          statusLabel: 'NOMINAL',
          tone: 'emerald',
        },
      ],
    };

    const chosenPool =
      topicInfo.primary === 'windows_sandbox'
        ? barCatalogByTopic.windows_sandbox
        : topicInfo.primary === 'terminal_cli'
        ? barCatalogByTopic.terminal
        : topicInfo.primary === 'agents_ai'
        ? barCatalogByTopic.agents
        : topicInfo.primary === 'delta9_db'
        ? barCatalogByTopic.delta9
        : topicInfo.primary === 'fleet_ops'
        ? barCatalogByTopic.fleet
        : [
            ...barCatalogByTopic.terminal.slice(0, 1),
            ...barCatalogByTopic.agents.slice(0, 1),
            ...barCatalogByTopic.delta9.slice(0, 1),
          ];

    const nonRepeatedBars = chosenPool.filter((b) => !recentBarLabels.has(b.label.trim().toLowerCase()));
    const finalBars = nonRepeatedBars.length >= 2 ? nonRepeatedBars : chosenPool;
    progressBars.push(...finalBars.slice(0, 3));
  }

  // Synthesize fresh, rotated quick-reply follow-ups that avoid repeating recent turns
  if (quickReplies.length < 2) {
    const quickPools: Record<TopicId, string[]> = {
      windows_sandbox: [
        'Uruchom test wydajności piaskownicy NT-Linux gVisor',
        'Pokaż wykres mocy reaktorów całej floty Omega_OS',
        'Przełącz motyw GUI na kwantowy kobalt',
        'Pokaż ostatnie polecenia z Terminala ROOT',
      ],
      terminal_cli: [
        'Wykonaj /root uname -a && uptime w Terminalu ROOT',
        'Pokaż wykres zasobów CPU i RAM hosta',
        'Sprawdź status aktywnych agentów AI',
        'Wyświetl listę procesów w Terminalu ROOT',
      ],
      agents_ai: [
        'Pokaż wykres aktywności agentów AI i subagenta',
        'Sprawdź czy OpenRouter i lokalne modele działają',
        'Zsynchronizuj uprawnienia agentów AI z Terminalem ROOT',
        'Przełącz widok na statystyki zasobów serwera',
      ],
      avatar_profile: [
        'Pokaż podsumowanie uprawnień ROOT i mojego profilu',
        'Zmień motyw kokpitu na taktyczny bursztyn',
        'Sprawdź logi bezpieczeństwa Ring-0 w Terminalu',
      ],
      github_git: [
        'Sprawdź ostatnie commity i status gałęzi main na GitHubie',
        'Pokaż różnice plików w repozytorium GitHub',
        'Zsynchronizuj zmiany systemu z repozytorium',
      ],
      modules_gui: [
        'Przebuduj wszystkie moduły i przełącz na widok tabeli',
        'Zmień motyw GUI na taktyczny bursztyn',
        'Pokaż aktualne statystyki systemu i Projektu Delta-9',
        'Pokaż wykres zdrowia modułów według kategorii',
      ],
      fleet_ops: [
        'Pokaż wykres produkcji tlenu O₂ w biokopułach',
        'Zoptymalizuj obciążenie reaktorów plazmowych floty',
        'Sprawdź status misji i telemetrię statku OMEGA-1',
      ],
      delta9_db: [
        'Wykonaj migrację bazy Projektu Delta-9 i pokaż tabele',
        'Pokaż statystyki zużycia CPU, RAM i TPU v5p',
        'Sprawdź spójność migawki Delta-9 w Terminalu',
      ],
      blueprint_dag: [
        'Przeskanuj zależności Blueprint i pokaż status węzłów',
        'Pokaż wykres zdrowia modułów i bazy Delta-9',
      ],
      stats_telemetry: [
        'Pokaż wykres aktywności Terminala ROOT',
        'Pokaż wykres zarejestrowanych agentów AI',
        'Pokaż wykres tablic bazy Delta-9',
        'Pokaż wykres mocy reaktorów floty',
      ],
      casual: [
        'Pokaż wykres zasobów CPU i RAM',
        'Pokaż wykres aktywności Terminala ROOT',
        'Pokaż status agentów AI i subagenta',
        'Sprawdź stan repozytorium GitHub i synchronizacji',
      ],
    };

    const pool = quickPools[topicInfo.primary] || quickPools.casual;
    const nonRepeating = pool.filter((q) => !recentQuickReplies.has(q.trim().toLowerCase()));
    const rotated = rotateArray(nonRepeating.length > 0 ? nonRepeating : pool, seed);
    for (const qr of rotated) {
      if (quickReplies.length >= 2) break;
      if (!quickReplies.some((q) => q.toLowerCase() === qr.toLowerCase())) {
        quickReplies.push(qr);
      }
    }
  }

  const fallbackCaption = inlineChart
    ? `Aktualna telemetria na żywo (${inlineChart.title}) oraz dostępne akcje poniżej:`
    : 'Zaktualizowano kontekst operacyjny poniżej:';

  return {
    text: parsed.cleanedText || fallbackCaption,
    interactiveActions: deduplicateChatInteractiveActions(actions).slice(0, 6),
    progressBars: deduplicateChatProgressBars(progressBars).slice(0, 5),
    quickReplies: quickReplies.slice(0, 4),
    inlineChart,
  };
}

function stateLabelForSubagent(st: OmegaSystemState): string {
  return st.autonomousDuplexEnabled || st.linuxJediDirectives?.bridgeAll?.active
    ? 'SUBAGENT ON'
    : 'SUBAGENT PAUZA';
}

function rotateArray<T>(items: T[], offset: number): T[] {
  if (items.length <= 1) return items;
  const n = ((offset % items.length) + items.length) % items.length;
  return [...items.slice(n), ...items.slice(0, n)];
}

export const AI_INTERACTIVE_WIDGET_PROTOCOL_PROMPT =
  `PROTOKÓŁ INTERAKTYWNYCH ELEMENTÓW CZATU (OPCJONALNY — UŻYWAJ TYLKO GDY PASUJE DO ZADANIA!):\n` +
  `W swobodnej rozmowie odpowiadaj całkowicie naturalnie samym tekstem po polsku bez żadnych znaczników i NIE powtarzaj przycisków ani wykresów z poprzednich wiadomości.\n` +
  `Tylko wtedy, gdy Operator prosi o akcję w systemie, podgląd statystyk, wykres lub zmianę w kokpicie, możesz na samym końcu wiadomości (w osobnych liniach) dołączyć wyłącznie pasujące do bieżącego tematu znaczniki:\n` +
  `- Przyciski akcji (1–3 szt.): \`[PRZYCISK: Etykieta | akcja]\`, gdzie DOZWOLONE akcje to wyłącznie: \`terminal:<komenda>\`, \`chart:resources|agents|terminal|modules|fleet|delta9\`, \`tab:cockpit|modules|space_fleet|linux_ai|blueprint|terminal\`, \`theme:cyber_emerald|tactical_amber|quantum_cobalt|obsidian_mono|clinical_light\`, \`layout:table|grid\`, \`sync:now\`, \`fleet:optimize|render_chart|tpu_boost_sync\`, \`module:rebuild_all_visual\` lub \`prompt:<polecenie>\`. NIGDY nie wymyślaj nieistniejących akcji typu \`fleet:call_number\` ani \`fleet:send_message\`.\n` +
  `- Paski postępu/statusu (wyłącznie gdy raportujesz postęp/audyt): \`[POSTĘP: Nazwa operacji | 98% | STATUS | opcjonalna komenda]\`.\n` +
  `- Wykres na żywo (dobierz dokładnie typ do tematu pytania): \`[WYKRES: resources]\`, \`[WYKRES: agents]\`, \`[WYKRES: terminal]\`, \`[WYKRES: modules]\`, \`[WYKRES: fleet]\`, \`[WYKRES: delta9]\` lub \`[WYKRES: biodomes]\`.\n` +
  `- Szybkie odpowiedzi (1–2 szt., unikalne dla bieżącego wątku): \`[ODPOWIEDŹ: Propozycja kolejnego polecenia]\`.\n`;
