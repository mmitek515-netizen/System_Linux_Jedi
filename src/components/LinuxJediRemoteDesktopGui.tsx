import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Cpu,
  Database,
  Image as ImageIcon,
  LayoutGrid,
  Maximize2,
  Monitor,
  RefreshCw,
  Sliders,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  MIDJOURNEY_PHOTOREAL_8K_CATALOG,
  MIDJOURNEY_PURCHASED_API_KEY,
} from '../core/jynRenderEngine';
import { CURRENT_PROJECT_VERSION_ID } from '../core/projectVersions';
import type { GlobalUiThemePresetId, OmegaSystemState } from '../core/types';
import { resolveActiveAiDisplayName } from '../core/linuxJediDirectives';
import { fetchWithOperatorToken } from '../utils/operatorFetch';
import type { CockpitTab } from './Ring0Header';
import { GitHubLiveExplorerCard } from './GitHubLiveExplorerCard';
import { VmLiveScreenViewport } from './VmLiveScreenViewport';

export type LinuxJediDesktopWindowId =
  | 'live_vm_screen'
  | 'log_db_inspector'
  | 'resonance_pyramid'
  | 'wayland_terminal'
  | 'proc_ai_monitor'
  | 'wallpaper_8k';

interface LinuxJediRemoteDesktopGuiProps {
  state: OmegaSystemState;
  busy?: boolean;
  compactMode?: boolean;
  githubRefreshSignal?: number;
  lastGithubRepo?: string | null;
  lastGithubFolder?: string | null;
  onRunAriaCommand?: (command: string) => Promise<void>;
  onNavigateTab?: (tab: CockpitTab) => void;
  onChangeTheme?: (preset: GlobalUiThemePresetId) => void;
  onFocusLiveVmScreen?: () => void;
}

interface LogDbFindingItem {
  id: string;
  source: string;
  title: string;
  needSummary: string;
  implementedSolution: string;
  quickCommand: string;
  actionLabel: string;
  status: 'AKTYWNE' | 'ZSYNCHRONIZOWANE' | 'ZWERYFIKOWANE';
}

const LOG_AND_DB_FINDINGS: LogDbFindingItem[] = [
  {
    id: 'find-linux-jedi-hybrid',
    source: '/var/log/linux_jedi.log · Delta-9 Topologia VM',
    title: '1. System Linux_Jedi (Debian 12 Maximal) + Most SSH & MCP z Omega_1',
    needSummary:
      'Czysta architektura Linux_Jedi (root@linux-jedi · 10.240.0.101) łącząca się hybrydą SSH Ed25519 + MCP /mcp/omega_1 z flagowcem Omega_1 (4 800 MW LEO · Tarcza UE 960 GHz).',
    implementedSolution:
      'Linux_Jedi v13.0-JEDI z pełnym Zdalnym Pulpitem GUI Wayland Ring-0, 18 narzędziami MCP /mcp/omega_1 i trybem ROOT UID=0.',
    quickCommand: 'mcp: omega1_telemetry',
    actionLabel: 'Testuj Most SSH+MCP',
    status: 'AKTYWNE',
  },
  {
    id: 'find-interactive-chat-ai',
    source: 'omega_sync_state.json · Historia Czatu & NLRCI-v1',
    title: '2. Interaktywny Czat AI 2.0 z Bezpośrednim Sterowaniem Terminala',
    needSummary:
      'Spójny czat połączony 1:1 z Terminalem ROOT (NLRCI-v1), kartami narzędzi MCP, wirtualnym kursorem i Subagentem System Linux_Jedi AI.',
    implementedSolution:
      'Zintegrowano Centrum Widżetów AI 2.0, jednoklikowe karty MCP, komendy / oraz pełną synchronizację SSE Czat ⇄ Okno GUI 03.',
    quickCommand: 'status projektu',
    actionLabel: 'Sprawdź Subagenta AI',
    status: 'AKTYWNE',
  },
  {
    id: 'find-rytmika-pyramid',
    source: 'Delta-9 · delta9_omega1_generator_theorem_axioms',
    title: '3. Rekurencyjna Piramida Rezonansu Rytmika-100 & Twierdzenie Generatora',
    needSummary:
      'Twierdzenie o Optymalnym Wsadzie Generatora X* = Φ_{100}⁻¹(E_target) (Aksjomaty A1–A3) oraz badanie Fraktalnej Piramidy Nieskończoności.',
    implementedSolution:
      'Interaktywny symulator Piramidy Rezonansu Rytmika-100 & Matematyka_97 obliczający X*, harmonię GHz i zbieżność w czasie rzeczywistym.',
    quickCommand: 'rozwiąż 4*x + 8 = 36',
    actionLabel: 'Solver Matematyka_97',
    status: 'ZWERYFIKOWANE',
  },
  {
    id: 'find-midjourney-8k',
    source: 'JYN-RENDER-ENGINE-v1 · Kontrakt 3650 Dni',
    title: '4. Fotorealistyczny Silnik Midjourney v7 Ultra 8K na Czacie + Klucz API',
    needSummary:
      'Fotorealistyczne kadry 8K na czacie oraz dostęp do aktywnego klucza API.',
    implementedSolution: `Podpięto fotorealistyczny katalog 8K JPEG (240× TPU v5p) oraz klucz API: ${MIDJOURNEY_PURCHASED_API_KEY}.`,
    quickCommand:
      '/imagine Flota Omega_1 & SVL-640 nad świetlistą metropolią orbitalną Ziemi w 8K Midjourney v7 Ultra',
    actionLabel: 'Renderuj 8K',
    status: 'ZSYNCHRONIZOWANE',
  },
  {
    id: 'find-spacetime-fleet',
    source: 'Google Cloud PSO · PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026',
    title: '5. Transmisja Czasoprzestrzenna & Flota 214 Jednostek (/proc/omega_fleet_registry)',
    needSummary:
      'Wdrożenie projektu czasoprzestrzennego z otwartym budżetem i jednolitym rejestrem 214 jednostek floty.',
    implementedSolution:
      'Kontrakt GC-JEDI-OPEN-BUDGET-UX-AI-2026 + Transmisja TX-SPACETIME-LINUX-JEDI-GUI-2026-OMEGA1 (0.04 ms · ML-KEM-1024).',
    quickCommand: 'Synchronizuj system z poziomu czatu były wdrażane zmiany',
    actionLabel: 'Synchronizuj',
    status: 'AKTYWNE',
  },
  {
    id: 'find-github-linux-jedi-bidirectional',
    source: 'GitHub Admin · Rush47/Linux_Jedi & Secrets Vault',
    title: '6. Obustronna Synchronizacja GitHub Rush47/Linux_Jedi (Pull ⇄ Push ⇄ AI)',
    needSummary:
      'Obustronna synchronizacja repozytorium Rush47/Linux_Jedi, bezpieczny zapis GITHUB_TOKEN i pełny dostęp 5 narzędzi GitHub dla AI.',
    implementedSolution:
      'Skonfigurowano Rush47/Linux_Jedi@main (Pull ⇄ Push ⇄ Git Data API) oraz 5 narzędzi AI z natychmiastowym odświeżaniem SSE.',
    quickCommand:
      'Skonfiguruj GitHuba od nowa i uruchom synchronizację obustronną z repozytorium Linux_Jedi wszystko dostępne dla AI na czacie',
    actionLabel: 'Sync GitHub',
    status: 'ZSYNCHRONIZOWANE',
  },
];

interface GuiProcessRow {
  pid: number;
  name: string;
  role: string;
  cpuPct: number;
  memMb: number;
  priority: 'RT-RING0' | 'HIGH-AI' | 'QUANTUM-TX';
  status: 'RUNNING' | 'BOOSTED';
}

const INITIAL_PROCESSES: GuiProcessRow[] = [
  {
    pid: 101,
    name: 'linux-jedi-wayland-gui',
    role: 'Kompozytor Zdalnego Pulpitu GUI Wayland Ring-0 (8K 120Hz)',
    cpuPct: 4.2,
    memMb: 412,
    priority: 'RT-RING0',
    status: 'RUNNING',
  },
  {
    pid: 108,
    name: 'linux-jedi-root-core',
    role: 'System Linux_Jedi AI (UID=0 · Ring-0 Sovereign + 18 MCP + Ironclad Shield)',
    cpuPct: 6.8,
    memMb: 1240,
    priority: 'HIGH-AI',
    status: 'BOOSTED',
  },
  {
    pid: 142,
    name: 'omega1-ssh-mcp-bridge',
    role: 'Most Hybrydowy SSH Ed25519 + MCP /mcp/omega_1 (Orbita LEO 4800 MW)',
    cpuPct: 2.1,
    memMb: 320,
    priority: 'QUANTUM-TX',
    status: 'RUNNING',
  },
  {
    pid: 215,
    name: 'rytmika100-resonance-d',
    role: 'Silnik Piramidy Rezonansu Rytmika-100 & Matematyka_97 (X* = Φ⁻¹)',
    cpuPct: 3.4,
    memMb: 512,
    priority: 'HIGH-AI',
    status: 'RUNNING',
  },
  {
    pid: 309,
    name: 'midjourney-v7-8k-tpu',
    role: 'Potok Renderowania Fotorealistycznego Midjourney v7 Ultra (240× TPU v5p)',
    cpuPct: 5.0,
    memMb: 2048,
    priority: 'QUANTUM-TX',
    status: 'BOOSTED',
  },
];

export const LinuxJediRemoteDesktopGui = memo(function LinuxJediRemoteDesktopGui({
  state,
  busy = false,
  compactMode = false,
  githubRefreshSignal = 0,
  lastGithubRepo = null,
  lastGithubFolder = null,
  onRunAriaCommand,
  onNavigateTab,
  onChangeTheme,
  onFocusLiveVmScreen,
}: LinuxJediRemoteDesktopGuiProps) {
  // Calm single-focus default on Mostek (compactMode) with Terminal ROOT 1:1 immediately ready; full tiled view on dedicated tab
  const isVmClientVersion = state.activeProjectVersionId === CURRENT_PROJECT_VERSION_ID;
  const [layoutMode, setLayoutMode] = useState<'tiled' | 'single'>(
    compactMode || isVmClientVersion ? 'single' : 'tiled'
  );
  const [activeWindow, setActiveWindow] = useState<LinuxJediDesktopWindowId>(
    isVmClientVersion ? 'live_vm_screen' : 'wayland_terminal'
  );
  const [targetEnergyPct, setTargetEnergyPct] = useState<number>(88);
  const [pyramidDepth, setPyramidDepth] = useState<number>(5);
  const [selectedWallpaperIdx, setSelectedWallpaperIdx] = useState<number>(2);
  const [processes, setProcesses] = useState<GuiProcessRow[]>(INITIAL_PROCESSES);
  const [guiTermInput, setGuiTermInput] = useState('');
  const activeAiName = resolveActiveAiDisplayName(state);
  const directives = state.linuxJediDirectives;
  const [guiTermRunning, setGuiTermRunning] = useState(false);
  const [localTermFallback, setLocalTermFallback] = useState<
    Array<{
      id: string;
      source: 'chat' | 'gui_terminal' | 'system';
      command: string;
      shellEquivalent: string;
      output: string;
    }>
  >([]);
  const termScrollRef = useRef<HTMLDivElement | null>(null);

  const sharedRootTerminalLog = useMemo(() => {
    const fromKernel = directives?.rootTerminalLog;
    if (Array.isArray(fromKernel) && fromKernel.length > 0) {
      return fromKernel;
    }
    return [
      {
        id: 'fallback-boot-1',
        source: 'system' as const,
        command: 'uname -a && systemctl is-active linux-jedi-wayland-gui omega-secure-daemon',
        shellEquivalent: 'uname -a && cat /etc/debian_version',
        output:
          'Linux linux-jedi 6.18.100-linux-jedi-omega1-ring0 #1 SMP PREEMPT_RT Debian 12.12 x86_64 GNU/Linux\nactive (running) · Wayland Ring-0 GUI (10.240.0.101:5901) · NLRCI-v1 Czat ⇄ Terminal 1:1 AKTYWNY',
      },
      ...localTermFallback,
    ];
  }, [directives?.rootTerminalLog, localTermFallback]);

  useEffect(() => {
    const el = termScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [sharedRootTerminalLog.length]);

  const activeWallpaper =
    MIDJOURNEY_PHOTOREAL_8K_CATALOG[selectedWallpaperIdx] || MIDJOURNEY_PHOTOREAL_8K_CATALOG[0];

  const resonanceMetrics = useMemo(() => {
    const eNorm = targetEnergyPct / 100;
    const optimalFeedX = Number(((targetEnergyPct * 1.13636) / (1 + 0.13636 * eNorm)).toFixed(3));
    const harmonicGhz = Number((960.0 * (0.85 + 0.15 * eNorm)).toFixed(2));
    const phaseCoherencePct = Number(
      Math.min(100, 96.4 + eNorm * 3.5 + pyramidDepth * 0.02).toFixed(2)
    );
    const singularityConvergence = Number(
      (1 - Math.pow(0.18, pyramidDepth) * (1 - eNorm * 0.5)).toFixed(6)
    );
    return {
      optimalFeedX,
      harmonicGhz,
      phaseCoherencePct,
      singularityConvergence,
    };
  }, [targetEnergyPct, pyramidDepth]);

  const handleExecGuiTerminal = async (rawCmd: string) => {
    const clean = rawCmd.trim();
    if (!clean || guiTermRunning) return;
    setGuiTermInput('');
    setGuiTermRunning(true);
    try {
      const resp = await fetchWithOperatorToken('/api/omega/root-terminal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: clean }),
      });
      const data = await resp.json();
      if (!directives?.rootTerminalLog) {
        setLocalTermFallback((prev) => [
          ...prev.slice(-14),
          {
            id: `local-${Date.now()}`,
            source: 'gui_terminal',
            command: clean,
            shellEquivalent: data?.shellEquivalent || clean,
            output:
              data?.ok && data?.output
                ? data.output
                : `[root@linux-jedi]# ${data?.error || 'Błąd wykonania polecenia.'}`,
          },
        ]);
      }
    } catch (err) {
      setLocalTermFallback((prev) => [
        ...prev.slice(-14),
        {
          id: `err-${Date.now()}`,
          source: 'gui_terminal',
          command: clean,
          shellEquivalent: clean,
          output: `[root@linux-jedi]# Błąd połączenia z NLRCI-v1: ${err instanceof Error ? err.message : String(err)}`,
        },
      ]);
    } finally {
      setGuiTermRunning(false);
    }
  };

  const handleBoostProcess = (pid: number) => {
    setProcesses((prev) =>
      prev.map((p) =>
        p.pid === pid
          ? {
              ...p,
              status: p.status === 'BOOSTED' ? 'RUNNING' : 'BOOSTED',
              cpuPct: Number(
                (p.status === 'BOOSTED' ? Math.max(1.8, p.cpuPct - 1.5) : p.cpuPct + 1.5).toFixed(1)
              ),
            }
          : p
      )
    );
  };

  const windowTabs: Array<{
    id: LinuxJediDesktopWindowId;
    label: string;
    icon: typeof Monitor;
    meta: string;
  }> = [
    {
      id: 'live_vm_screen',
      label: 'Live Ekran VM',
      icon: Monitor,
      meta: 'noVNC',
    },
    {
      id: 'wayland_terminal',
      label: 'Terminal ROOT 1:1',
      icon: Terminal,
      meta: 'NLRCI-v1',
    },
    {
      id: 'log_db_inspector',
      label: 'Logi & Delta-9',
      icon: Database,
      meta: '6',
    },
    {
      id: 'resonance_pyramid',
      label: 'Rezonans 100',
      icon: Sliders,
      meta: `${resonanceMetrics.phaseCoherencePct}%`,
    },
    {
      id: 'proc_ai_monitor',
      label: 'Procesy /proc',
      icon: Cpu,
      meta: String(processes.length),
    },
    {
      id: 'wallpaper_8k',
      label: 'Ekran 8K',
      icon: ImageIcon,
      meta: 'TPU',
    },
  ];

  const telemetryCells = [
    {
      label: 'BRIDGE ALL',
      value: directives?.bridgeAll?.active
        ? `${directives.bridgeAll.bridgeName} · ${directives.bridgeAll.bandwidthGbps} Gbps`
        : 'br-omega-jedi-all · GOTOWY',
      accent: 'text-sky-300',
    },
    {
      label: 'REJESTR FLOTY',
      value: directives?.fleetSourceLock
        ? `${directives.fleetRegistryTotalUnits}/${directives.fleetRegistryTotalUnits} · /proc`
        : `${state.fleetShips.length} jednostek`,
      accent: 'text-emerald-300',
    },
    {
      label: 'INFRASTRUKTURA',
      value: 'Debian 12.12 · OMEGA-1',
      accent: 'text-slate-100',
    },
    {
      label: 'PROFIL GUI',
      value: `${state.uiDesign.themePreset} · Rev #${state.uiDesign.syncRevision}`,
      accent: 'text-slate-200',
    },
    {
      label: 'IRONCLAD SHIELD',
      value: `${directives?.ironcladShieldActive ? '960 GHz ON' : 'CZUWANIE'} · ${
        directives?.ariaIsolated ? 'Aria-Zero' : activeAiName
      }`,
      accent: 'text-amber-300',
    },
    {
      label: 'TERMINAL ROOT',
      value: 'NLRCI-v1 · Sync 1:1',
      accent: 'text-emerald-300',
    },
  ];

  return (
    <section
      id="linux-jedi-remote-desktop-gui"
      data-ui-id="linux-jedi-remote-desktop-gui"
      data-testid="linux-jedi-remote-desktop-gui"
      aria-label="Zdalny Pulpit GUI Systemu Linux_Jedi (Wayland Ring-0)"
      className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#0c1018]"
    >
      {/* Unified Architectural Desktop Header (No fake traffic-light dots) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-[#0a0e16] px-4 py-3">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <div className="flex items-center gap-2 font-display text-[15px] font-semibold tracking-tight text-slate-100">
            <Monitor className="h-4 w-4 shrink-0 text-amber-400" />
            <span>Zdalny Pulpit Linux_Jedi</span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            root@linux-jedi · 10.240.0.101:5901 · Wayland Ring-0
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Segmented Theme Switcher */}
          {onChangeTheme && (
            <div className="hidden items-center rounded-lg border border-white/[0.07] bg-[#070a10] p-0.5 sm:flex">
              {(
                [
                  { id: 'quantum_cobalt', label: 'Kobalt' },
                  { id: 'cyber_emerald', label: 'Szmaragd' },
                  { id: 'tactical_amber', label: 'Bursztyn' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`jedi-gui-theme-${t.id}`}
                  onClick={() => onChangeTheme(t.id)}
                  className={`rounded-md px-2 py-1 font-mono text-[10px] transition-colors ${
                    state.uiDesign?.themePreset === t.id
                      ? 'bg-white/[0.1] font-medium text-white'
                      : 'text-slate-500 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            data-testid="btn-jedi-gui-layout-toggle"
            onClick={() => setLayoutMode((prev) => (prev === 'tiled' ? 'single' : 'tiled'))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition-colors hover:border-white/20 hover:text-white"
          >
            {layoutMode === 'tiled' ? (
              <>
                <Maximize2 className="h-3 w-3 text-slate-400" />
                Skupienie
              </>
            ) : (
              <>
                <LayoutGrid className="h-3 w-3 text-amber-400" />
                Kafelki (4)
              </>
            )}
          </button>

          {onRunAriaCommand && (
            <>
              <button
                type="button"
                disabled={busy}
                data-testid="btn-jedi-gui-github-sync"
                onClick={() =>
                  void onRunAriaCommand(
                    'Skonfiguruj GitHuba od nowa i synchronizację obustronną z repozytorium Linux_Jedi wszystko musi być dostępne dla AI na czacie'
                  )
                }
                className="hidden items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition-colors hover:border-sky-400/35 hover:text-sky-200 disabled:opacity-45 md:inline-flex"
              >
                <RefreshCw className="h-3 w-3 text-sky-400" />
                GitHub Sync
              </button>
              <button
                type="button"
                disabled={busy}
                data-testid="btn-jedi-gui-spacetime-tx"
                onClick={() =>
                  void onRunAriaCommand(
                    'Zsynchronizuj profil GUI Linux_Jedi v13.0-APEX (Omega_1 Delta-9 · Debian 12 Maximal · VM linux_jedi@OMEGA-1 · 214 jednostek floty)'
                  )
                }
                className="hidden items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition-colors hover:border-amber-400/35 hover:text-amber-200 disabled:opacity-45 lg:inline-flex"
              >
                <Zap className="h-3 w-3 text-amber-400" />
                Sync Omega_1
              </button>
            </>
          )}

          {compactMode && onNavigateTab && (
            <button
              type="button"
              data-testid="btn-jedi-gui-open-full-tab"
              onClick={() => onNavigateTab('remote_link')}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.09] bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white"
            >
              Pełny pulpit
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* Flat Hairline 6-Cell Architectural Telemetry Strip (2x3 wide cells — zero truncation) */}
      <div
        data-testid="linux-jedi-directives-strip"
        className="grid grid-cols-2 divide-x divide-y divide-white/[0.06] border-b border-white/[0.06] bg-[#090d16] sm:grid-cols-3"
      >
        {telemetryCells.map((cell) => (
          <div key={cell.label} className="px-3.5 py-2.5 font-mono">
            <div className="text-[9px] uppercase tracking-[0.12em] text-slate-500">{cell.label}</div>
            <div className={`mt-1 truncate text-[11px] font-medium tabular-nums ${cell.accent}`}>
              {cell.value}
            </div>
          </div>
        ))}
      </div>

      {/* Clean Single-Line Segmented Window Tabs */}
      <div className="flex items-center border-b border-white/[0.06] bg-[#0a0e16] px-4">
        <div className="flex items-center gap-1 overflow-x-auto omega-nav-scroll">
          {windowTabs.map((win) => {
            const Icon = win.icon;
            const isSelected = activeWindow === win.id;
            return (
              <button
                key={win.id}
                type="button"
                data-testid={`jedi-gui-win-tab-${win.id}`}
                onClick={() => {
                  if (win.id === 'live_vm_screen' && onFocusLiveVmScreen) {
                    onFocusLiveVmScreen();
                    return;
                  }
                  setActiveWindow(win.id);
                }}
                className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 font-mono text-[11px] transition-colors ${
                  isSelected
                    ? 'border-amber-400 font-medium text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                <span>{win.label}</span>
                <span className="text-[10px] text-slate-500 tabular-nums">{win.meta}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Desktop Workspace Body */}
      <div className="space-y-4 p-4">
        <GitHubLiveExplorerCard
          refreshSignal={githubRefreshSignal}
          lastUpdatedRepo={lastGithubRepo}
          lastUpdatedFolder={lastGithubFolder}
        />

        <div
          className={
            layoutMode === 'tiled'
              ? 'grid grid-cols-1 gap-4 xl:grid-cols-12'
              : 'grid grid-cols-1 gap-4'
          }
        >
          {/* WINDOW 3: Wayland GUI Terminal root@linux-jedi (NLRCI-v1 Natural Language + CLI) */}
          {(layoutMode === 'tiled' || activeWindow === 'wayland_terminal') && (
            <div
              data-testid="jedi-window-wayland-terminal"
              className={`rounded-xl border border-white/[0.07] bg-[#090d16] p-4 ${
                layoutMode === 'tiled' ? 'xl:col-span-6' : ''
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-emerald-400" />
                  <h3 className="font-display text-xs font-semibold uppercase tracking-[0.06em] text-slate-100">
                    Okno GUI 03 · Terminal ROOT (root@linux-jedi · NLRCI-v1)
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-emerald-400">
                  SYNC 1:1 Z CZATEM · UID=0
                </span>
              </div>

              <div className="mb-2.5 flex items-center gap-1.5 overflow-x-auto omega-nav-scroll">
                {[
                  { label: 'Status floty 214', cmd: 'sprawdź status wszystkich 214 statków w rejestrze floty' },
                  { label: 'Bridge All', cmd: 'pokaż status bridge all pomiędzy omega_1 a linux_jedi' },
                  { label: 'Ironclad Shield', cmd: 'sprawdź zabezpieczenia systemu i zagrożenia' },
                  { label: 'uname -a', cmd: 'uname -a' },
                  { label: 'free -h', cmd: 'free -h' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    disabled={guiTermRunning}
                    onClick={() => void handleExecGuiTerminal(preset.cmd)}
                    className="shrink-0 whitespace-nowrap rounded-md border border-white/[0.07] bg-[#0c1018] px-2.5 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-white/20 hover:text-white disabled:opacity-45"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div
                ref={termScrollRef}
                data-testid="jedi-window-wayland-terminal-log"
                className="max-h-56 space-y-2.5 overflow-y-auto rounded-lg border border-white/[0.06] bg-[#06090f] p-3 font-mono text-[11px]"
              >
                {sharedRootTerminalLog.map((item) => (
                  <div
                    key={item.id}
                    className="space-y-1 border-b border-white/[0.05] pb-2 last:border-b-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 text-emerald-400">
                      <span
                        className={`text-[9px] font-semibold uppercase tracking-wide ${
                          item.source === 'chat'
                            ? 'text-sky-400'
                            : item.source === 'gui_terminal'
                            ? 'text-emerald-400'
                            : 'text-slate-500'
                        }`}
                      >
                        [
                        {item.source === 'chat'
                          ? 'CZAT → NLRCI-v1'
                          : item.source === 'gui_terminal'
                          ? 'OKNO GUI 03'
                          : 'SYSTEM'}
                        ]
                      </span>
                      <span className="text-slate-500">root@linux-jedi:~#</span>
                      <span className="text-slate-100">{item.command}</span>
                    </div>
                    {item.shellEquivalent && item.shellEquivalent !== item.command && (
                      <div className="text-[10px] text-sky-400/80">$ {item.shellEquivalent}</div>
                    )}
                    <pre className="whitespace-pre-wrap break-words text-[10px] leading-relaxed text-slate-300">
                      {item.output}
                    </pre>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleExecGuiTerminal(guiTermInput);
                }}
                className="mt-2.5 flex gap-2"
              >
                <input
                  type="text"
                  value={guiTermInput}
                  onChange={(e) => setGuiTermInput(e.target.value)}
                  data-testid="jedi-gui-terminal-input"
                  placeholder="Polecenie ROOT językiem naturalnym lub CLI (np. sprawdź bridge all, free -h)..."
                  className="min-w-0 flex-1 rounded-lg border border-white/[0.08] bg-[#070a10] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-colors focus:border-amber-400/70"
                />
                <button
                  type="submit"
                  disabled={guiTermRunning}
                  data-testid="jedi-gui-terminal-submit"
                  className="rounded-lg border border-emerald-500/35 bg-emerald-500/[0.12] px-3.5 py-2 font-mono text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/[0.2] disabled:opacity-45"
                >
                  {guiTermRunning ? 'Wykonuję...' : 'Wykonaj'}
                </button>
              </form>
            </div>
          )}

          {/* WINDOW 1: Log & Delta-9 Database Inspector */}
          {(layoutMode === 'tiled' || activeWindow === 'log_db_inspector') && (
            <div
              data-testid="jedi-window-log-db-inspector"
              className={`rounded-xl border border-white/[0.07] bg-[#090d16] p-4 ${
                layoutMode === 'tiled' ? 'xl:col-span-6' : ''
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-sky-400" />
                  <h3 className="font-display text-xs font-semibold uppercase tracking-[0.06em] text-slate-100">
                    Okno GUI 01 · Audyt Logów &amp; Bazy Delta-9
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                  {state.omega1Sovereign?.databasesSyncedToOmega1?.length ?? 0} baz · SHA-256
                </span>
              </div>

              <div className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.06] bg-[#070a10]">
                {LOG_AND_DB_FINDINGS.map((item) => (
                  <div key={item.id} className="p-3 transition-colors hover:bg-white/[0.015]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="font-display text-xs font-semibold text-slate-100">
                        {item.title}
                      </div>
                      <span className="font-mono text-[10px] text-emerald-400">{item.status}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {item.needSummary}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-slate-500">
                        {item.implementedSolution}
                      </span>
                      {onRunAriaCommand && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void onRunAriaCommand(item.quickCommand)}
                          className="shrink-0 rounded-md border border-white/[0.09] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-sky-300 transition-colors hover:border-sky-400/40 hover:text-white disabled:opacity-45"
                        >
                          {item.actionLabel}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WINDOW 2: Interactive Rytmika-100 & Matematyka_97 Resonance Pyramid Simulator */}
          {(layoutMode === 'tiled' || activeWindow === 'resonance_pyramid') && (
            <div
              data-testid="jedi-window-resonance-pyramid"
              className={`rounded-xl border border-white/[0.07] bg-[#090d16] p-4 ${
                layoutMode === 'tiled' ? 'xl:col-span-6' : ''
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-amber-400" />
                  <h3 className="font-display text-xs font-semibold uppercase tracking-[0.06em] text-slate-100">
                    Okno GUI 02 · Piramida Rezonansu Rytmika-100
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-slate-500">
                  RECURSIVE_RESONANCE_v1
                </span>
              </div>

              <div className="space-y-3.5">
                <div className="rounded-lg border border-white/[0.06] bg-[#070a10] p-3.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <label htmlFor="jedi-energy-target-slider" className="text-slate-300">
                      Wsad Generatora <code className="text-sky-300">E_target</code>
                    </label>
                    <strong className="text-amber-300 tabular-nums">{targetEnergyPct}%</strong>
                  </div>
                  <input
                    id="jedi-energy-target-slider"
                    type="range"
                    min={15}
                    max={100}
                    value={targetEnergyPct}
                    onChange={(e) => setTargetEnergyPct(Number(e.target.value))}
                    className="mt-2 w-full accent-amber-400"
                  />

                  <div className="mt-3 flex items-center justify-between font-mono text-[11px]">
                    <label htmlFor="jedi-pyramid-depth-slider" className="text-slate-300">
                      Poziom Rekurencji <code className="text-sky-300">N_tier</code>
                    </label>
                    <strong className="text-sky-300 tabular-nums">Poziom {pyramidDepth}</strong>
                  </div>
                  <input
                    id="jedi-pyramid-depth-slider"
                    type="range"
                    min={1}
                    max={9}
                    value={pyramidDepth}
                    onChange={(e) => setPyramidDepth(Number(e.target.value))}
                    className="mt-2 w-full accent-sky-400"
                  />
                </div>

                {/* Flat 4-Cell Metric Strip */}
                <div className="grid grid-cols-2 divide-x divide-y divide-white/[0.06] rounded-lg border border-white/[0.06] bg-[#070a10] font-mono tabular-nums">
                  <div className="p-3">
                    <div className="text-[10px] text-slate-500">Optymalny Wsad X*</div>
                    <div
                      data-testid="jedi-resonance-optimal-x"
                      className="mt-1 text-base font-semibold text-emerald-300"
                    >
                      {resonanceMetrics.optimalFeedX} UWO
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="text-[10px] text-slate-500">Harmonia Tarczy</div>
                    <div className="mt-1 text-base font-semibold text-sky-300">
                      {resonanceMetrics.harmonicGhz} GHz
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="text-[10px] text-slate-500">Spójność Fazowa</div>
                    <div className="mt-1 text-base font-semibold text-amber-300">
                      {resonanceMetrics.phaseCoherencePct}%
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="text-[10px] text-slate-500">Zbieżność (f=f⁻¹)</div>
                    <div className="mt-1 text-base font-semibold text-slate-100">
                      {resonanceMetrics.singularityConvergence}
                    </div>
                  </div>
                </div>

                {onRunAriaCommand && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      data-testid="btn-jedi-send-resonance-to-aria"
                      onClick={() =>
                        void onRunAriaCommand(
                          `rozwiąż ${Math.max(2, Math.round(targetEnergyPct / 20))}*x + 8 = ${targetEnergyPct}`
                        )
                      }
                      className="flex-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-2 font-mono text-[11px] font-medium text-amber-200 transition-colors hover:border-amber-400/40 hover:bg-white/[0.07] disabled:opacity-45"
                    >
                      Przelicz w Matematyka_97 ({activeAiName})
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onRunAriaCommand('ewoluuj rdzeń systemu')}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2 font-mono text-[11px] text-slate-300 transition-colors hover:border-sky-400/40 hover:text-white disabled:opacity-45"
                    >
                      Ewoluuj Rdzeń
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* WINDOW 4: Live /proc & AI Integration Process Manager + 8K Midjourney Wallpaper */}
          {(layoutMode === 'tiled' ||
            activeWindow === 'proc_ai_monitor' ||
            activeWindow === 'wallpaper_8k') && (
            <div
              data-testid="jedi-window-proc-and-8k"
              className={`rounded-xl border border-white/[0.07] bg-[#090d16] p-4 ${
                layoutMode === 'tiled' ? 'xl:col-span-6' : ''
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-sky-400" />
                  <h3 className="font-display text-xs font-semibold uppercase tracking-[0.06em] text-slate-100">
                    Okno GUI 04 · Daemony /proc &amp; Kompozytor 8K
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-slate-500">
                  240× TPU v5p · 8K Photoreal
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12">
                {/* Left: Clean Hairline Daemons List */}
                <div className="divide-y divide-white/[0.05] rounded-lg border border-white/[0.06] bg-[#070a10] md:col-span-7">
                  {processes.map((proc) => (
                    <div
                      key={proc.pid}
                      className="flex items-center justify-between gap-2 px-3 py-2 font-mono text-[10px]"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium text-slate-200">
                          [{proc.pid}] {proc.name}
                        </div>
                        <div className="truncate text-slate-500">{proc.role}</div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-sky-300 tabular-nums">{proc.cpuPct}%</span>
                        <button
                          type="button"
                          onClick={() => handleBoostProcess(proc.pid)}
                          className={`rounded border px-2 py-0.5 transition-colors ${
                            proc.status === 'BOOSTED'
                              ? 'border-amber-500/35 bg-amber-500/[0.12] text-amber-300'
                              : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-white'
                          }`}
                        >
                          {proc.status === 'BOOSTED' ? 'BOOST' : 'Boost'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Right: Live 8K Desktop Wallpaper / Render Preview */}
                <div className="flex flex-col justify-between rounded-lg border border-white/[0.06] bg-[#070a10] p-2.5 md:col-span-5">
                  <figure className="overflow-hidden rounded-md border border-white/[0.06] bg-black">
                    <img
                      src={activeWallpaper.url}
                      alt={activeWallpaper.title}
                      referrerPolicy="no-referrer"
                      className="h-28 w-full object-cover"
                    />
                    <figcaption className="truncate border-t border-white/[0.05] bg-[#0c1018] px-2 py-1 font-mono text-[10px] text-slate-300">
                      {activeWallpaper.title}
                    </figcaption>
                  </figure>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {MIDJOURNEY_PHOTOREAL_8K_CATALOG.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedWallpaperIdx(idx)}
                        className={`rounded border px-1.5 py-0.5 font-mono text-[10px] transition-colors ${
                          selectedWallpaperIdx === idx
                            ? 'border-amber-400/50 bg-amber-500/[0.14] text-amber-200'
                            : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-white'
                        }`}
                      >
                        8K #{idx + 1}
                      </button>
                    ))}
                  </div>

                  {onRunAriaCommand && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void onRunAriaCommand(
                          `/imagine ${activeWallpaper.title} w 8K Midjourney v7 Ultra`
                        )
                      }
                      className="mt-2 w-full rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 font-mono text-[10px] font-medium text-amber-200 transition-colors hover:border-amber-400/40 hover:bg-white/[0.07] disabled:opacity-45"
                    >
                      Wyślij Render 8K na Czat
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          {/* WINDOW 5: Live VM Screen Transmission (noVNC / RFB WSS) */}
          {!onFocusLiveVmScreen && (layoutMode === 'tiled' || activeWindow === 'live_vm_screen') && (
            <div
              data-testid="jedi-window-live-vm-screen"
              className={layoutMode === 'tiled' ? 'xl:col-span-12' : ''}
            >
              <VmLiveScreenViewport state={state} compact />
            </div>
          )}
        </div>
      </div>
    </section>
  );
});
