import {
  Activity,
  Bot,
  Cpu,
  Eye,
  Film,
  Leaf,
  Lock,
  Radio,
  RefreshCw,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { computeBoostedBiodomeO2 } from '../core/fleetTelemetry';
import type { FleetCommandActionType, OmegaSystemState } from '../core/types';

interface OmegaShieldV7PanelProps {
  state: OmegaSystemState;
  busy?: boolean;
  onFleetAction: (actionType: FleetCommandActionType, shipId?: string) => Promise<void>;
}

export function OmegaShieldV7Panel({
  state,
  busy = false,
  onFleetAction,
}: OmegaShieldV7PanelProps) {
  const v7 = state.omegaExpansionV7;
  if (!v7) return null;

  const totalTpuChips = v7.tpuFleetNodes.reduce((acc, n) => acc + n.chipsCount, 0);
  const totalPflops = v7.tpuFleetNodes.reduce((acc, n) => acc + n.peakPflops, 0);
  const bioBoost = computeBoostedBiodomeO2(state.fleetBiodomes || [], v7.biosphereBoostPct);

  return (
    <div className="space-y-4" data-testid="omega-v7-shield-panel">
      {/* Top Status & Control Deck */}
      <section className="rounded-xl border border-cyan-500/30 bg-[#070c17] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px]">
              <span className="font-bold text-cyan-300">{v7.projectCode}</span>
              <span className="text-slate-600">|</span>
              <span className="font-semibold text-emerald-400">{v7.versionLabel}</span>
              <span className="text-slate-600">|</span>
              <span className="text-purple-300">{v7.shieldProtocol}</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">KERNEL: {v7.kernelReleaseV7}</span>
            </div>
            <h3 className="mt-1 text-base font-bold text-white">
              Rozbudowa Omega {v7.versionLabel} &amp; Protokół Bezpieczeństwa OMEGA-SHIELD-INFINITY
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Profil rozliczeniowy: <span className="font-mono text-slate-300">{v7.billingLabel}</span> · Eskorta aktywna:{' '}
              <span className="font-mono text-amber-300">{v7.escortTargetName}</span> ({v7.escortSector})
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:shrink-0 sm:grid-cols-2">
            <button
              type="button"
              disabled={busy}
              data-testid="btn-v7-cinema-mode"
              onClick={() => onFleetAction('toggle_cinema_mode')}
              className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                v7.cinemaCoverMode
                  ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
              }`}
            >
              <Film className="h-3.5 w-3.5 shrink-0" />
              {v7.cinemaCoverMode ? 'Tryb 8K: AKTYWNY' : 'Tryb Kinowy 8K VFX'}
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-v7-self-healing"
              onClick={() => onFleetAction('self_healing_test')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              Test Self-Healing
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-v7-honeypot"
              onClick={() => onFleetAction('honeypot_audit')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-purple-500/40 bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-200 transition-colors hover:bg-purple-500/25 disabled:opacity-50"
            >
              <Eye className="h-3.5 w-3.5 shrink-0" />
              Symuluj Honey-Pot
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-v7-tpu-sync"
              onClick={() => onFleetAction('tpu_boost_sync')}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
              Sync TPU v5p (7)
            </button>
          </div>
        </div>

        {/* Key Shield & Expansion KPI Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Klastry TPU v5p</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-cyan-300">
              {totalTpuChips} Chipów
            </div>
            <div className="font-mono text-[10px] text-slate-400">{totalPflops.toFixed(1)} PFLOPS BF16</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Szyfrowanie PQC</div>
            <div className="mt-0.5 font-mono text-base font-bold text-purple-300">ML-KEM-1024</div>
            <div className="font-mono text-[10px] text-slate-400">Dilithium-5 · Sat HA VPN</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">AI-Self-Healing</div>
            <div
              data-testid="v7-self-healing-cycles"
              className="mt-0.5 font-mono text-base font-bold tabular-nums text-emerald-400"
            >
              {v7.selfHealingCycles} Cykli
            </div>
            <div className="font-mono text-[10px] text-slate-400">Reakcja {v7.selfHealingLatencyMs} ms</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Enklawa Dark-Ops</div>
            <div className="mt-0.5 font-mono text-base font-bold text-emerald-300">ISOLATED</div>
            <div className="font-mono text-[10px] text-slate-400">Wyłącznie ROOT UID=0</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Honey-Pot 8K VFX</div>
            <div
              data-testid="v7-honeypot-count"
              className="mt-0.5 font-mono text-base font-bold tabular-nums text-amber-300"
            >
              {v7.honeypotRedirectsCount} Przekierowań
            </div>
            <div className="font-mono text-[10px] text-slate-400">Maskowanie R&D Film Tier 1</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="text-[10px] uppercase text-slate-400">Biosfera O2 (+{v7.biosphereBoostPct}%)</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-emerald-400">
              {bioBoost.boostedTotalKgDay.toFixed(0)} kg/d
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              3.5× baza ({bioBoost.baselineTotalKgDay.toFixed(0)} kg/d)
            </div>
          </div>
        </div>
      </section>

      {/* Conditional Cinema 8K Film Production Cover Mode */}
      {v7.cinemaCoverMode && (
        <section
          data-testid="cinema-8k-cover-panel"
          className="rounded-xl border border-amber-500/45 bg-gradient-to-br from-[#161108] via-[#0c0e18] to-[#070b14] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/25 pb-3">
            <div className="flex items-center gap-2.5">
              <Film className="h-5 w-5 text-amber-400" />
              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  INTERNAL FLEET INFRASTRUCTURE — R&D FILM PRODUCTION SUPPORT (TIER 1)
                </div>
                <h4 className="text-sm font-bold text-white">
                  Kolejka Renderowania 8K VFX (ACEScg 7680×4320 · 60fps · OpenEXR)
                </h4>
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => onFleetAction('toggle_cinema_mode')}
              className="rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
            >
              Powrót do Widoku Taktycznego
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 font-mono text-xs">
              <div className="text-slate-400">AKTYWNA SCENA VFX</div>
              <div className="mt-1 font-bold text-amber-300">SCENE_07_ETA_CARINAE_L774.exr</div>
              <div className="mt-1 text-[11px] text-slate-300">Klatki: 14,820 / 18,000 (82.3%) · Raytracing TPU v5p</div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-xs bg-slate-900">
                <div className="h-full w-[82.3%] bg-amber-400" />
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 font-mono text-xs">
              <div className="text-slate-400">STRUMIEŃ SIECIOWY (MASKOWANY PQC)</div>
              <div className="mt-1 font-bold text-emerald-300">8K_RAW_ASSET_SYNC · 48.2 Gbps</div>
              <div className="mt-1 text-[11px] text-slate-300">
                Profil pakietów: ProRes RAW / EXR Chunks · 0 anomalii audytowych
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 font-mono text-xs">
              <div className="text-slate-400">WĘZŁY FARMY RENDERUJĄCEJ</div>
              <div className="mt-1 font-bold text-cyan-300">7 / 7 Render Nodes (240× TPU v5p)</div>
              <div className="mt-1 text-[11px] text-slate-300">
                Enklawa Dark-Ops aktywna · Rzeczywiste operacje floty odizolowane
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main 2-Column Technical Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: 7x Onboard TPU v5p Neural Clusters */}
        <section className="min-w-0 rounded-xl border border-slate-800 bg-[#070c17] p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-cyan-400" />
              <h4 className="text-sm font-semibold text-white">
                Zsynchronizowane Klastry TPU v5p — 7 Statków Floty (Dark-Ops Enclave)
              </h4>
            </div>
            <span className="font-mono text-[11px] text-emerald-400">
              {totalTpuChips} TPU v5p · {totalPflops.toFixed(1)} PFLOPS
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            {v7.tpuFleetNodes.map((node) => (
              <div
                key={node.shipId}
                className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-cyan-300">{node.shipId}</span>
                    <span className="font-medium text-white">{node.shipName}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums">
                    <span className="text-slate-300">{node.chipsCount}× TPU v5p</span>
                    <span className="font-semibold text-cyan-300">{node.peakPflops.toFixed(1)} PFLOPS</span>
                    <span className="text-emerald-400">{node.utilizationPct.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-xs bg-slate-900">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-purple-400 transition-all duration-300"
                    style={{ width: `${Math.min(100, node.utilizationPct)}%` }}
                  />
                </div>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Lock className="h-2.5 w-2.5" /> {node.enclaveStatus}
                  </span>
                  <span className="inline-flex items-center gap-1 text-purple-300">
                    <Radio className="h-2.5 w-2.5" /> {node.pqcCipher}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: +250% Biosphere Recycling Upgrade + 4 Mandiant-AI Agents */}
        <div className="min-w-0 space-y-4 lg:col-span-5">
          {/* Biosphere +250% Matter Recycling */}
          <section className="rounded-xl border border-emerald-500/30 bg-[#070c17] p-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
              <div className="flex items-center gap-2">
                <Leaf className="h-4 w-4 text-emerald-400" />
                <h4 className="text-sm font-semibold text-white">
                  Biosfera +{v7.biosphereBoostPct}% (Recykling Materii)
                </h4>
              </div>
              <span className="font-mono text-xs font-bold tabular-nums text-emerald-400">
                {bioBoost.boostedTotalKgDay.toFixed(1)} kg O2/d
              </span>
            </div>
            <div className="mt-2.5 space-y-2">
              {bioBoost.perDome.map((d) => (
                <div
                  key={d.domeId}
                  className="flex items-center justify-between gap-2 rounded border border-slate-800/80 bg-slate-950/60 px-2.5 py-1.5 font-mono text-[11px] tabular-nums"
                >
                  <span className="truncate text-slate-300">{d.domeId.replace('BIO-DOME-', '')}</span>
                  <div className="shrink-0">
                    <span className="text-slate-500">{d.baselineKgDay} → </span>
                    <span className="font-bold text-emerald-300">{d.boostedKgDay} kg/d</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4 Additional Mandiant-AI Autonomous Agents */}
          <section className="rounded-xl border border-purple-500/30 bg-[#070c17] p-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-purple-400" />
                <h4 className="text-sm font-semibold text-white">
                  4 Dodatkowe Agenty Mandiant-AI (24/7)
                </h4>
              </div>
              <span className="font-mono text-[11px] text-purple-300">SHIELD INFINITY</span>
            </div>
            <div className="mt-2.5 space-y-2">
              {v7.mandiantAiAgents.map((ag) => (
                <div
                  key={ag.agentId}
                  className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-semibold text-purple-300">{ag.name}</span>
                    <span className="shrink-0 text-emerald-400">{ag.opsCompleted} ops</span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">{ag.lastAction}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Real-Time OMEGA-SHIELD-INFINITY Event Stream */}
      <section className="rounded-xl border border-slate-800 bg-[#070c17] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-emerald-400" />
            <h4 className="text-sm font-semibold text-white">
              Dziennik Zdarzeń OMEGA-SHIELD-INFINITY (Self-Healing · PQC · Honey-Pot)
            </h4>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
            {v7.shieldEvents.length} zarejestrowanych zdarzeń
          </span>
        </div>
        <div className="mt-3 space-y-2">
          {v7.shieldEvents.slice(0, 6).map((ev) => (
            <div
              key={ev.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-xs"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`font-mono text-[11px] font-bold ${
                    ev.kind === 'SELF_HEALING'
                      ? 'text-emerald-400'
                      : ev.kind === 'HONEYPOT_REDIRECT'
                      ? 'text-amber-400'
                      : 'text-purple-400'
                  }`}
                >
                  [{ev.status}]
                </span>
                <span className="text-slate-200">{ev.summary}</span>
              </div>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-cyan-300">
                {ev.latencyMs} ms
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
