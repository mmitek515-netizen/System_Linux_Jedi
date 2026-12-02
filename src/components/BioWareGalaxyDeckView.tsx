import { Compass, Crosshair, Layers, Navigation, Radio, RefreshCw, Rocket, Send, ShieldCheck, Sliders } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildBioWareGalaxySnapshot,
  getGalacticRelayEdges,
  type GalacticSectorNode,
} from '../core/biowareGalaxy';
import type { FleetCommandActionType, OmegaSystemState } from '../core/types';

interface BioWareGalaxyDeckViewProps {
  state: OmegaSystemState;
  busy?: boolean;
  onFleetAction: (actionType: FleetCommandActionType, shipId?: string) => Promise<void>;
  onSendDirectiveToChat: (prompt: string) => Promise<void>;
}

const STATUS_META: Record<
  GalacticSectorNode['status'],
  { label: string; glyph: string; toneClass: string; nodeStroke: string }
> = {
  PRIORITY_LINK: {
    label: 'Łącze priorytetowe',
    glyph: '◆',
    toneClass: 'text-cyan-300',
    nodeStroke: '#38bdf8',
  },
  ONLINE: {
    label: 'Nominalny',
    glyph: '●',
    toneClass: 'text-emerald-300',
    nodeStroke: '#34d399',
  },
  DEEP_SCAN: {
    label: 'Głęboki skan',
    glyph: '▲',
    toneClass: 'text-amber-300',
    nodeStroke: '#f59e0b',
  },
  LOCKED_PERIMETER: {
    label: 'Perymetr Iron-Dome',
    glyph: '■',
    toneClass: 'text-rose-300',
    nodeStroke: '#fb7185',
  },
};

const STARFIELD_POINTS: Array<{ x: number; y: number; r: number; o: number }> = [
  { x: 64, y: 58, r: 1.1, o: 0.45 },
  { x: 142, y: 210, r: 0.9, o: 0.35 },
  { x: 230, y: 84, r: 1.3, o: 0.5 },
  { x: 288, y: 412, r: 1.0, o: 0.4 },
  { x: 376, y: 66, r: 0.9, o: 0.35 },
  { x: 418, y: 368, r: 1.2, o: 0.45 },
  { x: 540, y: 152, r: 1.1, o: 0.4 },
  { x: 618, y: 318, r: 0.9, o: 0.35 },
  { x: 704, y: 68, r: 1.4, o: 0.5 },
  { x: 742, y: 468, r: 1.0, o: 0.4 },
  { x: 892, y: 214, r: 1.2, o: 0.45 },
  { x: 928, y: 440, r: 1.1, o: 0.4 },
  { x: 95, y: 472, r: 1.2, o: 0.42 },
  { x: 184, y: 392, r: 0.8, o: 0.32 },
  { x: 642, y: 498, r: 1.0, o: 0.38 },
  { x: 868, y: 74, r: 0.9, o: 0.35 },
];

export function BioWareGalaxyDeckView({
  state,
  busy = false,
  onFleetAction,
  onSendDirectiveToChat,
}: BioWareGalaxyDeckViewProps) {
  const [scanEpoch, setScanEpoch] = useState(0);
  const [selectedSectorId, setSelectedSectorId] = useState<string>('sec-omega-core');
  const [showRelays, setShowRelays] = useState(true);
  const [showSwarm, setShowSwarm] = useState(true);
  const [showTrajectories, setShowTrajectories] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [cursorCoords, setCursorCoords] = useState<{ x: number; y: number } | null>(null);

  const snapshot = useMemo(
    () => buildBioWareGalaxySnapshot(state, scanEpoch),
    [state, scanEpoch]
  );

  const relayEdges = useMemo(
    () => getGalacticRelayEdges(snapshot.sectors),
    [snapshot.sectors]
  );

  const selectedSector =
    snapshot.sectors.find((s) => s.id === selectedSectorId) || snapshot.sectors[0];

  const selectedSectorShips = useMemo(
    () => snapshot.swarmVectors.filter((v) => v.sectorId === selectedSector.id),
    [snapshot.swarmVectors, selectedSector.id]
  );

  const flagship = snapshot.sectors[0];

  const handleSvgMouseMove = (ev: React.MouseEvent<SVGSVGElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.round(((ev.clientX - rect.left) / rect.width) * 1000);
    const y = Math.round(((ev.clientY - rect.top) / rect.height) * 560);
    setCursorCoords({ x, y });
  };

  return (
    <div data-testid="bioware-galaxy-deck-view" className="space-y-4">
      {/* Top Aerospace Telemetry Ribbon */}
      <section className="rounded-xl border border-slate-800 bg-[#0a101f] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono font-semibold text-cyan-300">
                PROJECT-TACHYON-BIOWARE-APEX
              </span>
              <span aria-hidden="true">·</span>
              <span>Mostek Galaktyczny CIC</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-emerald-300">
                ● Potok szeregowy End-to-End (SQLite WAL)
              </span>
            </div>
            <h2 className="font-display text-xl font-bold tracking-tight text-white">
              Galaktyczna Matryca Dowodzenia Flotą i Hiperprzestrzenią
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="btn-bioware-rescan"
              onClick={() => setScanEpoch((prev) => prev + 1)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/50 hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5 text-cyan-400" />
              Skanuj sektory
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-bioware-sync-swarm"
              onClick={() => void onFleetAction('fleet_sync')}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-500/20 disabled:opacity-50"
            >
              <Rocket className="h-3.5 w-3.5" />
              Optymalizuj rój ({snapshot.swarmVectors.length})
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-bioware-send-directive"
              onClick={() =>
                void onSendDirectiveToChat(
                  `AI: Zamelduj pełny status sektora ${selectedSector.name} (${selectedSector.code}), latencji tachionowej ${selectedSector.tachyonLatencyMs} ms i trajektorii roju floty w projekcie PROJECT-TACHYON-BIOWARE-APEX.`
                )
              }
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Wyślij raport na czat
            </button>
          </div>
        </div>

        {/* Precision Key Readouts Strip */}
        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-800/90 pt-3 sm:grid-cols-4">
          <div>
            <div className="text-[11px] text-slate-400">Średnia latencja tachionowa</div>
            <div className="mt-0.5 flex items-baseline font-mono tabular-nums">
              <span className="text-xl font-bold text-cyan-300">{snapshot.avgTachyonLatencyMs.toFixed(2)}</span>
              <span className="ml-1 text-xs text-slate-400">ms</span>
            </div>
            <div className="text-[11px] font-mono text-emerald-400">vs 42.60 ms przed potokiem</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Przekaźniki głębokiej przestrzeni</div>
            <div className="mt-0.5 flex items-baseline font-mono tabular-nums">
              <span className="text-xl font-bold text-white">{snapshot.sectors.length}</span>
              <span className="ml-1 text-xs text-slate-400">węzłów / {snapshot.activeLinksCount} łączy</span>
            </div>
            <div className="text-[11px] text-slate-400">Kanał 2 GLOBAL · Zero szumu ziemskiego</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Moc reaktorów roju floty</div>
            <div className="mt-0.5 flex items-baseline font-mono tabular-nums">
              <span className="text-xl font-bold text-amber-300">
                {snapshot.totalFleetPowerMw.toLocaleString('en-US')}
              </span>
              <span className="ml-1 text-xs text-slate-400">MW</span>
            </div>
            <div className="text-[11px] text-slate-400">{snapshot.swarmVectors.length} jednostek · 8× DQST + SVL-640</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Klaster wykonawczy Ring-0</div>
            <div className="mt-0.5 flex items-baseline font-mono tabular-nums">
              <span className="text-xl font-bold text-emerald-300">240×</span>
              <span className="ml-1 text-xs text-slate-400">TPU v5p · 31.2%</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400">rev #{state.revision} · epoka skanu #{scanEpoch}</div>
          </div>
        </div>
      </section>

      {/* Main Split Stage: Interactive Galactic Map (8 cols) + BioWare Codex Tactical Inspector (4 cols) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Interactive Galactic Map Canvas */}
        <section className="flex min-w-0 max-w-full flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#070c17] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Compass className="h-4 w-4 text-cyan-400" />
              <span className="font-display font-semibold text-white">Mapa Galaktyczna CIC</span>
              <span className="text-slate-500" aria-hidden="true">/</span>
              <span className="font-mono text-[11px] text-slate-400">Kliknij sektor lub okręt, aby namierzyć</span>
            </div>

            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Warstwy mapy galaktycznej">
              {[
                { id: 'relays', label: 'Przekaźniki', active: showRelays, toggle: () => setShowRelays((v) => !v) },
                { id: 'swarm', label: 'Rój floty', active: showSwarm, toggle: () => setShowSwarm((v) => !v) },
                { id: 'traj', label: 'Trajektorie', active: showTrajectories, toggle: () => setShowTrajectories((v) => !v) },
                { id: 'grid', label: 'Siatka', active: showGrid, toggle: () => setShowGrid((v) => !v) },
              ].map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  data-testid={`btn-bioware-layer-${layer.id}`}
                  onClick={layer.toggle}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    layer.active
                      ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-inset ring-cyan-500/40'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {layer.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden bg-[#050912]">
            <svg
              viewBox="0 0 1000 560"
              role="img"
              aria-label="Interaktywna mapa galaktyczna BioWare CIC"
              data-testid="bioware-galaxy-svg"
              onMouseMove={handleSvgMouseMove}
              onMouseLeave={() => setCursorCoords(null)}
              className="h-[260px] w-full cursor-crosshair select-none sm:h-[480px]"
            >
              <defs>
                <radialGradient id="galacticCoreGlow" cx="50%" cy="51%" r="48%">
                  <stop offset="0%" stopColor="#0891b2" stopOpacity="0.18" />
                  <stop offset="55%" stopColor="#0f172a" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#050912" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect width="1000" height="560" fill="url(#galacticCoreGlow)" />

              {/* Polar Coordinate Rings & Crosshair Grid */}
              {showGrid && (
                <g stroke="#1e293b" strokeWidth="1" fill="none" opacity="0.65">
                  <circle cx={flagship.x} cy={flagship.y} r="95" strokeDasharray="3 5" />
                  <circle cx={flagship.x} cy={flagship.y} r="195" strokeDasharray="4 6" />
                  <circle cx={flagship.x} cy={flagship.y} r="310" strokeDasharray="4 8" />
                  <circle cx={flagship.x} cy={flagship.y} r="430" strokeDasharray="2 8" />
                  <line x1="0" y1={flagship.y} x2="1000" y2={flagship.y} opacity="0.45" />
                  <line x1={flagship.x} y1="0" x2={flagship.x} y2="560" opacity="0.45" />
                </g>
              )}

              {/* Deep Space Starfield */}
              <g>
                {STARFIELD_POINTS.map((pt, idx) => (
                  <circle key={idx} cx={pt.x} cy={pt.y} r={pt.r} fill="#94a3b8" opacity={pt.o} />
                ))}
              </g>

              {/* Tachyon Relay Lanes */}
              {showRelays &&
                relayEdges.map((edge) => {
                  const isConnectedToSelected =
                    edge.from.id === selectedSector.id || edge.to.id === selectedSector.id;
                  return (
                    <line
                      key={edge.id}
                      x1={edge.from.x}
                      y1={edge.from.y}
                      x2={edge.to.x}
                      y2={edge.to.y}
                      stroke={isConnectedToSelected ? '#38bdf8' : '#1e3a5f'}
                      strokeWidth={isConnectedToSelected ? 2 : 1.1}
                      strokeDasharray={isConnectedToSelected ? undefined : '5 5'}
                      opacity={isConnectedToSelected ? 0.9 : 0.65}
                    />
                  );
                })}

              {/* Predictive Swarm Trajectories from Flagship to Ships */}
              {showSwarm &&
                showTrajectories &&
                snapshot.swarmVectors.map((vec) => {
                  if (vec.autonomyMode === 'RING0_FLAGSHIP') return null;
                  const sector = snapshot.sectors.find((s) => s.id === vec.sectorId);
                  if (!sector) return null;
                  const isSelected = vec.sectorId === selectedSector.id;
                  return (
                    <line
                      key={`traj-${vec.shipId}`}
                      x1={sector.x}
                      y1={sector.y}
                      x2={vec.x}
                      y2={vec.y}
                      stroke={isSelected ? '#f59e0b' : '#475569'}
                      strokeWidth={isSelected ? 1.4 : 0.9}
                      strokeDasharray="2 3"
                      opacity={isSelected ? 0.9 : 0.55}
                    />
                  );
                })}

              {/* Fleet Swarm Vessels */}
              {showSwarm &&
                snapshot.swarmVectors.map((vec) => {
                  if (vec.autonomyMode === 'RING0_FLAGSHIP') return null;
                  const isSelected = vec.sectorId === selectedSector.id;
                  return (
                    <g
                      key={vec.shipId}
                      onClick={() => setSelectedSectorId(vec.sectorId)}
                      className="cursor-pointer"
                    >
                      <polygon
                        points={`${vec.x},${vec.y - 5} ${vec.x + 4.5},${vec.y + 4} ${vec.x - 4.5},${vec.y + 4}`}
                        fill={isSelected ? '#f59e0b' : '#38bdf8'}
                        stroke="#060911"
                        strokeWidth="1"
                      />
                    </g>
                  );
                })}

              {/* Galactic Sector Relay Nodes */}
              {snapshot.sectors.map((sector) => {
                const isSelected = sector.id === selectedSector.id;
                const isAnchor = sector.id === 'sec-omega-core';
                const meta = STATUS_META[sector.status];
                return (
                  <g
                    key={sector.id}
                    data-testid={`galaxy-node-${sector.id}`}
                    onClick={() => setSelectedSectorId(sector.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <>
                        <circle
                          cx={sector.x}
                          cy={sector.y}
                          r={isAnchor ? 26 : 21}
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth="1.5"
                          strokeDasharray="6 4"
                        />
                        <circle
                          cx={sector.x}
                          cy={sector.y}
                          r={isAnchor ? 17 : 13}
                          fill="#06b6d4"
                          fillOpacity="0.16"
                        />
                      </>
                    )}
                    <circle
                      cx={sector.x}
                      cy={sector.y}
                      r={isAnchor ? 10 : 7}
                      fill="#0a1224"
                      stroke={isSelected ? '#38bdf8' : meta.nodeStroke}
                      strokeWidth={isAnchor || isSelected ? 2.5 : 1.8}
                    />
                    <circle
                      cx={sector.x}
                      cy={sector.y}
                      r={isAnchor ? 3.5 : 2.5}
                      fill={isSelected ? '#e0f2fe' : meta.nodeStroke}
                    />
                    <text
                      x={sector.x + (isAnchor ? 16 : 12)}
                      y={sector.y - 4}
                      fill={isSelected ? '#f8fafc' : '#cbd5e1'}
                      fontSize={isAnchor ? '12' : '10.5'}
                      fontWeight={isSelected || isAnchor ? '700' : '500'}
                      fontFamily="var(--font-mono)"
                    >
                      {sector.code} · {sector.name.split(' (')[0]}
                    </text>
                    <text
                      x={sector.x + (isAnchor ? 16 : 12)}
                      y={sector.y + 10}
                      fill="#64748b"
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                    >
                      {sector.carrierThz} THz · {sector.tachyonLatencyMs.toFixed(2)} ms · {sector.assignedShipIds.length} jedn.
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Crosshair Coordinate HUD Overlay */}
            <div className="pointer-events-none absolute right-2 bottom-2 left-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-md border border-slate-800 bg-[#060911]/90 px-2 py-1 font-mono text-[10px] tabular-nums text-slate-300 sm:right-auto sm:bottom-3 sm:left-3 sm:gap-3 sm:px-2.5 sm:text-[11px]">
              <span className="inline-flex items-center gap-1 text-cyan-300">
                <Crosshair className="h-3 w-3" />
                {cursorCoords
                  ? `X:${String(cursorCoords.x).padStart(3, '0')} Y:${String(cursorCoords.y).padStart(3, '0')}`
                  : `CEL: ${selectedSector.code}`}
              </span>
              <span aria-hidden="true" className="text-slate-600">|</span>
              <span>SKALA: GALAKTYCZNA</span>
              <span aria-hidden="true" className="text-slate-600">|</span>
              <span>KOTWICA: SVL-640</span>
            </div>
          </div>

          {/* Quick Sector Selector Strip */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800/90 bg-[#080e1c] px-4 py-2.5">
            {snapshot.sectors.map((sec) => {
              const active = sec.id === selectedSector.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  data-testid={`btn-select-sector-${sec.code}`}
                  onClick={() => setSelectedSectorId(sec.id)}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    active
                      ? 'bg-cyan-500/20 font-semibold text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  {sec.code}
                </button>
              );
            })}
          </div>
        </section>

        {/* Right BioWare Codex Tactical Inspector */}
        <aside
          data-testid="bioware-sector-inspector"
          className="flex min-w-0 max-w-full flex-col justify-between overflow-hidden rounded-xl border border-slate-800 bg-[#0a101f] p-4 lg:col-span-4"
        >
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-cyan-300">
                  {selectedSector.code} · {selectedSector.regionLabel}
                </span>
                <span className={`font-mono font-medium ${STATUS_META[selectedSector.status].toneClass}`}>
                  {STATUS_META[selectedSector.status].glyph} {STATUS_META[selectedSector.status].label}
                </span>
              </div>
              <h3 className="mt-1 font-display text-lg font-bold text-white">
                {selectedSector.name}
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">{selectedSector.cluster}</p>
            </div>

            {/* Structured Precision Telemetry Grid */}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-slate-800 pb-4 text-xs">
              <div>
                <dt className="text-slate-400">Dystans od SVL-640</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white">
                  {selectedSector.distanceLy === 0
                    ? '0.00 ly (5.20 AU)'
                    : `${selectedSector.distanceLy.toLocaleString('en-US')} ly`}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Latencja tachionowa</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-cyan-300">
                  {selectedSector.tachyonLatencyMs.toFixed(2)} ms
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Nośna optyczna</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white">
                  {selectedSector.carrierThz.toFixed(1)} THz
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Stosunek SNR</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-emerald-300">
                  {selectedSector.snrDb.toFixed(1)} dB
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-400">Protokół łącza</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-200">{selectedSector.relayProtocol}</dd>
              </div>
            </dl>

            {/* Codex Tactical Briefing */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Radio className="h-3.5 w-3.5 text-cyan-400" />
                Karta taktyczna sektora (Codex)
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {selectedSector.codexSummary}
              </p>
            </div>

            {/* Stationed Vessels in Selected Sector */}
            <div className="border-t border-slate-800 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  Jednostki w sektorze ({selectedSectorShips.length})
                </span>
                <span className="font-mono text-[11px] text-slate-400">Rój predykcyjny</span>
              </div>
              {selectedSectorShips.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  Brak jednostek na stałej orbicie sektora — aktywny wyłącznie nasłuch optyczno-tachionowy.
                </p>
              ) : (
                <div className="mt-2 space-y-2">
                  {selectedSectorShips.map((ship) => (
                    <div
                      key={ship.shipId}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/90 bg-[#070c17] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium text-white">{ship.shipName}</div>
                        <div className="font-mono text-[11px] tabular-nums text-slate-400">
                          {ship.reactorPowerMw} MW · {ship.dqstActive ? 'DQST +22.4%' : 'Ring-0 Sovereign'}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void onFleetAction('remote_diag', ship.shipId)}
                        className="shrink-0 whitespace-nowrap rounded-md border border-slate-700 px-2 py-1 font-mono text-[11px] text-cyan-300 transition-colors hover:border-cyan-500/50 hover:bg-cyan-500/10 disabled:opacity-50"
                      >
                        Pinguj
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-800 pt-3">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void onSendDirectiveToChat(
                  `AI: Przeprowadź głęboki skan tachionowy sektora ${selectedSector.name} (${selectedSector.code}) przez sensory optyczne SVL-640.`
                )
              }
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <Navigation className="h-3.5 w-3.5" />
              Skan sektora
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onFleetAction('optimize')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white disabled:opacity-50"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Kalibruj rój
            </button>
          </div>
        </aside>
      </div>

      {/* Bottom Dual Telemetry Tray: Autonomous Swarm Fleet Matrix + Sequential End-to-End Benchmarks */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Autonomous Swarm Fleet Matrix */}
        <section
          data-testid="bioware-swarm-fleet-table"
          className="min-w-0 max-w-full overflow-hidden rounded-xl border border-slate-800 bg-[#0a101f] p-4 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                <Layers className="h-4 w-4 text-cyan-400" />
                Autonomiczny Rój Floty ({snapshot.swarmVectors.length} jednostek)
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Predykcyjna korekcja trajektorii i optymalizacja reaktorów w trybie szeregowym Ring-0
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-emerald-300">
              ● 8/9 DQST · SVL-640 Suwerenny
            </span>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                  <th className="pb-2 pr-3 font-medium">Jednostka</th>
                  <th className="pb-2 pr-3 font-medium">Sektor</th>
                  <th className="pb-2 pr-3 font-medium text-right">Reaktor</th>
                  <th className="pb-2 pr-3 font-medium text-right">Dryf traj.</th>
                  <th className="pb-2 font-medium text-right">Akcja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {snapshot.swarmVectors.map((vec) => {
                  const isFocused = vec.sectorId === selectedSector.id;
                  return (
                    <tr
                      key={vec.shipId}
                      onClick={() => setSelectedSectorId(vec.sectorId)}
                      className={`cursor-pointer transition-colors ${
                        isFocused ? 'bg-cyan-500/10' : 'hover:bg-slate-900/70'
                      }`}
                    >
                      <td className="py-2 pr-3">
                        <div className="font-medium text-slate-100">{vec.shipName}</div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {vec.autonomyMode === 'RING0_FLAGSHIP' ? 'Flagowiec Ring-0' : 'Rój predykcyjny · DQST'}
                        </div>
                      </td>
                      <td className="py-2 pr-3 text-slate-300">{vec.sectorName.split(' (')[0]}</td>
                      <td className="py-2 pr-3 whitespace-nowrap text-right font-mono tabular-nums text-amber-300">
                        {vec.reactorPowerMw} MW
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap text-right font-mono tabular-nums text-emerald-300">
                        {vec.trajectoryDriftDeg >= 0 ? `+${vec.trajectoryDriftDeg.toFixed(2)}°` : `${vec.trajectoryDriftDeg.toFixed(2)}°`}
                      </td>
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSectorId(vec.sectorId);
                            void onFleetAction('remote_diag', vec.shipId);
                          }}
                          className="whitespace-nowrap rounded border border-slate-700 px-2 py-1 font-mono text-[10px] text-cyan-300 hover:border-cyan-500/50 hover:bg-cyan-500/10 disabled:opacity-50"
                        >
                          Namierz
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Sequential End-to-End Pipeline Comparison (Przed vs Po) */}
        <section
          data-testid="bioware-sequential-pipeline-panel"
          className="min-w-0 max-w-full overflow-hidden rounded-xl border border-slate-800 bg-[#0a101f] p-4 lg:col-span-5"
        >
          <div className="border-b border-slate-800 pb-3">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
              <Sliders className="h-4 w-4 text-amber-400" />
              Potok Szeregowy End-to-End (Przed vs Po)
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Porównanie telemetrii SVL-640 przed i po przejściu z wątków równoległych na model szeregowy
            </p>
          </div>

          <div className="mt-3 space-y-4">
            {snapshot.pipelineMetrics.map((metric) => {
              const maxVal = Math.max(metric.beforeValue, metric.afterValue, 1);
              const beforePct = Math.max(6, Math.round((metric.beforeValue / maxVal) * 100));
              const afterPct = Math.max(4, Math.round((metric.afterValue / maxVal) * 100));
              return (
                <div key={metric.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-200">{metric.label}</span>
                    <span className="font-mono text-[11px] font-semibold text-emerald-300">
                      {metric.improvementLabel}
                    </span>
                  </div>

                  <div className="space-y-1 font-mono text-[11px] tabular-nums">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="w-10 shrink-0 text-slate-500 sm:w-12">Przed</span>
                      <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-sm bg-slate-900">
                        <div
                          className="h-full bg-slate-600"
                          style={{ width: `${beforePct}%` }}
                        />
                      </div>
                      <span className="w-28 shrink-0 truncate text-right text-slate-400 sm:w-40" title={metric.beforeLabel}>{metric.beforeLabel}</span>
                    </div>
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="w-10 shrink-0 text-cyan-300 sm:w-12">Po</span>
                      <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-sm bg-slate-900">
                        <div
                          className="h-full bg-cyan-400"
                          style={{ width: `${afterPct}%` }}
                        />
                      </div>
                      <span className="w-28 shrink-0 truncate text-right font-semibold text-cyan-200 sm:w-40" title={metric.afterLabel}>{metric.afterLabel}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
