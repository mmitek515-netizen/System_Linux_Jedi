import type {
  AriaBackgroundAutomationStatus,
  AriaBackgroundCycleRecord,
  OmegaSystemState,
} from '../core/types';

export type { AriaBackgroundAutomationStatus, AriaBackgroundCycleRecord };

export const DEFAULT_ARIA_BACKGROUND_INTERVAL_MS = 20_000;
export const MIN_ARIA_BACKGROUND_INTERVAL_MS = 5_000;
export const MAX_ARIA_BACKGROUND_INTERVAL_MS = 300_000;

export const DEFAULT_ARIA_PROACTIVE_INTERVAL_MS = 65_000;
export const MIN_ARIA_PROACTIVE_INTERVAL_MS = 15_000;
export const MAX_ARIA_PROACTIVE_INTERVAL_MS = 600_000;

export function clampAriaBackgroundIntervalMs(raw?: number | null): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return DEFAULT_ARIA_BACKGROUND_INTERVAL_MS;
  }
  return Math.max(
    MIN_ARIA_BACKGROUND_INTERVAL_MS,
    Math.min(MAX_ARIA_BACKGROUND_INTERVAL_MS, Math.round(raw))
  );
}

export function clampAriaProactiveIntervalMs(raw?: number | null): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return DEFAULT_ARIA_PROACTIVE_INTERVAL_MS;
  }
  return Math.max(
    MIN_ARIA_PROACTIVE_INTERVAL_MS,
    Math.min(MAX_ARIA_PROACTIVE_INTERVAL_MS, Math.round(raw))
  );
}

export function isAriaBackgroundEnabledInState(state: Pick<OmegaSystemState, 'customAiAgents'>): boolean {
  const aria = state.customAiAgents?.find((a) => a.id === 'aria' || a.name.toLowerCase() === 'aria');
  if (!aria) return false;
  return Boolean(aria.active && aria.backgroundAutonomy);
}

export function summarizeAriaBackgroundCycle(
  state: OmegaSystemState,
  opts: {
    geminiReady: boolean;
    trigger: 'auto_timer' | 'startup' | 'manual';
    cycleNumber: number;
    latencyMs: number;
    timestamp?: string;
  }
): AriaBackgroundCycleRecord {
  const shutdownList = state.omegaCoreCommand?.emergencyShutdownShips || [];
  const fleetRemoved = Boolean(state.removedSubsystems?.fleet);
  const missionsRemoved = Boolean(state.removedSubsystems?.missions);
  const totalShips = fleetRemoved ? 0 : state.fleetShips.length;
  const onlineShips = fleetRemoved
    ? 0
    : state.fleetShips.filter(
        (s) => s.status !== 'DISCONNECTED_ISOLATED' && !shutdownList.includes(s.shipId)
      ).length;
  const fleetMissions = missionsRemoved ? [] : (state.fleetMissions || []);
  const totalMissions = missionsRemoved ? 0 : fleetMissions.length;
  const activeMissions = missionsRemoved
    ? 0
    : fleetMissions.filter((m) => m.status === 'ACTIVE').length;
  const activeModules = state.modules.filter((m) => m.status === 'ACTIVE').length;

  const fleetPart = fleetRemoved ? 'Flota USUNIĘTA (0)' : `Flota ${onlineShips}/${totalShips} online`;
  const missionsPart = missionsRemoved ? 'Misje USUNIĘTE (0)' : `Misje ${activeMissions}/${totalMissions}`;

  const summary =
    `Cykl #${opts.cycleNumber} (${opts.trigger === 'manual' ? 'ręczny' : 'auto'}): ` +
    `${fleetPart} · ${missionsPart} · ` +
    `Moduły ${activeModules}/${state.modules.length} · Model ${state.activeModel} · ` +
    `Gemini ${opts.geminiReady ? 'READY' : 'STANDBY'}`;

  return {
    cycle: opts.cycleNumber,
    timestamp: opts.timestamp || new Date().toISOString(),
    trigger: opts.trigger,
    summary,
    onlineShips,
    totalShips,
    activeMissions,
    totalMissions,
    activeModules,
    geminiReady: opts.geminiReady,
    activeModel: state.activeModel,
    latencyMs: Math.round(opts.latencyMs * 100) / 100,
  };
}

export class AriaBackgroundCoordinator {
  private status: AriaBackgroundAutomationStatus;

  constructor(
    initialEnabled: boolean = true,
    intervalMs: number = DEFAULT_ARIA_BACKGROUND_INTERVAL_MS,
    initialProactiveChatEnabled: boolean = false,
    proactiveIntervalMs: number = DEFAULT_ARIA_PROACTIVE_INTERVAL_MS
  ) {
    const safeInterval = clampAriaBackgroundIntervalMs(intervalMs);
    const safeProactiveInterval = clampAriaProactiveIntervalMs(proactiveIntervalMs);
    this.status = {
      enabled: initialEnabled,
      running: false,
      intervalMs: safeInterval,
      cyclesCompleted: 0,
      lastRunIso: null,
      nextRunIso: initialEnabled ? new Date(Date.now() + safeInterval).toISOString() : null,
      lastActionSummary: initialEnabled
        ? 'Automatyczne działanie w tle dla AI Aria aktywne (oczekiwanie na pierwszy cykl).'
        : 'Automatyczne działanie w tle dla AI Aria wstrzymane.',
      lastHealthOk: true,
      activeMonitors: [
        'Telemetria Host /proc (CPU/RAM/SHA-256)',
        'Bramka MCP /mcp/omega_1 & Live Omega_1',
        'Zdrowie modeli Gemini & Ollama',
        'Autonomiczny Czat Proaktywny AI Aria',
      ],
      recentCycles: [],
      proactiveChatEnabled: initialProactiveChatEnabled,
      proactiveIntervalMs: safeProactiveInterval,
      lastProactiveChatIso: null,
      proactiveChatCount: 0,
    };
  }

  public getStatus(): AriaBackgroundAutomationStatus {
    return {
      ...this.status,
      activeMonitors: [...this.status.activeMonitors],
      recentCycles: this.status.recentCycles.map((c) => ({ ...c })),
    };
  }

  public setEnabled(enabled: boolean, intervalMs?: number): AriaBackgroundAutomationStatus {
    const nextInterval =
      typeof intervalMs === 'number'
        ? clampAriaBackgroundIntervalMs(intervalMs)
        : this.status.intervalMs;
    this.status.enabled = enabled;
    this.status.intervalMs = nextInterval;
    this.status.nextRunIso = enabled ? new Date(Date.now() + nextInterval).toISOString() : null;
    if (!enabled) {
      this.status.running = false;
      this.status.lastActionSummary = 'Automatyczne działanie w tle dla AI Aria wyłączone przez Operatora.';
    } else if (this.status.cyclesCompleted === 0) {
      this.status.lastActionSummary = 'Automatyczne działanie w tle dla AI Aria WŁĄCZONE (gotowe do cyklu).';
    }
    return this.getStatus();
  }

  public setProactiveChatEnabled(enabled: boolean, intervalMs?: number): AriaBackgroundAutomationStatus {
    const nextInterval =
      typeof intervalMs === 'number'
        ? clampAriaProactiveIntervalMs(intervalMs)
        : this.status.proactiveIntervalMs;
    this.status.proactiveChatEnabled = enabled;
    this.status.proactiveIntervalMs = nextInterval;
    return this.getStatus();
  }

  public shouldTriggerProactiveChat(nowMs: number = Date.now()): boolean {
    if (!this.status.enabled || !this.status.proactiveChatEnabled) {
      return false;
    }
    if (!this.status.lastProactiveChatIso) {
      return true;
    }
    const lastMs = Date.parse(this.status.lastProactiveChatIso);
    if (!Number.isFinite(lastMs)) {
      return true;
    }
    return nowMs - lastMs >= this.status.proactiveIntervalMs;
  }

  public recordProactiveChatTurn(nowMs: number = Date.now()): AriaBackgroundAutomationStatus {
    this.status.lastProactiveChatIso = new Date(nowMs).toISOString();
    this.status.proactiveChatCount += 1;
    return this.getStatus();
  }

  public beginCycle(): boolean {
    if (this.status.running) return false;
    this.status.running = true;
    return true;
  }

  public finishCycle(
    state: OmegaSystemState,
    opts: {
      geminiReady: boolean;
      trigger: 'auto_timer' | 'startup' | 'manual';
      latencyMs: number;
      nowMs?: number;
    }
  ): AriaBackgroundCycleRecord {
    const now = typeof opts.nowMs === 'number' ? opts.nowMs : Date.now();
    const cycleNumber = this.status.cyclesCompleted + 1;
    const record = summarizeAriaBackgroundCycle(state, {
      geminiReady: opts.geminiReady,
      trigger: opts.trigger,
      cycleNumber,
      latencyMs: opts.latencyMs,
      timestamp: new Date(now).toISOString(),
    });

    this.status.running = false;
    this.status.cyclesCompleted = cycleNumber;
    this.status.lastRunIso = record.timestamp;
    this.status.nextRunIso = this.status.enabled
      ? new Date(now + this.status.intervalMs).toISOString()
      : null;
    this.status.lastActionSummary = record.summary;
    this.status.lastHealthOk = true;
    if (typeof state.ariaProactiveChatEnabled === 'boolean') {
      this.status.proactiveChatEnabled = state.ariaProactiveChatEnabled;
    }
    this.status.recentCycles = [record, ...this.status.recentCycles].slice(0, 10);
    return record;
  }

  public failCycle(reason: string, nowMs?: number): void {
    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    this.status.running = false;
    this.status.lastRunIso = new Date(now).toISOString();
    this.status.nextRunIso = this.status.enabled
      ? new Date(now + this.status.intervalMs).toISOString()
      : null;
    this.status.lastHealthOk = false;
    this.status.lastActionSummary = `Błąd cyklu w tle Aria: ${reason.slice(0, 160)}`;
  }
}
