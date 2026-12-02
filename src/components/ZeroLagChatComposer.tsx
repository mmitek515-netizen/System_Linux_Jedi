import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  Command,
  Globe,
  Image as ImageIcon,
  Loader2,
  Mic,
  MicOff,
  Paperclip,
  Send,
} from 'lucide-react';
import {
  ARIA_QUICK_PROMPTS,
  filterSlashCommands,
  type AriaQuickPrompt,
  type AriaSlashCommand,
} from '../core/ariaInteractiveChat';

interface IsolatedChatComposerProps {
  busy: boolean;
  uploadingFiles: boolean;
  hasPendingAttachments: boolean;
  drawerMode: 'none' | 'visual' | 'web_image';
  placeholder: string;
  quickPrompts?: AriaQuickPrompt[];
  externalDraftRequest?: { text: string; nonce: number } | null;
  onOpenFilePicker: () => void;
  onToggleVisualDrawer: () => void;
  onToggleWebImageDrawer: () => void;
  onSubmitDraft: (draftText: string) => Promise<void>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

/**
 * Isolated zero-lag interactive chat composer modeled on assistant-ui/assistant-ui ComposerPrimitive.
 * Local keystrokes NEVER re-render ChatCockpitView (<1ms/keystroke) and include:
 * - Multiline Shift+Enter auto-growing input (Enter submits)
 * - Live `/` Slash Command Autocomplete Palette (↑/↓/Tab/Enter)
 * - 1-click Quick Prompt starters
 * - Optional browser Voice Dictation (Web Speech API)
 */
export const IsolatedChatComposer = memo(function IsolatedChatComposer({
  busy,
  uploadingFiles,
  hasPendingAttachments,
  drawerMode,
  placeholder,
  quickPrompts,
  externalDraftRequest,
  onOpenFilePicker,
  onToggleVisualDrawer,
  onToggleWebImageDrawer,
  onSubmitDraft,
}: IsolatedChatComposerProps) {
  const [draft, setDraft] = useState('');
  const [selectedSlashIdx, setSelectedSlashIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (externalDraftRequest?.text) {
      setDraft(externalDraftRequest.text);
      window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 20);
    }
  }, [externalDraftRequest]);

  // Auto-grow textarea cleanly up to 140px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(140, Math.max(44, el.scrollHeight))}px`;
  }, [draft]);

  const slashMatches = useMemo(() => filterSlashCommands(draft), [draft]);
  const slashMenuOpen = slashMatches.length > 0 && !draft.includes(' ');

  useEffect(() => {
    setSelectedSlashIdx(0);
  }, [slashMatches.length]);

  const applySlashCommand = (cmd: AriaSlashCommand) => {
    setDraft(cmd.insertText);
    textareaRef.current?.focus();
  };

  const submitCurrentDraft = async () => {
    const trimmed = draft.trim();
    if ((!trimmed && !hasPendingAttachments) || busy || uploadingFiles) return;
    setDraft('');
    await onSubmitDraft(trimmed);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitCurrentDraft();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (slashMenuOpen) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedSlashIdx((prev) => (prev + 1) % slashMatches.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedSlashIdx((prev) => (prev - 1 + slashMatches.length) % slashMatches.length);
        return;
      }
      if (e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey)) {
        e.preventDefault();
        const chosen = slashMatches[selectedSlashIdx] || slashMatches[0];
        if (chosen) applySlashCommand(chosen);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setDraft('');
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitCurrentDraft();
    }
  };

  const handleToggleVoice = () => {
    if (typeof window === 'undefined') return;
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) return;

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new Rec();
    rec.lang = 'pl-PL';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setDraft((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .webkitSpeechRecognition
    );

  return (
    <div className="relative space-y-2">
      {/* Slash Command Autocomplete Popup (assistant-ui Command Primitive) */}
      {slashMenuOpen && (
        <div
          data-testid="aria-slash-command-menu"
          role="listbox"
          aria-label="Komendy interaktywne Aria"
          className="absolute bottom-full left-0 right-0 z-30 mb-2 overflow-hidden rounded-xl border border-cyan-500/35 bg-[#080e1d] shadow-2xl shadow-black/70"
        >
          <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 font-mono text-[10px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-cyan-300">
              <Command className="h-3 w-3" />
              Komendy Szybkie Aria (assistant-ui)
            </span>
            <span>↑↓ Nawigacja · Tab/Enter Wybierz · Esc Zamknij</span>
          </div>
          <div className="max-h-56 divide-y divide-slate-800/60 overflow-y-auto">
            {slashMatches.map((cmd, idx) => (
              <button
                key={cmd.id}
                type="button"
                role="option"
                aria-selected={idx === selectedSlashIdx}
                data-testid={`slash-option-${cmd.id}`}
                onClick={() => applySlashCommand(cmd)}
                className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors ${
                  idx === selectedSlashIdx
                    ? 'bg-cyan-500/15 text-white'
                    : 'text-slate-300 hover:bg-slate-900'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-cyan-300">{cmd.command}</span>
                    <span className="font-medium text-slate-100">{cmd.label}</span>
                  </div>
                  <p className="truncate text-[11px] text-slate-400">{cmd.description}</p>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-slate-500">{cmd.category}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Compact Quick Prompt Starters (1-click Aria actions) */}
      <div
        data-testid="aria-quick-prompts-bar"
        className="flex flex-wrap items-center gap-1.5 text-[11px]"
      >
        <button
          type="button"
          onClick={() => {
            setDraft('/');
            textareaRef.current?.focus();
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-cyan-200 transition-colors hover:bg-cyan-500/20"
        >
          <Command className="h-3 w-3" />/ Komendy
        </button>
        {(quickPrompts && quickPrompts.length > 0 ? quickPrompts : ARIA_QUICK_PROMPTS).map((qp) => (
          <button
            key={qp.id}
            type="button"
            disabled={busy}
            data-testid={`quick-prompt-${qp.id}`}
            onClick={() => void onSubmitDraft(qp.prompt)}
            className="rounded-lg border border-slate-800 bg-slate-900/75 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-white disabled:opacity-45"
          >
            {qp.label}
          </button>
        ))}
      </div>

      {/* Main assistant-ui Style Full-Width Composer Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-700/90 bg-slate-900/95 p-2.5 transition-colors focus-within:border-cyan-400/80"
      >
        <label htmlFor="jyn-chat-input" className="sr-only">
          {placeholder}
        </label>
        <textarea
          ref={textareaRef}
          id="jyn-chat-input"
          data-testid="jyn-chat-input"
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`${placeholder} · Wpisz / dla komend · Shift+Enter nowa linia`}
          autoComplete="off"
          className="min-h-[48px] max-h-[160px] w-full resize-none bg-transparent px-1.5 py-1 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:outline-none"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/90 pt-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={busy || uploadingFiles}
              data-testid="btn-attach-file"
              onClick={onOpenFilePicker}
              title="Załącz plik lub obraz z dysku (PNG, JPG, SVG, JSON, MD, TXT, CSV, PDF)"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 text-xs font-medium text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
            >
              <Paperclip className="h-3.5 w-3.5" />
              <span>{uploadingFiles ? 'Wysyłanie...' : 'Plik'}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-open-visual-drawer"
              onClick={onToggleVisualDrawer}
              title="Wygeneruj grafikę wektorową na czacie"
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                drawerMode === 'visual'
                  ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                  : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Grafika</span>
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid="btn-open-proxy-vision-drawer"
              onClick={onToggleWebImageDrawer}
              title="Udostępnij obraz z internetu przez bramkę Proxy-Vision AI"
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                drawerMode === 'web_image'
                  ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                  : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-200'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>URL</span>
            </button>
            {speechSupported && (
              <button
                type="button"
                onClick={handleToggleVoice}
                aria-label={listening ? 'Zatrzymaj dyktowanie głosowe' : 'Dyktowanie głosowe'}
                title={listening ? 'Zatrzymaj dyktowanie' : 'Dyktowanie głosowe (PL)'}
                className={`inline-flex h-8 items-center justify-center rounded-lg border px-2 transition-colors ${
                  listening
                    ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                    : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-cyan-500/50 hover:text-white'
                }`}
              >
                {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-[10px] text-slate-500 md:inline">
              Enter wyślij · Shift+Enter linia
            </span>
            <button
              type="submit"
              disabled={busy || uploadingFiles || (!draft.trim() && !hasPendingAttachments)}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/20 px-4 text-xs font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/30 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {busy ? 'Przetwarzanie...' : 'Wyślij'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
});

interface AiThinkingProgressBannerProps {
  busy: boolean;
  responderLabel: string;
}

/**
 * Isolated 250ms timer so busy progress updates NEVER re-render ChatCockpitView or stall typing.
 */
export const AiThinkingProgressBanner = memo(function AiThinkingProgressBanner({
  busy,
  responderLabel,
}: AiThinkingProgressBannerProps) {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!busy) {
      setElapsedMs(0);
      return undefined;
    }
    const startedAt = Date.now();
    setElapsedMs(120);
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 250);
    return () => window.clearInterval(id);
  }, [busy]);

  if (!busy) return null;

  const pct = Math.min(94, Math.max(12, Math.round((elapsedMs / 4500) * 84 + 12)));
  return (
    <div
      data-testid="ai-thinking-progress"
      className="mx-auto max-w-3xl rounded-xl border border-cyan-500/30 bg-cyan-950/25 px-3.5 py-2.5 text-xs text-cyan-100"
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
        <span className="inline-flex items-center gap-2 font-semibold text-cyan-200">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
          {responderLabel} przetwarza odpowiedź...
        </span>
        <span className="tabular-nums text-cyan-300">
          {(elapsedMs / 1000).toFixed(1)}s · {pct}%
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-cyan-400 transition-all duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
});
