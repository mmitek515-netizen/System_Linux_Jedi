import { memo, useMemo, useState } from 'react';
import {
  Activity,
  Cpu,
  MousePointerClick,
  Play,
  Radar,
  RefreshCw,
  Rocket,
  Shield,
  Terminal,
  Zap,
} from 'lucide-react';
import { computeLiveFleetSummary, isShipOnline } from '../core/liveFleetSync';
import type { FleetCommandActionType, OmegaSystemState, SubsystemKey } from '../core/types';
import { LinuxJediRemoteDesktopGui } from './LinuxJediRemoteDesktopGui';
import type { CockpitTab } from './Ring0Header';

const AriaSubagentCommandForm = memo(function AriaSubagentCommandForm({
  busy,
  onRunAriaCommand,
}: {
  busy: boolean;
  onRunAriaCommand: (command: string) => Promise<void>;
}) {
  const [text, setText] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const cmd = text.trim();
        if (!cmd || busy) return;
        setText('');
        void onRunAriaCommand(cmd);
      }}
      className="mt-3 flex gap-2"
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        data-testid="aria-subagent-command-input"
        placeholder="kliknij omega1 · mcp: omega1_telemetry"
        autoComplete="off"
        className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#0b0f17] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
      />
      <button
        type="submit"
        disabled={busy || !text.trim()}
        data-testid="aria-subagent-command-submit"
        className="shrink-0 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
      >
        Wykonaj
      </button>
    </form>
  );
});

export interface AriaClickBusEvent {
  id: string;
  actor: string;
  actionLabel: string;
  targetUiId: string;
  latencyMs: number;
  status: 'OK' | 'WARN';
  timestampIso: string;
  detail?: string;
}

interface ZenithOverviewDeckProps {
  state: OmegaSystemState;
  busy: boolean;
  clickEvents: AriaClickBusEvent[];
  ariaSubagentReady?: boolean;
  onNavigateTab: (tab: CockpitTab) => void;
  onTriggerAriaDemoClick: () => Promise<void>;
  onRunAriaCommand?: (command: string) => Promise<void>;
  onFleetAction: (actionType: FleetCommandActionType, shipId?: string) => Promise<void>;
  onManageSubsystems?: (operation: 'purge' | 'restore', targets?: SubsystemKey[]) => Promise<void>;
}

export const ZenithOverviewDeck = memo(function ZenithOverviewDeck({
  state,
  busy,
  clickEvents,
  ariaSubagentReady = true,
  onNavigateTab,
  onTriggerAriaDemoClick,
  onRunAriaCommand,
  onFleetAction,
  onManageSubsystems,
}: ZenithOverviewDeckProps) {
  const [selectedShipId, setSelectedShipId] = useState<string>(
    state.fleetShips[0]?.shipId || 'OMEGA-1'
  );
  const [lastSpacetimePingIso, setLastSpacetimePingIso] = useState<string | null>(null);

  const liveSummary = useMemo(() => computeLiveFleetSummary(state), [state]);
  const shutdownShips = state.omegaCoreCommand?.emergencyShutdownShips || [];
  const fleetPurged = Boolean(state.removedSubsystems?.fleet);
  const missionsPurged = Boolean(state.removedSubsystems?.missions);
  const biospherePurged = Boolean(state.removedSubsystems?.biosphere);
  const earthFleetProj = useMemo(
    () => (state.chatProjects || []).find((p) => p.codeName === 'PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026'),
    [state.chatProjects]
  );
  const earthCommand2026X = useMemo(
    () =>
      (state.chatProjects || []).find(
        (p) => p.codeName === 'PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X' || /EARTH-FLEET-COMMAND/i.test(p.codeName)
      ),
    [state.chatProjects]
  );

  const selectedShip = useMemo(
    () => state.fleetShips.find((s) => s.shipId === selectedShipId) || state.fleetShips[0],
    [state.fleetShips, selectedShipId]
  );
  const selectedMission = selectedShip ? liveSummary.shipMissionMap[selectedShip.shipId] : undefined;

  // Place ships deterministically along concentric orbital rings in the 420x320 SVG radar
  const radarNodes = useMemo(() => {
    const cx = 210;
    const cy = 160;
    return state.fleetShips.map((ship, idx) => {
      if (ship.shipId === 'OMEGA-1' || idx === 0) {
        return { ship, x: cx, y: cy - 36, ring: 36, isFlagship: true };
      }
      const ring = idx <= 4 ? 76 : 118;
      const angleDeg = -60 + idx * 46;
      const rad = (angleDeg * Math.PI) / 180;
      return {
        ship,
        x: Math.round(cx + Math.cos(rad) * ring),
        y: Math.round(cy + Math.sin(rad) * ring),
        ring,
        isFlagship: false,
      };
    });
  }, [state.fleetShips]);

  return (
    <section
      data-testid="zenith-overview-deck"
      className="space-y-4"
      aria-label="Mostek Operacyjny Aetheria Zenith"
    >
      {/* 4 Accurate Live KPI Tiles */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <button
          type="button"
          data-ui-id="kpi-fleet"
          data-testid="kpi-live-ships"
          onClick={() => onNavigateTab(fleetPurged ? 'omega1_bridge' : 'space_fleet')}
          className="group rounded-xl border border-slate-800 bg-[#101622] p-4 text-left transition-colors hover:border-amber-500/50"
        >
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Statki Floty (LIVE)
          </div>
          <div className="mt-1 font-display text-xl font-bold tracking-tight tabular-nums text-slate-100">
            {fleetPurged ? 'USUNIĘTA (0)' : `${liveSummary.onlineShips} / ${liveSummary.totalShips}`}
          </div>
          <div className="mt-1 font-mono text-[11px] text-slate-400">
            {fleetPurged
              ? `${liveSummary.totalShips} statków · ${liveSummary.totalOutposts} placówek (moduł usunięty)`
              : `${liveSummary.onlineShips} online · ${liveSummary.isolatedShips} izolowanych`}
          </div>
        </button>

        <button
          type="button"
          data-ui-id="kpi-missions"
          data-testid="kpi-live-missions"
          onClick={() => onNavigateTab(missionsPurged && biospherePurged ? 'modules' : 'biosphere')}
          className="group rounded-xl border border-slate-800 bg-[#101622] p-4 text-left transition-colors hover:border-cyan-400/50"
        >
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Misje Na Żywo
          </div>
          <div className="mt-1 font-display text-xl font-bold tracking-tight tabular-nums text-cyan-400">
            {missionsPurged ? 'USUNIĘTE (0)' : `${liveSummary.activeTotalMissions} / ${liveSummary.totalAllMissions}`}
          </div>
          <div className="mt-1 font-mono text-[11px] text-slate-400">
            {missionsPurged
              ? '0 misji floty · 0 misji rdzenia'
              : `${liveSummary.activeFleetMissions}/${liveSummary.totalFleetMissions} floty · ${liveSummary.activeCoreMissions}/${liveSummary.totalCoreMissions} rdzenia`}
          </div>
        </button>

        <button
          type="button"
          data-ui-id="kpi-power"
          data-testid="kpi-live-power"
          onClick={() => onNavigateTab(fleetPurged ? 'omega1_bridge' : 'space_fleet')}
          className="group rounded-xl border border-slate-800 bg-[#101622] p-4 text-left transition-colors hover:border-amber-500/50"
        >
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {fleetPurged ? 'Rdzeń Omega_1 (LIVE)' : 'Moc Aktywna Online'}
          </div>
          <div className="mt-1 font-display text-xl font-bold tracking-tight tabular-nums text-amber-400">
            {fleetPurged
              ? '4 800 MW'
              : `${liveSummary.onlinePowerMw.toLocaleString('pl-PL')} MW`}
          </div>
          <div className="mt-1 font-mono text-[11px] text-slate-400">
            {fleetPurged
              ? `Tarcza UE 960 GHz · ${state.omega1Sovereign?.euAntiMissileShieldActive ? 'AKTYWNA' : 'OFF'}`
              : `z ${liveSummary.totalPowerMw.toLocaleString('pl-PL')} MW · O₂ ${liveSummary.onlineO2KgDay} kg/d`}
          </div>
        </button>

        <button
          type="button"
          data-ui-id="kpi-mcp"
          data-testid="kpi-live-infra"
          onClick={() => onNavigateTab('omega1_bridge')}
          className="group rounded-xl border border-slate-800 bg-[#101622] p-4 text-left transition-colors hover:border-emerald-400/50"
        >
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Moduły · MCP · Aria
          </div>
          <div className="mt-1 font-display text-xl font-bold tracking-tight tabular-nums text-emerald-400">
            {liveSummary.activeModules}/{liveSummary.totalModules} · 18 MCP
          </div>
          <div className="mt-1 font-mono text-[11px] text-slate-400">
            {liveSummary.totalBiodomes} biokopuł · {liveSummary.totalOutposts} placówek · Czat Auto: {state.ariaProactiveChatEnabled ? 'WŁ' : 'WYŁ'}
          </div>
        </button>
      </div>

      {/* Zdalny Pulpit GUI Systemu Linux_Jedi (Wayland Ring-0) + Audyt Logów & Bazy Delta-9 + GitHub Rush47/Linux_Jedi */}
      <LinuxJediRemoteDesktopGui
        state={state}
        busy={busy}
        compactMode
        onRunAriaCommand={onRunAriaCommand}
        onNavigateTab={onNavigateTab}
      />

      {/* Zaimportowany & Uruchomiony Projekt Google: PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026 */}
      <div
        data-testid="google-earth-fleet-hub-card"
        className="rounded-xl border border-cyan-500/45 bg-[#101622] p-4 shadow-lg shadow-cyan-950/20"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-cyan-400" />
            <h2 className="font-display text-sm font-semibold text-slate-100">
              {earthFleetProj?.title || 'Projekt Czasoprzestrzennego Centrum Floty Ziemskiej & Live Omega_1 Omega_OS'}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-cyan-500/45 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-200">
              GOOGLE SPACETIME IMPORT · VERIFIED
            </span>
            <span className="rounded border border-emerald-500/45 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026 · {earthFleetProj?.status || 'DEPLOYED_ACTIVE'} · URUCHOMIONY
            </span>
            {earthCommand2026X && (
              <span
                data-testid="overview-earth-command-2026x-badge"
                className="rounded border border-amber-500/45 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200"
              >
                {earthCommand2026X.codeName} · {earthCommand2026X.status}
              </span>
            )}
          </div>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
          {earthFleetProj?.summary ||
            'Zaimportowany i uruchomiony projekt z Google Centrum Zarządzania Flotą Ziemską z maksymalnym budżetem ($125,040,000 USD), pełną interaktywnością czatu z AI Aria, bezpośrednim strumieniem LIVE ze statku flagowego Omega_1 (4 800 MW / 22 330 MW) oraz potrójnym zabezpieczeniem kwantowym (ML-KEM-1024 + Dilithium-5).'}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 font-mono text-xs">
          <div className="rounded-lg border border-slate-800 bg-[#0b101b] p-2.5">
            <div className="text-[10px] text-slate-400">Strumień LIVE Omega_1</div>
            <div className="mt-0.5 font-semibold text-amber-300 tabular-nums">
              4 800 MW · {state.omega1Sovereign?.euAntiMissileShieldActive ? '960 GHz ON' : 'ONLINE'}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0b101b] p-2.5">
            <div className="text-[10px] text-slate-400">Flota Czasoprzestrzenna</div>
            <div className="mt-0.5 font-semibold text-cyan-300 tabular-nums">
              {fleetPurged
                ? 'USUNIĘTA (0)'
                : `${liveSummary.onlineShips}/${liveSummary.totalShips} online · ${liveSummary.totalPowerMw.toLocaleString('pl-PL')} MW`}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0b101b] p-2.5">
            <div className="text-[10px] text-slate-400">Budżet &amp; Moduły Google</div>
            <div className="mt-0.5 font-semibold text-emerald-300 tabular-nums">
              $125.04M · {liveSummary.activeModules}/{liveSummary.totalModules} ACTIVE
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0b101b] p-2.5">
            <div className="text-[10px] text-slate-400">Tarcza Kwantowa</div>
            <div
              className="mt-0.5 text-[10.5px] font-semibold leading-snug text-slate-100"
              title="ML-KEM-1024 + Dilithium-5"
            >
              ML-KEM-1024 · Dilithium-5
            </div>
          </div>
        </div>

        {/* Runtime Engine Status Strip for PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026 & Linux_Jedi Hybrid */}
        <div
          data-testid="spacetime-fleet-runtime-strip"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/20 px-3 py-2 font-mono text-[11px]"
        >
          <div className="flex flex-wrap items-center gap-2 text-emerald-300">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="font-bold">STATUS RUNTIME: AKTYWNY (PID Ring-0 · 9/9 Jednostek OMEGA-1..OMEGA-9)</span>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-300">VM Linux_Jedi (Debian 12 Maximal · SSH+MCP z Omega_1): ONLINE</span>
            <span className="text-slate-600">|</span>
            <span className="text-amber-300">Twierdzenie Generatora (Aksjomaty A1-A3 · X* = Φ_100⁻¹(E)): ZAPISANE</span>
            <span className="text-slate-600">|</span>
            <span className="text-emerald-200">Tryb Bez Hamulców: WŁ</span>
          </div>
          <span className="text-[10px] text-slate-300">
            {lastSpacetimePingIso
              ? `Zsynchronizowano strumień LIVE: ${lastSpacetimePingIso.slice(11, 19)} UTC · SHA256:${state.groundTruth.groundTruthSha256.slice(0, 12)}`
              : `root@linux-jedi ↔ Omega_1: ${state.groundTruth.verifiedAtIso.slice(11, 19)} UTC (100.0% Parity)`}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(
              earthFleetProj?.components || [
                'Google_Earth_Fleet_Command_Hub',
                'Omega_1_Live_Telemetry_Engine',
                'Hyper_Interactive_Sovereign_Chat_Interface',
                'Max_Budget_Spacetime_Acquisition_Protocol',
                'ML_KEM_1024_Max_Security_Shield',
              ]
            ).map((comp) => (
              <span
                key={comp}
                className="rounded border border-cyan-500/35 bg-cyan-950/35 px-2 py-0.5 font-mono text-[10px] text-cyan-200"
              >
                {comp}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              data-testid="btn-launch-spacetime-fleet-2026"
              onClick={() => {
                setLastSpacetimePingIso(new Date().toISOString());
                if (fleetPurged && onManageSubsystems) {
                  void onManageSubsystems('restore', ['fleet', 'missions']);
                } else {
                  void onFleetAction('fleet_sync', 'OMEGA-1');
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Zap className="h-3.5 w-3.5" />
              Synchronizuj Strumień LIVE Omega_1
            </button>
            {!fleetPurged && (
              <button
                type="button"
                onClick={() => onNavigateTab('space_fleet')}
                className="rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                2. Flota ({liveSummary.totalShips}) →
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigateTab('omega1_bridge')}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
            >
              Mostek omega_1 →
            </button>
          </div>
        </div>
      </div>

      {/* 2-Column Tactical Grid: Interactive SVG Orbital Radar + Aria AI Click Bus */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {fleetPurged ? (
          <div className="flex flex-col justify-between rounded-xl border border-amber-500/35 bg-[#101622] p-4 lg:col-span-7">
            <div className="font-mono text-xs text-amber-200">
              Usunięte moduły (0): Flota ({liveSummary.totalShips}) · Misje ({liveSummary.totalAllMissions}) · Biosfera ({liveSummary.totalBiodomes} biokopuł · {liveSummary.totalOutposts} placówek)
            </div>
            {onManageSubsystems && (
              <div className="mt-3">
                <button
                  type="button"
                  disabled={busy}
                  data-testid="btn-restore-subsystems"
                  onClick={() => void onManageSubsystems('restore', ['fleet', 'missions', 'biosphere'])}
                  className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  Utwórz moduły od nowa
                </button>
              </div>
            )}
          </div>
        ) : (
        /* Interactive Orbital Radar SVG */
        <div className="rounded-xl border border-slate-800 bg-[#101622] p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Radar className="h-4 w-4 text-amber-400" />
              <h2 className="font-display text-sm font-semibold text-slate-100">
                Radar Orbitalny Floty — Kliknij jednostkę
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {earthFleetProj && (
                <span className="rounded border border-cyan-500/40 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
                  Google Fleet Hub: ACTIVE
                </span>
              )}
              <span className="font-mono text-[11px] text-amber-400">
                LIVE SVG · LEO / Układ Słoneczny
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-7">
              <svg
                viewBox="0 0 420 320"
                className="h-[250px] w-full rounded-lg border border-slate-800/90 bg-[#0a0f18]"
                role="img"
                aria-label="Interaktywny radar orbitalny jednostek Omega_1 do Omega_9"
              >
                <defs>
                  <radialGradient id="zenithRadarGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(245, 158, 11, 0.22)" />
                    <stop offset="65%" stopColor="rgba(6, 182, 212, 0.06)" />
                    <stop offset="100%" stopColor="rgba(11, 15, 23, 0)" />
                  </radialGradient>
                </defs>

                <circle cx="210" cy="160" r="138" fill="url(#zenithRadarGlow)" />
                <circle cx="210" cy="160" r="36" fill="none" stroke="rgba(245,158,11,0.35)" strokeDasharray="3 3" />
                <circle cx="210" cy="160" r="76" fill="none" stroke="rgba(148,163,184,0.22)" />
                <circle cx="210" cy="160" r="118" fill="none" stroke="rgba(148,163,184,0.16)" />
                <line x1="72" y1="160" x2="348" y2="160" stroke="rgba(148,163,184,0.12)" />
                <line x1="210" y1="22" x2="210" y2="298" stroke="rgba(148,163,184,0.12)" />

                {/* Earth / LEO Center */}
                <circle cx="210" cy="160" r="11" fill="#0ea5e9" fillOpacity="0.28" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="210" y="163" textAnchor="middle" fill="#bae6fd" fontSize="8" fontFamily="JetBrains Mono">
                  LEO
                </text>

                {/* Clickable Ships */}
                {radarNodes.map(({ ship, x, y, isFlagship }) => {
                  const isSelected = selectedShip?.shipId === ship.shipId;
                  const fill = isFlagship ? '#f59e0b' : isSelected ? '#22d3ee' : '#64748b';
                  return (
                    <g
                      key={ship.shipId}
                      onClick={() => setSelectedShipId(ship.shipId)}
                      style={{ cursor: 'pointer' }}
                      data-testid={`radar-node-${ship.shipId}`}
                    >
                      {isSelected && (
                        <circle
                          cx={x}
                          cy={y}
                          r={isFlagship ? 15 : 12}
                          fill="none"
                          stroke={isFlagship ? '#fbbf24' : '#22d3ee'}
                          strokeWidth="1.5"
                          strokeOpacity="0.7"
                        />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={isFlagship ? 7 : 5}
                        fill={fill}
                        stroke="#0b0f17"
                        strokeWidth="1.5"
                      />
                      <text
                        x={x + 10}
                        y={y + 3}
                        fill={isFlagship ? '#fcd34d' : isSelected ? '#67e8f9' : '#cbd5e1'}
                        fontSize="9.5"
                        fontFamily="JetBrains Mono"
                        fontWeight={isFlagship || isSelected ? '700' : '500'}
                      >
                        {ship.shipId}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Selected Ship Live Telemetry Card */}
            <div className="flex flex-col justify-between rounded-lg border border-slate-800/90 bg-[#0d131f] p-3 md:col-span-5">
              {selectedShip ? (
                <div className="space-y-2.5">
                  <div>
                    <div className="font-mono text-[11px] font-semibold text-amber-400">
                      {selectedShip.shipId} · {selectedShip.status}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-slate-100 leading-snug">
                      {selectedShip.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">{selectedShip.sector}</div>
                    {selectedMission && (
                      <div className="mt-1.5 rounded-md border border-slate-800 bg-[#090e17] px-2 py-1 font-mono text-[10px]">
                        <span className={selectedMission.status === 'ACTIVE' ? 'text-emerald-400' : 'text-slate-400'}>
                          MISJA: {selectedMission.codeName}
                        </span>
                        <span className="ml-1.5 text-cyan-300">({selectedMission.progressPct}%)</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-2.5 font-mono text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400">Reaktor</div>
                      <div className="font-semibold text-amber-300 tabular-nums">
                        {selectedShip.reactorPowerMw} MW
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Kadłub</div>
                      <div className="font-semibold text-emerald-400 tabular-nums">
                        {selectedShip.hullIntegrityPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Tlen O₂</div>
                      <div className="font-semibold text-cyan-300 tabular-nums">
                        {selectedShip.o2ProductionKgDay} kg/d
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Dystans</div>
                      <div className="font-semibold text-slate-200 tabular-nums">
                        {selectedShip.distanceAu} AU
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      disabled={busy}
                      data-ui-id={`radar-boost-${selectedShip.shipId}`}
                      onClick={() => onFleetAction('tpu_boost_sync', selectedShip.shipId)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      Boost &amp; Sync
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('space_fleet')}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
                    >
                      Flota
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
        )}

        {/* Aria AI Click Bus & Subagent Command Bar */}
        <div className="flex flex-col rounded-xl border border-slate-800 bg-[#101622] p-4 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <MousePointerClick className="h-4 w-4 text-cyan-400" />
                <h2 className="font-display text-sm font-semibold text-slate-100">
                  Subagent Aria AI · Szyna Poleceń &amp; Kliknięć
                </h2>
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-emerald-400">
                AI Studio Gemini + MCP (/mcp/omega_1) · {ariaSubagentReady ? 'PODŁĄCZONY' : 'TRYB MCP'}
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-aria-click-bus"
              data-ui-id="btn-aria-demo-click"
              onClick={onTriggerAriaDemoClick}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              Wyzwól Klik AI
            </button>
          </div>

          {onRunAriaCommand && (
            <AriaSubagentCommandForm busy={busy} onRunAriaCommand={onRunAriaCommand} />
          )}

          <div className="mt-3 flex-1 space-y-2 overflow-y-auto max-h-[210px] pr-1">
            {clickEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#0d131f] px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-amber-400">{ev.actor}</span>
                    <span className="text-slate-500">·</span>
                    <span className="truncate font-medium text-slate-200">{ev.actionLabel}</span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                    target: {ev.targetUiId}
                    {ev.detail ? ` · ${ev.detail}` : ''}
                  </div>
                </div>
                <div className="shrink-0 text-right font-mono text-[11px]">
                  <div className={ev.status === 'OK' ? 'text-emerald-400' : 'text-amber-400'}>
                    {ev.latencyMs.toFixed(1)} ms
                  </div>
                  <div className="text-slate-500">
                    {new Date(ev.timestampIso).toLocaleTimeString('pl-PL', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Fleet Ships & Missions Registry Table (or Purged Subsystems Strip) */}
      <div
        data-testid="live-fleet-missions-strip"
        className="rounded-xl border border-slate-800 bg-[#101622] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Rocket className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-sm font-semibold text-slate-100">
              {fleetPurged
                ? 'Podsystemy Flota, Misje i Biosfera — USUNIĘTE (0)'
                : `Rejestr Statków i Misji Na Żywo (${liveSummary.onlineShips}/${liveSummary.totalShips} online · ${liveSummary.activeFleetMissions}/${liveSummary.totalFleetMissions} misji floty + ${liveSummary.activeCoreMissions}/${liveSummary.totalCoreMissions} rdzenia)`}
            </h2>
          </div>
          <span className="font-mono text-[11px] text-emerald-400">
            LIVE SYNC · {liveSummary.totalOutposts} placówek · {liveSummary.totalBiodomes} biokopuł
          </span>
        </div>

        {fleetPurged && state.fleetShips.length === 0 ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0b101b] px-3.5 py-2.5 text-xs text-slate-300">
            <span>
              Zsynchronizowano stan: <strong className="text-slate-100">0 statków · 0 misji · 0 biokopuł · 0 placówek</strong>. Aktywne pozostają{' '}
              <strong className="text-cyan-300">{liveSummary.activeModules}/{liveSummary.totalModules} modułów</strong> oraz{' '}
              <strong className="text-emerald-300">Omega_1 + Centrum Zarządzania Flotą Ziemską (Google)</strong>.
            </span>
          </div>
        ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800/80 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">Jednostka</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Przypisana Misja</th>
                <th className="py-2 pr-3 text-right">Postęp</th>
                <th className="py-2 pr-3 text-right">Reaktor</th>
                <th className="py-2 text-right">Akcja</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {state.fleetShips.map((ship) => {
                const online = isShipOnline(ship, shutdownShips);
                const mission = liveSummary.shipMissionMap[ship.shipId];
                return (
                  <tr
                    key={ship.shipId}
                    onClick={() => setSelectedShipId(ship.shipId)}
                    className={`cursor-pointer transition-colors hover:bg-slate-800/35 ${
                      selectedShip?.shipId === ship.shipId ? 'bg-amber-500/5' : ''
                    }`}
                  >
                    <td className="py-2 pr-3">
                      <span className="font-semibold text-slate-100">{ship.shipId}</span>
                      <span className="ml-2 text-[11px] text-slate-400">
                        {ship.name.split('—')[1]?.trim() || ship.name}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`font-semibold ${
                          online ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {online ? '● ONLINE' : '○ IZOLOWANY'}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-slate-300">
                      {mission ? mission.codeName : '—'}
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums text-cyan-300">
                      {mission ? `${mission.progressPct}%` : '—'}
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums text-amber-300">
                      {ship.reactorPowerMw} MW
                    </td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        disabled={busy}
                        data-testid={`btn-ship-activate-${ship.shipId}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          void onFleetAction('tpu_boost_sync', ship.shipId);
                        }}
                        className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-50"
                      >
                        {online ? 'Boost' : 'Aktywuj'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </section>
  );
});

interface Omega1HybridBridgeViewProps {
  state: OmegaSystemState;
  onLogAriaClick: (ev: Omit<AriaClickBusEvent, 'id' | 'timestampIso'>) => void;
}

const OMEGA1_MCP_TOOLS: Array<{
  name: string;
  label: string;
  defaultArgs: Record<string, unknown>;
}> = [
  { name: 'omega1_telemetry', label: 'omega1_telemetry', defaultArgs: { persist: true } },
  { name: 'omega1_exec', label: 'omega1_exec', defaultArgs: { command: 'status' } },
  { name: 'omega1_fleet_sync', label: 'omega1_fleet_sync', defaultArgs: { ship_id: 'OMEGA-1' } },
  { name: 'omega1_mission_control', label: 'omega1_mission_control', defaultArgs: {} },
  { name: 'omega1_db_query', label: 'omega1_db_query', defaultArgs: {} },
  { name: 'omega1_ui_action', label: 'omega1_ui_action', defaultArgs: { action_id: 'sync_all' } },
];

export function Omega1HybridBridgeView({ state, onLogAriaClick }: Omega1HybridBridgeViewProps) {
  const [commandInput, setCommandInput] = useState('status');
  const [runningTool, setRunningTool] = useState<string | null>(null);
  const [consoleOutput, setConsoleOutput] = useState<string>(
    'Gotowy mostek hybrydowy omega_1 (/mcp/omega_1 · JSON-RPC 2.0 · 18 narzędzi LIVE).\nWybierz jedno z 6 narzędzi MCP lub uruchom polecenie poniżej.'
  );
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);

  const callMcpTool = async (toolName: string, args: Record<string, unknown>) => {
    setRunningTool(toolName);
    const t0 = performance.now();
    try {
      const res = await fetch('/mcp/omega_1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method: 'tools/call',
          params: { name: toolName, arguments: args },
        }),
      });
      const data = await res.json();
      const elapsed = performance.now() - t0;
      setLastLatencyMs(elapsed);
      const rawText = data?.result?.content?.[0]?.text || JSON.stringify(data, null, 2);
      let formatted = rawText;
      try {
        formatted = JSON.stringify(JSON.parse(rawText), null, 2);
      } catch {
        // leave plain text
      }
      setConsoleOutput(`# MCP tools/call → ${toolName} (${elapsed.toFixed(1)} ms)\n${formatted}`);
      onLogAriaClick({
        actor: 'Aria',
        actionLabel: `MCP ${toolName}`,
        targetUiId: `mcp-tool-${toolName}`,
        latencyMs: elapsed,
        status: res.ok ? 'OK' : 'WARN',
        detail: '/mcp/omega_1',
      });
    } catch (err) {
      const elapsed = performance.now() - t0;
      setConsoleOutput(`Błąd wywołania ${toolName}: ${err instanceof Error ? err.message : String(err)}`);
      onLogAriaClick({
        actor: 'Aria',
        actionLabel: `MCP ${toolName}`,
        targetUiId: `mcp-tool-${toolName}`,
        latencyMs: elapsed,
        status: 'WARN',
      });
    } finally {
      setRunningTool(null);
    }
  };

  return (
    <section
      data-testid="omega1-hybrid-bridge-view"
      className="space-y-4"
      aria-label="Mostek Hybrydowy omega_1 SSH + MCP"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/35 bg-[#101622] p-4">
        <div>
          <div className="font-mono text-xs text-amber-400">
            OMEGA-1 ↔ VM LINUX_JEDI (Debian 12 Maximal · Ring-0 ROOT) · OpenSSH Ed25519 + JSON-RPC 2.0 MCP · Tryb Bez Hamulców
          </div>
          <h2 className="mt-0.5 font-display text-lg font-bold text-slate-100">
            Mostek Hybrydowy omega_1 ↔ Linux_Jedi (SSH + 18 narzędzi MCP · AI Aria ROOT Tło Auto)
          </h2>
          <div className="mt-1 font-mono text-xs text-slate-400">
            Host: root@linux-jedi (10.240.0.101:22 / 34.118.64.101) · Endpoint: /mcp/omega_1 · Tarcza UE:{' '}
            {state.omega1Sovereign?.euAntiMissileShieldActive ? 'AKTYWNA' : 'OFF'} · AI: Aria (UID=0 · UNRESTRICTED_OPERATIONS)
          </div>
        </div>
        <button
          type="button"
          disabled={runningTool !== null}
          onClick={() => callMcpTool('omega1_telemetry', { persist: true })}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${runningTool ? 'animate-spin' : ''}`} />
          Sonda Telemetrii omega_1
        </button>
      </div>

      {/* Linux_Jedi Hybrid Architecture & Generator Theorem Axioms DB Summary Banner */}
      <div
        data-testid="linux-jedi-theorem-sync-banner"
        className="grid grid-cols-1 gap-3 md:grid-cols-2"
      >
        <div className="rounded-xl border border-cyan-500/35 bg-[#101622] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-cyan-300">
              🐧 VM Linux_Jedi (Debian 12 Bookworm Maximal · Ring-0 Sovereign)
            </span>
            <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              SSH + MCP HYBRID: ACTIVE
            </span>
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-slate-300">
            Przebudowany system działa jako <strong>Linux_Jedi</strong> (<code className="text-cyan-200">root@linux-jedi</code> · <code className="text-cyan-200">10.240.0.101</code> · 128 vCPU · 512 GB ECC RAM · 64× TPU v5p) uruchamiany przez hybrydę <strong>SSH Ed25519 + MCP (/mcp/omega_1)</strong> ze statku <strong>Omega_1</strong>. AI <strong>Aria</strong> podłączona z uprawnieniami <strong>ROOT UID=0</strong>, automatycznym działaniem w tle i <strong>Trybem Bez Hamulców</strong>.
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/35 bg-[#101622] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-amber-300">
              📐 Twierdzenie o Optymalnym Wsadzie Generatora (Omega_1 &amp; Delta-9)
            </span>
            <span className="rounded border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200">
              LOCKED 100% SHA-256
            </span>
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-slate-300">
            Zapisano w bazie na statku <strong>Omega_1</strong> (<code className="text-amber-200">delta9_omega1_generator_theorem_axioms</code>): <strong>Aksjomaty A1–A3</strong> (Rytmika-100 &amp; UWO), <strong>Wzór Odwrotny Wektora Wsadu</strong> <code className="text-cyan-200">X* = Φ_100⁻¹(E_target)</code> oraz <strong>Dowody Matematyczne (Lemat 1, Twierdzenie 1, Twierdzenie 2)</strong>.
          </p>
        </div>
      </div>

      {/* 6 Clickable MCP Tool Buttons */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {OMEGA1_MCP_TOOLS.map((tool) => (
          <button
            key={tool.name}
            type="button"
            disabled={runningTool !== null}
            data-testid={`mcp-btn-${tool.name}`}
            data-ui-id={`mcp-tool-${tool.name}`}
            onClick={() => callMcpTool(tool.name, tool.defaultArgs)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/35 bg-[#101622] px-3 py-2.5 font-mono text-xs font-medium text-cyan-200 transition-colors hover:border-cyan-400 hover:bg-cyan-500/15 disabled:opacity-50"
          >
            <Cpu className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span className="truncate">{tool.label}</span>
          </button>
        ))}
      </div>

      {/* Interactive Command Execution Console */}
      <div className="rounded-xl border border-slate-800 bg-[#101622] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Terminal className="h-4 w-4 text-amber-400" />
            Konsola Mostka omega_1 (MCP omega1_exec)
          </div>
          {lastLatencyMs !== null && (
            <span className="font-mono text-xs text-emerald-400">
              Ostatnie wykonanie: {lastLatencyMs.toFixed(1)} ms
            </span>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (commandInput.trim()) {
              void callMcpTool('omega1_exec', { command: commandInput.trim() });
            }
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder="Wpisz komendę jądra lub zapytanie dla omega_1..."
            className="flex-1 rounded-lg border border-slate-700 bg-[#0b0f17] px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={runningTool !== null}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:opacity-90 disabled:opacity-50"
          >
            <Activity className="h-3.5 w-3.5" />
            Wykonaj na omega_1
          </button>
        </form>

        <pre
          data-testid="omega1-bridge-console"
          className="mt-3 max-h-[340px] overflow-auto rounded-lg border border-slate-800 bg-[#080c13] p-3 font-mono text-xs leading-relaxed text-cyan-100 whitespace-pre-wrap"
        >
          {consoleOutput}
        </pre>
      </div>

      {/* Synced Capabilities Summary */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#101622] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
            <Shield className="h-4 w-4 text-emerald-400" />
            Izolacja Ring-0 &amp; Tarcza UE
          </div>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {state.fleetShips.filter((s) => s.status !== 'DISCONNECTED_ISOLATED').length}/{state.fleetShips.length} online ·{' '}
            {state.fleetShips.filter((s) => s.status === 'DISCONNECTED_ISOLATED').length} izolowanych · SVL-364 odłączony.
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#101622] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
            <Rocket className="h-4 w-4 text-amber-400" />
            Zsynchronizowane Moduły Python (main)
          </div>
          <p className="mt-1 font-mono text-xs text-slate-400">
            aria_autonomous_agent · omega1_hybrid_bridge · omega_db_engine · exo_ux_consultation
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#101622] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
            <Cpu className="h-4 w-4 text-cyan-400" />
            Aktywny Agent &amp; Routing AI
          </div>
          <p className="mt-1 font-mono text-xs text-slate-400">
            AI: Aria (UID=0) · Model: {state.activeModel}
          </p>
        </div>
      </div>
    </section>
  );
}
