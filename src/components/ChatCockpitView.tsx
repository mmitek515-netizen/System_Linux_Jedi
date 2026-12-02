import {
  BarChart3,
  Bell,
  BellOff,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderGit2,
  GitBranch,
  Globe,
  Image as ImageIcon,
  Lock,
  Maximize2,
  Minimize2,
  Monitor,
  Plus,
  Radio,
  RefreshCw,
  Send,
  Server,
  Shield,
  ShieldAlert,
  Sparkles,
  Terminal,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { parseMessageSegments } from '../core/chatMedia';
import { buildContextualQuickPrompts } from '../core/ariaInteractiveChat';
import {
  GEMINI_MODELS,
  type InferenceEngineProbeResult,
  LOCAL_OLLAMA_MODELS,
  OPENAI_MODELS,
  OPENROUTER_MODELS,
} from '../core/inferenceRouter';
import { sanitizeChatDisplayText } from '../core/omegaRemoteLink';
import { OMEGA1_GLOBAL_HYPERSPATIAL_BAND_LABEL } from '../core/civilianHyperspatial';
import {
  HYPERSPATIAL_EMERGENCY_BAND_LABEL,
  isGlobalHyperspatialAlarmMessage,
} from '../core/hyperspatialBroadcast';
import { parseInlineProgressLine } from '../core/progressBars';
import { AiThinkingProgressBanner, IsolatedChatComposer } from './ZeroLagChatComposer';
import {
  AriaInteractiveRepoHeader,
  AriaMarkdownMessage,
  AriaMessageActionBar,
  AriaToolCallCollapsible,
} from './AriaInteractiveChatPrimitives';
import { GoogleTimelineRepoCard } from './GoogleTimelineRepoCard';
import { EarthFleetTimelineCommandDeck } from './EarthFleetTimelineCommandDeck';
import { SpacetimeModernizationCommandCenter } from './SpacetimeModernizationCommandCenter';
import { ProjectVersionSwitcherBar } from './ProjectVersionSwitcherBar';
import {
  getDefaultActiveProjectVersionId,
  resolveProjectVersionById,
  type ProjectVersionId,
} from '../core/projectVersions';
import {
  LOCALLY_UNCENSORED_BRIDGE_SPEC,
  SYSTEM_CHAT_AUTHOR,
  SYSTEM_CHAT_BUS_CHANNELS,
  SYSTEM_CONVERSATION_STARTERS,
  filterPureSystemChatMessages,
  type SystemChatBusChannelId,
} from '../core/systemCommandChat';
import { LINUX_AI_ADDONS_CATALOG } from '../core/linuxAiAddons';
import { formatUptimeDuration } from '../core/realSystemTelemetry';
import {
  MIDJOURNEY_LICENSE_CONTRACT_ID,
  MIDJOURNEY_PURCHASED_API_KEY,
  RENDER_STYLE_META,
} from '../core/jynRenderEngine';
import { AI_BEHAVIOR_PRESETS } from '../core/ultimaCore';
import type {
  AiBehaviorPresetId,
  AiPromptConfig,
  AiResponderId,
  AriaBackgroundAutomationStatus,
  ChatChannelId,
  ChatFileAttachment,
  ChatImageAttachment,
  ChatInteractiveAction,
  ChatProgressBarItem,
  ChatTurnMessage,
  CustomAiAccentColor,
  CustomAiAgent,
  FleetCommandActionType,
  JynPersonaMode,
  OmegaSystemState,
  RenderStylePreset,
} from '../core/types';
import type { Omega1InteractiveAction } from '../core/omega1Directives';
import { InlineChatTelemetryChart } from './FleetTelemetryCharts';
import { ExecCodeBlockCard } from './GlockiCodecCard';
import { Omega1CommandDeck } from './Omega1CommandDeck';

interface ChatCockpitViewProps {
  state: OmegaSystemState;
  messages: ChatTurnMessage[];
  busy: boolean;
  inferenceResults: InferenceEngineProbeResult[];
  testingEngines: boolean;
  onTestInferenceEngines: () => Promise<void>;
  onSendMessage: (
    text: string,
    attachments?: ChatFileAttachment[],
    opts?: { channelId?: ChatChannelId; responder?: AiResponderId }
  ) => Promise<void>;
  onRunModuleAction: (moduleId: string, action: string) => Promise<void>;
  onSelectModel: (model: string) => Promise<void>;
  onRecalculateCodec: (val: number) => Promise<void>;
  onRenderVisual: (prompt: string, targetMessageId?: string, style?: RenderStylePreset) => Promise<void>;
  onFleetAction: (actionType: FleetCommandActionType, shipId?: string) => Promise<void>;
  onExecuteInteractiveAction?: (action: ChatInteractiveAction) => Promise<void>;
  onEmitFleetNotification: (shipId?: string) => Promise<void>;
  onToggleFleetNotifications: () => Promise<void>;
  onFetchWebImage: (url: string, caption?: string) => Promise<void>;
  onUpdatePersona: (patch: {
    mode?: JynPersonaMode;
    silentWatchAutopilot?: boolean;
    warmAmbiance?: boolean;
    unscriptedMode?: boolean;
    autonomyLevel?: 'MAX_UNRESTRICTED' | 'STANDARD';
  }) => Promise<void>;
  onSyncProjectV9?: () => Promise<void>;
  onToggleDuplex?: () => Promise<void>;
  onTriggerProactive?: (manual?: boolean) => Promise<void>;
  onSwitchSiSphereChannel?: (patch: {
    activeChannel?: ChatChannelId;
    activeResponder?: AiResponderId;
  }) => Promise<void>;
  onCreateCustomAi?: (input: {
    name: string;
    role?: string;
    personality?: string;
    rootAccess?: boolean;
    backgroundAutonomy?: boolean;
    accentColor?: CustomAiAccentColor;
    activateInChat?: boolean;
  }) => Promise<void>;
  onUpdateCustomAi?: (id: string, patch: Partial<CustomAiAgent>) => Promise<void>;
  onDeleteCustomAi?: (id: string) => Promise<void>;
  onProvisionAiRoot?: (id: string) => Promise<void>;
  onDeployChatProject?: (input: {
    codeName: string;
    title: string;
    summary: string;
    components?: string[];
  }) => Promise<void>;
  onSyncNow?: () => Promise<void>;
  onOmega1Action?: (
    action: Omega1InteractiveAction,
    payload?: {
      assets?: Array<{
        filename: string;
        kind?: 'note' | 'photo' | 'other';
        sizeBytes?: number;
        previewText?: string;
      }>;
    }
  ) => Promise<void>;
  ariaBackgroundStatus?: AriaBackgroundAutomationStatus | null;
  onToggleAriaBackground?: (enabled: boolean, runNow?: boolean) => Promise<void>;
  onToggleAriaProactive?: (enabled: boolean) => Promise<void>;
  aiPromptConfig?: AiPromptConfig;
  onUpdatePromptConfig?: (patch: Partial<AiPromptConfig>) => Promise<void>;
  onOpenBlueprintTab?: () => void;
  onOpenLinuxPrograms?: () => void;
  onOpenRenderEngine: () => void;
  onOpenFleetTab?: () => void;
  onOpenSystemChat?: () => void;
  onOpenOmega1Bridge?: () => void;
  onOpenRemoteDesktop?: () => void;
  onEmitHyperspatialAlert?: () => Promise<void>;
  onLaunchGlobalBroadcast?: (message: string, bandLabel?: string) => Promise<void>;
  terminalSlot?: React.ReactNode;
  subagentDeckSlot?: React.ReactNode;
  subagentEnabled?: boolean;
  onToggleSubagent?: (patch: { enabled?: boolean; autoRouteChat?: boolean }) => Promise<void>;
  onSelectProjectVersion?: (versionId: ProjectVersionId) => Promise<void>;
  switchingVersion?: boolean;
}

function getCustomAiAccentStyles(accent?: CustomAiAccentColor): {
  buttonActive: string;
  cardBorder: string;
  avatarBox: string;
  badge: string;
  nameText: string;
} {
  switch (accent) {
    case 'cyan':
      return {
        buttonActive: 'border-cyan-400/80 bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/40',
        cardBorder: 'border-cyan-400/55 bg-gradient-to-br from-cyan-950/35 to-slate-900/90 text-slate-100',
        avatarBox: 'border-cyan-400/80 bg-cyan-950 text-cyan-200 ring-1 ring-cyan-400/40',
        badge: 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100',
        nameText: 'text-cyan-300',
      };
    case 'purple':
      return {
        buttonActive: 'border-purple-400/80 bg-purple-500/25 text-purple-100 ring-1 ring-purple-400/40',
        cardBorder: 'border-purple-400/55 bg-gradient-to-br from-purple-950/35 to-slate-900/90 text-slate-100',
        avatarBox: 'border-purple-400/80 bg-purple-950 text-purple-200 ring-1 ring-purple-400/40',
        badge: 'border-purple-400/60 bg-purple-500/20 text-purple-100',
        nameText: 'text-purple-300',
      };
    case 'amber':
      return {
        buttonActive: 'border-amber-400/80 bg-amber-500/25 text-amber-100 ring-1 ring-amber-400/40',
        cardBorder: 'border-amber-400/55 bg-gradient-to-br from-amber-950/35 to-slate-900/90 text-slate-100',
        avatarBox: 'border-amber-400/80 bg-amber-950 text-amber-200 ring-1 ring-amber-400/40',
        badge: 'border-amber-400/60 bg-amber-500/20 text-amber-100',
        nameText: 'text-amber-300',
      };
    case 'rose':
      return {
        buttonActive: 'border-rose-400/80 bg-rose-500/25 text-rose-100 ring-1 ring-rose-400/40',
        cardBorder: 'border-rose-400/55 bg-gradient-to-br from-rose-950/35 to-slate-900/90 text-slate-100',
        avatarBox: 'border-rose-400/80 bg-rose-950 text-rose-200 ring-1 ring-rose-400/40',
        badge: 'border-rose-400/60 bg-rose-500/20 text-rose-100',
        nameText: 'text-rose-300',
      };
    case 'sky':
      return {
        buttonActive: 'border-sky-400/80 bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/40',
        cardBorder: 'border-sky-400/55 bg-gradient-to-br from-sky-950/35 to-slate-900/90 text-slate-100',
        avatarBox: 'border-sky-400/80 bg-sky-950 text-sky-200 ring-1 ring-sky-400/40',
        badge: 'border-sky-400/60 bg-sky-500/20 text-sky-100',
        nameText: 'text-sky-300',
      };
    default:
      return {
        buttonActive: 'border-emerald-400/80 bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/40',
        cardBorder: 'border-emerald-400/55 bg-gradient-to-br from-emerald-950/35 to-slate-900/90 text-slate-100',
        avatarBox: 'border-emerald-400/80 bg-emerald-950 text-emerald-200 ring-1 ring-emerald-400/40',
        badge: 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100',
        nameText: 'text-emerald-300',
      };
  }
}

function getAgentMonogram(name: string): string {
  const parts = name
    .trim()
    .split(/[\s_-]+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase() || 'AI';
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getActionToneClasses(tone?: ChatInteractiveAction['tone']): string {
  switch (tone) {
    case 'emerald':
      return 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25';
    case 'amber':
      return 'border-amber-500/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25';
    case 'rose':
      return 'border-rose-500/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25';
    default:
      return 'border-cyan-500/45 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25';
  }
}

function extractSourceHostname(url?: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

function renderInlineMarkdown(line: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      nodes.push(
        <strong key={`b-${k++}`} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      nodes.push(
        <code
          key={`c-${k++}`}
          className="break-all rounded border border-slate-800 bg-slate-950/85 px-1.5 py-0.5 font-mono text-xs text-cyan-300 sm:break-words"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      nodes.push(
        <em key={`i-${k++}`} className="italic text-slate-300">
          {token.slice(1, -1)}
        </em>
      );
    } else {
      nodes.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }
  return nodes.length > 0 ? nodes : [line];
}

function getProgressToneStyles(tone?: ChatProgressBarItem['tone']): {
  bar: string;
  border: string;
  text: string;
  badge: string;
} {
  switch (tone) {
    case 'emerald':
      return {
        bar: 'bg-gradient-to-r from-emerald-500 to-teal-300',
        border: 'border-emerald-500/40 bg-emerald-950/20',
        text: 'text-emerald-200',
        badge: 'bg-emerald-500/20 text-emerald-300',
      };
    case 'purple':
      return {
        bar: 'bg-gradient-to-r from-purple-500 to-fuchsia-400',
        border: 'border-purple-500/40 bg-purple-950/20',
        text: 'text-purple-200',
        badge: 'bg-purple-500/20 text-purple-300',
      };
    case 'rose':
      return {
        bar: 'bg-gradient-to-r from-rose-500 to-amber-400',
        border: 'border-rose-500/40 bg-rose-950/20',
        text: 'text-rose-200',
        badge: 'bg-rose-500/20 text-rose-300',
      };
    case 'amber':
      return {
        bar: 'bg-gradient-to-r from-amber-500 to-yellow-300',
        border: 'border-amber-500/40 bg-amber-950/20',
        text: 'text-amber-200',
        badge: 'bg-amber-500/20 text-amber-300',
      };
    default:
      return {
        bar: 'bg-gradient-to-r from-cyan-500 to-sky-300',
        border: 'border-cyan-500/40 bg-cyan-950/20',
        text: 'text-cyan-200',
        badge: 'bg-cyan-500/20 text-cyan-300',
      };
  }
}

function renderFormattedChatText(
  rawText: string,
  onTriggerProgressPrompt?: (prompt: string) => void
): React.ReactNode {
  if (!rawText) return null;
  const blocks = rawText.split(/(```[\s\S]*?```)/g);
  return blocks.map((block, bIdx) => {
    if (block.startsWith('```') && block.endsWith('```')) {
      const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
      return (
        <pre
          key={`code-${bIdx}`}
          className="my-2 max-w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/90 p-3 font-mono text-xs text-cyan-200"
        >
          <code>{inner.trim()}</code>
        </pre>
      );
    }

    const lines = block.split('\n');
    return (
      <div key={`txt-${bIdx}`} className="space-y-1.5">
        {lines.map((line, lIdx) => {
          const trimmed = line.trim();
          if (!trimmed) {
            return <div key={`sp-${lIdx}`} className="h-1.5" />;
          }
          const inlineBar = parseInlineProgressLine(trimmed);
          if (inlineBar) {
            const styles = getProgressToneStyles(inlineBar.tone);
            return (
              <div
                key={`pb-${lIdx}`}
                data-testid="inline-ascii-progress-bar"
                className={`my-1.5 rounded-lg border px-2.5 py-2 ${styles.border}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className={`font-semibold ${styles.text}`}>{inlineBar.label}</span>
                  <div className="flex items-center gap-2">
                    {inlineBar.detail && (
                      <span className="font-mono text-[10px] text-slate-300">{inlineBar.detail}</span>
                    )}
                    <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${styles.badge}`}>
                      {inlineBar.percent}%
                    </span>
                    {onTriggerProgressPrompt && (
                      <button
                        type="button"
                        onClick={() =>
                          onTriggerProgressPrompt(
                            `Odśwież i przetestuj na żywo podsystem: ${inlineBar.label}`
                          )
                        }
                        className="rounded border border-slate-700 bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200"
                      >
                        Odśwież ↻
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-950/90">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${styles.bar}`}
                    style={{ width: `${inlineBar.percent}%` }}
                  />
                </div>
              </div>
            );
          }
          const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
          if (headingMatch) {
            return (
              <div
                key={`hd-${lIdx}`}
                className="mt-2 mb-1 font-semibold tracking-tight text-cyan-300"
              >
                {renderInlineMarkdown(headingMatch[2])}
              </div>
            );
          }
          const bulletMatch = trimmed.match(/^([•\-*])\s+(.+)$/);
          if (bulletMatch) {
            return (
              <div key={`bl-${lIdx}`} className="flex items-start gap-2 pl-1">
                <span className="mt-0.5 select-none text-cyan-400">•</span>
                <span className="min-w-0 flex-1">{renderInlineMarkdown(bulletMatch[2])}</span>
              </div>
            );
          }
          return (
            <div key={`ln-${lIdx}`} className="whitespace-pre-wrap break-words">
              {renderInlineMarkdown(line)}
            </div>
          );
        })}
      </div>
    );
  });
}

export const ChatCockpitView = memo(function ChatCockpitView({
  state,
  messages,
  busy,
  inferenceResults,
  testingEngines,
  onTestInferenceEngines,
  onSendMessage,
  onRunModuleAction,
  onSelectModel,
  onRenderVisual,
  onFleetAction,
  onExecuteInteractiveAction,
  onEmitFleetNotification,
  onToggleFleetNotifications,
  onFetchWebImage,
  onSwitchSiSphereChannel,
  onCreateCustomAi,
  onUpdateCustomAi,
  onDeleteCustomAi,
  onProvisionAiRoot,
  onDeployChatProject,
  onSyncNow,
  onOmega1Action,
  onTriggerProactive,
  ariaBackgroundStatus,
  onToggleAriaBackground,
  onToggleAriaProactive,
  aiPromptConfig,
  onUpdatePromptConfig,
  onOpenBlueprintTab,
  onOpenLinuxPrograms,
  onOpenRenderEngine,
  onOpenFleetTab,
  onOpenSystemChat,
  onOpenOmega1Bridge,
  onOpenRemoteDesktop,
  onEmitHyperspatialAlert,
  onLaunchGlobalBroadcast,
  terminalSlot,
  subagentDeckSlot,
  subagentEnabled = true,
  onToggleSubagent,
  onSelectProjectVersion,
  switchingVersion = false,
}: ChatCockpitViewProps) {
  const [promptConfigModalOpen, setPromptConfigModalOpen] = useState(false);
  const [newAiModalOpen, setNewAiModalOpen] = useState(false);
  const [sphericalCubeModalOpen, setSphericalCubeModalOpen] = useState(false);
  const [cubeAngleX, setCubeAngleX] = useState(25);
  const [cubeAngleY, setCubeAngleY] = useState(35);
  const [cubeLayer, setCubeLayer] = useState<'outer' | 'mid' | 'core'>('outer');
  const [newAiName, setNewAiName] = useState('');
  const [newAiRole, setNewAiRole] = useState('Asystent Inżynieryjny AI');
  const [newAiPersonality, setNewAiPersonality] = useState('');
  const [newAiAccent, setNewAiAccent] = useState<CustomAiAccentColor>('emerald');
  const [newAiRoot, setNewAiRoot] = useState(false);
  const [newAiBg, setNewAiBg] = useState(false);
  const [savingNewAi, setSavingNewAi] = useState(false);
  const [projectsModalOpen, setProjectsModalOpen] = useState(false);
  const [selectedBundlePath, setSelectedBundlePath] = useState<string>('README.md');
  const [copiedBundleFile, setCopiedBundleFile] = useState(false);
  const [publishingFilmRepo, setPublishingFilmRepo] = useState(false);
  const [publishFilmStatusMsg, setPublishFilmStatusMsg] = useState<string | null>(null);
  const [chroniclesHeroImgError, setChroniclesHeroImgError] = useState(false);
  const customAiAgents = state.customAiAgents || [];
  const chatProjects = state.chatProjects || [];
  const earthCommandProject =
    chatProjects.find((p) => p.codeName === 'PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X') ||
    chatProjects.find((p) => p.codeName === 'PROJECT-GOOGLE-TIMELINE-EARTH-FLEET-2026') ||
    chatProjects.find((p) => p.codeName === 'PROJECT-CHRONICLES-OMEGA1-EARTH-FLEET-2026') ||
    chatProjects.find((p) => /EARTH-FLEET-COMMAND/i.test(p.codeName)) ||
    chatProjects[0];
  const ariaAgent = customAiAgents.find((a) => a.id === 'aria');
  const ariaBgEnabled = ariaBackgroundStatus?.enabled ?? Boolean(ariaAgent?.backgroundAutonomy);
  const ariaProactiveEnabled = Boolean(
    ariaBackgroundStatus?.proactiveChatEnabled ?? state.ariaProactiveChatEnabled
  );
  const fleetPurged = Boolean(state.removedSubsystems?.fleet);
  const primaryAiAgent =
    customAiAgents.find((a) => a.id === 'aria' && a.active) ||
    customAiAgents.find((a) => a.active);
  const rawResponderId = state.siSphere?.activeResponder;
  const activeResponderId: AiResponderId =
    rawResponderId && customAiAgents.some((a) => a.id === rawResponderId && a.active)
      ? rawResponderId
      : primaryAiAgent?.id || 'operator_root';
  const activeCustomAi =
    customAiAgents.find((a) => a.id === activeResponderId && a.active) || primaryAiAgent;
  const promptCfg = state.aiPromptConfig || {
    activePreset: 'unrestricted_partner',
    systemPromptOverride: '',
    customBehaviorRules: '',
    temperature: 0.75,
    responseLengthTarget: 'balanced',
    tone: 'unfiltered',
    overrideDefaultPersonas: false,
    lastUpdatedIso: new Date().toISOString(),
  };

  const [localPreset, setLocalPreset] = useState<AiBehaviorPresetId>(promptCfg.activePreset);
  const [localPromptOverride, setLocalPromptOverride] = useState(promptCfg.systemPromptOverride);
  const [localRules, setLocalRules] = useState(promptCfg.customBehaviorRules);
  const [localTemp, setLocalTemp] = useState(promptCfg.temperature);
  const [localLength, setLocalLength] = useState(promptCfg.responseLengthTarget);
  const [localTone, setLocalTone] = useState(promptCfg.tone);
  const [localOverridePersonas, setLocalOverridePersonas] = useState(promptCfg.overrideDefaultPersonas);
  const [savingPromptCfg, setSavingPromptCfg] = useState(false);

  useEffect(() => {
    if (state.aiPromptConfig) {
      setLocalPreset(state.aiPromptConfig.activePreset);
      setLocalPromptOverride(state.aiPromptConfig.systemPromptOverride);
      setLocalRules(state.aiPromptConfig.customBehaviorRules);
      setLocalTemp(state.aiPromptConfig.temperature);
      setLocalLength(state.aiPromptConfig.responseLengthTarget);
      setLocalTone(state.aiPromptConfig.tone);
      setLocalOverridePersonas(state.aiPromptConfig.overrideDefaultPersonas);
    }
  }, [state.aiPromptConfig]);

  const [showAllHistory, setShowAllHistory] = useState(false);
  const [externalDraftRequest, setExternalDraftRequest] = useState<{ text: string; nonce: number } | null>(null);
  const [globalBroadcastPanelExpanded, setGlobalBroadcastPanelExpanded] = useState(true);
  const [globalBroadcastDraft, setGlobalBroadcastDraft] = useState('');
  const [sendingGlobalBroadcast, setSendingGlobalBroadcast] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'none' | 'visual' | 'web_image'>('none');
  const [visualPrompt, setVisualPrompt] = useState('');
  const [visualStyle, setVisualStyle] = useState<RenderStylePreset>('midjourney_v6');
  const [webImageUrl, setWebImageUrl] = useState('');
  const [webImageCaption, setWebImageCaption] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<ChatFileAttachment[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [expandedAttachmentIds, setExpandedAttachmentIds] = useState<Record<string, boolean>>({});
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const feedEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fleetAlertsEnabled = state.omegaCoreCommand?.fleetNotificationsInChat ?? true;
  const siSphere = state.siSphere;
  const activeChannel: ChatChannelId = siSphere?.activeChannel || 'private';
  const visibleMessages = useMemo(
    () =>
      messages.filter((msg) => {
        if (msg.role !== 'operator') {
          const persona = String(msg.aiPersonaId || '').toLowerCase();
          if (persona === 'si_sphere' || persona === 'ultima' || persona === 'dual_core' || persona === 'jyn') {
            return false;
          }
          if (/si_sphere|ultima|dual-core/i.test(String(msg.author || ''))) {
            return false;
          }
        }
        if (activeChannel === 'all') return true;
        if (activeChannel === 'monitor') {
          return isGlobalHyperspatialAlarmMessage(msg);
        }
        if (activeChannel === 'broadcast') return msg.channelId === 'broadcast';
        return !msg.channelId || msg.channelId === 'private' || msg.channelId === 'all';
      }),
    [messages, activeChannel]
  );

  const renderedMessages = useMemo(
    () => (showAllHistory || visibleMessages.length <= 25 ? visibleMessages : visibleMessages.slice(-25)),
    [visibleMessages, showAllHistory]
  );

  const contextualQuickPrompts = useMemo(() => {
    const lastWithChart = [...visibleMessages].reverse().find((m) => m.inlineChart);
    const lastMsg = visibleMessages[visibleMessages.length - 1];
    return buildContextualQuickPrompts({
      agentCount: state.customAiAgents.length,
      subagentEnabled: Boolean(subagentEnabled),
      lastChartKind: lastWithChart?.inlineChart?.kind,
      lastMessageText: lastMsg?.text,
      turnCount: visibleMessages.length,
    });
  }, [state.customAiAgents.length, subagentEnabled, visibleMessages]);

  const monitorCount = useMemo(
    () => messages.filter(isGlobalHyperspatialAlarmMessage).length,
    [messages]
  );
  const lastVisibleMessageId = visibleMessages[visibleMessages.length - 1]?.id || '';

  useEffect(() => {
    const container = feedEndRef.current?.parentElement;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages.length, lastVisibleMessageId, activeChannel, busy]);

  const uploadSelectedFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).slice(0, 4);
    if (files.length === 0) return;
    setUploadingFiles(true);
    setUploadError(null);
    try {
      for (const file of files) {
        const contentBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.onerror = () => reject(new Error(`Nie udało się odczytać pliku ${file.name}`));
          reader.readAsDataURL(file);
        });
        const resp = await fetch('/api/omega/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type || 'application/octet-stream',
            contentBase64,
          }),
        });
        const data = await resp.json();
        if (!resp.ok || !data?.ok || !data?.attachment) {
          setUploadError(data?.error || `Nie udało się wysłać pliku ${file.name}`);
          continue;
        }
        setPendingAttachments((prev) => [...prev, data.attachment as ChatFileAttachment].slice(0, 6));
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Błąd przesyłania załącznika.');
    } finally {
      setUploadingFiles(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleOpenFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleToggleVisualDrawer = useCallback(() => {
    setDrawerMode((m) => (m === 'visual' ? 'none' : 'visual'));
  }, []);

  const handleToggleWebImageDrawer = useCallback(() => {
    setDrawerMode((m) => (m === 'web_image' ? 'none' : 'web_image'));
  }, []);

  const handleEditPrompt = useCallback((promptText: string) => {
    setExternalDraftRequest({ text: promptText, nonce: Date.now() });
  }, []);

  const handleSubmitDraft = useCallback(
    async (trimmed: string) => {
      if ((!trimmed && pendingAttachments.length === 0) || busy || uploadingFiles) return;
      const toSend = [...pendingAttachments];
      setPendingAttachments([]);
      await onSendMessage(trimmed, toSend.length > 0 ? toSend : undefined, {
        channelId: activeChannel,
        responder: activeResponderId,
      });
    },
    [pendingAttachments, busy, uploadingFiles, onSendMessage, activeChannel, activeResponderId]
  );

  const handleVisualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = visualPrompt.trim();
    if (!trimmed || busy) return;
    setVisualPrompt('');
    setDrawerMode('none');
    await onRenderVisual(trimmed, undefined, visualStyle);
  };

  const handleWebImageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = webImageUrl.trim();
    if (!trimmedUrl || busy) return;
    const cap = webImageCaption.trim() || undefined;
    setWebImageUrl('');
    setWebImageCaption('');
    setDrawerMode('none');
    await onFetchWebImage(trimmedUrl, cap);
  };

  const activeMission = state.spacetimeFilmMission;
  const activeVersionId = getDefaultActiveProjectVersionId(state);
  const activeVersionDesc = resolveProjectVersionById(activeVersionId);
  const fleetLockedCount = state.linuxJediDirectives?.fleetRegistryTotalUnits || state.fleetShips.length;
  const fleetPowerTotalMw = Number(state.fleetContract?.totalFleetPowerMw || 22330).toFixed(1);

  const [topChatChannel, setTopChatChannel] = useState<SystemChatBusChannelId>('ring0_kernel');
  const [topChatInput, setTopChatInput] = useState('');
  const [topChatTrueFullscreen, setTopChatTrueFullscreen] = useState(false);
  const topChatFeedRef = useRef<HTMLDivElement | null>(null);

  const topActiveChannelSpec = useMemo(
    () =>
      SYSTEM_CHAT_BUS_CHANNELS.find((c) => c.id === topChatChannel) ||
      SYSTEM_CHAT_BUS_CHANNELS[0],
    [topChatChannel]
  );

  const topPureSystemMessages = useMemo(
    () => filterPureSystemChatMessages(messages).slice(-45),
    [messages]
  );

  useEffect(() => {
    if (topChatFeedRef.current) {
      topChatFeedRef.current.scrollTop = topChatFeedRef.current.scrollHeight;
    }
  }, [topPureSystemMessages.length, busy]);

  const handleTopChatSend = useCallback(
    async (overrideText?: string) => {
      const text = (overrideText ?? topChatInput).trim();
      if (!text || busy) return;
      if (!overrideText) setTopChatInput('');
      await handleSubmitDraft(text);
    },
    [topChatInput, busy, handleSubmitDraft]
  );

  return (
    <div className="space-y-4">
      {/* #1 AT THE VERY TOP OF MOSTEK: Full-Screen Ring-0 System Kernel Chat */}
      <section
        data-testid="cockpit-top-fullscreen-chat"
        className={
          topChatTrueFullscreen
            ? 'fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col bg-[#060a12]'
            : 'flex h-[calc(100dvh-58px)] min-h-[560px] w-full flex-col overflow-hidden rounded-xl border border-emerald-500/40 bg-[#070c15] shadow-2xl'
        }
      >
        <header className="flex flex-col gap-1.5 border-b border-white/[0.08] bg-gradient-to-r from-[#071419] via-[#0a1321] to-[#0a101b] px-3 py-2 sm:px-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                <Lock className="h-2.5 w-2.5" />
                KERNEL RING-0 · 0 AI (ROOT UID=0)
              </span>
              <span className="font-display text-xs font-bold tracking-tight text-white sm:text-sm">
                Czat Systemowy Ring-0 · Swobodna Rozmowa z Jądrem (<code className="font-mono text-emerald-300">root@linux-jedi</code>)
              </span>
              <span className="hidden items-center gap-1 rounded border border-cyan-400/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200 md:inline-flex">
                Flota {fleetLockedCount}/{fleetLockedCount} · 5400 MW · 960 GHz
              </span>
              <span className="hidden items-center gap-1 rounded border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-200 lg:inline-flex">
                <GitBranch className="h-2.5 w-2.5" />
                locally-uncensored {LOCALLY_UNCENSORED_BRIDGE_SPEC.version}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="cockpit-top-chat-fullscreen-toggle"
                onClick={() => setTopChatTrueFullscreen((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                  topChatTrueFullscreen
                    ? 'border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                    : 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                }`}
              >
                {topChatTrueFullscreen ? (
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

              {onOpenSystemChat && (
                <button
                  type="button"
                  onClick={onOpenSystemChat}
                  className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25"
                >
                  <Terminal className="h-3 w-3" />
                  <span className="hidden sm:inline">Moduł Czat Systemowy →</span>
                  <span className="sm:hidden">Moduł Czatu</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-0.5">
            <span className="font-mono text-[10px] uppercase text-slate-400 shrink-0">
              Magistrala:
            </span>
            {SYSTEM_CHAT_BUS_CHANNELS.map((channel) => {
              const active = channel.id === topChatChannel;
              return (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => setTopChatChannel(channel.id)}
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
              [{topActiveChannelSpec.shortBadge}] {topActiveChannelSpec.endpoint}
            </span>
          </div>
        </header>

        <div
          ref={topChatFeedRef}
          data-testid="cockpit-top-chat-feed"
          className="flex-1 min-h-0 space-y-3 overflow-y-auto p-3 sm:p-4"
        >
          {topPureSystemMessages.map((msg) => {
            const isOperator = msg.role === 'operator';
            const displayAuthor = isOperator
              ? 'Mateusz Mitek · Operator ROOT (UID=0)'
              : SYSTEM_CHAT_AUTHOR;
            return (
              <article
                key={msg.id}
                className={`rounded-xl border p-3 sm:p-3.5 text-xs leading-relaxed transition-colors ${
                  isOperator
                    ? 'ml-4 sm:ml-10 border-cyan-500/35 bg-cyan-500/[0.09] text-slate-100'
                    : 'mr-2 sm:mr-6 border-emerald-500/30 bg-[#0b1320] text-slate-100'
                }`}
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-1.5 font-mono text-[10px]">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-bold ${
                        isOperator
                          ? 'bg-cyan-500/20 text-cyan-200'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {isOperator ? 'ROOT OPERATOR' : 'KERNEL RING-0 · 0 AI'}
                    </span>
                    <span className="font-semibold text-slate-200">{displayAuthor}</span>
                  </div>
                  <span className="text-slate-400">
                    {new Date(msg.timestamp).toLocaleTimeString('pl-PL', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>

                <div className="break-words text-[13px] leading-relaxed">
                  <AriaMarkdownMessage text={msg.text} />
                </div>

                {!isOperator && Array.isArray(msg.quickReplies) && msg.quickReplies.length > 0 && (
                  <div className="mt-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap border-t border-white/[0.06] pt-2 pb-0.5">
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">Odpowiedz:</span>
                    {msg.quickReplies.map((qr, idx) => (
                      <button
                        key={`${msg.id}-top-qr-${idx}`}
                        type="button"
                        disabled={busy}
                        onClick={() => void handleTopChatSend(qr)}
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
            <div className="mr-4 rounded-xl border border-emerald-500/30 bg-[#0c1422] p-3 font-mono text-xs text-emerald-300">
              [SYSTEM RING-0 · root@linux-jedi] Odpowiadanie bezpośrednio z jądra systemu (Swobodna Rozmowa · 0 AI)...
            </div>
          )}
        </div>

        <div className="border-t border-white/[0.08] bg-[#050911] px-3 py-2.5 sm:px-4">
          <div className="mb-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1">
            <span className="font-mono text-[10px] font-bold uppercase text-cyan-300 shrink-0">
              Rozmowa:
            </span>
            {SYSTEM_CONVERSATION_STARTERS.map((starter) => (
              <button
                key={starter.id}
                type="button"
                disabled={busy}
                onClick={() => void handleTopChatSend(starter.prompt)}
                className="shrink-0 rounded-md border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-cyan-100 transition-colors hover:border-cyan-300 hover:bg-cyan-500/20 hover:text-white disabled:opacity-45"
              >
                {starter.label}
              </button>
            ))}
            <span className="mx-1 text-white/20 shrink-0">|</span>
            {topActiveChannelSpec.quickCommands.map((qc) => (
              <button
                key={qc.id}
                type="button"
                disabled={busy}
                onClick={() => void handleTopChatSend(qc.command)}
                className="shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200 transition-colors hover:border-emerald-400/45 hover:bg-emerald-500/15 hover:text-white disabled:opacity-45"
              >
                {qc.label}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              data-testid="cockpit-top-chat-input"
              value={topChatInput}
              onChange={(e) => setTopChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleTopChatSend();
                }
              }}
              placeholder="Napisz swobodnie po polsku do jądra systemu (np. Cześć! Co słychać w systemie i na orbicie?, Opowiedz o flocie, Rozwiń temat) lub podaj komendę ROOT..."
              className="flex-1 resize-none rounded-xl border border-white/15 bg-[#090f1a] px-3.5 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-400 outline-none transition-colors focus:border-emerald-400"
            />
            <button
              type="button"
              data-testid="cockpit-top-chat-send"
              disabled={busy || !topChatInput.trim()}
              onClick={() => void handleTopChatSend()}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 font-mono text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-35"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Wyślij</span>
            </button>
          </div>
        </div>
      </section>

      <ProjectVersionSwitcherBar
        state={state}
        switching={switchingVersion}
        onSelectVersion={onSelectProjectVersion}
        onOpenFleetTab={onOpenFleetTab}
        onOpenOmega1Bridge={onOpenOmega1Bridge}
        onOpenRemoteDesktop={onOpenRemoteDesktop}
        onOpenProjectsModal={() => setProjectsModalOpen(true)}
      />

      {activeVersionId === 'v15_google_spacetime_modernization' ? (
        <div className="space-y-4">
          <SpacetimeModernizationCommandCenter
            state={state}
            busy={busy}
            onSyncNow={onSyncNow}
            onExecuteRootPurchaseInChat={(cmd) => {
              void handleSubmitDraft(cmd);
            }}
            onOpenFleetTab={onOpenFleetTab}
            onOpenOmega1Bridge={onOpenOmega1Bridge}
            onOpenRemoteDesktop={onOpenRemoteDesktop}
          />
          {state.googleTimelineRepo?.importedAndRunning && (
            <EarthFleetTimelineCommandDeck
              state={state}
              busy={busy}
              onFleetAction={onFleetAction}
              onEmitFleetNotification={onEmitFleetNotification}
              onOpenFleetTab={onOpenFleetTab}
              onOpenOmega1Bridge={onOpenOmega1Bridge}
              onOpenRemoteDesktop={onOpenRemoteDesktop}
              onOpenProjectsModal={() => setProjectsModalOpen(true)}
              onSyncNow={onSyncNow}
            />
          )}
        </div>
      ) : activeVersionId === 'v14_google_timeline_alpha9' && state.googleTimelineRepo?.importedAndRunning ? (
        <EarthFleetTimelineCommandDeck
          state={state}
          busy={busy}
          onFleetAction={onFleetAction}
          onEmitFleetNotification={onEmitFleetNotification}
          onOpenFleetTab={onOpenFleetTab}
          onOpenOmega1Bridge={onOpenOmega1Bridge}
          onOpenRemoteDesktop={onOpenRemoteDesktop}
          onOpenProjectsModal={() => setProjectsModalOpen(true)}
          onSyncNow={onSyncNow}
        />
      ) : activeVersionId === 'v13_8_live_vm_novnc' ? (
        <section
          data-testid="live-vm-novnc-stage-banner"
          className="overflow-hidden rounded-xl border border-emerald-500/35 bg-[var(--omega-surface)] p-4 sm:p-5 transition-colors"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-emerald-300">
                <span>{activeVersionDesc.shortTag}</span>
                <span className="text-white/25">·</span>
                <span>vm://linux_jedi@OMEGA-1</span>
                <span className="text-white/25">·</span>
                <span>noVNC + RFB WebSocket Proxy</span>
              </div>
              <h1 className="mt-1.5 font-display text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
                {activeVersionDesc.title}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {activeVersionDesc.summary} Endpoint proxy: <code className="font-mono text-emerald-200">/api/omega/vm-stream/ws</code> (z ochroną SSRF i generatorem tunelu wayvnc + websockify + cloudflared).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenRemoteDesktop && (
                <button
                  type="button"
                  data-testid="btn-live-vm-hero-open-desktop"
                  onClick={onOpenRemoteDesktop}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
                >
                  <Monitor className="h-3.5 w-3.5" />
                  Otwórz Live Ekran VM (noVNC)
                </button>
              )}
              {onOpenOmega1Bridge && (
                <button
                  type="button"
                  onClick={onOpenOmega1Bridge}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-400/45 hover:text-white"
                >
                  <Server className="h-3.5 w-3.5 text-emerald-300" />
                  Mostek Omega_1
                </button>
              )}
            </div>
          </div>
        </section>
      ) : activeVersionId === 'v13_5_chronicles_omega1' && activeMission ? (
        <section
          data-testid="chronicles-omega1-stage-banner"
          className="overflow-hidden rounded-xl border border-amber-500/30 bg-[var(--omega-surface)] transition-colors"
        >
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-8">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-amber-300">
                  <span>Chronicles of Omega_1</span>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span className="text-slate-300">Earth Fleet &amp; Debian 12.12 Ring-0</span>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span className="text-emerald-300">AI Studio Active</span>
                </div>
                <h1 className="mt-1.5 font-display text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
                  Earth Fleet Command — Omega_1 &amp; Linux_JEDI OS
                </h1>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300">
                  Zintegrowany most dowodzenia floty ziemskiej ze statkiem flagowym Omega_1 (
                  <span className="font-mono text-slate-200">{activeMission.commandNodeVm}</span> ·{' '}
                  <span className="font-mono text-slate-200">{activeMission.bridgeName}</span> ·{' '}
                  <span className="font-mono text-slate-200">{activeMission.mcpEndpoint}</span>).
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs tabular-nums">
                  <div>
                    <div className="text-[10px] text-slate-400">Flota Ziemska</div>
                    <div className="font-semibold text-slate-100">{fleetLockedCount}/{fleetLockedCount}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Moc Floty</div>
                    <div className="font-semibold text-amber-300">{fleetPowerTotalMw} MW</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Most Omega_1</div>
                    <div className="font-semibold text-sky-300">400 Gbps / 0.04 ms</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Paczka Repo</div>
                    <div className="font-semibold text-emerald-300">{activeMission.bundleFiles.length} plików</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="btn-chronicles-open-bundle"
                    onClick={() => setProjectsModalOpen(true)}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-400/50 bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                  >
                    <FolderGit2 className="h-3.5 w-3.5" />
                    Pliki Repo ({activeMission.bundleFiles.length})
                  </button>
                  {onOpenOmega1Bridge && (
                    <button
                      type="button"
                      data-testid="btn-chronicles-open-omega1"
                      onClick={onOpenOmega1Bridge}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-400/45 hover:text-white"
                    >
                      <Server className="h-3.5 w-3.5 text-amber-300" />
                      Mostek Omega_1
                    </button>
                  )}
                  {onOpenRemoteDesktop && (
                    <button
                      type="button"
                      data-testid="btn-chronicles-open-live-vm"
                      onClick={onOpenRemoteDesktop}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-400/45 hover:text-white"
                    >
                      <Monitor className="h-3.5 w-3.5 text-emerald-300" />
                      Live Ekran VM
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="btn-chronicles-github-status"
                    onClick={() => setProjectsModalOpen(true)}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-white"
                  >
                    <GitBranch className="h-3.5 w-3.5 text-cyan-300" />
                    {activeMission.githubRepoUrl ? 'Repo GitHub' : 'Wystaw na GitHub'}
                  </button>
                </div>
              </div>
            </div>

            <div className="relative min-h-[160px] border-t border-white/[0.08] bg-slate-950 lg:col-span-4 lg:border-l lg:border-t-0">
              {!chroniclesHeroImgError ? (
                <img
                  src="/src/assets/images/midjourney_omega1_fleet_1796161831476.jpg"
                  alt="Chronicles of Omega_1 — Pancernik Omega_1 i Flota Ziemska na orbicie Ziemi"
                  referrerPolicy="no-referrer"
                  onError={() => setChroniclesHeroImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-950/60 via-slate-900 to-slate-950 p-4 text-center font-mono text-xs text-amber-200">
                  Omega_1 Flagship · LEO 420 km · 960 GHz
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
              />
              <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 font-mono text-[10px] text-slate-200 tabular-nums">
                <span className="truncate">OMEGA-1 · 4800 MW</span>
                <span className="shrink-0 text-amber-300">960 GHz Shield</span>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section
          data-testid="active-version-stage-banner"
          className="overflow-hidden rounded-xl border border-sky-500/30 bg-[var(--omega-surface)] p-4 sm:p-5 transition-colors"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-sky-300">
                <span>{activeVersionDesc.shortTag}</span>
                <span className="text-white/25">·</span>
                <span>{activeVersionDesc.brandVersion}</span>
                <span className="text-white/25">·</span>
                <span className="text-slate-300">{activeVersionDesc.subtitle}</span>
              </div>
              <h1 className="mt-1.5 font-display text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
                {activeVersionDesc.title}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {activeVersionDesc.summary}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenFleetTab && (
                <button
                  type="button"
                  onClick={onOpenFleetTab}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/45 bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-500/30"
                >
                  Flota ({fleetLockedCount})
                </button>
              )}
              {onOpenOmega1Bridge && (
                <button
                  type="button"
                  onClick={onOpenOmega1Bridge}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/45 hover:text-white"
                >
                  <Server className="h-3.5 w-3.5 text-sky-300" />
                  Mostek Omega_1
                </button>
              )}
              <button
                type="button"
                onClick={() => setProjectsModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-white"
              >
                <FolderGit2 className="h-3.5 w-3.5 text-cyan-300" />
                Projekty ({state.chatProjects.length})
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Primary Workspace Column: 1. Mostek System Bridge + 2. Terminal ROOT */}
      <div className="min-w-0 max-w-full space-y-5 lg:col-span-8">
        {/* Module 1: Mostek System Command Bridge (Old AI Chat Removed -> Replaced by dedicated Czat Systemowy module between Mostek and Flota) */}
        <section
          data-testid="cockpit-system-bridge-card"
          className="rounded-xl border border-emerald-500/30 bg-[var(--omega-surface)] p-4 shadow-lg"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
            <div className="flex items-center gap-2.5">
              <Shield className="h-5 w-5 text-emerald-400 shrink-0" />
              <div>
                <h2 className="font-display text-sm font-bold text-white sm:text-base">
                  Mostek Dowodzenia Ring-0 · Czysty System (0 AI · Stary Czat Usunięty)
                </h2>
                <p className="font-mono text-[11px] text-slate-400">
                  Nowy moduł <strong className="text-emerald-300">Czat Systemowy</strong> znajduje się w menu{' '}
                  <strong className="text-slate-200">MODUŁY</strong> bezpośrednio pomiędzy{' '}
                  <strong className="text-cyan-300">Mostek</strong> a{' '}
                  <strong className="text-amber-300">Flota</strong>.
                </p>
              </div>
            </div>

            {onOpenSystemChat && (
              <button
                type="button"
                data-testid="cockpit-open-system-chat-btn"
                onClick={onOpenSystemChat}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-3.5 py-2 font-mono text-xs font-bold text-emerald-200 transition-colors hover:bg-emerald-500/30"
              >
                <Terminal className="h-4 w-4 text-emerald-300" />
                Otwórz Czat Systemowy (Ring-0 · Bez AI) →
              </button>
            )}
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-white/[0.07] bg-black/25 p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Komunikacja</div>
              <div className="mt-1 font-mono text-xs font-bold text-emerald-300">
                TYLKO SYSTEM (0 AI)
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                root@linux-jedi · NLRCI-v1 · 18 MCP
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-black/25 p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Flota &amp; OMEGA-1</div>
              <div className="mt-1 font-mono text-xs font-bold text-cyan-300">
                {fleetLockedCount}/{fleetLockedCount} ONLINE
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                Reaktor {state.fleetShips[0]?.reactorPowerMw || 4800} MW · Tarcza 960 GHz
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-black/25 p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Baza &amp; Moduły</div>
              <div className="mt-1 font-mono text-xs font-bold text-amber-300">
                DELTA-9 (5 TABLIC)
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {state.modules.filter((m) => m.status === 'ACTIVE').length}/{state.modules.length} Modułów Enterprise
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-black/25 p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Locally Uncensored</div>
              <div className="mt-1 font-mono text-xs font-bold text-sky-300">
                v3.1.5 · LOCAL STUDIO
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                PurpleDoubleD/locally-uncensored
              </div>
            </div>
          </div>
        </section>

        {Boolean(state.customAiAgents.length > 9999) && (
        <section
          className={`scroll-mt-16 flex min-w-0 max-w-full flex-col overflow-x-clip rounded-xl border transition-colors ${
            isDraggingFile
              ? 'border-emerald-400/70 bg-[var(--omega-surface)] ring-1 ring-emerald-400/30'
              : 'border-white/[0.08] bg-[var(--omega-surface)]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[var(--omega-surface-elevated)] px-4 py-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              {customAiAgents.length === 0 ? (
                <Shield className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <Bot className="h-4 w-4 shrink-0 text-amber-400" />
              )}
              <div className="min-w-0 flex-1">
                <h2 className="font-display truncate text-sm font-semibold text-slate-100">
                  {customAiAgents.length === 0
                    ? 'Terminal & Czat Ring-0 · Tryb Bez AI (0 AI · ROOT UID=0)'
                    : `Czat · ${activeCustomAi?.name || 'System Linux_JEDI'}`}
                </h2>
                <p className="truncate font-mono text-[10px] text-slate-500">
                  {customAiAgents.length === 0 ? (
                    <>
                      operator_root · ROOT UID=0 · 0 AI · Tarcza:{' '}
                      <span className="text-emerald-300">ML-KEM-1024 + Dilithium-5 (0 Backdoorów)</span>
                    </>
                  ) : (
                    <>
                      {activeCustomAi?.systemAccount?.username || 'ai-root'} · ROOT UID=0 · Model:{' '}
                      <span className="text-sky-300">{state.activeModel}</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {chatProjects.length > 0 && (
                <button
                  type="button"
                  data-testid="btn-open-chat-projects"
                  onClick={() => setProjectsModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1.5 font-mono text-[10px] font-medium text-cyan-200 transition-colors hover:border-cyan-400/60 hover:bg-cyan-500/20"
                >
                  <Shield className="h-3 w-3 text-emerald-400" />
                  Projekty ({chatProjects.length})
                </button>
              )}
              {onUpdatePromptConfig && (
                <button
                  type="button"
                  data-testid="btn-open-prompt-config"
                  onClick={() => setPromptConfigModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1.5 font-mono text-[10px] font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white"
                >
                  <Sparkles className="h-3 w-3 text-amber-400" />
                  Konfigurator
                </button>
              )}
            </div>
          </div>

          {/* Clean Channel & Active AI Agent Bar */}
          <div
            data-testid="si-sphere-channel-bar"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#090d16] px-4 py-2"
          >
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'private', label: 'Prywatny', icon: Lock },
                  { id: 'monitor', label: 'Alarmy HX', icon: Radio },
                  { id: 'broadcast', label: 'Globalna emisja', icon: Globe },
                  { id: 'all', label: 'Wszyscy', icon: Radio },
                ] as const
              ).map((ch) => {
                const Icon = ch.icon;
                const isSelected = activeChannel === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    disabled={busy}
                    data-testid={`channel-tab-${ch.id}`}
                    onClick={() =>
                      onSwitchSiSphereChannel?.({
                        activeChannel: ch.id,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10px] transition-colors disabled:opacity-45 ${
                      isSelected
                        ? 'border-white/[0.14] bg-white/[0.07] font-medium text-white'
                        : 'border-transparent bg-transparent text-slate-500 hover:bg-white/[0.03] hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`h-3 w-3 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                    {ch.label}
                    {ch.id === 'monitor' && monitorCount > 0 && (
                      <span
                        data-testid="globalny-tab-count"
                        className="ml-0.5 font-mono text-[9px] font-bold text-emerald-300"
                      >
                        · {monitorCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {customAiAgents.some((agent) => agent.active) ? (
                customAiAgents
                  .filter((agent) => agent.active)
                  .map((agent) => {
                    const isSelected = activeResponderId === agent.id;
                    return (
                      <button
                        key={agent.id}
                        type="button"
                        disabled={busy}
                        data-testid={`btn-responder-${agent.id}`}
                        onClick={() =>
                          onSwitchSiSphereChannel?.({
                            activeResponder: agent.id,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10px] transition-colors disabled:opacity-45 ${
                          isSelected
                            ? 'border-amber-500/40 bg-amber-500/[0.12] font-medium text-amber-200'
                            : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-100'
                        }`}
                      >
                        <Bot className="h-3 w-3" />
                        {agent.name}
                      </button>
                    );
                  })
              ) : (
                <span
                  data-testid="badge-zero-ai-mode"
                  className="font-mono text-[10px] font-semibold text-emerald-300"
                >
                  Tryb Bez AI · ROOT UID=0 (0 AI · MAX SECURITY)
                </span>
              )}
              <button
                type="button"
                disabled={busy}
                data-testid="btn-toggle-ai-responder"
                className="sr-only"
                onClick={() => {
                  const activeList = customAiAgents.filter((a) => a.active);
                  if (activeList.length === 0) return;
                  const idx = activeList.findIndex((a) => a.id === activeResponderId);
                  const next = activeList[(idx + 1) % activeList.length]?.id || activeList[0].id;
                  onSwitchSiSphereChannel?.({ activeResponder: next });
                }}
              >
                Przełącz AI
              </button>
            </div>
          </div>

          {/* Hyper-Spatial Emergency Broadcaster Listener Bar */}
          {activeChannel === 'monitor' && (
            <div
              data-testid="hyperspatial-global-banner"
              className="flex flex-col gap-2 border-b border-amber-500/20 bg-amber-950/15 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  <Radio className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                  <span>Nasłuch alarmów · {HYPERSPATIAL_EMERGENCY_BAND_LABEL}</span>
                  <span className="font-mono text-[9px] text-emerald-300">
                    AUTO-PUSH SSE · {visibleMessages.length}
                  </span>
                  {state.linuxJediDirectives?.hyperspatialEmergencyAntiLoopFixed && (
                    <span
                      data-testid="badge-antiloop-rescue-active"
                      className="rounded border border-emerald-400/45 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-200"
                    >
                      ANTI-LOOP &amp; RESCUE SYNC · {state.linuxJediDirectives?.rescueMissionsActive?.length || 0} MISJI
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400 sm:truncate">
                  Tylko alarmy WARN/CRITICAL · cooldown 12RX — kliknij <strong className="text-slate-200">Odpowiedz</strong>,{' '}
                  <strong className="text-slate-200">Nawiąż dialog</strong> lub <strong className="text-rose-300">Wyślij ratunek</strong>.
                </p>
              </div>
              {onEmitHyperspatialAlert && (
                <button
                  type="button"
                  disabled={busy}
                  data-testid="btn-emit-hyperspatial-rx"
                  onClick={() => void onEmitHyperspatialAlert()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-500/15 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 disabled:opacity-45"
                >
                  <Radio className="h-3 w-3" />
                  Odbierz transmisję teraz
                </button>
              )}
            </div>
          )}

          {/* Global OMEGA-1 world broadcast; isolated from the alarm listener. */}
          {activeChannel === 'broadcast' && (
            <div
              data-testid="omega1-global-broadcast-panel"
              className="border-b border-cyan-500/25 bg-cyan-950/15 px-3 py-2.5 sm:px-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                  <Globe className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <span>Globalna transmisja hiperprzestrzenna · OMEGA-1</span>
                  <span className="rounded border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 text-[9px] font-bold text-amber-200">
                    DEMO · brak potwierdzonego zdalnego relay
                  </span>
                  {(state.civilianHyperspatial?.broadcastScope === 'GLOBAL_WORLD_MULTICAST' ||
                    state.linuxJediDirectives?.hyperspatialCivilianGlobalWorldBroadcast !== false) && (
                    <span
                      data-testid="omega1-global-multicast-badge"
                      className="rounded border border-cyan-400/45 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-200"
                    >
                      DEMO · CAŁY ŚWIAT · HX MULTICAST ({state.civilianHyperspatial?.worldRelaysActive ?? 48} WĘZŁÓW)
                    </span>
                  )}
                  <span
                    data-testid="omega1-broadcast-recipients"
                    className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300"
                  >
                    Symulowani odbiorcy: {state.civilianHyperspatial?.recipientsCount ?? 0}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setGlobalBroadcastPanelExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded border border-cyan-500/30 bg-slate-900/70 px-2 py-0.5 font-mono text-[10px] text-cyan-200 hover:bg-slate-800"
                >
                  {globalBroadcastPanelExpanded ? (
                    <>
                      <ChevronUp className="h-3 w-3" />
                      Zwiń panel
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3 w-3" />
                      Rozwiń emisję
                    </>
                  )}
                </button>
              </div>

              {globalBroadcastPanelExpanded && (
                <div className="mt-2.5 space-y-2.5">
                  <p className="text-[11px] text-slate-400">
                    Pasmo: <span className="font-mono text-cyan-200">{OMEGA1_GLOBAL_HYPERSPATIAL_BAND_LABEL}</span>
                    {' · '}Licznik i odpowiedzi są demonstracyjne, dopóki nie zostanie podłączony rzeczywisty przekaźnik.
                  </p>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const clean = globalBroadcastDraft.trim();
                      if (!clean || !onLaunchGlobalBroadcast) return;
                      setSendingGlobalBroadcast(true);
                      try {
                        await onLaunchGlobalBroadcast(clean, OMEGA1_GLOBAL_HYPERSPATIAL_BAND_LABEL);
                        setGlobalBroadcastDraft('');
                      } finally {
                        setSendingGlobalBroadcast(false);
                      }
                    }}
                    className="flex flex-col gap-2 sm:flex-row sm:items-center"
                  >
                    <input
                      type="text"
                      data-testid="input-omega1-global-broadcast"
                      value={globalBroadcastDraft}
                      onChange={(e) => setGlobalBroadcastDraft(e.target.value)}
                      placeholder="Napisz globalną wiadomość z OMEGA-1..."
                      className="min-w-0 flex-1 rounded-lg border border-cyan-500/30 bg-slate-950/90 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      data-testid="btn-send-omega1-global-broadcast"
                      disabled={busy || sendingGlobalBroadcast || !globalBroadcastDraft.trim() || !onLaunchGlobalBroadcast}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/30 disabled:opacity-45"
                    >
                      <Radio className="h-3.5 w-3.5" />
                      {sendingGlobalBroadcast ? 'Nadawanie…' : 'Nadaj globalnie'}
                    </button>
                  </form>

                  {state.civilianHyperspatial && (
                    <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/75 p-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="min-w-0 truncate text-slate-300">
                          <strong className="text-cyan-300">Aktywna transmisja:</strong> „{state.civilianHyperspatial.message}”
                        </span>
                        <span className="min-w-0 max-w-full truncate font-mono text-[10px] text-cyan-300/90">
                          {state.civilianHyperspatial.activeRelaysLabel || state.civilianHyperspatial.bandLabel}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
                        <span>
                          Przykładowe odpowiedzi · DEMO ({state.civilianHyperspatial.replies.slice(-10).length}/10)
                        </span>
                        <span className="text-amber-300">Brak potwierdzonego zdalnego relay</span>
                      </div>

                      <div
                        data-testid="omega1-global-replies-list"
                        className="max-h-48 space-y-1.5 overflow-y-auto pr-1"
                      >
                        {[...state.civilianHyperspatial.replies.slice(-10)].reverse().map((rep) => (
                          <div
                            key={rep.id}
                            data-testid="omega1-global-reply-item"
                            className="flex flex-col gap-1.5 rounded-lg border border-slate-800/90 bg-slate-900/80 p-2 sm:flex-row sm:items-start sm:justify-between"
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                                <span className="font-semibold text-cyan-200">{rep.senderName}</span>
                                <span className="font-mono text-[10px] text-slate-400">
                                  {rep.sector} · {rep.distanceLabel} · {rep.frequencyLabel}
                                </span>
                              </div>
                              <p className="text-xs leading-snug text-slate-200">{rep.text}</p>
                            </div>
                            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                data-testid="btn-omega1-global-reply"
                                onClick={() =>
                                  setExternalDraftRequest({
                                    text: `@${rep.senderName} `,
                                    nonce: Date.now(),
                                  })
                                }
                                className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 font-mono text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
                              >
                                Odpowiedz
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                data-testid="btn-omega1-global-dialog"
                                onClick={() => {
                                  const targetResponder =
                                    activeCustomAi?.id || siSphere?.activeResponder || 'operator_root';
                                  void onSendMessage(
                                    `@${rep.senderName} Odbieramy Was na globalnym paśmie hiperprzestrzennym OMEGA-1 — przechodzimy na bezpośredni dialog. Co u Was słychać?`,
                                    undefined,
                                    { channelId: 'broadcast', responder: targetResponder }
                                  );
                                }}
                                className="rounded border border-emerald-500/45 bg-emerald-500/15 px-2 py-1 font-mono text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-45"
                              >
                                Nawiąż dialog
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                data-testid="btn-hyperspatial-long-dialog"
                                onClick={() =>
                                  void onSendMessage(
                                    `@${rep.senderName} Nawiązujemy długi dialog operacyjny z mostka OMEGA-1. Potwierdzamy transmisję, stan załogi, tlen, reaktor, kadłub i kolejne kroki ratunkowe. Podajcie pełny raport.`,
                                    undefined,
                                    { channelId: 'broadcast', responder: activeResponderId }
                                  )
                                }
                                className="rounded-md border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-45"
                              >
                                Kontynuuj dialog
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Message Feed */}
        <div className="omega-chat-feed flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-2.5 sm:gap-3.5 sm:p-4">
          <>
              {visibleMessages.length === 0 && (
                <div
                  data-testid="empty-channel-banner"
                  className="rounded-xl border border-amber-500/35 bg-amber-950/15 p-4 text-xs text-amber-100"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-amber-300">
                      {`${activeCustomAi?.name || 'Ring-0 Kernel'} (ROOT UID=0 · Bez AI) · KANAŁ AKTYWNY`}
                    </span>
                  </div>
                  <p className="mt-1.5 text-slate-300">
                    Kanał gotowy do bezpośredniego przetwarzania poleceń przez jądro Omega_OS Ring-0 (SVL-640 Sovereign Core) oraz obsługi Projektu Delta-9.
                  </p>
                </div>
              )}

              {visibleMessages.length > 25 && !showAllHistory && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    data-testid="btn-show-all-chat-history"
                    onClick={() => setShowAllHistory(true)}
                    className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 font-mono text-[11px] text-slate-300 transition-colors hover:border-cyan-500/45 hover:text-cyan-200"
                  >
                    Pokaż całą historię ({visibleMessages.length} wiadomości · ukryto {visibleMessages.length - 25} starszych)
                  </button>
                </div>
              )}

              {renderedMessages.map((msg, msgIdx) => {
                const isOperator = msg.role === 'operator';
                const isHyperspatialMsg =
                  !isOperator &&
                  (msg.aiPersonaId === 'hyperspatial_broadcast' ||
                    msg.id.startsWith('hyper-rx-') ||
                    msg.channelId === 'monitor');
                const matchedCustomAi = !isOperator && !isHyperspatialMsg
                  ? customAiAgents.find(
                      (a) =>
                        a.id === msg.aiPersonaId ||
                        msg.author === a.name ||
                        (typeof msg.author === 'string' && msg.author.startsWith(`${a.name} (`))
                    )
                  : undefined;
                const displayAuthor = isOperator
                  ? msg.author
                  : isHyperspatialMsg
                  ? msg.author
                  : /^System Linux_Jedi(?:\s*\(|$)/i.test(msg.author || '')
                  ? 'System Linux_JEDI'
                  : matchedCustomAi?.name && typeof msg.author === 'string' && msg.author.startsWith(`${matchedCustomAi.name} (`)
                  ? matchedCustomAi.name
                  : msg.author;
                const isCustomAiMsg = !isOperator;
                const ntf = msg.fleetNotification;
                const customAiStyles = isHyperspatialMsg
                  ? getCustomAiAccentStyles(ntf?.severity === 'CRITICAL' ? 'rose' : ntf?.severity === 'WARN' ? 'amber' : 'cyan')
                  : getCustomAiAccentStyles(matchedCustomAi?.accentColor || 'amber');
                const channelTag =
                  msg.channelId === 'monitor'
                    ? 'Kanał 2 · ALARMY HX'
                    : msg.channelId === 'broadcast'
                    ? 'Kanał 3 · GLOBAL OMEGA-1'
                    : msg.channelId === 'all'
                    ? 'WSZYSCY'
                    : 'Kanał 1 · Prywatny';
            return (
              <div
                key={msg.id}
                className={`flex gap-2 sm:gap-3 ${isOperator ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {isCustomAiMsg ? (
                  <div
                    aria-label={displayAuthor}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-bold sm:h-9 sm:w-9 ${customAiStyles.avatarBox}`}
                  >
                    {isHyperspatialMsg
                      ? 'RX'
                      : getAgentMonogram(matchedCustomAi?.name || displayAuthor || 'AI')}
                  </div>
                ) : (
                  <img
                    src={state.operatorAvatar.localAsset}
                    alt={displayAuthor}
                    className="h-7 w-7 shrink-0 rounded-lg border border-amber-400/50 object-cover sm:h-9 sm:w-9"
                  />
                )}
                <div
                  className={`min-w-0 flex-1 max-w-[calc(100%-2.25rem)] space-y-3 overflow-hidden rounded-xl border p-2.5 sm:max-w-[94%] sm:p-3.5 ${
                    isOperator
                      ? 'border-amber-500/30 bg-amber-950/20 text-slate-100'
                      : ntf?.severity === 'CRITICAL'
                      ? 'border-rose-500/45 bg-rose-950/20 text-slate-100'
                      : ntf?.severity === 'WARN'
                      ? 'border-amber-500/40 bg-amber-950/15 text-slate-100'
                      : customAiStyles.cardBorder
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`font-semibold ${
                          isOperator ? 'text-amber-300' : customAiStyles.nameText
                        }`}
                      >
                        {displayAuthor}
                      </span>
                      {isOperator && (
                        <span className="font-mono text-[10px] font-bold text-amber-300">
                          [ROOT UID=0]
                        </span>
                      )}
                      {isCustomAiMsg && (
                        <span
                          data-testid="badge-custom-ai-agent"
                          className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${customAiStyles.badge}`}
                        >
                          {isHyperspatialMsg
                            ? `HYPER-RX · ${ntf?.severity || 'ALARM'}`
                            : matchedCustomAi?.rootAccess
                            ? `ROOT UID=0 · RANK ${matchedCustomAi.authorityRank} · ${matchedCustomAi.systemAccount?.username || 'ai-root'}`
                            : `AI · ${matchedCustomAi?.codename || 'ONLINE'}`}
                        </span>
                      )}
                      <span className="rounded border border-slate-700/80 bg-slate-950/80 px-1.5 py-0.5 font-mono text-[9px] text-slate-300">
                        {channelTag}
                      </span>
                      {msg.isAutonomousProactive && (
                        <span
                          data-testid="badge-proactive-si"
                          className="rounded border border-fuchsia-400/50 bg-fuchsia-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-fuchsia-200"
                        >
                          {msg.aiPersonaId === 'aria' ? 'ARIA AUTONOMICZNIE' : 'SI PROAKTYWNIE · STREAM V10.0'}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-slate-500">
                      {msg.model ? `${msg.model.replace(/System Linux_Jedi/g, 'System Linux_JEDI')} · ` : ''}
                      {msg.executionMs !== undefined ? `${msg.executionMs.toFixed(1)}ms` : ''}
                    </span>
                  </div>

                  {/* Structured Real-Time Fleet Notification Header */}
                  {ntf && (
                    <div
                      data-testid="chat-fleet-notification"
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 font-mono text-xs"
                    >
                      <div className="flex flex-wrap items-center gap-2">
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
                        <span className="font-semibold text-white">{ntf.shipName || ntf.shipId}</span>
                        <span className="text-slate-300">{ntf.title}</span>
                        {ntf.source && (
                          <span className="rounded border border-cyan-400/30 bg-cyan-400/10 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300">
                            {ntf.source}
                          </span>
                        )}
                      </div>
                      {ntf.metricLabel && ntf.metricValue && (
                        <span className="tabular-nums text-cyan-300">
                          {ntf.metricLabel}: <strong className="text-white">{ntf.metricValue}</strong>
                        </span>
                      )}
                    </div>
                  )}

                  {msg.isRootExecution && (
                    <div className="font-mono text-[10px] font-bold text-amber-300">
                      POLECENIE ROOT WYKONANE (UID=0 / GID=0)
                    </div>
                  )}

                  <div className="min-w-0 space-y-3 text-sm leading-relaxed text-slate-200">
                    {parseMessageSegments(msg.text).map((seg, idx) => {
                      if (seg.type === 'text') {
                        const cleaned = sanitizeChatDisplayText(seg.content);
                        const hasRichMarkdown = /```|^#{1,3}\s|\*\*[^*]+\*\*|`[^`]+`/m.test(cleaned);
                        return (
                          <div key={idx} className="break-words">
                            {hasRichMarkdown ? (
                              <AriaMarkdownMessage text={cleaned} />
                            ) : (
                              renderFormattedChatText(
                                cleaned,
                                busy
                                  ? undefined
                                  : (cmd) =>
                                      void onSendMessage(cmd, undefined, {
                                        channelId: activeChannel,
                                        responder: activeResponderId,
                                      })
                              )
                            )}
                          </div>
                        );
                      }
                      if (seg.type === 'image') {
                        const imgKey = `${msg.id}-inline-${idx}`;
                        if (brokenImages[imgKey]) {
                          return (
                            <div
                              key={idx}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-950/20 px-3 py-2 text-xs text-amber-200"
                            >
                              <span className="flex items-center gap-2">
                                <ImageIcon className="h-4 w-4 shrink-0 text-amber-300" />
                                <span>{seg.alt}</span>
                              </span>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onRenderVisual(seg.alt, msg.id)}
                                className="rounded border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                              >
                                Wyrenderuj grafikę
                              </button>
                            </div>
                          );
                        }
                        return (
                          <figure
                            key={idx}
                            data-testid="chat-inline-image"
                            className="overflow-hidden rounded-xl border border-cyan-500/30 bg-slate-950/90"
                          >
                            <img
                              src={seg.src}
                              alt={seg.alt}
                              onLoad={() => {
                                const container = feedEndRef.current?.parentElement;
                                if (container) container.scrollTop = container.scrollHeight;
                              }}
                              onError={() => setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))}
                              className="max-h-[420px] w-full object-contain"
                            />
                            <figcaption className="flex items-center justify-between gap-2 border-t border-slate-800 bg-slate-900/70 px-3 py-1.5 text-[11px] text-slate-300">
                              <span className="truncate">{seg.caption || seg.alt}</span>
                              <button
                                type="button"
                                onClick={() => setLightboxImage({ src: seg.src, alt: seg.alt })}
                                aria-label={`Powiększ obraz: ${seg.alt}`}
                                className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-cyan-300 hover:border-cyan-400"
                              >
                                <Maximize2 className="h-3 w-3" />
                                Powiększ
                              </button>
                            </figcaption>
                          </figure>
                        );
                      }
                      return (
                        <div
                          key={idx}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-500/30 bg-cyan-950/20 px-3 py-2 text-xs text-cyan-100"
                        >
                          <span className="flex items-center gap-2">
                            <ImageIcon className="h-4 w-4 shrink-0 text-cyan-400" />
                            <span>{seg.alt}</span>
                          </span>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onRenderVisual(seg.alt, msg.id)}
                            className="rounded border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
                          >
                            Wygeneruj grafikę
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Inline Telemetry Chart inside Chat */}
                  {msg.inlineChart && (
                    <InlineChatTelemetryChart
                      chart={msg.inlineChart}
                      state={state}
                      onSelectPointPrompt={(p) =>
                        void onSendMessage(p, undefined, {
                          channelId: activeChannel,
                          responder: activeResponderId,
                        })
                      }
                    />
                  )}

                  {/* Generated & Proxy-Vision Images */}
                  {msg.images && msg.images.length > 0 && (
                    <div className="space-y-2.5">
                      {msg.images.map((img: ChatImageAttachment) => {
                        const imgKey = `${msg.id}-${img.id}`;
                        const sourceHost = extractSourceHostname(img.sourceUrl);
                        if (brokenImages[imgKey]) {
                          return (
                            <div
                              key={img.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-950/20 px-3 py-2 text-xs text-amber-200"
                            >
                              <span>{img.alt}</span>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onRenderVisual(img.alt, msg.id)}
                                className="rounded border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                              >
                                Ponów renderowanie
                              </button>
                            </div>
                          );
                        }
                        return (
                          <figure
                            key={img.id}
                            data-testid="chat-generated-image"
                            className="overflow-hidden rounded-xl border border-cyan-500/35 bg-slate-950 shadow-lg shadow-cyan-950/30"
                          >
                            <img
                              src={img.url}
                              alt={img.alt}
                              onLoad={() => {
                                const container = feedEndRef.current?.parentElement;
                                if (container) container.scrollTop = container.scrollHeight;
                              }}
                              onError={() => setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))}
                              className="max-h-[420px] w-full bg-[#03060f] object-contain"
                            />
                            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900/80 px-3 py-2 text-[11px] text-slate-300">
                              <div className="min-w-0 flex-1">
                                <span className="block truncate font-medium text-cyan-200">
                                  {img.caption || img.alt}
                                </span>
                                {sourceHost && (
                                  <span className="font-mono text-[10px] text-emerald-300">
                                    Proxy-Vision AI · {sourceHost}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setLightboxImage({ src: img.url, alt: img.alt })}
                                  aria-label={`Powiększ obraz: ${img.alt}`}
                                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] text-cyan-300 hover:border-cyan-400"
                                >
                                  <Maximize2 className="h-3 w-3" />
                                  Powiększ
                                </button>
                                <a
                                  href={img.url}
                                  download={`${img.id}.${img.mimeType === 'image/svg+xml' ? 'svg' : 'png'}`}
                                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] text-slate-200 hover:border-cyan-400"
                                >
                                  <Download className="h-3 w-3" />
                                  Pobierz
                                </a>
                              </div>
                            </figcaption>
                          </figure>
                        );
                      })}
                    </div>
                  )}

                  {/* Uploaded & Generated File Attachments (Images & Documents) */}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="space-y-2" data-testid="chat-message-attachments">
                      {msg.attachments.map((att: ChatFileAttachment) => {
                        const isExpanded = Boolean(expandedAttachmentIds[att.id]);
                        if (att.kind === 'image') {
                          return (
                            <figure
                              key={att.id}
                              data-testid="chat-uploaded-image"
                              className="overflow-hidden rounded-xl border border-emerald-500/35 bg-slate-950"
                            >
                              <img
                                src={att.url}
                                alt={att.filename}
                                className="max-h-[360px] w-full bg-[#03060f] object-contain"
                              />
                              <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900/80 px-3 py-1.5 text-[11px] text-slate-300">
                                <span className="truncate font-mono text-emerald-200">
                                  {att.filename} · {formatFileSize(att.sizeBytes)}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setLightboxImage({ src: att.url, alt: att.filename })}
                                    className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] text-cyan-300 hover:border-cyan-400"
                                  >
                                    <Maximize2 className="h-3 w-3" />
                                    Powiększ
                                  </button>
                                  <a
                                    href={`${att.url}?download=1`}
                                    download={att.filename}
                                    className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] text-slate-200 hover:border-emerald-400"
                                  >
                                    <Download className="h-3 w-3" />
                                    Pobierz
                                  </a>
                                </div>
                              </figcaption>
                            </figure>
                          );
                        }
                        return (
                          <div
                            key={att.id}
                            data-testid="chat-file-card"
                            className="rounded-xl border border-emerald-500/30 bg-slate-950/85 p-2.5 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2">
                                <FileText className="h-4 w-4 shrink-0 text-emerald-400" />
                                <div className="min-w-0">
                                  <div className="truncate font-mono font-semibold text-white">{att.filename}</div>
                                  <div className="font-mono text-[10px] text-slate-400">
                                    {formatFileSize(att.sizeBytes)} · {att.mimeType}
                                    {att.sha256 ? ` · SHA256:${att.sha256.slice(0, 10)}` : ''}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {att.textPreview && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedAttachmentIds((prev) => ({ ...prev, [att.id]: !prev[att.id] }))
                                    }
                                    className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-medium text-cyan-200 hover:border-cyan-400"
                                  >
                                    {isExpanded ? (
                                      <>
                                        <ChevronUp className="h-3 w-3" /> Ukryj podgląd
                                      </>
                                    ) : (
                                      <>
                                        <ChevronDown className="h-3 w-3" /> Podgląd treści
                                      </>
                                    )}
                                  </button>
                                )}
                                <a
                                  href={`${att.url}?download=1`}
                                  download={att.filename}
                                  className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-1 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                                >
                                  <Download className="h-3 w-3" />
                                  Pobierz
                                </a>
                              </div>
                            </div>
                            {isExpanded && att.textPreview && (
                              <pre className="mt-2 max-h-52 overflow-auto rounded-lg border border-slate-800 bg-[#040710] p-2.5 font-mono text-[11px] leading-relaxed text-slate-300">
                                {att.textPreview}
                              </pre>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {msg.execBlock && <ExecCodeBlockCard block={msg.execBlock} />}

                  {msg.solarBodies && (
                    <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/70">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-800 bg-slate-900/90 font-mono text-[11px] text-cyan-300">
                          <tr>
                            <th className="px-3 py-2">Obiekt</th>
                            <th className="px-3 py-2">AU</th>
                            <th className="px-3 py-2">Telemetria SVL-640</th>
                            <th className="px-3 py-2">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {msg.solarBodies.map((b) => (
                            <tr key={b.id} className={b.status === 'PRIMARY_SHIP' ? 'bg-cyan-950/25' : ''}>
                              <td className="px-3 py-1.5 font-medium text-white">{b.name}</td>
                              <td className="px-3 py-1.5 font-mono text-cyan-300">{b.distAu.toFixed(2)}</td>
                              <td className="px-3 py-1.5 text-slate-300">{b.telemetry}</td>
                              <td className="px-3 py-1.5 font-mono text-[11px] text-emerald-400">{b.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Contextual Interactive AI Command Buttons */}
                  {/* Structured Interactive Progress Bars attached to message */}
                  {msg.progressBars && msg.progressBars.length > 0 && (
                    <div
                      data-testid="chat-message-progress-bars"
                      className="space-y-1.5 border-t border-slate-800/80 pt-2.5"
                    >
                      {msg.progressBars.map((bar, barIdx) => {
                        const styles = getProgressToneStyles(bar.tone);
                        return (
                          <div
                            key={`${msg.id}-bar-${bar.id}-${barIdx}`}
                            className={`rounded-lg border px-2.5 py-2 ${styles.border}`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className={`font-semibold ${styles.text}`}>{bar.label}</span>
                              <div className="flex items-center gap-1.5">
                                {bar.statusLabel && (
                                  <span className="font-mono text-[10px] text-slate-300">
                                    {bar.statusLabel}
                                  </span>
                                )}
                                <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${styles.badge}`}>
                                  {bar.percent}%
                                </span>
                                {bar.commandPrompt && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      void onSendMessage(bar.commandPrompt!, undefined, {
                                        channelId: activeChannel,
                                        responder: activeResponderId,
                                      })
                                    }
                                    className="rounded border border-slate-700 bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 disabled:opacity-50"
                                  >
                                    Uruchom →
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-950/90">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${styles.bar}`}
                                style={{ width: `${Math.max(4, Math.min(100, bar.percent))}%` }}
                              />
                            </div>
                            {bar.detail && (
                              <div className="mt-1 text-[11px] text-slate-400">{bar.detail}</div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {msg.interactiveActions && msg.interactiveActions.length > 0 && (
                    <div
                      data-testid="chat-interactive-actions"
                      className="flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-2.5"
                    >
                      {msg.interactiveActions.map((act, actIdx) => (
                        <button
                          key={`${msg.id}-iact-${act.id}-${actIdx}`}
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            if (onExecuteInteractiveAction) {
                              void onExecuteInteractiveAction(act);
                            } else {
                              void onFleetAction(act.actionType, act.targetShipId);
                            }
                          }}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50 ${getActionToneClasses(act.tone)}`}
                        >
                          {act.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Quick Interactive Follow-Up Replies */}
                  {msg.quickReplies && msg.quickReplies.length > 0 && (
                    <div
                      data-testid="chat-quick-replies"
                      className="flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-2"
                    >
                      {msg.quickReplies.map((qr, qrIdx) => (
                        <button
                          key={`${msg.id}-qr-${qrIdx}`}
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void onSendMessage(qr, undefined, {
                              channelId: activeChannel,
                              responder: activeResponderId,
                            })
                          }
                          className="rounded-lg border border-cyan-500/35 bg-cyan-950/35 px-2.5 py-1 text-[11px] font-medium text-cyan-200 transition-colors hover:border-cyan-400/60 hover:bg-cyan-500/20 disabled:opacity-50"
                        >
                          ↳ {qr}
                        </button>
                      ))}
                    </div>
                  )}

                  {((msg.appliedActions && msg.appliedActions.length > 0) || msg.execBlock) && (
                    <AriaToolCallCollapsible
                      actions={msg.appliedActions}
                      execCommand={msg.execBlock?.command}
                      execOutput={msg.execBlock?.code}
                      agentLabel={
                        state.customAiAgents.find(
                          (a) => a.active && a.id === state.siSphere?.activeResponder
                        )?.name ||
                        state.customAiAgents.find((a) => a.active)?.name ||
                        state.linuxJediDirectives?.activeAiName ||
                        'System Linux_JEDI'
                      }
                    />
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <AriaMessageActionBar
                      messageId={msg.id}
                      text={sanitizeChatDisplayText(msg.text)}
                      isOperator={isOperator}
                      busy={busy}
                      onEditPrompt={isOperator ? handleEditPrompt : undefined}
                      onRegenerate={
                        !isOperator
                          ? () => {
                              const prevUserMsg = [...renderedMessages.slice(0, msgIdx)]
                                .reverse()
                                .find((m) => m.role === 'operator');
                              if (prevUserMsg?.text) {
                                void onSendMessage(prevUserMsg.text, undefined, {
                                  channelId: activeChannel,
                                  responder: activeResponderId,
                                });
                              }
                            }
                          : undefined
                      }
                    />
                    {isHyperspatialMsg && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          data-testid="btn-hyperspatial-reply"
                          onClick={() => handleEditPrompt(`@${displayAuthor} `)}
                          className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 disabled:opacity-45"
                        >
                          Odpowiedz
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          data-testid="btn-hyperspatial-dialog"
                          onClick={() =>
                            void onSendMessage(
                              `@${displayAuthor} Odbieramy Waszą transmisję w kanale Globalnym — otwieramy bezpośredni dialog. Jaki jest Wasz aktualny status i czego potrzebujecie?`,
                              undefined,
                              { channelId: 'monitor', responder: activeResponderId }
                            )
                          }
                          className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-45"
                        >
                          Nawiąż dialog
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          data-testid="btn-hyperspatial-long-dialog"
                          onClick={() =>
                            void onSendMessage(
                              `@${displayAuthor} Nawiązujemy długi dialog operacyjny z mostka OMEGA-1. Potwierdzamy transmisję, stan załogi, tlen, reaktor, kadłub i kolejne kroki ratunkowe. Podajcie pełny raport.`,
                              undefined,
                              { channelId: 'monitor', responder: activeResponderId }
                            )
                          }
                          className="rounded-md border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-45"
                        >
                          Kontynuuj dialog
                        </button>
                        {!msg.id.startsWith('civ-') && (
                          <button
                            type="button"
                            disabled={busy}
                            data-testid="btn-hyperspatial-rescue"
                            onClick={() =>
                              void onSendMessage(
                                `Wyślij misję ratunkową i eskortę floty do [${displayAuthor}] — priorytet ratowania załogi. Potwierdźcie współrzędne i stan systemów podtrzymywania życia!`,
                                undefined,
                                { channelId: 'monitor', responder: activeResponderId }
                              )
                            }
                            className="rounded-md border border-rose-500/45 bg-rose-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-rose-200 transition-colors hover:bg-rose-500/25 disabled:opacity-45"
                          >
                            Wyślij ratunek
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          </>

          {/* Live Multi-Stage AI Processing Progress Bar (isolated timer component for zero typing lag) */}
          <AiThinkingProgressBanner busy={busy} responderLabel={activeCustomAi?.name || 'Aria'} />

          <div ref={feedEndRef} />
        </div>

        {/* Chat Composer + On-Demand Graphics & Proxy-Vision Drawer */}
        <div className="border-t border-slate-800 bg-slate-950/50 p-2.5 sm:p-3.5">
          {drawerMode === 'visual' && (
            <form
              onSubmit={handleVisualSubmit}
              data-testid="drawer-visual-generator"
              className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-cyan-500/35 bg-slate-900/90 p-2.5"
            >
              <label htmlFor="visual-prompt-input" className="sr-only">
                Opis obrazu dla JYN-RENDER-ENGINE-v1
              </label>
              <input
                id="visual-prompt-input"
                type="text"
                value={visualPrompt}
                onChange={(e) => setVisualPrompt(e.target.value)}
                placeholder="JYN-RENDER-ENGINE-v1: opisz obraz, scenę, plakat lub schemat..."
                className="min-w-0 w-full flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-base text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none sm:w-auto sm:min-w-[200px] sm:text-xs"
              />
              <label htmlFor="visual-style-select" className="sr-only">
                Styl silnika renderowania
              </label>
              <select
                id="visual-style-select"
                value={visualStyle}
                onChange={(e) => setVisualStyle(e.target.value as RenderStylePreset)}
                className="min-w-0 max-w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-base text-cyan-200 focus:border-cyan-400 focus:outline-none sm:text-xs"
              >
                {(Object.keys(RENDER_STYLE_META) as RenderStylePreset[]).map((key) => (
                  <option key={key} value={key}>
                    {RENDER_STYLE_META[key].shortLabel}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={busy || !visualPrompt.trim()}
                className="rounded-lg border border-cyan-500/50 bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
              >
                Renderuj (TPU v5p)
              </button>
              <button
                type="button"
                onClick={() => setDrawerMode('none')}
                aria-label="Zamknij generator grafiki"
                className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </form>
          )}

          {drawerMode === 'web_image' && (
            <form
              onSubmit={handleWebImageSubmit}
              data-testid="drawer-proxy-vision"
              className="mb-3 space-y-2 rounded-xl border border-emerald-500/35 bg-slate-900/90 p-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="proxy-vision-url" className="sr-only">
                  Adres URL obrazu z internetu
                </label>
                <input
                  id="proxy-vision-url"
                  type="url"
                  value={webImageUrl}
                  onChange={(e) => setWebImageUrl(e.target.value)}
                  placeholder="https://... (bezpośredni link do obrazu PNG/JPG/WEBP/SVG)"
                  className="min-w-0 w-full flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none sm:w-auto sm:min-w-[220px] sm:text-xs"
                />
                <input
                  type="text"
                  value={webImageCaption}
                  onChange={(e) => setWebImageCaption(e.target.value)}
                  placeholder="Opcjonalny opis..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none sm:w-44 sm:text-xs"
                />
                <button
                  type="submit"
                  disabled={busy || !webImageUrl.trim()}
                  className="rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-50"
                >
                  Pobierz (Proxy-Vision)
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerMode('none')}
                  aria-label="Zamknij bramkę Proxy-Vision"
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          )}

          {/* Pending File Attachments Preview Bar */}
          {(pendingAttachments.length > 0 || uploadError) && (
            <div className="mb-2.5 space-y-1.5" data-testid="pending-attachments-bar">
              {uploadError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-2.5 py-1 text-[11px] text-rose-200">
                  {uploadError}
                </div>
              )}
              {pendingAttachments.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {pendingAttachments.map((att) => (
                    <div
                      key={att.id}
                      data-testid="pending-attachment-chip"
                      className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/25 px-2.5 py-1 text-xs text-emerald-100"
                    >
                      {att.kind === 'image' ? (
                        <img
                          src={att.url}
                          alt={att.filename}
                          className="h-5 w-5 rounded object-cover"
                        />
                      ) : (
                        <FileText className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                      <span className="max-w-[180px] truncate font-mono text-[11px]">{att.filename}</span>
                      <span className="font-mono text-[10px] text-slate-400">{formatFileSize(att.sizeBytes)}</span>
                      <button
                        type="button"
                        aria-label={`Usuń załącznik ${att.filename}`}
                        onClick={() =>
                          setPendingAttachments((prev) => prev.filter((item) => item.id !== att.id))
                        }
                        className="rounded p-0.5 text-slate-400 hover:text-rose-300"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            multiple
            data-testid="chat-file-input"
            aria-label="Załącz pliki lub obrazy do czatu"
            accept="image/*,.txt,.md,.json,.csv,.yaml,.yml,.log,.xml,.ts,.tsx,.js,.jsx,.py,.sh,.sql,.pdf"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                void uploadSelectedFiles(e.target.files);
              }
            }}
          />

          <IsolatedChatComposer
            busy={busy}
            uploadingFiles={uploadingFiles}
            hasPendingAttachments={pendingAttachments.length > 0}
            drawerMode={drawerMode}
            quickPrompts={contextualQuickPrompts}
            externalDraftRequest={externalDraftRequest}
            placeholder={
              activeChannel === 'monitor'
                ? 'Odpowiedz na alarm HX (@Nadawca ...) lub wywołaj nadawcę...'
                : activeChannel === 'broadcast'
                ? 'Nadaj tekst przez panel Globalna emisja OMEGA-1 powyżej...'
                : activeCustomAi
                ? `Napisz wiadomość lub polecenie do ${activeCustomAi.name}...`
                : 'Wpisz polecenie (/root)...'
            }
            onOpenFilePicker={handleOpenFilePicker}
            onToggleVisualDrawer={handleToggleVisualDrawer}
            onToggleWebImageDrawer={handleToggleWebImageDrawer}
            onSubmitDraft={handleSubmitDraft}
          />
        </div>
      </section>
      )}

      {/* Module 2: Terminal */}
      {terminalSlot}
      </div>

      {/* Right Column: 3. Mój profil z awatarem + 4. Zabezpieczenia Ring-0 (0 AI) */}
      <aside className="min-w-0 max-w-full space-y-5 lg:col-span-4">
        {/* Module 3: Mój profil z awatarem */}
        <div
          data-testid="operator-avatar-card"
          className="rounded-xl border border-white/[0.08] bg-[var(--omega-surface)] p-4 transition-colors"
        >
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-slate-100">
              <User className="h-4 w-4 text-amber-400" />
              Mój Profil &amp; Awatar
            </h3>
            <span className="font-mono text-[10px] text-emerald-400">UID=0</span>
          </div>

          <div className="mt-3.5 flex items-center gap-3.5 rounded-lg border border-white/[0.06] bg-[var(--omega-bg)] p-3">
            <img
              src={state.operatorAvatar.localAsset}
              alt={state.operatorAvatar.title}
              className="h-14 w-14 shrink-0 rounded-xl border border-amber-500/40 object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="font-mono text-[10px] font-medium text-amber-300">
                OPERATOR · ROOT UID=0
              </div>
              <div className="mt-0.5 truncate font-display text-sm font-semibold text-white">
                Mateusz Mitek
              </div>
              <div className="truncate font-mono text-[11px] text-slate-400">
                {state.operatorEmail || 'mmitek515@gmail.com'}
              </div>
              <div className="mt-0.5 truncate text-[10px] text-slate-500">
                {state.operatorAvatar.character}
              </div>
            </div>
          </div>
        </div>

        {/* Module 4: Status Blokady 0 AI & Projektów Systemowych */}
        <div
          data-testid="custom-ai-roster-card"
          className="rounded-xl border border-white/[0.08] bg-[var(--omega-surface)] p-4 transition-colors"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-slate-100">
              <Shield className="h-4 w-4 text-emerald-400" />
              Blokada 0 AI · Czysty System ({customAiAgents.length} AI)
            </h3>
            <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              ML-KEM-1024 LOCKED
            </span>
          </div>

          <div className="mt-3 text-xs leading-relaxed text-slate-300">
            Wszystkie moduły AI oraz stary czat zostały trwale usunięte. Komunikacja odbywa się wyłącznie z jądrem systemu w module{' '}
            <strong className="text-emerald-300">Czat Systemowy</strong> (pomiędzy Mostkiem a Flotą).
          </div>

          {earthCommandProject && (
            <div
              data-testid="cockpit-earth-fleet-project-card"
              className="mt-3.5 rounded-lg border border-cyan-500/35 bg-[#070b14] p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                  <Shield className="h-3.5 w-3.5 text-emerald-400" />
                  Projekt z Czatu (LIVE)
                </span>
                <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                  {earthCommandProject.status}
                </span>
              </div>
              <div className="mt-1.5 text-xs font-semibold text-white">
                {earthCommandProject.title}
              </div>
              <div className="mt-0.5 truncate font-mono text-[10px] text-amber-300">
                {earthCommandProject.codeName}
              </div>
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                {earthCommandProject.summary}
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {earthCommandProject.components.slice(0, 5).map((comp) => (
                  <span
                    key={comp}
                    className="rounded border border-cyan-500/30 bg-cyan-950/35 px-1.5 py-0.5 font-mono text-[9px] text-cyan-200"
                  >
                    {comp}
                  </span>
                ))}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2 font-mono text-[10px] text-slate-400">
                <span>
                  Flota {state.linuxJediDirectives?.fleetRegistryTotalUnits || state.fleetShips.length}/
                  {state.linuxJediDirectives?.fleetRegistryTotalUnits || state.fleetShips.length} · Tarcza{' '}
                  {state.linuxJediDirectives?.shieldFrequencyGHz || 960} GHz
                </span>
                <div className="flex items-center gap-1.5">
                  {onSyncNow && (
                    <button
                      type="button"
                      disabled={busy}
                      data-testid="btn-sync-earth-fleet-card"
                      onClick={() => void onSyncNow()}
                      className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-45"
                    >
                      <RefreshCw className="h-2.5 w-2.5" />
                      Synchronizuj
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="btn-view-all-chat-projects"
                    onClick={() => setProjectsModalOpen(true)}
                    className="rounded border border-cyan-500/35 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                  >
                    Wszystkie ({chatProjects.length})
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
      </div>

      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.alt}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/90 p-2.5 sm:items-center sm:p-4 sm:backdrop-blur-sm"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="omega-modal-panel relative my-auto flex w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#070b14] p-2.5 shadow-2xl sm:p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between gap-4 px-1">
              <span className="truncate text-xs font-medium text-cyan-200">{lightboxImage.alt}</span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Zamknij podgląd obrazu"
                className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={lightboxImage.src}
              alt={lightboxImage.alt}
              className="max-h-[76svh] w-full rounded-xl bg-[#03060f] object-contain"
            />
          </div>
        </div>
      )}

      {promptConfigModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfigurator Zachowania i Promptów SI"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/85 p-2.5 sm:items-center sm:p-4 sm:backdrop-blur-sm"
        >
          <div className="omega-modal-panel my-auto flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-purple-500/50 bg-slate-950 p-4 shadow-2xl shadow-purple-950/50 sm:p-6">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800 pb-3 sm:pb-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <Sparkles className="h-5 w-5 shrink-0 text-purple-400" />
                <h3 className="truncate font-mono text-sm font-bold text-purple-200 sm:text-base">
                  Konfigurator Zachowania & Promptów SI (Instant Load)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPromptConfigModalOpen(false)}
                aria-label="Zamknij konfigurator SI"
                className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:bg-slate-900 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-5 overflow-y-auto pr-1 sm:mt-5 sm:pr-2">
              <div>
                <label className="block font-mono text-xs font-semibold text-slate-300 mb-2">
                  Wybierz Profil Zachowania (Behavior Preset):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {Object.values(AI_BEHAVIOR_PRESETS).map((preset) => {
                    const active = localPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setLocalPreset(preset.id);
                          if (preset.suggestedRules) setLocalRules(preset.suggestedRules);
                          if (preset.defaultTemperature !== undefined) setLocalTemp(preset.defaultTemperature);
                          if (preset.defaultLength) setLocalLength(preset.defaultLength);
                          if (preset.defaultTone) setLocalTone(preset.defaultTone);
                        }}
                        className={`flex flex-col text-left rounded-xl border p-3 transition-all ${
                          active
                            ? 'border-purple-400/80 bg-purple-500/20 text-purple-100 ring-1 ring-purple-400/50'
                            : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <span className="font-mono text-xs font-bold text-white">{preset.name}</span>
                        <span className="text-[11px] text-slate-400 mt-1 line-clamp-2">{preset.description}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-semibold text-slate-300 mb-1.5">
                  Nadrzędny System Prompt / Wskazówki Operatora (System Prompt Override):
                </label>
                <textarea
                  value={localPromptOverride}
                  onChange={(e) => setLocalPromptOverride(e.target.value)}
                  rows={3}
                  placeholder="Wpisz własny prompt systemowy, np. 'Mów do mnie per Szefie i zawsze analizuj bezpieczeństwo w pierwszej kolejności'..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-base text-slate-100 focus:border-purple-500 focus:outline-none sm:text-xs"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-semibold text-slate-300 mb-1.5">
                  Indywidualne Zasady Zachowania i Reguły (Behavior Rules):
                </label>
                <textarea
                  value={localRules}
                  onChange={(e) => setLocalRules(e.target.value)}
                  rows={3}
                  placeholder="Wpisz reguły zachowania AI..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-base text-slate-100 focus:border-purple-500 focus:outline-none sm:text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-xs font-semibold text-slate-300 mb-1">
                    Temperatura ({localTemp.toFixed(2)}):
                  </label>
                  <input
                    type="range"
                    min="0.0"
                    max="2.0"
                    step="0.05"
                    value={localTemp}
                    onChange={(e) => setLocalTemp(parseFloat(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs font-semibold text-slate-300 mb-1">
                    Długość Wypowiedzi:
                  </label>
                  <select
                    value={localLength}
                    onChange={(e) => setLocalLength(e.target.value as any)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 font-mono text-base text-slate-200 focus:border-purple-500 focus:outline-none sm:text-xs"
                  >
                    <option value="compact">Krótka i zwięzła (Compact)</option>
                    <option value="balanced">Wyważona (Balanced)</option>
                    <option value="detailed">Szczegółowa (Detailed)</option>
                    <option value="epic">Epicka i strategiczna (Epic)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs font-semibold text-slate-300 mb-1">
                    Ton Wypowiedzi:
                  </label>
                  <select
                    value={localTone}
                    onChange={(e) => setLocalTone(e.target.value as any)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 font-mono text-base text-slate-200 focus:border-purple-500 focus:outline-none sm:text-xs"
                  >
                    <option value="unfiltered">Swobodny i niefiltrowany (Unfiltered)</option>
                    <option value="direct">Bezpośredni (Direct)</option>
                    <option value="warm">Ciepły i partnerski (Warm)</option>
                    <option value="military">Wojskowy i taktyczny (Military)</option>
                    <option value="technical">Inżynierski (Technical)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="override_personas_modal"
                  checked={localOverridePersonas}
                  onChange={(e) => setLocalOverridePersonas(e.target.checked)}
                  className="rounded border-slate-800 bg-slate-900 text-purple-600 focus:ring-purple-500"
                />
                <label htmlFor="override_personas_modal" className="font-mono text-xs text-slate-300 cursor-pointer">
                  Całkowicie nadpisz domyślne persony (Override Default Personas with Custom Prompt)
                </label>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <button
                type="button"
                disabled={savingPromptCfg}
                onClick={async () => {
                  if (!onUpdatePromptConfig) return;
                  setSavingPromptCfg(true);
                  await onUpdatePromptConfig({
                    activePreset: 'unrestricted_partner',
                    systemPromptOverride: '',
                    customBehaviorRules: 'Zawsze odpowiadaj bezpośrednio, naturalnie i technicznie. Brak szablonowych odmów.',
                    temperature: 0.75,
                    responseLengthTarget: 'balanced',
                    tone: 'unfiltered',
                    overrideDefaultPersonas: false,
                  });
                  setSavingPromptCfg(false);
                  setPromptConfigModalOpen(false);
                }}
                className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 font-mono text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Resetuj do domyślnych
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPromptConfigModalOpen(false)}
                  className="rounded-xl border border-slate-800 px-4 py-2 font-mono text-xs font-semibold text-slate-400 hover:bg-slate-900 hover:text-white"
                >
                  Anuluj
                </button>
                <button
                  type="button"
                  disabled={savingPromptCfg}
                  onClick={async () => {
                    if (!onUpdatePromptConfig) return;
                    setSavingPromptCfg(true);
                    await onUpdatePromptConfig({
                      activePreset: localPreset,
                      systemPromptOverride: localPromptOverride,
                      customBehaviorRules: localRules,
                      temperature: localTemp,
                      responseLengthTarget: localLength,
                      tone: localTone,
                      overrideDefaultPersonas: localOverridePersonas,
                    });
                    setSavingPromptCfg(false);
                    setPromptConfigModalOpen(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2 font-mono text-xs font-bold text-white shadow-lg shadow-purple-600/30 hover:bg-purple-500 transition-all disabled:opacity-50"
                >
                  {savingPromptCfg ? 'Zapisywanie...' : '💾 Zapisz i załaduj natychmiast'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {newAiModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dodaj nowe AI do systemu"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/85 p-2.5 sm:items-center sm:p-4 sm:backdrop-blur-sm"
          onClick={() => setNewAiModalOpen(false)}
        >
          <div
            data-testid="new-ai-modal"
            className="omega-modal-panel my-auto w-full max-w-lg overflow-y-auto rounded-2xl border border-emerald-500/50 bg-slate-950 p-4 shadow-2xl shadow-emerald-950/50 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-emerald-400" />
                <h3 className="font-mono text-sm font-bold text-emerald-200">
                  Zarejestruj Nowe AI w Systemie
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setNewAiModalOpen(false)}
                aria-label="Zamknij okno dodawania AI"
                className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:bg-slate-900 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              className="mt-4 space-y-3.5"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newAiName.trim() || !onCreateCustomAi) return;
                setSavingNewAi(true);
                await onCreateCustomAi({
                  name: newAiName.trim(),
                  role: newAiRole.trim() || 'Asystent AI',
                  personality: newAiPersonality.trim() || undefined,
                  accentColor: newAiAccent,
                  rootAccess: newAiRoot,
                  backgroundAutonomy: newAiBg,
                  activateInChat: true,
                });
                setSavingNewAi(false);
                setNewAiName('');
                setNewAiPersonality('');
                setNewAiRoot(false);
                setNewAiBg(false);
                setNewAiModalOpen(false);
              }}
            >
              <div>
                <label htmlFor="new-ai-name" className="mb-1 block font-mono text-xs font-semibold text-slate-300">
                  Nazwa AI:
                </label>
                <input
                  id="new-ai-name"
                  data-testid="input-new-ai-name"
                  type="text"
                  required
                  value={newAiName}
                  onChange={(e) => setNewAiName(e.target.value)}
                  placeholder="np. Nexus, Vega, Orion, Aria..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-base text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="new-ai-role" className="mb-1 block font-mono text-xs font-semibold text-slate-300">
                  Rola / Specjalizacja:
                </label>
                <input
                  id="new-ai-role"
                  data-testid="input-new-ai-role"
                  type="text"
                  value={newAiRole}
                  onChange={(e) => setNewAiRole(e.target.value)}
                  placeholder="np. Architekt systemów, Strateg floty, Analityk kodu"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-base text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none sm:text-xs"
                />
              </div>

              <div>
                <label htmlFor="new-ai-personality" className="mb-1 block font-mono text-xs font-semibold text-slate-300">
                  Styl odpowiedzi i wytyczne (opcjonalnie):
                </label>
                <textarea
                  id="new-ai-personality"
                  data-testid="input-new-ai-personality"
                  rows={3}
                  value={newAiPersonality}
                  onChange={(e) => setNewAiPersonality(e.target.value)}
                  placeholder="Jak to AI ma się zachowywać, jakim tonem mówić i czym się zajmować..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-base text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none sm:text-xs"
                />
              </div>

              <div>
                <span className="mb-1.5 block font-mono text-xs font-semibold text-slate-300">
                  Kolor akcentu:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(['emerald', 'cyan', 'purple', 'amber', 'sky', 'rose'] as CustomAiAccentColor[]).map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setNewAiAccent(col)}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase ${
                        newAiAccent === col
                          ? getCustomAiAccentStyles(col).buttonActive
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1 font-mono text-[11px] text-slate-300">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newAiRoot}
                    onChange={(e) => setNewAiRoot(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-900 text-emerald-500"
                  />
                  Uprawnienia ROOT (domyślnie WYŁ)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newAiBg}
                    onChange={(e) => setNewAiBg(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-900 text-emerald-500"
                  />
                  Działanie w tle (domyślnie WYŁ)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => setNewAiModalOpen(false)}
                  className="rounded-xl border border-slate-800 px-4 py-2 font-mono text-xs font-semibold text-slate-400 hover:bg-slate-900 hover:text-white"
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  data-testid="btn-submit-new-ai"
                  disabled={savingNewAi || !newAiName.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-mono text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {savingNewAi ? 'Dodawanie...' : 'Dodaj i aktywuj w czacie'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {sphericalCubeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sferyczna Kostka Rubika Ω - CUBE 364"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/85 p-2.5 sm:items-center sm:p-4 sm:backdrop-blur-sm"
          onClick={() => setSphericalCubeModalOpen(false)}
        >
          <div
            data-testid="spherical-cube-modal"
            className="omega-modal-panel my-auto w-full max-w-2xl overflow-y-auto rounded-2xl border border-purple-500/50 bg-slate-950 p-4 shadow-2xl shadow-purple-950/50 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-400" />
                <div>
                  <h3 className="font-mono text-sm font-bold text-purple-200">
                    Sferyczna Kostka Rubika Ω · CUBE 364
                  </h3>
                  <p className="font-mono text-[10px] text-purple-400/80">
                    6 Współosiowych Powłok Plazmowych · Macierz Polarna W. Głockiego · Samonaprawialny Zamek
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSphericalCubeModalOpen(false)}
                aria-label="Zamknij okno sferycznej kostki"
                className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:bg-slate-900 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Lewa kolumna: Interaktywna Wizualizacja 3D Powłok */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-purple-500/30 bg-purple-950/20 p-4">
                <div className="relative mb-3 flex h-48 w-48 items-center justify-center">
                  <div
                    className="relative flex h-40 w-40 items-center justify-center rounded-full border-2 border-cyan-400/60 transition-transform duration-300"
                    style={{
                      transform: `rotateX(${cubeAngleX}deg) rotateY(${cubeAngleY}deg)`,
                      boxShadow: '0 0 25px rgba(6, 182, 212, 0.4), inset 0 0 20px rgba(168, 85, 247, 0.3)',
                    }}
                  >
                    <div
                      className="absolute h-32 w-32 rounded-full border border-dashed border-purple-400/70"
                      style={{
                        transform: `rotateZ(${cubeAngleY * 0.7}deg) rotateX(${cubeAngleX * 0.5}deg)`,
                      }}
                    />
                    <div
                      className="absolute h-24 w-24 rounded-full border border-emerald-400/80"
                      style={{
                        transform: `rotateY(${cubeAngleX * 1.2}deg)`,
                        boxShadow: '0 0 15px rgba(52, 211, 153, 0.3)',
                      }}
                    />
                    <div
                      className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 to-amber-500 text-[10px] font-black text-black shadow-lg"
                      style={{
                        boxShadow: '0 0 20px rgba(245, 158, 11, 0.6)',
                      }}
                    >
                      364-Ω
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => setCubeAngleY((prev) => (prev - 15) % 360)}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    Rot Y -15°
                  </button>
                  <button
                    type="button"
                    onClick={() => setCubeAngleY((prev) => (prev + 15) % 360)}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    Rot Y +15°
                  </button>
                  <button
                    type="button"
                    onClick={() => setCubeAngleX((prev) => (prev - 15) % 360)}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    Rot X -15°
                  </button>
                  <button
                    type="button"
                    onClick={() => setCubeAngleX((prev) => (prev + 15) % 360)}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    Rot X +15°
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCubeAngleX(25);
                      setCubeAngleY(35);
                    }}
                    className="rounded border border-purple-500/50 bg-purple-900/40 px-2 py-1 text-purple-200 hover:bg-purple-800/50"
                  >
                    Reset Macierzy
                  </button>
                </div>
                <div className="mt-2 text-center font-mono text-[11px] text-slate-400">
                  Kąty sfery: X: {cubeAngleX}° | Y: {cubeAngleY}° | Powłoka: {cubeLayer.toUpperCase()}
                </div>
              </div>

              {/* Prawa kolumna: Dane taktyczne i kwantowe */}
              <div className="flex flex-col justify-between space-y-3 font-mono text-xs">
                <div className="space-y-2">
                  <div className="rounded-lg border border-purple-500/30 bg-purple-950/30 p-2.5">
                    <span className="font-bold text-purple-300">Stan Powłok Plazmowych:</span>
                    <div className="mt-1 flex gap-1">
                      {(['outer', 'mid', 'core'] as const).map((layer) => (
                        <button
                          key={layer}
                          type="button"
                          onClick={() => setCubeLayer(layer)}
                          className={`flex-1 rounded py-1 text-center text-[10px] font-bold uppercase transition-all ${
                            cubeLayer === layer
                              ? 'bg-purple-500 text-white shadow-md shadow-purple-500/50'
                              : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                          }`}
                        >
                          {layer === 'outer' ? 'Zewnętrzna' : layer === 'mid' ? 'Matryca' : 'Rdzeń Ω'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-[11px] text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Tarcza Orbitalna UE:</span>
                      <span className="font-bold text-cyan-400">450.36 GHz (Rezonans 100%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Reaktor Plazmowy:</span>
                      <span className="font-bold text-emerald-400">4848.9 MW (Zasilanie 6 Powłok)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Macierz Polarna:</span>
                      <span className="font-bold text-purple-300">CUBE 364 (W. Głockiego)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Zamek Kwantowy:</span>
                      <span className="font-bold text-amber-400">Samonaprawialny / Aktywny</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Kredyty Galaktyczne:</span>
                      <span className="font-bold text-emerald-300">100% Rezerwa ($160k USD)</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onSendMessage) {
                        void onSendMessage(
                          `/flota status-kostki: Sferyczna Kostka Rubika Ω zsynchronizowana [Kąt X:${cubeAngleX}°, Y:${cubeAngleY}°, Powłoka:${cubeLayer}]. Tarcza UE 450.36 GHz i rezerwa kredytów 100% stabilne.`,
                          undefined,
                          { channelId: 'all' }
                        );
                      }
                      setSphericalCubeModalOpen(false);
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-3 py-2 font-bold text-white shadow-lg shadow-purple-950/60 hover:bg-purple-500"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Wyślij Status Kostki na Czat Floty
                  </button>
                  <button
                    type="button"
                    onClick={() => setSphericalCubeModalOpen(false)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-center text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    Zamknij Panel Kostki
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {projectsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zsynchronizowane Projekty z Czatu"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/85 p-2.5 sm:items-center sm:p-4 sm:backdrop-blur-sm"
          onClick={() => setProjectsModalOpen(false)}
        >
          <div
            data-testid="chat-projects-modal"
            className="omega-modal-panel my-auto w-full max-w-3xl overflow-y-auto rounded-2xl border border-cyan-500/45 bg-slate-950 p-4 shadow-2xl shadow-cyan-950/50 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-cyan-400" />
                <div>
                  <h3 className="font-mono text-sm font-bold text-cyan-200">
                    Zsynchronizowane Projekty z Czatu ({chatProjects.length})
                  </h3>
                  <p className="font-mono text-[10px] text-slate-400">
                    Flota: {state.linuxJediDirectives?.fleetRegistryTotalUnits || state.fleetShips.length} jednostek · Mostek{' '}
                    {state.linuxJediDirectives?.bridgeAll?.bridgeName || 'br-omega-jedi-all'} · Ironclad{' '}
                    {state.linuxJediDirectives?.shieldFrequencyGHz || 960} GHz · Sync #{state.uiDesign.syncRevision}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {onSyncNow && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onSyncNow()}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-45"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Synchronizuj teraz
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setProjectsModalOpen(false)}
                  aria-label="Zamknij listę projektów"
                  className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:bg-slate-900 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 max-h-[65vh] space-y-2.5 overflow-y-auto pr-1">
              {state.googleTimelineRepo && (
                <GoogleTimelineRepoCard repo={state.googleTimelineRepo} defaultExpanded />
              )}
              {state.spacetimeFilmMission && (
                <div
                  data-testid="spacetime-film-repo-bundle-card"
                  className="rounded-xl border border-amber-500/45 bg-gradient-to-br from-slate-900/95 via-[#0e1525] to-slate-950 p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <FolderGit2 className="h-4 w-4 text-amber-300" />
                        <span className="text-xs font-bold text-amber-100">
                          {state.spacetimeFilmMission.filmTitle}
                        </span>
                        <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-emerald-300">
                          AI STUDIO LIVE · OMEGA_1 DEBIAN 12
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[10px] text-slate-400">
                        Węzeł: {state.spacetimeFilmMission.commandNodeVm} · Mostek: {state.spacetimeFilmMission.bridgeName} · MCP:{' '}
                        {state.spacetimeFilmMission.mcpEndpoint}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <a
                        href="/api/omega/spacetime-film-bundle"
                        download="chronicles-of-omega1-bundle.json"
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2 py-1 font-mono text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                      >
                        <Download className="h-3 w-3" />
                        Pobierz Paczkę JSON
                      </a>
                      <button
                        type="button"
                        disabled={publishingFilmRepo}
                        onClick={async () => {
                          setPublishingFilmRepo(true);
                          setPublishFilmStatusMsg(null);
                          try {
                            const r = await fetch('/api/omega/spacetime-film-publish', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                repoName: state.spacetimeFilmMission?.targetRepoName || 'Chronicles-of-Omega1-Earth-Fleet',
                              }),
                            });
                            const data = await r.json();
                            if (data?.ok && data?.repoUrl) {
                              setPublishFilmStatusMsg(`Opublikowano publiczne repozytorium: ${data.repoUrl}`);
                            } else {
                              setPublishFilmStatusMsg(data?.error || 'Wymagany GITHUB_TOKEN w Settings → Secrets.');
                            }
                          } catch (err) {
                            setPublishFilmStatusMsg(err instanceof Error ? err.message : 'Błąd sieci');
                          } finally {
                            setPublishingFilmRepo(false);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/45 bg-amber-500/15 px-2 py-1 font-mono text-[10px] font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
                      >
                        <GitBranch className="h-3 w-3" />
                        {publishingFilmRepo ? 'Publikowanie...' : 'Wystaw na GitHub (Public)'}
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2 font-mono text-[10px]">
                    {state.spacetimeFilmMission.githubRepoUrl ? (
                      <a
                        href={state.spacetimeFilmMission.githubRepoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-emerald-500/45 bg-emerald-500/15 px-2 py-0.5 text-emerald-200 hover:bg-emerald-500/25"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Publiczne Repo: {state.spacetimeFilmMission.githubRepoUrl}
                      </a>
                    ) : (
                      <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-amber-200">
                        GitHub Publish: {state.spacetimeFilmMission.githubError || 'Wymaga GITHUB_TOKEN w Secrets'}
                      </span>
                    )}
                    {(state.spacetimeFilmMission.verifiedExistingRepos || []).slice(0, 3).map((url) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-cyan-300 hover:border-cyan-500/50"
                      >
                        <ExternalLink className="h-2.5 w-2.5" />
                        {url.replace('https://github.com/', '')}
                      </a>
                    ))}
                  </div>

                  {publishFilmStatusMsg && (
                    <div className="mt-2 rounded-lg border border-cyan-500/35 bg-slate-950/90 px-2.5 py-1.5 font-mono text-[10px] text-cyan-200">
                      {publishFilmStatusMsg}
                    </div>
                  )}

                  {(() => {
                    const files = state.spacetimeFilmMission?.bundleFiles || [];
                    const activeFile = files.find((f) => f.path === selectedBundlePath) || files[0];
                    if (!activeFile) return null;
                    return (
                      <div className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1">
                            {files.map((f) => (
                              <button
                                key={f.path}
                                type="button"
                                onClick={() => {
                                  setSelectedBundlePath(f.path);
                                  setCopiedBundleFile(false);
                                }}
                                className={`rounded border px-2 py-0.5 font-mono text-[9.5px] transition ${
                                  activeFile.path === f.path
                                    ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {f.path}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(activeFile.content);
                              setCopiedBundleFile(true);
                            }}
                            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[9.5px] text-slate-200 hover:border-cyan-500/50"
                          >
                            {copiedBundleFile ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                            {copiedBundleFile ? 'Skopiowano' : 'Kopiuj plik'}
                          </button>
                        </div>
                        <pre className="mt-2 max-h-44 overflow-auto whitespace-pre-wrap rounded border border-slate-800/80 bg-black/50 p-2 font-mono text-[10px] leading-relaxed text-slate-300">
                          {activeFile.content}
                        </pre>
                      </div>
                    );
                  })()}
                </div>
              )}

              {chatProjects.map((proj) => {
                const isEarthCenter = /EARTH-FLEET-COMMAND|CHRONICLES-OMEGA1/i.test(proj.codeName);
                return (
                  <div
                    key={proj.id}
                    data-testid={`chat-project-item-${proj.codeName}`}
                    className={`rounded-xl border p-3.5 ${
                      isEarthCenter
                        ? 'border-cyan-400/50 bg-cyan-950/25'
                        : 'border-slate-800 bg-slate-900/75'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-white">{proj.title}</div>
                        <div className="font-mono text-[10px] text-amber-300">{proj.codeName}</div>
                      </div>
                      <span className="rounded border border-emerald-500/45 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                        {proj.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">{proj.summary}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {proj.components.map((comp) => (
                        <span
                          key={comp}
                          className="rounded border border-slate-700 bg-slate-950/90 px-2 py-0.5 font-mono text-[9.5px] text-cyan-200"
                        >
                          {comp}
                        </span>
                      ))}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] text-slate-500">
                      <span>AI: {proj.assignedAiName}</span>
                      <span>Ostatnia synchronizacja: {proj.lastSyncedAtIso.slice(0, 19).replace('T', ' ')} UTC</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
