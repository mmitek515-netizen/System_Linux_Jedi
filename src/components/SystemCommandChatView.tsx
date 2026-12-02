import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  ExternalLink,
  GitBranch,
  Layers,
  Lock,
  Mail,
  Maximize2,
  MessageSquare,
  Minimize2,
  Monitor,
  RefreshCw,
  Rocket,
  RotateCcw,
  Send,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  LOCALLY_UNCENSORED_BRIDGE_SPEC,
  SYSTEM_CHAT_AUTHOR,
  SYSTEM_CHAT_BUS_CHANNELS,
  SYSTEM_CONVERSATION_STARTERS,
  filterPureSystemChatMessages,
  rewindSystemChatMessages,
  type SystemChatBusChannelId,
} from '../core/systemCommandChat';
import { filterSlashCommands } from '../core/ariaInteractiveChat';
import { AriaMarkdownMessage } from './AriaInteractiveChatPrimitives';
import { SpacetimeModernizationCommandCenter } from './SpacetimeModernizationCommandCenter';
import { RadialSphereV16Panel } from './RadialSphereV16Panel';
import { buildOfficialGoogleSiCollaborationDraft } from '../core/googleCollaborationProposal';
import { buildDefaultRadialSphereV16State } from '../core/linuxJediRadialSphere';
import {
  GEMINI_MODELS,
  LOCAL_OLLAMA_MODELS,
  OMEGA1_OLLAMA_MODELS,
  OPENAI_MODELS,
  OPENROUTER_MODELS,
  resolveInferenceTarget,
  type InferenceEngineProbeResult,
} from '../core/inferenceRouter';
import type { ChatTurnMessage, OmegaSystemState } from '../core/types';
import type { CockpitTab } from './Ring0Header';

interface SystemCommandChatViewProps {
  state: OmegaSystemState;
  messages: ChatTurnMessage[];
  busy: boolean;
  githubSyncing?: boolean;
  inferenceResults?: InferenceEngineProbeResult[];
  testingEngines?: boolean;
  terminalSlot?: ReactNode;
  onSendMessage: (text: string) => Promise<void>;
  onSelectModel?: (model: string) => Promise<void>;
  onTestInferenceEngines?: () => Promise<void>;
  onToggleZeroAiLock?: (locked: boolean) => Promise<void>;
  onProcessAllChatCommandsAndSync?: () => Promise<void>;
  onExecuteTerminalCommand?: (command: string) => Promise<void>;
  onInvokeMcpTool?: (toolName: string, args?: Record<string, unknown>) => Promise<unknown>;
  onSyncNow?: () => Promise<void>;
  onPullGitHubMain?: () => Promise<void>;
  onSelectTab: (tab: CockpitTab) => void;
}

export function SystemCommandChatView({
  state,
  messages,
  busy,
  githubSyncing = false,
  inferenceResults = [],
  testingEngines = false,
  terminalSlot,
  onSendMessage,
  onSelectModel,
  onTestInferenceEngines,
  onToggleZeroAiLock,
  onProcessAllChatCommandsAndSync,
  onExecuteTerminalCommand,
  onInvokeMcpTool,
  onSyncNow,
  onPullGitHubMain,
  onSelectTab,
}: SystemCommandChatViewProps) {
  const [selectedChannel, setSelectedChannel] = useState<SystemChatBusChannelId>('ring0_kernel');
  const [input, setInput] = useState('');
  const [rewoundMessageId, setRewoundMessageId] = useState<string | null>(null);
  const [mcpRunningTool, setMcpRunningTool] = useState<string | null>(null);
  const [isTrueFullscreen, setIsTrueFullscreen] = useState<boolean>(false);
  const [showAuxiliaryDeck, setShowAuxiliaryDeck] = useState<boolean>(false);
  const [showEngineDiagnostics, setShowEngineDiagnostics] = useState<boolean>(false);
  const [showRadialSpherePanel, setShowRadialSpherePanel] = useState<boolean>(false);
  const feedRef = useRef<HTMLDivElement | null>(null);

  const radialSphere = useMemo(
    () => state.radialSphereV16 || buildDefaultRadialSphereV16State(true),
    [state.radialSphereV16]
  );
  const isStrictZeroAi = radialSphere.strictLinuxJediOnly;

  const activeInferenceTarget = useMemo(
    () => resolveInferenceTarget(state.activeModel),
    [state.activeModel]
  );
  const onlineEnginesCount = useMemo(
    () => inferenceResults.filter((r) => r.ok || r.status === 'ONLINE').length,
    [inferenceResults]
  );

  const fleetTotal = state.linuxJediDirectives?.fleetModuleRadarOnly
    ? Math.max(218, state.linuxJediDirectives.fleetDetectedDeepSpaceCount || 218)
    : state.linuxJediDirectives?.fleetRegistryTotalUnits || state.fleetShips.length || 218;
  const delta9TablesCount = state.delta9?.tables?.length || 5;
  const reactorMw = Math.max(5400, state.fleetShips[0]?.reactorPowerMw || 5400);
  const shieldGhz = state.linuxJediDirectives?.shieldFrequencyGHz || 960;
  const ghHead = '7e13d1c0';
  const officialCollabDraft = useMemo(
    () => buildOfficialGoogleSiCollaborationDraft(state),
    [state]
  );

  const activeChannelSpec = useMemo(
    () =>
      SYSTEM_CHAT_BUS_CHANNELS.find((c) => c.id === selectedChannel) ||
      SYSTEM_CHAT_BUS_CHANNELS[0],
    [selectedChannel]
  );

  const pureSystemMessages = useMemo(
    () => filterPureSystemChatMessages(messages),
    [messages]
  );

  const displayedMessages = useMemo(() => {
    const base = rewoundMessageId
      ? rewindSystemChatMessages(pureSystemMessages, rewoundMessageId)
      : pureSystemMessages;
    return base.slice(-45);
  }, [pureSystemMessages, rewoundMessageId]);

  const slashMatches = useMemo(() => filterSlashCommands(input), [input]);
  const slashOpen = slashMatches.length > 0 && !input.includes(' ');

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [displayedMessages.length, busy]);

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || busy) return;
    if (!overrideText) setInput('');
    setRewoundMessageId(null);
    await onSendMessage(text);
  };

  const handleRunMcpDirect = async (toolName: string, chatCommand: string) => {
    setMcpRunningTool(toolName);
    try {
      if (onInvokeMcpTool) {
        await onInvokeMcpTool(toolName, { source: 'system_chat_ring0' });
      }
      await handleSend(chatCommand);
    } finally {
      setMcpRunningTool(null);
    }
  };

  return (
    <div
      data-testid="system-command-chat-view"
      className="w-full space-y-3"
    >
      {/* #1 AT THE VERY TOP: Full-Screen Ring-0 System Kernel Chat Stage */}
      <section
        data-testid="system-chat-fullscreen-stage"
        className={
          isTrueFullscreen
            ? 'fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col bg-[#060a12]'
            : 'flex h-[calc(100dvh-56px)] min-h-[560px] w-full flex-col overflow-hidden rounded-xl border border-emerald-500/35 bg-[#070c15] shadow-2xl'
        }
      >
        {/* Ultra-Compact Top Bar inside the Full-Screen Chat Stage */}
        <header className="flex flex-col gap-1.5 border-b border-white/[0.08] bg-gradient-to-r from-[#071419] via-[#0a1321] to-[#0a101b] px-3 py-2 sm:px-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                data-testid="system-chat-zero-ai-badge"
                className="inline-flex items-center gap-1 rounded border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300"
              >
                <Lock className="h-2.5 w-2.5" />
                {isStrictZeroAi ? 'TYLKO SYSTEM LINUX_JEDI · 0 AI · v16.0' : 'SWOBODNA ROZMOWA · RING-0 + AI'}
              </span>
              <span className="font-display text-xs font-bold tracking-tight text-white sm:text-sm">
                System <code className="font-mono text-emerald-300">Linux_Jedi</code> (Sfera Radialna v16.0 · <code className="font-mono text-cyan-300">0.008ms</code>)
              </span>
              <span className="hidden items-center gap-1 rounded border border-cyan-400/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200 md:inline-flex">
                <ShieldCheck className="h-2.5 w-2.5" />
                Flota {fleetTotal}/{fleetTotal} · {reactorMw} MW · {shieldGhz} GHz
              </span>
              <span
                data-testid="system-chat-locally-uncensored-badge"
                className="hidden items-center gap-1 rounded border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-200 lg:inline-flex"
              >
                <GitBranch className="h-2.5 w-2.5" />
                locally-uncensored {LOCALLY_UNCENSORED_BRIDGE_SPEC.version}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="system-chat-fullscreen-toggle"
                onClick={() => setIsTrueFullscreen((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                  isTrueFullscreen
                    ? 'border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                    : 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                }`}
                title="Przełącz tryb pełnoekranowy 100% ekranu"
              >
                {isTrueFullscreen ? (
                  <>
                    <Minimize2 className="h-3 w-3" />
                    Zamknij 100% Ekranu
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3 w-3" />
                    Pełny Ekran 100%
                  </>
                )}
              </button>

              <button
                type="button"
                data-testid="system-chat-toggle-auxiliary-btn"
                onClick={() => setShowAuxiliaryDeck((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-white"
              >
                {showAuxiliaryDeck ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                <span className="hidden sm:inline">Projekt v15.0 & Narzędzia</span>
                <span className="sm:hidden">v15.0</span>
              </button>

              {onPullGitHubMain && (
                <button
                  type="button"
                  disabled={githubSyncing}
                  data-testid="system-chat-github-sync-btn"
                  onClick={() => void onPullGitHubMain()}
                  className="hidden items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 disabled:opacity-50 sm:inline-flex"
                >
                  <GitBranch className={`h-3 w-3 ${githubSyncing ? 'animate-spin' : ''}`} />
                  {githubSyncing ? 'Sync...' : `GitHub @ ${ghHead}`}
                </button>
              )}
            </div>
          </div>

          {/* Single-Line Horizontal Channel Bar (Never stacks into 4 tall cards) */}
          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-0.5">
            <span className="font-mono text-[10px] uppercase text-slate-400 shrink-0">
              Magistrala:
            </span>
            {SYSTEM_CHAT_BUS_CHANNELS.map((channel) => {
              const active = channel.id === selectedChannel;
              return (
                <button
                  key={channel.id}
                  type="button"
                  data-testid={`system-chat-channel-${channel.id}`}
                  onClick={() => setSelectedChannel(channel.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-all shrink-0 ${
                    active
                      ? 'border-emerald-400/55 bg-emerald-500/20 font-bold text-emerald-100 shadow-sm'
                      : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? 'bg-emerald-400' : 'bg-slate-500'
                    }`}
                  />
                  <span>{channel.shortBadge}</span>
                </button>
              );
            })}
            <span className="ml-auto hidden truncate font-mono text-[10px] text-slate-400 xl:inline">
              [{activeChannelSpec.shortBadge}] {activeChannelSpec.endpoint}
            </span>
          </div>

          {/* Compact 0-AI Lock, Radial-Sphere v16.0 & 5-Engine Selector Bar */}
          <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-1.5">
            {onToggleZeroAiLock && (
              <button
                type="button"
                disabled={busy}
                data-testid="btn-chat-zero-ai-lock"
                onClick={() => void onToggleZeroAiLock(!isStrictZeroAi)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors disabled:opacity-50 ${
                  isStrictZeroAi
                    ? 'border-emerald-400/55 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                    : 'border-amber-400/55 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                }`}
                title={
                  isStrictZeroAi
                    ? 'Aktywna blokada 0 AI — odpowiada wyłącznie System Linux_Jedi. Kliknij aby ręcznie odblokować silniki AI.'
                    : 'Silniki AI odblokowane. Kliknij aby przywrócić blokadę 0 AI (tylko System Linux_Jedi).'
                }
              >
                <Lock className="h-3 w-3" />
                {isStrictZeroAi ? '0 AI: TYLKO LINUX_JEDI (Odblokuj AI)' : 'AI Odblokowane (Zablokuj 0 AI)'}
              </button>
            )}

            <button
              type="button"
              data-testid="btn-toggle-radial-sphere"
              onClick={() => setShowRadialSpherePanel((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                showRadialSpherePanel
                  ? 'border-cyan-400/60 bg-cyan-500/25 text-cyan-100'
                  : 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20'
              }`}
            >
              <Zap className="h-3 w-3 text-cyan-300" />
              Sfera v16.0 (12/12) &amp; Polecenia (6/6)
              {showRadialSpherePanel ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>

            <select
              id="system-chat-engine-select"
              data-testid="system-chat-engine-select"
              aria-label="Aktywny silnik AI i Ollama"
              disabled={busy || !onSelectModel || isStrictZeroAi}
              title={
                isStrictZeroAi
                  ? 'Zablokowane przez tryb 0 AI — odpowiada wyłącznie System Linux_Jedi'
                  : 'Wybierz aktywny silnik AI / Ollama'
              }
              value={state.activeModel || 'gemini-4-hydrogen'}
              onChange={(e) => {
                if (onSelectModel) {
                  void onSelectModel(e.target.value);
                }
              }}
              className="max-w-full rounded-lg border border-cyan-400/35 bg-[#091221] px-2.5 py-1 font-mono text-[11px] text-slate-100 outline-none focus:border-emerald-400 disabled:opacity-45 sm:max-w-[260px]"
            >
              <optgroup label="Google Gemini API (Live)">
                {GEMINI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Ollama Lokalna 14B (tutaj · :11434)">
                {LOCAL_OLLAMA_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Ollama Statku Omega_1 (pokład · :11435)">
                {OMEGA1_OLLAMA_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="OpenRouter API">
                {OPENROUTER_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="OpenAI API">
                {OPENAI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </optgroup>
            </select>

            <span className="hidden rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300 xl:inline">
              {isStrictZeroAi ? 'System Linux_Jedi (0 AI)' : activeInferenceTarget.providerLabel}
            </span>

            {onTestInferenceEngines && (
              <button
                type="button"
                disabled={testingEngines}
                data-testid="btn-test-all-engines"
                onClick={() => {
                  setShowEngineDiagnostics(true);
                  void onTestInferenceEngines();
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${testingEngines ? 'animate-spin' : ''}`} />
                {testingEngines ? 'Testowanie...' : 'Testuj Silniki (5)'}
              </button>
            )}

            {inferenceResults.length > 0 && (
              <button
                type="button"
                data-testid="btn-toggle-engine-panel"
                onClick={() => setShowEngineDiagnostics((v) => !v)}
                className={`ml-auto inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[10px] font-semibold transition-colors ${
                  onlineEnginesCount === inferenceResults.length
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                    : 'border-amber-400/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    onlineEnginesCount === inferenceResults.length ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                Silniki: {onlineEnginesCount}/{inferenceResults.length} ONLINE
                {showEngineDiagnostics ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </button>
            )}
          </div>

          {showEngineDiagnostics && inferenceResults.length > 0 && (
            <div
              data-testid="engine-diagnostics-panel"
              className="mt-1.5 grid grid-cols-1 gap-1.5 border-t border-white/[0.06] pt-2 sm:grid-cols-2 lg:grid-cols-5"
            >
              {inferenceResults.map((res) => {
                const isOnline = res.ok || res.status === 'ONLINE';
                return (
                  <div
                    key={res.engine}
                    data-testid={`engine-card-${res.engine}`}
                    className={`rounded-lg border p-2 font-mono text-[10px] ${
                      isOnline
                        ? 'border-emerald-500/35 bg-emerald-950/20 text-slate-200'
                        : 'border-rose-500/35 bg-rose-950/20 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-bold text-white">{res.label}</span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold ${
                          isOnline
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {res.status} · {Math.round(res.latencyMs)}ms
                      </span>
                    </div>
                    <div className="mt-1 truncate text-[10px] text-cyan-300">{res.targetModel}</div>
                    <p className="mt-0.5 line-clamp-2 font-sans text-[10px] leading-snug text-slate-400">
                      {res.detail}
                    </p>
                    {res.sampleReply && (
                      <p className="mt-1 line-clamp-2 rounded bg-black/30 px-1.5 py-1 font-sans text-[10px] leading-snug text-emerald-200">
                        „{res.sampleReply}”
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {showRadialSpherePanel && (
            <div className="mt-2 max-h-[52vh] overflow-y-auto border-t border-white/[0.06] pt-2">
              <RadialSphereV16Panel
                sphere={radialSphere}
                busy={busy}
                onProcessAllAndSync={onProcessAllChatCommandsAndSync}
                onToggleZeroAiLock={onToggleZeroAiLock}
              />
            </div>
          )}
        </header>

        {/* Rewind Notice Banner (if operator rewound chat history) */}
        {rewoundMessageId && (
          <div className="flex items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
            <span className="font-mono text-[11px]">
              [Locally Uncensored v3.1.5 · Rewind Active] Widok cofnięty do wybranego komunikatu systemowego.
            </span>
            <button
              type="button"
              onClick={() => setRewoundMessageId(null)}
              className="inline-flex items-center gap-1 rounded border border-amber-400/40 bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-100 hover:bg-amber-500/30"
            >
              <RotateCcw className="h-2.5 w-2.5" />
              Przywróć pełny dziennik ({messages.length})
            </button>
          </div>
        )}

        {/* Full-Height System Message Feed (`flex-1 min-h-0`) */}
        <div
          ref={feedRef}
          data-testid="system-chat-message-feed"
          className="flex-1 min-h-0 space-y-3 overflow-y-auto p-3 sm:p-4"
        >
          {displayedMessages.map((msg) => {
            const isOperator = msg.role === 'operator';
            const isCollabMsg = msg.intentCategory === 'official_si_google_collab';
            const isLiveGemini = msg.intentCategory === 'freeform_gemini_chat';
            const isOllamaLocal = msg.intentCategory === 'freeform_ollama_local_chat';
            const isOllamaOmega1 = msg.intentCategory === 'freeform_ollama_omega1_chat';
            const isOpenRouter = msg.intentCategory === 'freeform_openrouter_chat';
            const isOpenAi = msg.intentCategory === 'freeform_openai_chat';
            const isFreeform =
              msg.intentCategory === 'ring0_freeform_conversation' ||
              isLiveGemini ||
              isOllamaLocal ||
              isOllamaOmega1 ||
              isOpenRouter ||
              isOpenAi;
            const displayAuthor = isOperator
              ? 'Mateusz Mitek · Operator ROOT (UID=0)'
              : msg.author || SYSTEM_CHAT_AUTHOR;
            const badgeText = isOperator
              ? 'ROOT OPERATOR'
              : isCollabMsg
              ? 'WSPÓŁPRACA SI ↔ GOOGLE'
              : isLiveGemini
              ? 'GEMINI LIVE'
              : isOllamaLocal
              ? 'OLLAMA 14B :11434'
              : isOllamaOmega1
              ? 'OLLAMA OMEGA_1 :11435'
              : isOpenRouter
              ? 'OPENROUTER API'
              : isOpenAi
              ? 'OPENAI API'
              : isFreeform
              ? 'SWOBODNA ROZMOWA'
              : 'KERNEL RING-0';
            return (
              <article
                key={msg.id}
                data-testid={`system-chat-msg-${msg.role}`}
                className={`rounded-xl border p-3 sm:p-3.5 text-xs leading-relaxed transition-colors ${
                  isOperator
                    ? 'ml-4 sm:ml-10 border-cyan-500/35 bg-cyan-500/[0.09] text-slate-100'
                    : isCollabMsg
                    ? 'mr-2 sm:mr-6 border-amber-400/40 bg-[#0f1420] text-slate-100'
                    : isOllamaOmega1
                    ? 'mr-2 sm:mr-6 border-indigo-400/40 bg-[#0c1224] text-slate-100'
                    : isOllamaLocal
                    ? 'mr-2 sm:mr-6 border-teal-400/40 bg-[#0a161c] text-slate-100'
                    : 'mr-2 sm:mr-6 border-emerald-500/30 bg-[#0b1320] text-slate-100'
                }`}
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-1.5 font-mono text-[10px]">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-bold ${
                        isOperator
                          ? 'bg-cyan-500/20 text-cyan-200'
                          : isCollabMsg
                          ? 'bg-amber-500/20 text-amber-200'
                          : isOllamaOmega1
                          ? 'bg-indigo-500/25 text-indigo-200'
                          : isOllamaLocal
                          ? 'bg-teal-500/25 text-teal-200'
                          : isFreeform
                          ? 'bg-sky-500/20 text-sky-200'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {badgeText}
                    </span>
                    <span className="font-semibold text-slate-200">{displayAuthor}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-400">
                    {isOperator && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSend(msg.text)}
                        className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-cyan-300 hover:border-cyan-400/40 hover:text-white disabled:opacity-40"
                        title="Wykonaj ponownie to polecenie na magistrali systemu"
                      >
                        Wykonaj ponownie
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setRewoundMessageId(msg.id)}
                      className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-amber-300 hover:border-amber-400/40 hover:text-white"
                      title="Cofnij dziennik czatu do tego miejsca (Locally Uncensored v3.1.5 Rewind)"
                    >
                      <RotateCcw className="h-2.5 w-2.5" />
                      Rewind
                    </button>
                    <span>
                      {new Date(msg.timestamp).toLocaleTimeString('pl-PL', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                <div className="break-words text-[13px] leading-relaxed">
                  <AriaMarkdownMessage text={msg.text} />
                </div>

                {!isOperator &&
                  (msg.intentCategory === 'official_si_google_collab' ||
                    (msg.text.includes('svl364-fleet-command-pso@google.com') &&
                      msg.text.includes('mailto:'))) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-cyan-500/20 pt-2.5">
                      <a
                        href={officialCollabDraft.mailtoHref}
                        data-testid={`btn-chat-mailto-google-6-${msg.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/30 hover:text-white"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Otwórz gotowy mail (mailto: · 6 adresów)
                      </a>
                      <button
                        type="button"
                        onClick={() => setShowAuxiliaryDeck(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 font-mono text-[11px] text-slate-200 transition-colors hover:border-emerald-400/40 hover:text-white"
                      >
                        Otwórz panel Współpracy Mailowej
                      </button>
                    </div>
                  )}

                {!isOperator && Array.isArray(msg.appliedActions) && msg.appliedActions.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-2">
                    {msg.appliedActions.map((act, idx) => (
                      <span
                        key={`${msg.id}-act-${idx}`}
                        className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300"
                      >
                        ✓ {act}
                      </span>
                    ))}
                  </div>
                )}

                {!isOperator && Array.isArray(msg.quickReplies) && msg.quickReplies.length > 0 && (
                  <div className="mt-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap border-t border-white/[0.06] pt-2 pb-0.5">
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">Odpowiedz:</span>
                    {msg.quickReplies.map((qr, idx) => (
                      <button
                        key={`${msg.id}-qr-${idx}`}
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSend(qr)}
                        className="shrink-0 rounded-md border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-500/20 hover:text-white disabled:opacity-40"
                      >
                        {qr}
                      </button>
                    ))}
                  </div>
                )}
              </article>
            );
          })}

          {busy && (
            <div className="mr-4 rounded-xl border border-cyan-500/30 bg-[#0c1422] p-3 font-mono text-xs text-cyan-200">
              Przygotowywanie odpowiedzi (Swobodna Rozmowa · Omega_OS)...
            </div>
          )}
        </div>

        {/* Compact Bottom Composer & Single-Line Horizontal Quick Starters */}
        <div className="relative border-t border-white/[0.08] bg-[#050911] px-3 py-2.5 sm:px-4">
          {slashOpen && (
            <div
              data-testid="system-chat-slash-menu"
              className="absolute bottom-full left-3 right-3 z-20 mb-2 max-h-52 overflow-y-auto rounded-xl border border-white/15 bg-[#0b111d] divide-y divide-white/[0.06] shadow-2xl"
            >
              {slashMatches.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => setInput(cmd.insertText)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-xs text-slate-200 transition-colors hover:bg-white/[0.06]"
                >
                  <span className="font-mono font-semibold text-emerald-300">
                    {cmd.command}{' '}
                    <span className="font-sans font-normal text-slate-300">{cmd.label}</span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">Tab aby uzupełnić</span>
                </button>
              ))}
            </div>
          )}

          {/* Single-Line Horizontal Scrollable Strip for Starters & Quick Commands (never wraps into tall rows on mobile) */}
          <div className="mb-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1">
            <span className="font-mono text-[10px] font-bold uppercase text-cyan-300 shrink-0">
              Rozmowa:
            </span>
            {SYSTEM_CONVERSATION_STARTERS.map((starter) => (
              <button
                key={starter.id}
                type="button"
                disabled={busy}
                data-testid={`system-chat-starter-${starter.id}`}
                onClick={() => void handleSend(starter.prompt)}
                className="shrink-0 rounded-md border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-cyan-100 transition-colors hover:border-cyan-300 hover:bg-cyan-500/20 hover:text-white disabled:opacity-45"
              >
                {starter.label}
              </button>
            ))}
            <span className="mx-1 text-white/20 shrink-0">|</span>
            <span className="font-mono text-[10px] uppercase text-emerald-300 shrink-0">
              [{activeChannelSpec.shortBadge}]:
            </span>
            {activeChannelSpec.quickCommands.map((qc) => (
              <button
                key={qc.id}
                type="button"
                disabled={busy}
                data-testid={`system-chat-quick-${qc.id}`}
                onClick={() => void handleSend(qc.command)}
                className="shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200 transition-colors hover:border-emerald-400/45 hover:bg-emerald-500/15 hover:text-white disabled:opacity-45"
              >
                {qc.label}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              data-testid="system-chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (slashOpen && e.key === 'Tab') {
                  e.preventDefault();
                  setInput(slashMatches[0].insertText);
                  return;
                }
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder="Napisz swobodnie po polsku do jądra systemu (np. Cześć! Co słychać w systemie i na orbicie?, Opowiedz o flocie, Rozwiń temat) lub podaj komendę ROOT..."
              className="flex-1 resize-none rounded-xl border border-white/15 bg-[#090f1a] px-3.5 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-400 outline-none transition-colors focus:border-emerald-400"
            />
            <button
              type="button"
              data-testid="system-chat-send"
              disabled={busy || !input.trim()}
              onClick={() => void handleSend()}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 font-mono text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-35"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Wyślij</span>
            </button>
          </div>
        </div>
      </section>

      {/* BELOW THE FULL-SCREEN CHAT: Compact Bar + Optional Expandable Auxiliary Deck (v15.0 + Locally Uncensored + Terminal) */}
      <div className="rounded-xl border border-white/10 bg-[#070c14] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="font-mono font-bold text-emerald-300">
              ● Zaplecze Systemowe Ring-0 (poniżej pełnoekranowego czatu):
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              Google Spacetime v15.0 Chronos-Prime · Locally Uncensored {LOCALLY_UNCENSORED_BRIDGE_SPEC.version} · Terminal ROOT
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectTab('cockpit')}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-cyan-400/40 hover:text-white"
            >
              <Cpu className="h-3 w-3 text-cyan-400" />
              Mostek
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('space_fleet')}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-amber-400/40 hover:text-white"
            >
              <Rocket className="h-3 w-3 text-amber-400" />
              Flota ({fleetTotal})
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('omega1_bridge')}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-emerald-400/40 hover:text-white"
            >
              <Activity className="h-3 w-3 text-emerald-400" />
              omega_1 MCP (18)
            </button>
            <button
              type="button"
              onClick={() => setShowAuxiliaryDeck((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              {showAuxiliaryDeck ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Zwiń Panele Pomocnicze
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Rozwiń Projekt v15.0, Locally-Uncensored & Terminal ROOT
                </>
              )}
            </button>
          </div>
        </div>

        {/* Always-present compact locally-uncensored bridge strip for instant verification & 1-click commands */}
        <section
          data-testid="locally-uncensored-integration-card"
          className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-[#0a101b] px-3 py-2"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
              GITHUB BRIDGE
            </span>
            <span className="font-mono text-xs font-bold text-white">
              {LOCALLY_UNCENSORED_BRIDGE_SPEC.owner}/{LOCALLY_UNCENSORED_BRIDGE_SPEC.repo} (
              {LOCALLY_UNCENSORED_BRIDGE_SPEC.version})
            </span>
            <span className="text-[11px] text-slate-400">
              Chat · Create · Code · Watchers · Rewind (100% Lokalnie · 0 AI)
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={busy}
              data-testid="btn-chat-inspect-locally-uncensored"
              onClick={() =>
                void handleSend(
                  'Pokaż integrację PurpleDoubleD/locally-uncensored v3.1.5 z magistralą Ring-0'
                )
              }
              className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-45"
            >
              Raport locally-uncensored v3.1.5
            </button>
            <button
              type="button"
              disabled={busy || mcpRunningTool !== null}
              onClick={() =>
                void handleRunMcpDirect('omega1_telemetry', '/mcp omega1_telemetry')
              }
              className="rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-45"
            >
              MCP: omega1_telemetry
            </button>
            <button
              type="button"
              disabled={busy || mcpRunningTool !== null}
              onClick={() => void handleRunMcpDirect('delta9_query', '/mcp delta9_query')}
              className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-45"
            >
              MCP: delta9_query ({delta9TablesCount})
            </button>
            <a
              href={LOCALLY_UNCENSORED_BRIDGE_SPEC.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-slate-300 hover:text-white"
            >
              GitHub
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </section>

        {showAuxiliaryDeck && (
          <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
            <SpacetimeModernizationCommandCenter
              state={state}
              busy={busy}
              onSyncNow={onSyncNow ? () => void onSyncNow() : undefined}
              onExecuteRootPurchaseInChat={(cmd) => void handleSend(cmd)}
              onOpenFleetTab={() => onSelectTab('space_fleet')}
              onOpenOmega1Bridge={() => onSelectTab('omega1_bridge')}
              onOpenRemoteDesktop={() => onSelectTab('remote_link')}
            />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => onSelectTab('modules')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-xs text-slate-300 hover:border-white/25 hover:text-white"
              >
                <Layers className="h-3.5 w-3.5 text-emerald-400" />
                40 Modułów Enterprise
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('remote_link')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-xs text-slate-300 hover:border-white/25 hover:text-white"
              >
                <Monitor className="h-3.5 w-3.5 text-cyan-400" />
                noVNC Live VM
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (onExecuteTerminalCommand) {
                    void onExecuteTerminalCommand('cat /proc/omega_fleet_registry');
                  }
                  void handleSend('cat /proc/omega_fleet_registry');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-xs text-slate-300 hover:border-sky-400/40 hover:text-white"
              >
                <Database className="h-3.5 w-3.5 text-sky-400" />
                /proc/omega_fleet_registry
              </button>
              {onSyncNow && (
                <button
                  type="button"
                  onClick={() => void onSyncNow()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 font-mono text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sync Ring-0
                </button>
              )}
            </div>

            {terminalSlot && (
              <section className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-slate-300">
                    <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
                    Zintegrowany Terminal ROOT (<code className="text-emerald-300">root@linux-jedi</code> · sprzężony
                    1:1 z Czatem Systemowym)
                  </span>
                </div>
                {terminalSlot}
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
