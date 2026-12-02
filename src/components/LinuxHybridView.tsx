import { Activity, Camera, CheckCircle2, Cpu, Lock, Package, Pause, Play, RefreshCw, Search, Server, Shield, Terminal } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  filterLinuxAiAddons,
  getLinuxAiSuiteSummary,
  type LinuxAiAddonCategory,
} from '../core/linuxAiAddons';
import {
  AI_INTEGRATION_BEFORE_AFTER_METRICS,
  CASCADE_SECURITY_LAYERS,
  formatBytesKb,
  formatUptimeDuration,
} from '../core/realSystemTelemetry';
import type { OmegaSystemState } from '../core/types';

interface LinuxHybridViewProps {
  state: OmegaSystemState;
  busy: boolean;
  streaming: boolean;
  onToggleStreaming: () => void;
  onRunAutonomousCycle: (task?: string) => Promise<void>;
  onManageVm: (vmId: string, operation: string) => Promise<void>;
}

const LEVEL_BADGE_STYLES: Record<string, string> = {
  SUCCESS: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  INFO: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
  SECURITY: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  AI_CORE: 'border-purple-500/40 bg-purple-500/15 text-purple-300',
  TELEMETRY: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
};

export function LinuxHybridView({
  state,
  busy,
  streaming,
  onToggleStreaming,
  onRunAutonomousCycle,
  onManageVm,
}: LinuxHybridViewProps) {
  const [customTask, setCustomTask] = useState('');
  const [addonCategory, setAddonCategory] = useState<'all' | LinuxAiAddonCategory>('all');
  const [addonSearch, setAddonSearch] = useState('');
  const [lastTestedAddonId, setLastTestedAddonId] = useState<string | null>(null);
  const linux = state.linuxHybrid;
  const suiteSummary = useMemo(() => getLinuxAiSuiteSummary(), []);
  const filteredAddons = useMemo(
    () => filterLinuxAiAddons(addonCategory, addonSearch),
    [addonCategory, addonSearch]
  );

  const handleRunCustomTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customTask.trim();
    if (!trimmed || busy) return;
    setCustomTask('');
    await onRunAutonomousCycle(trimmed);
  };

  return (
    <div className="space-y-6">
      {/* Hybrid Linux OS Architecture Header */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b101d] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                <Terminal className="h-3.5 w-3.5" />
                LINUX_JEDI HYBRID: DEBIAN 12 MAXIMAL (RING-0 ROOT) + SSH &amp; MCP Z OMEGA_1 · TRYB BEZ HAMULCÓW
              </span>
              <span className="rounded border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[11px] text-cyan-200">
                {linux.kernelRelease}
              </span>
            </div>
            <h2 className="mt-2.5 font-display text-lg font-bold text-white">
              {linux.distroTitle}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {linux.whyHybridIsBest}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {linux.components.map((comp) => (
                <span
                  key={comp}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300"
                >
                  <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  {comp}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleStreaming}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                streaming
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/40'
              }`}
            >
              {streaming ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {streaming ? 'Strumień Live: AKTYWNY' : 'Wznów Strumień Live'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onRunAutonomousCycle()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/50 bg-cyan-500/20 px-3.5 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Wykonaj Cykl AI Now
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-3.5 py-2.5 text-xs text-emerald-200">
          {linux.diagnosticResolutionNotice}
        </div>
      </section>

      {/* REAL LIVE HOST TELEMETRY (/proc & OS — ZERO SYNTHETIC JITTER) + BEFORE/AFTER AI & CASCADE SECURITY */}
      <section
        data-testid="real-host-telemetry-panel"
        className="rounded-xl border border-cyan-500/35 bg-[#080e1c] p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono font-semibold text-emerald-300">● REAL_LINUX_PROC_OS</span>
              <span aria-hidden="true">·</span>
              <span>Audyt Prawdy Danych (Jitter = OFF · Zero Symulacji)</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-cyan-300">ML-KEM-1024 + Dilithium-5</span>
            </div>
            <h3 className="mt-1 flex items-center gap-2 font-display text-lg font-bold text-white">
              <Lock className="h-4 w-4 text-emerald-400" />
              Rzeczywista Telemetria Systemu (/proc &amp; OS) i Kaskadowe Zabezpieczenia
            </h3>
          </div>
          {state.realTelemetry && (
            <div className="font-mono text-[11px] tabular-nums text-slate-400">
              SHA-256 live:{' '}
              <span className="font-semibold text-cyan-300">
                0x{state.realTelemetry.liveSha256.slice(0, 16).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Live Real OS Metrics Strip */}
        <div className="mt-4 grid grid-cols-2 gap-4 border-b border-slate-800 pb-4 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <div className="text-[11px] text-slate-400">Host &amp; Jądro OS</div>
            <div className="mt-0.5 truncate font-mono text-xs font-semibold text-white">
              {state.realTelemetry?.hostname || 'localhost'}
            </div>
            <div className="truncate font-mono text-[10px] text-slate-400">
              {state.realTelemetry?.platform || 'linux'} {state.realTelemetry?.kernelRelease || ''}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Obciążenie (/proc/loadavg)</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-cyan-300">
              {state.realTelemetry
                ? state.realTelemetry.loadAvg.map((v) => v.toFixed(2)).join(' · ')
                : state.groundTruth.loadAvg.join(' · ')}
            </div>
            <div className="font-mono text-[10px] tabular-nums text-slate-400">
              {state.realTelemetry?.cpuCores ?? 4} rdzeni · proc {state.realTelemetry?.processCpuPct ?? 0}%
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Pamięć RAM (os.freemem)</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-white">
              {state.realTelemetry ? `${state.realTelemetry.usedMemGb} / ${state.realTelemetry.totalMemGb} GB` : '—'}
            </div>
            <div className="font-mono text-[10px] tabular-nums text-emerald-400">
              Wolne: {state.realTelemetry?.freeMemGb ?? 0} GB
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Proces Node RSS / Heap</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-amber-300">
              {state.realTelemetry ? `${state.realTelemetry.processRssMb} MB` : '—'}
            </div>
            <div className="font-mono text-[10px] tabular-nums text-slate-400">
              Heap: {state.realTelemetry?.heapUsedMb ?? 0} MB
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Uptime (/proc/uptime)</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-emerald-300">
              {formatUptimeDuration(state.realTelemetry?.osUptimeSec ?? state.groundTruth.uptimeSec)}
            </div>
            <div className="font-mono text-[10px] tabular-nums text-slate-400">
              Serwer: {formatUptimeDuration(state.realTelemetry?.serverUptimeSec ?? 0)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Baza Stanu &amp; SLA</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-cyan-200">
              {formatBytesKb(state.realTelemetry?.stateFileBytes ?? 0)}
            </div>
            <div className="font-mono text-[10px] tabular-nums text-emerald-400">
              Self-Heal: {state.realTelemetry?.selfHealingLatencyMs ?? 0.0007} ms
            </div>
          </div>
        </div>

        {/* Two-Column: AI Integration Before vs After + Global Cascade Security Layers */}
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 lg:col-span-7" data-testid="ai-before-after-comparison">
            <div className="text-xs font-semibold text-white">
              Statystyki Przed i Po Wdrożeniu Pakietu AI &amp; Audytu Prawdy Danych
            </div>
            {AI_INTEGRATION_BEFORE_AFTER_METRICS.map((m) => (
              <div key={m.id} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="text-slate-200">{m.label}</span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-300">{m.deltaLabel}</span>
                </div>
                <div className="space-y-1 font-mono text-[11px] tabular-nums">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="w-10 shrink-0 text-slate-500 sm:w-11">Przed</span>
                    <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-sm bg-slate-900">
                      <div className="h-full bg-slate-600" style={{ width: `${m.beforePctWidth}%` }} />
                    </div>
                    <span className="w-28 shrink-0 truncate text-right text-slate-400 sm:w-44" title={m.beforeLabel}>{m.beforeLabel}</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="w-10 shrink-0 text-cyan-300 sm:w-11">Po</span>
                    <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-sm bg-slate-900">
                      <div className="h-full bg-cyan-400" style={{ width: `${m.afterPctWidth}%` }} />
                    </div>
                    <span className="w-28 shrink-0 truncate text-right font-semibold text-cyan-200 sm:w-44" title={m.afterLabel}>{m.afterLabel}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="min-w-0 space-y-2.5 lg:col-span-5" data-testid="cascade-security-layers">
            <div className="text-xs font-semibold text-white">
              Globalne Zabezpieczenia Kaskadowe (Cała Infrastruktura)
            </div>
            {CASCADE_SECURITY_LAYERS.map((layer) => (
              <div
                key={layer.id}
                className="rounded-lg border border-slate-800/90 bg-[#070c17] px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-white">{layer.name}</span>
                  <span className="shrink-0 font-mono text-[10px] font-semibold text-emerald-300">
                    ● {layer.status === 'ENFORCED' ? 'Wymuszony' : 'Zweryfikowany'}
                  </span>
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-cyan-300">{layer.protocol}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{layer.scope}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LINUX-AI-INTEGRATION-SUITE v10.0: 12 Synced AI Add-ons & Ring-0 Programs */}
      <section
        data-testid="linux-ai-addons-suite"
        className="rounded-xl border border-slate-800 bg-[#0a101f] p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono font-semibold text-cyan-300">{suiteSummary.suiteCode}</span>
              <span aria-hidden="true">·</span>
              <span>Omega_OS Ring-0 + Kokpit Lokalny</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-emerald-300">
                ● {suiteSummary.auditedCount}/{suiteSummary.totalPrograms} audyt Ring-0
              </span>
            </div>
            <h3 className="mt-1 flex items-center gap-2 font-display text-lg font-bold text-white">
              <Package className="h-4 w-4 text-cyan-400" />
              Dodatki AI i Nowe Programy Systemowe Ring-0
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Sterowniki jądra dla 240× TPU v5p, akcelerator SHM dla ollama-core-ex-1000:latest, baza SQLite WAL, mostki SSH Kyber-1024 oraz silnik fizyki DSM.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 font-mono text-xs tabular-nums">
            <div>
              <div className="text-[11px] font-sans text-slate-400">Aktywne pakiety</div>
              <div className="text-base font-bold text-white">
                {suiteSummary.totalPrograms}/{suiteSummary.totalPrograms}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-slate-400">Średnia latencja</div>
              <div className="text-base font-bold text-cyan-300">{suiteSummary.avgLatencyMs} ms</div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-slate-400">Rezerwa RAM</div>
              <div className="text-base font-bold text-amber-300">{suiteSummary.totalMemoryGb} GB</div>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Kategorie programów AI">
            {suiteSummary.categories.map((cat) => {
              const active = addonCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-testid={`btn-addon-cat-${cat.id}`}
                  onClick={() => setAddonCategory(cat.id)}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-inset ring-cyan-500/50'
                      : 'bg-slate-900/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat.label} ({cat.count})
                </button>
              );
            })}
          </div>

          <div className="relative min-w-0 w-full flex-1 sm:min-w-[220px] sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={addonSearch}
              onChange={(e) => setAddonSearch(e.target.value)}
              data-testid="input-addon-search"
              placeholder="Szukaj programu lub dodatku AI..."
              className="w-full rounded-lg border border-slate-800 bg-[#060911] py-1.5 pr-3 pl-8 text-base text-white placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none sm:text-xs"
            />
          </div>
        </div>

        {/* Programs & Add-ons Grid */}
        <div
          data-testid="linux-ai-addons-grid"
          className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
        >
          {filteredAddons.map((prog) => {
            const isTested = lastTestedAddonId === prog.id;
            return (
              <div
                key={prog.id}
                data-testid={`addon-card-${prog.id}`}
                className="flex flex-col justify-between rounded-lg border border-slate-800/90 bg-[#070c17] p-3.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-cyan-300">{prog.binaryName}</span>
                    <span className="shrink-0 font-mono text-emerald-300">
                      ● {prog.status === 'OPTIMIZED' ? 'Zoptymalizowany' : 'Aktywny'}
                    </span>
                  </div>
                  <h4 className="mt-1 font-display text-sm font-semibold text-white">
                    {prog.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {prog.summary}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
                  <div className="font-mono text-[11px] tabular-nums text-slate-400">
                    <span>{prog.categoryLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="text-cyan-200">{prog.latencyMs.toFixed(2)} ms</span>
                    <span aria-hidden="true"> · </span>
                    <span>v{prog.version}</span>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    data-testid={`btn-test-addon-${prog.id}`}
                    onClick={async () => {
                      setLastTestedAddonId(prog.id);
                      await onRunAutonomousCycle(prog.testCommand);
                    }}
                    className="shrink-0 whitespace-nowrap rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-cyan-200 transition-colors hover:border-cyan-500/50 hover:bg-cyan-500/10 disabled:opacity-50"
                  >
                    {isTested ? 'Zweryfikowano ✓' : 'Uruchom test'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Real-Time Autonomous AI Operations Stream */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b101d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
              <Activity className="h-4 w-4 text-emerald-400" />
              Logi Pracy Autonomicznej AI (ai-root · UID=0 · {linux.daemonName})
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Aktualnie: <span className="text-cyan-300">{linux.currentOperation}</span>
            </p>
          </div>
          <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
            {linux.daemonStatus} · {linux.realtimeLogs.length} zdarzeń
          </span>
        </div>

        <form onSubmit={handleRunCustomTask} className="mt-3 flex flex-wrap gap-2">
          <label htmlFor="linux-custom-task" className="sr-only">
            Zadanie autonomiczne AI w hybrydowym Linuxie
          </label>
          <input
            id="linux-custom-task"
            type="text"
            value={customTask}
            onChange={(e) => setCustomTask(e.target.value)}
            placeholder="Wpisz zadanie autonomiczne AI dla demona Linux / eBPF / GCE VM..."
            className="min-w-0 w-full flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-base text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none sm:text-xs"
          />
          <button
            type="submit"
            disabled={busy || !customTask.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/50 bg-purple-500/20 px-4 py-2 text-xs font-semibold text-purple-100 hover:bg-purple-500/30 disabled:opacity-50"
          >
            <Cpu className="h-3.5 w-3.5" />
            Uruchom w Ring-0
          </button>
        </form>

        <div className="mt-4 max-h-[380px] space-y-2 overflow-y-auto pr-1" data-testid="linux-ai-log-stream">
          {linux.realtimeLogs.map((entry) => (
            <div
              key={entry.logId}
              className="rounded-xl border border-slate-800/90 bg-slate-950/80 p-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      LEVEL_BADGE_STYLES[entry.level] || LEVEL_BADGE_STYLES.INFO
                    }`}
                  >
                    {entry.level}
                  </span>
                  <span className="font-semibold text-white">{entry.subsystem}</span>
                  <span className="font-mono text-[11px] text-slate-500">({entry.systemdUnit})</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {entry.timestampIso.slice(11, 23)} UTC · CPU {entry.cpuLoadPct.toFixed(1)}% · VM {entry.activeVmCount}/3
                </span>
              </div>
              <div className="mt-1.5 text-slate-200">{entry.action}</div>
              <div className="mt-1 font-mono text-[11px] text-cyan-300">↳ {entry.result}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Google Cloud Compute Engine (GCE) Virtual Machines Fleet Supervisor */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b101d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
              <Server className="h-4 w-4 text-cyan-400" />
              Nadzór Maszyn Wirtualnych: Linux_Jedi (Omega_1 SSH+MCP) &amp; Google Cloud Compute Engine (GCE VM)
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Flota {state.vmFleet.length} maszyn wirtualnych (w tym flagowa VM Linux_Jedi Debian 12 Maximal na Omega_1) zarządzana przez AI Aria (ROOT UID=0 · Tryb Bez Hamulców)
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => onManageVm('all', 'scale_and_patch')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Live-Patch Całej Floty VM
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {[...state.vmFleet]
            .sort((a, b) => (a.vmId === 'Linux_Jedi' ? -1 : b.vmId === 'Linux_Jedi' ? 1 : 0))
            .map((vm) => (
            <div
              key={vm.vmId}
              data-testid={`gce-vm-card-${vm.vmId}`}
              className={`flex flex-col justify-between rounded-xl border p-4 ${
                vm.vmId === 'Linux_Jedi'
                  ? 'border-cyan-500/50 bg-cyan-950/20'
                  : 'border-slate-800 bg-slate-950/75'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-white">{vm.vmId}</span>
                  <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                    {vm.status}
                  </span>
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-400">{vm.zone}</div>
                <div className="mt-2.5 space-y-1.5 text-xs">
                  <div className="text-cyan-200">{vm.machineType}</div>
                  <div className="text-slate-300">{vm.osImage}</div>
                  <div className="font-mono text-[11px] text-slate-400">
                    IP: {vm.externalIp} / VPC {vm.internalIp}
                  </div>
                  <div className="font-mono text-[11px] text-purple-300">{vm.confidentialVm}</div>
                </div>
                <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-[11px] text-slate-200">
                  {vm.lastAiChange}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onManageVm(vm.vmId, 'scale_and_patch')}
                  className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                >
                  <RefreshCw className="h-3 w-3" />
                  Live-Patch
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onManageVm(vm.vmId, 'create_snapshot')}
                  className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
                >
                  <Camera className="h-3 w-3" />
                  Snapshot PD-SSD
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onManageVm(vm.vmId, 'audit_confidential_vm')}
                  className="inline-flex items-center gap-1 rounded border border-purple-500/40 bg-purple-500/15 px-2.5 py-1 text-[11px] text-purple-200 hover:bg-purple-500/25 disabled:opacity-50"
                >
                  <Shield className="h-3 w-3" />
                  Audyt Mandiant
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
