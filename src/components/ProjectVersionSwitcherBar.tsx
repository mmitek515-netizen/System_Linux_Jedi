import { CheckCircle2, Layers, Monitor, Rocket, Server, ShieldCheck, Sparkles } from 'lucide-react';
import {
  buildProjectVersionsStatusList,
  getDefaultActiveProjectVersionId,
  resolveProjectVersionById,
  type ProjectVersionId,
} from '../core/projectVersions';
import type { OmegaSystemState } from '../core/types';

interface ProjectVersionSwitcherBarProps {
  state: OmegaSystemState;
  switching?: boolean;
  onSelectVersion?: (versionId: ProjectVersionId) => Promise<void>;
  onOpenFleetTab?: () => void;
  onOpenOmega1Bridge?: () => void;
  onOpenRemoteDesktop?: () => void;
  onOpenProjectsModal?: () => void;
}

export function ProjectVersionSwitcherBar({
  state,
  switching = false,
  onSelectVersion,
  onOpenFleetTab,
  onOpenOmega1Bridge,
  onOpenRemoteDesktop,
  onOpenProjectsModal,
}: ProjectVersionSwitcherBarProps) {
  const activeVersionId = getDefaultActiveProjectVersionId(state);
  const activeDescriptor = resolveProjectVersionById(activeVersionId);
  const versions = buildProjectVersionsStatusList(state);

  const handleOpenPrimaryModule = () => {
    if (activeDescriptor.primaryTab === 'remote_link' && onOpenRemoteDesktop) {
      onOpenRemoteDesktop();
      return;
    }
    if (activeDescriptor.primaryTab === 'space_fleet' && onOpenFleetTab) {
      onOpenFleetTab();
      return;
    }
    if (activeDescriptor.primaryTab === 'omega1_bridge' && onOpenOmega1Bridge) {
      onOpenOmega1Bridge();
      return;
    }
    if (onOpenProjectsModal) {
      onOpenProjectsModal();
    }
  };

  return (
    <section
      data-testid="project-version-switcher-bar"
      aria-label="Przełącznik wdrożonych wersji projektu"
      className="rounded-xl border border-white/[0.09] bg-[var(--omega-surface)] p-3.5 sm:p-4 transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/[0.07] pb-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
            <Layers className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                Wdrożone Wersje Projektu ({versions.length})
              </span>
              <span
                data-testid="active-project-version-tag"
                className="rounded border border-cyan-400/40 bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200"
              >
                AKTYWNA: {activeDescriptor.shortTag}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-slate-400">
              {activeDescriptor.title} · Synchronizacja zachowuje wybraną wersję bez cofania do v13.0
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1 font-mono text-[10px] text-emerald-300 sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            Sync Anti-Rollback ON
          </span>
          {onOpenProjectsModal && (
            <button
              type="button"
              data-testid="btn-version-bar-all-projects"
              onClick={onOpenProjectsModal}
              className="rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-white"
            >
              Wszystkie projekty ({state.chatProjects.length})
            </button>
          )}
        </div>
      </div>

      {/* Horizontal row of all 6 deployed project versions */}
      <div
        role="tablist"
        aria-label="Wybierz wersję projektu"
        className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
      >
        {versions.map((v) => {
          const isActive = v.id === activeVersionId;
          return (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={switching}
              data-testid={`btn-project-version-${v.id}`}
              onClick={() => {
                if (!isActive && onSelectVersion) {
                  void onSelectVersion(v.id);
                }
              }}
              className={`group flex flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-all disabled:opacity-60 ${
                isActive
                  ? 'border-cyan-400/65 bg-cyan-500/[0.14] text-white shadow-[0_0_0_1px_rgba(34,211,238,0.2)]'
                  : 'border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/[0.2] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    isActive ? 'text-cyan-200' : 'text-slate-200 group-hover:text-white'
                  }`}
                >
                  {v.shortTag}
                </span>
                {isActive ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                ) : (
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      v.isDeployed ? 'bg-emerald-400/80' : 'bg-slate-600'
                    }`}
                  />
                )}
              </div>
              <span className="mt-1 line-clamp-1 text-[10px] leading-tight text-slate-400 group-hover:text-slate-300">
                {v.brandTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active version highlights & quick jump */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 text-[11px]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-300">
          {activeDescriptor.highlights.map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 shrink-0 text-cyan-400/80" />
              <span>{item}</span>
            </span>
          ))}
        </div>

        {activeDescriptor.primaryTab !== 'cockpit' && (
          <button
            type="button"
            data-testid="btn-open-version-primary-module"
            onClick={handleOpenPrimaryModule}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-cyan-200 transition-colors hover:bg-cyan-500/25 hover:text-white"
          >
            {activeDescriptor.primaryTab === 'remote_link' ? (
              <>
                <Monitor className="h-3.5 w-3.5" />
                Otwórz Zdalny Pulpit VM
              </>
            ) : activeDescriptor.primaryTab === 'space_fleet' ? (
              <>
                <Rocket className="h-3.5 w-3.5" />
                Otwórz Moduł Flota
              </>
            ) : (
              <>
                <Server className="h-3.5 w-3.5" />
                Otwórz Moduł Główny
              </>
            )}
          </button>
        )}
      </div>
    </section>
  );
}
