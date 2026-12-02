import { useMemo, useState } from 'react';
import {
  Activity,
  Command,
  Cpu,
  GitBranch,
  Globe2,
  Layers,
  Leaf,
  Menu,
  MessageSquare,
  Monitor,
  MousePointerClick,
  Palette,
  RefreshCw,
  Rocket,
  Search,
  Server,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { computeLiveFleetSummary } from '../core/liveFleetSync';
import { resolveActiveAiDisplayName } from '../core/linuxJediDirectives';
import {
  getDefaultActiveProjectVersionId,
  resolveProjectVersionById,
} from '../core/projectVersions';
import type { OmegaSystemState, RemovedSubsystemsState } from '../core/types';
import type { CockpitTab } from './Ring0Header';

export interface VirtualCursorState {
  visible: boolean;
  x: number;
  y: number;
  clicking: boolean;
  label: string;
}

interface ZenithSidebarRailProps {
  state: OmegaSystemState;
  activeTab: CockpitTab;
  sseConnected: boolean;
  busy: boolean;
  githubSyncing: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectTab: (tab: CockpitTab) => void;
  onTriggerAriaDemoClick: () => Promise<void>;
  onOpenZenithAudit: () => void;
  onPullGitHubMain: () => Promise<void>;
}

export function ZenithSidebarRail({
  state,
  activeTab,
  sseConnected,
  busy,
  githubSyncing,
  mobileOpen,
  onCloseMobile,
  onSelectTab,
  onTriggerAriaDemoClick,
  onOpenZenithAudit,
  onPullGitHubMain,
}: ZenithSidebarRailProps) {
  const liveSummary = useMemo(() => computeLiveFleetSummary(state), [state]);
  const fleetPurged = Boolean(state.removedSubsystems?.fleet);
  const missionsPurged = Boolean(state.removedSubsystems?.missions);
  const biospherePurged = Boolean(state.removedSubsystems?.biosphere);

  const ljFleetLocked = Boolean(state.linuxJediDirectives?.fleetSourceLock);
  const fleetRadarOnly = Boolean(state.linuxJediDirectives?.fleetModuleRadarOnly);
  const fleetDisplayTotal = fleetRadarOnly
    ? Math.max(218, state.linuxJediDirectives?.fleetDetectedDeepSpaceCount || 218)
    : ljFleetLocked
    ? state.linuxJediDirectives!.fleetRegistryTotalUnits
    : liveSummary.totalShips;
  const fleetDisplayOnline = fleetRadarOnly
    ? Math.max(218, state.linuxJediDirectives?.fleetDetectedDeepSpaceCount || 218)
    : ljFleetLocked
    ? state.linuxJediDirectives!.fleetRegistryTotalUnits
    : liveSummary.onlineShips;

  const navItems = useMemo(() => {
    const items: Array<{ id: CockpitTab; label: string; count?: string; icon: typeof Cpu }> = [
      { id: 'cockpit', label: 'Mostek', count: 'LIVE', icon: Cpu },
      { id: 'system_chat', label: 'Czat Systemowy', count: 'RING-0', icon: MessageSquare },
      {
        id: 'space_fleet',
        label: 'Flota',
        count: `${fleetDisplayOnline}/${fleetDisplayTotal}`,
        icon: Rocket,
      },
      { id: 'omega1_bridge', label: 'omega_1 SSH+MCP', count: '18', icon: Activity },
      { id: 'modules', label: 'Moduły & System', count: String(liveSummary.activeModules), icon: Layers },
      { id: 'solar_vpn', label: 'Układ & VPN', count: String(liveSummary.totalOutposts), icon: Globe2 },
      { id: 'blueprint', label: 'Blueprint', icon: GitBranch },
      { id: 'linux_ai', label: 'Linux Ring-0', icon: Server },
      { id: 'remote_link', label: 'Zdalny Pulpit', icon: Monitor },
      { id: 'render_engine', label: 'Render Engine', icon: Palette },
    ];
    if (!(biospherePurged && missionsPurged)) {
      const label = biospherePurged
        ? 'Misje'
        : missionsPurged
        ? 'Biosfera'
        : 'Biosfera & Misje';
      items.push({
        id: 'biosphere',
        label,
        count: missionsPurged
          ? `${liveSummary.totalBiodomes}`
          : `${liveSummary.activeTotalMissions}/${liveSummary.totalAllMissions}`,
        icon: Leaf,
      });
    }
    items.push({ id: 'terminal', label: 'Root & Terminal', icon: Terminal });
    return items;
  }, [
    missionsPurged,
    biospherePurged,
    fleetDisplayOnline,
    fleetDisplayTotal,
    liveSummary.activeModules,
    liveSummary.totalOutposts,
    liveSummary.totalBiodomes,
    liveSummary.activeTotalMissions,
    liveSummary.totalAllMissions,
  ]);

  const activeAiName = resolveActiveAiDisplayName(state);

  const activeVersionId = getDefaultActiveProjectVersionId(state);
  const activeVersion = resolveProjectVersionById(activeVersionId);
  const isCyanAccent =
    activeVersionId === 'v14_google_timeline_alpha9' ||
    activeVersionId === 'v12_0_spacetime_fleet_2026';
  const isEmeraldAccent =
    activeVersionId === 'v15_google_spacetime_modernization' ||
    activeVersionId === 'v13_8_live_vm_novnc' ||
    activeVersionId === 'v11_5_omega_ultimate_sync';
  const railContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--omega-surface)] px-3 py-4 text-slate-100 transition-colors">
      <div className="space-y-5 overflow-y-auto pr-0.5">
        {/* Precision Industrial Brand Lockup */}
        <div className="flex items-center justify-between gap-2 px-1.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-display text-base font-bold ${
                isCyanAccent
                  ? 'border-cyan-400/50 bg-cyan-500/[0.16] text-cyan-200'
                  : isEmeraldAccent
                  ? 'border-emerald-400/50 bg-emerald-500/[0.16] text-emerald-200'
                  : 'border-amber-500/35 bg-amber-500/[0.12] text-amber-300'
              }`}
              aria-hidden="true"
            >
              Ω
            </div>
            <div className="min-w-0">
              <div
                data-testid="rail-brand-title"
                className="truncate font-display text-sm font-bold tracking-tight text-slate-100"
              >
                {activeVersion.brandTitle}
              </div>
              <div className="truncate font-mono text-[10px] text-slate-400">
                {activeVersion.shortTag} · Flota {fleetDisplayTotal}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-100 lg:hidden"
            aria-label="Zamknij nawigację"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Clean Single-Line Navigation */}
        <nav className="space-y-0.5" aria-label="Moduły Omega_OS">
          <div className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
            Moduły
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`tab-${item.id}`}
                data-ui-id={`nav-${item.id}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`group flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] transition-colors ${
                  active
                    ? 'bg-white/[0.07] font-medium text-white'
                    : 'text-slate-400 hover:bg-white/[0.035] hover:text-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                      active ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count && (
                  <span
                    className={`shrink-0 font-mono text-[10px] tabular-nums ${
                      active ? 'text-amber-300' : 'text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quiet Utility Controls (Secondary — no competing primary CTA) */}
        <div className="space-y-1.5 border-t border-white/[0.06] pt-4">
          <div className="px-2.5 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
            Narzędzia
          </div>
          <button
            type="button"
            disabled={busy}
            data-testid="rail-aria-autoclick"
            data-ui-id="btn-rail-aria-autoclick"
            onClick={() => {
              void onTriggerAriaDemoClick();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-200 transition-colors hover:border-amber-500/35 hover:bg-white/[0.05] hover:text-white disabled:opacity-45"
          >
            <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="truncate">
              {state.customAiAgents.length === 0
                ? 'Makro Ring-0 (Bez AI · ROOT)'
                : `Auto-Klik AI (${activeAiName})`}
            </span>
          </button>

          <button
            type="button"
            disabled={githubSyncing}
            data-testid="rail-github-pull"
            onClick={() => {
              void onPullGitHubMain();
            }}
            className="flex w-full items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-300 transition-colors hover:border-sky-400/35 hover:bg-white/[0.05] hover:text-white disabled:opacity-45"
          >
            <GitBranch className={`h-3.5 w-3.5 shrink-0 text-sky-400 ${githubSyncing ? 'animate-spin' : ''}`} />
            <span className="truncate">{githubSyncing ? 'Sync GitHub...' : 'Sync GitHub (main)'}</span>
          </button>

          <button
            type="button"
            data-testid="rail-zenith-audit"
            onClick={() => {
              onOpenZenithAudit();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-400 transition-colors hover:bg-white/[0.04] hover:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span className="truncate">Architektura UX</span>
          </button>
        </div>
      </div>

      {/* Calm Unboxed System Footer */}
      <div className="mt-4 border-t border-white/[0.06] px-1.5 pt-3 text-[11px]">
        <div className="font-mono text-[10px] font-medium tracking-wide">
          <span className={sseConnected ? 'text-emerald-400' : 'text-amber-400'}>
            {sseConnected ? 'LIVE SSE · RING-0' : 'ŁĄCZENIE SSE...'}
          </span>
        </div>
        <div className="mt-1 font-mono text-[10px] leading-relaxed text-slate-500 tabular-nums">
          <div className="truncate text-slate-300">
            {state.customAiAgents.length === 0
              ? 'Mateusz Mitek · ROOT UID=0 (0 AI · MAX SEC)'
              : `Mateusz Mitek · ${activeAiName}`}
          </div>
          <div>
            {fleetPurged && missionsPurged ? (
              <span>Flota/Misje: 0</span>
            ) : (
              <>
                Flota {fleetDisplayOnline}/{fleetDisplayTotal} · Misje {liveSummary.activeTotalMissions}/{liveSummary.totalAllMissions}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Left Rail */}
      <aside
        className="hidden w-[236px] shrink-0 border-r border-white/[0.06] lg:block"
        aria-label="Pasek nawigacyjny Omega_OS"
      >
        <div className="sticky top-0 h-screen">{railContent}</div>
      </aside>

      {/* Mobile Slide-Over Rail */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[256px] max-w-[82vw] border-r border-white/[0.08] shadow-2xl">
            {railContent}
          </aside>
        </div>
      )}
    </>
  );
}

interface ZenithTopbarProps {
  state: OmegaSystemState;
  activeTab?: CockpitTab;
  syncing: boolean;
  onOpenMobileRail: () => void;
  onOpenOmniPalette: () => void;
  onSyncNow: () => Promise<void>;
  onOpenSystemChat: () => void;
}

export function ZenithTopbar({
  state,
  activeTab,
  syncing,
  onOpenMobileRail,
  onOpenOmniPalette,
  onSyncNow,
  onOpenSystemChat,
}: ZenithTopbarProps) {
  const activeAiName = resolveActiveAiDisplayName(state);
  const liveSummary = useMemo(() => computeLiveFleetSummary(state), [state]);
  const fleetPurged = Boolean(state.removedSubsystems?.fleet);
  const missionsPurged = Boolean(state.removedSubsystems?.missions);
  const ljFleetLocked = Boolean(state.linuxJediDirectives?.fleetSourceLock);
  const fleetRadarOnly = Boolean(state.linuxJediDirectives?.fleetModuleRadarOnly);
  const fleetDisplayTotal = fleetRadarOnly
    ? Math.max(218, state.linuxJediDirectives?.fleetDetectedDeepSpaceCount || 218)
    : ljFleetLocked
    ? state.linuxJediDirectives!.fleetRegistryTotalUnits
    : liveSummary.totalShips;
  const fleetDisplayOnline = fleetRadarOnly
    ? Math.max(218, state.linuxJediDirectives?.fleetDetectedDeepSpaceCount || 218)
    : ljFleetLocked
    ? state.linuxJediDirectives!.fleetRegistryTotalUnits
    : liveSummary.onlineShips;
  const bridgeActive = Boolean(state.linuxJediDirectives?.bridgeAll?.active);

  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[var(--omega-surface)]/92 px-4 backdrop-blur-md transition-colors sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileRail}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-200 transition-colors hover:bg-white/[0.07] lg:hidden"
          aria-label="Otwórz menu modułów"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Unboxed Inline Live Status Telemetry */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden font-mono text-[11px] text-slate-400 tabular-nums">
          <span className="shrink-0 whitespace-nowrap" data-testid="topbar-active-ai">
            {state.customAiAgents.length === 0 ? (
              <>
                TRYB <strong className="font-semibold text-emerald-300">BEZ AI (0 AI · ROOT UID=0 · MAX SEC)</strong>
              </>
            ) : (
              <>
                AI <strong className="font-semibold text-slate-100">{activeAiName}</strong>
              </>
            )}
          </span>
          <span className="hidden shrink-0 text-white/15 sm:inline">·</span>
          <span className="hidden shrink-0 whitespace-nowrap sm:inline" data-testid="topbar-fleet-count">
            {fleetPurged ? (
              <span className="text-slate-500">Flota 0</span>
            ) : (
              <>
                Statki <strong className="font-semibold text-slate-100">{fleetDisplayOnline}/{fleetDisplayTotal}</strong>
              </>
            )}
          </span>
          {(() => {
            const topbarVersion = resolveProjectVersionById(getDefaultActiveProjectVersionId(state));
            return (
              <>
                <span className="hidden shrink-0 text-white/15 md:inline">·</span>
                <span
                  data-testid="topbar-google-timeline-project"
                  className={`hidden shrink-0 whitespace-nowrap font-semibold md:inline ${
                    topbarVersion.id === 'v15_google_spacetime_modernization'
                      ? 'text-emerald-300'
                      : topbarVersion.id === 'v14_google_timeline_alpha9'
                      ? 'text-cyan-300'
                      : topbarVersion.id === 'v13_8_live_vm_novnc'
                      ? 'text-emerald-300'
                      : topbarVersion.id === 'v13_5_chronicles_omega1'
                      ? 'text-amber-300'
                      : 'text-sky-300'
                  }`}
                >
                  {topbarVersion.shortTag} · {topbarVersion.brandTitle}
                </span>
              </>
            );
          })()}
          <span className="hidden shrink-0 text-white/15 2xl:inline">·</span>
          <span className="hidden shrink-0 whitespace-nowrap 2xl:inline">
            {missionsPurged ? (
              <span className="text-slate-500">Misje 0</span>
            ) : (
              <>
                Misje <strong className="font-semibold text-sky-300">{liveSummary.activeTotalMissions}/{liveSummary.totalAllMissions}</strong>
              </>
            )}
          </span>
          <span className="hidden shrink-0 text-white/15 2xl:inline">·</span>
          <span
            className="hidden min-w-0 truncate text-slate-400 2xl:inline"
            title="Linux_Jedi (root@linux-jedi) · Bridge All OMEGA-1 ⇄ Linux_Jedi"
          >
            <strong className="font-medium text-sky-300/90">
              {bridgeActive ? 'Bridge All OMEGA-1 ⇄ Linux_Jedi' : 'Linux_Jedi · SSH+MCP'}
            </strong>
          </span>
        </div>
      </div>

      {/* Clean Single-Line Action Cluster (One Primary CTA) */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          data-testid="btn-omni-palette"
          onClick={onOpenOmniPalette}
          className="hidden items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1.5 font-mono text-[11px] text-slate-400 transition-colors hover:border-white/20 hover:text-slate-100 sm:inline-flex"
          title="Paleta poleceń (Ctrl+K)"
        >
          <Command className="h-3 w-3" />
          Ctrl+K
        </button>

        <button
          type="button"
          data-testid="btn-toggle-chat-dock"
          onClick={onOpenSystemChat}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            activeTab === 'system_chat'
              ? 'border-emerald-400/45 bg-emerald-500/[0.15] text-emerald-200'
              : 'border-white/[0.08] bg-white/[0.025] text-slate-300 hover:border-emerald-400/35 hover:text-white'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
          Czat Systemowy
        </button>

        <button
          type="button"
          disabled={syncing}
          data-testid="header-sync-button"
          data-ui-id="btn-omega1-sync"
          onClick={onSyncNow}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Sync...' : 'Synchronizuj'}
        </button>
      </div>
    </header>
  );
}

interface ZenithModalsAndCursorProps {
  cursor: VirtualCursorState;
  omniOpen: boolean;
  auditOpen: boolean;
  removedSubsystems?: RemovedSubsystemsState;
  onCloseOmni: () => void;
  onCloseAudit: () => void;
  onSelectTab: (tab: CockpitTab) => void;
  onTriggerAriaDemoClick: () => Promise<void>;
  onPullGitHubMain: () => Promise<void>;
}

export function ZenithModalsAndCursor({
  cursor,
  omniOpen,
  auditOpen,
  removedSubsystems,
  onCloseOmni,
  onCloseAudit,
  onSelectTab,
  onTriggerAriaDemoClick,
  onPullGitHubMain,
}: ZenithModalsAndCursorProps) {
  const [query, setQuery] = useState('');

  const commands = useMemo(() => {
    const items = [
      { id: 'mostek', label: 'Przejdź do: Mostek (Centrum Operacyjne)', action: () => onSelectTab('cockpit') },
      { id: 'system-chat', label: 'Przejdź do: Czat Systemowy Ring-0 (Bez AI · Magistrala Systemu)', action: () => onSelectTab('system_chat') },
      { id: 'flota', label: 'Przejdź do: Flota (218 jednostek · /proc/omega_fleet_registry)', action: () => onSelectTab('space_fleet') },
      { id: 'omega1', label: 'Przejdź do: Mostek omega_1 SSH+MCP (18 narzędzi)', action: () => onSelectTab('omega1_bridge') },
      { id: 'modules', label: 'Przejdź do: Moduły Enterprise & System', action: () => onSelectTab('modules') },
      { id: 'solar', label: 'Przejdź do: Układ Słoneczny & VPN', action: () => onSelectTab('solar_vpn') },
      { id: 'remote', label: 'Przejdź do: Zdalny Pulpit Linux_Jedi', action: () => onSelectTab('remote_link') },
      { id: 'terminal', label: 'Przejdź do: Root & Terminal', action: () => onSelectTab('terminal') },
      { id: 'aria-click', label: 'Akcja: Wyzwól Makro Ring-0 (ROOT)', action: () => void onTriggerAriaDemoClick() },
      { id: 'gh-pull', label: 'Akcja: Synchronizuj GitHub (main)', action: () => void onPullGitHubMain() },
    ];
    return items;
  }, [removedSubsystems?.fleet, onSelectTab, onTriggerAriaDemoClick, onPullGitHubMain]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q));
  }, [commands, query]);

  return (
    <>
      {/* Real Floating Virtual Cursor */}
      {cursor.visible && (
        <div
          id="aiVirtualCursor"
          aria-hidden="true"
          className="pointer-events-none fixed z-[100] transition-all duration-500 ease-out"
          style={{ left: `${cursor.x}px`, top: `${cursor.y}px` }}
        >
          <div className="relative">
            {cursor.clicking && (
              <span className="absolute -left-3 -top-3 h-7 w-7 animate-ping rounded-full bg-amber-400/50" />
            )}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 3L19 11L12 13.5L9.5 20.5L4 3Z"
                fill="#f59e0b"
                stroke="#070a10"
                strokeWidth="1.5"
              />
            </svg>
            <span className="ml-4 inline-block whitespace-nowrap rounded-md border border-amber-400/40 bg-[#0c1018]/95 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-300 shadow-lg">
              {cursor.label}
            </span>
          </div>
        </div>
      )}

      {/* Ctrl+K Omni-Palette */}
      {omniOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-xs"
          onClick={onCloseOmni}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-white/[0.1] bg-[#0c1018] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-4 py-3">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Szukaj modułu lub akcji (Esc zamyka)..."
                className="flex-1 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={onCloseOmni}
                className="font-mono text-[11px] text-slate-500 hover:text-slate-200"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filtered.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => {
                    cmd.action();
                    onCloseOmni();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs text-slate-200 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  <span>{cmd.label}</span>
                  <span className="font-mono text-[10px] text-slate-500">↵</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* UX Architecture Modal */}
      {auditOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs"
          onClick={onCloseAudit}
        >
          <div
            className="max-h-[82vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-white/[0.1] bg-[#0c1018] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
              <div>
                <div className="font-mono text-[11px] text-amber-400">
                  Shenzhen Precision Obsidian · 60-30-10 Architecture
                </div>
                <h2 className="font-display text-base font-semibold text-slate-100">
                  System Estetyczny i Układ Kokpitu Linux_Jedi
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseAudit}
                className="rounded-lg border border-white/[0.09] px-3 py-1.5 text-xs text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                Zamknij
              </button>
            </div>

            <div className="mt-4 divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#090d16] text-xs text-slate-300">
              {[
                {
                  zone: '01 · Dyscyplina Palety 60-30-10',
                  desc: '60% głęboki obsydian (#070a10), 30% strukturalne powierzchnie z liniami 1px (border-white/[0.07]), 10% akcentu (tytanowy bursztyn wyłącznie na głównych CTA i aktywnych stanach, błękit na telemetrii).',
                },
                {
                  zone: '02 · Jednolita Telemetria i Zero Chaosu',
                  desc: 'Siatka 6 dyrektyw bez kolorowych ramek, czyste metadane w linii bez nakładających się kapsułek oraz spójna hierarchia typograficzna z cyframi tabelarycznymi.',
                },
                {
                  zone: '03 · 100% Zachowanej Funkcjonalności',
                  desc: 'Pełny Subagent System Linux_Jedi AI, Terminal ROOT NLRCI-v1 1:1 z czatem, GitHub Live Explorer (SSE), Bridge All OMEGA-1 ⇄ Linux_Jedi i rejestr 214/214 statków działają bez żadnych zmian w logice.',
                },
              ].map((row) => (
                <div key={row.zone} className="p-3.5">
                  <div className="font-mono text-[11px] font-semibold text-amber-300">{row.zone}</div>
                  <p className="mt-1 leading-relaxed text-slate-400">{row.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
