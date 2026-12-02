import { Leaf, Rocket, Zap } from 'lucide-react';
import type { OmegaSystemState } from '../core/types';

interface ExoBiosphereViewProps {
  state: OmegaSystemState;
  busy: boolean;
  onRunModuleAction: (moduleId: string, action: string) => Promise<void>;
}

export function ExoBiosphereView({ state, busy, onRunModuleAction }: ExoBiosphereViewProps) {
  const totalMw = state.infrastructure.reduce((acc, n) => acc + n.powerMw, 0);
  const totalO2 = state.biodomes.reduce((acc, b) => acc + b.o2ProductionKgDay, 0);

  return (
    <div className="space-y-6">
      {/* 1. Infrastructure & Quantum Reactor Grid */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b101d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Zap className="h-5 w-5 text-amber-400" />
              Infrastruktura Orbitalna & Sieć Reaktorów Kwantowych ({totalMw.toFixed(1)} MW)
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Aetheria Off-World Architects · 5 sektorów pokładowych SVL-640 Sovereign Core
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => onRunModuleAction('exo_infrastructure_grid', 'calibrate_grid')}
            className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
          >
            Kalibruj Sieć {totalMw.toFixed(0)} MW
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {state.infrastructure.map((node) => (
            <div key={node.nodeId} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-cyan-400">{node.nodeId}</span>
                <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                  {node.status}
                </span>
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-white">{node.name}</h3>
              <p className="text-xs text-slate-400">{node.sector}</p>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-2.5 font-mono text-xs">
                <div>
                  <div className="text-[10px] text-slate-500">Moc</div>
                  <div className="text-amber-300">{node.powerMw.toFixed(1)} MW</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Obciążenie</div>
                  <div className="text-cyan-300">{node.loadPct.toFixed(1)}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Integralność</div>
                  <div className="text-emerald-300">{node.integrityPct.toFixed(1)}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Deep-Space Missions */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b101d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Rocket className="h-5 w-5 text-cyan-400" />
              Misje Pozaziemskie & Ekspedycje SVL-640
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Dowódca: Mateusz Mitek · Wyłączny Rdzeń AI: AI (ai-root · UID=0 · v10.0-APEX)
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => onRunModuleAction('exo_missions_command', 'advance_missions')}
            className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
          >
            Aktualizuj Postęp Misji
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {state.missions.map((m) => (
            <div key={m.missionId} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-cyan-300">
                  {m.missionId} · {m.priority}
                </span>
                <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                  {m.status}
                </span>
              </div>
              <h3 className="mt-1.5 text-sm font-bold text-white">{m.codeName}</h3>
              <p className="text-xs text-slate-400">{m.targetSector}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{m.objective}</p>
              <div className="mt-3">
                <div className="mb-1 flex justify-between font-mono text-[11px]">
                  <span className="text-slate-400">Postęp operacyjny</span>
                  <span className="text-cyan-300">{m.progressPct}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-cyan-400 transition-all"
                    style={{ width: `${m.progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Xeno-Botany & Hydroponic Biodomes */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b101d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Leaf className="h-5 w-5 text-emerald-400" />
              Ksenobotanika & Biokopuły Hydroponiczne ({totalO2.toFixed(1)} kg O2/d)
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Autonomiczna produkcja tlenu i biomasy w kopułach Alfa, Beta i Gamma
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => onRunModuleAction('exo_botany_biodome', 'adjust_climate')}
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
          >
            Optymalizuj Klimat O2
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 lg:grid-cols-3">
          {state.biodomes.map((dome) => (
            <div key={dome.domeId} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-emerald-400">{dome.domeId}</span>
                <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                  {dome.status}
                </span>
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-white">{dome.name}</h3>
              <div className="mt-2 flex flex-wrap gap-1">
                {dome.species.map((sp) => (
                  <span key={sp} className="rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-300">
                    {sp}
                  </span>
                ))}
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-2.5 font-mono text-xs">
                <div>
                  <dt className="text-[10px] text-slate-500">Produkcja O2</dt>
                  <dd className="text-emerald-300">{dome.o2ProductionKgDay.toFixed(1)} kg/d</dd>
                </div>
                <div>
                  <dt className="text-[10px] text-slate-500">Wzrost / Temp</dt>
                  <dd className="text-cyan-300">{dome.growthIndexPct}% · {dome.temperatureC}°C</dd>
                </div>
                <div>
                  <dt className="text-[10px] text-slate-500">Wilgotność / pH</dt>
                  <dd className="text-slate-200">{dome.humidityPct}% · pH {dome.phLevel}</dd>
                </div>
                <div>
                  <dt className="text-[10px] text-slate-500">CO2</dt>
                  <dd className="text-slate-200">{dome.co2Ppm} ppm</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
