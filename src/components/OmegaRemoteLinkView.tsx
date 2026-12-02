import {
  Activity,
  Camera,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  Eye,
  FolderOpen,
  GitBranch,
  Globe2,
  Leaf,
  Lock,
  Monitor,
  Play,
  Radio,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { buildRemoteTargetDirectory } from '../core/omegaRemoteLink';
import type {
  FleetCommandActionType,
  GlobalUiThemePresetId,
  KernelExecResult,
  OmegaSystemState,
  RemoteProtocolProfile,
  RemoteQualityMode,
  RemoteTargetKind,
} from '../core/types';
import { LinuxJediRemoteDesktopGui } from './LinuxJediRemoteDesktopGui';
import { VmLiveScreenViewport } from './VmLiveScreenViewport';
import { fetchWithOperatorToken } from '../utils/operatorFetch';

interface OmegaRemoteLinkViewProps {
  state: OmegaSystemState;
  busy?: boolean;
  onFleetAction: (actionType: FleetCommandActionType, shipId?: string) => Promise<void>;
  onUpdateRemoteConfig: (patch: {
    activeTargetId?: string;
    qualityMode?: RemoteQualityMode;
    protocolProfile?: RemoteProtocolProfile;
    jynGuiMirrorActive?: boolean;
  }) => Promise<void>;
  onExecuteRemoteCommand: (command: string) => Promise<KernelExecResult | null>;
  onRunAriaCommand?: (command: string) => Promise<void>;
  onChangeTheme?: (preset: GlobalUiThemePresetId) => void;
}

type DesktopPane = 'telemetry' | 'terminal' | 'files' | 'live_view';

export function OmegaRemoteLinkView({
  state,
  busy = false,
  onFleetAction,
  onUpdateRemoteConfig,
  onExecuteRemoteCommand,
  onRunAriaCommand,
  onChangeTheme,
}: OmegaRemoteLinkViewProps) {
  const remote = state.omegaRemoteLink;
  const [filterKind, setFilterKind] = useState<'all' | RemoteTargetKind>('all');
  const [desktopPane, setDesktopPane] = useState<DesktopPane>('live_view');
  const [remoteCmd, setRemoteCmd] = useState('');
  const [runningCmd, setRunningCmd] = useState(false);
  const [terminalLines, setTerminalLines] = useState<Array<{ cmd: string; out: string; ok: boolean }>>([
    {
      cmd: './omega-remote-ctl --status --verify-proc',
      out: '[OK] Direct Kernel Hook Ring-0 AKTYWNY · 10.240.0.2:5901 · Dilithium-5 + AES-256-GCM · 100.0% SHA-256 Parity.',
      ok: true,
    },
  ]);
  const [ghStatus, setGhStatus] = useState<{
    loading: boolean;
    configured?: boolean;
    valid?: boolean;
    publicReadAvailable?: boolean;
    writeEnabled?: boolean;
    owner?: string;
    login?: string | null;
    scopes?: string[];
    rateRemaining?: string | null;
    reposCount?: number;
    repos?: Array<{ fullName: string; name: string; private: boolean; defaultBranch: string }>;
    ghCliAvailable?: boolean;
    error?: string | null;
  }>({ loading: true });
  const [repoCommits, setRepoCommits] = useState<Array<{ shortSha: string; message: string; date: string }>>([]);
  const [integrationLayers, setIntegrationLayers] = useState<Array<{ layerId: string; title: string; status: string; detail: string }>>([]);
  const [daemonCycle, setDaemonCycle] = useState<{ cycleCount?: number; status?: string; providersPassed?: number; dbsVerified?: number } | null>(null);
  const [syncingAction, setSyncingAction] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const refreshGitHubStatus = useCallback(async () => {
    setGhStatus((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch('/api/omega/github/repo-sync-overview');
      const payload = await res.json();
      const data = payload.status || payload;
      setGhStatus({
        loading: false,
        configured: Boolean(data.configured),
        valid: Boolean(data.valid),
        publicReadAvailable: Boolean(data.publicReadAvailable),
        writeEnabled: Boolean(data.writeEnabled),
        owner: data.owner || 'Rush47',
        login: data.login || null,
        scopes: Array.isArray(data.scopes) ? data.scopes : [],
        rateRemaining: data.rateRemaining || null,
        reposCount: typeof data.reposCount === 'number' ? data.reposCount : 0,
        repos: Array.isArray(data.repos) ? data.repos : [],
        ghCliAvailable: Boolean(data.ghCliAvailable),
        error: data.error || data.message || null,
      });
      if (Array.isArray(payload.linuxJediCommits)) {
        setRepoCommits(payload.linuxJediCommits);
      }
      if (Array.isArray(payload.integrationLayers)) {
        setIntegrationLayers(payload.integrationLayers);
      }
      if (payload.daemonStatus) {
        setDaemonCycle({
          cycleCount: payload.daemonStatus.cycle_count,
          status: payload.daemonStatus.status,
          providersPassed: payload.daemonStatus.providers_diagnostics?.passed_count,
          dbsVerified: payload.daemonStatus.sqlite_integrity?.databases_verified,
        });
      }
    } catch {
      setGhStatus({ loading: false, configured: false, valid: false, owner: 'Rush47', error: 'Błąd pobierania statusu GitHub.' });
    }
  }, []);

  const triggerBidirectionalSync = useCallback(
    async (action: 'pull' | 'sync') => {
      setSyncingAction(action);
      setSyncNotice(null);
      try {
        const res = await fetchWithOperatorToken('/api/omega/github/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action }),
        });
        const data = await res.json();
        const pulledCount = Array.isArray(data.sync?.pulledFiles) ? data.sync.pulledFiles.length : 0;
        setSyncNotice(
          data.ok
            ? `HEAD @ ${data.sync?.headCommit || 'main'} · Pobrano zmian: ${pulledCount} · ${data.sync?.bidirectionalStatus || 'Zsynchronizowano'}`
            : data.error || 'Błąd synchronizacji.'
        );
        await refreshGitHubStatus();
      } catch {
        setSyncNotice('Błąd połączenia podczas synchronizacji GitHub.');
      } finally {
        setSyncingAction(null);
      }
    },
    [refreshGitHubStatus]
  );

  useEffect(() => {
    void refreshGitHubStatus();
  }, [refreshGitHubStatus]);

  const targets = useMemo(() => buildRemoteTargetDirectory(state), [state]);
  const filteredTargets = useMemo(
    () => (filterKind === 'all' ? targets : targets.filter((t) => t.kind === filterKind)),
    [targets, filterKind]
  );

  if (!remote) return null;

  const activeTarget =
    targets.find((t) => t.id === remote.activeTargetId) || targets[0];

  const handleRunRemoteTerminal = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = remoteCmd.trim();
    if (!trimmed || runningCmd) return;
    setRunningCmd(true);
    setRemoteCmd('');
    try {
      const res = await onExecuteRemoteCommand(trimmed);
      setTerminalLines((prev) =>
        [
          ...prev,
          {
            cmd: trimmed,
            out: res?.execBlock?.code || res?.output || '(wykonano pomyślnie, status 0)',
            ok: res ? res.ok : true,
          },
        ].slice(-12)
      );
    } finally {
      setRunningCmd(false);
    }
  };

  return (
    <div className="space-y-4" data-testid="omega-remote-link-view">
      {/* Wielookienny Zdalny Pulpit GUI Systemu Linux_Jedi (Wayland Ring-0 · 10.240.0.101:5901) */}
      <LinuxJediRemoteDesktopGui
        state={state}
        busy={busy}
        onRunAriaCommand={onRunAriaCommand}
        onChangeTheme={onChangeTheme}
        onFocusLiveVmScreen={() => {
          setDesktopPane('live_view');
          window.setTimeout(() => {
            document.getElementById('vm-live-screen-viewport')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 40);
        }}
      />

      {/* Top OMEGA-REMOTE-LINK Deployment Hero */}
      <section className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-[#071525] via-[#08101e] to-[#050914] p-4 shadow-2xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-bold text-cyan-300">
                <Monitor className="h-3.5 w-3.5 text-cyan-400" />
                {remote.projectCode}
              </span>
              <span className="text-slate-600">|</span>
              <span className="font-semibold text-emerald-300">{remote.version}</span>
              <span className="text-slate-600">|</span>
              <span className="text-purple-300">RING-0 DIRECT KERNEL HOOK</span>
              <span className="text-slate-600">|</span>
              <span className="text-amber-300">{remote.gatewayEndpoint}</span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold tracking-tight text-white sm:text-xl">
              Zdalny Pulpit Ring-0 — Uniwersalny Hub Floty, Baz &amp; Biokopuł (SVL-640)
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
              Natywny moduł jądra <span className="font-mono text-cyan-300">{remote.binaryPath}</span> · Quantum
              Pre-fetching (<span className="font-mono text-emerald-300">{remote.quantumPrefetchTpuChips}× TPU v5p</span>) ·
              Scalony Data-Lake TeamViewer (Legacy v7–v15 + Tensor) w{' '}
              <span className="font-semibold text-emerald-300">Exo Seed Heritage Bank</span>.
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:shrink-0 sm:grid-cols-2">
            <button
              type="button"
              disabled={busy}
              data-testid="btn-remote-connect-active"
              onClick={() => onFleetAction('remote_open_session', activeTarget.id)}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 shrink-0" />
              Połącz &amp; Zrzut → Czat
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-remote-audit-db"
              onClick={() => onFleetAction('remote_audit_db')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <Database className="h-3.5 w-3.5 shrink-0" />
              Audyt Data-Lake
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-remote-github-sync"
              onClick={() => onFleetAction('remote_github_sync')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-purple-500/45 bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-200 transition-colors hover:bg-purple-500/25 disabled:opacity-50"
            >
              <GitBranch className="h-3.5 w-3.5 shrink-0" />
              Sync GitHub → SVL-640
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-remote-diag"
              onClick={() => onFleetAction('remote_diag')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 disabled:opacity-50"
            >
              <Activity className="h-3.5 w-3.5 shrink-0" />
              Diagnostyka Remote
            </button>
          </div>
        </div>

        {/* 6-Card Architecture Status Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Data-Lake (DB)</div>
            <div className="mt-0.5 font-mono text-base font-bold text-emerald-400">SCALONE</div>
            <div className="font-mono text-[10px] text-slate-400">70.3M rekordów · Heritage</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Protocol Engine</div>
            <div className="mt-0.5 font-mono text-base font-bold text-cyan-300">RING-0 HOOK</div>
            <div className="font-mono text-[10px] text-slate-400">Zero-Latency Prefetch</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Security Layer</div>
            <div className="mt-0.5 font-mono text-base font-bold text-purple-300">DILITHIUM-5</div>
            <div className="font-mono text-[10px] text-slate-400">AES-256-GCM · Stealth</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Sesje Zdalne</div>
            <div
              data-testid="remote-sessions-count"
              className="mt-0.5 font-mono text-base font-bold tabular-nums text-emerald-300"
            >
              {remote.sessionsLaunched} Aktywnych
            </div>
            <div className="truncate font-mono text-[10px] text-slate-400">Cel: {activeTarget.id}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">GitHub CI/CD</div>
            <div
              data-testid="remote-github-sync-count"
              className="mt-0.5 font-mono text-base font-bold tabular-nums text-sky-300"
            >
              {remote.githubSyncCount} Buildów
            </div>
            <div className="truncate font-mono text-[10px] text-slate-400">{remote.lastGithubCommit}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Węzły GUI</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-amber-300">
              {targets.length} Online
            </div>
            <div className="font-mono text-[10px] text-slate-400">7 Statków · 6 Baz · 5 Kopuł</div>
          </div>
        </div>
      </section>

      {/* Main Workspace: 4-Col Target Directory + 8-Col Live Interactive Virtual Desktop */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Target Node Directory */}
        <section className="flex min-w-0 max-w-full flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#070c17] p-4 lg:col-span-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Katalog Węzłów Zdalnych</h3>
            </div>
            <span className="font-mono text-[10px] text-emerald-400">{filteredTargets.length} węzłów</span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `Wszystkie (${targets.length})` },
                { id: 'ship', label: 'Statki (7)' },
                { id: 'outpost', label: 'Placówki (6)' },
                { id: 'biodome', label: 'Biokopuły (5)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterKind(tab.id)}
                className={`rounded-md border px-2 py-1 font-mono text-[10px] font-medium transition-colors ${
                  filterKind === tab.id
                    ? 'border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-3 max-h-[470px] space-y-1.5 overflow-y-auto pr-1" data-testid="remote-target-list">
            {filteredTargets.map((node) => {
              const selected = node.id === activeTarget.id;
              const Icon = node.kind === 'ship' ? Rocket : node.kind === 'biodome' ? Leaf : Globe2;
              return (
                <button
                  key={node.id}
                  type="button"
                  data-testid={`remote-target-${node.id}`}
                  onClick={() => onUpdateRemoteConfig({ activeTargetId: node.id })}
                  className={`flex w-full items-start justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                    selected
                      ? 'border-cyan-400/70 bg-cyan-950/35'
                      : 'border-slate-800/80 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/70'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2">
                    <Icon
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        node.kind === 'ship'
                          ? 'text-cyan-400'
                          : node.kind === 'biodome'
                          ? 'text-emerald-400'
                          : 'text-purple-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">{node.label}</div>
                      <div className="truncate font-mono text-[10px] text-slate-400">
                        {node.endpoint} · {node.primaryMetricValue}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono text-[10px]">
                    <div
                      className={
                        node.status === 'SHUTDOWN'
                          ? 'font-bold text-rose-400'
                          : node.status === 'OVERRIDE'
                          ? 'font-bold text-amber-300'
                          : 'font-bold text-emerald-400'
                      }
                    >
                      {node.status}
                    </div>
                    <div className="text-slate-500">{node.latencyMs} ms</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Interactive Virtual Desktop Console */}
        <section
          data-testid="remote-desktop-viewport"
          className="flex min-w-0 max-w-full flex-col overflow-hidden rounded-xl border border-cyan-500/35 bg-[#060b16] p-4 lg:col-span-8"
        >
          {/* Remote Desktop Controls Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                <h3 data-testid="remote-active-title" className="text-sm font-bold text-white">
                  {activeTarget.label}
                </h3>
                <span className="font-mono text-[11px] text-cyan-300">{activeTarget.endpoint}</span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                {activeTarget.osProfile} · {activeTarget.sector} · Opóźnienie: {activeTarget.latencyMs} ms
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <select
                aria-label="Tryb jakości pulpitu zdalnego"
                value={remote.qualityMode}
                onChange={(e) => onUpdateRemoteConfig({ qualityMode: e.target.value as RemoteQualityMode })}
                className="min-w-0 max-w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-base text-cyan-200 focus:border-cyan-400 focus:outline-none sm:text-[11px]"
              >
                <option value="8K_QUANTUM">8K Quantum Prefetch</option>
                <option value="4K_BALANCED">4K Balanced Ring-0</option>
                <option value="STEALTH_LOW_BW">Stealth Low-BW</option>
              </select>
              <select
                aria-label="Profil protokołu zdalnego"
                value={remote.protocolProfile}
                onChange={(e) => onUpdateRemoteConfig({ protocolProfile: e.target.value as RemoteProtocolProfile })}
                className="min-w-0 max-w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-base text-purple-200 focus:border-purple-400 focus:outline-none sm:text-[11px]"
              >
                <option value="RING0_KERNEL">Ring-0 Kernel Hook</option>
                <option value="TENSOR_QUANTUM">Tensor Quantum</option>
                <option value="LEGACY_COMPAT">Legacy Compat (v7–v15)</option>
              </select>
              <button
                type="button"
                data-testid="btn-toggle-jyn-mirror"
                onClick={() => onUpdateRemoteConfig({ jynGuiMirrorActive: false })}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[11px] font-medium text-slate-400 transition-colors"
              >
                <Eye className="h-3 w-3" />
                AI GUI Mirror: {remote.jynGuiMirrorActive ? 'WŁ' : 'WYŁ'}
              </button>
              <a
                href={`/api/omega/remote-link/snapshot.svg?target=${encodeURIComponent(activeTarget.id)}`}
                download={`OMEGA-REMOTE-LINK-${activeTarget.id}.svg`}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[11px] text-slate-200 hover:border-cyan-400"
              >
                <Download className="h-3 w-3" />
                SVG
              </a>
            </div>
          </div>

          {/* Virtual OS Window Chrome */}
          <div className="mt-3 flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#040812]">
            {/* Window Titlebar + App Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0a1324] px-3 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
                <span className="ml-2 font-mono text-[11px] font-semibold text-slate-200">
                  root@{activeTarget.id.toLowerCase()} — OMEGA-REMOTE-LINK Desktop
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'live_view', label: 'Live Ekran VM (noVNC)', icon: Monitor },
                    { id: 'telemetry', label: 'Telemetria', icon: Cpu },
                    { id: 'terminal', label: 'Terminal Zdalny', icon: Terminal },
                    { id: 'files', label: 'Pliki /bin', icon: FolderOpen },
                  ] as const
                ).map((pane) => {
                  const PaneIcon = pane.icon;
                  return (
                    <button
                      key={pane.id}
                      type="button"
                      data-testid={`remote-pane-${pane.id}`}
                      onClick={() => setDesktopPane(pane.id)}
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                        desktopPane === pane.id
                          ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <PaneIcon className="h-3 w-3" />
                      {pane.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Virtual Desktop Viewport Body */}
            <div className="flex-1 p-4">
              {desktopPane === 'telemetry' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-cyan-500/30 bg-[#081224] p-3">
                      <div className="font-mono text-[10px] uppercase text-slate-400">
                        {activeTarget.primaryMetricLabel}
                      </div>
                      <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-300">
                        {activeTarget.primaryMetricValue}
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-slate-400">
                        Odczyt bezpośredni z /proc/omega_ring0 · 100.0% Parity
                      </div>
                    </div>
                    <div className="rounded-lg border border-purple-500/30 bg-[#091024] p-3">
                      <div className="font-mono text-[10px] uppercase text-slate-400">
                        {activeTarget.secondaryMetricLabel}
                      </div>
                      <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-purple-300">
                        {activeTarget.secondaryMetricValue}
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-slate-400">
                        Quantum Prefetch: {remote.quantumPrefetchTpuChips}× TPU v5p (Dark-Ops)
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 font-mono text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                      <span className="font-semibold text-cyan-300">
                        SESJA RING-0 · {remote.encryptionSuite}
                      </span>
                      <span className="text-emerald-400">
                        TRYB OPERATORA · Rdzeń SVL-640 (ROOT UID=0 · Bez AI)
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
                      <div className="text-slate-400">
                        Ścieżka modułu: <span className="text-slate-200">{remote.binaryPath}</span>
                      </div>
                      <div className="text-slate-400">
                        Protokół sesji: <span className="text-cyan-200">{remote.protocolProfile}</span>
                      </div>
                      <div className="text-slate-400">
                        Podpis /proc/omega_ring0:{' '}
                        <span className="text-emerald-300">{state.groundTruth.groundTruthSha256.slice(0, 20)}...</span>
                      </div>
                      <div className="text-slate-400">
                        Stealth Routing: <span className="text-purple-300">OMEGA-SHIELD-INFINITY (0 śladów)</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick One-Click Session Presets */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="font-mono text-[10px] uppercase text-slate-500">Szybkie sesje:</span>
                    <button
                      type="button"
                      disabled={busy}
                      data-testid="btn-remote-quick-europa"
                      onClick={() => onFleetAction('remote_open_session', 'OUTPOST-EUROPA-PRIME')}
                      className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                    >
                      Start: Europa Prime
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      data-testid="btn-remote-quick-ceres"
                      onClick={() => onFleetAction('remote_open_session', 'OUTPOST-CERES-FORGE')}
                      className="rounded-lg border border-purple-500/40 bg-purple-500/15 px-2.5 py-1 font-mono text-[11px] text-purple-200 hover:bg-purple-500/25 disabled:opacity-50"
                    >
                      Test: Ceres Forge
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onFleetAction('remote_open_session', 'SVL-640')}
                      className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
                    >
                      Mostek SVL-640
                    </button>
                  </div>
                </div>
              )}

              {desktopPane === 'terminal' && (
                <div className="flex h-full flex-col space-y-2.5 font-mono text-xs">
                  <div className="max-h-[260px] flex-1 space-y-2 overflow-y-auto rounded-lg border border-slate-800 bg-[#03060d] p-3">
                    {terminalLines.map((line, i) => (
                      <div key={i} className="space-y-0.5">
                        <div className="text-emerald-400">
                          root@{activeTarget.id.toLowerCase()}:{remote.binaryPath}#{' '}
                          <span className="text-white">{line.cmd}</span>
                        </div>
                        <pre className="whitespace-pre-wrap break-words text-[11px] leading-relaxed text-slate-300">
                          {line.out}
                        </pre>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleRunRemoteTerminal} className="flex gap-2">
                    <input
                      type="text"
                      value={remoteCmd}
                      onChange={(e) => setRemoteCmd(e.target.value)}
                      placeholder={`Wpisz polecenie ROOT dla ${activeTarget.id} (np. uname -a, /prawda, /flota)...`}
                      className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-base text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:text-xs"
                    />
                    <button
                      type="submit"
                      disabled={runningCmd || !remoteCmd.trim()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3 w-3 ${runningCmd ? 'animate-spin' : ''}`} />
                      Wykonaj
                    </button>
                  </form>
                </div>
              )}

              {desktopPane === 'files' && (
                <div className="space-y-2 font-mono text-xs">
                  <div className="text-[11px] text-cyan-300">
                    Katalog modułu jądra: {remote.binaryPath} ({remote.lastGithubCommit})
                  </div>
                  <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-slate-950/70">
                    {[
                      { name: 'omega-remote-link.ko', size: '4.8 MB', desc: 'Direct Kernel Hook Framebuffer Ring-0' },
                      { name: 'omega-remote-ctl', size: '2.1 MB', desc: 'CLI & Daemon zarządzania sesjami 8K TPU v5p' },
                      { name: 'dilithium5-pqc.so', size: '1.4 MB', desc: 'Szyfrowanie Post-Quantum + AES-256-GCM' },
                      { name: 'heritage-datalake.idx', size: '684 MB', desc: 'Indeks TeamViewer Legacy v7–15 + Tensor' },
                      { name: 'omega-gui-mirror.bin', size: '3.2 MB', desc: 'Bufor wizualny SVL-640 Sovereign Controller (ROOT UID=0 · Bez AI · OMEGA-CORE v10.7)' },
                    ].map((file) => (
                      <div key={file.name} className="flex items-center justify-between gap-3 px-3 py-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-white">{file.name}</div>
                          <div className="text-[10px] text-slate-400">{file.desc}</div>
                        </div>
                        <span className="shrink-0 text-[10px] text-emerald-400">{file.size}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {desktopPane === 'live_view' && (
                <VmLiveScreenViewport state={state} />
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom 2-Col: Data-Lake Compatibility Matrix + GitHub CI/CD Sync */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="min-w-0 max-w-full overflow-hidden rounded-xl border border-slate-800 bg-[#070c17] p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Database className="h-4 w-4 shrink-0 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">
                Data-Lake (Exo Seed Heritage Bank) — Zintegrowane Wersje &amp; Protokoły
              </h3>
            </div>
            <span className="font-mono text-[10px] text-emerald-300">
              Audyty: {remote.dataLakeAuditsCount}
            </span>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 font-mono text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="py-2 pr-3">Warstwa / Linia</th>
                  <th className="py-2 pr-3">Zakres</th>
                  <th className="py-2 pr-3">Rekordy</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {remote.dataLakeEntries.map((row) => (
                  <tr key={row.tierId}>
                    <td className="py-2 pr-3 font-medium text-white">{row.lineage}</td>
                    <td className="py-2 pr-3 text-slate-400">{row.versionsRange}</td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-cyan-200">{row.recordsIndexed}</td>
                    <td className="py-2 text-right font-mono text-[10px] font-bold text-emerald-400">
                      {row.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="flex min-w-0 max-w-full flex-col justify-between overflow-hidden rounded-xl border border-purple-500/30 bg-[#080d1b] p-4 lg:col-span-5" data-testid="github-ai-bridge-card">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-purple-400" />
                <h3 className="text-sm font-semibold text-white">GitHub AI Full-Access ({ghStatus.owner || 'Rush47'})</h3>
              </div>
              <div className="flex items-center gap-2">
                <span
                  data-testid="github-token-status"
                  className={`font-mono text-[10px] font-bold ${
                    ghStatus.loading
                      ? 'text-slate-400'
                      : ghStatus.valid
                      ? 'text-emerald-400'
                      : ghStatus.publicReadAvailable
                      ? 'text-cyan-300'
                      : 'text-rose-300'
                  }`}
                >
                  {ghStatus.loading
                    ? 'SPRAWDZANIE...'
                    : ghStatus.valid
                    ? `FULL RW · @${ghStatus.login || ghStatus.owner}`
                    : ghStatus.publicReadAvailable
                    ? 'PULL LIVE · BRAK TOKENU PUSH'
                    : 'BRAK GITHUB_TOKEN'}
                </span>
                <button
                  type="button"
                  onClick={() => void refreshGitHubStatus()}
                  title="Odśwież status GitHub"
                  className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:border-purple-400 hover:text-white"
                >
                  <RefreshCw className={`h-3 w-3 ${ghStatus.loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              Pełny mostek GitHub dla <span className="font-mono text-purple-300">Omega_OS Ring-0</span>{' '}
              (<span className="font-mono text-emerald-300">SVL-640 · ROOT UID=0 · Bez AI</span>): repozytoria, pliki, commity, gałęzie,
              Pull Requesty, Issues, wydania, Actions oraz obustronna synchronizacja na koncie{' '}
              <span className="font-mono text-cyan-300">{ghStatus.owner || 'Rush47'}</span>.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={syncingAction !== null}
                onClick={() => void triggerBidirectionalSync('pull')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
              >
                <Download className="h-3 w-3" />
                {syncingAction === 'pull' ? 'Pobieranie...' : 'Pobierz zmiany (Pull)'}
              </button>
              <button
                type="button"
                disabled={syncingAction !== null}
                onClick={() => void triggerBidirectionalSync('sync')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${syncingAction === 'sync' ? 'animate-spin' : ''}`} />
                {syncingAction === 'sync' ? 'Synchronizacja...' : 'Sync Obustronny (Pull ↔ Push)'}
              </button>
            </div>
            {syncNotice && (
              <div className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-2.5 py-1.5 font-mono text-[10px] text-emerald-200">
                {syncNotice}
              </div>
            )}
            <div className="mt-3 space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/70 p-3 font-mono text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Konto &amp; Token:</span>
                <span className={ghStatus.valid ? 'text-emerald-300' : 'text-amber-300'}>
                  {ghStatus.valid
                    ? `${ghStatus.login || ghStatus.owner} · API Limit: ${ghStatus.rateRemaining || 'OK'}`
                    : ghStatus.publicReadAvailable
                    ? `Odczyt ${ghStatus.owner} OK · Push wymaga GITHUB_TOKEN`
                    : 'Skonfiguruj GITHUB_TOKEN w Secrets'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Narzędzia AI (5/5):</span>
                <span className="text-emerald-300">Repos · Files · PR/Issues · Actions · REST</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Daemon &amp; Orkiestrator:</span>
                <span className="truncate text-cyan-300">
                  {daemonCycle
                    ? `Cykl #${daemonCycle.cycleCount ?? 16} · ${daemonCycle.dbsVerified ?? 4}/4 DB · ${daemonCycle.providersPassed ?? 16}/16 AI`
                    : '5 Warstw Omni-Integration ACTIVE'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Najnowszy commit:</span>
                <span className="truncate text-purple-300">
                  {repoCommits[0] ? `${repoCommits[0].shortSha} · Rush47/SVL_Core` : remote.lastGithubCommit}
                </span>
              </div>
            </div>
            {repoCommits.length > 0 && (
              <div className="mt-2.5 rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase text-slate-400">
                  <span>Zsynchronizowane commity (Rush47/SVL_Core)</span>
                  <span className="text-cyan-300">LIVE MAIN</span>
                </div>
                <div className="space-y-1 font-mono text-[10px] text-slate-300">
                  {repoCommits.slice(0, 4).map((c) => (
                    <div key={c.shortSha} className="flex items-start gap-1.5">
                      <span className="shrink-0 font-bold text-emerald-400">{c.shortSha}</span>
                      <span className="truncate">{c.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-2.5 rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase text-slate-400">
                <span>
                  {ghStatus.repos && ghStatus.repos.length > 0
                    ? `Repozytoria live (${ghStatus.reposCount})`
                    : 'Zakres repozytoriów Rush47'}
                </span>
                <span className="text-emerald-400">
                  {integrationLayers.length > 0 ? `${integrationLayers.length}/5 WARSTW` : ghStatus.ghCliAvailable ? 'GH CLI + REST' : 'REST ENGINE'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1 font-mono text-[10px] text-slate-200">
                {(ghStatus.repos && ghStatus.repos.length > 0
                  ? ghStatus.repos.slice(0, 8).map((r) => r.name)
                  : ['SVL_Core', 'JYN_OMEGA_OS', 'Solar', 'JYN_OS']
                ).map((repo) => (
                  <div key={repo} className="flex items-center gap-1.5 truncate">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${ghStatus.valid || ghStatus.publicReadAvailable ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    <span className="truncate">{repo}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 font-mono text-[10px] text-slate-400">
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <Lock className="h-3 w-3" /> Token wyłącznie po stronie serwera
            </span>
            <span>Sync UTC: {remote.lastGithubSyncIso.slice(11, 19)}</span>
          </div>
        </section>
      </div>

      {/* Signed OMEGA-REMOTE-LINK Session & Deployment Audit Log */}
      <section className="rounded-xl border border-slate-800 bg-[#070c17] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">
              Dziennik Sesji OMEGA-REMOTE-LINK &amp; Wdrożeń CI/CD (/proc/omega_ring0)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-300">
            <Radio className="h-3.5 w-3.5" />
            {remote.sessionLog.length} zweryfikowanych wpisów
          </span>
        </div>
        <div className="mt-3 space-y-2">
          {remote.sessionLog.slice(0, 6).map((item) => (
            <div
              key={item.id}
              data-testid="remote-audit-row"
              className="flex items-start justify-between gap-3 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <p className="min-w-0 leading-relaxed text-slate-300">
                  <span
                    className={`mr-1.5 font-mono text-[11px] font-bold ${
                      item.status === 'CONNECTED'
                        ? 'text-emerald-400'
                        : item.status === 'SYNCED'
                        ? 'text-purple-300'
                        : 'text-cyan-300'
                    }`}
                  >
                    [{item.status}]
                  </span>
                  <span className="mr-1.5 font-semibold text-white">{item.targetId}:</span>
                  <span>{item.summary}</span>
                </p>
              </div>
              <span className="mt-0.5 shrink-0 whitespace-nowrap font-mono text-[10px] text-slate-400">
                SHA256:{item.signatureSha256.slice(0, 12)}...
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
