import { Activity, Globe2, Radio, ShieldCheck } from 'lucide-react';
import type { OmegaSystemState } from '../core/types';

interface EarthCommandHeaderProps {
  state: OmegaSystemState;
  sseConnected: boolean;
  busy: boolean;
  onOpenFleet: () => void;
  onOpenChat: () => void;
  onOpenRemote: () => void;
  onSyncOmega1: () => void;
  onEmitOmega1Alarm: () => void;
}

export function EarthCommandHeader({
  state,
  sseConnected,
  busy,
  onOpenFleet,
  onOpenChat,
  onOpenRemote,
  onSyncOmega1,
  onEmitOmega1Alarm,
}: EarthCommandHeaderProps) {
  const telemetry = state.realTelemetry;
  const fleetCount =
    state.linuxJediDirectives?.fleetDetectedDeepSpaceCount ||
    state.fleetShips?.length ||
    0;

  return (
    <section
      data-testid="earth-command-header"
      className="grid gap-2 rounded-xl border border-cyan-400/20 bg-[#09111d] p-3 sm:grid-cols-[minmax(0,1fr)_auto]"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <Globe2 className="h-4 w-4 shrink-0 text-cyan-300" />
          <h2 className="truncate font-display text-sm font-bold text-white">
            Linux_Jedi Client · Centrum Ziemi
          </h2>
          <span className="rounded border border-emerald-400/30 bg-emerald-400/10 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">
            {sseConnected ? 'LIVE' : 'OFFLINE'}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Radio className="h-3 w-3 text-cyan-400" />
            Flota: {fleetCount}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Activity className="h-3 w-3 text-emerald-400" />
            CPU: {telemetry?.processCpuPct != null ? `${telemetry.processCpuPct}%` : 'SSH/MCP'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3 w-3 text-amber-400" />
            0 AI · Operator
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={onOpenChat} disabled={busy} className="earth-command-action">
          Czat
        </button>
        <button type="button" onClick={onOpenFleet} className="earth-command-action">
          Flota
        </button>
        <button type="button" onClick={onOpenRemote} className="earth-command-action">
          Pulpit VM
        </button>
        <button type="button" onClick={onSyncOmega1} className="earth-command-action">
          INFRA
        </button>
        <button type="button" onClick={onEmitOmega1Alarm} className="earth-command-action border-rose-400/30 text-rose-200">
          ALARM HX
        </button>
      </div>
    </section>
  );
}
