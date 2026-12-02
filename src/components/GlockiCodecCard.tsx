import { Check, Copy, Terminal } from 'lucide-react';
import { useState } from 'react';
import type { ExecCodeBlock, GlockiCubeCodec } from '../core/types';

interface GlockiCodecCardProps {
  codec: GlockiCubeCodec;
  onRecalculate?: (value: number) => void;
}

export function GlockiCodecCard({ codec, onRecalculate }: GlockiCodecCardProps) {
  const [inputVal, setInputVal] = useState(String(codec.value));

  const rows = [
    codec.encodings.NKB,
    codec.encodings.GRAY,
    codec.encodings.BCD,
    codec.encodings.XS3,
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(inputVal, 10);
    if (!Number.isNaN(parsed) && onRecalculate) {
      onRecalculate(Math.max(0, Math.min(999, parsed)));
    }
  };

  return (
    <div className="rounded-xl border border-cyan-500/30 bg-[#0b1220] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div>
          <div className="font-mono text-xs font-semibold text-cyan-300">{codec.panelId}</div>
          <div className="font-mono text-[11px] text-slate-400">{codec.headerSystem}</div>
        </div>
        {onRecalculate && (
          <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
            <label htmlFor="cube-input" className="sr-only">
              Wartość CUBE (0-999)
            </label>
            <input
              id="cube-input"
              type="number"
              min={0}
              max={999}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="w-16 rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-cyan-200 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/25"
            >
              Przelicz CUBE
            </button>
          </form>
        )}
      </div>

      <div className="mt-2 font-mono text-[11px] text-slate-400">{codec.operatorLine}</div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {rows.map((enc) => (
          <div key={enc.label} className="rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold" style={{ color: enc.hex }}>
                {enc.label}
              </span>
              <span className="truncate text-[10px] text-slate-500" title={enc.description}>
                {enc.description}
              </span>
            </div>
            <div className="mt-1 font-mono text-sm font-semibold tracking-wider" style={{ color: enc.hex }}>
              {enc.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ExecCodeBlockCard({ block }: { block: ExecCodeBlock }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div className="max-w-full overflow-hidden rounded-xl border border-slate-700/80 bg-[#060a13]">
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-800 bg-slate-900/90 px-3 py-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[11px] text-emerald-300">
          <Terminal className="h-3.5 w-3.5 shrink-0" />
          <span className="break-words">{block.title}</span>
          <span className="break-all text-slate-500">· {block.command}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Kopiuj kod z bloku ${block.command}`}
          className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-300 hover:border-slate-500 hover:text-white"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Skopiowano' : 'Kopiuj'}
        </button>
      </div>
      <pre className="max-w-full overflow-x-auto p-3 font-mono text-xs leading-relaxed text-slate-100">
        <code>{block.code}</code>
      </pre>
      <div className="border-t border-slate-800/80 bg-slate-950/80 px-3 py-1 font-mono text-[11px] text-emerald-400">
        ✔ {block.ok ? 'Wykonano pomyślnie' : 'Uwaga wykonania'} ({block.durationMs.toFixed(3)}ms)
      </div>
    </div>
  );
}
