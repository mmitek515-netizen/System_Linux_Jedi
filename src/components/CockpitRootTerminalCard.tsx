import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Terminal } from 'lucide-react';
import type { OmegaSystemState } from '../core/types';
import { fetchWithOperatorToken } from '../utils/operatorFetch';

interface CockpitRootTerminalCardProps {
  state: OmegaSystemState;
}

export const CockpitRootTerminalCard = memo(function CockpitRootTerminalCard({
  state,
}: CockpitRootTerminalCardProps) {
  const directives = state.linuxJediDirectives;
  const [input, setInput] = useState('');
  const [running, setRunning] = useState(false);
  const [localFallback, setLocalFallback] = useState<
    Array<{
      id: string;
      source: 'chat' | 'gui_terminal' | 'system';
      command: string;
      shellEquivalent: string;
      output: string;
    }>
  >([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const terminalLog = useMemo(() => {
    const fromKernel = directives?.rootTerminalLog;
    if (Array.isArray(fromKernel) && fromKernel.length > 0) {
      return fromKernel;
    }
    return [
      {
        id: 'cockpit-term-boot',
        source: 'system' as const,
        command: 'uname -a',
        shellEquivalent: 'uname -a',
        output:
          'Linux linux-jedi 6.18.100-linux-jedi-omega1-ring0 #1 SMP PREEMPT_RT Debian 12.12 x86_64 GNU/Linux\nTerminal ROOT (NLRCI-v1) gotowy · synchronizacja 1:1 z czatem aktywna.',
      },
      ...localFallback,
    ];
  }, [directives?.rootTerminalLog, localFallback]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [terminalLog.length]);

  const handleExecute = async (rawCmd: string) => {
    const clean = rawCmd.trim();
    if (!clean || running) return;
    setInput('');
    setRunning(true);
    try {
      const resp = await fetchWithOperatorToken('/api/omega/root-terminal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: clean }),
      });
      const data = await resp.json();
      if (!directives?.rootTerminalLog) {
        setLocalFallback((prev) => [
          ...prev.slice(-14),
          {
            id: `local-${Date.now()}`,
            source: 'gui_terminal',
            command: clean,
            shellEquivalent: data?.shellEquivalent || clean,
            output:
              data?.ok && data?.output
                ? data.output
                : `[root@linux-jedi]# ${data?.error || 'Błąd wykonania polecenia.'}`,
          },
        ]);
      }
    } catch (err) {
      setLocalFallback((prev) => [
        ...prev.slice(-14),
        {
          id: `err-${Date.now()}`,
          source: 'gui_terminal',
          command: clean,
          shellEquivalent: clean,
          output: `[root@linux-jedi]# Błąd połączenia: ${err instanceof Error ? err.message : String(err)}`,
        },
      ]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <section
      id="cockpit-root-terminal"
      data-testid="jedi-window-wayland-terminal"
      aria-label="Terminal ROOT Linux_Jedi"
      className="rounded-xl border border-white/[0.07] bg-[#0c1018] p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-emerald-400" />
          <h2 className="font-display text-sm font-semibold tracking-tight text-slate-100">
            Terminal ROOT · root@linux-jedi
          </h2>
        </div>
        <span className="font-mono text-[10px] text-emerald-400">
          NLRCI-v1 · SYNC 1:1 Z CZATEM
        </span>
      </div>

      <div className="mb-2.5 flex items-center gap-1.5 overflow-x-auto omega-nav-scroll">
        {[
          { label: 'uname -a', cmd: 'uname -a' },
          { label: 'free -h', cmd: 'free -h' },
          { label: 'uptime', cmd: 'uptime' },
          { label: 'df -h', cmd: 'df -h' },
          { label: 'Status', cmd: 'status systemu' },
        ].map((preset) => (
          <button
            key={preset.label}
            type="button"
            disabled={running}
            onClick={() => void handleExecute(preset.cmd)}
            className="shrink-0 whitespace-nowrap rounded-md border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-white/20 hover:text-white disabled:opacity-45"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div
        ref={scrollRef}
        data-testid="jedi-window-wayland-terminal-log"
        className="max-h-60 space-y-2.5 overflow-y-auto rounded-lg border border-white/[0.06] bg-[#06090f] p-3 font-mono text-[11px]"
      >
        {terminalLog.map((item) => (
          <div
            key={item.id}
            className="space-y-1 border-b border-white/[0.05] pb-2 last:border-b-0 last:pb-0"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[9px] font-semibold uppercase tracking-wide ${
                  item.source === 'chat'
                    ? 'text-sky-400'
                    : item.source === 'gui_terminal'
                    ? 'text-emerald-400'
                    : 'text-slate-500'
                }`}
              >
                [
                {item.source === 'chat'
                  ? 'CZAT → NLRCI-v1'
                  : item.source === 'gui_terminal'
                  ? 'TERMINAL'
                  : 'SYSTEM'}
                ]
              </span>
              <span className="text-slate-500">root@linux-jedi:~#</span>
              <span className="text-slate-100">{item.command}</span>
            </div>
            {item.shellEquivalent && item.shellEquivalent !== item.command && (
              <div className="text-[10px] text-sky-400/80">$ {item.shellEquivalent}</div>
            )}
            <pre className="whitespace-pre-wrap break-words text-[10px] leading-relaxed text-slate-300">
              {item.output}
            </pre>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleExecute(input);
        }}
        className="mt-2.5 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          data-testid="jedi-gui-terminal-input"
          placeholder="Wpisz polecenie CLI lub językiem naturalnym..."
          className="min-w-0 flex-1 rounded-lg border border-white/[0.08] bg-[#070a10] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-colors focus:border-amber-400/70"
        />
        <button
          type="submit"
          disabled={running || !input.trim()}
          data-testid="jedi-gui-terminal-submit"
          className="rounded-lg bg-amber-500 px-3.5 py-2 font-mono text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40"
        >
          {running ? 'Wykonuję...' : 'Wykonaj'}
        </button>
      </form>
    </section>
  );
});
