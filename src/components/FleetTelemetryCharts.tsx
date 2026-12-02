import { useMemo, useState } from 'react';
import {
  buildAllLiveChartPresetsFromState,
  type InlineChartBuildKind,
} from '../core/chatInteractiveEngine';
import {
  computeFleetRadarMetrics,
  computeShipTelemetrySeries,
  type ShipTelemetryPoint,
} from '../core/fleetTelemetry';
import type { InlineTelemetryChart, OmegaSystemState } from '../core/types';

interface FleetTelemetryChartsProps {
  state: OmegaSystemState;
  selectedShipId: string;
  onSelectShip: (shipId: string) => void;
}

export function FleetTelemetryCharts({
  state,
  selectedShipId,
  onSelectShip,
}: FleetTelemetryChartsProps) {
  const omegaCore = state.omegaCoreCommand;
  const ships = state.fleetShips || [];
  const biodomes = state.fleetBiodomes || [];

  const shipSeries = computeShipTelemetrySeries(
    ships,
    omegaCore?.emergencyShutdownShips || [],
    Boolean(omegaCore?.activeOverrideMode)
  );
  const radarMetrics = computeFleetRadarMetrics(
    ships,
    biodomes,
    omegaCore?.emergencyShutdownShips || [],
    Boolean(omegaCore?.activeOverrideMode)
  );

  const [hoveredShipId, setHoveredShipId] = useState<string | null>(null);
  const [hoveredDomeId, setHoveredDomeId] = useState<string | null>(null);
  const [hoveredAxis, setHoveredAxis] = useState<string | null>(null);

  const activePoint: ShipTelemetryPoint | undefined =
    shipSeries.find((s) => s.shipId === (hoveredShipId || selectedShipId)) || shipSeries[0];

  const activeDome =
    biodomes.find((d) => d.domeId === hoveredDomeId) || biodomes[0];

  // Reactor & Hel-3 SVG geometry (1080x250 matches desktop card aspect ratio cleanly)
  const chartW = 1080;
  const chartH = 250;
  const padL = 56;
  const padR = 56;
  const padT = 22;
  const padB = 38;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxMw = Math.max(5000, ...shipSeries.map((s) => Math.ceil(s.reactorMw / 500) * 500));
  const maxHel3 = Math.max(25, ...shipSeries.map((s) => Math.ceil(s.hel3BurnKgHour / 5) * 5));
  const slotW = shipSeries.length > 0 ? plotW / shipSeries.length : plotW;
  const barW = Math.min(54, Math.max(24, slotW * 0.42));

  const hel3Points = shipSeries
    .map((pt, idx) => {
      const cx = padL + idx * slotW + slotW / 2;
      const cy = padT + plotH - (pt.hel3BurnKgHour / maxHel3) * plotH;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(' ');

  // Radar SVG geometry
  const radarSize = 250;
  const radarCx = radarSize / 2;
  const radarCy = radarSize / 2;
  const radarR = 84;
  const axisCount = radarMetrics.length;

  const radarPoint = (index: number, pct: number) => {
    const angle = (Math.PI * 2 * index) / axisCount - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, pct)) / 100) * radarR;
    return {
      x: radarCx + r * Math.cos(angle),
      y: radarCy + r * Math.sin(angle),
    };
  };

  const radarDataPolygon = radarMetrics
    .map((m, i) => {
      const p = radarPoint(i, m.scorePct);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const maxO2 = Math.max(700, ...biodomes.map((d) => d.o2KgDay));

  return (
    <div className="space-y-5" data-testid="fleet-telemetry-dashboard">
      {/* Primary Full-Width Reactor Power & Hel-3 Fuel Burn Telemetry */}
      <section className="rounded-xl border border-slate-800 bg-[#070c17] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
              TELEMETRIA NAPĘDÓW & PALIWA HEL-3 · OMEGA-CORE-COMMAND-2026
            </div>
            <h3 className="mt-0.5 text-base font-semibold text-white">
              Moc Reaktorów (MW) vs Spalanie Izotopu Hel-3 (kg/h) — 7 Statków Floty
            </h3>
          </div>
          {activePoint && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/90 px-3 py-1.5 font-mono text-xs tabular-nums">
              <span className="font-bold text-cyan-300">{activePoint.shipId}</span>
              <span className="text-slate-300">{activePoint.reactorMw.toFixed(1)} MW</span>
              <span className="text-amber-300">{activePoint.hel3BurnKgHour.toFixed(2)} kg Hel-3/h</span>
              <span
                className={
                  activePoint.mode === 'SHUTDOWN'
                    ? 'font-semibold text-rose-400'
                    : activePoint.mode === 'OVERRIDE'
                    ? 'font-semibold text-amber-400'
                    : 'font-semibold text-emerald-400'
                }
              >
                [{activePoint.mode}]
              </span>
            </div>
          )}
        </div>

        <div className="mt-2.5 overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="h-auto max-h-[280px] w-full min-w-[600px]"
            role="img"
            aria-label="Wykres mocy reaktorów i spalania paliwa Hel-3 dla 7 statków floty"
          >
            {/* Horizontal calibration grid */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = padT + plotH * (1 - ratio);
              const mwLabel = Math.round(maxMw * ratio);
              const hel3Label = (maxHel3 * ratio).toFixed(0);
              return (
                <g key={ratio}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={chartW - padR}
                    y2={y}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray={ratio === 0 ? undefined : '3 4'}
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontFamily="monospace"
                    fontSize="10"
                  >
                    {mwLabel}
                  </text>
                  <text
                    x={chartW - padR + 8}
                    y={y + 4}
                    textAnchor="start"
                    fill="#f59e0b"
                    fontFamily="monospace"
                    fontSize="10"
                  >
                    {hel3Label}kg
                  </text>
                </g>
              );
            })}

            {/* Axis Titles */}
            <text x={padL - 8} y={13} textAnchor="end" fill="#64748b" fontFamily="monospace" fontSize="9">
              MW
            </text>
            <text x={chartW - padR + 8} y={13} textAnchor="start" fill="#f59e0b" fontFamily="monospace" fontSize="9">
              Hel-3/h
            </text>

            {/* Reactor MW Bars */}
            {shipSeries.map((pt, idx) => {
              const cx = padL + idx * slotW + slotW / 2;
              const barH = Math.max(4, (pt.reactorMw / maxMw) * plotH);
              const x = cx - barW / 2;
              const y = padT + plotH - barH;
              const isSelected = pt.shipId === selectedShipId;
              const isHovered = pt.shipId === hoveredShipId;

              const barFill =
                pt.mode === 'SHUTDOWN'
                  ? '#f43f5e'
                  : pt.mode === 'OVERRIDE'
                  ? '#f59e0b'
                  : isSelected
                  ? '#22d3ee'
                  : '#0891b2';

              return (
                <g
                  key={pt.shipId}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredShipId(pt.shipId)}
                  onMouseLeave={() => setHoveredShipId(null)}
                  onClick={() => onSelectShip(pt.shipId)}
                >
                  {(isSelected || isHovered) && (
                    <rect
                      x={padL + idx * slotW + 4}
                      y={padT}
                      width={slotW - 8}
                      height={plotH}
                      fill="#0f172a"
                      fillOpacity="0.65"
                      rx="4"
                    />
                  )}
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="3"
                    fill={barFill}
                    fillOpacity={isSelected || isHovered ? 0.92 : 0.72}
                    stroke={isSelected ? '#e0f2fe' : barFill}
                    strokeWidth={isSelected ? 1.4 : 0.8}
                  />
                  <text
                    x={cx}
                    y={y - 6}
                    textAnchor="middle"
                    fill={pt.mode === 'SHUTDOWN' ? '#fda4af' : '#e2e8f0'}
                    fontFamily="monospace"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    {pt.reactorMw.toFixed(0)}
                  </text>
                  <text
                    x={cx}
                    y={chartH - 18}
                    textAnchor="middle"
                    fill={isSelected ? '#22d3ee' : '#cbd5e1'}
                    fontFamily="monospace"
                    fontSize="11"
                    fontWeight={isSelected ? 'bold' : 'normal'}
                  >
                    {pt.shipId}
                  </text>
                  <text
                    x={cx}
                    y={chartH - 5}
                    textAnchor="middle"
                    fill="#64748b"
                    fontFamily="monospace"
                    fontSize="9"
                  >
                    {pt.loadPct.toFixed(0)}%
                  </text>
                </g>
              );
            })}

            {/* Hel-3 Burn Polyline */}
            {shipSeries.length > 1 && (
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
                strokeLinejoin="round"
                points={hel3Points}
              />
            )}
            {shipSeries.map((pt, idx) => {
              const cx = padL + idx * slotW + slotW / 2;
              const cy = padT + plotH - (pt.hel3BurnKgHour / maxHel3) * plotH;
              return (
                <circle
                  key={`hel3-${pt.shipId}`}
                  cx={cx}
                  cy={cy}
                  r={pt.shipId === hoveredShipId || pt.shipId === selectedShipId ? 4.5 : 3.2}
                  fill="#070c17"
                  stroke="#fbbf24"
                  strokeWidth="2"
                />
              );
            })}
          </svg>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-2.5 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-cyan-500" /> Moc Reaktora (MW)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-amber-400" /> Zużycie Hel-3 (kg/h)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" /> Tryb Emergency Shutdown
            </span>
          </div>
          <span className="font-mono text-slate-500">Kliknij słupek statku, aby ustawić aktywny cel sterowania</span>
        </div>
      </section>

      {/* Secondary Grid: Biodome O2/CO2 Chart + 6-Axis Fleet Readiness Radar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Biodome Oxygen Production & CO2 Scrubbing */}
        <section className="rounded-xl border border-slate-800 bg-[#070c17] p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                BIOSFERA & SYSTEMY PODTRZYMYWANIA ŻYCIA
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-white">
                Produkcja Tlenu (kg O2/d) i Sprawność Filtracji CO2 (%)
              </h3>
            </div>
            {activeDome && (
              <div className="font-mono text-xs tabular-nums text-emerald-300">
                {activeDome.domeId}: {activeDome.o2KgDay.toFixed(1)} kg/d · {activeDome.co2ScrubbingEfficiencyPct}% CO2
              </div>
            )}
          </div>

          <div className="mt-4 space-y-3">
            {biodomes.map((dome) => {
              const o2Pct = Math.min(100, (dome.o2KgDay / maxO2) * 100);
              const isHover = dome.domeId === hoveredDomeId;
              return (
                <div
                  key={dome.domeId}
                  onMouseEnter={() => setHoveredDomeId(dome.domeId)}
                  onMouseLeave={() => setHoveredDomeId(null)}
                  className={`rounded-lg border px-3 py-2.5 transition-colors ${
                    isHover ? 'border-emerald-500/40 bg-slate-900/90' : 'border-slate-800/80 bg-slate-950/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-emerald-300">{dome.domeId}</span>
                      <span className="text-slate-200">{dome.name}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono tabular-nums">
                      <span className="font-semibold text-emerald-400">{dome.o2KgDay.toFixed(1)} kg O2/d</span>
                      <span className="text-cyan-300">CO2: {dome.co2ScrubbingEfficiencyPct.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-xs bg-slate-900">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-600 to-cyan-400 transition-all duration-300"
                      style={{ width: `${o2Pct.toFixed(1)}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>{dome.location}</span>
                    <span>
                      {dome.temperatureC}°C · {dome.humidityPct}% RH · {dome.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6-Axis Fleet Readiness Radar */}
        <section className="rounded-xl border border-slate-800 bg-[#070c17] p-4 sm:p-5 lg:col-span-5">
          <div className="border-b border-slate-800/80 pb-3">
            <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
              INDEKS GOTOWOŚCI OPERACYJNEJ
            </div>
            <h3 className="mt-0.5 text-base font-semibold text-white">
              Radar 6-Osiowy Floty SVL-640
            </h3>
          </div>

          <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
            <svg
              viewBox={`0 0 ${radarSize} ${radarSize}`}
              className="h-[210px] w-[210px] shrink-0"
              role="img"
              aria-label="6-osiowy wykres radarowy gotowości floty"
            >
              {/* Concentric rings */}
              {[25, 50, 75, 100].map((ring) => {
                const pts = radarMetrics
                  .map((_, i) => {
                    const p = radarPoint(i, ring);
                    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                  })
                  .join(' ');
                return (
                  <polygon
                    key={ring}
                    points={pts}
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Radial axes */}
              {radarMetrics.map((m, i) => {
                const edge = radarPoint(i, 100);
                return (
                  <line
                    key={`axis-${m.axis}`}
                    x1={radarCx}
                    y1={radarCy}
                    x2={edge.x}
                    y2={edge.y}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Data polygon */}
              <polygon
                points={radarDataPolygon}
                fill={omegaCore?.activeOverrideMode ? '#f59e0b' : '#06b6d4'}
                fillOpacity="0.22"
                stroke={omegaCore?.activeOverrideMode ? '#fbbf24' : '#22d3ee'}
                strokeWidth="2"
              />

              {/* Vertices */}
              {radarMetrics.map((m, i) => {
                const p = radarPoint(i, m.scorePct);
                const isHover = hoveredAxis === m.axis;
                return (
                  <circle
                    key={`dot-${m.axis}`}
                    cx={p.x}
                    cy={p.y}
                    r={isHover ? 5 : 3.5}
                    fill="#070c17"
                    stroke={omegaCore?.activeOverrideMode ? '#fbbf24' : '#22d3ee'}
                    strokeWidth="2"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredAxis(m.axis)}
                    onMouseLeave={() => setHoveredAxis(null)}
                  />
                );
              })}
            </svg>

            <div className="w-full flex-1 space-y-2">
              {radarMetrics.map((m) => (
                <div
                  key={m.axis}
                  onMouseEnter={() => setHoveredAxis(m.axis)}
                  onMouseLeave={() => setHoveredAxis(null)}
                  className={`flex items-center justify-between rounded border px-2.5 py-1.5 font-mono text-xs tabular-nums transition-colors ${
                    hoveredAxis === m.axis
                      ? 'border-cyan-500/50 bg-cyan-950/30 text-white'
                      : 'border-slate-800/80 bg-slate-950/60 text-slate-300'
                  }`}
                >
                  <span className="truncate">{m.axis}</span>
                  <span className="ml-2 shrink-0 font-semibold text-cyan-300">{m.displayValue}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

interface InlineChatTelemetryChartProps {
  chart: InlineTelemetryChart;
  state?: OmegaSystemState;
  onSelectPointPrompt?: (prompt: string) => void;
}

type ChartVisualMode = 'bars' | 'trend' | 'donut';

function inferDefaultVisualMode(chart: InlineTelemetryChart): ChartVisualMode {
  if (chart.visualStyle === 'bars' || chart.visualStyle === 'trend' || chart.visualStyle === 'donut') {
    return chart.visualStyle;
  }
  if (chart.kind === 'ai_agents' || chart.kind === 'modules_health') return 'donut';
  if (chart.kind === 'terminal_activity' || chart.kind === 'oxygen_biodomes') return 'trend';
  return 'bars';
}

function resolvePointColor(kind: InlineTelemetryChart['kind'], status?: string, idx: number = 0): string {
  if (status === 'SHUTDOWN') return '#f43f5e';
  if (status === 'OVERRIDE') return '#f59e0b';
  const palette = ['#22d3ee', '#34d399', '#38bdf8', '#a78bfa', '#f59e0b', '#10b981', '#60a5fa'];
  if (kind === 'oxygen_biodomes' || kind === 'delta9_tables' || kind === 'modules_health') {
    return palette[(idx + 1) % palette.length];
  }
  if (kind === 'ai_agents') {
    return status === 'ONLINE' || status === 'ACTIVE' ? '#10b981' : '#f59e0b';
  }
  return palette[idx % palette.length];
}

export function InlineChatTelemetryChart({
  chart,
  state,
  onSelectPointPrompt,
}: InlineChatTelemetryChartProps) {
  const [selectedPreset, setSelectedPreset] = useState<'initial' | InlineChartBuildKind>('initial');
  const [modeOverride, setModeOverride] = useState<ChartVisualMode | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const presets = useMemo(
    () => (state ? buildAllLiveChartPresetsFromState(state) : []),
    [state]
  );

  const activeChart = useMemo(() => {
    if (selectedPreset === 'initial' || presets.length === 0) return chart;
    const found = presets.find((p) => p.key === selectedPreset);
    return found ? found.chart : chart;
  }, [chart, presets, selectedPreset]);

  const points = activeChart.points || [];
  if (points.length === 0) return null;

  const activeMode: ChartVisualMode = modeOverride || inferDefaultVisualMode(activeChart);
  const safeSelectedIdx = Math.min(selectedIdx, points.length - 1);
  const activeIdx = hoveredIdx !== null && hoveredIdx < points.length ? hoveredIdx : safeSelectedIdx;
  const activePoint = points[activeIdx] || points[0];

  const rawMax = Math.max(...points.map((p) => p.value), 1);
  const maxVal =
    activeChart.kind === 'system_resources' || activeChart.kind === 'ai_agents'
      ? Math.max(100, rawMax)
      : Math.max(10, Math.ceil(rawMax * 1.18));

  const svgW = 540;
  const svgH = 166;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const slotW = plotW / points.length;
  const barW = Math.min(38, Math.max(16, slotW * 0.5));

  const trendCoords = points.map((pt, idx) => {
    const cx = points.length === 1 ? padL + plotW / 2 : padL + idx * slotW + slotW / 2;
    const cy = padT + plotH - Math.max(4, (pt.value / maxVal) * plotH);
    return { cx, cy, pt, idx };
  });
  const polylinePts = trendCoords.map((c) => `${c.cx.toFixed(1)},${c.cy.toFixed(1)}`).join(' ');
  const areaPts =
    trendCoords.length > 0
      ? `${trendCoords[0].cx.toFixed(1)},${(padT + plotH).toFixed(1)} ${polylinePts} ${trendCoords[
          trendCoords.length - 1
        ].cx.toFixed(1)},${(padT + plotH).toFixed(1)}`
      : '';

  const totalDonutVal = Math.max(
    1,
    points.reduce((acc, p) => acc + Math.max(1, p.value), 0)
  );
  const donutRadius = 48;
  const donutCirc = 2 * Math.PI * donutRadius;

  return (
    <div
      data-testid="chat-inline-telemetry-chart"
      data-chart-kind={activeChart.kind}
      data-chart-mode={activeMode}
      className="rounded-xl border border-white/[0.08] bg-[#070a10] p-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-white/[0.06] pb-2">
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[11px] font-semibold text-cyan-300">{activeChart.title}</div>
          <div className="text-[11px] text-slate-400">{activeChart.subtitle}</div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Interactive Chart Mode Switcher */}
          <div
            role="group"
            aria-label="Tryb wykresu"
            className="inline-flex rounded-lg border border-white/[0.08] bg-[#0c1018] p-0.5 text-[10px] font-mono"
          >
            {(
              [
                { id: 'bars', label: 'Słupki' },
                { id: 'trend', label: 'Trend' },
                { id: 'donut', label: 'Pierścień' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                data-testid={`chart-mode-${m.id}`}
                onClick={() => setModeOverride(m.id)}
                className={`rounded-md px-2 py-0.5 transition-colors ${
                  activeMode === m.id
                    ? 'bg-cyan-500/20 font-semibold text-cyan-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {activePoint && (
            <div
              data-testid="chart-active-readout"
              className="shrink-0 rounded-lg border border-white/[0.08] bg-[#0c1018] px-2 py-0.5 font-mono text-[11px] tabular-nums text-slate-200"
            >
              <span className="font-bold text-cyan-300">{activePoint.label}:</span>{' '}
              {activePoint.value.toFixed(1)} {activePoint.unit}
              {activePoint.secondary !== undefined && activePoint.secondaryUnit
                ? ` · ${activePoint.secondary} ${activePoint.secondaryUnit}`
                : ''}
            </div>
          )}
        </div>
      </div>

      {/* Live Metric Dataset Tabs */}
      {presets.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] font-mono">
          <button
            type="button"
            data-testid="chart-preset-initial"
            onClick={() => {
              setSelectedPreset('initial');
              setModeOverride(null);
              setSelectedIdx(0);
            }}
            className={`rounded-md border px-2 py-0.5 transition-colors ${
              selectedPreset === 'initial'
                ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                : 'border-white/[0.06] bg-[#0c1018] text-slate-400 hover:text-slate-200'
            }`}
          >
            Kontekst
          </button>
          {presets.map((p) => (
            <button
              key={p.key}
              type="button"
              data-testid={`chart-preset-${p.key}`}
              onClick={() => {
                setSelectedPreset(p.key);
                setModeOverride(null);
                setSelectedIdx(0);
              }}
              className={`rounded-md border px-2 py-0.5 transition-colors ${
                selectedPreset === p.key
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/[0.06] bg-[#0c1018] text-slate-400 hover:text-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* Visualization Canvas */}
      {activeMode === 'donut' ? (
        <div className="mt-2.5 grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
          <div className="flex justify-center sm:col-span-5">
            <svg viewBox="0 0 132 132" className="h-32 w-32" role="img" aria-label={activeChart.title}>
              <circle cx="66" cy="66" r={donutRadius} fill="none" stroke="#111827" strokeWidth="14" />
              {(() => {
                let offset = 0;
                return points.map((pt, idx) => {
                  const share = Math.max(1, pt.value) / totalDonutVal;
                  const segLen = share * donutCirc;
                  const dashArray = `${Math.max(2, segLen - 2)} ${donutCirc}`;
                  const dashOffset = -offset;
                  offset += segLen;
                  const stroke = resolvePointColor(activeChart.kind, pt.status, idx);
                  const isActive = idx === activeIdx;
                  return (
                    <circle
                      key={`${pt.label}-${idx}`}
                      cx="66"
                      cy="66"
                      r={donutRadius}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isActive ? 16 : 13}
                      strokeOpacity={isActive ? 1 : 0.78}
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      transform="rotate(-90 66 66)"
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onClick={() => setSelectedIdx(idx)}
                    />
                  );
                });
              })()}
              <text
                x="66"
                y="62"
                textAnchor="middle"
                fill="#f8fafc"
                fontFamily="monospace"
                fontSize="13"
                fontWeight="700"
              >
                {activePoint.value.toFixed(0)}
                {activePoint.unit === '%' ? '%' : ''}
              </text>
              <text
                x="66"
                y="77"
                textAnchor="middle"
                fill="#94a3b8"
                fontFamily="monospace"
                fontSize="8.5"
              >
                {activePoint.label.length > 10
                  ? `${activePoint.label.slice(0, 9)}…`
                  : activePoint.label}
              </text>
            </svg>
          </div>
          <div className="space-y-1 sm:col-span-7">
            {points.map((pt, idx) => {
              const color = resolvePointColor(activeChart.kind, pt.status, idx);
              const isActive = idx === activeIdx;
              return (
                <button
                  key={`${pt.label}-${idx}`}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1 text-left font-mono text-[11px] transition-colors ${
                    isActive
                      ? 'border-cyan-500/40 bg-cyan-500/10 text-white'
                      : 'border-white/[0.05] bg-[#0c1018] text-slate-300 hover:border-white/[0.12]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                    <span className="truncate">{pt.label}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-200">
                    {pt.value.toFixed(1)} {pt.unit}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-2 overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-auto w-full min-w-[360px]"
            role="img"
            aria-label={activeChart.title}
          >
            <defs>
              <linearGradient id="inlineTrendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {[0, 0.5, 1].map((r) => {
              const y = padT + plotH * (1 - r);
              return (
                <g key={r}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={svgW - padR}
                    y2={y}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray={r === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={padL - 6}
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748b"
                    fontFamily="monospace"
                    fontSize="9"
                  >
                    {Math.round(maxVal * r)}
                  </text>
                </g>
              );
            })}

            {activeMode === 'trend' ? (
              <>
                {areaPts && <polygon points={areaPts} fill="url(#inlineTrendFill)" />}
                {polylinePts && (
                  <polyline
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={polylinePts}
                  />
                )}
                {trendCoords.map(({ cx, cy, pt, idx }) => {
                  const color = resolvePointColor(activeChart.kind, pt.status, idx);
                  const isActive = idx === activeIdx;
                  return (
                    <g
                      key={`${pt.label}-${idx}`}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onClick={() => setSelectedIdx(idx)}
                    >
                      {isActive && (
                        <line
                          x1={cx}
                          y1={padT}
                          x2={cx}
                          y2={padT + plotH}
                          stroke="#38bdf8"
                          strokeOpacity="0.35"
                          strokeDasharray="2 2"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? 5.5 : 4}
                        fill={color}
                        stroke="#070a10"
                        strokeWidth="1.5"
                      />
                      <text
                        x={cx}
                        y={cy - 8}
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontFamily="monospace"
                        fontSize="9"
                      >
                        {pt.value.toFixed(0)}
                      </text>
                      <text
                        x={cx}
                        y={svgH - 8}
                        textAnchor="middle"
                        fill={isActive ? '#22d3ee' : '#94a3b8'}
                        fontFamily="monospace"
                        fontSize="9"
                      >
                        {pt.label.length > 9 ? `${pt.label.slice(0, 8)}…` : pt.label}
                      </text>
                    </g>
                  );
                })}
              </>
            ) : (
              points.map((pt, idx) => {
                const cx = padL + idx * slotW + slotW / 2;
                const h = Math.max(4, (pt.value / maxVal) * plotH);
                const y = padT + plotH - h;
                const x = cx - barW / 2;
                const fill = resolvePointColor(activeChart.kind, pt.status, idx);
                const isActive = idx === activeIdx;

                return (
                  <g
                    key={`${pt.label}-${idx}`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => setSelectedIdx(idx)}
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={h}
                      rx="3"
                      fill={fill}
                      fillOpacity={isActive ? 0.96 : 0.72}
                      stroke={isActive ? '#e2e8f0' : 'none'}
                      strokeOpacity="0.45"
                    />
                    <text
                      x={cx}
                      y={y - 4}
                      textAnchor="middle"
                      fill="#cbd5e1"
                      fontFamily="monospace"
                      fontSize="9"
                    >
                      {pt.value.toFixed(0)}
                    </text>
                    <text
                      x={cx}
                      y={svgH - 8}
                      textAnchor="middle"
                      fill={isActive ? '#22d3ee' : '#94a3b8'}
                      fontFamily="monospace"
                      fontSize="9"
                    >
                      {pt.label.length > 10 ? `${pt.label.slice(0, 9)}…` : pt.label}
                    </text>
                  </g>
                );
              })
            )}
          </svg>
        </div>
      )}

      {onSelectPointPrompt && activePoint && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2 text-[10px] font-mono text-slate-400">
          <span>
            Wybrany punkt: <strong className="text-slate-200">{activePoint.label}</strong> ({activePoint.value.toFixed(1)}{' '}
            {activePoint.unit}
            {activePoint.status ? ` · ${activePoint.status}` : ''})
          </span>
          <button
            type="button"
            onClick={() =>
              onSelectPointPrompt(
                `Przeanalizuj metrykę "${activePoint.label}" (${activePoint.value.toFixed(1)} ${activePoint.unit}) z wykresu "${activeChart.title}" i podaj konkretne rekomendacje.`
              )
            }
            className="rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-cyan-200 transition-colors hover:bg-cyan-500/20"
          >
            Analizuj „{activePoint.label}” →
          </button>
        </div>
      )}
    </div>
  );
}
