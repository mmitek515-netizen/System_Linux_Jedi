import {
  Activity,
  Cpu,
  Dna,
  Gauge,
  RefreshCw,
  Server,
  Shuffle,
  Sliders,
  Terminal,
} from 'lucide-react';
import { useState } from 'react';
import type {
  UniversalCoreInteractiveAction,
  UniversalCoreUpgradeState,
} from '../core/universalCoreEngine';
import { fetchWithOperatorToken } from '../utils/operatorFetch';

interface UniversalCoreUpgradePanelProps {
  universalCore: UniversalCoreUpgradeState;
  busy?: boolean;
  onUniversalCoreAction: (
    action: UniversalCoreInteractiveAction,
    payload?: {
      inputData?: string;
      seed?: string;
      targetPercent?: number;
      equation?: string;
    }
  ) => Promise<void>;
}

function buildContainerPolygonPoints(widths: number[]): {
  outlinePoints: string;
  clipIdSuffix: string;
} {
  const safeWidths = widths.length >= 2 ? widths : [0.6, 0.8, 0.5, 0.9, 0.6];
  const n = safeWidths.length;
  const cx = 100;
  const maxHalfW = 72;
  const topY = 12;
  const bottomY = 188;
  const spanY = bottomY - topY;

  const leftSide: string[] = [];
  const rightSide: string[] = [];

  for (let i = 0; i < n; i++) {
    // index 0 is bottom (y = bottomY), index n-1 is top (y = topY)
    const frac = i / (n - 1);
    const y = bottomY - frac * spanY;
    const halfW = Math.max(12, Math.min(1, safeWidths[i]) * maxHalfW);
    leftSide.push(`${(cx - halfW).toFixed(1)},${y.toFixed(1)}`);
    rightSide.unshift(`${(cx + halfW).toFixed(1)},${y.toFixed(1)}`);
  }

  return {
    outlinePoints: [...leftSide, ...rightSide].join(' '),
    clipIdSuffix: safeWidths.slice(0, 3).map((w) => Math.round(w * 100)).join('-'),
  };
}

export function UniversalCoreUpgradePanel({
  universalCore,
  busy = false,
  onUniversalCoreAction,
}: UniversalCoreUpgradePanelProps) {
  const [evolutionInput, setEvolutionInput] = useState('');
  const [equationInput, setEquationInput] = useState(
    universalCore.matematyka97?.lastSolution?.equation || '2*x^2 - 18 = 0'
  );
  const [localSliderPct, setLocalSliderPct] = useState<number | null>(null);
  const [mcpProbeResult, setMcpProbeResult] = useState<{
    ok: boolean;
    toolsCount: number;
    latencyMs: number;
    sampleOutput: string;
  } | null>(null);
  const [probingMcp, setProbingMcp] = useState(false);

  const indicator = universalCore.universalIndicator;
  const core = universalCore.selfEvolvingCore;
  const env = universalCore.environmentSync;
  const displayedPct = localSliderPct ?? indicator.targetPercent;

  const { outlinePoints, clipIdSuffix } = buildContainerPolygonPoints(indicator.activeContainer.widths);
  const clipId = `uc-container-clip-${clipIdSuffix}`;
  const fillFraction = Math.max(0, Math.min(1, indicator.measurement.fillHeightPercent / 100));
  const topY = 12;
  const bottomY = 188;
  const liquidY = bottomY - fillFraction * (bottomY - topY);
  const liquidHeight = bottomY - liquidY;

  const handleProbeMcpLive = async () => {
    setProbingMcp(true);
    const t0 = performance.now();
    try {
      const listRes = await fetchWithOperatorToken('/mcp/linux-jedi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
      });
      const listJson = await listRes.json();
      const tools = Array.isArray(listJson?.result?.tools) ? listJson.result.tools : [];

      const callRes = await fetchWithOperatorToken('/mcp/linux-jedi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 2,
          method: 'tools/call',
          params: { name: 'linux_jedi_status', arguments: {} },
        }),
      });
      const callJson = await callRes.json();
      const textOut =
        callJson?.result?.content?.[0]?.text ||
        JSON.stringify(callJson?.result || callJson).slice(0, 180);

      setMcpProbeResult({
        ok: listRes.ok && callRes.ok && tools.length > 0,
        toolsCount: tools.length,
        latencyMs: Math.round((performance.now() - t0) * 10) / 10,
        sampleOutput: String(textOut).slice(0, 220),
      });
    } catch (err) {
      setMcpProbeResult({
        ok: false,
        toolsCount: 0,
        latencyMs: Math.round((performance.now() - t0) * 10) / 10,
        sampleOutput: err instanceof Error ? err.message : 'Błąd połączenia z /mcp/svl',
      });
    } finally {
      setProbingMcp(false);
    }
  };

  const commitPercent = async (pct: number) => {
    setLocalSliderPct(null);
    await onUniversalCoreAction('set_target_percent', { targetPercent: pct });
  };

  return (
    <section
      data-testid="universal-core-upgrade-panel"
      className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-cyan-500/40 bg-gradient-to-br from-[#06131f] via-[#09101e] to-[#050811] p-3.5 shadow-xl sm:p-4 lg:col-span-12"
    >
      {/* Top Header */}
      <div className="flex flex-col gap-2.5 border-b border-slate-800/80 pb-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-bold text-cyan-300">
              <Gauge className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              {universalCore.systemRelease}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-emerald-300">UNIWERSALNY WSKAŹNIK 100% F⁻¹(p)</span>
            <span className="text-slate-600">|</span>
            <span className="text-purple-300">RDZEŃ SAMOEWOLUUJĄCY ({core.activeVersion})</span>
            <span className="text-slate-600">|</span>
            <span className="text-amber-300">MCP /mcp/svl ({env.mcpToolsCount} NARZĘDZI LIVE)</span>
            <span className="text-slate-600">|</span>
            <span className="font-bold text-pink-300">AI: {universalCore.aiIdentityName || 'Aria'}</span>
          </div>
          <h2 className="mt-1 font-display text-base font-bold tracking-tight text-white sm:text-lg">
            Aktualizacja Rdzenia {universalCore.systemRelease} — Uniwersalny Wskaźnik 100%, Matematyka_97 &amp; AI {universalCore.aiIdentityName || 'Aria'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={busy}
            data-testid="btn-uc-reconfig-env"
            onClick={() => onUniversalCoreAction('reconfigure_env')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
          >
            <Sliders className="h-3.5 w-3.5" />
            Przekonfiguruj Środowisko
          </button>
          <button
            type="button"
            disabled={busy}
            data-testid="btn-uc-sync-all"
            onClick={() => onUniversalCoreAction('sync_fleet_ollama_mcp')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/30 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync Flota + Ollama + MCP
          </button>
          <button
            type="button"
            disabled={probingMcp}
            data-testid="btn-uc-test-mcp"
            onClick={handleProbeMcpLive}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/55 bg-amber-500/20 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-amber-100 transition-colors hover:bg-amber-500/30 disabled:opacity-50"
          >
            <Terminal className="h-3.5 w-3.5" />
            {probingMcp ? 'Test MCP...' : 'Testuj MCP (/mcp/svl)'}
          </button>
        </div>
      </div>

      {/* Main 2-Column Interactive Grid */}
      <div className="mt-3 grid grid-cols-1 gap-3.5 xl:grid-cols-12">
        {/* Column 1: Universal 100% Indicator Interactive Container Lab */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                PROJEKT: UNIWERSALNY WSKAŹNIK 100% ({indicator.activeContainer.containerId})
              </div>
              <div className="text-xs font-semibold text-white">
                {indicator.activeContainer.archetype} · Pojemność {indicator.activeContainer.totalCapacityUnits}{' '}
                {indicator.activeContainer.unitLabel}
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-uc-random-container"
              onClick={() => onUniversalCoreAction('random_container', { seed: `rnd-${Date.now()}` })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Nowe Losowe Opakowanie
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
            {/* Live Irregular Container SVG */}
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800/90 bg-[#050a14] p-2 sm:col-span-5">
              <svg
                viewBox="0 0 220 202"
                className="h-44 w-full max-w-[210px]"
                role="img"
                aria-label="Wizualizacja losowego opakowania z Uniwersalnym Wskaźnikiem 100%"
              >
                <defs>
                  <clipPath id={clipId}>
                    <polygon points={outlinePoints} />
                  </clipPath>
                  <linearGradient id="ucLiquidGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.62" />
                  </linearGradient>
                </defs>

                {/* Reference 0% / 50% / 100% ruler ticks */}
                <line x1="184" y1="12" x2="184" y2="188" stroke="#334155" strokeWidth="1" />
                <text x="190" y="16" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                  100%
                </text>
                <text x="190" y="191" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                  0%
                </text>

                {/* Liquid Fill Clipped to Irregular Container Shape */}
                <g clipPath={`url(#${clipId})`}>
                  <rect x="0" y={liquidY} width="200" height={liquidHeight} fill="url(#ucLiquidGrad)" />
                </g>

                {/* Irregular Container Outline */}
                <polygon
                  points={outlinePoints}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Exact Universal Indicator Level Line */}
                <line
                  x1="14"
                  y1={liquidY}
                  x2="186"
                  y2={liquidY}
                  stroke="#fbbf24"
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />
                <circle cx="184" cy={liquidY} r="3.5" fill="#fbbf24" />
                <text
                  x="189"
                  y={Math.max(26, Math.min(180, liquidY + 3))}
                  fill="#fbbf24"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {indicator.measurement.targetPercent}%
                </text>
              </svg>
              <div className="mt-1 font-mono text-[10px] text-slate-400">
                Poziom h(p): <span className="text-amber-300">{indicator.measurement.fillHeightPercent}%</span> wys. ·
                Błąd: <span className="text-emerald-300">±{indicator.measurement.calibrationErrorPct}%</span>
              </div>
            </div>

            {/* Interactive Controls & Metrics */}
            <div className="flex flex-col justify-between gap-2.5 sm:col-span-7">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="uc-percent-slider" className="font-mono text-[11px] text-slate-300">
                    Wskaż dowolny procent opakowania:
                  </label>
                  <span
                    data-testid="uc-target-percent-readout"
                    className="font-mono text-sm font-bold text-amber-300"
                  >
                    {displayedPct}%
                  </span>
                </div>
                <input
                  id="uc-percent-slider"
                  data-testid="uc-percent-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={displayedPct}
                  onChange={(e) => setLocalSliderPct(Number(e.target.value))}
                  onMouseUp={(e) => void commitPercent(Number((e.target as HTMLInputElement).value))}
                  onTouchEnd={(e) => void commitPercent(Number((e.target as HTMLInputElement).value))}
                  className="mt-1.5 h-2 w-full cursor-pointer accent-cyan-400"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[10, 25, 33.3, 50, 75, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      disabled={busy}
                      data-testid={`btn-uc-pct-${pct}`}
                      onClick={() => void commitPercent(pct)}
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                        Math.abs(indicator.targetPercent - pct) < 0.2
                          ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2">
                  <div className="font-mono text-[9px] uppercase text-slate-400">Wskazana Objętość</div>
                  <div className="font-mono text-xs font-bold text-emerald-300">
                    {indicator.measurement.filledUnits} / {indicator.activeContainer.totalCapacityUnits}{' '}
                    {indicator.activeContainer.unitLabel}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2">
                  <div className="font-mono text-[9px] uppercase text-slate-400">Pozostała Pojemność</div>
                  <div className="font-mono text-xs font-bold text-cyan-200">
                    {indicator.measurement.remainingUnits} {indicator.activeContainer.unitLabel}
                  </div>
                </div>
              </div>

              {/* Deployed System Calibration Bars */}
              {indicator.systemSubsystems.length > 0 && (
                <div className="space-y-1.5 rounded-lg border border-slate-800/80 bg-slate-900/50 p-2">
                  <div className="font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                    Wdrożona Kalibracja 100% Podsystemów Omega_OS:
                  </div>
                  {indicator.systemSubsystems.map((sub) => (
                    <div key={sub.id} className="space-y-0.5">
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="text-slate-300">{sub.label}</span>
                        <span className="text-cyan-200">
                          {sub.rawValueLabel} ({sub.normalizedPct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                          style={{ width: `${Math.max(4, Math.min(100, sub.normalizedPct))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Column 2: Self-Evolving Core + Live MCP / Inference Status */}
        <div className="flex flex-col gap-3 xl:col-span-5">
          {/* Self-Evolving Non-Repeating Core Card */}
          <div className="rounded-xl border border-purple-500/35 bg-slate-950/75 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-purple-300">
                <Dna className="h-3.5 w-3.5 text-purple-400" />
                Samoewoluujący Rdzeń Niepowtarzalny
              </span>
              <span
                data-testid="uc-core-fitness"
                className="font-mono text-[11px] font-bold text-emerald-300"
              >
                Fitness {core.activeFitnessScore.toFixed(2)}/100
              </span>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1.5 font-mono text-[10px]">
              <div className="rounded border border-slate-800 bg-slate-900/70 p-1.5">
                <div className="text-[9px] text-slate-400">Generacja</div>
                <div className="font-bold text-white">#{core.generation}</div>
              </div>
              <div className="rounded border border-slate-800 bg-slate-900/70 p-1.5">
                <div className="text-[9px] text-slate-400">Unikalne Geny</div>
                <div className="font-bold text-purple-200">{core.seenGenomes.length} (0 powt.)</div>
              </div>
              <div className="rounded border border-slate-800 bg-slate-900/70 p-1.5">
                <div className="text-[9px] text-slate-400">Wdrożono / Odrzuc.</div>
                <div className="font-bold text-cyan-200">
                  {core.deployedCount} / {core.rejectedCount}
                </div>
              </div>
            </div>

            <div className="mt-2 truncate font-mono text-[10px] text-slate-300">
              Aktywny SHA-256: <span className="text-purple-300">{core.activeGenomeHash}</span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              <input
                type="text"
                value={evolutionInput}
                onChange={(e) => setEvolutionInput(e.target.value)}
                placeholder="Dane wejściowe dla mutacji rdzenia..."
                className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
              />
              <button
                type="button"
                disabled={busy}
                data-testid="btn-uc-evolve-core"
                onClick={async () => {
                  const seedText = evolutionInput.trim() || `operator-evolution-${Date.now()}`;
                  await onUniversalCoreAction('evolve_core', { inputData: seedText });
                  setEvolutionInput('');
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-purple-400/60 bg-purple-500/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-purple-100 transition-colors hover:bg-purple-500/30 disabled:opacity-50"
              >
                <Cpu className="h-3.5 w-3.5" />
                Ewoluuj Rdzeń
              </button>
            </div>

            {core.history[0] && (
              <p className="mt-1.5 text-[10px] leading-snug text-slate-400">
                Ostatni test (Gen #{core.history[0].generation}): {core.history[0].reason}
              </p>
            )}
          </div>

          {/* Live MCP Gateway + Ollama/Inference Bridge Card */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <Server className="h-3.5 w-3.5 text-emerald-400" />
                Bramka MCP &amp; Środowisko Wnioskowania
              </span>
              <span className="font-mono text-[10px] font-semibold text-emerald-300">
                {env.mcpStatus} · {env.mcpToolsCount} narzędzi
              </span>
            </div>

            <div className="mt-1.5 space-y-1 text-[11px] text-slate-300">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                <span className="text-slate-400">Endpoint MCP JSON-RPC 2.0:</span>
                <span className="text-cyan-300">POST {env.mcpGatewayPath}</span>
              </div>
              <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                <span className="text-slate-400">Rekonfiguracja parametrów:</span>
                <span className="text-emerald-300">
                  {env.calibratedParametersCount}/128 (#{env.reconfigCount})
                </span>
              </div>
              <div className="font-mono text-[10px] leading-snug text-amber-200/90">
                Wnioskowanie: {env.activeInferenceBridge}
              </div>
            </div>

            {mcpProbeResult && (
              <div
                data-testid="uc-mcp-probe-result"
                className={`mt-2 rounded-lg border p-2 font-mono text-[10px] ${
                  mcpProbeResult.ok
                    ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-950/30 text-rose-200'
                }`}
              >
                <div className="flex items-center justify-between font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Activity className="h-3 w-3" />
                    MCP /mcp/svl: {mcpProbeResult.ok ? 'LIVE OK' : 'BŁĄD'} ({mcpProbeResult.toolsCount} tools)
                  </span>
                  <span>{mcpProbeResult.latencyMs} ms</span>
                </div>
                <div className="mt-1 break-words text-[9px] text-slate-300">{mcpProbeResult.sampleOutput}</div>
              </div>
            )}
          </div>

          {/* PROJECT Matematyka_97: Universal Equation Solver (100% Indicator Convergence) */}
          {universalCore.matematyka97 && (
            <div
              data-testid="matematyka97-solver-card"
              className="rounded-xl border border-cyan-500/35 bg-slate-950/75 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  PROJEKT: {universalCore.matematyka97.projectName} (SOLVER DOWOLNEGO RÓWNANIA)
                </span>
                <span className="font-mono text-[10px] font-bold text-emerald-300">
                  Zbieżność {universalCore.matematyka97.lastSolution.indicatorConvergencePct}%
                </span>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                <input
                  type="text"
                  data-testid="input-matematyka97-equation"
                  value={equationInput}
                  onChange={(e) => setEquationInput(e.target.value)}
                  placeholder="Np. 3*x + 7 = 28 lub 2*x^2 - 18 = 0"
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={busy}
                  data-testid="btn-solve-matematyka97"
                  onClick={() => onUniversalCoreAction('solve_matematyka97', { equation: equationInput })}
                  className="rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/30 disabled:opacity-50"
                >
                  Oblicz (100%)
                </button>
              </div>

              <div className="mt-2 rounded-lg border border-slate-800 bg-slate-900/70 p-2 font-mono text-[10px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-300">{universalCore.matematyka97.lastSolution.equation}</span>
                  <span data-testid="matematyka97-result-value" className="font-bold text-amber-300">
                    {universalCore.matematyka97.lastSolution.solvedValue !== null
                      ? universalCore.matematyka97.lastSolution.mode === 'EQUATION_SOLVE'
                        ? `x = ${universalCore.matematyka97.lastSolution.solvedValue}`
                        : `= ${universalCore.matematyka97.lastSolution.solvedValue}`
                      : 'Brak pierwiastka rzecz.'}
                  </span>
                </div>
                {universalCore.matematyka97.lastSolution.steps.slice(-1).map((st, idx) => (
                  <div key={idx} className="mt-1 text-[9px] text-slate-400">
                    {st}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
