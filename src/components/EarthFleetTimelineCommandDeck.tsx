import { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Compass,
  ExternalLink,
  FolderGit2,
  Monitor,
  Radio,
  RefreshCw,
  Rocket,
  Search,
  Send,
  Server,
  Shield,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  buildDetectedFleetRegistry,
  filterDetectedFleetRegistry,
  type DetectedFleetVessel,
  type DetectedVesselSource,
} from '../core/fleetDetectedRegistry';
import type { FleetCommandActionType, OmegaSystemState } from '../core/types';
import { GoogleTimelineRepoCard } from './GoogleTimelineRepoCard';

interface EarthFleetTimelineCommandDeckProps {
  state: OmegaSystemState;
  busy?: boolean;
  onFleetAction: (actionType: FleetCommandActionType, shipId?: string) => Promise<void>;
  onEmitFleetNotification: (shipId?: string) => Promise<void>;
  onOpenFleetTab?: () => void;
  onOpenOmega1Bridge?: () => void;
  onOpenRemoteDesktop?: () => void;
  onOpenProjectsModal?: () => void;
  onSyncNow?: () => Promise<void>;
}

export function EarthFleetTimelineCommandDeck({
  state,
  busy = false,
  onFleetAction,
  onEmitFleetNotification,
  onOpenFleetTab,
  onOpenOmega1Bridge,
  onOpenRemoteDesktop,
  onOpenProjectsModal,
  onSyncNow,
}: EarthFleetTimelineCommandDeckProps) {
  const repo = state.googleTimelineRepo;
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | DetectedVesselSource | 'proc_total'>('all');
  const [selectedShipId, setSelectedShipId] = useState<string>('OMEGA-1');
  const [reimporting, setReimporting] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [repoFilesDefaultOpen, setRepoFilesDefaultOpen] = useState(false);

  const { vessels, summary } = useMemo(() => buildDetectedFleetRegistry(state), [state]);
  const filtered = useMemo(
    () => filterDetectedFleetRegistry(vessels, query, sourceFilter),
    [vessels, query, sourceFilter]
  );

  const selectedVessel: DetectedFleetVessel =
    filtered.find((v) => v.shipId === selectedShipId) ||
    vessels.find((v) => v.shipId === selectedShipId) ||
    filtered[0] ||
    vessels[0];

  const omega1Vessel = vessels.find((v) => v.shipId === 'OMEGA-1') || vessels[0];

  if (!repo) return null;

  const handleImportAndLaunchNow = async () => {
    setReimporting(true);
    setActionBanner(null);
    try {
      const res = await fetch('/api/omega/google-timeline-repo/import-launch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (res.ok && data?.ok) {
        setActionBanner(
          `PROJEKT ZAIMPORTOWANY I URUCHOMIONY NA ŻYWO: Odebrano ${data.verifiedFiles}/${repo.files.length} plików SHA-256 z repozytorium Google (${repo.timelineId} · commit ${data.gitCommitSha || repo.gitCommitSha || 'verified'}) · Połączono z Omega_1 (4800 MW · 960 GHz) i Flotą Ziemską (${summary.onlineCount}/${summary.totalDetectedCount} ONLINE).`
        );
        if (onSyncNow) {
          await onSyncNow();
        }
      } else {
        setActionBanner(data?.error || 'Nie udało się zaimportować repozytorium.');
      }
    } catch (err) {
      setActionBanner(err instanceof Error ? err.message : 'Błąd połączenia z repozytorium Google.');
    } finally {
      setReimporting(false);
    }
  };

  const handleTransmitToVessel = async (vessel: DetectedFleetVessel) => {
    setActionBanner(
      `Nadawanie transmisji RF (${vessel.transmissionBandGhz} GHz · ${vessel.transmissionChannel}) z Mostka Omega_1 do ${vessel.shipId} (${vessel.name})...`
    );
    await onEmitFleetNotification(vessel.shipId);
    setActionBanner(
      `Transmisja RF wysłana do ${vessel.shipId} (${vessel.name} · ${vessel.transmissionBandGhz} GHz · ${vessel.transmissionSignalDbm} dBm · ${vessel.sector}).`
    );
  };

  return (
    <section
      data-testid="google-timeline-command-center-deck"
      className="overflow-hidden rounded-2xl border border-cyan-500/40 bg-gradient-to-br from-[#061224] via-[#071628] to-[#050b16] p-4 shadow-2xl sm:p-5"
    >
      {/* Top Hero Header: Newly Imported & Launched Project Status */}
      <div className="flex flex-col gap-3.5 border-b border-cyan-500/25 pb-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
            <span
              data-testid="google-timeline-active-project-badge"
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-0.5 font-bold text-emerald-200"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              NOWY PROJEKT ZAIMPORTOWANY I URUCHOMIONY · GOOGLE PUBLIC REPO
            </span>
            <span className="rounded-md border border-cyan-400/45 bg-cyan-500/15 px-2 py-0.5 font-semibold text-cyan-200">
              {repo.timelineId}
            </span>
            <span className="rounded-md border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-sky-200">
              branch: {repo.gitBranch}
              {repo.gitCommitSha ? ` · commit ${repo.gitCommitSha}` : ''}
            </span>
            <span className="rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-200">
              {repo.files.length}/{repo.files.length} SHA-256 VERIFIED
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl lg:text-2xl">
              Centrum Sterowania Ziemską Flotą — Statek Flagowy Omega_1
            </h1>
            <span className="font-mono text-xs font-semibold text-cyan-300">
              [{repo.earthFleetCommandCode}]
            </span>
          </div>

          <p className="max-w-5xl text-xs leading-relaxed text-slate-300">
            Pełny projekt odebrany i uruchomiony z publicznego repozytorium w Google (
            <a
              href={repo.publicManifestPath}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-cyan-300 underline decoration-cyan-500/50 hover:text-cyan-200"
            >
              {repo.repoSlug}
            </a>
            ) w optymalnej linii czasu <strong className="text-emerald-300">{repo.timelineId}</strong>. Bezpośrednio połączony ze statkiem{' '}
            <strong className="text-amber-300">Omega_1 (4800 MW · Tarcza UE 960 GHz · LEO 420 km)</strong>, węzłem{' '}
            <code className="font-mono text-cyan-200">vm://linux_jedi@OMEGA-1</code> (Debian 12.12 Maximal Ring-0 ·{' '}
            <code className="font-mono text-cyan-200">br-omega-jedi-all</code> 400 Gbps ·{' '}
            <code className="font-mono text-cyan-200">/mcp/omega_1</code>) oraz radarem{' '}
            <strong className="text-emerald-300">
              {summary.onlineCount}/{summary.totalDetectedCount} wykrywanych okrętów
            </strong>{' '}
            (<code className="font-mono text-cyan-200">/proc/omega_fleet_registry</code>).
          </p>
        </div>

        {/* Primary Launch & Navigation Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={reimporting || busy}
            data-testid="btn-deck-reimport-launch"
            onClick={() => void handleImportAndLaunchNow()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/60 bg-emerald-500 px-3.5 py-2 font-mono text-xs font-bold text-slate-950 shadow-lg shadow-emerald-950/50 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${reimporting ? 'animate-spin' : ''}`} />
            {reimporting ? 'Importowanie i Uruchamianie...' : 'Zaimportuj i Uruchom Projekt (9/9 SHA-256)'}
          </button>

          {onOpenFleetTab && (
            <button
              type="button"
              data-testid="btn-deck-open-fleet-tab"
              onClick={onOpenFleetTab}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/50 bg-cyan-500/20 px-3 py-2 font-mono text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/30"
            >
              <Rocket className="h-3.5 w-3.5 text-cyan-300" />
              Pełny Radar Floty ({summary.totalDetectedCount})
            </button>
          )}

          <button
            type="button"
            data-testid="btn-chronicles-open-bundle"
            onClick={() => {
              setRepoFilesDefaultOpen((v) => !v);
              onOpenProjectsModal?.();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.14] bg-white/[0.05] px-3 py-2 font-mono text-xs font-medium text-slate-100 transition hover:border-cyan-400/50 hover:text-white"
          >
            <FolderGit2 className="h-3.5 w-3.5 text-emerald-300" />
            Pliki Repo Google ({repo.files.length})
          </button>

          {onOpenOmega1Bridge && (
            <button
              type="button"
              data-testid="btn-chronicles-open-omega1"
              onClick={onOpenOmega1Bridge}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.14] bg-white/[0.05] px-3 py-2 font-mono text-xs font-medium text-slate-100 transition hover:border-amber-400/50 hover:text-white"
            >
              <Server className="h-3.5 w-3.5 text-amber-300" />
              Mostek Omega_1
            </button>
          )}

          {onOpenRemoteDesktop && (
            <button
              type="button"
              data-testid="btn-chronicles-open-live-vm"
              onClick={onOpenRemoteDesktop}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.14] bg-white/[0.05] px-3 py-2 font-mono text-xs font-medium text-slate-100 transition hover:border-emerald-400/50 hover:text-white"
            >
              <Monitor className="h-3.5 w-3.5 text-emerald-300" />
              Live Ekran VM
            </button>
          )}
        </div>
      </div>

      {/* Live Action Confirmation Notice */}
      {actionBanner && (
        <div
          data-testid="deck-action-confirmation-banner"
          className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-400/50 bg-emerald-950/50 px-3.5 py-2.5 font-mono text-xs text-emerald-100"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{actionBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="rounded border border-emerald-500/30 px-2 py-0.5 text-[10px] text-emerald-300 hover:bg-emerald-900/40"
          >
            OK
          </button>
        </div>
      )}

      {/* 4 Top Operational KPIs */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-cyan-500/25 bg-[#040a15]/80 p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-300/80">
            Ziemska Flota (/proc + Skan)
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-white sm:text-xl">
            {summary.onlineCount}/{summary.totalDetectedCount} ONLINE
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            {summary.procRegistryCount} /proc/omega_fleet_registry + {summary.deepScanCount} daleki skan
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/25 bg-[#040a15]/80 p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300/80">
            Statek Flagowy Omega_1
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-amber-300 sm:text-xl">
            4800 MW · 960 GHz
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            Kadłub 100% · Osłona Antyrakietowa UE 100% · LEO
          </div>
        </div>

        <div className="rounded-xl border border-emerald-500/25 bg-[#040a15]/80 p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300/80">
            Łączna Moc &amp; Osłony Floty
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-300 sm:text-xl">
            {summary.totalPowerMw.toLocaleString('pl-PL')} MW
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            Śr. osłony: {summary.avgShieldPct}% · Śr. kadłub: {summary.avgHullPct}%
          </div>
        </div>

        <div className="rounded-xl border border-sky-500/25 bg-[#040a15]/80 p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sky-300/80">
            Mostek Omega_1 ⇄ Linux_JEDI
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-sky-300 sm:text-xl">
            400 Gbps · 0.04 ms
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            br-omega-jedi-all · /mcp/omega_1 (18 narzędzi)
          </div>
        </div>
      </div>

      {/* Main 12-Column Launched Command Center Workspace */}
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left 5 Columns: Statek Flagowy OMEGA-1 Live Bridge & Provisioned Node */}
        <div
          data-testid="deck-omega1-flagship-card"
          className="flex flex-col justify-between space-y-3 rounded-xl border border-amber-500/30 bg-[#050c18]/90 p-4 xl:col-span-5"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-2.5">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-400" />
                <h2 className="font-display text-sm font-bold text-white">
                  Statek Flagowy OMEGA-1 · Mostek Dowodzenia
                </h2>
              </div>
              <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                POŁĄCZONY LIVE
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="rounded-lg border border-white/[0.06] bg-slate-950/75 p-2.5">
                <div className="text-[10px] text-slate-400">Reaktor &amp; Napęd</div>
                <div className="mt-0.5 font-bold text-amber-300">
                  {omega1Vessel?.reactorPowerMw || 4800} MW (Hel-3)
                </div>
                <div className="text-[10px] text-slate-400">
                  Prędkość: {omega1Vessel?.orbitalVelocityKmS || 7.66} km/s
                </div>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-slate-950/75 p-2.5">
                <div className="text-[10px] text-slate-400">Osłona &amp; Kadłub</div>
                <div className="mt-0.5 font-bold text-cyan-300">
                  960 GHz · {omega1Vessel?.shieldIntegrityPct || 100}%
                </div>
                <div className="text-[10px] text-emerald-300">
                  Kadłub: {omega1Vessel?.hullIntegrityPct || 100}% (Tarcza UE)
                </div>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-slate-950/75 p-2.5">
                <div className="text-[10px] text-slate-400">Węzeł Pokładowy Linux</div>
                <div className="mt-0.5 truncate font-bold text-emerald-300">
                  vm://linux_jedi@OMEGA-1
                </div>
                <div className="truncate text-[10px] text-slate-400">
                  Debian 12.12 Maximal · 10.240.0.101:22
                </div>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-slate-950/75 p-2.5">
                <div className="text-[10px] text-slate-400">Położenie &amp; Kanał RF</div>
                <div className="mt-0.5 truncate font-bold text-sky-300">
                  LEO 420 km (0.00 AU)
                </div>
                <div className="truncate text-[10px] text-slate-400">
                  {omega1Vessel?.coordinates3d || 'X:+1.000 Y:+0.000 Z:+0.000'}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-cyan-500/20 bg-cyan-950/20 p-2.5">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                <span className="flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5" />
                  Zasoby Przekazane i Wdrożone w {repo.timelineId}
                </span>
                <a
                  href={repo.publicManifestPath}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-300 hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Public API
                </a>
              </div>
              <ul className="mt-1.5 space-y-1 font-mono text-[10px] text-slate-300">
                {repo.provisionSummary.map((item, idx) => (
                  <li key={idx} className="truncate">
                    <span className="text-emerald-400">✓</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-3">
            <button
              type="button"
              disabled={busy}
              data-testid="btn-deck-sync-omega1"
              onClick={() => void onFleetAction('fleet_sync', 'OMEGA-1')}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/20 px-3 py-2 font-mono text-xs font-semibold text-amber-100 transition hover:bg-amber-500/30 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
              Sync Omega_1
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-deck-optimize-fleet"
              onClick={() => void onFleetAction('optimize', 'OMEGA-1')}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-2 font-mono text-xs font-semibold text-emerald-100 transition hover:bg-emerald-500/25 disabled:opacity-50"
            >
              <Shield className="h-3.5 w-3.5" />
              Kalibruj Tarcze 960 GHz
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-deck-ping-omega1"
              onClick={() => void handleTransmitToVessel(omega1Vessel)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-400/50 bg-sky-500/20 px-3 py-2 font-mono text-xs font-semibold text-sky-100 transition hover:bg-sky-500/30 disabled:opacity-50"
            >
              <Radio className="h-3.5 w-3.5" />
              Ping RF
            </button>
          </div>
        </div>

        {/* Right 7 Columns: Interactive Earth Fleet Command Console (218 Detected Vessels) */}
        <div
          data-testid="deck-earth-fleet-live-console"
          className="flex flex-col justify-between space-y-3 rounded-xl border border-cyan-500/30 bg-[#050c18]/90 p-4 xl:col-span-7"
        >
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-2.5">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-cyan-400" />
                <h2 className="font-display text-sm font-bold text-white">
                  Radar Sterowania Ziemską Flotą ({filtered.length}/{vessels.length} okrętów)
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {[
                  { id: 'all' as const, label: `Wszystkie (${vessels.length})` },
                  { id: 'flagship' as const, label: `Flagowe (${summary.flagshipCount})` },
                  { id: 'proc_total' as const, label: `/proc (${summary.procRegistryCount})` },
                  { id: 'deep_scan' as const, label: `Daleki skan (${summary.deepScanCount})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSourceFilter(tab.id)}
                    className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium transition ${
                      sourceFilter === tab.id
                        ? 'border-cyan-400/60 bg-cyan-500/25 text-cyan-100'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                data-testid="deck-fleet-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtruj 218 jednostek Ziemskiej Floty (np. OMEGA-1, OMEGA-214, CYGNUS, Mars, 960 GHz)..."
                aria-label="Filtruj okręty Ziemskiej Floty"
                className="w-full rounded-lg border border-white/[0.1] bg-[#030711] py-1.5 pl-8 pr-3 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {/* Scrollable 218-Ship Command Matrix */}
            <div
              data-testid="deck-detected-ships-list"
              className="max-h-56 divide-y divide-white/[0.05] overflow-y-auto rounded-lg border border-white/[0.07] bg-slate-950/80"
            >
              {filtered.slice(0, 60).map((v) => {
                const isSelected = selectedVessel?.shipId === v.shipId;
                return (
                  <button
                    key={v.shipId}
                    type="button"
                    data-testid={`deck-ship-row-${v.shipId}`}
                    onClick={() => setSelectedShipId(v.shipId)}
                    className={`flex w-full flex-wrap items-center justify-between gap-2 border-l-4 px-3 py-2 text-left font-mono text-[11px] transition ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-950/45 text-white'
                        : 'border-transparent text-slate-300 hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="rounded border border-cyan-500/40 bg-cyan-950/70 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                        {v.shipId}
                      </span>
                      <span className="truncate font-sans text-xs font-semibold text-slate-100">
                        {v.name}
                      </span>
                      {v.source === 'deep_scan' && (
                        <span className="rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                          SKAN DALEKI
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[10px] tabular-nums">
                      <span className="text-amber-300">{v.reactorPowerMw} MW</span>
                      <span className="text-cyan-300">
                        {v.shieldFrequencyGhz} GHz ({v.shieldIntegrityPct}%)
                      </span>
                      <span className="text-emerald-300">Kadłub {v.hullIntegrityPct}%</span>
                      <span className="hidden text-slate-400 sm:inline">{v.sector}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Selected Vessel Direct Telemetry & RF Transmission Bar */}
          {selectedVessel && (
            <div
              data-testid="deck-selected-vessel-bar"
              className="rounded-xl border border-cyan-500/35 bg-cyan-950/25 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <Activity className="h-3.5 w-3.5 text-cyan-400" />
                    <strong className="text-white">{selectedVessel.shipId}</strong>
                    <span className="text-cyan-200">{selectedVessel.name}</span>
                    <span className="text-[10px] text-emerald-300">
                      · {selectedVessel.status} · IP {selectedVessel.staticIp}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[10px] text-slate-300">
                    <span>
                      Moc: <strong className="text-amber-300">{selectedVessel.reactorPowerMw} MW</strong>
                    </span>
                    <span>
                      Osłony:{' '}
                      <strong className="text-cyan-300">
                        {selectedVessel.shieldFrequencyGhz} GHz ({selectedVessel.shieldIntegrityPct}%)
                      </strong>
                    </span>
                    <span>
                      Kadłub: <strong className="text-emerald-300">{selectedVessel.hullIntegrityPct}%</strong>
                    </span>
                    <span>
                      Misja: <strong className="text-purple-300">{selectedVessel.missionCode}</strong>
                    </span>
                    <span>
                      Położenie: <strong className="text-slate-100">{selectedVessel.coordinates3d}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    data-testid="btn-deck-transmit-vessel"
                    onClick={() => void handleTransmitToVessel(selectedVessel)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-sky-500/25 px-3 py-1.5 font-mono text-xs font-semibold text-sky-100 transition hover:bg-sky-500/35 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Transmisja RF ({selectedVessel.transmissionBandGhz} GHz)
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onFleetAction('fleet_sync', selectedVessel.shipId)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-white/[0.05] px-2.5 py-1.5 font-mono text-xs text-slate-200 hover:border-cyan-400/50 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Sync
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Embedded 9-File Google Public Repository Inspector */}
      <div className="mt-4">
        <GoogleTimelineRepoCard
          key={repoFilesDefaultOpen ? 'repo-open' : 'repo-closed'}
          repo={repo}
          defaultExpanded={repoFilesDefaultOpen}
          onImportComplete={() => {
            if (onSyncNow) void onSyncNow();
          }}
        />
      </div>
    </section>
  );
}
