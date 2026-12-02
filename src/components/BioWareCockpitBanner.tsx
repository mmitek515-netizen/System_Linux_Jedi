import { ArrowUpRight, Compass, RefreshCw, Rocket } from 'lucide-react';
import { useMemo, useState } from 'react';
import { buildBioWareGalaxySnapshot, getGalacticRelayEdges } from '../core/biowareGalaxy';
import type { FleetCommandActionType, OmegaSystemState } from '../core/types';

interface BioWareCockpitBannerProps {
  state: OmegaSystemState;
  busy?: boolean;
  onOpenBioWareGalaxy: () => void;
  onFleetAction: (actionType: FleetCommandActionType, shipId?: string) => Promise<void>;
  onSendDirectiveToChat: (prompt: string) => Promise<void>;
}

export function BioWareCockpitBanner({
  state,
  busy = false,
  onOpenBioWareGalaxy,
  onFleetAction,
  onSendDirectiveToChat,
}: BioWareCockpitBannerProps) {
  const [scanEpoch, setScanEpoch] = useState(0);
  const [selectedSectorId, setSelectedSectorId] = useState('sec-omega-core');

  const snapshot = useMemo(
    () => buildBioWareGalaxySnapshot(state, scanEpoch),
    [state, scanEpoch]
  );
  const relayEdges = useMemo(
    () => getGalacticRelayEdges(snapshot.sectors),
    [snapshot.sectors]
  );
  const activeSector =
    snapshot.sectors.find((s) => s.id === selectedSectorId) || snapshot.sectors[0];

  return (
    <section
      data-testid="bioware-cockpit-command-deck"
      className="min-w-0 max-w-full overflow-hidden rounded-xl border border-cyan-500/35 bg-[#080e1c] p-3.5 sm:p-4 lg:col-span-12"
    >
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Left: Compact Interactive BioWare Galactic Sector Mini-Map */}
        <div className="flex min-w-0 max-w-full flex-col justify-between overflow-hidden rounded-lg border border-slate-800 bg-[#050912] p-3 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-display font-semibold text-white">
              <Compass className="h-3.5 w-3.5 text-cyan-400" />
              Mapa Galaktyczna BioWare CIC
            </span>
            <span className="font-mono text-[11px] tabular-nums text-cyan-300">
              {snapshot.sectors.length} sektorów · {snapshot.avgTachyonLatencyMs.toFixed(2)} ms
            </span>
          </div>

          <svg
            viewBox="0 0 1000 560"
            role="img"
            aria-label="Podgląd mapy galaktycznej PROJECT-TACHYON-BIOWARE-APEX"
            className="mt-2 h-[168px] w-full cursor-crosshair select-none"
          >
            <g stroke="#1e293b" strokeWidth="1" fill="none" opacity="0.55">
              <circle cx="492" cy="286" r="110" strokeDasharray="3 5" />
              <circle cx="492" cy="286" r="230" strokeDasharray="4 6" />
              <circle cx="492" cy="286" r="370" strokeDasharray="3 8" />
            </g>
            {relayEdges.map((edge) => {
              const hot =
                edge.from.id === activeSector.id || edge.to.id === activeSector.id;
              return (
                <line
                  key={edge.id}
                  x1={edge.from.x}
                  y1={edge.from.y}
                  x2={edge.to.x}
                  y2={edge.to.y}
                  stroke={hot ? '#38bdf8' : '#1e3a5f'}
                  strokeWidth={hot ? 2.4 : 1.3}
                  opacity={hot ? 0.95 : 0.65}
                />
              );
            })}
            {snapshot.sectors.map((sec) => {
              const selected = sec.id === activeSector.id;
              const isCore = sec.id === 'sec-omega-core';
              return (
                <g
                  key={sec.id}
                  onClick={() => setSelectedSectorId(sec.id)}
                  className="cursor-pointer"
                >
                  {selected && (
                    <circle
                      cx={sec.x}
                      cy={sec.y}
                      r={isCore ? 28 : 22}
                      fill="#06b6d4"
                      fillOpacity="0.18"
                      stroke="#38bdf8"
                      strokeWidth="2"
                    />
                  )}
                  <circle
                    cx={sec.x}
                    cy={sec.y}
                    r={isCore ? 12 : 8.5}
                    fill="#081020"
                    stroke={selected ? '#38bdf8' : isCore ? '#f59e0b' : '#34d399'}
                    strokeWidth="2.8"
                  />
                  <text
                    x={sec.x + 16}
                    y={sec.y + 4}
                    fill={selected ? '#f8fafc' : '#94a3b8'}
                    fontSize="16"
                    fontWeight={selected ? '700' : '500'}
                    fontFamily="var(--font-mono)"
                  >
                    {sec.code}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2 font-mono text-[11px] text-slate-400">
            <span className="truncate text-cyan-200">{activeSector.name}</span>
            <span className="shrink-0 tabular-nums">{activeSector.carrierThz} THz · {activeSector.snrDb} dB</span>
          </div>
        </div>

        {/* Right: Project BioWare Tactical Summary, Sequential Pipeline Deltas & Direct Controls */}
        <div className="flex min-w-0 max-w-full flex-col justify-between gap-3 overflow-hidden lg:col-span-7">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:flex-nowrap">
            <div className="min-w-0 w-full sm:w-auto sm:flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="break-all font-mono font-semibold text-cyan-300">PROJECT-TACHYON-BIOWARE-APEX</span>
                <span aria-hidden="true">·</span>
                <span>Wdrożony na SVL-640 i lokalnie</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-emerald-300">● Aktywny</span>
              </div>
              <h2 className="mt-1 font-display text-base font-bold tracking-tight text-white sm:text-lg">
                Moduł Galaktyczny BioWare, Rój Floty i Potok Szeregowy End-to-End
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {activeSector.codexSummary}
              </p>
            </div>

            <button
              type="button"
              data-testid="btn-open-bioware-galaxy-full"
              onClick={onOpenBioWareGalaxy}
              className="inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/25 sm:whitespace-nowrap sm:px-3.5"
            >
              Otwórz mapę galaktyki
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>

          {/* 4-Column Sequential End-to-End Metrics Strip */}
          <div className="grid grid-cols-2 gap-3 border-y border-slate-800/90 py-3 sm:grid-cols-4">
            {snapshot.pipelineMetrics.map((m) => (
              <div key={m.id}>
                <div className="truncate text-[11px] text-slate-400">{m.label}</div>
                <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-white">
                  {m.afterValue}
                  <span className="ml-0.5 text-xs font-normal text-slate-400">{m.unit}</span>
                </div>
                <div className="font-mono text-[10px] tabular-nums text-emerald-400">
                  przed: {m.beforeValue}{m.unit}
                </div>
              </div>
            ))}
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="btn-cockpit-bioware-scan"
                onClick={() => setScanEpoch((prev) => prev + 1)}
                className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/50 hover:text-white sm:whitespace-nowrap sm:px-3"
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                Odśwież skan ({activeSector.code})
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void onFleetAction('fleet_sync')}
                className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-500/20 disabled:opacity-50 sm:whitespace-nowrap sm:px-3"
              >
                <Rocket className="h-3.5 w-3.5 shrink-0" />
                Synchronizuj rój ({snapshot.swarmVectors.length} okrętów)
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void onSendDirectiveToChat(
                    `AI: Pokaż raport z sektora ${activeSector.name} (${activeSector.code}) i potwierdź działanie potoku szeregowego BioWare-Apex na SVL-640.`
                  )
                }
                className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-cyan-200 transition-colors hover:border-cyan-500/50 hover:text-white disabled:opacity-50 sm:whitespace-nowrap sm:px-3"
              >
                Raport sektora na czacie
              </button>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-slate-400">
              {snapshot.totalFleetPowerMw.toLocaleString('en-US')} MW · 240× TPU v5p
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
