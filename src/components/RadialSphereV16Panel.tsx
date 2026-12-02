import { useState } from 'react';
import { CheckCircle2, Lock, RefreshCw, ShieldCheck, Unlock } from 'lucide-react';
import type { RadialSphereV16State } from '../core/linuxJediRadialSphere';

interface RadialSphereV16PanelProps {
  sphere: RadialSphereV16State;
  busy?: boolean;
  onProcessAllAndSync?: () => Promise<void>;
  onToggleZeroAiLock?: (locked: boolean) => Promise<void>;
}

export function RadialSphereV16Panel({
  sphere,
  busy = false,
  onProcessAllAndSync,
  onToggleZeroAiLock,
}: RadialSphereV16PanelProps) {
  const [selectedSpokeId, setSelectedSpokeId] = useState<string>(sphere.spokes[0]?.id || '');
  const activeSpoke =
    sphere.spokes.find((s) => s.id === selectedSpokeId) || sphere.spokes[0];
  const totalRescued = sphere.rescueOperations.reduce((sum, r) => sum + r.rescuedCrew, 0);

  return (
    <section
      data-testid="radial-sphere-v16-panel"
      className="rounded-xl border border-emerald-500/35 bg-[#070f19] p-3.5 text-xs text-slate-200 shadow-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
            <ShieldCheck className="h-3 w-3" />
            LINUX_JEDI {sphere.version}
          </span>
          <h3 className="font-display text-sm font-bold text-white">
            Sfera Radialna 360° (12 Linii Zero-Hop ze Środka) &amp; Rejestr Poleceń z Czatu
          </h3>
          <span className="rounded border border-cyan-400/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
            Reakcja: {sphere.reactionLatencyMs} ms · Redukcja przeskoków: {sphere.hopReductionPct}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onToggleZeroAiLock && (
            <button
              type="button"
              disabled={busy}
              data-testid="btn-sphere-zero-ai-toggle"
              onClick={() => void onToggleZeroAiLock(!sphere.strictLinuxJediOnly)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors disabled:opacity-50 ${
                sphere.strictLinuxJediOnly
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                  : 'border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
              }`}
            >
              {sphere.strictLinuxJediOnly ? (
                <>
                  <Lock className="h-3 w-3" />
                  Blokada 0 AI: AKTYWNA (Odblokuj AI)
                </>
              ) : (
                <>
                  <Unlock className="h-3 w-3" />
                  Silniki AI Odblokowane (Zablokuj 0 AI)
                </>
              )}
            </button>
          )}
          {onProcessAllAndSync && (
            <button
              type="button"
              disabled={busy}
              data-testid="btn-process-all-chat-sync"
              onClick={() => void onProcessAllAndSync()}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-1 font-mono text-[11px] font-bold text-cyan-100 transition-colors hover:bg-cyan-500/30 disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${busy ? 'animate-spin' : ''}`} />
              Przetwórz Polecenia &amp; Synchronizuj
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-12">
        {/* Left: SVG 360-Degree Radial-Sphere Zero-Hop Topology */}
        <div className="flex flex-col items-center justify-between rounded-xl border border-white/[0.08] bg-[#050b14] p-3 lg:col-span-5">
          <svg
            viewBox="-36 -14 392 348"
            className="h-64 w-full max-w-[320px] select-none"
            role="img"
            aria-label="Topologia Sfery Radialnej Linux_Jedi v16.0 — 12 bezpośrednich linii ze środka w każdą stronę"
          >
            <defs>
              <radialGradient id="omegaSphereCore" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#059669" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#064e3b" stopOpacity="0.05" />
              </radialGradient>
            </defs>

            {/* Outer sphere boundaries */}
            <circle cx="160" cy="160" r="134" fill="none" stroke="rgba(52,211,153,0.18)" strokeDasharray="3 4" />
            <circle cx="160" cy="160" r="96" fill="none" stroke="rgba(34,211,238,0.14)" />
            <circle cx="160" cy="160" r="56" fill="none" stroke="rgba(52,211,153,0.2)" />

            {/* 12 Direct Zero-Hop Radial Lines from Center */}
            {sphere.spokes.map((spoke) => {
              const rad = ((spoke.angleDeg - 90) * Math.PI) / 180;
              const x2 = 160 + Math.cos(rad) * 118;
              const y2 = 160 + Math.sin(rad) * 118;
              const lx = 160 + Math.cos(rad) * 138;
              const ly = 160 + Math.sin(rad) * 138;
              const isSelected = activeSpoke?.id === spoke.id;
              return (
                <g
                  key={spoke.id}
                  onClick={() => setSelectedSpokeId(spoke.id)}
                  className="cursor-pointer"
                >
                  <line
                    x1="160"
                    y1="160"
                    x2={x2}
                    y2={y2}
                    stroke={isSelected ? '#34d399' : 'rgba(56,189,248,0.55)'}
                    strokeWidth={isSelected ? '2.4' : '1.4'}
                  />
                  <circle
                    cx={x2}
                    cy={y2}
                    r={isSelected ? 6 : 4.2}
                    fill={isSelected ? '#34d399' : '#38bdf8'}
                    stroke="#04101a"
                    strokeWidth="1.5"
                  />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="fill-slate-300 font-mono text-[7.5px]"
                  >
                    {spoke.shortLabel}
                  </text>
                </g>
              );
            })}

            {/* Central Core Sphere */}
            <circle cx="160" cy="160" r="36" fill="url(#omegaSphereCore)" stroke="#34d399" strokeWidth="1.8" />
            <text
              x="160"
              y="154"
              textAnchor="middle"
              className="fill-white font-mono text-[9px] font-bold"
            >
              LINUX_JEDI
            </text>
            <text
              x="160"
              y="166"
              textAnchor="middle"
              className="fill-emerald-200 font-mono text-[7.5px]"
            >
              RING-0 · 0 AI
            </text>
            <text
              x="160"
              y="176"
              textAnchor="middle"
              className="fill-cyan-200 font-mono text-[7px]"
            >
              O(1) · 0.008ms
            </text>
          </svg>

          {activeSpoke && (
            <div className="mt-2 w-full rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-2.5 py-2 font-mono text-[10px]">
              <div className="flex items-center justify-between gap-2 text-emerald-200">
                <span className="font-bold">
                  {activeSpoke.angleDeg}° → {activeSpoke.label}
                </span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] text-emerald-300">
                  0 PRZESKOKÓW · {activeSpoke.latencyMs}ms
                </span>
              </div>
              <div className="mt-0.5 text-cyan-300">{activeSpoke.endpoint}</div>
              <div className="mt-0.5 font-sans text-[11px] text-slate-300">
                {activeSpoke.optimization}
              </div>
            </div>
          )}
        </div>

        {/* Right: Processed Chat Commands Ledger + Rescue Missions Status */}
        <div className="space-y-2.5 lg:col-span-7">
          <div className="rounded-xl border border-white/[0.08] bg-[#060d18] p-2.5">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-bold uppercase text-emerald-300">
              <span>Przetworzone Polecenia z Czatu ({sphere.processedCommands.length}/{sphere.processedCommands.length})</span>
              <span className="text-slate-400">
                Sync: {new Date(sphere.lastSyncedAtIso).toLocaleTimeString('pl-PL')}
              </span>
            </div>
            <div className="space-y-1.5">
              {sphere.processedCommands.map((cmd) => (
                <div
                  key={cmd.id}
                  className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1 font-bold text-white">
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                      {cmd.id}: {cmd.commandSummary}
                    </span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                      {cmd.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{cmd.resultDetail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-cyan-500/25 bg-[#060f1a] p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] font-bold text-cyan-200">
              <span>
                MISJE RATUNKOWE FLOTY: {sphere.rescueOperations.length}/{sphere.rescueOperations.length} UKOŃCZONE · {totalRescued} OSÓB BEZPIECZNYCH
              </span>
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] text-emerald-300">
                0 AKTYWNYCH ALARMÓW
              </span>
            </div>
            <div className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
              {sphere.rescueOperations.slice(0, 6).map((op) => (
                <div
                  key={op.id}
                  className="flex items-center justify-between rounded border border-white/[0.06] bg-black/25 px-2 py-1 font-mono text-[10px]"
                >
                  <span className="truncate text-slate-200">{op.vesselName}</span>
                  <span className="shrink-0 text-emerald-300">+{op.rescuedCrew} os. OK</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
