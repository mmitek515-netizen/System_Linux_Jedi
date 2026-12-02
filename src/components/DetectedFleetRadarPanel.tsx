import {
  Activity,
  Compass,
  Radio,
  RefreshCw,
  Rocket,
  Search,
  Send,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildDetectedFleetRegistry,
  filterDetectedFleetRegistry,
  type DetectedFleetVessel,
  type DetectedVesselSource,
} from '../core/fleetDetectedRegistry';
import type { FleetCommandActionType, OmegaSystemState } from '../core/types';
import { GoogleTimelineRepoCard } from './GoogleTimelineRepoCard';

interface DetectedFleetRadarPanelProps {
  state: OmegaSystemState;
  busy?: boolean;
  onFleetAction: (actionType: FleetCommandActionType, shipId?: string) => Promise<void>;
  onEmitFleetNotification: (shipId?: string) => Promise<void>;
  onShowFullLegacyView?: () => void;
}

export function DetectedFleetRadarPanel({
  state,
  busy = false,
  onFleetAction,
  onEmitFleetNotification,
  onShowFullLegacyView,
}: DetectedFleetRadarPanelProps) {
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | DetectedVesselSource | 'proc_total'>('all');
  const [selectedShipId, setSelectedShipId] = useState<string>('OMEGA-1');
  const [txNotice, setTxNotice] = useState<string | null>(null);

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

  const handleSendTransmission = async (vessel: DetectedFleetVessel) => {
    setTxNotice(`Wysyłanie transmisji RF (${vessel.transmissionBandGhz} GHz) do ${vessel.shipId}...`);
    await onEmitFleetNotification(vessel.shipId);
    setTxNotice(
      `Transmisja do ${vessel.shipId} (${vessel.transmissionChannel} · ${vessel.transmissionSignalDbm} dBm) wysłana na czat.`
    );
  };

  return (
    <div data-testid="fleet-clean-detected-radar-view" className="space-y-4">
      {state.googleTimelineRepo && (
        <GoogleTimelineRepoCard repo={state.googleTimelineRepo} />
      )}
      {/* Top Clean Radar Header & 4 Summary KPIs */}
      <div className="rounded-xl border border-cyan-500/30 bg-[#080f1d] p-4 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] pb-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Rocket className="h-4 w-4 shrink-0 text-cyan-400" />
              <h2 className="font-display text-base font-bold text-slate-100">
                Wykrywane Okręty Floty · /proc/omega_fleet_registry ({summary.totalDetectedCount} jednostek)
              </h2>
              <span
                data-testid="fleet-detected-count-badge"
                className="rounded border border-emerald-500/45 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300"
              >
                {summary.onlineCount}/{summary.totalDetectedCount} ONLINE
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Czysty widok wykrywanych statków ({summary.procRegistryCount}/214 z terminala{' '}
              <code className="font-mono text-cyan-300">/proc/omega_fleet_registry</code> +{' '}
              {summary.deepScanCount} kontakty dalekiego zasięgu): telemetria, osłony, kadłub, misja, położenie 3D oraz bezpośrednia transmisja.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              data-testid="btn-detected-fleet-refresh"
              onClick={() => void onFleetAction('fleet_sync', selectedVessel?.shipId || 'OMEGA-1')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
              Odśwież skan ({summary.totalDetectedCount})
            </button>
            {onShowFullLegacyView && (
              <button
                type="button"
                data-testid="btn-toggle-legacy-fleet-panels"
                onClick={onShowFullLegacyView}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-slate-300 hover:border-slate-500 hover:text-white"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Pełne panele
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <div className="rounded-lg border border-white/[0.07] bg-slate-950/60 p-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Wykrywane okręty</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-cyan-300">
              {summary.totalDetectedCount}
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              {summary.procRegistryCount} /proc + {summary.deepScanCount} daleki skan
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-slate-950/60 p-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Telemetria mocy</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-amber-300">
              {summary.totalPowerMw.toLocaleString('pl-PL')} MW
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              {summary.flagshipCount} flagowych + {summary.procRegistryCount - summary.flagshipCount} wsparcia
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-slate-950/60 p-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Osłony &amp; Kadłub</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-300">
              {summary.shieldFrequencyGhz} GHz · {summary.avgHullPct}%
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              Śr. integralność osłon: {summary.avgShieldPct}%
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-slate-950/60 p-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Transmisja Floty</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-sky-300">
              958–967 GHz
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              Mostek br-omega-jedi-all · LIVE RF
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-slate-900/70 p-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            data-testid="input-search-detected-ships"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Szukaj wśród 218 okrętów (np. OMEGA-214, CYGNUS, Mars, 960 GHz)..."
            aria-label="Szukaj wykrywanych okrętów"
            className="w-full rounded-lg border border-white/[0.1] bg-[#050811] py-2 pl-8 pr-3 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as const, label: `Wszystkie (${vessels.length})` },
            { id: 'proc_total' as const, label: `Terminal /proc (${summary.procRegistryCount})` },
            { id: 'flagship' as const, label: `Flagowe (${summary.flagshipCount})` },
            { id: 'deep_scan' as const, label: `Daleki skan (${summary.deepScanCount})` },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setSourceFilter(btn.id)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                sourceFilter === btn.id
                  ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                  : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail Grid: 218 Detected Ships + Live Selected Vessel Telemetry/Transmission */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-slate-900/75 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] bg-slate-950/70 px-3.5 py-2.5">
              <span className="font-mono text-xs font-semibold text-slate-200">
                Wykaz Wykrywanych Jednostek ({filtered.length}/{vessels.length})
              </span>
              <span className="font-mono text-[10px] text-cyan-300">
                Kliknij okręt, aby otworzyć telemetrię i transmisję
              </span>
            </div>

            <div
              data-testid="detected-ships-list"
              className="max-h-[620px] divide-y divide-white/[0.05] overflow-y-auto"
            >
              {filtered.map((v) => {
                const isSelected = selectedVessel?.shipId === v.shipId;
                return (
                  <button
                    key={v.shipId}
                    type="button"
                    data-testid={`detected-ship-row-${v.shipId}`}
                    onClick={() => setSelectedShipId(v.shipId)}
                    className={`block w-full border-l-4 px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-950/35'
                        : 'border-transparent hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className="rounded border border-cyan-500/40 bg-cyan-950/60 px-1.5 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
                          {v.shipId}
                        </span>
                        <span className="truncate text-xs font-semibold text-slate-100">{v.name}</span>
                        {v.source === 'deep_scan' && (
                          <span className="rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                            SKAN DALEKI
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[10px] font-semibold text-emerald-300">
                        {v.status} · {v.transmissionBandGhz} GHz
                      </span>
                    </div>

                    <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[10px] text-slate-400 sm:grid-cols-3">
                      <div>
                        Telemetria:{' '}
                        <span className="text-amber-300">{v.reactorPowerMw} MW</span> ·{' '}
                        <span className="text-slate-200">{v.orbitalVelocityKmS} km/s</span>
                      </div>
                      <div>
                        Osłony:{' '}
                        <span className="text-cyan-300">
                          {v.shieldFrequencyGhz} GHz ({v.shieldIntegrityPct}%)
                        </span>
                      </div>
                      <div>
                        Kadłub:{' '}
                        <span
                          className={
                            v.hullIntegrityPct >= 90
                              ? 'text-emerald-300'
                              : v.hullIntegrityPct >= 75
                              ? 'text-amber-300'
                              : 'text-rose-300'
                          }
                        >
                          {v.hullIntegrityPct}%
                        </span>
                      </div>
                      <div className="truncate sm:col-span-2">
                        Położenie: <span className="text-slate-200">{v.sector}</span> ({v.distanceAu} AU)
                      </div>
                      <div className="truncate">
                        Transmisja:{' '}
                        <span className="text-sky-300">{v.transmissionSignalDbm} dBm</span>
                      </div>
                      <div className="col-span-2 truncate sm:col-span-3">
                        Misja: <span className="text-purple-300">{v.missionCode}</span> ({v.missionProgressPct}%) ·{' '}
                        <span className="text-slate-400">{v.coordinates3d}</span>
                      </div>
                    </div>
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <div className="p-6 text-center font-mono text-xs text-slate-400">
                  Brak wykrywanych okrętów pasujących do filtra „{query}”.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Selected Vessel Detailed Telemetry, Shields, Hull, Mission, Position & Transmission */}
        <div className="min-w-0 xl:col-span-5">
          {selectedVessel && (
            <div
              data-testid="selected-detected-vessel-dossier"
              className="space-y-3 rounded-xl border border-cyan-500/35 bg-slate-900/90 p-4 shadow-xl"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/[0.06] pb-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-cyan-400/50 bg-cyan-500/15 px-2 py-0.5 font-mono text-xs font-bold text-cyan-200">
                      {selectedVessel.shipId}
                    </span>
                    <span className="font-mono text-[10px] text-emerald-300">{selectedVessel.status}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-white">{selectedVessel.name}</h3>
                  <p className="text-[11px] text-slate-400">{selectedVessel.classRole}</p>
                </div>
                <span className="font-mono text-[10px] text-slate-400">IP: {selectedVessel.staticIp}</span>
              </div>

              {/* Telemetria */}
              <div className="rounded-lg border border-white/[0.07] bg-slate-950/75 p-3">
                <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold text-amber-300">
                  <Activity className="h-3.5 w-3.5" /> TELEMETRIA NA ŻYWO
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-slate-300">
                  <div>Moc reaktora: <strong className="text-amber-200">{selectedVessel.reactorPowerMw} MW</strong></div>
                  <div>Produkcja O₂: <strong className="text-emerald-200">{selectedVessel.o2ProductionKgDay} kg/d</strong></div>
                  <div>Prędkość: <strong className="text-cyan-200">{selectedVessel.orbitalVelocityKmS} km/s</strong></div>
                  <div>Latencja linku: <strong className="text-sky-200">{selectedVessel.telemetryLatencyMs} ms</strong></div>
                </div>
              </div>

              {/* Osłony & Kadłub */}
              <div className="rounded-lg border border-white/[0.07] bg-slate-950/75 p-3 space-y-2.5">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-cyan-300">
                  <Shield className="h-3.5 w-3.5" /> OSŁONY I KADŁUB
                </div>
                <div>
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-slate-400">Osłony ({selectedVessel.shieldFrequencyGhz} GHz · {selectedVessel.shieldProtocol})</span>
                    <span className="font-bold text-cyan-300">{selectedVessel.shieldIntegrityPct}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                    <div
                      className="h-full bg-cyan-400"
                      style={{ width: `${Math.min(100, selectedVessel.shieldIntegrityPct)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-slate-400">Integralność kadłuba</span>
                    <span className="font-bold text-emerald-300">{selectedVessel.hullIntegrityPct}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                    <div
                      className="h-full bg-emerald-400"
                      style={{ width: `${Math.min(100, selectedVessel.hullIntegrityPct)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Misja */}
              <div className="rounded-lg border border-white/[0.07] bg-slate-950/75 p-3">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-bold text-purple-300">MISJA: {selectedVessel.missionCode}</span>
                  <span className="text-emerald-300">{selectedVessel.missionProgressPct}%</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{selectedVessel.missionObjective}</p>
              </div>

              {/* Położenie */}
              <div className="rounded-lg border border-white/[0.07] bg-slate-950/75 p-3 font-mono text-[11px] space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-cyan-300">
                  <Compass className="h-3.5 w-3.5" /> POŁOŻENIE CZASOPRZESTRZENNE
                </div>
                <div className="text-slate-200">{selectedVessel.sector} ({selectedVessel.distanceAu} AU)</div>
                <div className="text-amber-300">{selectedVessel.coordinates3d}</div>
              </div>

              {/* Transmisja do okrętu */}
              <div className="rounded-lg border border-sky-500/30 bg-sky-950/20 p-3 space-y-2.5">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="flex items-center gap-1.5 font-bold text-sky-300">
                    <Radio className="h-3.5 w-3.5 animate-pulse" /> TRANSMISJA DO OKRĘTU
                  </span>
                  <span className="text-emerald-300">{selectedVessel.transmissionLinkStatus}</span>
                </div>
                <div className="font-mono text-[11px] text-slate-300 space-y-0.5">
                  <div>Kanał: <strong className="text-sky-200">{selectedVessel.transmissionChannel}</strong></div>
                  <div>Pasmo / Sygnał: <strong className="text-amber-200">{selectedVessel.transmissionBandGhz} GHz · {selectedVessel.transmissionSignalDbm} dBm</strong></div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    data-testid="btn-transmit-to-selected-vessel"
                    onClick={() => void handleSendTransmission(selectedVessel)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-sky-400/50 bg-sky-500/20 px-3 py-2 font-mono text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-500/30 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Wyślij transmisję do {selectedVessel.shipId}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onFleetAction('fleet_sync', selectedVessel.shipId)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-2 font-mono text-xs text-slate-200 hover:border-cyan-400/50 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Sync
                  </button>
                </div>
                {txNotice && (
                  <div
                    data-testid="vessel-transmission-notice"
                    className="rounded border border-emerald-500/35 bg-emerald-950/35 px-2.5 py-1.5 font-mono text-[10px] text-emerald-200"
                  >
                    {txNotice}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
