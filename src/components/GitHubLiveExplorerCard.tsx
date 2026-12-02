import { memo, useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Folder,
  FolderPlus,
  GitBranch,
  RefreshCw,
} from 'lucide-react';

interface GitHubRepoSummary {
  fullName: string;
  name: string;
  private: boolean;
  defaultBranch: string;
  language?: string | null;
  description?: string;
  htmlUrl?: string | null;
  updatedAt?: string | null;
}

interface GitHubTreeEntry {
  name: string;
  path: string;
  type: string;
  size?: number;
}

interface GitHubLiveExplorerCardProps {
  refreshSignal?: number;
  lastUpdatedRepo?: string | null;
  lastUpdatedFolder?: string | null;
}

export const GitHubLiveExplorerCard = memo(function GitHubLiveExplorerCard({
  refreshSignal = 0,
  lastUpdatedRepo = null,
  lastUpdatedFolder = null,
}: GitHubLiveExplorerCardProps) {
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [loadingTree, setLoadingTree] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [login, setLogin] = useState<string>('');
  const [writeEnabled, setWriteEnabled] = useState(false);
  const [repos, setRepos] = useState<GitHubRepoSummary[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<string>('');
  const [currentPath, setCurrentPath] = useState<string>('');
  const [entries, setEntries] = useState<GitHubTreeEntry[]>([]);
  const [folderInput, setFolderInput] = useState<string>('test');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadTree = useCallback(async (repo: string, dirPath = '') => {
    if (!repo) return;
    setLoadingTree(true);
    setErrorMsg(null);
    try {
      const qs = new URLSearchParams({ repo, path: dirPath });
      const res = await fetch(`/api/omega/github/tree?${qs.toString()}`);
      const data = await res.json();
      if (data.ok && Array.isArray(data.entries)) {
        const sorted = [...(data.entries as GitHubTreeEntry[])].sort((a, b) => {
          if (a.type === 'dir' && b.type !== 'dir') return -1;
          if (a.type !== 'dir' && b.type === 'dir') return 1;
          return a.name.localeCompare(b.name);
        });
        setEntries(sorted);
        setCurrentPath(dirPath);
      } else {
        setEntries([]);
        if (data.error) setErrorMsg(String(data.error));
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Błąd pobierania plików z GitHub API');
    } finally {
      setLoadingTree(false);
    }
  }, []);

  const loadStatusAndRepos = useCallback(
    async (preferRepo?: string | null) => {
      setLoadingStatus(true);
      setErrorMsg(null);
      try {
        const res = await fetch('/api/omega/github/status');
        const data = await res.json();
        if (data.ok) {
          setLogin(String(data.login || data.owner || ''));
          setWriteEnabled(Boolean(data.writeEnabled));
          const list = Array.isArray(data.repos) ? (data.repos as GitHubRepoSummary[]) : [];
          setRepos(list);
          const nextRepo =
            (preferRepo && list.some((r) => r.fullName.toLowerCase() === preferRepo.toLowerCase())
              ? list.find((r) => r.fullName.toLowerCase() === preferRepo.toLowerCase())?.fullName
              : null) ||
            (preferRepo && preferRepo.includes('/') ? preferRepo : null) ||
            selectedRepo ||
            (typeof data.repository === 'string' && data.repository) ||
            list[0]?.fullName ||
            '';
          if (nextRepo) {
            setSelectedRepo(nextRepo);
            await loadTree(nextRepo, '');
          }
        } else if (data.error) {
          setErrorMsg(String(data.error));
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Błąd połączenia z /api/omega/github/status');
      } finally {
        setLoadingStatus(false);
      }
    },
    [loadTree, selectedRepo]
  );

  useEffect(() => {
    void loadStatusAndRepos(lastUpdatedRepo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshSignal, lastUpdatedRepo]);

  const handleCreateFolder = async () => {
    const clean = folderInput.trim().replace(/^\/+|\/+$/g, '');
    if (!clean || !selectedRepo || creatingFolder) return;
    setCreatingFolder(true);
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      const res = await fetch('/api/omega/github/folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo: selectedRepo, folderName: clean }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(String(data.error || 'Nie udało się utworzyć folderu na GitHubie.'));
      } else {
        setStatusNotice(
          `Utworzono folder ${clean}/ w ${selectedRepo} (commit ${String(data.commitSha || '').slice(0, 7)})`
        );
        await loadTree(selectedRepo, '');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Błąd tworzenia folderu');
    } finally {
      setCreatingFolder(false);
    }
  };

  const activeRepoObj = repos.find((r) => r.fullName === selectedRepo);
  const activeBranch = activeRepoObj?.defaultBranch || 'main';
  const repoHtmlUrl = activeRepoObj?.htmlUrl || (selectedRepo ? `https://github.com/${selectedRepo}` : '');

  return (
    <div
      id="linux-jedi-github-live-explorer"
      data-ui-id="linux-jedi-github-live-explorer"
      data-testid="linux-jedi-github-live-explorer"
      className="rounded-xl border border-white/[0.07] bg-[#090d16] p-3.5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <div className="flex items-center gap-2">
            <GitBranch className="h-3.5 w-3.5 text-sky-400" />
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-slate-200">
              GitHub Live Explorer
            </h3>
          </div>
          {login && (
            <span className="font-mono text-[10px] text-slate-500 tabular-nums">
              @{login} · {repos.length} repo ·{' '}
              <span className={writeEnabled ? 'text-emerald-400' : 'text-slate-400'}>
                {writeEnabled ? 'zapis aktywny' : 'odczyt'}
              </span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {repoHtmlUrl && (
            <a
              href={repoHtmlUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.025] px-2 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-white/20 hover:text-white"
            >
              GitHub
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            type="button"
            data-testid="btn-github-live-refresh"
            disabled={loadingStatus || loadingTree}
            onClick={() => void loadStatusAndRepos(selectedRepo)}
            className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.025] px-2 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-white/20 hover:text-white disabled:opacity-45"
          >
            <RefreshCw className={`h-3 w-3 ${loadingStatus || loadingTree ? 'animate-spin' : ''}`} />
            Odśwież
          </button>
        </div>
      </div>

      {/* Repo Selector & Quick Folder Creation Row */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select
          aria-label="Wybierz repozytorium GitHub"
          data-testid="select-github-live-repo"
          value={selectedRepo}
          onChange={(e) => {
            const next = e.target.value;
            setSelectedRepo(next);
            void loadTree(next, '');
          }}
          className="min-w-[220px] flex-1 rounded-lg border border-white/[0.08] bg-[#070a10] px-2.5 py-1.5 font-mono text-[11px] text-slate-100 outline-none transition-colors focus:border-amber-400/70"
        >
          {repos.length === 0 && (
            <option value={selectedRepo}>{selectedRepo || 'Ładowanie repozytoriów...'}</option>
          )}
          {repos.map((r) => (
            <option key={r.fullName} value={r.fullName}>
              {r.fullName} ({r.private ? 'prywatne' : 'publiczne'} · {r.defaultBranch})
            </option>
          ))}
        </select>

        <div className="flex flex-1 items-center gap-1.5 sm:max-w-xs">
          <input
            type="text"
            aria-label="Nazwa nowego folderu w repozytorium"
            data-testid="input-github-live-folder"
            value={folderInput}
            onChange={(e) => setFolderInput(e.target.value)}
            placeholder="Nazwa folderu (np. test)"
            className="w-full rounded-lg border border-white/[0.08] bg-[#070a10] px-2.5 py-1.5 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 outline-none transition-colors focus:border-amber-400/70"
          />
          <button
            type="button"
            data-testid="btn-github-live-create-folder"
            disabled={creatingFolder || !selectedRepo || !folderInput.trim()}
            onClick={() => void handleCreateFolder()}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/[0.12] px-2.5 py-1.5 font-mono text-[11px] font-medium text-emerald-300 transition-colors hover:bg-emerald-500/[0.2] disabled:opacity-45"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            {creatingFolder ? 'Zapis...' : '+ Folder'}
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="mb-2.5 flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.07] px-2.5 py-1.5 font-mono text-[10px] text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {lastUpdatedFolder && (
        <div className="mb-2.5 flex items-center gap-1.5 rounded-lg border border-sky-500/25 bg-sky-500/[0.07] px-2.5 py-1.5 font-mono text-[10px] text-sky-300">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>
            Zsynchronizowano SSE: <strong>{lastUpdatedRepo || selectedRepo}</strong> /{' '}
            <strong>{lastUpdatedFolder}/</strong>
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-2.5 rounded-lg border border-rose-500/25 bg-rose-500/[0.07] px-2.5 py-1.5 font-mono text-[10px] text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Flat Hairline Directory Listing */}
      <div className="rounded-lg border border-white/[0.06] bg-[#070a10] p-2.5">
        <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/[0.05] pb-1.5 font-mono text-[10px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-slate-300">{selectedRepo || 'GitHub'}</span>
            <span>/</span>
            <span className="text-slate-400">{currentPath || 'root'}</span>
          </div>
          {currentPath && (
            <button
              type="button"
              onClick={() => {
                const parent = currentPath.includes('/')
                  ? currentPath.slice(0, currentPath.lastIndexOf('/'))
                  : '';
                void loadTree(selectedRepo, parent);
              }}
              className="font-mono text-[10px] text-sky-300 transition-colors hover:text-sky-200"
            >
              ↑ Wyżej
            </button>
          )}
        </div>

        {loadingTree ? (
          <div className="py-3 text-center font-mono text-[11px] text-slate-500">
            Pobieranie struktury repozytorium...
          </div>
        ) : entries.length === 0 ? (
          <div className="py-3 text-center font-mono text-[11px] text-slate-500">
            Brak plików w tym katalogu.
          </div>
        ) : (
          <div
            className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3"
            data-testid="github-live-entries-list"
          >
            {entries.map((entry) => {
              const isDir = entry.type === 'dir';
              const entryUrl = isDir
                ? `https://github.com/${selectedRepo}/tree/${encodeURIComponent(activeBranch)}/${entry.path}`
                : `https://github.com/${selectedRepo}/blob/${encodeURIComponent(activeBranch)}/${entry.path}`;
              return (
                <div
                  key={entry.path}
                  data-testid={`github-entry-${entry.name}`}
                  className="flex items-center justify-between gap-2 rounded-md border border-white/[0.05] bg-[#0c1018] px-2.5 py-1.5 transition-colors hover:border-white/[0.14]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isDir) {
                        void loadTree(selectedRepo, entry.path);
                      }
                    }}
                    className={`flex min-w-0 items-center gap-1.5 text-left font-mono text-[11px] ${
                      isDir
                        ? 'cursor-pointer font-medium text-amber-200 hover:text-amber-100'
                        : 'text-slate-300'
                    }`}
                  >
                    {isDir ? (
                      <Folder className="h-3.5 w-3.5 shrink-0 text-amber-400/90" />
                    ) : (
                      <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    )}
                    <span className="truncate">
                      {entry.name}
                      {isDir ? '/' : ''}
                    </span>
                  </button>
                  <a
                    href={entryUrl}
                    target="_blank"
                    rel="noreferrer"
                    title={`Otwórz ${entry.path} na GitHub`}
                    className="shrink-0 text-slate-500 transition-colors hover:text-sky-300"
                  >
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});
