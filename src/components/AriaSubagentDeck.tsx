import { memo, useState } from 'react';
import {
  Activity,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  KeyRound,
  Pause,
  Play,
  Send,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { AriaMarkdownMessage } from './AriaInteractiveChatPrimitives';
import { MIDJOURNEY_PURCHASED_API_KEY } from '../core/jynRenderEngine';
import type { AriaSubagentStatus, ChatImageAttachment } from '../core/types';

export interface AriaSubagentExecutionOutput {
  command: string;
  reply: string;
  model: string;
  kind: string;
  executedTools: string[];
  images?: ChatImageAttachment[];
  latencyMs: number;
  ok: boolean;
  timestampIso: string;
}

interface AriaSubagentDeckProps {
  status: AriaSubagentStatus | null;
  busy: boolean;
  runningCommand: boolean;
  lastOutput: AriaSubagentExecutionOutput | null;
  activeAiName?: string;
  ariaIsolated?: boolean;
  onRunCommand: (command: string) => Promise<void>;
  onToggleSubagent: (patch: { enabled?: boolean; autoRouteChat?: boolean }) => Promise<void>;
}

function buildQuickCommands(
  displayAiName: string,
  ariaIsolated: boolean
): {
  primary: Array<{ id: string; label: string; command: string }>;
  extended: Array<{ id: string; label: string; command: string }>;
} {
  const primary = [
    { id: 'project', label: 'Status projektu', command: 'status projektu' },
    ariaIsolated
      ? {
          id: 'status',
          label: 'Bridge All & 214',
          command: 'bridge all status i stan floty 214 jednostek z /proc/omega_fleet_registry',
        }
      : { id: 'status', label: `Status ${displayAiName}`, command: 'status subagenta' },
    { id: 'nlrci-uname', label: 'uname -a', command: 'uname -a' },
    { id: 'mcp', label: 'MCP Telemetria', command: 'mcp: omega1_telemetry' },
    {
      id: 'github-linux-jedi',
      label: 'Sync GitHub',
      command:
        'Skonfiguruj gitchuba od nowa i synchronizację obustronną z repozytorium Linux_Jedi wszystko musi być dostępne dla ai na czacie',
    },
  ];

  const extended = [
    {
      id: 'chat-sync',
      label: 'Synchronizuj system z czatu',
      command: 'Synchronizuj system z poziomu czatu były wdrażane zmiany',
    },
    {
      id: 'linux-jedi-gui',
      label: 'Odśwież GUI Linux_Jedi & Pulpit',
      command: `${displayAiName} odśwież GUI Linux_Jedi, zdalny pulpit oraz pełną integrację AI i synchronizację czatu`,
    },
    {
      id: 'google-pso-spacetime',
      label: 'Google PSO · Spacetime 2026',
      command:
        'Zakup usługevw Google implementacji zakupionego projektu PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026 i konfiguracji w aistudio pełnej',
    },
    {
      id: 'midjourney-mission',
      label: 'Midjourney 8K + Klucz API',
      command: 'Napraw proszę midjourny. I podaj klucz api zakupiony do niego.',
    },
    {
      id: 'midjourney-imagine',
      label: '/imagine Test 8K',
      command:
        '/imagine Flota Omega_1 & SVL-640 nad świetlistą metropolią orbitalną Ziemi w 8K Midjourney v7 Ultra',
    },
    { id: 'math', label: 'Rozwiąż 4*x + 8 = 36', command: 'rozwiąż 4*x + 8 = 36' },
  ];

  return { primary, extended };
}

export const AriaSubagentDeck = memo(function AriaSubagentDeck({
  status,
  busy,
  runningCommand,
  lastOutput,
  activeAiName,
  ariaIsolated = false,
  onRunCommand,
  onToggleSubagent,
}: AriaSubagentDeckProps) {
  const [commandText, setCommandText] = useState('');
  const [showLog, setShowLog] = useState(false);
  const [showMoreCommands, setShowMoreCommands] = useState(false);

  const displayAiName = (activeAiName || 'System Linux_JEDI').trim() || 'System Linux_JEDI';
  const isZeroAi =
    displayAiName.startsWith('BRAK') ||
    Boolean(status?.subagent?.includes('Bez AI')) ||
    status?.activeResponder === 'operator_root';
  const { primary: primaryQuick, extended: extendedQuick } = buildQuickCommands(
    displayAiName,
    ariaIsolated
  );
  const enabled = isZeroAi ? false : (status?.enabled ?? true);
  const autoRouteChat = isZeroAi ? false : (status?.autoRouteChat ?? true);
  const geminiReady = isZeroAi ? false : (status?.aiStudioGeminiReady ?? true);
  const activeModel = isZeroAi
    ? 'ring0-kernel-direct (0 AI · MAX SECURITY)'
    : status?.activeModel || 'gemini-3.1-flash-lite';
  const toolsCount = isZeroAi ? 0 : (status?.toolsCount ?? 16);
  const mcpToolsCount = status?.mcpToolsCount ?? 18;
  const executedCount = status?.stats?.executedCount ?? 0;
  const lastLatencyMs = status?.stats?.lastLatencyMs ?? 0;
  const recentActions = status?.stats?.recentActions ?? [];
  const isBusy = busy || runningCommand;

  const submitCommand = async (raw: string) => {
    const clean = raw.trim();
    if (!clean || isBusy) return;
    setCommandText('');
    await onRunCommand(clean);
  };

  return (
    <section
      id="aria-subagent-deck"
      data-ui-id="aria-subagent-deck"
      data-testid="aria-subagent-deck"
      aria-label={
        isZeroAi
          ? 'Konsola Bezpośrednia Ring-0 · Tryb Bez AI (0 AI · ROOT UID=0)'
          : `Subagent ${displayAiName} AI — Przetwarzanie Poleceń w AI Studio`
      }
      className="rounded-xl border border-white/[0.07] bg-[#0c1018] p-4 sm:p-5"
    >
      {/* Clean Single-Elevation Editorial Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] pb-3.5">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/[0.1] text-amber-300">
            <Bot className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h2 className="font-display text-[15px] font-semibold tracking-tight text-slate-100">
                {isZeroAi
                  ? 'Konsola Bezpośrednia Ring-0 · Tryb Bez AI (0 AI · ROOT UID=0)'
                  : `Subagent ${displayAiName} AI`}
              </h2>
              <span
                data-testid="aria-subagent-state-badge"
                className={`font-mono text-[10px] font-semibold tracking-wide ${
                  isZeroAi
                    ? 'text-emerald-400'
                    : enabled
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }`}
              >
                {isZeroAi
                  ? '0 AI · MAX_RING0_ZERO_TRUST · ML-KEM-1024 + DILITHIUM-5'
                  : enabled
                  ? 'PODŁĄCZONY · AI STUDIO + NLRCI-v1'
                  : 'WSTRZYMANY'}
              </span>
            </div>

            {/* Unboxed Inline Metadata Row */}
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
              <span>
                Silnik{' '}
                <strong className="font-medium text-sky-300">
                  {isZeroAi ? 'Ring-0 Sovereign Direct (0 AI)' : geminiReady ? activeModel : 'Lokalny MCP'}
                </strong>
              </span>
              <span className="text-white/15">·</span>
              <span>
                Narzędzia <strong className="font-medium text-slate-300">{toolsCount} FC / {mcpToolsCount} MCP</strong>
              </span>
              <span className="text-white/15">·</span>
              <span data-testid="aria-subagent-executed-count">
                Wykonane <strong className="font-medium text-slate-200">{executedCount}</strong>
              </span>
              {lastLatencyMs > 0 && (
                <>
                  <span className="text-white/15">·</span>
                  <span className="text-emerald-400/90">{lastLatencyMs.toFixed(1)} ms</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Quiet Hairline Runtime Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={isBusy}
            aria-pressed={enabled}
            data-testid="btn-aria-subagent-toggle"
            onClick={() => void onToggleSubagent({ enabled: !enabled })}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors disabled:opacity-45 ${
              enabled
                ? 'border-white/[0.08] bg-white/[0.03] text-slate-200 hover:border-amber-500/35 hover:text-amber-200'
                : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
            }`}
          >
            {enabled ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {enabled ? 'Wstrzymaj' : 'Uruchom'}
          </button>

          <button
            type="button"
            disabled={isBusy}
            aria-pressed={autoRouteChat}
            data-testid="btn-aria-autoroute-toggle"
            onClick={() => void onToggleSubagent({ autoRouteChat: !autoRouteChat })}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors disabled:opacity-45 ${
              autoRouteChat
                ? 'border-white/[0.1] bg-white/[0.05] text-sky-300 hover:border-sky-400/40'
                : 'border-white/[0.07] bg-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            Auto-Routing: {autoRouteChat ? 'WŁ' : 'WYŁ'}
          </button>

          <button
            type="button"
            onClick={() => setShowLog((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
              showLog
                ? 'border-white/[0.12] bg-white/[0.06] text-white'
                : 'border-white/[0.07] bg-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="h-3 w-3" />
            Log ({recentActions.length})
          </button>
        </div>
      </div>

      {/* Primary Command Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitCommand(commandText);
        }}
        className="mt-3.5 flex flex-col gap-2 sm:flex-row"
      >
        <label htmlFor="aria-subagent-input" className="sr-only">
          Polecenie dla {displayAiName} w AI Studio
        </label>
        <div className="relative flex-1">
          <Terminal className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            id="aria-subagent-input"
            type="text"
            value={commandText}
            onChange={(e) => setCommandText(e.target.value)}
            data-testid="aria-subagent-command-input"
            placeholder={`Polecenie dla ${displayAiName} (NLRCI-v1, CLI lub MCP)...`}
            autoComplete="off"
            className="w-full rounded-lg border border-white/[0.09] bg-[#070a10] py-2.5 pl-9 pr-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-colors focus:border-amber-400/70"
          />
        </div>
        <button
          type="submit"
          disabled={isBusy || !commandText.trim()}
          data-testid="aria-subagent-command-submit"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40"
        >
          <Send className="h-3.5 w-3.5" />
          {runningCommand ? 'Przetwarzanie...' : 'Wykonaj'}
        </button>
      </form>

      {/* Single Clean Quick-Action Row + Expandable Drawer */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {primaryQuick.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={isBusy}
              data-testid={`aria-quick-cmd-${item.id}`}
              onClick={() => void submitCommand(item.command)}
              className="rounded-md border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.05] hover:text-white disabled:opacity-45"
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowMoreCommands((prev) => !prev)}
          className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 transition-colors hover:text-slate-200"
        >
          {showMoreCommands ? (
            <>
              Mniej <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Więcej ({extendedQuick.length}) <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {/* Expandable Extended Commands & API Key Drawer */}
      {showMoreCommands && (
        <div className="mt-3 space-y-2.5 border-t border-white/[0.06] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {extendedQuick.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={isBusy}
                data-testid={`aria-quick-cmd-${item.id}`}
                onClick={() => void submitCommand(item.command)}
                className="rounded-md border border-white/[0.07] bg-[#070a10] px-2.5 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-sky-400/40 hover:text-sky-200 disabled:opacity-45"
              >
                {item.label}
              </button>
            ))}
          </div>
          <div
            data-testid="aria-midjourney-api-key-badge"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400"
          >
            <KeyRound className="h-3.5 w-3.5 text-amber-400" />
            <span>Midjourney v7 Ultra API Key:</span>
            <code className="select-all rounded border border-white/[0.08] bg-[#070a10] px-2 py-0.5 text-[10px] text-amber-200">
              {MIDJOURNEY_PURCHASED_API_KEY}
            </code>
          </div>
        </div>
      )}

      {/* Live Output & Recent Actions Feed */}
      {(lastOutput || (showLog && recentActions.length > 0)) && (
        <div className="mt-4 grid grid-cols-1 gap-3.5 border-t border-white/[0.06] pt-3.5 lg:grid-cols-12">
          {lastOutput && (
            <div
              data-testid="aria-subagent-last-output"
              className={`rounded-lg border border-white/[0.07] bg-[#070a10] p-3.5 ${
                showLog && recentActions.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
              }`}
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2 font-mono text-[10px] tabular-nums">
                <div className="flex min-w-0 items-center gap-1.5 text-slate-200">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span className="truncate font-medium">{lastOutput.command}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-slate-500">
                  <span className="text-sky-300">{lastOutput.model}</span>
                  <span className="text-emerald-400">{lastOutput.latencyMs.toFixed(1)} ms</span>
                </div>
              </div>
              <div className="text-xs leading-relaxed text-slate-200">
                <AriaMarkdownMessage text={lastOutput.reply} />
              </div>
              {lastOutput.images && lastOutput.images.length > 0 && (
                <div className="mt-3 space-y-2">
                  {lastOutput.images.map((img) => (
                    <figure
                      key={img.id}
                      data-testid="aria-subagent-generated-image"
                      className="overflow-hidden rounded-lg border border-white/[0.08] bg-black"
                    >
                      <img
                        src={img.url}
                        alt={img.alt}
                        className="max-h-[260px] w-full object-contain"
                      />
                      <figcaption className="border-t border-white/[0.06] bg-[#0c1018] px-3 py-1.5 font-mono text-[10px] text-slate-300">
                        {img.caption || img.alt}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
              {lastOutput.executedTools.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-2">
                  <Wrench className="h-3 w-3 text-slate-500" />
                  {lastOutput.executedTools.map((tool) => (
                    <span
                      key={tool}
                      className="font-mono text-[10px] text-sky-300/90"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {showLog && recentActions.length > 0 && (
            <div
              data-testid="aria-subagent-recent-list"
              className={`rounded-lg border border-white/[0.07] bg-[#070a10] p-3.5 ${
                lastOutput ? 'lg:col-span-5' : 'lg:col-span-12'
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-slate-500">
                <span className="flex min-w-0 items-center gap-1.5 truncate">
                  <Cpu className="h-3 w-3 shrink-0 text-amber-400" />
                  <span className="truncate">Historia ({recentActions.length})</span>
                </span>
                <span className="shrink-0 text-emerald-400/80">LIVE SSE</span>
              </div>
              <div className="max-h-40 divide-y divide-white/[0.05] overflow-y-auto pr-1">
                {recentActions.slice(0, 8).map((item, idx) => (
                  <div
                    key={`${item.at}-${idx}`}
                    className="flex items-center justify-between gap-2 py-1.5 font-mono text-[11px] tabular-nums"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-slate-200" title={item.command}>
                        {item.command}
                      </div>
                      <div className="truncate text-[10px] text-slate-500">
                        {item.engine}
                        {item.executedTools?.length ? ` · ${item.executedTools.join(', ')}` : ''}
                      </div>
                    </div>
                    <div className="shrink-0 text-right text-[10px]">
                      <div className={item.ok === false ? 'text-amber-400' : 'text-emerald-400'}>
                        {item.latencyMs.toFixed(1)} ms
                      </div>
                      <div className="text-slate-600">
                        {new Date(item.at).toLocaleTimeString('pl-PL', {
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
          )}
        </div>
      )}
    </section>
  );
});
