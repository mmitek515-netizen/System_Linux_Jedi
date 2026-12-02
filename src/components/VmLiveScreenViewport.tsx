import RFB from '@novnc/novnc';
import {
  Check,
  Copy,
  KeyRound,
  Maximize2,
  Monitor,
  Play,
  PowerOff,
  RefreshCw,
  ShieldAlert,
  Terminal,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { buildOmega1VmStartupScript, maskVmStreamUrlForDisplay } from '../core/vmLiveStream';
import type { VmLiveStreamConfigState } from '../core/vmLiveStream';
import { fetchWithOperatorToken } from '../utils/operatorFetch';

export type VmLiveConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error';

interface VmStreamStatusPayload {
  ok: boolean;
  configuredViaEnv?: boolean;
  configuredEnvName?: string;
  activeEndpointMasked?: string | null;
  liveSessionsCount?: number;
  lastProxyError?: string | null;
  startupScript?: string;
}

interface VmLiveScreenViewportProps {
  state: { vmLiveStream?: VmLiveStreamConfigState | null };
  compact?: boolean;
  fullScreen?: boolean;
}

export const VmLiveScreenViewport = memo(function VmLiveScreenViewport({
  state,
  compact = false,
  fullScreen = false,
}: VmLiveScreenViewportProps) {
  const savedEndpoint = state.vmLiveStream?.configuredEndpointUrl || '';
  const [endpointInput, setEndpointInput] = useState<string>(savedEndpoint);
  const [sessionPassword, setSessionPassword] = useState<string>('');
  const [scaleToViewport, setScaleToViewport] = useState<boolean>(
    state.vmLiveStream?.scaleToViewport ?? true
  );
  const [viewOnly, setViewOnly] = useState<boolean>(state.vmLiveStream?.viewOnly ?? false);
  const [status, setStatus] = useState<VmLiveConnectionStatus>('idle');
  const [desktopTitle, setDesktopTitle] = useState<string>('vm://linux_jedi');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [serverMeta, setServerMeta] = useState<VmStreamStatusPayload | null>(null);
  const [savingConfig, setSavingConfig] = useState<boolean>(false);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [showSetupGuide, setShowSetupGuide] = useState<boolean>(!compact && !fullScreen);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const screenContainerRef = useRef<HTMLDivElement | null>(null);
  const rfbRef = useRef<RFB | null>(null);

  useEffect(() => {
    if (savedEndpoint && !endpointInput) {
      setEndpointInput(savedEndpoint);
    }
  }, [savedEndpoint, endpointInput]);

  const fetchServerStatus = useCallback(async () => {
    try {
      const res = await fetchWithOperatorToken('/api/omega/vm-stream/status', { method: 'GET' });
      const data = (await res.json()) as VmStreamStatusPayload;
      if (data?.ok) {
        setServerMeta(data);
        return data;
      }
    } catch {
      // Ignore transient status fetch failure
    }
    return null;
  }, []);

  useEffect(() => {
    void fetchServerStatus();
  }, [fetchServerStatus]);

  const disconnectRfb = useCallback(() => {
    const activeRfb = rfbRef.current;
    rfbRef.current = null;
    if (activeRfb) {
      try {
        activeRfb.disconnect();
      } catch {
        // Ignore disconnect errors on torn-down socket
      }
    }
    if (screenContainerRef.current) {
      screenContainerRef.current.innerHTML = '';
    }
  }, []);

  useEffect(() => {
    return () => {
      disconnectRfb();
    };
  }, [disconnectRfb]);

  useEffect(() => {
    if (rfbRef.current) {
      rfbRef.current.scaleViewport = scaleToViewport;
      rfbRef.current.viewOnly = viewOnly;
    }
  }, [scaleToViewport, viewOnly]);

  const startLiveRfbConnection = useCallback(async () => {
    const container = screenContainerRef.current;
    if (!container) return;

    disconnectRfb();
    setErrorMessage(null);
    setStatus('connecting');

    try {
      const ticketResponse = await fetchWithOperatorToken('/api/omega/vm-stream/ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const ticketData = await ticketResponse.json();
      if (!ticketResponse.ok || typeof ticketData?.ticket !== 'string') {
        throw new Error(ticketData?.error || 'Nie udało się autoryzować strumienia pulpitu.');
      }
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${window.location.host}/api/omega/vm-stream/ws?ticket=${encodeURIComponent(ticketData.ticket)}`;
      const rfb = new RFB(
        container,
        wsUrl,
        { credentials: { password: sessionPassword.trim() } }
      );
      rfb.scaleViewport = scaleToViewport;
      rfb.viewOnly = viewOnly;
      rfb.clipViewport = false;
      rfb.background = '#05080f';
      rfb.qualityLevel = state.vmLiveStream?.qualityLevel ?? 6;
      rfb.compressionLevel = state.vmLiveStream?.compressionLevel ?? 2;

      rfb.addEventListener('connect', () => {
        setStatus('connected');
        setErrorMessage(null);
      });

      rfb.addEventListener('desktopname', (ev: CustomEvent<{ name?: string }>) => {
        if (ev.detail?.name) {
          setDesktopTitle(ev.detail.name);
        }
      });

      rfb.addEventListener('credentialsrequired', () => {
        setStatus('error');
        setErrorMessage(
          'Serwer VNC na VM Linux_Jedi wymaga hasła. Wpisz hasło VNC w polu sesji powyżej i kliknij „Połącz Live Ekran”.'
        );
      });

      rfb.addEventListener('securityfailure', (ev: CustomEvent<{ reason?: string }>) => {
        setStatus('error');
        setErrorMessage(ev.detail?.reason || 'Błąd autoryzacji VNC na maszynie wirtualnej Linux_Jedi.');
      });

      rfb.addEventListener('disconnect', (ev: CustomEvent<{ clean?: boolean }>) => {
        if (rfbRef.current === rfb) {
          rfbRef.current = null;
        }
        if (ev.detail?.clean) {
          setStatus('idle');
          return;
        }
        setStatus('error');
        void fetchServerStatus().then((meta) => {
          setErrorMessage(
            meta?.lastProxyError ||
              'Połączenie ze strumieniem ekranu VM zostało przerwane (sprawdź czy tunel wss:// i wayvnc/websockify działają na Linux_Jedi).'
          );
        });
      });

      rfbRef.current = rfb;
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Nie udało się uruchomić klienta noVNC.');
    }
  }, [
    disconnectRfb,
    fetchServerStatus,
    scaleToViewport,
    sessionPassword,
    state.vmLiveStream?.compressionLevel,
    state.vmLiveStream?.qualityLevel,
    viewOnly,
  ]);

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = endpointInput.trim();
    if (!trimmed && !serverMeta?.configuredViaEnv) {
      setStatus('error');
      setErrorMessage(
        'Podaj adres tunelu wss:// z maszyny VM Linux_Jedi lub ustaw LINUX_JEDI_REMOTE_DESKTOP_URL w Secrets.'
      );
      return;
    }

    if (trimmed) {
      setSavingConfig(true);
      setErrorMessage(null);
      try {
        const res = await fetchWithOperatorToken('/api/omega/vm-stream/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            endpointUrl: trimmed,
            scaleToViewport,
            viewOnly,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          setStatus('error');
          setErrorMessage(data?.error || 'Nieprawidłowy adres tunelu VM.');
          return;
        }
        await fetchServerStatus();
      } catch (err) {
        setStatus('error');
        setErrorMessage(err instanceof Error ? err.message : 'Błąd zapisu konfiguracji tunelu VM.');
        return;
      } finally {
        setSavingConfig(false);
      }
    }

    if (!sessionPassword.trim()) {
      setStatus('error');
      setErrorMessage('Podaj hasło wymagane przez serwer VNC na maszynie Linux_Jedi.');
      return;
    }

    await startLiveRfbConnection();
  };

  const handleDisconnectAndClear = async () => {
    disconnectRfb();
    setStatus('idle');
    setErrorMessage(null);
    if (!serverMeta?.configuredViaEnv && endpointInput.trim()) {
      try {
        await fetchWithOperatorToken('/api/omega/vm-stream/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpointUrl: '', clear: true }),
        });
        setEndpointInput('');
        await fetchServerStatus();
      } catch {
        // Ignore clear errors
      }
    }
  };

  const handleCopyStartupScript = async () => {
    const script = serverMeta?.startupScript || buildOmega1VmStartupScript();
    try {
      await navigator.clipboard.writeText(script);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 1800);
    } catch {
      setCopiedScript(false);
    }
  };

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const activeEndpointDisplay =
    serverMeta?.activeEndpointMasked || maskVmStreamUrlForDisplay(savedEndpoint);
  const startupScript = serverMeta?.startupScript || buildOmega1VmStartupScript();

  return (
    <div
      id="vm-live-screen-viewport"
      data-testid="vm-live-screen-viewport"
      data-stream-status={status}
      className={
        fullScreen
          ? 'flex h-full min-h-0 flex-col gap-2 p-2'
          : 'space-y-3'
      }
    >
      {/* Top Connection & Stream Control Bar */}
      <div className="rounded-xl border border-amber-500/25 bg-[var(--omega-surface)] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Monitor className="h-4 w-4 shrink-0 text-amber-400" />
              <h3 className="font-display text-sm font-semibold text-slate-100">
                Live Transmisja Ekranu VM · Linux_Jedi (noVNC / RFB WSS)
              </h3>
              <span
                data-testid="vm-stream-status-badge"
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  status === 'connected'
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                    : status === 'connecting'
                    ? 'border-amber-500/45 bg-amber-500/15 text-amber-300'
                    : status === 'error'
                    ? 'border-rose-500/45 bg-rose-500/15 text-rose-300'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                {status === 'connected' ? (
                  <>
                    <Wifi className="h-3 w-3" /> TRANSMISJA LIVE · {desktopTitle}
                  </>
                ) : status === 'connecting' ? (
                  <>
                    <RefreshCw className="h-3 w-3 animate-spin" /> ŁĄCZENIE PRZEZ WEBSOCKET RFB...
                  </>
                ) : status === 'error' ? (
                  <>
                    <ShieldAlert className="h-3 w-3" /> BŁĄD POŁĄCZENIA VM
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3" /> OCZEKIWANIE NA TUNEL VM (wss://)
                  </>
                )}
              </span>
            </div>
            <p className="mt-1 font-mono text-[11px] text-slate-400">
              Proxy serwera: <span className="text-slate-200">/api/omega/vm-stream/ws</span> · Cel:{' '}
              <span className="text-amber-300">
                {activeEndpointDisplay || 'Nie skonfigurowano tunelu wss:// z VM'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setScaleToViewport((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                scaleToViewport
                  ? 'border-amber-500/45 bg-amber-500/15 text-amber-200'
                  : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
              }`}
            >
              Skaluj: {scaleToViewport ? 'WŁ' : 'WYŁ'}
            </button>
            <button
              type="button"
              onClick={() => setViewOnly((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                viewOnly
                  ? 'border-sky-500/45 bg-sky-500/15 text-sky-200'
                  : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
              }`}
            >
              {viewOnly ? 'Tylko podgląd' : 'Mysz + Klawiatura'}
            </button>
            {status === 'connected' && (
              <button
                type="button"
                onClick={() => rfbRef.current?.sendCtrlAltDel()}
                className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-amber-400/45"
              >
                Ctrl+Alt+Del
              </button>
            )}
            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Pełny ekran transmisji VM"
              className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 font-mono text-[11px] text-slate-200 hover:border-amber-400/45"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleConnectSubmit} className="mt-3 flex flex-wrap items-center gap-2">
          <div className="min-w-[220px] flex-[2]">
            <label htmlFor="vm-wss-endpoint-input" className="sr-only">
              Adres tunelu WSS z maszyny wirtualnej Linux_Jedi
            </label>
            <input
              id="vm-wss-endpoint-input"
              data-testid="input-vm-wss-endpoint"
              type="text"
              value={endpointInput}
              onChange={(e) => setEndpointInput(e.target.value)}
              disabled={Boolean(serverMeta?.configuredViaEnv)}
              placeholder={
                serverMeta?.configuredViaEnv
                  ? `Ustawiono w Secrets (${serverMeta.configuredEnvName || 'LINUX_JEDI_REMOTE_DESKTOP_URL'}): ${serverMeta.activeEndpointMasked}`
                  : 'Wklej tunel WSS z VM (np. wss://linux-jedi-vnc.example.net)'
              }
              className="w-full min-w-0 rounded-lg border border-white/[0.1] bg-[var(--omega-bg)] px-3 py-2 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none disabled:opacity-60"
            />
          </div>
          <div className="relative min-w-[160px] flex-1">
            <label htmlFor="vm-vnc-password-input" className="sr-only">
              Wymagane hasło VNC (wyłącznie pamięć sesji)
            </label>
            <KeyRound className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              id="vm-vnc-password-input"
              data-testid="input-vm-vnc-password"
              type="password"
              value={sessionPassword}
              onChange={(e) => setSessionPassword(e.target.value)}
              placeholder="Wymagane hasło VNC"
              autoComplete="off"
              className="w-full min-w-0 rounded-lg border border-white/[0.1] bg-[var(--omega-bg)] py-2 pl-8 pr-3 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="submit"
              disabled={savingConfig || status === 'connecting'}
              data-testid="btn-connect-vm-live-screen"
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-400/50 bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 shrink-0" />
              <span>{status === 'connected' ? 'Połącz ponownie' : 'Połącz Live Ekran'}</span>
            </button>
            <button
              type="button"
              onClick={handleDisconnectAndClear}
              data-testid="btn-disconnect-vm-live-screen"
              aria-label="Rozłącz transmisję VM"
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-2 font-mono text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
            >
              <PowerOff className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>

        {errorMessage && (
          <div
            role="alert"
            data-testid="vm-stream-error-alert"
            className="mt-2.5 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-200"
          >
            {errorMessage}
          </div>
        )}
      </div>

      {/* Live noVNC Canvas Stage */}
      <div
        ref={stageRef}
        className={`relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#04070d] ${
          fullScreen
            ? 'min-h-0 flex-1'
            : compact
              ? 'min-h-[340px]'
              : 'min-h-[460px]'
        }`}
      >
        <div
          ref={screenContainerRef}
          data-testid="novnc-live-screen"
          className={`h-full w-full ${
            status === 'connected'
              ? fullScreen
                ? ''
                : compact
                  ? 'min-h-[340px]'
                  : 'min-h-[460px]'
              : 'hidden'
          } ${fullScreen ? 'absolute inset-0' : ''}`}
        />

        {status !== 'connected' && (
          <div className={`flex h-full flex-col justify-between gap-4 overflow-y-auto p-5 ${fullScreen ? 'min-h-0' : 'min-h-[340px]'}`}>
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-amber-300">
                <Terminal className="h-3.5 w-3.5" />
                <span>BRAK AKTYWNEGO STRUMIENIA RFB/VNC Z VM LINUX_JEDI</span>
              </div>
              <h4 className="font-display text-base font-semibold text-slate-100">
                Prawdziwy podgląd ekranu z maszyny wirtualnej Linux_Jedi (bez symulacji)
              </h4>
              <p className="text-xs leading-relaxed text-slate-300">
                Aplikacja działa w chmurze, dlatego prywatny adres{' '}
                <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-amber-200">
                  127.0.0.1:5901
                </code>{' '}
                nie jest widoczny z zewnątrz. Uruchom na VM <code className="font-mono">Linux_Jedi</code> serwer
                Wayland/X11 VNC + <code className="font-mono">websockify</code> przez bezpieczny tunel{' '}
                <code className="font-mono text-emerald-300">wss://</code> i wklej adres powyżej (lub zapisz w{' '}
                <strong>Settings → Secrets → LINUX_JEDI_REMOTE_DESKTOP_URL</strong>). Skonfiguruj hasło serwera VNC; klient nie łączy się anonimowo.
              </p>
            </div>

            <div className="rounded-lg border border-white/[0.08] bg-[#070b14] p-3.5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowSetupGuide((v) => !v)}
                  className="font-mono text-[11px] font-semibold text-amber-300 hover:text-amber-200"
                >
                  {showSetupGuide ? '▾' : '▸'} Komenda startowa na VM Linux_Jedi (Debian · wayvnc + websockify + cloudflared)
                </button>
                <button
                  type="button"
                  data-testid="btn-copy-vm-startup-script"
                  onClick={handleCopyStartupScript}
                  className="inline-flex items-center gap-1 rounded border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-slate-200 hover:border-amber-400/45"
                >
                  {copiedScript ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copiedScript ? 'Skopiowano' : 'Kopiuj komendę'}
                </button>
              </div>
              {showSetupGuide && (
                <pre className="overflow-x-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-emerald-300">
                  {startupScript}
                </pre>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
