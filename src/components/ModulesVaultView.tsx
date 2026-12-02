import {
  Coins,
  LayoutGrid,
  Layers,
  Play,
  Power,
  Receipt,
  RefreshCw,
  RotateCcw,
  Search,
  Table2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { UI_DESIGN_PRESETS, type GlobalUiDesignPatch } from '../core/globalDesignSync';
import type {
  EnterpriseModule,
  GlobalUiDensity,
  GlobalUiModuleLayout,
  GlobalUiThemePresetId,
  OmegaSystemState,
} from '../core/types';

interface ModulesVaultViewProps {
  state: OmegaSystemState;
  busy: boolean;
  onRunModuleAction: (moduleId: string, action: string) => Promise<void>;
  onManageModule?: (
    moduleId: string,
    operation: 'toggle_status' | 'restart' | 'rebuild_all_visual' | 'activate_all'
  ) => Promise<void>;
  onUpdateUiDesign?: (patch: GlobalUiDesignPatch) => Promise<void>;
}

const CATEGORIES: Array<'Wszystkie' | EnterpriseModule['category']> = [
  'Wszystkie',
  'Kernel & PSO',
  'Hybrid Linux & GCE VM',
  'Mandiant & Sovereign Security',
  'AI & LLM',
  'Google Cloud Security & Net',
  'OpenAI Enterprise',
  'Exo-Biosphere',
];

const THEME_PRESET_ORDER: GlobalUiThemePresetId[] = [
  'cyber_emerald',
  'tactical_amber',
  'quantum_cobalt',
  'obsidian_mono',
  'clinical_light',
];

export function ModulesVaultView({
  state,
  busy,
  onRunModuleAction,
  onManageModule,
  onUpdateUiDesign,
}: ModulesVaultViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Wszystkie' | EnterpriseModule['category']>('Wszystkie');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'STANDBY'>('ALL');
  const [localViewMode, setLocalViewMode] = useState<GlobalUiModuleLayout | null>(null);

  const design = state.uiDesign;
  const viewMode: GlobalUiModuleLayout = localViewMode ?? design?.moduleLayout ?? 'grid';
  const isLight = Boolean(design?.isLight);

  const activeCount = useMemo(
    () => state.modules.filter((m) => m.status === 'ACTIVE').length,
    [state.modules]
  );
  const standbyCount = state.modules.length - activeCount;

  const totalAllocatedBudget = useMemo(
    () => state.modules.reduce((acc, m) => acc + m.allocatedBudgetUsd, 0),
    [state.modules]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Wszystkie: state.modules.length };
    for (const m of state.modules) {
      counts[m.category] = (counts[m.category] || 0) + 1;
    }
    return counts;
  }, [state.modules]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.modules.filter((m) => {
      if (selectedCategory !== 'Wszystkie' && m.category !== selectedCategory) return false;
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.serviceId.toLowerCase().includes(q) ||
        m.channelId.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.models.some((model) => model.toLowerCase().includes(q))
      );
    });
  }, [state.modules, selectedCategory, statusFilter, searchQuery]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<string, EnterpriseModule[]>();
    for (const mod of filtered) {
      const list = map.get(mod.category) || [];
      list.push(mod);
      map.set(mod.category, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const handleSetViewMode = async (mode: GlobalUiModuleLayout) => {
    setLocalViewMode(mode);
    if (onUpdateUiDesign) {
      await onUpdateUiDesign({
        moduleLayout: mode,
        summary: `Widok modułów → ${mode === 'grid' ? 'Siatka kart' : mode === 'table' ? 'Tabela wysokiej gęstości' : 'Mapa kategorii'}`,
      });
    }
  };

  const handleSetTheme = async (themePreset: GlobalUiThemePresetId) => {
    if (!onUpdateUiDesign) return;
    await onUpdateUiDesign({
      themePreset,
      summary: `Motyw GUI → ${UI_DESIGN_PRESETS[themePreset].label}`,
    });
  };

  const handleSetDensity = async (density: GlobalUiDensity) => {
    if (!onUpdateUiDesign) return;
    await onUpdateUiDesign({
      density,
      summary: `Gęstość GUI → ${density}`,
    });
  };

  const surfaceCls = isLight
    ? 'border-slate-300 bg-white text-slate-900'
    : 'border-[color:var(--omega-border)] bg-[color:var(--omega-surface)] text-[color:var(--omega-text)]';
  const mutedTextCls = isLight ? 'text-slate-600' : 'text-[color:var(--omega-muted)]';
  const subSurfaceCls = isLight
    ? 'border-slate-200 bg-slate-50 text-slate-900'
    : 'border-[color:var(--omega-border)] bg-[color:var(--omega-surface-elevated)] text-[color:var(--omega-text)]';

  return (
    <div className="space-y-6">
      {/* 1. Primary Operational KPI Telemetry Strip */}
      <section aria-label="Podsumowanie 40 modułów" className={`rounded-xl border p-5 ${surfaceCls}`}>
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[color:var(--omega-border)] pb-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-xl font-bold tracking-tight">
              Architektura Modułów Operacyjnych
            </h2>
            <p className={`mt-1 text-sm leading-relaxed ${mutedTextCls}`}>
              Przebudowana konsola zarządzania wszystkimi {state.modules.length} usługami {design?.brandTitle || 'Omega_OS'} z globalną synchronizacją na żywo (Czat ↔ GUI ↔ Usługi).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onManageModule && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onManageModule('all', 'rebuild_all_visual')}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50"
                style={{
                  borderColor: 'var(--omega-accent-2)',
                  color: isLight ? '#0369a1' : 'var(--omega-accent-2)',
                  backgroundColor: isLight ? 'rgba(2, 132, 199, 0.08)' : 'rgba(6, 182, 212, 0.1)',
                }}
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                Przebuduj moduły
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => onRunModuleAction('all', 'topup_all_1000')}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{
                backgroundColor: 'var(--omega-accent)',
                color: design?.themePreset === 'obsidian_mono' ? '#090d14' : '#ffffff',
              }}
            >
              <Coins className="h-3.5 w-3.5 shrink-0" />
              Doładuj +$1,000/moduł
            </button>
          </div>
        </div>

        {/* 4-Column Tabular Metrics */}
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className={`rounded-lg border p-3.5 ${subSurfaceCls}`}>
            <div className={`text-xs font-medium ${mutedTextCls}`}>Aktywne usługi</div>
            <div className="mt-1.5 flex items-baseline gap-1.5 font-mono text-2xl font-bold tabular-nums">
              <span style={{ color: 'var(--omega-accent)' }}>{activeCount}</span>
              <span className={`text-xs font-normal ${mutedTextCls}`}>/ {state.modules.length}</span>
            </div>
            <div className={`mt-1 text-xs ${mutedTextCls}`}>
              {standbyCount === 0 ? '● Wszystkie nominalne' : `▲ ${standbyCount} wstrzymane`}
            </div>
          </div>

          <div className={`rounded-lg border p-3.5 ${subSurfaceCls}`}>
            <div className={`text-xs font-medium ${mutedTextCls}`}>Budżet PSO Treasury</div>
            <div className="mt-1.5 flex items-baseline gap-1.5 font-mono text-2xl font-bold tabular-nums">
              <span>${(state.wallet.psoTreasuryUsd / 1_000_000).toFixed(2)}M</span>
              <span className={`text-xs font-normal ${mutedTextCls}`}>USD</span>
            </div>
            <div className={`mt-1 font-mono text-xs tabular-nums ${mutedTextCls}`}>
              Alokacja: ${totalAllocatedBudget.toLocaleString('en-US', { maximumFractionDigits: 0 })} USD
            </div>
          </div>

          <div className={`rounded-lg border p-3.5 ${subSurfaceCls}`}>
            <div className={`text-xs font-medium ${mutedTextCls}`}>Saldo Vault modułów</div>
            <div className="mt-1.5 flex items-baseline gap-1.5 font-mono text-2xl font-bold tabular-nums">
              <span style={{ color: 'var(--omega-accent-2)' }}>
                ${state.wallet.moduleVaultBalanceUsd.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
              <span className={`text-xs font-normal ${mutedTextCls}`}>USD</span>
            </div>
            <div className={`mt-1 text-xs ${mutedTextCls}`}>
              Średnio ${(totalAllocatedBudget / Math.max(1, state.modules.length)).toLocaleString('en-US', { maximumFractionDigits: 0 })} / moduł
            </div>
          </div>

          <div className={`rounded-lg border p-3.5 ${subSurfaceCls}`}>
            <div className={`text-xs font-medium ${mutedTextCls}`}>Globalna Synchronizacja</div>
            <div className="mt-1.5 flex items-baseline gap-1.5 font-mono text-2xl font-bold tabular-nums">
              <span>rev #{state.revision}</span>
              <span className={`text-xs font-normal ${mutedTextCls}`}>SSE</span>
            </div>
            <div className={`mt-1 truncate text-xs ${mutedTextCls}`} title={design?.lastDesignChangeSummary}>
              {design?.modulesVisualVersion || 'v10.4-CYBER-MINIMALISM'}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Live Global Design & Filtering Workbench Bar */}
      <section aria-label="Sterowanie wyglądem i filtrami modułów" className={`rounded-xl border p-4 ${surfaceCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative min-w-0 w-full flex-1 sm:min-w-[240px] sm:max-w-md">
            <Search className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${mutedTextCls}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Szukaj po nazwie modułu, kanale (CH-01) lub modelu..."
              className={`w-full rounded-lg border py-2 pl-9 pr-3 text-base outline-none transition-colors focus:border-[color:var(--omega-accent-2)] sm:text-xs ${subSurfaceCls}`}
            />
          </div>

          {/* Live Theme Preset Switcher (Global SSE Sync) */}
          {onUpdateUiDesign && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`mr-1 text-xs font-medium ${mutedTextCls}`}>Motyw GUI:</span>
              {THEME_PRESET_ORDER.map((presetId) => {
                const preset = UI_DESIGN_PRESETS[presetId];
                const active = design?.themePreset === presetId;
                return (
                  <button
                    key={presetId}
                    type="button"
                    disabled={busy}
                    onClick={() => handleSetTheme(presetId)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[color:var(--omega-accent)] font-semibold'
                        : 'border-[color:var(--omega-border)] opacity-75 hover:opacity-100'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: isLight ? 'rgba(5,150,105,0.1)' : 'rgba(16,185,129,0.14)',
                            color: isLight ? '#0f172a' : '#f8fafc',
                          }
                        : undefined
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-sm border border-black/20"
                      style={{ backgroundColor: preset.accentPrimary }}
                    />
                    {preset.shortLabel}
                  </button>
                );
              })}
            </div>
          )}

          {/* Density + View Mode Segmented Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {onUpdateUiDesign && (
              <div className={`inline-flex items-center rounded-lg border p-0.5 ${subSurfaceCls}`}>
                {(['comfortable', 'compact'] as GlobalUiDensity[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleSetDensity(d)}
                    className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      design?.density === d
                        ? 'bg-[color:var(--omega-accent-2)] text-slate-950 font-semibold'
                        : mutedTextCls
                    }`}
                  >
                    {d === 'comfortable' ? 'Komfort' : 'Kompakt'}
                  </button>
                ))}
              </div>
            )}

            <div className={`inline-flex items-center rounded-lg border p-0.5 ${subSurfaceCls}`} role="tablist" aria-label="Tryb widoku modułów">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'grid'}
                onClick={() => handleSetViewMode('grid')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[color:var(--omega-accent)] text-slate-950 font-semibold'
                    : mutedTextCls
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Siatka
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'table'}
                onClick={() => handleSetViewMode('table')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[color:var(--omega-accent)] text-slate-950 font-semibold'
                    : mutedTextCls
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                Tabela
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'grouped'}
                onClick={() => handleSetViewMode('grouped')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'grouped'
                    ? 'bg-[color:var(--omega-accent)] text-slate-950 font-semibold'
                    : mutedTextCls
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Kategorie
              </button>
            </div>
          </div>
        </div>

        {/* Category & Status Filter Row */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--omega-border)] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[color:var(--omega-accent-2)] font-semibold'
                      : `border-transparent hover:border-[color:var(--omega-border)] ${mutedTextCls}`
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: isLight ? 'rgba(2, 132, 199, 0.1)' : 'rgba(6, 182, 212, 0.14)',
                          color: isLight ? '#0369a1' : 'var(--omega-accent-2)',
                        }
                      : undefined
                  }
                >
                  {cat}{' '}
                  <span className="ml-1 font-mono text-[11px] opacity-70 tabular-nums">
                    {categoryCounts[cat] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs">
            {(['ALL', 'ACTIVE', 'STANDBY'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? 'border border-[color:var(--omega-border)] font-semibold'
                    : `${mutedTextCls} hover:opacity-100`
                }`}
              >
                {st === 'ALL' ? `Wszystkie (${filtered.length})` : st === 'ACTIVE' ? `Aktywne (${activeCount})` : `Wstrzymane (${standbyCount})`}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Empty State */}
      {filtered.length === 0 && (
        <div className={`rounded-xl border p-10 text-center ${surfaceCls}`}>
          <p className="text-sm font-semibold">Brak modułów pasujących do bieżących filtrów</p>
          <p className={`mt-1 text-xs ${mutedTextCls}`}>
            Wyczyść zapytanie wyszukiwania lub zmień kategorię, aby wyświetlić pełną macierz {state.modules.length} usług.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('Wszystkie');
              setStatusFilter('ALL');
            }}
            className="mt-4 rounded-lg border border-[color:var(--omega-accent-2)] px-4 py-2 text-xs font-semibold"
            style={{ color: 'var(--omega-accent-2)' }}
          >
            Resetuj filtry
          </button>
        </div>
      )}

      {/* 4A. VIEW MODE: GRID (Rebuilt Clean Technical Cards — Zero Pill Clutter) */}
      {filtered.length > 0 && viewMode === 'grid' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((mod) => {
            const isActive = mod.status === 'ACTIVE';
            const allocationRatio = Math.min(100, Math.max(12, Math.round((mod.allocatedBudgetUsd / 2000) * 100)));
            return (
              <article
                key={mod.serviceId}
                className={`omega-density-pad flex flex-col justify-between rounded-xl border p-4 transition-colors hover:border-[color:var(--omega-accent-2)] ${surfaceCls}`}
              >
                <div>
                  {/* Unboxed Typographic Metadata Line (Zero-Pill Rule) */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className={`flex items-center gap-1.5 font-mono tabular-nums ${mutedTextCls}`}>
                      <span style={{ color: 'var(--omega-accent-2)' }}>#{String(mod.index).padStart(2, '0')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{mod.channelId}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[140px]">{mod.category}</span>
                    </div>
                    <span
                      className={`whitespace-nowrap font-mono text-[11px] font-semibold ${
                        isActive ? 'text-emerald-500' : 'text-amber-500'
                      }`}
                    >
                      {isActive ? '● Aktywny' : '▲ Wstrzymany'}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-base font-semibold leading-snug">
                    {mod.name}
                  </h3>
                  <p className={`mt-1.5 text-xs leading-relaxed ${mutedTextCls}`}>
                    {mod.description}
                  </p>

                  {/* Unboxed Model Spec Line */}
                  <div className={`mt-3 border-t border-[color:var(--omega-border)] pt-2.5 font-mono text-[11px] ${mutedTextCls}`}>
                    {mod.models.slice(0, 3).join(' · ')}
                  </div>
                </div>

                {/* Budget Meter + Real Service Controls */}
                <div className="mt-4 space-y-3 border-t border-[color:var(--omega-border)] pt-3">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className={mutedTextCls}>Alokacja operacyjna</span>
                      <span className="font-mono font-semibold tabular-nums" style={{ color: 'var(--omega-accent)' }}>
                        ${mod.allocatedBudgetUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/40">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${allocationRatio}%`,
                          backgroundColor: isActive ? 'var(--omega-accent)' : '#f59e0b',
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onRunModuleAction(mod.serviceId, 'activate_probe')}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
                      style={{
                        borderColor: 'var(--omega-accent-2)',
                        color: isLight ? '#0369a1' : 'var(--omega-accent-2)',
                      }}
                    >
                      <Play className="h-3 w-3 shrink-0" />
                      Test
                    </button>

                    <div className="flex items-center gap-1.5">
                      {onManageModule && (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onManageModule(mod.serviceId, 'restart')}
                            title="Zrestartuj i zoptymalizuj moduł"
                            className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[color:var(--omega-border)] px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[color:var(--omega-accent-2)] disabled:opacity-50 ${mutedTextCls}`}
                          >
                            <RotateCcw className="h-3 w-3 shrink-0" />
                            Restart
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onManageModule(mod.serviceId, 'toggle_status')}
                            className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                              isActive
                                ? 'border-[color:var(--omega-border)] text-amber-500 hover:border-amber-500/50'
                                : 'border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10'
                            }`}
                          >
                            <Power className="h-3 w-3 shrink-0" />
                            {isActive ? 'Wstrzymaj' : 'Aktywuj'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 4B. VIEW MODE: HIGH-DENSITY DATA TABLE */}
      {filtered.length > 0 && viewMode === 'table' && (
        <div className={`overflow-hidden rounded-xl border ${surfaceCls}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={`border-b border-[color:var(--omega-border)] font-mono text-[11px] ${mutedTextCls}`}>
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Moduł & Usługa</th>
                  <th className="px-4 py-3">Kategoria</th>
                  <th className="px-4 py-3">Silniki / Modele</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Alokacja USD</th>
                  <th className="px-4 py-3 text-right">Sterowanie</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--omega-border)]">
                {filtered.map((mod) => {
                  const isActive = mod.status === 'ACTIVE';
                  return (
                    <tr key={mod.serviceId} className="transition-colors hover:bg-slate-500/5">
                      <td className="px-4 py-2.5 font-mono tabular-nums" style={{ color: 'var(--omega-accent-2)' }}>
                        {String(mod.index).padStart(2, '0')} · {mod.channelId}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="font-semibold">{mod.name}</div>
                        <div className={`max-w-xs truncate text-[11px] ${mutedTextCls}`}>{mod.serviceId}</div>
                      </td>
                      <td className={`px-4 py-2.5 whitespace-nowrap ${mutedTextCls}`}>{mod.category}</td>
                      <td className={`px-4 py-2.5 font-mono text-[11px] ${mutedTextCls}`}>
                        {mod.models.slice(0, 2).join(' · ')}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap font-mono text-[11px] font-semibold">
                        <span className={isActive ? 'text-emerald-500' : 'text-amber-500'}>
                          {isActive ? '● Aktywny' : '▲ Wstrzymany'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums" style={{ color: 'var(--omega-accent)' }}>
                        ${mod.allocatedBudgetUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onRunModuleAction(mod.serviceId, 'activate_probe')}
                            className="rounded border border-[color:var(--omega-border)] px-2 py-1 text-[11px] font-medium hover:border-[color:var(--omega-accent-2)] disabled:opacity-50"
                          >
                            Test
                          </button>
                          {onManageModule && (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onManageModule(mod.serviceId, 'restart')}
                                className="rounded border border-[color:var(--omega-border)] px-2 py-1 text-[11px] font-medium hover:border-[color:var(--omega-accent-2)] disabled:opacity-50"
                              >
                                Restart
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onManageModule(mod.serviceId, 'toggle_status')}
                                className={`rounded border px-2 py-1 text-[11px] font-medium disabled:opacity-50 ${
                                  isActive
                                    ? 'border-[color:var(--omega-border)] text-amber-500'
                                    : 'border-emerald-500/40 text-emerald-500'
                                }`}
                              >
                                {isActive ? 'Wstrzymaj' : 'Aktywuj'}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4C. VIEW MODE: ARCHITECTURAL CATEGORY GROUPS */}
      {filtered.length > 0 && viewMode === 'grouped' && (
        <div className="space-y-4">
          {groupedByCategory.map(([categoryName, mods]) => {
            const catActive = mods.filter((m) => m.status === 'ACTIVE').length;
            const catBudget = mods.reduce((sum, m) => sum + m.allocatedBudgetUsd, 0);
            return (
              <section key={categoryName} className={`rounded-xl border p-4 ${surfaceCls}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[color:var(--omega-border)] pb-3">
                  <div>
                    <h3 className="font-display text-sm font-bold">{categoryName}</h3>
                    <div className={`mt-0.5 font-mono text-xs tabular-nums ${mutedTextCls}`}>
                      {catActive}/{mods.length} aktywnych · Alokacja ${catBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                    </div>
                  </div>
                  <div className="h-1.5 w-36 overflow-hidden rounded-full bg-slate-800/40">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.round((catActive / Math.max(1, mods.length)) * 100)}%`,
                        backgroundColor: 'var(--omega-accent)',
                      }}
                    />
                  </div>
                </div>
                <div className="mt-3 divide-y divide-[color:var(--omega-border)]">
                  {mods.map((mod) => {
                    const isActive = mod.status === 'ACTIVE';
                    return (
                      <div key={mod.serviceId} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono tabular-nums" style={{ color: 'var(--omega-accent-2)' }}>
                              #{String(mod.index).padStart(2, '0')} · {mod.channelId}
                            </span>
                            <span className="font-semibold">{mod.name}</span>
                            <span className={`font-mono text-[11px] ${isActive ? 'text-emerald-500' : 'text-amber-500'}`}>
                              {isActive ? '● Aktywny' : '▲ Wstrzymany'}
                            </span>
                          </div>
                          <div className={`mt-0.5 text-xs ${mutedTextCls}`}>{mod.description}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold tabular-nums" style={{ color: 'var(--omega-accent)' }}>
                            ${mod.allocatedBudgetUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                          </span>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onRunModuleAction(mod.serviceId, 'activate_probe')}
                            className="rounded-md border border-[color:var(--omega-border)] px-2.5 py-1 text-xs font-medium hover:border-[color:var(--omega-accent-2)]"
                          >
                            Test
                          </button>
                          {onManageModule && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => onManageModule(mod.serviceId, 'toggle_status')}
                              className="rounded-md border border-[color:var(--omega-border)] px-2.5 py-1 text-xs font-medium hover:border-[color:var(--omega-accent)]"
                            >
                              {isActive ? 'Wstrzymaj' : 'Aktywuj'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* 5. Live Operations Ledger */}
      <section aria-label="Księga operacji modułów" className={`rounded-xl border p-4 ${surfaceCls}`}>
        <div className="flex items-center justify-between gap-2 border-b border-[color:var(--omega-border)] pb-3">
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold">
            <Receipt className="h-4 w-4" style={{ color: 'var(--omega-accent-2)' }} />
            Księga Operacji Modułów i Synchronizacji
          </h3>
          <span className={`font-mono text-xs tabular-nums ${mutedTextCls}`}>
            Ostatnie {Math.min(12, state.ledger.length)} zdarzeń
          </span>
        </div>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className={`border-b border-[color:var(--omega-border)] font-mono text-[11px] ${mutedTextCls}`}>
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Usługa</th>
                <th className="px-3 py-2">Operacja</th>
                <th className="px-3 py-2">Podsumowanie</th>
                <th className="px-3 py-2 text-right">Saldo po</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[color:var(--omega-border)]">
              {state.ledger.slice(0, 12).map((entry) => (
                <tr key={entry.entryId}>
                  <td className={`px-3 py-2 font-mono tabular-nums ${mutedTextCls}`}>{entry.entryId}</td>
                  <td className="px-3 py-2 font-mono" style={{ color: 'var(--omega-accent-2)' }}>{entry.serviceId}</td>
                  <td className={`px-3 py-2 font-mono ${mutedTextCls}`}>{entry.operation}</td>
                  <td className="px-3 py-2">{entry.summary}</td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums" style={{ color: 'var(--omega-accent)' }}>
                    ${entry.balanceAfterUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
