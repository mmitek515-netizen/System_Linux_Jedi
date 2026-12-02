import { Play, Terminal } from 'lucide-react';
import { useState } from 'react';
import type { KernelExecResult } from '../core/types';
import { ExecCodeBlockCard } from './GlockiCodecCard';

interface TerminalShellViewProps {
  history: KernelExecResult[];
  busy: boolean;
  onExecute: (command: string) => Promise<void>;
}

const PRESET_COMMANDS = [
  'ifconfig',
  'kernel status',
  'support',
  'Raport z układu słonecznego',
  'google vpn',
  'py: 364 * 10',
  'uname -a',
  'node -v',
];

export function TerminalShellView({ history, busy, onExecute }: TerminalShellViewProps) {
  const [command, setCommand] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = command.trim();
    if (!trimmed || busy) return;
    setCommand('');
    await onExecute(trimmed);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-[#070b14] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <h2 className="font-display text-sm font-semibold text-white">
              Terminal Bezpośredni Linux_Jedi · Debian 12 Ring-0 (Hybryda SSH + MCP z Omega_1 · Tryb Bez Hamulców)
            </h2>
          </div>
          <span className="font-mono text-[11px] text-emerald-400">ROOT_UID_0 · UNRESTRICTED_OPERATIONS</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRESET_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              disabled={busy}
              onClick={() => onExecute(cmd)}
              className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-cyan-300 hover:border-cyan-500/50 hover:bg-slate-800 disabled:opacity-50"
            >
              ./jyn_os "{cmd}"
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-3 flex flex-wrap gap-2 sm:flex-nowrap">
          <label htmlFor="ring0-terminal-input" className="sr-only">
            Polecenie terminala JYN_OMEGA_OS
          </label>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 focus-within:border-cyan-400">
            <span className="shrink-0 font-mono text-xs font-bold text-emerald-400">root@linux-jedi:~#</span>
            <input
              id="ring0-terminal-input"
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="Wpisz polecenie, np. ifconfig, py: 364 * 10, uname -a, kernel status..."
              className="min-w-0 w-full bg-transparent font-mono text-base text-white placeholder:text-slate-600 focus:outline-none sm:text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={busy || !command.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 font-mono text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            Wykonaj
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {history.map((item, idx) => (
          <div key={`${item.command}-${idx}`} className="space-y-2.5 rounded-xl border border-slate-800 bg-[#0b101d] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <span className="text-cyan-300">$ ./jyn_os &quot;{item.command}&quot;</span>
              <span className="text-slate-400">
                [{item.intentCategory}] · {item.executionMs.toFixed(3)}ms
              </span>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-200">
              {item.output}
            </pre>
            {item.execBlock && <ExecCodeBlockCard block={item.execBlock} />}
          </div>
        ))}
      </div>
    </div>
  );
}
