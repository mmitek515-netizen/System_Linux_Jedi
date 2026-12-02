import { Database, Layers, RefreshCw, ShieldCheck, Table2, Terminal } from 'lucide-react';
import { useState } from 'react';
import type { Delta9ProjectState, Delta9QueryKey, Delta9QueryResult } from '../core/types';

interface Delta9ProjectCardProps {
  delta9: Delta9ProjectState;
  busy: boolean;
  onSyncDelta9?: (postToChat?: boolean) => Promise<void>;
  onMigrateDelta9?: () => Promise<void>;
  onQueryDelta9?: (queryKey: Delta9QueryKey) => Promise<Delta9QueryResult | null>;
  onAskAiAboutDelta9?: (prompt: string) => Promise<void>;
}

const QUERY_TABS: Array<{ key: Delta9QueryKey; label: string }> = [
  { key: 'persistence_integrity', label: 'Tablice' },
  { key: 'ai_registry', label: 'Rejestr AI' },
  { key: 'fleet_summary', label: 'Flota' },
  { key: 'chat_projects', label: 'Projekty' },
];

export function Delta9ProjectCard({
  delta9,
  busy,
  onSyncDelta9,
  onMigrateDelta9,
  onQueryDelta9,
  onAskAiAboutDelta9,
}: Delta9ProjectCardProps) {
  const [syncing, setSyncing] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [queryOpen, setQueryOpen] = useState(false);
  const [activeQueryKey, setActiveQueryKey] = useState<Delta9QueryKey>('persistence_integrity');
  const [queryResult, setQueryResult] = useState<Delta9QueryResult | null>(null);
  const [loadingQuery, setLoadingQuery] = useState(false);

  const totalRows = delta9.tables.reduce((sum, t) => sum + t.rowCount, 0);

  const handleRunQuery = async (key: Delta9QueryKey) => {
    setActiveQueryKey(key);
    setQueryOpen(true);
    if (!onQueryDelta9) return;
    setLoadingQuery(true);
    try {
      const res = await onQueryDelta9(key);
      if (res) setQueryResult(res);
    } finally {
      setLoadingQuery(false);
    }
  };

  const handleSyncClick = async () => {
    if (!onSyncDelta9) return;
    setSyncing(true);
    try {
      await onSyncDelta9(true);
    } finally {
      setSyncing(false);
    }
  };

  const handleMigrateClick = async () => {
    if (!onMigrateDelta9) return;
    setMigrating(true);
    try {
      await onMigrateDelta9();
    } finally {
      setMigrating(false);
    }
  };

  return (
    <div
      data-testid="delta9-project-card"
      className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-cyan-500/40 bg-gradient-to-b from-[#0b1526] to-[#0a0f1c] p-3.5 shadow-lg shadow-cyan-950/25 sm:p-4"
    >
      <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Database className="h-4 w-4 shrink-0 text-cyan-400" />
            <h3 className="font-display text-sm font-semibold text-white">Projekt Delta-9</h3>
            <span className="rounded border border-emerald-500/50 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
              {delta9.status}
            </span>
          </div>
          <div className="mt-0.5 break-all font-mono text-[10px] text-cyan-300">
            {delta9.codeName} · {delta9.schemaVersion}
          </div>
        </div>
        <span className="shrink-0 rounded border border-cyan-500/40 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-cyan-200">
          {delta9.integrityPct}% OK
        </span>
      </div>

      {/* Assigned DBA + Encryption + Persistence Snapshot */}
      <div className="mt-2.5 space-y-1.5 rounded-xl border border-slate-800/90 bg-slate-950/75 p-2.5 font-mono text-[10px]">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <span className="shrink-0 text-slate-400">Administrator DB:</span>
          <span className="min-w-0 truncate text-right font-semibold text-cyan-200">{delta9.assignedAiName}</span>
        </div>
        <div className="flex min-w-0 items-center justify-between gap-2">
          <span className="shrink-0 text-slate-400">Szyfrowanie:</span>
          <span className="flex min-w-0 items-center gap-1 truncate text-emerald-300">
            <ShieldCheck className="h-3 w-3 shrink-0" />
            <span className="truncate">AES-256 + ML-KEM-1024</span>
          </span>
        </div>
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
          <span className="shrink-0 text-slate-400">Migawka / Rekordy:</span>
          <span className="min-w-0 text-right text-slate-200">
            {delta9.persistenceFileSizeKb > 0 ? `${delta9.persistenceFileSizeKb.toFixed(1)} KB` : 'Ring-0 WAL'} ·{' '}
            {totalRows} rek. · {delta9.migrations.length} migr.
          </span>
        </div>
        <div className="flex min-w-0 items-center justify-between gap-2">
          <span className="shrink-0 text-slate-400">SHA-256:</span>
          <span className="min-w-0 truncate text-cyan-300/90">{delta9.snapshotSha256.slice(0, 18)}</span>
        </div>
        {delta9.backdoorShieldStatus && (
          <div className="flex min-w-0 items-center justify-between gap-2">
            <span className="shrink-0 text-slate-400">Anti-Backdoor:</span>
            <span className="min-w-0 truncate text-right font-semibold text-emerald-300">{delta9.backdoorShieldStatus}</span>
          </div>
        )}
      </div>

      {/* 3 Subsystems */}
      <div className="mt-2.5 space-y-1">
        {delta9.subsystems.map((sub) => (
          <div
            key={sub.id}
            data-testid={`delta9-subsystem-${sub.id}`}
            className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-2.5 py-1.5"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate font-mono text-[10px] font-semibold text-slate-200">{sub.id}</div>
              <div className="truncate text-[10px] text-slate-400">{sub.detail}</div>
            </div>
            <span className="shrink-0 rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-300">
              {sub.status}
            </span>
          </div>
        ))}
      </div>

      {/* Live Analytical Tables Summary */}
      <div className="mt-2.5">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-slate-400">
          <span className="flex items-center gap-1">
            <Table2 className="h-3 w-3 shrink-0 text-cyan-400" />
            Tablice Analityczne ({delta9.tables.length})
          </span>
          <button
            type="button"
            onClick={() => {
              if (!queryOpen) {
                void handleRunQuery(activeQueryKey);
              } else {
                setQueryOpen(false);
              }
            }}
            data-testid="btn-delta9-toggle-query"
            className="text-cyan-300 hover:text-cyan-200"
          >
            {queryOpen ? 'Ukryj podgląd ▲' : 'Podgląd zapytań ▼'}
          </button>
        </div>
        <div className="grid grid-cols-1 gap-1">
          {delta9.tables.map((t) => (
            <div
              key={t.tableName}
              className="flex min-w-0 items-center justify-between gap-2 rounded border border-slate-800/70 bg-slate-900/50 px-2 py-1 font-mono text-[10px]"
            >
              <span className="min-w-0 truncate text-slate-300">{t.tableName}</span>
              <span className="shrink-0 font-semibold text-cyan-300">{t.rowCount}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stored Delta-9 Configuration & Anti-Backdoor Manual */}
      {Array.isArray(delta9.parameterInstructions) && delta9.parameterInstructions.length > 0 && (
        <div
          data-testid="delta9-parameter-instructions"
          className="mt-2.5 rounded-xl border border-emerald-500/35 bg-slate-950/75 p-2.5"
        >
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] font-semibold text-emerald-300">
            <span>Instrukcja Parametrów &amp; Anti-Backdoor ({delta9.parameterInstructions.length})</span>
            <span className="max-w-full truncate rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[8px] text-emerald-200">
              delta9_parameter_instructions
            </span>
          </div>
          <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
            {delta9.parameterInstructions.map((inst) => (
              <div
                key={inst.paramKey}
                className="rounded-lg border border-slate-800/80 bg-slate-900/70 px-2 py-1.5 font-mono text-[9px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="break-all font-bold text-cyan-200">{inst.paramKey}</span>
                  <span className="break-all text-emerald-300">{inst.recommendedValue}</span>
                </div>
                <div className="mt-0.5 break-words text-[9px] text-slate-400">{inst.instructionPl}</div>
                <div className="mt-0.5 break-words text-[8px] text-amber-300/90">{inst.securityRule}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expandable Live Query Drawer */}
      {queryOpen && (
        <div
          data-testid="delta9-query-drawer"
          className="mt-2.5 rounded-xl border border-cyan-500/30 bg-slate-950/90 p-2.5"
        >
          <div className="flex flex-wrap gap-1">
            {QUERY_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                disabled={loadingQuery}
                onClick={() => void handleRunQuery(tab.key)}
                className={`rounded border px-2 py-0.5 font-mono text-[9px] font-semibold transition-colors ${
                  activeQueryKey === tab.key
                    ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-100'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {loadingQuery ? (
            <div className="mt-2 font-mono text-[10px] text-cyan-300">Wykonywanie zapytania Delta-9...</div>
          ) : queryResult ? (
            <div className="mt-2 space-y-1.5">
              <div className="font-mono text-[9px] text-slate-400">
                {queryResult.title} ({queryResult.rowCount} wierszy)
              </div>
              <div className="max-h-40 overflow-auto rounded border border-slate-800">
                <table className="w-full border-collapse text-left font-mono text-[9px]">
                  <thead className="sticky top-0 bg-slate-900 text-cyan-300">
                    <tr>
                      {queryResult.columns.slice(0, 4).map((col) => (
                        <th key={col} className="border-b border-slate-800 px-1.5 py-1 font-semibold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {queryResult.rows.slice(0, 8).map((row, idx) => (
                      <tr key={idx} className="border-b border-slate-800/60 text-slate-300">
                        {queryResult.columns.slice(0, 4).map((col) => (
                          <td key={col} className="max-w-[90px] truncate px-1.5 py-1">
                            {String(row[col] ?? '—')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {onSyncDelta9 && (
          <button
            type="button"
            disabled={busy || syncing}
            data-testid="btn-delta9-sync"
            onClick={() => void handleSyncClick()}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-2 py-1.5 font-mono text-[10px] font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Synchronizacja...' : 'Synchronizuj'}
          </button>
        )}
        {onMigrateDelta9 && (
          <button
            type="button"
            disabled={busy || migrating}
            data-testid="btn-delta9-migrate"
            onClick={() => void handleMigrateClick()}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2 py-1.5 font-mono text-[10px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
          >
            <Layers className="h-3 w-3" />
            {migrating ? '...' : 'Migracja'}
          </button>
        )}
        {onAskAiAboutDelta9 && (
          <button
            type="button"
            disabled={busy}
            data-testid="btn-delta9-ask-ai"
            onClick={() =>
              void onAskAiAboutDelta9(
                `Zraportuj aktualny stan projektu PROJECT-DELTA-9-DB (${delta9.schemaVersion}), tablic analitycznych oraz konta ROOT ai-root.`
              )
            }
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 font-mono text-[10px] font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200 disabled:opacity-50"
          >
            <Terminal className="h-3 w-3" />
            Raport AI
          </button>
        )}
      </div>
    </div>
  );
}
