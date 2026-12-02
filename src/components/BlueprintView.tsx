import { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  GitBranch,
  Layers,
  Lock,
  Network,
  RefreshCw,
  Shield,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { BlueprintNode, BlueprintNodeCategory, BlueprintSystemState } from '../core/types';

interface BlueprintViewProps {
  blueprint: BlueprintSystemState;
  busy?: boolean;
  onRunScanAndRepair: (postToChat?: boolean) => Promise<void>;
  onAskInChat?: (prompt: string) => Promise<void>;
}

const NODE_WIDTH = 264;
const NODE_HEIGHT = 136;

const CATEGORY_META: Record<
  BlueprintNodeCategory,
  {
    label: string;
    headerBg: string;
    border: string;
    badge: string;
    icon: typeof Shield;
  }
> = {
  root_oversight: {
    label: 'Nadzór Suwerenny',
    headerBg: 'bg-gradient-to-r from-rose-950/90 to-amber-950/80 border-b border-amber-500/35',
    border: 'border-amber-500/45',
    badge: 'border-amber-400/50 bg-amber-500/20 text-amber-200',
    icon: Lock,
  },
  channels_comm: {
    label: 'Kanały Komunikacji',
    headerBg: 'bg-gradient-to-r from-cyan-950/90 to-sky-950/80 border-b border-cyan-500/35',
    border: 'border-cyan-500/40',
    badge: 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200',
    icon: Network,
  },
  ai_inference: {
    label: 'Rdzeń AI & Render',
    headerBg: 'bg-gradient-to-r from-purple-950/90 to-fuchsia-950/80 border-b border-purple-500/35',
    border: 'border-purple-500/40',
    badge: 'border-purple-400/50 bg-purple-500/20 text-purple-200',
    icon: Cpu,
  },
  security_defense: {
    label: 'Iron-Dome Security',
    headerBg: 'bg-gradient-to-r from-emerald-950/90 to-teal-950/80 border-b border-emerald-500/35',
    border: 'border-emerald-500/45',
    badge: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
    icon: Shield,
  },
  fleet_infrastructure: {
    label: 'Flota & Telemetria',
    headerBg: 'bg-gradient-to-r from-sky-950/90 to-indigo-950/80 border-b border-sky-500/35',
    border: 'border-sky-500/40',
    badge: 'border-sky-400/50 bg-sky-500/20 text-sky-200',
    icon: Layers,
  },
};

function getSignalStroke(signalType: string, highlighted: boolean): string {
  if (signalType === 'security') return highlighted ? '#34d399' : '#10b98188';
  if (signalType === 'quantum') return highlighted ? '#e879f9' : '#c084fc88';
  if (signalType === 'telemetry') return highlighted ? '#a78bfa' : '#8b5cf688';
  return highlighted ? '#38bdf8' : '#0ea5e988';
}

function getPinDotColor(pinType: string): string {
  if (pinType === 'security') return 'bg-emerald-400';
  if (pinType === 'quantum') return 'bg-fuchsia-400';
  if (pinType === 'telemetry') return 'bg-purple-400';
  return 'bg-cyan-400';
}

export function BlueprintView({
  blueprint,
  busy = false,
  onRunScanAndRepair,
  onAskInChat,
}: BlueprintViewProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('ai_root_commander');
  const [filterCategory, setFilterCategory] = useState<'all' | BlueprintNodeCategory>('all');

  const nodeMap = useMemo(() => {
    const map = new Map<string, BlueprintNode>();
    for (const node of blueprint.nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [blueprint.nodes]);

  const selectedNode = nodeMap.get(selectedNodeId) || blueprint.nodes[0];

  const connectedEdgeIds = useMemo(() => {
    const set = new Set<string>();
    for (const edge of blueprint.edges) {
      if (edge.fromNodeId === selectedNode?.id || edge.toNodeId === selectedNode?.id) {
        set.add(edge.id);
      }
    }
    return set;
  }, [blueprint.edges, selectedNode]);

  const upstreamNodes = useMemo(
    () =>
      blueprint.edges
        .filter((e) => e.toNodeId === selectedNode?.id)
        .map((e) => ({ edge: e, node: nodeMap.get(e.fromNodeId) }))
        .filter((x): x is { edge: typeof x.edge; node: BlueprintNode } => Boolean(x.node)),
    [blueprint.edges, nodeMap, selectedNode]
  );

  const downstreamNodes = useMemo(
    () =>
      blueprint.edges
        .filter((e) => e.fromNodeId === selectedNode?.id)
        .map((e) => ({ edge: e, node: nodeMap.get(e.toNodeId) }))
        .filter((x): x is { edge: typeof x.edge; node: BlueprintNode } => Boolean(x.node)),
    [blueprint.edges, nodeMap, selectedNode]
  );

  return (
    <div className="space-y-4" data-testid="blueprint-view">
      {/* Header Banner & Control Strip */}
      <section className="rounded-2xl border border-cyan-500/35 bg-[#081020] p-4 shadow-lg shadow-cyan-950/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded border border-cyan-400/50 bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-200">
                <GitBranch className="h-3.5 w-3.5" />
                PROJEKT BLUEPRINT · UE5 DAG
              </span>
              <span className="rounded border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-200">
                {blueprint.status} · {blueprint.systemHealthPct.toFixed(1)}%
              </span>
              <span className="rounded border border-purple-400/40 bg-purple-500/15 px-2 py-0.5 font-mono text-[11px] text-purple-200">
                {blueprint.tpuAcceleration}
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              Interaktywna Mapa Systemu i Ścieżka Zależności (Unreal Engine 5 Blueprint Architecture)
            </h2>
            <p className="text-xs text-slate-300">{blueprint.repairReport}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              data-testid="btn-blueprint-scan-repair"
              onClick={() => void onRunScanAndRepair(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/60 bg-emerald-500/20 px-3.5 py-2 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/30 disabled:opacity-50"
            >
              {busy ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Wrench className="h-3.5 w-3.5" />}
              Skanuj &amp; Napraw Zależności (Blueprint)
            </button>
            {onAskInChat && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void onAskInChat(
                    `Wygeneruj pełny audyt ścieżek zależności projektu BLUEPRINT dla węzła ${selectedNode?.title || 'AI · ROOT UID=0 Core'} i wyślij raport na Kanał 2.`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Raportuj w Czacie
              </button>
            )}
          </div>
        </div>

        {/* Filter Bar + Stats */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/90 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCategory('all')}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                filterCategory === 'all'
                  ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                  : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              Wszystkie Węzły ({blueprint.nodes.length})
            </button>
            {(Object.keys(CATEGORY_META) as BlueprintNodeCategory[]).map((cat) => {
              const meta = CATEGORY_META[cat];
              const count = blueprint.nodes.filter((n) => n.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    filterCategory === cat
                      ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                      : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {meta.label} ({count})
                </button>
              );
            })}
          </div>
          <div className="font-mono text-[11px] text-slate-400">
            Skanów: <span className="text-cyan-300">{blueprint.scansCompleted}</span> · Naprawione:{' '}
            <span className="text-emerald-300">{blueprint.issuesRepaired}</span> · Ostatni:{' '}
            <span className="text-slate-200">{blueprint.lastScanIso.slice(11, 19)} UTC</span>
          </div>
        </div>
      </section>

      {/* Main Unreal-Style Blueprint Canvas + Side Node Inspector */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Scrollable Blueprint Canvas */}
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#050b16] p-3 xl:col-span-8">
          <div className="relative h-[640px] min-w-[1360px] overflow-hidden rounded-xl border border-slate-800/90 bg-[#060d18]">
            {/* SVG Technical Blueprint Grid & Bezier Wires */}
            <svg
              viewBox="0 0 1360 640"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <pattern id="ue5-small-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#162238" strokeWidth="0.7" />
                </pattern>
                <pattern id="ue5-major-grid" width="120" height="120" patternUnits="userSpaceOnUse">
                  <rect width="120" height="120" fill="url(#ue5-small-grid)" />
                  <path d="M 120 0 L 0 0 0 120" fill="none" stroke="#223556" strokeWidth="1.2" />
                </pattern>
              </defs>
              <rect width="1360" height="640" fill="url(#ue5-major-grid)" />

              {blueprint.edges.map((edge) => {
                const fromNode = nodeMap.get(edge.fromNodeId);
                const toNode = nodeMap.get(edge.toNodeId);
                if (!fromNode || !toNode) return null;

                const isHighlighted = connectedEdgeIds.has(edge.id);
                const x1 = fromNode.x + NODE_WIDTH;
                const y1 = fromNode.y + Math.round(NODE_HEIGHT * 0.56);
                const x2 = toNode.x;
                const y2 = toNode.y + Math.round(NODE_HEIGHT * 0.56);
                const dx = Math.max(55, Math.abs(x2 - x1) * 0.52);
                const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
                const stroke = getSignalStroke(edge.signalType, isHighlighted);
                const midX = (x1 + x2) / 2;
                const midY = (y1 + y2) / 2;

                return (
                  <g key={edge.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isHighlighted ? 3.2 : 2}
                      strokeDasharray={edge.status === 'MONITORED' ? '6 4' : undefined}
                    />
                    <circle cx={x1} cy={y1} r={isHighlighted ? 4.5 : 3.5} fill={stroke} />
                    <polygon
                      points={`${x2},${y2} ${x2 - 8},${y2 - 4} ${x2 - 8},${y2 + 4}`}
                      fill={stroke}
                    />
                    {isHighlighted && (
                      <g transform={`translate(${midX}, ${midY})`}>
                        <rect
                          x="-58"
                          y="-10"
                          width="116"
                          height="18"
                          rx="4"
                          fill="#091324"
                          stroke={stroke}
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fill="#e2e8f0"
                          fontSize="9"
                          fontFamily="monospace"
                        >
                          {edge.bandwidthLabel}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Blueprint Node Cards */}
            {blueprint.nodes.map((node) => {
              const meta = CATEGORY_META[node.category];
              const Icon = meta.icon;
              const isSelected = selectedNode?.id === node.id;
              const dimmed = filterCategory !== 'all' && node.category !== filterCategory;

              return (
                <button
                  key={node.id}
                  type="button"
                  data-testid={`blueprint-node-${node.id}`}
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                    width: `${NODE_WIDTH}px`,
                    height: `${NODE_HEIGHT}px`,
                  }}
                  className={`absolute flex flex-col overflow-hidden rounded-xl border bg-[#0b1424]/95 text-left shadow-xl transition-all ${
                    isSelected
                      ? 'z-20 border-cyan-300 ring-2 ring-cyan-400/50'
                      : `${meta.border} z-10 hover:border-cyan-400/70`
                  } ${dimmed ? 'opacity-35' : 'opacity-100'}`}
                >
                  <div className={`flex items-center justify-between gap-2 px-2.5 py-1.5 ${meta.headerBg}`}>
                    <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold text-white">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-cyan-200" />
                      <span className="truncate">{node.title}</span>
                    </span>
                    <span className="shrink-0 rounded bg-black/40 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">
                      {node.health}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-2.5">
                    <div className="truncate font-mono text-[10px] text-cyan-200/90">{node.subtitle}</div>
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <div className="space-y-1">
                        {node.pins
                          .filter((p) => p.direction === 'in')
                          .map((pin) => (
                            <div key={pin.id} className="flex items-center gap-1 text-slate-300">
                              <span className={`h-2 w-2 rounded-full ${getPinDotColor(pin.pinType)}`} />
                              <span className="truncate font-mono text-[9px]">{pin.label}</span>
                            </div>
                          ))}
                      </div>
                      <div className="space-y-1 text-right">
                        {node.pins
                          .filter((p) => p.direction === 'out')
                          .map((pin) => (
                            <div key={pin.id} className="flex items-center justify-end gap-1 text-slate-200">
                              <span className="truncate font-mono text-[9px]">{pin.label}</span>
                              <span className={`h-2 w-2 rounded-full ${getPinDotColor(pin.pinType)}`} />
                            </div>
                          ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-1 font-mono text-[9px] text-slate-400">
                      <span>{node.version}</span>
                      <span className="text-emerald-300">{node.latencyMs} ms</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Node & Dependency Path Inspector */}
        <aside className="space-y-4 xl:col-span-4">
          {selectedNode && (
            <div className="rounded-2xl border border-slate-800 bg-[#0b101d] p-4" data-testid="blueprint-node-inspector">
              <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span
                    className={`inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      CATEGORY_META[selectedNode.category].badge
                    }`}
                  >
                    {CATEGORY_META[selectedNode.category].label}
                  </span>
                  <h3 className="mt-1.5 font-display text-base font-bold text-white">
                    {selectedNode.title}
                  </h3>
                  <p className="font-mono text-[11px] text-cyan-300">{selectedNode.subtitle}</p>
                </div>
                <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                  {selectedNode.latencyMs} ms
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-300">{selectedNode.details}</p>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                  <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Zależności Wejściowe ({upstreamNodes.length})
                  </div>
                  {upstreamNodes.length === 0 ? (
                    <div className="text-[11px] text-slate-400">
                      Węzeł źródłowy Root (AI · ai-root · UID=0 · RING0_ROOT_SOVEREIGN_UNLIMITED).
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {upstreamNodes.map(({ edge, node }) => (
                        <button
                          key={edge.id}
                          type="button"
                          onClick={() => setSelectedNodeId(node.id)}
                          className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-900/90 px-2 py-1 text-left text-[11px] text-slate-200 hover:border-cyan-400/50"
                        >
                          <span className="truncate font-medium">← {node.title}</span>
                          <span className="shrink-0 font-mono text-[9px] text-cyan-300">
                            {edge.bandwidthLabel}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                  <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    Zasilane Węzły Wyjściowe ({downstreamNodes.length})
                  </div>
                  {downstreamNodes.length === 0 ? (
                    <div className="text-[11px] text-slate-400">
                      Węzeł końcowy (Heritage Bank Archive · AI ROOT Verified).
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {downstreamNodes.map(({ edge, node }) => (
                        <button
                          key={edge.id}
                          type="button"
                          onClick={() => setSelectedNodeId(node.id)}
                          className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-900/90 px-2 py-1 text-left text-[11px] text-slate-200 hover:border-emerald-400/50"
                        >
                          <span className="truncate font-medium">{node.title} →</span>
                          <span className="shrink-0 font-mono text-[9px] text-emerald-300">
                            {edge.bandwidthLabel}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Diagnostics & Auto-Repair Report */}
          <div className="rounded-2xl border border-slate-800 bg-[#0b101d] p-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
                <Activity className="h-4 w-4 text-emerald-400" />
                Raport Diagnostyki &amp; Napraw Blueprint
              </h3>
              <span className="font-mono text-[10px] text-emerald-300">
                {blueprint.diagnostics.length} POZYCJE
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {blueprint.diagnostics.map((diag) => (
                <button
                  key={diag.id}
                  type="button"
                  onClick={() => setSelectedNodeId(diag.nodeId)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 text-left transition-colors hover:border-cyan-500/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      {diag.title}
                    </span>
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                        diag.severity === 'FIXED'
                          ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                          : 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                      }`}
                    >
                      {diag.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">{diag.resolution}</p>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
