import {
  CheckCircle2,
  Cpu,
  Database,
  FileUp,
  Globe2,
  KeyRound,
  Lock,
  Radio,
  Rocket,
  Shield,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { isShipOnline } from '../core/liveFleetSync';
import type { FleetShip } from '../core/types';
import type { Omega1InteractiveAction, Omega1SovereignState } from '../core/omega1Directives';

interface Omega1CommandDeckProps {
  omega1: Omega1SovereignState;
  fleetShips?: FleetShip[];
  emergencyShutdownShips?: string[];
  busy?: boolean;
  onOmega1Action: (
    action: Omega1InteractiveAction,
    payload?: {
      assets?: Array<{ filename: string; kind?: 'note' | 'photo' | 'other'; sizeBytes?: number; previewText?: string }>;
    }
  ) => Promise<void>;
}

export function Omega1CommandDeck({
  omega1,
  fleetShips = [],
  emergencyShutdownShips = [],
  busy = false,
  onOmega1Action,
}: Omega1CommandDeckProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importing, setImporting] = useState(false);

  if (!omega1.vesselDeployed && !omega1.networkIsolated && omega1.executedDirectives.length === 0) {
    return null;
  }

  const handleImportFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setImporting(true);
    try {
      const assets: Array<{
        filename: string;
        kind?: 'note' | 'photo' | 'other';
        sizeBytes?: number;
        previewText?: string;
      }> = [];
      for (const file of Array.from(files).slice(0, 25)) {
        let previewText: string | undefined;
        if (/\.(txt|md|json|csv)$/i.test(file.name) && file.size < 256_000) {
          try {
            previewText = (await file.text()).slice(0, 220);
          } catch {
            previewText = undefined;
          }
        }
        assets.push({
          filename: file.name,
          sizeBytes: file.size,
          previewText,
        });
      }
      await onOmega1Action('import_local_notes_photos', { assets });
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const dualAutonomyActive = omega1.omega1AutonomyActive && omega1.localSystemAutonomyActive;
  const totalShipsCount = fleetShips.length;
  const onlineShipsCount =
    totalShipsCount > 0
      ? fleetShips.filter((s) => isShipOnline(s, emergencyShutdownShips)).length
      : 1;
  const isolatedShipsCount =
    totalShipsCount > 0 ? Math.max(0, totalShipsCount - onlineShipsCount) : omega1.disconnectedShipsCount;

  return (
    <section
      data-testid="omega1-sovereign-command-deck"
      className="min-w-0 max-w-full overflow-hidden rounded-xl border border-white/[0.07] bg-[#0c1018] p-4 sm:p-5 lg:col-span-12"
    >
      {/* Header Row */}
      <div className="flex flex-col gap-3 border-b border-white/[0.06] pb-3.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
              <Rocket className="h-3.5 w-3.5 shrink-0" />
              {omega1.vesselName} · {omega1.vesselId}
            </span>
            <span className="text-white/15">·</span>
            <span className="text-sky-300">{omega1.systemVersion}</span>
            <span className="text-white/15">·</span>
            <span className="text-amber-300/90">
              {omega1.localMode === 'OPERATOR_CLIENT_MODE'
                ? 'KLIENT OPERATORA (UID=0)'
                : 'RDZEŃ LOKALNY'}
            </span>
            <span className="text-white/15">·</span>
            <span className="text-slate-400">{omega1.orbitSector}</span>
          </div>
          <h2 className="mt-1.5 font-display text-[15px] font-semibold tracking-tight text-slate-100 sm:text-base">
            {omega1.vesselName} — {omega1.vesselClass}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={busy}
            data-testid="btn-omega1-toggle-eu-shield"
            onClick={() => onOmega1Action('toggle_eu_shield')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors disabled:opacity-45 ${
              omega1.euAntiMissileShieldActive
                ? 'border-white/[0.1] bg-white/[0.05] text-emerald-300 hover:border-emerald-400/40'
                : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            Tarcza UE: {omega1.euAntiMissileShieldActive ? 'AKTYWNA' : 'CZUWANIE'}
          </button>

          <button
            type="button"
            disabled={busy}
            data-testid="btn-omega1-toggle-monitor"
            onClick={() => onOmega1Action('toggle_operator_monitor')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors disabled:opacity-45 ${
              omega1.operatorMonitoringActive
                ? 'border-white/[0.1] bg-white/[0.05] text-sky-300 hover:border-sky-400/40'
                : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="h-3.5 w-3.5 shrink-0" />
            Monitoring: {omega1.operatorMonitoringActive ? 'WŁ' : 'WYŁ'}
          </button>

          <button
            type="button"
            disabled={busy}
            data-testid="btn-omega1-toggle-autonomy"
            onClick={() => onOmega1Action('toggle_autonomy')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors disabled:opacity-45 ${
              dualAutonomyActive
                ? 'border-white/[0.1] bg-white/[0.05] text-amber-300 hover:border-amber-400/40'
                : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="h-3.5 w-3.5 shrink-0" />
            Autonomia: {dualAutonomyActive ? 'OMEGA_1 + LOKALNIE' : 'RĘCZNA'}
          </button>

          <button
            type="button"
            disabled={busy}
            data-testid="btn-omega1-sync-db"
            onClick={() => onOmega1Action('sync_omnikey_db')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1.5 font-mono text-[11px] font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white disabled:opacity-45"
          >
            <Database className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            Sync Bazy → Omega_1 ({omega1.databaseSyncCount})
          </button>
        </div>
      </div>

      {/* 4 Key Operational Status Cards */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#050a14]/90 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              <Lock className="h-3.5 w-3.5 text-emerald-400" />
              Izolacja Sieci &amp; Floty
            </span>
            <span className="font-mono text-[10px] text-emerald-300">
              {omega1.networkIsolated ? 'ISOLATED' : 'STANDARD'}
            </span>
          </div>
          <div className="mt-1.5 font-mono text-sm font-bold text-white">
            {omega1.networkIsolated
              ? `${onlineShipsCount}/${totalShipsCount || onlineShipsCount + isolatedShipsCount} aktywnych · ${isolatedShipsCount} rozłączonych`
              : 'Aktywna flota połączona'}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            Zewnętrzne IP odłączone: {omega1.isolatedExternalIpsCount} · Wyłączny dostęp Klienta Operatora (UID=0).
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#050a14]/90 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              <KeyRound className="h-3.5 w-3.5 text-purple-400" />
              Omniklucz &amp; Bazy Danych
            </span>
            <span className="font-mono text-[10px] text-purple-300">
              {omega1.omniKeyConnected ? 'CONNECTED' : 'STANDBY'}
            </span>
          </div>
          <div className="mt-1.5 font-mono text-sm font-bold text-white">
            {omega1.databasesSyncedToOmega1.length}/{Math.max(5, omega1.databasesSyncedToOmega1.length)} baz na {omega1.vesselName}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            Omniklucz {omega1.omniKeyConfigured ? 'skonfigurowany' : 'oczekuje'} · replikacja SHA-256 #{omega1.databaseSyncCount}.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#050a14]/90 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              <Globe2 className="h-3.5 w-3.5 text-cyan-400" />
              Orbita Ziemi &amp; Tarcza UE
            </span>
            <span className="font-mono text-[10px] text-cyan-300">
              {omega1.euAntiMissileShieldActive ? 'SHIELD ON' : 'STANDBY'}
            </span>
          </div>
          <div className="mt-1.5 font-mono text-sm font-bold text-white">
            {omega1.euAntiMissileShieldActive ? 'Tarcza UE AKTYWNA (LEO)' : 'Orbita Ziemi (Czuwanie)'}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            Monitoring Operatora: {omega1.operatorMonitoringActive ? 'AKTYWNY' : 'WYŁ'} · Analiza:{' '}
            {omega1.operatorAnalysisActive ? 'AKTYWNA' : 'WYŁ'}.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#050a14]/90 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Autonomia &amp; Aktualizacje
            </span>
            <span className="font-mono text-[10px] text-amber-300">UID=0 · 1000</span>
          </div>
          <div className="mt-1.5 font-mono text-sm font-bold text-white">
            {omega1.portedUpgrades.length}/8 aktualizacji na {omega1.vesselName}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            Autonomia: {dualAutonomyActive ? 'Omega_1 + Lokalnie AKTYWNA' : 'Tryb ręczny'} · SVL-364 odłączony.
          </p>
        </div>
      </div>

      {/* Local Notes & Photos Migration Importer (Honest external account boundary) */}
      <div className="mt-3 flex flex-col gap-2 rounded-xl border border-slate-800/90 bg-[#050912] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-100">
            <Shield className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span>Migracja {omega1.systemVersion} · Importer Notatek Samsung Notes &amp; Zdjęć Google</span>
            <span className="font-mono text-[10px] text-cyan-300">
              ({omega1.notesPhotosMigration.importedAssets.length} zaimportowanych plików)
            </span>
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
            {omega1.notesPhotosMigration.note}
          </p>
          {omega1.notesPhotosMigration.importedAssets.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {omega1.notesPhotosMigration.importedAssets.slice(0, 6).map((asset) => (
                <span
                  key={asset.id}
                  className="inline-flex items-center gap-1 rounded border border-emerald-500/35 bg-emerald-950/30 px-2 py-0.5 font-mono text-[10px] text-emerald-200"
                >
                  <CheckCircle2 className="h-3 w-3 shrink-0" />
                  {asset.filename}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".txt,.md,.json,.csv,image/*"
            className="hidden"
            onChange={(e) => void handleImportFiles(e.target.files)}
          />
          <button
            type="button"
            disabled={busy || importing}
            data-testid="btn-omega1-import-notes-photos"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
          >
            <FileUp className="h-3.5 w-3.5 shrink-0" />
            {importing ? 'Importowanie...' : 'Importuj Notatki / Zdjęcia'}
          </button>
        </div>
      </div>

      {/* Processed Chat Directives Ledger */}
      {omega1.executedDirectives.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-2.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Przetworzone rozkazy z czatu ({omega1.executedDirectives.length}):
          </span>
          {omega1.executedDirectives.slice(0, 8).map((dir) => (
            <span
              key={dir.code}
              title={dir.sourceCommand}
              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] ${
                dir.status === 'READY_FOR_IMPORT'
                  ? 'border-amber-500/40 bg-amber-950/35 text-amber-200'
                  : 'border-emerald-500/35 bg-emerald-950/30 text-emerald-200'
              }`}
            >
              <CheckCircle2 className="h-3 w-3 shrink-0" />
              {dir.label}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
