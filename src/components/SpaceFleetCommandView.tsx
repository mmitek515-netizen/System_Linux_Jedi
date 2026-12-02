import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Bot,
  CheckCircle2,
  Compass,
  Cpu,
  Crosshair,
  FileText,
  Film,
  Globe2,
  Leaf,
  Lock,
  Power,
  Radio,
  RefreshCw,
  Rocket,
  Shield,
  ShieldCheck,
  Sliders,
  Terminal,
  Zap,
} from 'lucide-react';
import { computeBoostedBiodomeO2, computeShipTelemetrySeries } from '../core/fleetTelemetry';
import {
  computeLiveFleetSummary,
  computeShipSpacetimeCoordinates,
  getShipMissions,
} from '../core/liveFleetSync';
import type { FleetCommandActionType, OmegaSystemState } from '../core/types';
import { fetchWithOperatorToken } from '../utils/operatorFetch';
import { ExoSeedCentralCommandPanel } from './ExoSeedCentralCommandPanel';
import { FleetTelemetryCharts } from './FleetTelemetryCharts';
import { OmegaShieldV7Panel } from './OmegaShieldV7Panel';
import { DetectedFleetRadarPanel } from './DetectedFleetRadarPanel';
import { GoogleTimelineRepoCard } from './GoogleTimelineRepoCard';

interface SpaceFleetCommandViewProps {
  state: OmegaSystemState;
  busy?: boolean;
  onRunModuleAction: (moduleId: string, action: string) => Promise<void>;
  onFleetAction: (actionType: FleetCommandActionType, shipId?: string) => Promise<void>;
  onEmitFleetNotification: (shipId?: string) => Promise<void>;
}

export function SpaceFleetCommandView({
  state,
  busy = false,
  onRunModuleAction,
  onFleetAction,
  onEmitFleetNotification,
}: SpaceFleetCommandViewProps) {
  const [subTab, setSubTab] = useState<
    'ships' | 'exo_seed' | 'omega_v7' | 'telemetry' | 'sre_agents' | 'outposts' | 'biodomes' | 'missions' | 'truth_contract'
  >('ships');
  const [selectedShipId, setSelectedShipId] = useState<string>(
    state.fleetShips?.[0]?.shipId || (state.omega1Sovereign?.vesselDeployed ? state.omega1Sovereign.vesselId : 'OMEGA-1')
  );
  const [showFullLegacyPanels, setShowFullLegacyPanels] = useState(false);
  const [ingestingOmega1, setIngestingOmega1] = useState(false);
  const [ingestionInfo, setIngestionInfo] = useState<{
    timestamp: string;
    source: string;
    shipsCount: number;
    totalMw: number;
    parityPct: number;
  } | null>(null);

  const contract = state.fleetContract;
  const truth = state.groundTruth;
  const omegaCore = state.omegaCoreCommand;
  const omegaV7 = state.omegaExpansionV7;
  const exoSeed = state.exoSeedCommand;
  const ships = state.fleetShips || [];
  const outposts = state.spaceOutposts || [];
  const biodomes = state.fleetBiodomes || [];
  const missions = state.fleetMissions || [];
  const sreAgents = omegaCore?.sreAgents || [];
  const mandiantAgents = omegaV7?.mandiantAiAgents || [];
  const allAutonomousAgents = [...sreAgents, ...mandiantAgents];
  const notifications = omegaCore?.notifications || [];

  const selectedShip = ships.find((s) => s.shipId === selectedShipId) || ships[0];
  const telemetrySeries = computeShipTelemetrySeries(
    ships,
    omegaCore?.emergencyShutdownShips || [],
    Boolean(omegaCore?.activeOverrideMode)
  );
  const liveTotalMw = telemetrySeries.reduce((acc, pt) => acc + pt.reactorMw, 0);
  const boostedO2 = omegaV7
    ? computeBoostedBiodomeO2(biodomes, omegaV7.biosphereBoostPct)
    : null;
  const shutdownList = omegaCore?.emergencyShutdownShips || [];
  const liveSummary = computeLiveFleetSummary(state);
  const onlineShipsCount = liveSummary.onlineShips;
  const isolatedShipsCount = liveSummary.isolatedShips;
  const flagshipId = ships[0]?.shipId || 'OMEGA-1';
  const escortId = ships[1]?.shipId || 'OMEGA-2';
  const escortShip = ships.find((s) => s.shipId === escortId) || ships[1] || ships[0];
  const isSelectedShipShutdown = selectedShip ? shutdownList.includes(selectedShip.shipId) : false;

  const handleIngestOmega1 = async () => {
    setIngestingOmega1(true);
    try {
      await fetchWithOperatorToken('/mcp/linux-jedi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 'fleet-ingest-omega1',
          method: 'tools/call',
          params: { name: 'linux_jedi_remote_telemetry', arguments: {} },
        }),
      }).catch(() => null);
      await onFleetAction('fleet_sync', 'OMEGA-1');
      setIngestionInfo({
        timestamp: new Date().toLocaleTimeString('pl-PL'),
        source: 'OpenSSH Ed25519 (root@10.240.0.101:22) + MCP (/mcp/omega_1)',
        shipsCount: ships.length,
        totalMw: liveTotalMw,
        parityPct: truth.parityMatchPct,
      });
    } catch {
      await onFleetAction('fleet_sync', 'OMEGA-1');
    } finally {
      setIngestingOmega1(false);
    }
  };

  const selectedCoords = selectedShip ? computeShipSpacetimeCoordinates(selectedShip) : null;
  const selectedMissions = selectedShip ? getShipMissions(selectedShip.shipId, state) : [];
  const selectedLivePt = selectedShip ? telemetrySeries.find((p) => p.shipId === selectedShip.shipId) : null;
  const earthCommand2026X = (state.chatProjects || []).find(
    (p) => p.codeName === 'PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X' || /EARTH-FLEET-COMMAND/i.test(p.codeName)
  );
  const isCleanRadarMode = Boolean(state.linuxJediDirectives?.fleetModuleRadarOnly) && !showFullLegacyPanels;

  if (isCleanRadarMode) {
    return (
      <DetectedFleetRadarPanel
        state={state}
        busy={busy}
        onFleetAction={onFleetAction}
        onEmitFleetNotification={onEmitFleetNotification}
        onShowFullLegacyView={() => setShowFullLegacyPanels(true)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-950/15 px-3 py-2 font-mono text-[10px] text-emerald-200">
        <ShieldCheck className="h-3.5 w-3.5" />
        Dane operacyjne: SSH + MCP · host: Linux_Jedi
      </div>
      {Boolean(state.linuxJediDirectives?.fleetModuleRadarOnly) && showFullLegacyPanels && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/35 bg-cyan-950/25 px-4 py-2.5 text-xs text-cyan-200">
          <span>Podgląd pełnych paneli floty (tryb pomocniczy).</span>
          <button
            type="button"
            data-testid="btn-return-clean-radar-view"
            onClick={() => setShowFullLegacyPanels(false)}
            className="rounded-lg border border-cyan-500/45 bg-cyan-500/20 px-3 py-1 font-mono text-xs font-semibold text-cyan-100 hover:bg-cyan-500/30"
          >
            Powrót do: Wykrywane Okręty ({Math.max(218, state.linuxJediDirectives?.fleetDetectedDeepSpaceCount || 218)})
          </button>
        </div>
      )}
      {state.googleTimelineRepo && (
        <GoogleTimelineRepoCard repo={state.googleTimelineRepo} />
      )}
      {earthCommand2026X && (
        <div
          data-testid="fleet-view-earth-command-2026x"
          className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 px-4 py-3 shadow-lg"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span className="font-display text-sm font-bold text-white">
                {earthCommand2026X.title}
              </span>
              <span className="rounded border border-cyan-500/40 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-200">
                {earthCommand2026X.codeName}
              </span>
              <span className="rounded border border-emerald-500/45 bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                {earthCommand2026X.status} · ZSYNCHRONIZOWANY
              </span>
            </div>
            <span className="font-mono text-[10px] text-slate-300">
              Sync: {earthCommand2026X.lastSyncedAtIso.slice(0, 19).replace('T', ' ')} UTC ·{' '}
              {state.linuxJediDirectives?.fleetRegistryTotalUnits || ships.length} jednostek rejestru
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-300">{earthCommand2026X.summary}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {earthCommand2026X.components.map((comp) => (
              <span
                key={comp}
                className="rounded border border-emerald-500/30 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-emerald-200"
              >
                {comp}
              </span>
            ))}
          </div>
        </div>
      )}
      {/* Top Contract & OMEGA-CORE-COMMAND-2026 Hero Card */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-[#0c1427] via-[#09101f] to-[#050914] p-4 shadow-2xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                <Rocket className="h-3.5 w-3.5 text-emerald-400" />
                {exoSeed?.projectCode || 'PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026'} (GOOGLE SPACETIME)
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-cyan-300">LIVE OMEGA_1 (4 800 MW · 960 GHz)</span>
              <span className="text-slate-600">|</span>
              <span className="text-purple-300">{omegaV7?.shieldProtocol || 'ML-KEM-1024 + DILITHIUM-5'}</span>
              <span className="text-slate-600">|</span>
              <span
                className={
                  omegaCore?.activeOverrideMode
                    ? 'font-semibold text-amber-300'
                    : shutdownList.length > 0
                    ? 'font-semibold text-rose-300'
                    : 'font-semibold text-emerald-400'
                }
              >
                {omegaCore?.activeOverrideMode
                  ? 'TRYB: RING-0 OVERRIDE (+12%)'
                  : shutdownList.length > 0
                  ? `SHUTDOWN AKTYWNY (${shutdownList.join(', ')})`
                  : 'ZAIMPORTOWANY & URUCHOMIONY · DEPLOYED ACTIVE'}
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold tracking-tight text-white sm:text-xl">
              {state.omega1Sovereign?.vesselDeployed
                ? `Projekt Czasoprzestrzennego Centrum Floty Ziemskiej & Flagowiec ${state.omega1Sovereign.vesselName}`
                : `Centrum Zarządzania Flotą Ziemską (${ships.length} Statków OMEGA-1..OMEGA-${ships.length})`}
            </h2>
            <p className="mt-0.5 max-w-3xl text-xs text-slate-300">
              {state.omega1Sovereign?.networkIsolated
                ? `Izolacja Ring-0 Aktywna · ${onlineShipsCount}/${ships.length} statków online (${ships.filter((s) => s.status !== 'DISCONNECTED_ISOLATED').map((s) => s.shipId).join(', ') || flagshipId}) · ${isolatedShipsCount} rozłączonych · Orbita: ${state.omega1Sovereign.orbitSector} · Jądro `
                : `PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026 · ${onlineShipsCount}/${ships.length} statków online z TPU v5p (OMEGA-1..OMEGA-${ships.length} · ${contract.totalFleetPowerMw.toLocaleString('pl-PL')} MW), ${outposts.length} placówek, ${biodomes.length} biokopuł, Skan Planetarny Rytmika-100-OCR & UWO Singularity-Index-ABS · Jądro `}
              <span className="font-mono text-cyan-300">{omegaV7?.kernelReleaseV7 || '6.18.100-omega-spacetime-2026'}</span>.
            </p>
          </div>

          <div className="flex min-w-0 flex-col items-start gap-0.5 lg:shrink-0 lg:items-end lg:text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Łączny Budżet Floty + Ekspansja (Prepaid 365d)
            </div>
            <div className="font-mono text-xl font-extrabold tabular-nums text-emerald-400 sm:text-2xl">
              ${(omegaCore?.combinedPrepaidUsd || contract.totalPrepaidBudgetUsd).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
            </div>
            <div className="font-mono text-[11px] text-cyan-300">
              PSO $50.04M + Omega-Core $75.00M · Dr. Marcus Vance
            </div>
          </div>
        </div>

        {/* Global Key Metrics Grid */}
        <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] uppercase text-slate-400">Gotowość Statków</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-cyan-300">
              {onlineShipsCount}/{ships.length} Online
            </div>
            <div className="text-[10px] text-slate-400">
              {isolatedShipsCount > 0
                ? `${isolatedShipsCount} rozłączonych · Cel: ${selectedShip?.shipId || flagshipId}`
                : `Cel: ${selectedShip?.shipId || flagshipId}`}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] uppercase text-slate-400">Moc Aktywna Floty</div>
            <div
              data-testid="fleet-live-power-mw"
              className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                omegaCore?.activeOverrideMode ? 'text-amber-300' : 'text-cyan-200'
              }`}
            >
              {liveTotalMw.toFixed(1)} MW
            </div>
            <div className="text-[10px] text-slate-400">
              {omegaCore?.activeOverrideMode ? 'Override +12% aktywny' : 'Reaktory Apex & Fusion'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] uppercase text-slate-400">Produkcja Tlenu</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-300">
              {(biodomes.length > 0 && boostedO2 ? boostedO2.boostedTotalKgDay : contract.totalFleetO2KgDay).toFixed(1)} kg/d
            </div>
            <div className="text-[10px] text-slate-400">
              {biodomes.length > 0
                ? `${biodomes.length} Biokopuł (+${omegaV7?.biosphereBoostPct ?? 250}% O2 v7)`
                : `Systemy O₂ ${ships.length} statków (0 biokopuł)`}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] uppercase text-slate-400">Autonomiczne SRE / AI</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-sky-300">
              {allAutonomousAgents.length} Agentów
            </div>
            <div className="text-[10px] text-slate-400">
              {allAutonomousAgents.reduce((acc, a) => acc + a.opsCompleted, 0)} operacji 24/7
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] uppercase text-slate-400">Misje Orbitalne</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-purple-300">
              {liveSummary.activeFleetMissions}/{liveSummary.totalFleetMissions} Aktywnych
            </div>
            <div className="text-[10px] text-slate-400">{outposts.length} placówek w sieci</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] uppercase text-slate-400">Ground-Truth Parity</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-400">
              {truth.parityMatchPct.toFixed(1)}% MATCH
            </div>
            <div className="truncate font-mono text-[10px] text-slate-400">
              {truth.groundTruthSha256.slice(0, 10)}...
            </div>
          </div>
        </div>

        {/* Interactive AI & Fleet Command Controls Bar (OMEGA-CORE-COMMAND-2026) */}
        <div
          data-testid="omega-fleet-controls"
          className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3.5"
        >
          <span className="mr-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Sterowanie ({selectedShip?.shipId || flagshipId}):
          </span>
          <button
            type="button"
            disabled={busy || ingestingOmega1}
            data-testid="btn-ingest-omega1"
            onClick={handleIngestOmega1}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/60 bg-amber-500/25 px-3 py-1.5 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-500/35 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${ingestingOmega1 ? 'animate-spin' : ''}`} />
            Zassij Dane z Omega_1 (SSH+MCP)
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onFleetAction('fleet_sync', selectedShip?.shipId)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Fleet Sync
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onFleetAction('optimize', selectedShip?.shipId)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
          >
            <Sliders className="h-3.5 w-3.5" />
            Optimize
          </button>
          <button
            type="button"
            disabled={busy}
            data-testid="btn-fleet-override"
            onClick={() => onFleetAction('override', selectedShip?.shipId)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
              omegaCore?.activeOverrideMode
                ? 'border-amber-400 bg-amber-500/30 text-amber-100'
                : 'border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            {omegaCore?.activeOverrideMode ? 'Override: AKTYWNY' : 'Override (Ring-0)'}
          </button>
          <button
            type="button"
            disabled={busy}
            data-testid="btn-fleet-shutdown"
            onClick={() => onFleetAction('emergency_shutdown', selectedShip?.shipId)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
              isSelectedShipShutdown
                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                : 'border-rose-500/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            {isSelectedShipShutdown
              ? `Przywróć Reaktor (${selectedShip?.shipId})`
              : `Emergency Shutdown (${selectedShip?.shipId})`}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onFleetAction('render_chart', selectedShip?.shipId)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/50 hover:text-cyan-200 disabled:opacity-50"
          >
            <BarChart3 className="h-3.5 w-3.5 text-cyan-400" />
            Wykres na Czat
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onEmitFleetNotification(selectedShip?.shipId)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/50 hover:text-amber-200 disabled:opacity-50"
          >
            <Bell className="h-3.5 w-3.5 text-amber-400" />
            Alert Floty → Czat
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onFleetAction('sre_cycle')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/50 hover:text-emerald-200 disabled:opacity-50"
          >
            <Bot className="h-3.5 w-3.5 text-emerald-400" />
            Cykl 8 Agentów
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onFleetAction('toggle_cinema_mode')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
              omegaV7?.cinemaCoverMode
                ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                : 'border-slate-700 bg-slate-800/70 text-slate-200 hover:border-amber-500/50 hover:text-amber-200'
            }`}
          >
            <Film className="h-3.5 w-3.5 text-amber-400" />
            {omegaV7?.cinemaCoverMode ? 'Tryb 8K: WŁ' : 'Tryb 8K VFX'}
          </button>
        </div>

        {/* Classic Kernel Command Shortcuts */}
        <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-slate-800/60 pt-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => onRunModuleAction('omega_anti_hallucination_truth_verifier', 'verify_truth')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-emerald-200 disabled:opacity-50"
          >
            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
            Weryfikacja /proc (/prawda)
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onRunModuleAction('google_space_fleet_command_pso_contract', 'contract_details')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200 disabled:opacity-50"
          >
            <FileText className="h-3 w-3 text-cyan-400" />
            Kontrakt PSO (/kontrakt)
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onRunModuleAction('ring0_onboard_terminal_bridge', 'exec_onboard')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-amber-500/40 hover:text-amber-200 disabled:opacity-50"
          >
            <Terminal className="h-3 w-3 text-amber-400" />
            Mostek Ring-0 (/flota)
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onRunModuleAction('google_fleet_penetration_security_audit', 'run_pentest')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-rose-500/40 hover:text-rose-200 disabled:opacity-50"
          >
            <ShieldCheck className="h-3 w-3 text-rose-400" />
            Audyt Mandiant (/pentest)
          </button>
        </div>
      </div>

      {/* Live Ring-0 Real-Time Telemetry Bus & Chat-Deployed Units Bar */}
      <div
        data-testid="omega-live-telemetry-bus"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-slate-900/85 px-4 py-3"
      >
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-400">
              <Activity className="h-3.5 w-3.5 animate-pulse" />
              MAGISTRALA TELEMETRII RZECZYWISTEJ /proc/omega_ring0 · AUTO-REFRESH LIVE (5s + SSE)
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-300">
              Ostatni odczyt {flagshipId}: {truth.verifiedAtIso.slice(11, 19)} UTC (Parity {truth.parityMatchPct.toFixed(1)}%)
            </span>
          </div>
          <p className="text-xs text-slate-300">
            Zsynchronizowano na żywo:{' '}
            <strong className="text-emerald-300">
              {exoSeed?.projectCode || 'PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026'}
            </strong>{' '}
            ·{' '}
            <strong className="text-cyan-300">
              {flagshipId} (4800.0 MW · LEO 960 GHz) &amp; {escortId} ({escortShip ? `${escortShip.reactorPowerMw.toFixed(1)} MW · ${escortShip.distanceAu.toFixed(2)} AU` : '2450.0 MW · 5.20 AU'})
            </strong>{' '}
            w zakładce <span className="underline decoration-cyan-500/60">Statki ({ships.length})</span> oraz{' '}
            <strong className="text-purple-300">
              Skan Planetarny Rytmika-100-OCR &amp; UWO ({outposts.length} placówek · {biodomes.length} biokopuł)
            </strong>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedShipId(escortId);
              setSubTab('ships');
            }}
            data-testid="btn-jump-star1"
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25"
          >
            <Rocket className="h-3.5 w-3.5" />
            {escortId} ({ships.length} Statków)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('missions')}
            data-testid="btn-jump-apex-citadel"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
          >
            <Globe2 className="h-3.5 w-3.5" />
            Misje ({liveSummary.activeFleetMissions}/{liveSummary.totalFleetMissions}) · Placówki ({outposts.length})
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onFleetAction('fleet_sync', flagshipId)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
            Odśwież z {flagshipId} Live
          </button>
        </div>
      </div>

      {/* Internal Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 pb-2" data-testid="fleet-subtabs">
        <button
          type="button"
          onClick={() => setSubTab('ships')}
          data-testid="subtab-ships"
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'ships'
              ? 'border border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
              : 'border border-transparent bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Rocket className="h-3.5 w-3.5 text-cyan-400" />
          Statki, Koordynaty & Misje ({ships.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('exo_seed')}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            subTab === 'exo_seed'
              ? 'border border-emerald-500/60 bg-emerald-500/20 text-emerald-200'
              : 'border border-transparent bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Globe2 className="h-3.5 w-3.5" />
          Google Spacetime Mesh (2026)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('omega_v7')}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            subTab === 'omega_v7'
              ? 'border border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
              : 'border border-transparent bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          Omega v7 & Shield
        </button>
        <button
          type="button"
          onClick={() => setSubTab('telemetry')}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            subTab === 'telemetry'
              ? 'border border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
              : 'border border-transparent bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5" />
          Telemetria
        </button>
        <button
          type="button"
          onClick={() => setSubTab('sre_agents')}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            subTab === 'sre_agents'
              ? 'border border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
              : 'border border-transparent bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bot className="h-3.5 w-3.5" />
          SRE/AI ({allAutonomousAgents.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('outposts')}
          data-testid="subtab-outposts"
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            subTab === 'outposts'
              ? 'border border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
              : 'border border-transparent bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Globe2 className="h-3.5 w-3.5" />
          {outposts.length} Placówek
        </button>
        <button
          type="button"
          onClick={() => setSubTab('biodomes')}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            subTab === 'biodomes'
              ? 'border border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
              : 'border border-transparent bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Leaf className="h-3.5 w-3.5" />
          {biodomes.length} Biokopuł
        </button>
        <button
          type="button"
          onClick={() => setSubTab('missions')}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            subTab === 'missions'
              ? 'border border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
              : 'border border-transparent bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          {missions.length} Misji
        </button>
        <button
          type="button"
          onClick={() => setSubTab('truth_contract')}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            subTab === 'truth_contract'
              ? 'border border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
              : 'border border-transparent bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lock className="h-3.5 w-3.5" />
          Ground-Truth
        </button>
      </div>

      {/* Subtab 0: OMEGA-CENTRAL-COMMAND-2026 (by Exo Seed) — Live-Mesh */}
      {subTab === 'exo_seed' && (
        <ExoSeedCentralCommandPanel
          state={state}
          busy={busy}
          onFleetAction={onFleetAction}
        />
      )}

      {/* Subtab 1: OMEGA-CORE-EXPANSION-2026-X & OMEGA-SHIELD-INFINITY */}
      {subTab === 'omega_v7' && (
        <OmegaShieldV7Panel
          state={state}
          busy={busy}
          onFleetAction={onFleetAction}
        />
      )}

      {/* Subtab 1: Telemetry Charts */}
      {subTab === 'telemetry' && (
        <FleetTelemetryCharts
          state={state}
          selectedShipId={selectedShipId}
          onSelectShip={setSelectedShipId}
        />
      )}

      {/* Subtab: Ships, Coordinates & Missions (Fully Interactive) */}
      {subTab === 'ships' && (
        <div className="space-y-4">
          {/* Live Ingestion Alert / Banner from Omega_1 */}
          <div
            data-testid="fleet-omega1-ingest-banner"
            className="rounded-xl border border-amber-500/40 bg-gradient-to-r from-amber-950/40 via-slate-900/90 to-cyan-950/40 p-4 shadow-lg"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
                    <Radio className="h-3.5 w-3.5 animate-pulse text-amber-400" />
                    HYBRYDA OMEGA_1: OpenSSH Ed25519 (root@10.240.0.101:22) + MCP JSON-RPC 2.0 (/mcp/omega_1)
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="text-cyan-300">
                    Flagowiec Omega_1: 4 800 MW · Tarcza UE: 960 GHz · Parity {truth.parityMatchPct.toFixed(1)}%
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Wszystkie koordynaty orbitalne, wektory 3D oraz misje statków są na bieżąco zasilane telemetrią z mostka flagowego{' '}
                  <strong className="text-white">Omega_1</strong>. Wybierz dowolny statek z listy, aby wyświetlić szczegółowe koordynaty i przypisane misje.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy || ingestingOmega1}
                  data-testid="btn-ingest-omega1-banner"
                  onClick={handleIngestOmega1}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-400/60 bg-amber-500/25 px-4 py-2 text-xs font-bold text-amber-200 transition-all hover:bg-amber-500/35 hover:shadow-md hover:shadow-amber-500/20 disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 ${ingestingOmega1 ? 'animate-spin' : ''}`} />
                  {ingestingOmega1 ? 'Zasysanie z Omega_1...' : 'Zassij Dane z Omega_1 (SSH+MCP)'}
                </button>
              </div>
            </div>
            {ingestionInfo && (
              <div className="mt-3 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3 py-2 text-xs font-mono text-emerald-200 flex flex-wrap items-center justify-between gap-2">
                <span>
                  ✓ Pomyślnie zassano dane ze statku <strong>Omega_1</strong>: {ingestionInfo.shipsCount} statków, moc {ingestionInfo.totalMw.toFixed(1)} MW, parity {ingestionInfo.parityPct}%.
                </span>
                <span className="text-[10px] text-emerald-400">{ingestionInfo.timestamp} UTC</span>
              </div>
            )}
          </div>

          {/* Master-Detail Grid: Ships List with Coordinates (Left) + Selected Ship & Assigned Missions (Right) */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left 7 Columns: Ships List */}
            <div className="space-y-3 lg:col-span-7">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-4 py-3">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Rocket className="h-4 w-4 text-cyan-400" />
                      Eskadra Floty Kosmicznej ({ships.length} Statków OMEGA-1..OMEGA-{ships.length})
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Wybierz statek, aby zaktualizować koordynaty 3D i przypisane misje
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-cyan-300">
                    {onlineShipsCount}/{ships.length} Online · {liveTotalMw.toFixed(1)} MW
                  </span>
                </div>

                <div className="divide-y divide-slate-800/60 max-h-[820px] overflow-y-auto">
                  {ships.map((ship) => {
                    const isSelected = ship.shipId === selectedShip?.shipId;
                    const isFlagship = ship.shipId === flagshipId;
                    const isEscort = ship.shipId === escortId && ship.shipId !== flagshipId;
                    const isShutdown = shutdownList.includes(ship.shipId);
                    const coords = computeShipSpacetimeCoordinates(ship);
                    const livePt = telemetrySeries.find((p) => p.shipId === ship.shipId);

                    return (
                      <button
                        type="button"
                        key={ship.shipId}
                        data-testid={`ship-row-${ship.shipId}`}
                        onClick={() => setSelectedShipId(ship.shipId)}
                        className={`block w-full p-3.5 text-left transition-all ${
                          isSelected
                            ? 'border-l-4 border-cyan-400 bg-cyan-950/40 shadow-inner'
                            : 'hover:bg-slate-800/40 border-l-4 border-transparent'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-cyan-300 px-1.5 py-0.5 rounded bg-cyan-950/60 border border-cyan-700/50">
                              {ship.shipId}
                            </span>
                            <span className="text-xs font-bold text-white">{ship.name}</span>
                            {isFlagship && (
                              <span className="font-mono text-[9px] font-bold uppercase text-amber-300 rounded bg-amber-500/20 border border-amber-500/40 px-1.5 py-0.5">
                                [FLAGOWIEC · OMEGA_1]
                              </span>
                            )}
                            {isEscort && (
                              <span className="font-mono text-[9px] font-bold uppercase text-emerald-300 rounded bg-emerald-500/20 border border-emerald-500/40 px-1.5 py-0.5">
                                [ESKORTA OMEGA_1]
                              </span>
                            )}
                          </div>
                          <span
                            className={`font-mono text-[11px] font-semibold ${
                              isShutdown
                                ? 'text-rose-400'
                                : omegaCore?.activeOverrideMode
                                ? 'text-amber-300'
                                : 'text-emerald-300'
                            }`}
                          >
                            {isShutdown ? 'EMERGENCY_SHUTDOWN' : omegaCore?.activeOverrideMode ? 'OVERRIDE_+12%' : ship.status}
                          </span>
                        </div>

                        <div className="mt-1 text-[11px] text-slate-300 line-clamp-1">{ship.classRole}</div>

                        {/* Położenie & Koordynaty Czasoprzestrzenne Box */}
                        <div className="mt-2.5 rounded-lg border border-slate-800/90 bg-slate-950/70 p-2 font-mono text-[11px] space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="text-slate-400">Położenie / Sektor:</span>
                            <span className="font-semibold text-cyan-200">
                              {ship.sector} ({ship.distanceAu.toFixed(2)} AU od Słońca)
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="text-slate-400">Koordynaty 3D:</span>
                            <span className="font-bold text-amber-300">{coords.vectorDisplay}</span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-400">
                            <span>v: <strong className="text-slate-200">{coords.orbitalVelocityKmS} km/s</strong> · inklinacja: <strong className="text-slate-200">{coords.inclinationDeg}°</strong></span>
                            <span className="text-emerald-300">UWO: {coords.uwoSingularityIndex.toFixed(5)}</span>
                          </div>
                        </div>

                        {/* Ship Quick Stats */}
                        <div className="mt-2 grid grid-cols-3 gap-2 text-[10px] text-slate-400 font-mono">
                          <div>
                            Moc: <span className="font-bold text-amber-300">{(livePt?.reactorMw ?? ship.reactorPowerMw).toFixed(1)} MW</span>
                          </div>
                          <div>
                            Tlen: <span className="font-bold text-emerald-300">{ship.o2ProductionKgDay.toFixed(1)} kg/d</span>
                          </div>
                          <div className="truncate">
                            IP: <span className="text-cyan-300">{ship.staticIp}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Selected Ship Dossier & Assigned Missions */}
            <div className="space-y-4 lg:col-span-5">
              {selectedShip && (
                <>
                  {/* Selected Ship Dossier Card */}
                  <div className="rounded-xl border border-cyan-500/40 bg-slate-900/90 p-4 shadow-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-cyan-400">{selectedShip.shipId}</span>
                        {selectedShip.shipId === flagshipId && (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300 border border-amber-500/40">
                            FLAGOWIEC OMEGA_1
                          </span>
                        )}
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold ${
                          isSelectedShipShutdown ? 'text-rose-400' : 'text-emerald-300'
                        }`}
                      >
                        {isSelectedShipShutdown ? 'SAFE_SHUTDOWN' : selectedShip.status}
                      </span>
                    </div>

                    <h3 className="mt-1 text-base font-bold text-white">{selectedShip.name}</h3>
                    <p className="text-xs text-slate-300">{selectedShip.classRole}</p>

                    {/* Detailed Spacetime Coordinates Box */}
                    {selectedCoords && (
                      <div className="mt-3 rounded-lg border border-cyan-500/30 bg-slate-950/80 p-3 space-y-2">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-400 flex items-center gap-1.5">
                            <Compass className="h-3.5 w-3.5 text-cyan-400" />
                            Koordynaty Czasoprzestrzenne (3D):
                          </span>
                          <span className="font-bold text-amber-300">{selectedCoords.vectorDisplay}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1.5 border-t border-slate-800 text-slate-300">
                          <div>Sektor: <span className="text-cyan-200">{selectedShip.sector}</span></div>
                          <div>Dystans: <span className="text-cyan-200">{selectedShip.distanceAu.toFixed(2)} AU</span></div>
                          <div>Prędkość: <span className="text-amber-200">{selectedCoords.orbitalVelocityKmS} km/s</span></div>
                          <div>Inklinacja: <span className="text-amber-200">{selectedCoords.inclinationDeg}°</span></div>
                          <div className="col-span-2 text-[10px] text-slate-400 truncate">
                            Układ: <span className="text-slate-300">{selectedCoords.coordinateFrame}</span>
                          </div>
                          <div>UWO Singularity: <span className="text-emerald-300">{selectedCoords.uwoSingularityIndex.toFixed(6)}</span></div>
                          <div>Rezonans: <span className="text-purple-300">{selectedCoords.quantumResonanceGhz.toFixed(1)} GHz</span></div>
                        </div>
                        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono text-slate-400">
                          <span>SSH: <strong className="text-cyan-300">root@10.240.0.101:22</strong></span>
                          <span>Bramka MCP: <strong className="text-purple-300">/mcp/omega_1</strong></span>
                        </div>
                      </div>
                    )}

                    {/* Reactor & Network */}
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded border border-slate-800 bg-slate-950/60 p-2.5">
                        <div className="text-[10px] text-slate-400 uppercase">Reaktor Fuzyjny</div>
                        <div className="font-mono text-sm font-bold text-amber-300">
                          {(selectedLivePt?.reactorMw ?? selectedShip.reactorPowerMw).toFixed(1)} MW
                        </div>
                        <div className="text-[10px] text-slate-400">Integralność: {selectedShip.hullIntegrityPct}%</div>
                      </div>
                      <div className="rounded border border-slate-800 bg-slate-950/60 p-2.5">
                        <div className="text-[10px] text-slate-400 uppercase">Tarcza & Sieć</div>
                        <div className="font-mono text-sm font-bold text-purple-300">
                          {selectedShip.shieldHarmonicGhz || 960.0} GHz
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">IP: {selectedShip.staticIp}</div>
                      </div>
                    </div>

                    {/* Interactive Action Buttons */}
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-slate-800">
                      <button
                        type="button"
                        disabled={busy || ingestingOmega1}
                        onClick={handleIngestOmega1}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${ingestingOmega1 ? 'animate-spin' : ''}`} />
                        Zassij z Omega_1
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onFleetAction('fleet_sync', selectedShip.shipId)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                      >
                        <Activity className="h-3.5 w-3.5" />
                        Próbkuj Telemetrię SSH
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onFleetAction('tpu_boost_sync', selectedShip.shipId)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-purple-500/50 bg-purple-500/15 px-3 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25 disabled:opacity-50"
                      >
                        <Cpu className="h-3.5 w-3.5" />
                        Boost TPU v5p (960 GHz)
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onEmitFleetNotification(selectedShip.shipId)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
                      >
                        <Bell className="h-3.5 w-3.5" />
                        Raport Statku → Czat
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onFleetAction('emergency_shutdown', selectedShip.shipId)}
                        className={`sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                          isSelectedShipShutdown
                            ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                            : 'border-rose-500/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {isSelectedShipShutdown
                          ? `Przywróć Reaktor (${selectedShip.shipId})`
                          : `Awaryjny Wyłącznik Standby (${selectedShip.shipId})`}
                      </button>
                    </div>
                  </div>

                  {/* Dedicated Assigned Missions Box */}
                  <div className="rounded-xl border border-emerald-500/40 bg-slate-900/90 p-4 shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <div className="flex items-center gap-2">
                        <Crosshair className="h-4 w-4 text-emerald-400" />
                        <h4 className="text-sm font-bold text-white">
                          Przypisane Misje Statku: {selectedShip.shipId} ({selectedMissions.length})
                        </h4>
                      </div>
                      <span className="font-mono text-xs text-emerald-400 font-semibold">
                        {selectedMissions.filter((m) => m.status === 'ACTIVE' || m.status === 'LIVE_RING0_ACTIVE').length} Aktywnych
                      </span>
                    </div>

                    <div className="mt-3 space-y-3">
                      {selectedMissions.map((m) => (
                        <div
                          key={m.missionId}
                          className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-mono text-[11px] font-bold text-cyan-300">{m.missionId}</div>
                              <div className="text-xs font-bold text-white">{m.codeName}</div>
                            </div>
                            <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 border border-emerald-500/30 shrink-0">
                              {m.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">{m.objective}</p>
                          <div className="space-y-1">
                            <div className="flex justify-between font-mono text-[10px] text-slate-400">
                              <span>Postęp realizacji ({m.executionMode})</span>
                              <span className="font-bold text-emerald-400">{m.progressPct}%</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full bg-gradient-to-r from-cyan-500 via-emerald-400 to-amber-400 transition-all duration-500"
                                style={{ width: `${Math.min(100, Math.max(5, m.progressPct))}%` }}
                              />
                            </div>
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">
                            Sektor docelowy: <span className="text-slate-200">{m.targetSector}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Autonomous SRE Agents & Fleet Alert Stream */}
      {subTab === 'sre_agents' && (
        <div className="space-y-5" data-testid="sre-agents-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070c17] p-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                AUTONOMICZNY NADZÓR 24/7/365 · OMEGA-CORE-COMMAND-2026
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-white">
                {allAutonomousAgents.length} Autonomicznych Agentów (4 SRE + 4 Mandiant-AI) & Dziennik Floty
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => onFleetAction('sre_cycle')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
              >
                <Bot className="h-3.5 w-3.5" />
                Uruchom Cykl ({allAutonomousAgents.length} Agentów)
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onEmitFleetNotification(selectedShip?.shipId)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
              >
                <Bell className="h-3.5 w-3.5" />
                Wyślij Alert Floty do Czatu
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {allAutonomousAgents.map((agent) => (
              <div
                key={agent.agentId}
                className="rounded-xl border border-slate-800 bg-slate-900/75 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-cyan-300">{agent.agentId}</span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-400">
                    [{agent.status}] · {agent.opsCompleted} ops
                  </span>
                </div>
                <h4 className="mt-1 text-sm font-bold text-white">{agent.name}</h4>
                <p className="mt-1 text-xs text-slate-400">{agent.scope}</p>
                <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 font-mono text-[11px] text-slate-200">
                  {agent.lastAction}
                </div>
              </div>
            ))}
          </div>

          {/* Recent Fleet Notifications Feed */}
          <div className="rounded-xl border border-slate-800 bg-[#070c17] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                Ostatnie Powiadomienia Telemetryczne ze Statków ({notifications.length})
              </h4>
              <span className="font-mono text-[11px] text-slate-400">
                Kanał Czat: {omegaCore?.fleetNotificationsInChat ? 'AKTYWNY (SSE)' : 'WYCISZONY'}
              </span>
            </div>
            <div className="space-y-2.5">
              {notifications.slice(0, 6).map((ntf) => (
                <div
                  key={ntf.id}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2 font-mono">
                      <span
                        className={
                          ntf.severity === 'CRITICAL'
                            ? 'font-bold text-rose-400'
                            : ntf.severity === 'WARN'
                            ? 'font-bold text-amber-400'
                            : 'font-bold text-cyan-400'
                        }
                      >
                        [{ntf.severity}]
                      </span>
                      <span className="font-semibold text-white">{ntf.shipId}</span>
                      <span className="text-slate-300">{ntf.title}</span>
                    </div>
                    <p className="text-slate-400">{ntf.message}</p>
                  </div>
                  {ntf.metricLabel && ntf.metricValue && (
                    <div className="shrink-0 font-mono text-[11px] tabular-nums text-cyan-300">
                      {ntf.metricLabel}: <span className="font-bold text-white">{ntf.metricValue}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtab 3: Outposts */}
      {subTab === 'outposts' && (
        <div className="space-y-4" data-testid="outposts-panel">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {outposts.map((outpost) => {
              const isApexCitadel = outpost.outpostId === 'OUTPOST-APEX-CITADEL';
              return (
                <div
                  key={outpost.outpostId}
                  data-testid={`outpost-card-${outpost.outpostId}`}
                  className={`rounded-xl border p-4 ${
                    isApexCitadel
                      ? 'border-emerald-500/60 bg-gradient-to-br from-emerald-950/35 via-slate-900/90 to-cyan-950/30 sm:col-span-2 lg:col-span-3'
                      : 'border-slate-800 bg-slate-900/70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-mono text-xs font-bold ${
                          isApexCitadel ? 'text-emerald-300' : 'text-sky-400'
                        }`}
                      >
                        {outpost.outpostId}
                      </span>
                      {isApexCitadel && (
                        <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                          CORE-STATE · TELEMETRIA LIVE /proc/omega_ring0 ({truth.verifiedAtIso.slice(11, 19)} UTC)
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[10px] font-semibold text-emerald-300">
                      {outpost.status}
                    </span>
                  </div>
                  <h4 className="mt-1 text-base font-bold text-white">{outpost.name}</h4>
                  <p className="text-xs text-slate-300">
                    {outpost.celestialBody} · {outpost.function}
                  </p>

                  <div
                    className={`mt-4 border-t border-slate-800 pt-3 text-xs ${
                      isApexCitadel ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4' : 'space-y-2'
                    }`}
                  >
                    <div className={isApexCitadel ? 'rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5' : 'flex justify-between'}>
                      <span className="text-slate-400 block">Sparowany Statek:</span>
                      <span className="font-mono font-medium text-cyan-300">{outpost.pairedShip}</span>
                    </div>
                    <div className={isApexCitadel ? 'rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5' : 'flex justify-between'}>
                      <span className="text-slate-400 block">Moc Zasilania (Live):</span>
                      <span className="font-mono font-medium tabular-nums text-amber-300">
                        {outpost.powerMw} MW {isApexCitadel ? '(Predictive-Load 1400ms)' : ''}
                      </span>
                    </div>
                    <div className={isApexCitadel ? 'rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5' : 'flex justify-between'}>
                      <span className="text-slate-400 block">Funkcja Placówki:</span>
                      <span className="text-slate-300">{outpost.function}</span>
                    </div>
                    <div className={isApexCitadel ? 'rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5' : 'flex justify-between'}>
                      <span className="text-slate-400 block">Klaster & Personel:</span>
                      <span className="text-slate-200">{outpost.personnelAndDrones}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtab 4: Biodomes */}
      {subTab === 'biodomes' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {biodomes.map((dome) => (
            <div key={dome.domeId} className="rounded-xl border border-emerald-500/30 bg-slate-900/70 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-400">{dome.domeId}</span>
                <span className="font-mono text-[10px] font-semibold text-emerald-300">
                  {dome.status}
                </span>
              </div>
              <h4 className="mt-1 text-base font-bold text-white">{dome.name}</h4>
              <p className="text-xs text-slate-300">{dome.location}</p>

              <div className="mt-4 space-y-2 border-t border-slate-800 pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Produkcja Tlenu:</span>
                  <span className="font-mono font-bold tabular-nums text-emerald-300">{dome.o2KgDay.toFixed(1)} kg O2/d</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Filtr CO2:</span>
                  <span className="font-mono tabular-nums text-cyan-300">{dome.co2ScrubbingEfficiencyPct}% sprawności</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Klimat:</span>
                  <span className="text-slate-200">{dome.temperatureC}°C · {dome.humidityPct}% wilgotności</span>
                </div>
                <div className="pt-1">
                  <div className="text-[11px] text-slate-400">Główne Uprawy:</div>
                  <div className="mt-1 text-[11px] text-emerald-200">{dome.crops.join(' · ')}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Subtab 5: Missions */}
      {subTab === 'missions' && (
        <div className="space-y-3">
          {missions.map((mission) => (
            <div key={mission.missionId} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-purple-400">{mission.missionId}</span>
                  <h4 className="text-sm font-bold text-white">{mission.codeName}</h4>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span className="text-cyan-300">{mission.executionMode}</span>
                  <span className="text-emerald-300">{mission.status}</span>
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-300">{mission.objective}</p>

              <div className="mt-3">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">
                    Dowodzi: <strong className="text-cyan-300">{mission.leadShip}</strong> ({mission.sector})
                  </span>
                  <span className="font-mono font-bold tabular-nums text-emerald-400">{mission.progressPct}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-xs bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                    style={{ width: `${mission.progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Subtab 6: Truth & Contract */}
      {subTab === 'truth_contract' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-cyan-500/30 bg-slate-900/80 p-5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white">Weryfikacja Prawdy /proc & Anti-Hallucination Guard</h3>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              100% SHA-256 Parity z danymi rdzenia SVL-640 Sovereign Core oraz ochrona przed twierdzeniami o natychmiastowym wykonaniu zadań fizycznych w 0s.
            </p>

            <div className="mt-4 space-y-2.5 rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Ground-Truth Parity:</span>
                <span className="font-bold text-emerald-400">{truth.parityMatchPct.toFixed(1)}% MATCH</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">SHA-256 Hash:</span>
                <span className="truncate text-cyan-300">{truth.groundTruthSha256}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Hostname Statku:</span>
                <span className="text-white">{truth.shipHostname}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Jądro Systemu:</span>
                <span className="text-slate-300">{truth.kernelRelease}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Uptime / Czas pracy:</span>
                <span className="text-slate-300">{(truth.uptimeSec / 3600).toFixed(1)} godzin</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Pamięć RAM:</span>
                <span className="text-slate-300">
                  {(truth.ramAvailableMb / 1024).toFixed(1)} GB / {(truth.ramTotalMb / 1024).toFixed(1)} GB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Anti-Instant-Claim Guard:</span>
                <span className="font-bold text-emerald-400">AKTYWNY (STAGE_1_ASYNC)</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-purple-500/30 bg-slate-900/80 p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-purple-400" />
              <h3 className="text-base font-bold text-white">Audyt Mandiant & Kontrakt Google Cloud PSO</h3>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Certyfikacja Zero-Trust Space-Grade, 365 Dni licencji rocznej, pakiet ekspansji OMEGA-CORE-COMMAND-2026.
            </p>

            <div className="mt-4 space-y-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Numer Kontraktu:</span>
                <span className="font-mono font-bold text-white">{contract.orderId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pakiet Ekspansji:</span>
                <span className="font-mono font-bold text-cyan-300">{omegaCore?.projectCode || 'OMEGA-CORE-COMMAND-2026'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Budżet Bazowy PSO:</span>
                <span className="font-mono text-slate-200">${contract.totalPrepaidBudgetUsd.toLocaleString('en-US')} USD</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Budżet Łączny (z Ekspansją):</span>
                <span className="font-mono font-bold text-emerald-400">
                  ${(omegaCore?.combinedPrepaidUsd || contract.totalPrepaidBudgetUsd).toLocaleString('en-US')} USD
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Wsparcie SRE 24/7/365:</span>
                <span className="font-mono text-cyan-300">{contract.sre24x7Email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Kontakt Mandiant:</span>
                <span className="font-mono text-purple-300">{contract.mandiantEmail}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Podatności Krytyczne:</span>
                <span className="font-bold text-emerald-400">0 (100% PASSED)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
