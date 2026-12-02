import {
  CheckCircle2,
  Cpu,
  Download,
  FileText,
  Globe2,
  Layers,
  Lock,
  Power,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sprout,
  Wrench,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { buildLiveMeshGraph } from '../core/exoSeedCommand';
import { computeBoostedBiodomeO2, computeShipTelemetrySeries } from '../core/fleetTelemetry';
import type { FleetCommandActionType, OmegaSystemState } from '../core/types';

interface ExoSeedCentralCommandPanelProps {
  state: OmegaSystemState;
  busy?: boolean;
  onFleetAction: (actionType: FleetCommandActionType, shipId?: string) => Promise<void>;
}

export function ExoSeedCentralCommandPanel({
  state,
  busy = false,
  onFleetAction,
}: ExoSeedCentralCommandPanelProps) {
  const exo = state.exoSeedCommand;
  const defaultFlagshipId = state.fleetShips?.[0]?.shipId || 'OMEGA-1';
  const [selectedNodeId, setSelectedNodeId] = useState<string>(defaultFlagshipId);
  const [showShips, setShowShips] = useState(true);
  const [showOutposts, setShowOutposts] = useState(true);
  const [showLinks, setShowLinks] = useState(true);
  const [showEscort, setShowEscort] = useState(true);

  if (!exo) return null;

  const ships = state.fleetShips || [];
  const outposts = state.spaceOutposts || [];
  const shutdownShips = state.omegaCoreCommand?.emergencyShutdownShips || [];
  const overrideMode = Boolean(state.omegaCoreCommand?.activeOverrideMode);
  const tpuNodes = state.omegaExpansionV7?.tpuFleetNodes || [];
  const escortName = state.omegaExpansionV7?.escortTargetName || 'L-774-KAI-SENTINEL';

  const { nodes, links } = buildLiveMeshGraph(
    ships,
    outposts,
    shutdownShips,
    overrideMode,
    tpuNodes,
    escortName
  );
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const selectedNode = nodeById.get(selectedNodeId) || nodeById.get(defaultFlagshipId) || nodes[0];

  const telemetrySeries = computeShipTelemetrySeries(ships, shutdownShips, overrideMode);
  const selectedShipTelemetry = telemetrySeries.find((t) => t.shipId === selectedNode?.id);
  const selectedShipData = ships.find((s) => s.shipId === selectedNode?.id);
  const selectedTpu = tpuNodes.find((t) => t.shipId === selectedNode?.id);
  const isSelectedShutdown = selectedNode ? shutdownShips.includes(selectedNode.id) : false;

  const bioBoost = computeBoostedBiodomeO2(
    state.fleetBiodomes || [],
    state.omegaExpansionV7?.biosphereBoostPct ?? 250
  );

  const visibleNodes = nodes.filter((n) => {
    if (n.kind === 'earth_core') return true;
    if (n.kind === 'ship') return showShips;
    if (n.kind === 'outpost') return showOutposts;
    if (n.kind === 'escort') return showEscort;
    return true;
  });
  const visibleIds = new Set(visibleNodes.map((n) => n.id));
  const visibleLinks = showLinks
    ? links.filter((l) => visibleIds.has(l.fromId) && visibleIds.has(l.toId))
    : [];

  return (
    <div className="space-y-4" data-testid="exo-seed-command-panel">
      {/* Top Exo Seed Central Command Deck */}
      <section className="rounded-xl border border-emerald-500/35 bg-gradient-to-br from-[#07131d] via-[#08101c] to-[#050914] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px]">
              <span className="font-bold text-emerald-300">{exo.projectCode}</span>
              <span className="text-slate-600">|</span>
              <span className="font-semibold text-cyan-300">{exo.vendor}</span>
              <span className="text-slate-600">|</span>
              <span className="text-purple-300">TOTAL STEALTH · QUANTUM ISOLATION</span>
            </div>
            <h3 className="mt-1 text-base font-bold text-white">
              {exo.roleTitle} — Interaktywna Architektura Live-Mesh & Podpis /proc/omega_ring0
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Wszystkie dane weryfikowane kryptograficznie z rdzenia Omega_OS Sovereign:{' '}
              <span className="font-mono text-emerald-300">{exo.sensorSignatureSha256.slice(0, 24)}...</span> (100.0% Parity)
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy}
              data-testid="btn-exo-auto-repair"
              onClick={() => onFleetAction('exo_auto_repair')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" />
              Autokorekta Exo Seed
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-exo-earth-report"
              onClick={() => onFleetAction('exo_earth_report')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" />
              Raport dla ZIEMI
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-exo-mesh-chat"
              onClick={() => onFleetAction('exo_live_mesh')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-purple-500/45 bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-200 transition-colors hover:bg-purple-500/25 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              Mapa Live-Mesh → Czat
            </button>
            <a
              href="/api/omega/exo-seed/live-mesh.svg"
              download="OMEGA-CENTRAL-COMMAND-2026-LiveMesh.svg"
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              Pobierz Schemat SVG
            </a>
          </div>
        </div>

        {/* 6-Card Exo Seed KPI Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Architektura</div>
            <div className="mt-0.5 font-mono text-base font-bold text-emerald-300">GOOGLE 2026</div>
            <div className="font-mono text-[10px] text-slate-400">Spacetime Fleet · Live-Mesh</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Klauzula Poufności</div>
            <div className="mt-0.5 font-mono text-base font-bold text-purple-300">TOTAL STEALTH</div>
            <div className="font-mono text-[10px] text-slate-400">Izolacja Kwantowa 100%</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Autokorekty</div>
            <div
              data-testid="exo-auto-repair-count"
              className="mt-0.5 font-mono text-base font-bold tabular-nums text-emerald-400"
            >
              {exo.autoRepairCount} Cykli
            </div>
            <div className="font-mono text-[10px] text-slate-400">{exo.subsystemsVerifiedCount} podsystemów OK</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Raporty dla ZIEMI</div>
            <div
              data-testid="exo-earth-reports-count"
              className="mt-0.5 font-mono text-base font-bold tabular-nums text-cyan-300"
            >
              {exo.earthReportsGenerated} Raportów
            </div>
            <div className="truncate font-mono text-[10px] text-slate-400">{exo.lastEarthReportId}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Węzły Live-Mesh</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-sky-300">
              {nodes.length} Aktywnych
            </div>
            <div className="font-mono text-[10px] text-slate-400">{links.length} łączy PQC</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Podpis /proc/omega_ring0</div>
            <div className="mt-0.5 font-mono text-base font-bold text-emerald-400">100.0% OK</div>
            <div className="truncate font-mono text-[10px] text-slate-400">
              {exo.sensorSignatureSha256.slice(0, 12)}...
            </div>
          </div>
        </div>
      </section>

      {/* Main 12-Col Interactive Live-Mesh Map + Live Node Inspector */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Interactive Live-Mesh SVG Sector Map */}
        <section className="rounded-xl border border-slate-800 bg-[#070c17] p-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-emerald-400" />
              <h4 className="text-sm font-semibold text-white">
                Interaktywna Mapa Live-Mesh — Centrum Floty Ziemskiej & Sektor Carina
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() => setShowShips((v) => !v)}
                className={`rounded border px-2 py-0.5 transition-colors ${
                  showShips
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-700 bg-slate-900 text-slate-500'
                }`}
              >
                Statki ({ships.length})
              </button>
              <button
                type="button"
                onClick={() => setShowOutposts((v) => !v)}
                className={`rounded border px-2 py-0.5 transition-colors ${
                  showOutposts
                    ? 'border-purple-500/50 bg-purple-500/15 text-purple-200'
                    : 'border-slate-700 bg-slate-900 text-slate-500'
                }`}
              >
                Placówki ({outposts.length})
              </button>
              <button
                type="button"
                onClick={() => setShowLinks((v) => !v)}
                className={`rounded border px-2 py-0.5 transition-colors ${
                  showLinks
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-700 bg-slate-900 text-slate-500'
                }`}
              >
                Łącza PQC
              </button>
              <button
                type="button"
                onClick={() => setShowEscort((v) => !v)}
                className={`rounded border px-2 py-0.5 transition-colors ${
                  showEscort
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700 bg-slate-900 text-slate-500'
                }`}
              >
                Eskorta
              </button>
            </div>
          </div>

          <div className="mt-3 overflow-hidden rounded-xl border border-slate-800/90 bg-[#040812]">
            <svg
              viewBox="0 0 840 460"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Interaktywna mapa Live-Mesh floty ziemskiej OMEGA-CENTRAL-COMMAND-2026"
              data-testid="exo-seed-live-mesh"
            >
              <defs>
                <radialGradient id="meshBgGrad" cx="50%" cy="50%" r="70%">
                  <stop offset="0%" stopColor="#0f2140" />
                  <stop offset="60%" stopColor="#070e1d" />
                  <stop offset="100%" stopColor="#03060f" />
                </radialGradient>
              </defs>
              <rect width="840" height="460" fill="url(#meshBgGrad)" />
              <circle cx="420" cy="230" r="115" fill="none" stroke="#1e293b" strokeDasharray="3 5" />
              <circle cx="420" cy="230" r="195" fill="none" stroke="#1e293b" strokeDasharray="3 5" />
              <circle cx="420" cy="230" r="275" fill="none" stroke="#1e293b" strokeDasharray="2 6" />

              {/* Quantum Mesh Links */}
              {visibleLinks.map((lnk) => {
                const a = nodeById.get(lnk.fromId);
                const b = nodeById.get(lnk.toId);
                if (!a || !b) return null;
                const isHighlighted = selectedNode && (lnk.fromId === selectedNode.id || lnk.toId === selectedNode.id);
                const stroke =
                  lnk.kind === 'escort_vector'
                    ? '#fbbf24'
                    : lnk.kind === 'outpost_uplink'
                    ? '#c084fc'
                    : '#22d3ee';
                return (
                  <line
                    key={lnk.id}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={stroke}
                    strokeOpacity={isHighlighted ? 0.92 : lnk.kind === 'pqc_backbone' ? 0.32 : 0.48}
                    strokeWidth={isHighlighted ? 2.2 : lnk.kind === 'escort_vector' ? 1.8 : 1.1}
                    strokeDasharray={
                      lnk.kind === 'escort_vector'
                        ? '6 4'
                        : lnk.kind === 'outpost_uplink'
                        ? '3 4'
                        : undefined
                    }
                  />
                );
              })}

              {/* Interactive Nodes */}
              {visibleNodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                if (node.kind === 'earth_core') {
                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isSelected ? 40 : 35}
                        fill="none"
                        stroke="#22d3ee"
                        strokeOpacity={isSelected ? 0.85 : 0.35}
                        strokeDasharray="4 4"
                      />
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={29}
                        fill="#0b2440"
                        stroke={isSelected ? '#34d399' : '#22d3ee'}
                        strokeWidth={isSelected ? 3 : 2}
                      />
                      <text x={node.x} y={node.y - 3} textAnchor="middle" fill="#f8fafc" fontFamily="monospace" fontSize="10" fontWeight="bold">
                        ZIEMIA
                      </text>
                      <text x={node.x} y={node.y + 10} textAnchor="middle" fill="#67e8f9" fontFamily="monospace" fontSize="7.5">
                        GOOGLE 2026
                      </text>
                    </g>
                  );
                }
                if (node.kind === 'escort') {
                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id)}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle cx={node.x} cy={node.y} r="24" fill="none" stroke="#fbbf24" strokeDasharray="3 3" />
                      )}
                      <polygon
                        points={`${node.x},${node.y - 15} ${node.x + 15},${node.y} ${node.x},${node.y + 15} ${node.x - 15},${node.y}`}
                        fill="#2b1e08"
                        stroke="#fbbf24"
                        strokeWidth={isSelected ? 2.6 : 1.8}
                      />
                      <text x={node.x} y={node.y + 27} textAnchor="middle" fill="#fcd34d" fontFamily="monospace" fontSize="9.5" fontWeight="bold">
                        {node.label}
                      </text>
                    </g>
                  );
                }
                if (node.kind === 'outpost') {
                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id)}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle cx={node.x} cy={node.y} r="16" fill="none" stroke="#c084fc" strokeDasharray="3 3" />
                      )}
                      <rect
                        x={node.x - 7}
                        y={node.y - 7}
                        width="14"
                        height="14"
                        rx="3"
                        fill="#1c1130"
                        stroke={isSelected ? '#f0abfc' : '#a855f7'}
                        strokeWidth={isSelected ? 2.4 : 1.5}
                      />
                      <text x={node.x} y={node.y + 19} textAnchor="middle" fill="#d8b4fe" fontFamily="monospace" fontSize="9">
                        {node.label}
                      </text>
                    </g>
                  );
                }

                const stroke =
                  node.status === 'SHUTDOWN'
                    ? '#fb7185'
                    : node.status === 'OVERRIDE'
                    ? '#fbbf24'
                    : '#34d399';
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle cx={node.x} cy={node.y} r="22" fill="none" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="4 3" />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="13"
                      fill="#091528"
                      stroke={stroke}
                      strokeWidth={isSelected ? 3 : 2}
                    />
                    <circle cx={node.x} cy={node.y} r="4" fill={stroke} />
                    <text x={node.x} y={node.y - 18} textAnchor="middle" fill="#f8fafc" fontFamily="monospace" fontSize="10" fontWeight="bold">
                      {node.label}
                    </text>
                    <text x={node.x} y={node.y + 24} textAnchor="middle" fill="#94a3b8" fontFamily="monospace" fontSize="8.5">
                      {(node.powerMw ?? 0).toFixed(0)} MW · {node.tpuChips ?? 24} TPU
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Accessible Quick-Select Node Strip */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10px] uppercase text-slate-500">Wybierz węzeł:</span>
            {ships.map((s) => (
              <button
                key={s.shipId}
                type="button"
                data-testid={`mesh-select-${s.shipId}`}
                onClick={() => setSelectedNodeId(s.shipId)}
                className={`rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                  selectedNode?.id === s.shipId
                    ? 'border-cyan-400 bg-cyan-500/20 font-bold text-cyan-200'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                {s.shipId}
              </button>
            ))}
            <button
              type="button"
              data-testid="mesh-select-EARTH-CMD"
              onClick={() => setSelectedNodeId('EARTH-CMD')}
              className={`rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                selectedNode?.id === 'EARTH-CMD'
                  ? 'border-emerald-400 bg-emerald-500/20 font-bold text-emerald-200'
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              ZIEMIA HUB
            </button>
            <button
              type="button"
              data-testid="mesh-select-ESCORT-L774"
              onClick={() => setSelectedNodeId('ESCORT-L774')}
              className={`rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                selectedNode?.id === 'ESCORT-L774'
                  ? 'border-amber-400 bg-amber-500/20 font-bold text-amber-200'
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              {escortName}
            </button>
          </div>
        </section>

        {/* Right: Live-Mesh Selected Node Telemetry & Ring-0 Controls */}
        <section
          data-testid="exo-seed-node-inspector"
          className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#070c17] p-4 lg:col-span-4"
        >
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-cyan-400" />
                <h4 className="text-sm font-semibold text-white">Inspektor Węzła Live-Mesh</h4>
              </div>
              <span className="font-mono text-[10px] font-bold text-emerald-400">/proc VERIFIED</span>
            </div>

            {selectedNode && (
              <div className="mt-3 space-y-3">
                <div className="rounded-lg border border-cyan-500/30 bg-slate-950/75 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span data-testid="inspector-node-id" className="font-mono text-sm font-bold text-cyan-300">
                      {selectedNode.label}
                    </span>
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        selectedNode.status === 'SHUTDOWN'
                          ? 'text-rose-400'
                          : selectedNode.status === 'OVERRIDE'
                          ? 'text-amber-300'
                          : 'text-emerald-400'
                      }`}
                    >
                      {selectedNode.status}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-white">{selectedNode.subtitle}</div>
                  <div className="mt-1 font-mono text-[11px] text-slate-400">{selectedNode.sector}</div>
                </div>

                {selectedShipTelemetry && selectedShipData ? (
                  <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                      <div className="text-[10px] text-slate-500">MOC REAKTORA</div>
                      <div className="mt-0.5 font-bold text-cyan-300">{selectedShipTelemetry.reactorMw.toFixed(1)} MW</div>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                      <div className="text-[10px] text-slate-500">SPALANIE HEL-3</div>
                      <div className="mt-0.5 font-bold text-amber-300">{selectedShipTelemetry.hel3BurnKgHour.toFixed(2)} kg/h</div>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                      <div className="text-[10px] text-slate-500">KLASTER TPU v5p</div>
                      <div className="mt-0.5 font-bold text-purple-300">
                        {selectedTpu?.chipsCount ?? 24}× ({selectedTpu?.peakPflops.toFixed(1) ?? '11.0'} PF)
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                      <div className="text-[10px] text-slate-500">INTEGRALNOŚĆ</div>
                      <div className="mt-0.5 font-bold text-emerald-400">{selectedShipData.hullIntegrityPct.toFixed(1)}%</div>
                    </div>
                    <div className="col-span-2 rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-[11px]">
                      <div className="flex items-center justify-between text-slate-400">
                        <span>IP / Tunel HA VPN:</span>
                        <span className="text-cyan-200">
                          {selectedShipData.staticIp} · {selectedShipData.vpnMeshIp}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-slate-400">
                        <span>Szyfrowanie PQC:</span>
                        <span className="text-purple-300">{selectedTpu?.pqcCipher || 'ML-KEM-1024 + Dilithium-5'}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3 font-mono text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Typ węzła:</span>
                      <span className="text-cyan-300">{selectedNode.kind.toUpperCase()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Biosfera O2 Floty:</span>
                      <span className="text-emerald-300">{bioBoost.boostedTotalKgDay.toFixed(1)} kg/d</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Ochrona:</span>
                      <span className="text-purple-300">Quantum Total Stealth</span>
                    </div>
                  </div>
                )}

                <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/15 px-3 py-2 font-mono text-[10px] text-emerald-300">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Lock className="h-3 w-3" /> PODPIS CYFROWY /proc/omega_ring0
                  </div>
                  <div className="mt-0.5 truncate text-slate-300">{exo.sensorSignatureSha256}</div>
                </div>
              </div>
            )}
          </div>

          {/* Direct Node Actions */}
          <div className="mt-4 border-t border-slate-800/80 pt-3">
            <div className="mb-2 font-mono text-[10px] uppercase text-slate-400">
              Sterowanie Bezpośrednie ({selectedShipData ? selectedShipData.shipId : 'Flota Ziemska'})
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => onFleetAction('fleet_sync', selectedShipData?.shipId)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Fleet Sync
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onFleetAction('optimize', selectedShipData?.shipId)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
              >
                <Sliders className="h-3.5 w-3.5" />
                Optimize
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onFleetAction('override', selectedShipData?.shipId)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
              >
                <Zap className="h-3.5 w-3.5" />
                {overrideMode ? 'Wyłącz Override' : 'Override +12%'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onFleetAction('emergency_shutdown', selectedShipData?.shipId || 'SVL-640')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                  isSelectedShutdown
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                    : 'border-rose-500/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                }`}
              >
                <Power className="h-3.5 w-3.5" />
                {isSelectedShutdown ? 'Przywróć' : 'Shutdown'}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Exo Seed Heritage Bank (4.2M Sequences) & Alpha-Prime-Command 24H Alliance Channel */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section
          data-testid="exo-heritage-bank-card"
          className="rounded-xl border border-emerald-500/30 bg-[#071019] p-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
            <div className="flex items-center gap-2">
              <Sprout className="h-4 w-4 text-emerald-400" />
              <h4 className="text-sm font-semibold text-white">
                {(state.fleetBiodomes || []).length > 0
                  ? 'Exo Seed Heritage Bank (Omega Genesis)'
                  : 'Google Spacetime Rytmika-100-OCR & Singularity-Index-ABS'}
              </h4>
            </div>
            <span className="font-mono text-[10px] font-bold text-emerald-300">RING-0 ENCRYPTED</span>
          </div>
          {(state.fleetBiodomes || []).length > 0 ? (
            <>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Pełna baza <span className="font-mono font-bold text-emerald-300">4.2M</span> unikalnych sekwencji
                genetycznych (flora, fauna, mikroorganizmy) zintegrowana z {state.fleetBiodomes.length} biokopułami botanicznymi (+250% plonów i O2).
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                <span>Maskowanie: &ldquo;Internal R&amp;D Botanical Research Data&rdquo;</span>
                <span className="text-emerald-400">{state.fleetBiodomes.length}/{state.fleetBiodomes.length} Biokopuł SYNC</span>
              </div>
            </>
          ) : (
            <>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Aktywny skan planetarny i księżycowy Układu Słonecznego z samouczeniem rezonansowym{' '}
                <span className="font-mono font-bold text-emerald-300">100%</span> (Rytmika-100-OCR) oraz bezkalibracyjnym
                Uniwersalnym Wskaźnikiem Osobliwości (UWO) na <span className="font-mono font-bold text-cyan-300">{ships.length}</span> jednostkach floty.
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                <span>Projekt: PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026</span>
                <span className="text-emerald-400">{ships.length}/{ships.length} Statków SYNC · 0 Biokopuł · 0 Placówek</span>
              </div>
            </>
          )}
        </section>

        <section
          data-testid="exo-alliance-channel-card"
          className="rounded-xl border border-cyan-500/30 bg-[#070f1c] p-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-cyan-400" />
              <h4 className="text-sm font-semibold text-white">Kanał Sojuszu: ALPHA-PRIME-COMMAND</h4>
            </div>
            <span className="font-mono text-[10px] font-bold text-cyan-300">DILITHIUM-5 PQC</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Autoryzowany kanał post-kwantowy do szczegółowych raportów operacyjnych 24H z kompletną telemetrią floty,
            eskorty <span className="font-mono text-amber-300">{escortName}</span> i integralnością /proc/omega_ring0.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
            <span>Ostatni podpisany raport: {exo.lastEarthReportId}</span>
            <span className="text-cyan-400">24H STREAM AUTHORIZED</span>
          </div>
        </section>
      </div>

      {/* Signed Exo Seed Repair & Verification Audit Log */}
      <section className="rounded-xl border border-slate-800 bg-[#070c17] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <h4 className="text-sm font-semibold text-white">
              Dziennik Autokorekty Exo Seed & Podpisanych Raportów /proc/omega_ring0
            </h4>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-300">
            <Radio className="h-3.5 w-3.5" />
            {exo.repairLog.length} zweryfikowanych wpisów
          </span>
        </div>
        <div className="mt-3 space-y-2">
          {exo.repairLog.slice(0, 6).map((item) => (
            <div
              key={item.id}
              data-testid="exo-audit-row"
              className="flex items-start justify-between gap-3 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <p className="min-w-0 leading-relaxed text-slate-300">
                  <span
                    className={`mr-1.5 font-mono text-[11px] font-bold ${
                      item.status === 'REPORT_SIGNED'
                        ? 'text-cyan-300'
                        : item.status === 'REPAIRED'
                        ? 'text-emerald-400'
                        : 'text-purple-300'
                    }`}
                  >
                    [{item.status}]
                  </span>
                  <span className="mr-1.5 font-semibold text-white">{item.subsystem}:</span>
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
