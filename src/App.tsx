import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AriaSubagentDeck,
  type AriaSubagentExecutionOutput,
} from './components/AriaSubagentDeck';
import { BioWareGalaxyDeckView } from './components/BioWareGalaxyDeckView';
import { BlueprintView } from './components/BlueprintView';
import { ChatCockpitView } from './components/ChatCockpitView';
import { CockpitRootTerminalCard } from './components/CockpitRootTerminalCard';
import { ExoBiosphereView } from './components/ExoBiosphereView';
import { EarthCommandHeader } from './components/EarthCommandHeader';
import { JynRenderEngineView } from './components/JynRenderEngineView';
import { LinuxHybridView } from './components/LinuxHybridView';
import { LinuxJediRemoteDesktopGui } from './components/LinuxJediRemoteDesktopGui';
import { ModulesVaultView } from './components/ModulesVaultView';
import { OmegaRemoteLinkView } from './components/OmegaRemoteLinkView';
import type { CockpitTab } from './components/Ring0Header';
import { SolarNetworkView } from './components/SolarNetworkView';
import { SpaceFleetCommandView } from './components/SpaceFleetCommandView';
import { SystemCommandChatView } from './components/SystemCommandChatView';
import { TerminalShellView } from './components/TerminalShellView';
import {
  type AriaClickBusEvent,
  Omega1HybridBridgeView,
} from './components/ZenithFlightDeck';
import {
  type VirtualCursorState,
  ZenithModalsAndCursor,
  ZenithSidebarRail,
  ZenithTopbar,
} from './components/ZenithShellChrome';
import {
  applyDesignCssVariablesToDocument,
  VALID_WORKSPACE_TABS,
  type GlobalUiDesignPatch,
} from './core/globalDesignSync';
import type { AriaUiAction } from './core/ariaSubagent';
import type { InferenceEngineProbeResult } from './core/inferenceRouter';
import type { Omega1InteractiveAction } from './core/omega1Directives';
import type { UniversalCoreInteractiveAction } from './core/universalCoreEngine';
import { resolveActiveAiDisplayName } from './core/linuxJediDirectives';
import { APP_FRONTEND_BUILD_VERSION, type ProjectVersionId } from './core/projectVersions';
import { getAiResponderMeta } from './core/ultimaCore';
import { fetchWithOperatorToken } from './utils/operatorFetch';
import type {
  AiPromptConfig,
  AiResponderId,
  AriaBackgroundAutomationStatus,
  AriaSubagentStatus,
  ChatChannelId,
  ChatFileAttachment,
  ChatInteractiveAction,
  ChatTurnMessage,
  CustomAiAccentColor,
  CustomAiAgent,
  Delta9QueryKey,
  Delta9QueryResult,
  FleetCommandActionType,
  JynPersonaMode,
  KernelExecResult,
  OmegaSystemState,
  RemoteProtocolProfile,
  RemoteQualityMode,
  RenderArtifactRecord,
  RenderAspectRatio,
  RenderPipelineMode,
  RenderResolution,
  RenderStylePreset,
  SubsystemKey,
} from './core/types';

export default function App() {
  const [state, setState] = useState<OmegaSystemState | null>(null);
  const [activeTab, setActiveTab] = useState<CockpitTab>('cockpit');
  const [vmFullscreen, setVmFullscreen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [switchingVersion, setSwitchingVersion] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatTurnMessage[]>([]);
  const [inferenceResults, setInferenceResults] = useState<InferenceEngineProbeResult[]>([]);
  const [testingEngines, setTestingEngines] = useState(false);
  const [terminalHistory, setTerminalHistory] = useState<KernelExecResult[]>([]);
  const [linuxStreaming, setLinuxStreaming] = useState(true);
  const [sseConnected, setSseConnected] = useState(false);
  const [chatDockOpen, setChatDockOpen] = useState(true);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [omniOpen, setOmniOpen] = useState(false);
  const [zenithAuditOpen, setZenithAuditOpen] = useState(false);
  const [githubSyncing, setGithubSyncing] = useState(false);
  const [githubLiveSignal, setGithubLiveSignal] = useState(0);
  const [lastGithubRepo, setLastGithubRepo] = useState<string | null>(null);
  const [lastGithubFolder, setLastGithubFolder] = useState<string | null>(null);
  const [ariaSubagentStatus, setAriaSubagentStatus] = useState<AriaSubagentStatus | null>(null);
  const [ariaRunningCommand, setAriaRunningCommand] = useState(false);
  const [lastAriaOutput, setLastAriaOutput] = useState<AriaSubagentExecutionOutput | null>(null);
  const [ariaBackgroundStatus, setAriaBackgroundStatus] = useState<AriaBackgroundAutomationStatus | null>(null);
  const [virtualCursor, setVirtualCursor] = useState<VirtualCursorState>({
    visible: false,
    x: 180,
    y: 120,
    clicking: false,
    label: 'System Linux_JEDI · AI Click',
  });
  const [, setClickEvents] = useState<AriaClickBusEvent[]>([
    {
      id: 'init-zenith-1',
      actor: 'System Linux_JEDI',
      actionLabel: 'Synchronizacja GitHub main (6a0e5c6f)',
      targetUiId: 'nav-omega1_bridge',
      latencyMs: 14.2,
      status: 'OK',
      timestampIso: new Date().toISOString(),
      detail: 'Zenith UX + 18 narzędzi MCP',
    },
    {
      id: 'init-zenith-2',
      actor: 'System Linux_JEDI',
      actionLabel: 'Kalibracja Radaru Orbitalnego (Omega_1..9)',
      targetUiId: 'kpi-fleet',
      latencyMs: 4.8,
      status: 'OK',
      timestampIso: new Date().toISOString(),
      detail: '9 unikalnych jednostek',
    },
  ]);
  const broadcastRef = useRef<BroadcastChannel | null>(null);
  const revisionRef = useRef<number>(0);
  const uiSyncRevisionRef = useRef<number>(0);
  const lastAriaActionRef = useRef<{ key: string; at: number }>({ key: '', at: 0 });

  const appendAriaClickEvent = useCallback((ev: Omit<AriaClickBusEvent, 'id' | 'timestampIso'>) => {
    setClickEvents((prev) => [
      {
        ...ev,
        id: `aria-click-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestampIso: new Date().toISOString(),
      },
      ...prev.slice(0, 19),
    ]);
  }, []);

  const activeAiNameRef = useRef<string>('System Linux_JEDI');
  const activeResponderRef = useRef<AiResponderId>('ai_system_linux_jedi');
  useEffect(() => {
    activeAiNameRef.current = state ? resolveActiveAiDisplayName(state) : 'System Linux_JEDI';
    activeResponderRef.current = state?.siSphere?.activeResponder || 'ai_system_linux_jedi';
  }, [state]);

  const applyAriaUiAction = useCallback(
    (action?: AriaUiAction | null, latencyMs: number = 8.4, detail?: string) => {
      if (!action) return;
      const actorName = activeAiNameRef.current || 'System Linux_JEDI';
      const dedupKey = `${action.type}:${action.targetUiId}:${action.tab || ''}:${action.modal || ''}`;
      const nowMs = Date.now();
      if (lastAriaActionRef.current.key === dedupKey && nowMs - lastAriaActionRef.current.at < 750) {
        return;
      }
      lastAriaActionRef.current = { key: dedupKey, at: nowMs };
      const el = document.querySelector(`[data-ui-id="${action.targetUiId}"]`) as HTMLElement | null;
      const rect = el?.getBoundingClientRect();
      const destX = rect ? Math.round(rect.left + rect.width * 0.5) : Math.round(window.innerWidth * 0.35);
      const destY = rect ? Math.round(rect.top + rect.height * 0.5) : 140;

      setVirtualCursor({
        visible: true,
        x: Math.max(40, destX - 110),
        y: Math.max(40, destY + 55),
        clicking: false,
        label: `${actorName} → ${action.label}`,
      });

      window.setTimeout(() => {
        setVirtualCursor({
          visible: true,
          x: destX,
          y: destY,
          clicking: true,
          label: `${actorName} · ${action.label}`,
        });
        if (
          action.type === 'navigate_tab' &&
          action.tab &&
          (VALID_WORKSPACE_TABS as readonly string[]).includes(action.tab)
        ) {
          setActiveTab(action.tab as CockpitTab);
          window.scrollTo({ top: 0, behavior: 'instant' });
        } else if (action.type === 'open_modal') {
          if (action.modal === 'zenith_audit') setZenithAuditOpen(true);
          if (action.modal === 'omni_palette') setOmniOpen(true);
        }
      }, 90);

      window.setTimeout(() => {
        setVirtualCursor((prev) => ({ ...prev, visible: false, clicking: false }));
      }, 1150);

      appendAriaClickEvent({
        actor: actorName,
        actionLabel: action.label,
        targetUiId: action.targetUiId,
        latencyMs,
        status: 'OK',
        detail: detail || `Subagent ${actorName} AI · AI Studio`,
      });
    },
    [appendAriaClickEvent]
  );

  // Global Ctrl+K / Cmd+K Omni-Palette & Esc listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOmniOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOmniOpen(false);
        setZenithAuditOpen(false);
        setMobileRailOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const notifySyncPeers = useCallback((nextState?: OmegaSystemState) => {
    if (nextState) revisionRef.current = nextState.revision;
    try {
      broadcastRef.current?.postMessage({ type: 'sync', revision: nextState?.revision ?? Date.now() });
    } catch {
      // BroadcastChannel unavailable in restricted contexts
    }
  }, []);

  const checkFrontendBuildMismatch = useCallback((incomingBuild?: string) => {
    if (!incomingBuild || incomingBuild === APP_FRONTEND_BUILD_VERSION) return;
    try {
      const storageKey = 'omega_auto_reloaded_build_v1';
      if (window.sessionStorage.getItem(storageKey) === incomingBuild) return;
      window.sessionStorage.setItem(storageKey, incomingBuild);
      window.location.reload();
    } catch {
      // Ignore storage errors in sandboxed iframes
    }
  }, []);

  const loadState = useCallback(async (forceApplyChat: boolean = false) => {
    try {
      const res = await fetch('/api/omega/state', { cache: 'no-store' });
      const data = await res.json();
      if (data?.ok && data?.state) {
        checkFrontendBuildMismatch(data.state.frontendBuildVersion);
        revisionRef.current = data.state.revision;
        setState(data.state);
        if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
          const allMsgs = data.chatMessages as ChatTurnMessage[];
          setMessages((prev) => {
            if (!forceApplyChat && prev.length > allMsgs.length) {
              return prev;
            }
            return allMsgs;
          });
        } else {
          setMessages((prev) => {
            if (prev.length > 0) return prev;
            return [
              {
                id: 'boot-ring0-zero-ai-1',
                role: 'jyn',
                author: 'Omega_OS Ring-0 Kernel (SVL-640 · ROOT UID=0 · Bez AI)',
                aiPersonaId: 'operator_root',
                timestamp: new Date().toISOString(),
                text:
                  `Kernel ${data.state.kernelVersion} (Omega_OS v10.7-APEX · Tryb Bez AI) zsynchronizowany. ` +
                  `Aktywne AI w systemie: ${Array.isArray(data.state.customAiAgents) ? data.state.customAiAgents.length : 0} · Zarządzanie infrastrukturą: SVL-640 Sovereign Core (Automatyczne · Bez AI) · Polecenie /root działa bezpośrednio bez AI.`,
                model: 'ring0-kernel-direct (bez AI)',
                executionMs: 0.42,
              },
            ];
          });
        }
      } else {
        setError('Nie udało się załadować stanu Kernela Ring-0.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd połączenia z serwerem Omega_OS.');
    }
  }, [checkFrontendBuildMismatch]);

  const handleSelectProjectVersion = useCallback(
    async (versionId: ProjectVersionId) => {
      setSwitchingVersion(true);
      setError(null);
      try {
        const res = await fetchWithOperatorToken('/api/omega/project-version', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          body: JSON.stringify({
            versionId,
            navigateToPrimaryTab: true,
            reason: 'cockpit_version_switcher',
          }),
        });
        const data = await res.json();
        if (data?.ok && data?.state) {
          revisionRef.current = data.state.revision;
          setState(data.state);
          if (data.state.uiDesign) {
            applyDesignCssVariablesToDocument(data.state.uiDesign);
          }
          notifySyncPeers(data.state);
        } else if (data?.error) {
          setError(data.error);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Błąd przełączania wersji projektu.');
      } finally {
        setSwitchingVersion(false);
      }
    },
    [notifySyncPeers]
  );

  const loadInferenceStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/omega/inference/status');
      const data = await res.json();
      if (data?.ok && Array.isArray(data.results)) {
        setInferenceResults(data.results);
      }
    } catch {
      // Non-fatal probe failure
    }
  }, []);

  const handleTestInferenceEngines = useCallback(async () => {
    setTestingEngines(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/inference/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          engines: ['gemini', 'openrouter', 'openai', 'ollama_local', 'ollama_omega1'],
        }),
      });
      const data = await res.json();
      if (data?.ok && Array.isArray(data.results)) {
        setInferenceResults(data.results);
      } else {
        setError(data?.error || 'Nie udało się przetestować silników wnioskowania.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd połączenia podczas testu silników.');
    } finally {
      setTestingEngines(false);
    }
  }, []);

  const handleToggleZeroAiLock = useCallback(async (locked: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/zero-ai-lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locked }),
      });
      const data = await res.json();
      if (data?.ok && data.state) {
        setState(data.state);
        if (Array.isArray(data.chatMessages)) {
          setMessages(data.chatMessages);
        }
      } else {
        setError(data?.error || 'Nie udało się zmienić stanu blokady 0 AI.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd zmiany trybu 0 AI.');
    } finally {
      setBusy(false);
    }
  }, []);

  const handleProcessAllChatCommandsAndSync = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetchWithOperatorToken('/api/omega/chat/process-all-and-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enforceZeroAi: true }),
      });
      const data = await res.json();
      if (data?.ok && data.state) {
        setState(data.state);
        if (Array.isArray(data.chatMessages)) {
          setMessages(data.chatMessages);
        }
      } else {
        setError(data?.error || 'Nie udało się przetworzyć poleceń z czatu i zsynchronizować systemu.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd synchronizacji poleceń z czatu.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    loadState(true);
    loadInferenceStatus();
    fetch('/api/omega/aria/status')
      .then((r) => r.json())
      .then((d) => {
        if (d && d.ok) {
          setAriaSubagentStatus(d as AriaSubagentStatus);
        }
        if (d?.backgroundAutomation) {
          setAriaBackgroundStatus(d.backgroundAutomation);
        }
      })
      .catch(() => {
        // Non-fatal
      });
  }, [loadState, loadInferenceStatus]);

  useEffect(() => {
    if (!state?.removedSubsystems) return;
    if (
      state.removedSubsystems.biosphere &&
      state.removedSubsystems.missions &&
      activeTab === 'biosphere'
    ) {
      setActiveTab('cockpit');
    }
  }, [state?.removedSubsystems, activeTab]);

  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel('jyn_omega_os_sync_v65');
      broadcastRef.current = channel;
      channel.onmessage = () => {
        loadState(true);
      };
      return () => {
        channel.close();
        broadcastRef.current = null;
      };
    }
    return undefined;
  }, [loadState]);

  useEffect(() => {
    const timer = window.setInterval(async () => {
      if (busyRef.current || busy || document.visibilityState !== 'visible') return;
      try {
        const res = await fetch('/api/omega/state?live=1', { cache: 'no-store' });
        const data = await res.json();
        if (data?.ok && data?.state) {
          checkFrontendBuildMismatch(data.state.frontendBuildVersion);
          const incomingRev = typeof data.state.revision === 'number' ? data.state.revision : 0;
          if (incomingRev <= revisionRef.current || busyRef.current) return;
          revisionRef.current = incomingRev;
          setState(data.state);
          if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
            const incoming = data.chatMessages as ChatTurnMessage[];
            setMessages((prev) => {
              if (busyRef.current) return prev;
              if (prev.length === 0) return incoming;
              if (incoming.length < prev.length - 5) return prev;
              const prevSig = prev.map((m) => `${m.id}:${m.text.length}`).join('|');
              const nextSig = incoming.map((m) => `${m.id}:${m.text.length}`).join('|');
              return prevSig === nextSig ? prev : incoming;
            });
          }
        }
      } catch {
        // Ignore transient sync polling errors
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [busy]);

  const lastServerWorkspaceTabRef = useRef<string | null>(null);

  // Immediately synchronize CSS design variables & workspace tab ONLY when activeWorkspaceTab explicitly changes
  useEffect(() => {
    if (!state?.uiDesign) return;
    applyDesignCssVariablesToDocument(state.uiDesign);
    const nextUiRev = state.uiDesign.syncRevision || 0;
    const targetTab = state.uiDesign.activeWorkspaceTab;
    if (lastServerWorkspaceTabRef.current === null) {
      // On initial hydration, record baseline without hijacking default Mostek (cockpit) view
      lastServerWorkspaceTabRef.current = targetTab || 'cockpit';
      uiSyncRevisionRef.current = nextUiRev;
      return;
    }
    if (nextUiRev > uiSyncRevisionRef.current) {
      uiSyncRevisionRef.current = nextUiRev;
      if (
        targetTab &&
        targetTab !== lastServerWorkspaceTabRef.current &&
        (VALID_WORKSPACE_TABS as readonly string[]).includes(targetTab)
      ) {
        lastServerWorkspaceTabRef.current = targetTab;
        setActiveTab(targetTab as CockpitTab);
      }
    }
  }, [state?.uiDesign]);

  // Real-time SSE listener for Global Sync (Chat -> GUI/Design/Modules/Services) + fleet notifications
  useEffect(() => {
    const applySsePayload = (raw: string) => {
      try {
        const parsed = JSON.parse(raw);
        const nextState: OmegaSystemState | undefined = parsed?.state || (parsed?.revision ? parsed : undefined);
        if (nextState) {
          checkFrontendBuildMismatch(nextState.frontendBuildVersion);
          if (typeof nextState.revision === 'number' && nextState.revision < revisionRef.current) {
            return;
          }
          revisionRef.current = nextState.revision;
          setState(nextState);
          if (nextState.uiDesign) {
            applyDesignCssVariablesToDocument(nextState.uiDesign);
          }
        }
        if (parsed?.uiDesign) {
          applyDesignCssVariablesToDocument(parsed.uiDesign);
        }
        if (
          typeof parsed?.activeTab === 'string' &&
          (VALID_WORKSPACE_TABS as readonly string[]).includes(parsed.activeTab)
        ) {
          setActiveTab(parsed.activeTab as CockpitTab);
        }
        const singleMsg = parsed?.message as ChatTurnMessage | undefined;
        if (Array.isArray(parsed?.chatMessages) && parsed.chatMessages.length > 0) {
          const incoming = parsed.chatMessages as ChatTurnMessage[];
          setMessages((prev) => {
            if (busyRef.current) {
              if (
                singleMsg &&
                (singleMsg.channelId === 'monitor' || singleMsg.channelId === 'broadcast') &&
                !prev.some((m) => m.id === singleMsg.id)
              ) {
                return [...prev, singleMsg];
              }
              return prev;
            }
            if (prev.length === 0) return incoming;
            if (incoming.length < prev.length - 5) return prev;
            const prevSig = prev.map((m) => `${m.id}:${m.text.length}`).join('|');
            const nextSig = incoming.map((m) => `${m.id}:${m.text.length}`).join('|');
            return prevSig === nextSig ? prev : incoming;
          });
        } else if (
          singleMsg &&
          (singleMsg.channelId === 'monitor' || singleMsg.channelId === 'broadcast')
        ) {
          setMessages((prev) => (prev.some((m) => m.id === singleMsg.id) ? prev : [...prev, singleMsg]));
        }
      } catch {
        // Ignore malformed SSE payload
      }
    };
    const controller = new AbortController();
    let buffer = '';
    let stopped = false;

    void (async () => {
      try {
        const response = await fetchWithOperatorToken('/api/omega/fleet/stream', {
          method: 'GET',
          headers: { Accept: 'text/event-stream' },
          signal: controller.signal,
        });
        if (!response.ok || !response.body) throw new Error(`SSE HTTP ${response.status}`);
        setSseConnected(true);
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        while (!stopped) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let boundary = buffer.indexOf('\n\n');
          while (boundary >= 0) {
            const block = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            const eventLine = block.split('\n').find((line) => line.startsWith('event:'));
            const dataLine = block.split('\n').find((line) => line.startsWith('data:'));
            const eventName = eventLine?.slice(6).trim() || '';
            const rawData = dataLine?.slice(5).trim() || '';
            if (rawData) {
              applySsePayload(rawData);
              try {
                const parsed = JSON.parse(rawData);
                if (eventName === 'aria_ui_action' && parsed?.uiAction) {
                  applyAriaUiAction(parsed.uiAction as AriaUiAction, parsed.latencyMs || 6.5, parsed.command);
                }
                if (eventName === 'aria_background_tick' && parsed?.backgroundAutomation) {
                  setAriaBackgroundStatus(parsed.backgroundAutomation);
                }
                if (eventName === 'aria_subagent_event' && parsed?.subagentStatus) {
                  setAriaSubagentStatus(parsed.subagentStatus as AriaSubagentStatus);
                }
                if (eventName === 'github_live_update') {
                  if (typeof parsed?.repo === 'string') setLastGithubRepo(parsed.repo.trim());
                  if (typeof parsed?.folderName === 'string') setLastGithubFolder(parsed.folderName.trim());
                  setGithubLiveSignal((prev) => prev + 1);
                }
              } catch {
                // Ignore malformed live event payload
              }
            }
            boundary = buffer.indexOf('\n\n');
          }
        }
      } catch (cause) {
        if (!controller.signal.aborted) setSseConnected(false);
      }
    })();

    return () => {
      stopped = true;
      controller.abort();
      setSseConnected(false);
    };
  }, [applyAriaUiAction]);

  useEffect(() => {
    if (activeTab !== 'linux_ai' || !linuxStreaming) return;
    const timer = window.setInterval(async () => {
      try {
        const res = await fetch('/api/omega/linux-ai?tick=1');
        const data = await res.json();
        if (data?.ok && data?.state) {
          revisionRef.current = data.state.revision;
          setState(data.state);
        }
      } catch {
        // Ignore transient polling interruptions
      }
    }, 3000);
    return () => window.clearInterval(timer);
  }, [activeTab, linuxStreaming]);

  const syncInfrastructureNotifications = useCallback(async (force: boolean = false) => {
    try {
      await fetchWithOperatorToken('/api/omega/fleet/notifications/infrastructure-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force }),
      });
    } catch {
      // SSE remains the primary live notification channel.
    }
  }, []);

  const emitOmega1HyperAlarm = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetchWithOperatorToken('/api/omega/hyperspatial/omega1-alarm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'hybrid' }),
      });
      const payload = await response.json();
      if (payload?.state) setState(payload.state);
      if (Array.isArray(payload?.chatMessages)) setMessages(payload.chatMessages);
      if (!response.ok || payload?.ok === false) {
        setError(payload?.error || 'OMEGA-1 nie zwróciła alarmu hiperprzestrzennego.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Błąd alarmu OMEGA-1.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void syncInfrastructureNotifications(false);
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void syncInfrastructureNotifications(false);
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [syncInfrastructureNotifications]);

  const busyRef = useRef(false);
  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  const handleSendMessageRef = useRef<
    (
      text: string,
      attachments?: ChatFileAttachment[],
      opts?: { channelId?: ChatChannelId; responder?: AiResponderId }
    ) => Promise<void>
  >(async () => {});

  const handleRightDockSend = useCallback(async (text: string) => {
    await handleSendMessageRef.current(text, undefined, {
      channelId: 'all',
      responder: activeResponderRef.current || 'ai_system_linux_jedi',
    });
  }, []);

  const handleSendMessage = async (
    text: string,
    attachments?: ChatFileAttachment[],
    opts?: { channelId?: ChatChannelId; responder?: AiResponderId }
  ) => {
    busyRef.current = true;
    setBusy(true);
    setError(null);
    const activeChannel: ChatChannelId = opts?.channelId || state?.siSphere?.activeChannel || 'private';
    const activeResponder: AiResponderId = opts?.responder || state?.siSphere?.activeResponder || 'aria';

    const historyPayload = messages
      .filter((m) => m.id !== 'boot-jyn-1' && !m.id.startsWith('err-'))
      .slice(-16)
      .map((m) => ({
        role: m.role === 'operator' ? ('user' as const) : ('model' as const),
        text: m.text,
      }));

    const safeAttachments = attachments && attachments.length > 0 ? attachments : undefined;
    const displayText =
      text.trim() ||
      (safeAttachments
        ? `Przeanalizuj załączone pliki (${safeAttachments.map((a) => a.filename).join(', ')}).`
        : '');

    const opMsg: ChatTurnMessage = {
      id: `op-${Date.now()}`,
      role: 'operator',
      author: 'Mateusz Mitek (Operator)',
      channelId: activeChannel,
      timestamp: new Date().toISOString(),
      text: displayText,
      attachments: safeAttachments,
    };
    setMessages((prev) => [...prev, opMsg]);

    try {
      const res = await fetchWithOperatorToken('/api/omega/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: displayText,
          attachments: safeAttachments,
          history: historyPayload,
          channelId: activeChannel,
          responder: activeResponder,
        }),
      });
      const data = await res.json();
      if (data.state) {
        setState(data.state);
        if (data.state.uiDesign) {
          applyDesignCssVariablesToDocument(data.state.uiDesign);
        }
      }

      const latestUltima = data.state?.ultimaCore || state?.ultimaCore;
      const latestAgents = data.state?.customAiAgents || state?.customAiAgents;
      const respMeta = getAiResponderMeta(activeResponder, latestUltima, latestAgents);
      if (!res.ok || (!data.ok && !data.reply && !Array.isArray(data.chatMessages))) {
        const errText = data.error || `Błąd serwera (${res.status})`;
        setError(errText);
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'jyn',
            author: respMeta.authorLabel,
            aiPersonaId: activeResponder,
            timestamp: new Date().toISOString(),
            text: `⚠ ${errText}`,
          },
        ]);
        return;
      }

      if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      } else {
        const jynMsg: ChatTurnMessage = {
          id: `ai-${Date.now()}`,
          role: 'jyn',
          author: respMeta.authorLabel,
          aiPersonaId: activeResponder,
          timestamp: new Date().toISOString(),
          text: data.reply || 'Brak odpowiedzi z jądra.',
          intentCategory: data.intentCategory,
          model: data.model,
          executionMs: data.executionMs,
          execBlock: data.execBlock,
          codec: data.codec,
          solarBodies: data.solarBodies,
          images: data.images,
          attachments: data.attachments,
          appliedActions: data.appliedActions,
          interactiveActions: data.interactiveActions,
          inlineChart: data.inlineChart,
          fleetNotification: data.fleetNotification,
        };
        setMessages((prev) => [...prev, jynMsg]);
      }
      if (data.subagentStatus) {
        setAriaSubagentStatus(data.subagentStatus as AriaSubagentStatus);
        if (typeof data.reply === 'string') {
          setLastAriaOutput({
            command: displayText,
            reply: data.reply,
            model: data.model || 'Aria AI Subagent',
            kind: data.intentCategory || 'aria_subagent',
            executedTools: Array.isArray(data.appliedActions) ? data.appliedActions : [],
            images: Array.isArray(data.images) ? data.images : undefined,
            latencyMs: typeof data.executionMs === 'number' ? data.executionMs : 9.0,
            ok: Boolean(data.ok),
            timestampIso: new Date().toISOString(),
          });
        }
      }
      if (data.uiAction) {
        applyAriaUiAction(data.uiAction as AriaUiAction, data.executionMs || 9.0, displayText.slice(0, 44));
      }
      if (data.state) notifySyncPeers(data.state);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd komunikacji z kanałem AI (ai-root).');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };
  handleSendMessageRef.current = handleSendMessage;

  const handleRunModuleAction = async (moduleId: string, action: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/module-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId, action }),
      });
      const data: KernelExecResult & { chatMessages?: ChatTurnMessage[] } = await res.json();
      if (data.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      } else {
        const activeAi = state?.customAiAgents?.find((a) => a.active);
        setMessages((prev) => [
          ...prev,
          {
            id: `mod-${Date.now()}`,
            role: 'jyn',
            author: activeAi
              ? `${activeAi.name} (${activeAi.codename} · ROOT UID=0)`
              : 'Omega_OS Ring-0 Kernel (ROOT UID=0 · Bez AI)',
            aiPersonaId: activeAi ? activeAi.id : 'operator_root',
            timestamp: new Date().toISOString(),
            text: data.output,
            intentCategory: data.intentCategory,
            executionMs: data.executionMs,
            codec: data.codec,
            solarBodies: data.solarBodies,
            images: data.images,
          },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd wykonania akcji modułu.');
    } finally {
      setBusy(false);
    }
  };

  const handleExecuteTerminal = async (command: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetchWithOperatorToken('/api/omega/exec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command }),
      });
      const data: KernelExecResult = await res.json();
      if (data.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      setTerminalHistory((prev) => [data, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd egzekucji polecenia terminala.');
    } finally {
      setBusy(false);
    }
  };

  const handleSelectModel = async (model: string) => {
    try {
      const res = await fetch('/api/omega/model', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model }),
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd przełączania modelu.');
    }
  };

  const handleRecalculateCodec = async (val: number) => {
    await handleSendMessage(`chroma ${val}`);
  };

  const handleRenderVisual = async (prompt: string, targetMessageId?: string, style?: RenderStylePreset) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/render-visual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, targetMessageId, style }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.image) {
        setError(data.error || 'Nie udało się wyrenderować grafiki.');
        return;
      }
      if (data.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      } else if (targetMessageId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === targetMessageId
              ? { ...m, images: [...(m.images || []), data.image] }
              : m
          )
        );
      } else {
        const activeAi = state?.customAiAgents?.find((a) => a.active);
        setMessages((prev) => [
          ...prev,
          {
            id: `vis-${Date.now()}`,
            role: 'jyn',
            author: activeAi
              ? `${activeAi.name} (${activeAi.codename} · ROOT UID=0)`
              : 'Omega_OS Ring-0 Kernel (ROOT UID=0 · Bez AI)',
            aiPersonaId: activeAi ? activeAi.id : 'operator_root',
            timestamp: new Date().toISOString(),
            text: `Wyrenderowano grafikę w OMEGA-RENDER-ENGINE dla: "${prompt}"`,
            model: data.model,
            images: [data.image],
          },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd renderowania grafiki.');
    } finally {
      setBusy(false);
    }
  };

  const handleFleetAction = async (actionType: FleetCommandActionType, shipId?: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/fleet/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionType, shipId, postToChat: true }),
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (Array.isArray(data?.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      }
      if (!res.ok || data?.ok === false) {
        setError(data?.error || 'Nie udało się wykonać akcji floty Omega-Core.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd wykonania akcji floty Omega-Core.');
    } finally {
      setBusy(false);
    }
  };

  const handleEmitHyperspatialAlert = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetchWithOperatorToken('/api/omega/hyperspatial/emit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (Array.isArray(data?.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      }
      if (!res.ok || data?.ok === false) {
        setError(data?.error || 'Nie udało się odebrać transmisji hiperprzestrzennej.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd odbioru transmisji hiperprzestrzennej.');
    } finally {
      setBusy(false);
    }
  };

  const handleLaunchGlobalBroadcast = async (message: string, bandLabel?: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetchWithOperatorToken('/api/omega/hyperspatial/global-broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, bandLabel }),
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (Array.isArray(data?.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      }
      if (!res.ok || data?.ok === false) {
        setError(data?.error || 'Nie udało się nadać globalnej transmisji OMEGA-1.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd globalnej transmisji OMEGA-1.');
    } finally {
      setBusy(false);
    }
  };

  const handleEmitFleetNotification = async (shipId?: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/fleet/notifications/emit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shipId ? { shipId } : {}),
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (Array.isArray(data?.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd wysyłania powiadomienia z floty.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleFleetNotifications = async () => {
    try {
      const res = await fetch('/api/omega/fleet/notifications/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data?.ok && data.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd przełączania powiadomień floty.');
    }
  };

  const handleFetchWebImage = async (url: string, caption?: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetchWithOperatorToken('/api/omega/vision-fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, caption }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setError(data?.error || 'Nie udało się pobrać obrazu przez bramkę Proxy-Vision.');
        return;
      }
      if (data.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd bramki Proxy-Vision AI.');
    } finally {
      setBusy(false);
    }
  };

  const handleTriggerProactiveThought = async (manual: boolean = true) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/aria/proactive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ manual }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.backgroundAutomation) {
          setAriaBackgroundStatus(data.backgroundAutomation);
        }
        if (data.state) {
          setState(data.state);
          notifySyncPeers(data.state);
        }
        if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
          setMessages(data.chatMessages);
        } else if (data.message) {
          setMessages((prev) => [...prev, data.message]);
        } else if (data.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: `aria-proactive-${Date.now()}`,
              role: 'jyn',
              author: 'Aria (ARIA-OMEGA-CORE · ROOT UID=0)',
              aiPersonaId: 'aria',
              timestamp: new Date().toISOString(),
              text: data.reply,
              intentCategory: data.intentCategory || 'aria_proactive_chat',
              model: data.model,
              executionMs: data.executionMs,
              isAutonomousProactive: true,
            },
          ]);
        }
      } else {
        setError(data?.error || 'Nie udało się wygenerować autonomicznej wiadomości Arii.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd połączenia z autonomicznym czatem Arii.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAriaProactive = async (enabled: boolean) => {
    setError(null);
    try {
      const res = await fetch('/api/omega/aria/proactive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.backgroundAutomation) setAriaBackgroundStatus(data.backgroundAutomation);
        if (data.state) {
          setState(data.state);
          notifySyncPeers(data.state);
        }
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd przełączania proaktywnego czatu Arii.');
    }
  };

  const handleManageSubsystems = async (
    operation: 'purge' | 'restore',
    targets: SubsystemKey[] = ['fleet', 'missions', 'biosphere']
  ) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/omega/subsystems/${operation}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targets, postToChat: true }),
      });
      const data = await res.json();
      if (data?.ok && data.state) {
        setState(data.state);
        if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
          setMessages(data.chatMessages);
        }
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd zarządzania modułami Flota/Misje/Biosfera.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleDuplex = async () => {
    try {
      const nextEnabled = !(state?.autonomousDuplexEnabled ?? false);
      const res = await fetchWithOperatorToken('/api/omega/chat/toggle-duplex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: nextEnabled }),
      });
      const data = await res.json();
      if (data?.ok && data.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd przełączania czatu obustronnego.');
    }
  };

  const handleRunAutonomousCycle = async (task?: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/linux-ai/cycle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task ? { task } : {}),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      } else {
        setError(data?.error || 'Nie udało się uruchomić cyklu AI w Hybrid Linux.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd wykonania cyklu autonomicznego AI.');
    } finally {
      setBusy(false);
    }
  };

  const handleManageVm = async (vmId: string, operation: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/vm/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vmId, operation }),
      });
      const data: KernelExecResult = await res.json();
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (!data?.ok) {
        setError(data?.output || 'Nie udało się wykonać operacji GCE VM.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd zarządzania flotą GCE VM.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateRemoteConfig = async (patch: {
    activeTargetId?: string;
    qualityMode?: RemoteQualityMode;
    protocolProfile?: RemoteProtocolProfile;
    jynGuiMirrorActive?: boolean;
  }) => {
    try {
      const res = await fetch('/api/omega/remote-link/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd aktualizacji konfiguracji OMEGA-REMOTE-LINK.');
    }
  };

  const handleUpdatePersona = async (patch: {
    mode?: JynPersonaMode;
    silentWatchAutopilot?: boolean;
    warmAmbiance?: boolean;
    unscriptedMode?: boolean;
    autonomyLevel?: 'MAX_UNRESTRICTED' | 'STANDARD';
  }) => {
    setError(null);
    try {
      const res = await fetch('/api/omega/persona', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (!data?.ok && data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Zmiana zablokowana przez politykę jądra OMEGA.');
    }
  };

  const handleRenderEngineImage = async (params: {
    prompt: string;
    style: RenderStylePreset;
    aspectRatio: RenderAspectRatio;
    resolution: RenderResolution;
    pipeline: RenderPipelineMode;
    postToChat: boolean;
  }): Promise<RenderArtifactRecord | null> => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/render-engine/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...params, triggeredBy: 'operator' }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setError(data?.error || 'Błąd renderowania w JYN-RENDER-ENGINE-v1.');
        return null;
      }
      if (data.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      }
      return (data.artifact as RenderArtifactRecord) || null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd komunikacji z silnikiem JYN-RENDER-ENGINE-v1.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateRenderEngineConfig = async (patch: {
    activePipeline?: RenderPipelineMode;
    defaultStyle?: RenderStylePreset;
    defaultAspectRatio?: RenderAspectRatio;
    defaultResolution?: RenderResolution;
  }) => {
    try {
      const res = await fetch('/api/omega/render-engine/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd konfiguracji JYN-RENDER-ENGINE-v1.');
    }
  };

  const handleAuditDesignerArchive = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/render-engine/archive-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd audytu archiwum Microsoft Designer.');
    } finally {
      setBusy(false);
    }
  };

  const handleExecuteRemoteCommand = async (command: string): Promise<KernelExecResult | null> => {
    try {
      const res = await fetchWithOperatorToken('/api/omega/exec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command }),
      });
      const data: KernelExecResult = await res.json();
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd autoryzacji terminala zdalnego.');
      return null;
    }
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'operator_manual_sync' }),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
          setMessages(data.chatMessages);
        }
        if (data.backgroundAutomation) {
          setAriaBackgroundStatus(data.backgroundAutomation);
        } else {
          fetch('/api/omega/aria/status')
            .then((r) => r.json())
            .then((d) => {
              if (d?.ok) setAriaSubagentStatus(d as AriaSubagentStatus);
              if (d?.backgroundAutomation) setAriaBackgroundStatus(d.backgroundAutomation);
            })
            .catch(() => {});
        }
        notifySyncPeers(data.state);
      } else {
        setError(data?.error || 'Nie udało się zsynchronizować aplikacji.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd synchronizacji aplikacji.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSyncProjectV9 = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/project-v9/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'cockpit_project_v9_sync' }),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
          setMessages(data.chatMessages);
        }
        notifySyncPeers(data.state);
      } else {
        setError(data?.error || 'Nie udało się zsynchronizować projektu PROJECT-APEX-SYNC-v9.0.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd synchronizacji PROJECT-APEX-SYNC-v9.0.');
    } finally {
      setBusy(false);
    }
  };

  const handleSwitchSiSphereChannel = async (patch: {
    activeChannel?: ChatChannelId;
    activeResponder?: AiResponderId;
  }) => {
    setError(null);
    if (patch.activeChannel) {
      const targetChannel = patch.activeChannel;
      setState((prev) =>
        prev
          ? {
              ...prev,
              siSphere: {
                ...prev.siSphere,
                activeChannel: targetChannel,
              },
            }
          : prev
      );
    }
    try {
      const res = await fetch('/api/omega/si-sphere/channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        revisionRef.current = Math.max(revisionRef.current, data.state.revision || 0);
        setState(data.state);
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd przełączania kanału komunikacji.');
    }
  };

  const handleUpdatePromptConfig = async (patch: Partial<AiPromptConfig>) => {
    setError(null);
    try {
      const res = await fetch('/api/omega/ai/prompt-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd konfiguracji promptu SI.');
    }
  };

  const handleCreateCustomAi = async (input: {
    name: string;
    role?: string;
    personality?: string;
    rootAccess?: boolean;
    backgroundAutonomy?: boolean;
    accentColor?: CustomAiAccentColor;
    activateInChat?: boolean;
  }) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetchWithOperatorToken('/api/omega/ai/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
          setMessages(data.chatMessages);
        }
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd rejestracji nowego AI.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateCustomAi = async (id: string, patch: Partial<CustomAiAgent>) => {
    setError(null);
    try {
      const res = await fetch(`/api/omega/ai/agents/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd aktualizacji AI.');
    }
  };

  const handleDeleteCustomAi = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/omega/ai/agents/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd usuwania AI.');
    }
  };

  const handleDeployChatProject = async (input: {
    codeName: string;
    title: string;
    summary: string;
    components?: string[];
  }) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/projects/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
          setMessages(data.chatMessages);
        }
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd wdrażania projektu z czatu.');
    } finally {
      setBusy(false);
    }
  };

  const handleProvisionAiRoot = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/omega/ai/agents/${encodeURIComponent(id)}/configure-root`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd nadawania uprawnień ROOT dla AI.');
    }
  };

  const handleSyncDelta9 = async (postToChat: boolean = false) => {
    setError(null);
    try {
      const res = await fetch('/api/omega/delta9/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'ui_delta9_sync', postToChat }),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
          setMessages(data.chatMessages);
        }
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd synchronizacji Projektu Delta-9.');
    }
  };

  const handleMigrateDelta9 = async () => {
    setError(null);
    try {
      const res = await fetch('/api/omega/delta9/migrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd migracji bazy Projektu Delta-9.');
    }
  };

  const handleQueryDelta9 = async (queryKey: Delta9QueryKey): Promise<Delta9QueryResult | null> => {
    try {
      const res = await fetch('/api/omega/delta9/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryKey }),
      });
      const data = await res.json();
      if (data?.ok && data?.result) {
        return data.result as Delta9QueryResult;
      }
    } catch {
      // Non-fatal query failure
    }
    return null;
  };

  const handleImportAiStudio = async (input: {
    packageName?: string;
    payloadText: string;
    applyToTarget?: 'full_auto' | 'modules' | 'ui_design' | 'delta9';
  }): Promise<{ ok: boolean; blocked: boolean; message: string; sha256?: string }> => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/ai-studio/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (!data?.ok) {
        const msg = data?.message || data?.error || 'Import AI Studio został odrzucony.';
        if (!data?.blocked) setError(msg);
        return { ok: false, blocked: Boolean(data?.blocked), message: msg, sha256: data?.sha256 };
      }
      return {
        ok: true,
        blocked: false,
        message: data.message || 'Zaimportowano pomyślnie.',
        sha256: data.sha256,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Błąd połączenia z mostem importu AI Studio.';
      setError(msg);
      return { ok: false, blocked: false, message: msg };
    } finally {
      setBusy(false);
    }
  };

  const handleRing0SelfModify = async (input: {
    targetKind: 'module' | 'fleet_ship' | 'ui_design' | 'system_optimization';
    targetId?: string;
    patch?: Record<string, unknown>;
    summary?: string;
  }): Promise<{ ok: boolean; message: string; sha256?: string }> => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/ring0/self-modify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
        return { ok: true, message: data.message || 'Samomodyfikacja wykonana.', sha256: data.sha256 };
      }
      const msg = data?.error || data?.message || 'Nie udało się wykonać samomodyfikacji Ring-0.';
      setError(msg);
      return { ok: false, message: msg };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Błąd silnika samomodyfikacji Ring-0.';
      setError(msg);
      return { ok: false, message: msg };
    } finally {
      setBusy(false);
    }
  };

  const handleRunBlueprintScan = async (postToChat: boolean = false) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/blueprint/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ triggerReason: 'ui_blueprint_scan_repair', postToChat }),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        if (Array.isArray(data.chatMessages) && data.chatMessages.length > 0) {
          setMessages(data.chatMessages);
        }
        notifySyncPeers(data.state);
      } else {
        setError(data?.error || 'Nie udało się przeskanować grafu Blueprint.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd diagnostyki Blueprint UE5.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateUiDesign = async (patch: GlobalUiDesignPatch) => {
    setError(null);
    try {
      const res = await fetch('/api/omega/ui-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (data?.ok && data?.state) {
        setState(data.state);
        applyDesignCssVariablesToDocument(data.state.uiDesign);
        notifySyncPeers(data.state);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd globalnej synchronizacji designu GUI.');
    }
  };

  const handleManageModule = async (
    moduleId: string,
    operation: 'toggle_status' | 'restart' | 'rebuild_all_visual' | 'activate_all'
  ) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/modules/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId, operation }),
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        applyDesignCssVariablesToDocument(data.state.uiDesign);
        notifySyncPeers(data.state);
      }
      if (!data?.ok && data?.output) {
        setError(data.output);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd zarządzania usługą modułu.');
    } finally {
      setBusy(false);
    }
  };

  const handleOmega1Action = async (
    action: Omega1InteractiveAction,
    payload?: {
      assets?: Array<{
        filename: string;
        kind?: 'note' | 'photo' | 'other';
        sizeBytes?: number;
        previewText?: string;
      }>;
    }
  ) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/omega1/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        applyDesignCssVariablesToDocument(data.state.uiDesign);
        notifySyncPeers(data.state);
      }
      if (!data?.ok) {
        setError(data?.error || data?.output || 'Nie udało się wykonać operacji Omega_1.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd komunikacji z rdzeniem Omega_1.');
    } finally {
      setBusy(false);
    }
  };

  const handleUniversalCoreAction = async (
    action: UniversalCoreInteractiveAction,
    payload?: {
      inputData?: string;
      seed?: string;
      targetPercent?: number;
      equation?: string;
    }
  ) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/omega/universal-core/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        applyDesignCssVariablesToDocument(data.state.uiDesign);
        notifySyncPeers(data.state);
      }
      if (!data?.ok) {
        setError(data?.error || data?.output || 'Nie udało się wykonać akcji aktualizacji rdzenia.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd komunikacji z silnikiem Universal Core.');
    } finally {
      setBusy(false);
    }
  };

  const handleExecuteInteractiveAction = async (action: ChatInteractiveAction) => {
    const kind = action.kind || 'fleet';
    const payload = (action.payload || '').trim();

    if (kind === 'tab') {
      if ((VALID_WORKSPACE_TABS as readonly string[]).includes(payload)) {
        setActiveTab(payload as CockpitTab);
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      return;
    }

    if (kind === 'theme') {
      const validThemes = new Set([
        'cyber_emerald',
        'tactical_amber',
        'quantum_cobalt',
        'obsidian_mono',
        'clinical_light',
      ]);
      if (validThemes.has(payload)) {
        await handleUpdateUiDesign({
          themePreset: payload as GlobalUiDesignPatch['themePreset'],
          summary: `AI przycisk czatu → motyw ${payload}`,
        });
      }
      return;
    }

    if (kind === 'layout') {
      if (payload === 'grid' || payload === 'table' || payload === 'grouped') {
        await handleUpdateUiDesign({
          moduleLayout: payload,
          activeWorkspaceTab: 'modules',
          summary: `AI przycisk czatu → układ modułów ${payload}`,
        });
        setActiveTab('modules');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      return;
    }

    if (kind === 'sync') {
      await handleSyncNow();
      return;
    }

    if (kind === 'module') {
      if (payload === 'rebuild_all_visual' || payload === 'activate_all') {
        await handleManageModule('all', payload);
        return;
      }
      const [modId, rawOp] = payload.split(':').map((s) => s.trim());
      const op: 'toggle_status' | 'restart' | 'rebuild_all_visual' | 'activate_all' =
        rawOp === 'toggle_status' || rawOp === 'restart' || rawOp === 'rebuild_all_visual' || rawOp === 'activate_all'
          ? rawOp
          : 'restart';
      await handleManageModule(modId || 'all', op);
      return;
    }

    if (kind === 'terminal') {
      await handleExecuteTerminal(payload || action.label);
      return;
    }

    if (kind === 'chart') {
      const chartPromptMap: Record<string, string> = {
        resources: 'Pokaż aktualny wykres zasobów CPU, RAM i systemu',
        agents: 'Pokaż wykres i status wszystkich agentów AI',
        terminal: 'Pokaż wykres aktywności Terminala ROOT i komend',
        modules: 'Pokaż wykres modułów według kategorii',
        fleet: 'Pokaż wykres mocy reaktorów całej floty',
        delta9: 'Pokaż wykres tablic Projektu Delta-9',
        biodomes: 'Pokaż wykres produkcji tlenu O2 w biokopułach',
      };
      await handleSendMessage(chartPromptMap[payload] || 'Pokaż wykres telemetrii na żywo');
      return;
    }

    if (kind === 'prompt') {
      await handleSendMessage(payload || action.label);
      return;
    }

    await handleFleetAction(action.actionType, action.targetShipId);
  };

  const handlePullGitHubMain = async () => {
    setGithubSyncing(true);
    setError(null);
    const t0 = performance.now();
    try {
      const res = await fetchWithOperatorToken('/api/omega/github/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'pull', message: 'Omega_OS Zenith: pull latest main' }),
      });
      const data = await res.json();
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (Array.isArray(data?.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      }
      appendAriaClickEvent({
        actor: 'Operator',
        actionLabel: `GitHub Pull (${data?.sync?.headCommit || '6a0e5c6f'})`,
        targetUiId: 'rail-github-pull',
        latencyMs: performance.now() - t0,
        status: data?.ok ? 'OK' : 'WARN',
        detail: data?.sync?.latestSubject?.slice(0, 42) || 'Rush47/JYN_OMEGA_OS@main',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd synchronizacji z GitHub main.');
    } finally {
      setGithubSyncing(false);
    }
  };

  const handleTriggerAriaDemoClick = async () => {
    const targetIds = ['kpi-mcp', 'btn-omega1-sync', 'nav-omega1_bridge', 'kpi-fleet'];
    const targetId = targetIds[Math.floor(Date.now() / 1000) % targetIds.length];
    const el = document.querySelector(`[data-ui-id="${targetId}"]`) as HTMLElement | null;
    const rect = el?.getBoundingClientRect();
    const destX = rect ? Math.round(rect.left + rect.width * 0.5) : Math.round(window.innerWidth * 0.45);
    const destY = rect ? Math.round(rect.top + rect.height * 0.5) : 140;

    setVirtualCursor({
      visible: true,
      x: Math.max(40, destX - 140),
      y: Math.max(40, destY + 70),
      clicking: false,
      label: `Aria → ${targetId}`,
    });

    await new Promise((r) => window.setTimeout(r, 80));
    setVirtualCursor({
      visible: true,
      x: destX,
      y: destY,
      clicking: true,
      label: `${activeAiNameRef.current} · Klik ${targetId}`,
    });

    const t0 = performance.now();
    try {
      const res = await fetchWithOperatorToken('/mcp/linux-jedi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method: 'tools/call',
          params: { name: 'linux_jedi_mcp_ping', arguments: {} },
        }),
      });
      const elapsed = performance.now() - t0;
      appendAriaClickEvent({
        actor: activeAiNameRef.current,
        actionLabel: `Linux_Jedi MCP ping (${targetId})`,
        targetUiId: targetId,
        latencyMs: elapsed,
        status: res.ok ? 'OK' : 'WARN',
        detail: '/mcp/linux-jedi · JSON-RPC 2.0',
      });
    } catch {
      appendAriaClickEvent({
        actor: activeAiNameRef.current,
        actionLabel: `Auto-Klik (${targetId})`,
        targetUiId: targetId,
        latencyMs: performance.now() - t0,
        status: 'WARN',
      });
    }

    window.setTimeout(() => {
      setVirtualCursor((prev) => ({ ...prev, visible: false, clicking: false }));
    }, 1150);
  };

  const handleRunAriaCommand = async (command: string) => {
    const cleanCmd = command.trim();
    if (!cleanCmd) return;
    const actorName = state ? resolveActiveAiDisplayName(state) : 'System Linux_JEDI';
    setBusy(true);
    setAriaRunningCommand(true);
    setError(null);
    const t0 = performance.now();
    try {
      const historyPayload = messages
        .filter((m) => m.id !== 'boot-jyn-1' && !m.id.startsWith('err-'))
        .slice(-10)
        .map((m) => ({
          role: m.role === 'operator' ? ('user' as const) : ('model' as const),
          text: m.text,
        }));
      const res = await fetch('/api/omega/aria/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: cleanCmd, history: historyPayload }),
      });
      const data = await res.json();
      const elapsed = typeof data?.latencyMs === 'number' ? data.latencyMs : performance.now() - t0;
      if (data?.state) {
        setState(data.state);
        notifySyncPeers(data.state);
      }
      if (data?.subagentStatus) {
        setAriaSubagentStatus(data.subagentStatus as AriaSubagentStatus);
      }
      if (Array.isArray(data?.chatMessages) && data.chatMessages.length > 0) {
        setMessages(data.chatMessages);
      }
      if (typeof data?.reply === 'string') {
        setLastAriaOutput({
          command: cleanCmd,
          reply: data.reply,
          model: data.model || `Subagent ${actorName} AI`,
          kind: data.kind || 'ai_studio_gemini',
          executedTools: Array.isArray(data.executedTools) ? data.executedTools : [],
          images: Array.isArray(data.images) ? data.images : undefined,
          latencyMs: elapsed,
          ok: Boolean(data.ok),
          timestampIso: new Date().toISOString(),
        });
      }
      if (data?.uiAction) {
        applyAriaUiAction(data.uiAction as AriaUiAction, elapsed, data.model || cleanCmd);
      } else {
        appendAriaClickEvent({
          actor: actorName,
          actionLabel: cleanCmd.slice(0, 42),
          targetUiId: 'aria-subagent-command-input',
          latencyMs: elapsed,
          status: data?.ok ? 'OK' : 'WARN',
          detail: data?.model || `Subagent ${actorName} AI`,
        });
      }
      if (!res.ok || (!data?.ok && !data?.reply)) {
        setError(data?.error || `Subagent ${actorName} AI zgłosił błąd wykonania polecenia.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : `Błąd połączenia z subagentem ${actorName} AI.`);
    } finally {
      setAriaRunningCommand(false);
      setBusy(false);
    }
  };

  const handleToggleAriaSubagent = async (patch: { enabled?: boolean; autoRouteChat?: boolean }) => {
    const actorName = state ? resolveActiveAiDisplayName(state) : 'System Linux_JEDI';
    setError(null);
    try {
      const res = await fetch('/api/omega/aria/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (data?.ok) {
        setAriaSubagentStatus(data as AriaSubagentStatus);
        if (data.state) {
          setState(data.state);
          notifySyncPeers(data.state);
        }
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : `Błąd przełączania subagenta ${actorName} AI.`);
    }
  };

  const handleToggleAriaBackground = async (enabled: boolean, runNow: boolean = true) => {
    const actorName = state ? resolveActiveAiDisplayName(state) : 'System Linux_JEDI';
    setError(null);
    try {
      const res = await fetch('/api/omega/aria/background', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled, runNow }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.backgroundAutomation) setAriaBackgroundStatus(data.backgroundAutomation);
        if (data.state) {
          setState(data.state);
          notifySyncPeers(data.state);
        }
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : `Błąd przełączania działania w tle ${actorName}.`);
    }
  };

  if (!state) {
    return (
      <div className="omega-app-shell flex items-center justify-center bg-[#0b0f17] px-4 text-slate-100">
        <div className="max-w-full rounded-xl border border-slate-800 bg-[#101622] px-5 py-4 text-center">
          <div className="font-mono text-sm font-semibold text-amber-400">
            Inicjalizacja Omega_OS Zenith Flight Deck · System Linux_JEDI · main@6a0e5c6f...
          </div>
          {error && <div className="mt-2 text-xs text-rose-400">{error}</div>}
        </div>
      </div>
    );
  }

  const activeDisplayAi = resolveActiveAiDisplayName(state);

  return (
    <div className="omega-app-shell flex min-h-screen w-full max-w-full bg-[var(--omega-bg)] text-slate-100 antialiased selection:bg-amber-500/25 selection:text-amber-100">
      <ZenithModalsAndCursor
        cursor={virtualCursor}
        omniOpen={omniOpen}
        auditOpen={zenithAuditOpen}
        removedSubsystems={state.removedSubsystems}
        onCloseOmni={() => setOmniOpen(false)}
        onCloseAudit={() => setZenithAuditOpen(false)}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onTriggerAriaDemoClick={handleTriggerAriaDemoClick}
        onPullGitHubMain={handlePullGitHubMain}
      />

      {/* Zone A: Left Tactical Navigation Rail */}
      {!vmFullscreen && <ZenithSidebarRail
        state={state}
        activeTab={activeTab}
        sseConnected={sseConnected}
        busy={busy}
        githubSyncing={githubSyncing}
        mobileOpen={mobileRailOpen}
        onCloseMobile={() => setMobileRailOpen(false)}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onTriggerAriaDemoClick={handleTriggerAriaDemoClick}
        onOpenZenithAudit={() => setZenithAuditOpen(true)}
        onPullGitHubMain={handlePullGitHubMain}
      />}

      {/* Zone B: Center Tactical Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {!vmFullscreen && <ZenithTopbar
          state={state}
          activeTab={activeTab}
          syncing={syncing}
          onOpenMobileRail={() => setMobileRailOpen(true)}
          onOpenOmniPalette={() => setOmniOpen(true)}
          onSyncNow={handleSyncNow}
          onOpenSystemChat={() => {
            setActiveTab('system_chat');
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
        />}

        <main className="omega-density-main mx-auto w-full min-w-0 max-w-[1760px] flex-1 space-y-4 px-2 py-1.5 sm:px-4 sm:py-2.5">
          {error && (
            <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-950/25 px-4 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}
          {!vmFullscreen && (
            <EarthCommandHeader
              state={state}
              sseConnected={sseConnected}
              busy={busy}
              onOpenChat={() => setActiveTab('system_chat')}
              onOpenFleet={() => setActiveTab('space_fleet')}
              onOpenRemote={() => setActiveTab('remote_link')}
              onSyncOmega1={() => void syncInfrastructureNotifications(true)}
              onEmitOmega1Alarm={() => void emitOmega1HyperAlarm()}
            />
          )}

          {activeTab === 'cockpit' && (
            <ChatCockpitView
              state={state}
              messages={messages}
              busy={busy}
              inferenceResults={inferenceResults}
              testingEngines={testingEngines}
              onTestInferenceEngines={handleTestInferenceEngines}
              onSendMessage={handleSendMessage}
              onRunModuleAction={handleRunModuleAction}
              onSelectModel={handleSelectModel}
              onRecalculateCodec={handleRecalculateCodec}
              onRenderVisual={handleRenderVisual}
              onFleetAction={handleFleetAction}
              onExecuteInteractiveAction={handleExecuteInteractiveAction}
              onEmitFleetNotification={handleEmitFleetNotification}
              onToggleFleetNotifications={handleToggleFleetNotifications}
              onFetchWebImage={handleFetchWebImage}
              onUpdatePersona={handleUpdatePersona}
              onSyncProjectV9={handleSyncProjectV9}
              onToggleDuplex={handleToggleDuplex}
              onTriggerProactive={handleTriggerProactiveThought}
              onSwitchSiSphereChannel={handleSwitchSiSphereChannel}
              onCreateCustomAi={handleCreateCustomAi}
              onUpdateCustomAi={handleUpdateCustomAi}
              onDeleteCustomAi={handleDeleteCustomAi}
              onProvisionAiRoot={handleProvisionAiRoot}
              onDeployChatProject={handleDeployChatProject}
              onSyncNow={handleSyncNow}
              onSelectProjectVersion={handleSelectProjectVersion}
              switchingVersion={switchingVersion}
              onOmega1Action={handleOmega1Action}
              ariaBackgroundStatus={ariaBackgroundStatus}
              onToggleAriaBackground={handleToggleAriaBackground}
              onToggleAriaProactive={handleToggleAriaProactive}
              aiPromptConfig={state.aiPromptConfig}
              onUpdatePromptConfig={handleUpdatePromptConfig}
              terminalSlot={<CockpitRootTerminalCard state={state} />}
              subagentDeckSlot={
                <AriaSubagentDeck
                  status={ariaSubagentStatus}
                  busy={busy}
                  runningCommand={ariaRunningCommand}
                  lastOutput={lastAriaOutput}
                  activeAiName={activeDisplayAi}
                  ariaIsolated={Boolean(state.linuxJediDirectives?.ariaIsolated)}
                  onRunCommand={handleRunAriaCommand}
                  onToggleSubagent={handleToggleAriaSubagent}
                />
              }
              subagentEnabled={ariaSubagentStatus?.enabled ?? true}
              onToggleSubagent={handleToggleAriaSubagent}
              onOpenBlueprintTab={() => {
                setActiveTab('blueprint');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onOpenLinuxPrograms={() => {
                setActiveTab('linux_ai');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onOpenRenderEngine={() => {
                setActiveTab('render_engine');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onOpenFleetTab={() => {
                setActiveTab('space_fleet');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onOpenSystemChat={() => {
                setActiveTab('system_chat');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onOpenOmega1Bridge={() => {
                setActiveTab('omega1_bridge');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onOpenRemoteDesktop={() => {
                setActiveTab('remote_link');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onEmitHyperspatialAlert={handleEmitHyperspatialAlert}
              onLaunchGlobalBroadcast={handleLaunchGlobalBroadcast}
            />
          )}

          {activeTab === 'system_chat' && (
            <SystemCommandChatView
              state={state}
              messages={messages}
              busy={busy}
              githubSyncing={githubSyncing}
              inferenceResults={inferenceResults}
              testingEngines={testingEngines}
              terminalSlot={<CockpitRootTerminalCard state={state} />}
              onSendMessage={(text) =>
                handleSendMessage(text, undefined, {
                  channelId: 'private',
                  responder: 'operator_root',
                })
              }
              onSelectModel={handleSelectModel}
              onTestInferenceEngines={handleTestInferenceEngines}
              onToggleZeroAiLock={handleToggleZeroAiLock}
              onProcessAllChatCommandsAndSync={handleProcessAllChatCommandsAndSync}
              onExecuteTerminalCommand={handleExecuteTerminal}
              onSyncNow={handleSyncNow}
              onPullGitHubMain={handlePullGitHubMain}
              onSelectTab={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
            />
          )}

          {activeTab === 'omega1_bridge' && (
            <Omega1HybridBridgeView
              state={state}
              onLogAriaClick={appendAriaClickEvent}
            />
          )}

        {activeTab === 'bioware_galaxy' && (
          <BioWareGalaxyDeckView
            state={state}
            busy={busy}
            onFleetAction={handleFleetAction}
            onSendDirectiveToChat={async (prompt) => {
              setActiveTab('system_chat');
              window.scrollTo({ top: 0, behavior: 'instant' });
              await handleSendMessage(prompt, undefined, { channelId: 'private', responder: 'operator_root' });
            }}
          />
        )}

        {activeTab === 'blueprint' && state.blueprint && (
          <BlueprintView
            blueprint={state.blueprint}
            busy={busy}
            onRunScanAndRepair={handleRunBlueprintScan}
            onAskInChat={async (prompt) => {
              setActiveTab('system_chat');
              window.scrollTo({ top: 0, behavior: 'instant' });
              await handleSendMessage(prompt, undefined, { channelId: 'private', responder: 'operator_root' });
            }}
          />
        )}

        {activeTab === 'space_fleet' && (
          <SpaceFleetCommandView
            state={state}
            busy={busy}
            onRunModuleAction={handleRunModuleAction}
            onFleetAction={handleFleetAction}
            onEmitFleetNotification={handleEmitFleetNotification}
          />
        )}

        {activeTab === 'remote_link' && (
          <div className={vmFullscreen ? 'fixed inset-0 z-[70] overflow-y-auto bg-[#050914] p-2 sm:p-3' : 'relative'}>
            <button
              type="button"
              onClick={() => setVmFullscreen((enabled) => !enabled)}
              data-testid="btn-vm-fullscreen-toggle"
              className="fixed right-4 top-4 z-[80] inline-flex min-h-9 items-center gap-2 rounded-xl border border-cyan-400/35 bg-[#07111f]/95 px-3 py-2 text-xs font-semibold text-cyan-100 shadow-xl backdrop-blur-md"
            >
              {vmFullscreen ? 'Powróć do Omega_OS v19' : 'Pełny ekran pulpitu VM'}
            </button>
            <OmegaRemoteLinkView
              state={state}
              busy={busy}
              onFleetAction={handleFleetAction}
              onUpdateRemoteConfig={handleUpdateRemoteConfig}
              onExecuteRemoteCommand={handleExecuteRemoteCommand}
              onRunAriaCommand={handleRunAriaCommand}
              onChangeTheme={(themePreset) => {
                void handleUpdateUiDesign({
                  themePreset,
                  summary: `Linux_Jedi Zdalny Pulpit GUI → motyw ${themePreset}`,
                });
              }}
            />
          </div>
        )}

        {activeTab === 'render_engine' && (
          <JynRenderEngineView
            state={state}
            busy={busy}
            onRenderImage={handleRenderEngineImage}
            onUpdateEngineConfig={handleUpdateRenderEngineConfig}
            onAuditArchive={handleAuditDesignerArchive}
            onOpenChatTab={() => {
              setActiveTab('system_chat');
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
          />
        )}

        {activeTab === 'modules' && (
          <ModulesVaultView
            state={state}
            busy={busy}
            onRunModuleAction={handleRunModuleAction}
            onManageModule={handleManageModule}
            onUpdateUiDesign={handleUpdateUiDesign}
          />
        )}

        {activeTab === 'solar_vpn' && (
          <SolarNetworkView
            state={state}
            busy={busy}
            onRefreshSolar={async () => {
              await handleRunModuleAction('maps_earth_telemetry', 'solar_system_report');
            }}
            onAuditVpn={async () => {
              await handleRunModuleAction('google_ha_vpn_interconnect', 'establish_ha_vpn');
            }}
          />
        )}

        {activeTab === 'biosphere' && (
          <ExoBiosphereView
            state={state}
            busy={busy}
            onRunModuleAction={handleRunModuleAction}
          />
        )}

        {activeTab === 'linux_ai' && (
          <LinuxHybridView
            state={state}
            busy={busy}
            streaming={linuxStreaming}
            onToggleStreaming={() => setLinuxStreaming((prev) => !prev)}
            onRunAutonomousCycle={handleRunAutonomousCycle}
            onManageVm={handleManageVm}
          />
        )}

        {activeTab === 'terminal' && (
          <TerminalShellView
            history={terminalHistory}
            busy={busy}
            onExecute={handleExecuteTerminal}
          />
        )}
        </main>
      </div>
    </div>
  );
}
