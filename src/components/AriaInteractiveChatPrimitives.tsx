import { memo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  Pencil,
  RefreshCw,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ARIA_CHAT_REPO_INFO,
  parseMarkdownBlocks,
  tokenizeInlineMarkdown,
} from '../core/ariaInteractiveChat';

/**
 * Clean, unboxed source attribution strip for the integrated assistant-ui/assistant-ui
 * interactive AI chat architecture.
 */
export const AriaInteractiveRepoHeader = memo(function AriaInteractiveRepoHeader() {
  return (
    <div
      data-testid="aria-interactive-chat-repo-bar"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/60 px-3.5 py-2 text-[11px] text-slate-400"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-slate-200">Interaktywny Czat AI</span>
        <span aria-hidden="true">·</span>
        <a
          href={ARIA_CHAT_REPO_INFO.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono text-cyan-300 underline decoration-cyan-500/40 underline-offset-2 transition-colors hover:text-cyan-200"
        >
          {ARIA_CHAT_REPO_INFO.repo}
          <ExternalLink className="h-3 w-3" />
        </a>
        <span aria-hidden="true" className="hidden sm:inline">
          ·
        </span>
        <span className="hidden text-slate-400 sm:inline">
          Komendy `/` · Markdown &amp; Kod · ActionBar · Tool Cards
        </span>
      </div>
      <span className="font-mono text-[10px] text-emerald-400">Zero-Lag Thread</span>
    </div>
  );
});

const InlineMarkdownText = memo(function InlineMarkdownText({ text }: { text: string }) {
  const tokens = tokenizeInlineMarkdown(text);
  return (
    <>
      {tokens.map((tok, idx) => {
        if (tok.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-white">
              {tok.value}
            </strong>
          );
        }
        if (tok.type === 'code') {
          return (
            <code
              key={idx}
              className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[12px] text-cyan-200"
            >
              {tok.value}
            </code>
          );
        }
        if (tok.type === 'link' && tok.href) {
          return (
            <a
              key={idx}
              href={tok.href}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all font-mono text-[12px] text-cyan-300 underline decoration-cyan-500/50 underline-offset-2 transition-colors hover:text-cyan-200"
            >
              {tok.value}
            </a>
          );
        }
        return <span key={idx}>{tok.value}</span>;
      })}
    </>
  );
});

const CopyableCodeBlock = memo(function CopyableCodeBlock({
  language,
  code,
}: {
  language: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div className="my-2 overflow-hidden rounded-lg border border-slate-800 bg-[#050811]">
      <div className="flex items-center justify-between border-b border-slate-800/90 bg-slate-900/70 px-3 py-1.5 font-mono text-[11px] text-slate-400">
        <span>{language}</span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label="Kopiuj blok kodu"
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-300">Skopiowano</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Kopiuj kod</span>
            </>
          )}
        </button>
      </div>
      <pre
        className={`p-3 font-mono text-xs leading-relaxed text-slate-200 ${
          language === 'text' || language === 'plain' || language === 'markdown'
            ? 'whitespace-pre-wrap break-words'
            : 'overflow-x-auto'
        }`}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
});

/**
 * assistant-ui style MarkdownText renderer supporting code blocks with copy,
 * headings, lists, blockquotes, and inline bold/code safely.
 */
export const AriaMarkdownMessage = memo(function AriaMarkdownMessage({
  text,
}: {
  text: string;
}) {
  const blocks = parseMarkdownBlocks(text);
  if (blocks.length === 0) return null;

  return (
    <div className="space-y-2 text-[13.5px] leading-relaxed text-slate-100">
      {blocks.map((block, idx) => {
        if (block.type === 'code') {
          return <CopyableCodeBlock key={idx} language={block.language} code={block.code} />;
        }
        if (block.type === 'heading') {
          return (
            <h4
              key={idx}
              className={`font-semibold text-white ${
                block.level === 1 ? 'text-base' : block.level === 2 ? 'text-[15px]' : 'text-sm'
              }`}
            >
              <InlineMarkdownText text={block.text} />
            </h4>
          );
        }
        if (block.type === 'quote') {
          return (
            <blockquote
              key={idx}
              className="rounded-lg border border-slate-700/80 bg-slate-900/60 px-3 py-2 text-xs text-slate-300"
            >
              <InlineMarkdownText text={block.text} />
            </blockquote>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={idx} className="space-y-1 pl-4 text-[13px] text-slate-200">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="list-disc marker:text-cyan-400">
                  <InlineMarkdownText text={item} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-wrap break-words">
            <InlineMarkdownText text={block.text} />
          </p>
        );
      })}
    </div>
  );
});

interface AriaMessageActionBarProps {
  messageId: string;
  text: string;
  isOperator: boolean;
  busy: boolean;
  onRegenerate?: () => void;
  onEditPrompt?: (text: string) => void;
}

/**
 * assistant-ui ActionBarPrimitive equivalent: Copy, Regenerate, Edit & Re-run, and TTS Readout.
 */
export const AriaMessageActionBar = memo(function AriaMessageActionBar({
  messageId,
  text,
  isOperator,
  busy,
  onRegenerate,
  onEditPrompt,
}: AriaMessageActionBarProps) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy via textarea if clipboard permission is denied
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        // Ignore
      }
    }
  };

  const handleSpeakToggle = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 600));
    utterance.lang = 'pl-PL';
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      data-testid={`message-action-bar-${messageId}`}
      className="flex flex-wrap items-center gap-1 pt-1 text-[11px] text-slate-400"
    >
      <button
        type="button"
        data-testid={`btn-copy-msg-${messageId}`}
        onClick={() => void handleCopy()}
        aria-label="Kopiuj wiadomość"
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-slate-400 transition-colors hover:bg-slate-800/80 hover:text-white"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-emerald-400" />
            <span className="text-emerald-300">Skopiowano</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            <span>Kopiuj</span>
          </>
        )}
      </button>

      {!isOperator && onRegenerate && (
        <button
          type="button"
          disabled={busy}
          data-testid={`btn-regen-msg-${messageId}`}
          onClick={onRegenerate}
          aria-label="Wygeneruj odpowiedź ponownie"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-slate-400 transition-colors hover:bg-slate-800/80 hover:text-cyan-200 disabled:opacity-40"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Ponów</span>
        </button>
      )}

      {isOperator && onEditPrompt && (
        <button
          type="button"
          disabled={busy}
          data-testid={`btn-edit-msg-${messageId}`}
          onClick={() => onEditPrompt(text)}
          aria-label="Edytuj i wyślij ponownie"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-slate-400 transition-colors hover:bg-slate-800/80 hover:text-amber-200 disabled:opacity-40"
        >
          <Pencil className="h-3 w-3" />
          <span>Edytuj</span>
        </button>
      )}

      {!isOperator && typeof window !== 'undefined' && 'speechSynthesis' in window && (
        <button
          type="button"
          onClick={handleSpeakToggle}
          aria-label={speaking ? 'Zatrzymaj czytanie' : 'Odsłuchaj odpowiedź'}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-slate-400 transition-colors hover:bg-slate-800/80 hover:text-white"
        >
          {speaking ? <VolumeX className="h-3 w-3 text-amber-300" /> : <Volume2 className="h-3 w-3" />}
          <span>{speaking ? 'Stop' : 'Czytaj'}</span>
        </button>
      )}
    </div>
  );
});

/**
 * assistant-ui ToolFallback equivalent: collapsible structured panel for Aria tool calls & Ring-0 sync actions.
 */
export const AriaToolCallCollapsible = memo(function AriaToolCallCollapsible({
  actions,
  execCommand,
  execOutput,
  agentLabel,
}: {
  actions?: string[];
  execCommand?: string;
  execOutput?: string;
  agentLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const count = (actions?.length || 0) + (execCommand ? 1 : 0);
  if (count === 0) return null;
  const resolvedLabel = agentLabel?.trim() || 'System Linux_JEDI';

  return (
    <div
      data-testid="aria-tool-call-card"
      className="rounded-lg border border-slate-800 bg-slate-950/75 text-xs"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-slate-300 transition-colors hover:bg-slate-900/70"
      >
        <span className="inline-flex items-center gap-2 font-mono text-[11px]">
          <Terminal className="h-3.5 w-3.5 text-cyan-400" />
          <span className="font-semibold text-slate-200">
            Wykonane narzędzia {resolvedLabel} ({count})
          </span>
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
          Zsynchronizowano
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </span>
      </button>
      {open && (
        <div className="space-y-2 border-t border-slate-800/90 px-3 py-2.5 font-mono text-[11px] text-slate-300">
          {actions && actions.length > 0 && (
            <ul className="space-y-1 text-emerald-300">
              {actions.map((act, idx) => (
                <li key={idx}>• {act}</li>
              ))}
            </ul>
          )}
          {execCommand && (
            <div className="rounded bg-black/50 p-2 text-slate-200">
              <div className="text-cyan-300">$ {execCommand}</div>
              {execOutput && (
                <pre className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap text-[10.5px] text-slate-300">
                  {execOutput}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
});
