import {
  Compass,
  Cpu,
  GitBranch,
  Globe2,
  Layers,
  Leaf,
  MessageSquare,
  Monitor,
  Palette,
  RefreshCw,
  Rocket,
  Server,
  Terminal,
} from 'lucide-react';
import { UI_DESIGN_PRESETS, type GlobalUiDesignPatch } from '../core/globalDesignSync';
import type { GlobalUiThemePresetId, OmegaSystemState } from '../core/types';

export type CockpitTab =
  | 'cockpit'
  | 'system_chat'
  | 'omega1_bridge'
  | 'bioware_galaxy'
  | 'blueprint'
  | 'space_fleet'
  | 'remote_link'
  | 'render_engine'
  | 'linux_ai'
  | 'modules'
  | 'solar_vpn'
  | 'biosphere'
  | 'terminal';

interface Ring0HeaderProps {
  state: OmegaSystemState;
  activeTab: CockpitTab;
  syncing?: boolean;
  sseConnected?: boolean;
  onSelectTab: (tab: CockpitTab) => void;
  onSyncNow?: () => Promise<void>;
  onUpdateUiDesign?: (patch: GlobalUiDesignPatch) => Promise<void>;
}

const QUICK_THEME_CYCLE: GlobalUiThemePresetId[] = [
  'cyber_emerald',
  'tactical_amber',
  'quantum_cobalt',
  'obsidian_mono',
  'clinical_light',
];

function OmegaAegisLogo() {
  return (
    <div
      className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border shadow-sm transition-transform duration-100 hover:scale-105"
      style={{
        borderColor: 'var(--omega-accent)',
        background:
          'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(6, 182, 212, 0.14) 55%, rgba(15, 23, 42, 0.92) 100%)',
        boxShadow: '0 0 14px rgba(16, 185, 129, 0.22)',
      }}
      aria-label="OMEGA_OS Aegis Core Logo"
    >
      <svg
        viewBox="0 0 40 40"
        className="h-7 w-7"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="omegaAegisStroke" x1="4" y1="3" x2="36" y2="37" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--omega-accent)" />
            <stop offset="100%" stopColor="var(--omega-accent-2)" />
          </linearGradient>
        </defs>
        <path
          d="M20 3L34 10V21.5C34 29.1 28.1 34.9 20 37.5C11.9 34.9 6 29.1 6 21.5V10L20 3Z"
          stroke="url(#omegaAegisStroke)"
          strokeWidth="2.1"
          fill="rgba(5, 8, 15, 0.72)"
        />
        <path
          d="M20 7.2L30 12.2V21C30 26.6 25.8 31 20 33.1C14.2 31 10 26.6 10 21V12.2L20 7.2Z"
          stroke="var(--omega-accent-2)"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <path
          d="M14.2 26.2H17.3L16.3 23.9C15.1 22.6 14.5 21 14.5 19.2C14.5 15.8 16.9 13.4 20 13.4C23.1 13.4 25.5 15.8 25.5 19.2C25.5 21 24.9 22.6 23.7 23.9L22.7 26.2H25.8"
          stroke="url(#omegaAegisStroke)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="19" r="1.7" fill="var(--omega-accent)" />
        <circle cx="20" cy="3" r="1.3" fill="var(--omega-accent-2)" />
        <circle cx="6" cy="10" r="1.2" fill="var(--omega-accent)" />
        <circle cx="34" cy="10" r="1.2" fill="var(--omega-accent)" />
      </svg>
    </div>
  );
}

export function Ring0Header({
  state,
  activeTab,
  syncing = false,
  sseConnected = true,
  onSelectTab,
  onSyncNow,
  onUpdateUiDesign,
}: Ring0HeaderProps) {
  const design = state.uiDesign;
  const isLight = Boolean(design?.isLight);
  const brandTitle = design?.brandTitle || 'Omega_OS';
  const brandVersion = design?.brandVersion || 'v10.4-APEX';
  const currentPreset = design?.themePreset || 'cyber_emerald';

  const fleetPurged = Boolean(state.removedSubsystems?.fleet);
  const missionsPurged = Boolean(state.removedSubsystems?.missions);
  const biospherePurged = Boolean(state.removedSubsystems?.biosphere);

  const fleetHeaderCount = state.linuxJediDirectives?.fleetModuleRadarOnly
    ? Math.max(218, state.linuxJediDirectives.fleetDetectedDeepSpaceCount || 218)
    : state.linuxJediDirectives?.fleetSourceLock
    ? state.linuxJediDirectives.fleetRegistryTotalUnits
    : state.fleetShips.length;

  const tabs: Array<{ id: CockpitTab; label: string; icon: typeof Cpu }> = [
    { id: 'cockpit', label: 'Mostek', icon: Cpu },
    { id: 'system_chat', label: 'Czat Systemowy', icon: MessageSquare },
    ...(!fleetPurged ? [{ id: 'space_fleet' as CockpitTab, label: `Flota (${fleetHeaderCount})`, icon: Rocket }] : []),
    { id: 'modules', label: `${state.modules.length} Modułów`, icon: Layers },
    { id: 'blueprint', label: 'Blueprint', icon: GitBranch },
    { id: 'linux_ai', label: 'Linux AI', icon: Server },
    { id: 'bioware_galaxy', label: 'Galaktyka', icon: Compass },
    { id: 'remote_link', label: 'Zdalny Pulpit', icon: Monitor },
    { id: 'render_engine', label: 'Render Engine', icon: Palette },
    { id: 'solar_vpn', label: 'Układ & VPN', icon: Globe2 },
    ...(!(biospherePurged && missionsPurged)
      ? [{ id: 'biosphere' as CockpitTab, label: biospherePurged ? 'Misje' : 'Biosfera', icon: Leaf }]
      : []),
    { id: 'terminal', label: 'Terminal', icon: Terminal },
  ];

  const handleCycleTheme = async () => {
    if (!onUpdateUiDesign) return;
    const idx = QUICK_THEME_CYCLE.indexOf(currentPreset);
    const nextPreset = QUICK_THEME_CYCLE[(idx + 1) % QUICK_THEME_CYCLE.length];
    await onUpdateUiDesign({
      themePreset: nextPreset,
      summary: `Przełączono motyw GUI w nagłówku → ${UI_DESIGN_PRESETS[nextPreset].label}`,
    });
  };

  const isUltraDense = design?.density === 'ultra_dense';

  return (
    <header
      className={`relative z-30 border-b transition-colors duration-100 md:sticky md:top-0 md:backdrop-blur-md ${
        isLight
          ? 'border-slate-300 bg-white text-slate-900 md:bg-white/95'
          : 'border-[color:var(--omega-border)] bg-[color:var(--omega-surface)] text-[color:var(--omega-text)] md:bg-[color:var(--omega-surface)]/95'
      }`}
    >
      <div
        className={`mx-auto max-w-[1680px] px-2.5 sm:px-4 lg:px-6 ${
          isUltraDense ? 'py-1.5 sm:py-2' : 'py-1.5 sm:py-2.5'
        }`}
      >
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Wordmark + Custom OMEGA_OS Aegis SVG Logo */}
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <OmegaAegisLogo />
            <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-baseline sm:gap-2.5">
              <h1 className="font-display flex min-w-0 items-baseline gap-1.5 text-sm font-bold tracking-tight sm:text-base lg:text-lg">
                <span className="truncate max-w-[110px] sm:max-w-[280px] lg:max-w-none">{brandTitle}</span>
                <span
                  className="shrink-0 font-mono text-[10px] font-semibold sm:text-xs"
                  style={{ color: 'var(--omega-accent)' }}
                >
                  {brandVersion}
                </span>
              </h1>
              <span
                className={`hidden xl:inline font-mono text-xs tabular-nums ${
                  isLight ? 'text-slate-500' : 'text-[color:var(--omega-muted)]'
                }`}
              >
                {state.omega1Sovereign?.vesselDeployed
                  ? `${state.omega1Sovereign.vesselName} (Client)`
                  : 'SVL-640'}{' '}
                · {state.wallet.activeModulesCount}/{state.modules.length} usług · rev #{state.revision}
              </span>
            </div>
          </div>

          {/* Real Stream Sync Telemetry + Primary Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs tabular-nums ${
                sseConnected ? 'text-emerald-500' : 'text-amber-500'
              }`}
              title="Stan strumienia SSE Global Live Sync (Czat → GUI/Design/Usługi)"
            >
              {sseConnected ? '● Sync Live' : '▲ Łączenie'}
            </span>

            {onUpdateUiDesign && (
              <button
                type="button"
                onClick={handleCycleTheme}
                title={`Aktualny motyw: ${UI_DESIGN_PRESETS[currentPreset].label} (kliknij aby przełączyć globalnie)`}
                className={`inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors duration-100 sm:px-3 sm:py-1.5 sm:text-xs ${
                  isLight
                    ? 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    : 'border-[color:var(--omega-border)] bg-[color:var(--omega-surface-elevated)] text-[color:var(--omega-text)] hover:border-[color:var(--omega-accent-2)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: 'var(--omega-accent)' }}
                />
                <span className="hidden sm:inline">{UI_DESIGN_PRESETS[currentPreset].shortLabel}</span>
              </button>
            )}

            {onSyncNow && (
              <button
                type="button"
                disabled={syncing}
                onClick={onSyncNow}
                data-testid="header-sync-button"
                className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-opacity duration-100 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 sm:px-3.5 sm:py-1.5 sm:text-xs"
                style={{
                  backgroundColor: 'var(--omega-accent)',
                  color: currentPreset === 'obsidian_mono' ? '#090d14' : '#ffffff',
                }}
              >
                <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Sync...' : 'Synchronizuj'}
              </button>
            )}
          </div>
        </div>

        {/* Single-Line Ultra-Responsive Workspace Navigation */}
        <nav
          aria-label="Nawigacja główna Omega_OS"
          className={`omega-nav-scroll flex items-center gap-1 overflow-x-auto border-t border-[color:var(--omega-border)] ${
            isUltraDense ? 'mt-1.5 pt-1.5' : 'mt-1.5 pt-1.5 sm:mt-2 sm:pt-2'
          }`}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`tab-${tab.id}`}
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2 py-1 text-[11px] font-medium transition-colors duration-100 sm:px-2.5 sm:py-1.5 sm:text-xs ${
                  active
                    ? 'font-semibold'
                    : isLight
                    ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    : 'text-[color:var(--omega-muted)] hover:bg-white/5 hover:text-[color:var(--omega-text)]'
                }`}
                style={
                  active
                    ? {
                        color: isLight ? '#047857' : 'var(--omega-accent)',
                        backgroundColor: isLight ? 'rgba(5, 150, 105, 0.1)' : 'rgba(16, 185, 129, 0.14)',
                      }
                    : undefined
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
