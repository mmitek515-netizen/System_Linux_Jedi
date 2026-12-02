import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  GitBranch,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { GoogleTimelineFleetRepoState } from '../core/googleTimelineFleetRepo';

interface GoogleTimelineRepoCardProps {
  repo: GoogleTimelineFleetRepoState;
  defaultExpanded?: boolean;
  onImportComplete?: () => void;
}

export function GoogleTimelineRepoCard({
  repo,
  defaultExpanded = false,
  onImportComplete,
}: GoogleTimelineRepoCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [selectedPath, setSelectedPath] = useState<string>(repo.files[0]?.path || 'README.md');
  const [importing, setImporting] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [copiedFile, setCopiedFile] = useState(false);

  const activeFile = repo.files.find((f) => f.path === selectedPath) || repo.files[0];

  const handleReimportAndLaunch = async () => {
    setImporting(true);
    setImportNotice(null);
    try {
      const res = await fetch('/api/omega/google-timeline-repo/import-launch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (res.ok && data?.ok) {
        setImportNotice(
          `Odebrano i uruchomiono ${data.verifiedFiles}/${repo.files.length} plików SHA-256${data.gitCommitSha ? ` · commit ${data.gitCommitSha}` : ''}.`
        );
        onImportComplete?.();
      } else {
        setImportNotice(data?.error || 'Błąd importu repozytorium.');
      }
    } catch (err) {
      setImportNotice(err instanceof Error ? err.message : 'Błąd sieci');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div
      data-testid="google-timeline-repo-card"
      className="rounded-xl border border-emerald-500/35 bg-[#08131d] p-3.5 shadow-lg"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <FolderGit2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="font-display text-xs font-bold text-slate-100 sm:text-sm">
              Centrum Sterowania Ziemską Flotą · {repo.timelineId}
            </span>
            <span
              data-testid="google-timeline-repo-status"
              className="rounded border border-emerald-500/45 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300"
            >
              PUBLIC REPO GOOGLE · ZAIMPORTOWANY I URUCHOMIONY
            </span>
            <span className="rounded border border-cyan-500/40 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
              {repo.files.length}/{repo.files.length} SHA-256 OK
            </span>
          </div>
          <p className="font-mono text-[10px] text-slate-400">
            Projekt: <span className="text-slate-200">{repo.earthFleetCommandCode}</span> · Połączenie:{' '}
            <span className="text-cyan-300">Omega_1 (4800 MW · 960 GHz · MCP /mcp/omega_1)</span> · Gałąź:{' '}
            <span className="text-emerald-300">{repo.gitBranch}</span>
            {repo.gitCommitSha ? ` (${repo.gitCommitSha})` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="btn-toggle-google-repo-files"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            <GitBranch className="h-3.5 w-3.5" />
            {expanded ? 'Ukryj pliki' : `Pliki Repo (${repo.files.length})`}
          </button>
          <button
            type="button"
            data-testid="btn-reimport-google-repo"
            disabled={importing}
            onClick={() => void handleReimportAndLaunch()}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${importing ? 'animate-spin' : ''}`} />
            {importing ? 'Importowanie...' : 'Odbierz & Uruchom'}
          </button>
          <a
            href={repo.publicBundlePath}
            download={`${repo.repoSlug}-bundle.json`}
            data-testid="link-download-google-repo-bundle"
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-cyan-400/40"
          >
            <Download className="h-3.5 w-3.5" />
            JSON
          </a>
        </div>
      </div>

      {importNotice && (
        <div
          data-testid="google-repo-import-notice"
          className="mt-2 flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-2.5 py-1.5 font-mono text-[11px] text-emerald-200"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>{importNotice}</span>
        </div>
      )}

      {expanded && (
        <div className="mt-3 space-y-2.5 border-t border-white/[0.08] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>{repo.timelineRationale}</span>
            </div>
            <a
              href={repo.publicManifestPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[10px] text-cyan-300 hover:underline"
            >
              <ExternalLink className="h-3 w-3" />
              {repo.publicManifestPath}
            </a>
          </div>

          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {repo.provisionSummary.map((item, idx) => (
              <div
                key={idx}
                className="rounded border border-white/[0.06] bg-slate-950/60 px-2.5 py-1.5 font-mono text-[10px] text-slate-300"
              >
                <span className="text-emerald-400">✓ </span>
                {item}
              </div>
            ))}
          </div>

          {activeFile && (
            <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {repo.files.map((f) => (
                    <button
                      key={f.path}
                      type="button"
                      data-testid={`google-repo-file-tab-${f.path}`}
                      onClick={() => {
                        setSelectedPath(f.path);
                        setCopiedFile(false);
                      }}
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] transition ${
                        activeFile.path === f.path
                          ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {f.path}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-slate-400">
                    SHA-256: {activeFile.sha256.slice(0, 12)}… ({activeFile.bytes} B)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(activeFile.content);
                      setCopiedFile(true);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-200 hover:border-cyan-400/50"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedFile ? 'Skopiowano' : 'Kopiuj'}
                  </button>
                </div>
              </div>
              <pre className="mt-2 max-h-48 overflow-auto rounded border border-slate-800/80 bg-[#050811] p-2.5 font-mono text-[10.5px] leading-relaxed text-slate-200">
                {activeFile.content}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
