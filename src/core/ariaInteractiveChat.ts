export interface AriaSlashCommand {
  id: string;
  command: string;
  label: string;
  description: string;
  insertText: string;
  category: 'flota' | 'aria' | 'narzedzia' | 'nawigacja';
}

export interface AriaQuickPrompt {
  id: string;
  label: string;
  prompt: string;
}

export interface MarkdownInlineToken {
  type: 'text' | 'bold' | 'code' | 'link';
  value: string;
  href?: string;
}

export type MarkdownBlock =
  | { type: 'code'; language: string; code: string }
  | { type: 'heading'; level: number; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'paragraph'; text: string };

export const ARIA_CHAT_REPO_INFO = {
  repo: 'assistant-ui/assistant-ui',
  url: 'https://github.com/assistant-ui/assistant-ui',
  license: 'MIT',
  architecture: 'Composable React Thread · Composer · ActionBar · ToolFallback · Markdown',
  integratedBy: 'Aria AI (ARIA-OMEGA-CORE)',
} as const;

export const ARIA_SLASH_COMMANDS: AriaSlashCommand[] = [
  {
    id: 'cmd-status',
    command: '/status',
    label: 'Status Floty & Misji (Live)',
    description: 'Pokaż aktualną liczbę statków online, aktywnych misji i mocy MW',
    insertText: 'Status systemu Ring-0 i wszystkich modułów',
    category: 'flota',
  },
  {
    id: 'cmd-activate',
    command: '/aktywuj',
    label: 'Aktywuj Okręt OMEGA-2',
    description: 'Podłącz odizolowany okręt OMEGA-2 do sieci Ring-0 i uruchom jego misję',
    insertText: 'Aktywuj statek OMEGA-2 i zsynchronizuj misję w rejestrze floty',
    category: 'flota',
  },
  {
    id: 'cmd-mcp',
    command: '/mcp',
    label: 'Telemetria Mostka MCP (/mcp/omega_1)',
    description: 'Wyświetl aktywne narzędzia podłączone przez mostek /mcp/omega_1',
    insertText: '/mcp omega1_telemetry',
    category: 'narzedzia',
  },
  {
    id: 'cmd-mat97',
    command: '/mat97',
    label: 'Koprocesor Matematyka_97',
    description: 'Uruchom silnik obliczeniowy Matematyka_97 w jądrze Ring-0',
    insertText: 'rozwiąż (4800 * 218) / 960',
    category: 'narzedzia',
  },
  {
    id: 'cmd-evolve',
    command: '/ewolucja',
    label: 'Integracja Locally Uncensored v3.1.5',
    description: 'Sprawdź status mostka PurpleDoubleD/locally-uncensored v3.1.5 i Watchers',
    insertText: 'Pokaż integrację PurpleDoubleD/locally-uncensored v3.1.5 z magistralą Ring-0',
    category: 'aria',
  },
  {
    id: 'cmd-bridge',
    command: '/mostek',
    label: 'Status Mostka OMEGA-1',
    description: 'Sprawdź połączenie SSH+MCP z flagowcem OMEGA-1',
    insertText: '/mcp bridge_all_status',
    category: 'nawigacja',
  },
  {
    id: 'cmd-fleet',
    command: '/flota',
    label: 'Rejestr Floty 218/218',
    description: 'Zrzut rejestru /proc/omega_fleet_registry dla 218 jednostek',
    insertText: 'cat /proc/omega_fleet_registry',
    category: 'nawigacja',
  },
  {
    id: 'cmd-root',
    command: '/root',
    label: 'Polecenie Ring-0 Kernel',
    description: 'Wykonaj bezpośrednią komendę systemową (np. uname -a)',
    insertText: 'uname -a',
    category: 'narzedzia',
  },
];

export const ARIA_QUICK_PROMPTS: AriaQuickPrompt[] = [
  {
    id: 'qp-status',
    label: 'Status statków i misji',
    prompt: 'Aria pokaż aktualną liczbę statków online, aktywnych misji i moc reaktorów',
  },
  {
    id: 'qp-mcp',
    label: 'Sprawdź narzędzia MCP',
    prompt: 'Aria sprawdź połączenie i listę 18 narzędzi MCP',
  },
  {
    id: 'qp-mat97',
    label: 'Oblicz Matematyka_97',
    prompt: 'Aria policz wskaźnik Matematyka_97 dla poziomu 80%',
  },
  {
    id: 'qp-mostek',
    label: 'Przejdź na Mostek',
    prompt: 'Aria przełącz widok na Mostek',
  },
];

export function buildContextualQuickPrompts(params: {
  agentCount: number;
  subagentEnabled: boolean;
  lastChartKind?: string;
  lastMessageText?: string;
  turnCount: number;
}): AriaQuickPrompt[] {
  const pool: AriaQuickPrompt[] = [
    {
      id: 'qp-ctx-res',
      label: 'Wykres Zasobów CPU/RAM',
      prompt: 'Pokaż aktualne statystyki i wykres zasobów CPU oraz RAM hosta',
    },
    {
      id: 'qp-ctx-agents',
      label: `Agenci AI (${params.agentCount})`,
      prompt: 'Pokaż wykres i status wszystkich agentów AI oraz subagenta Linux_Jedi',
    },
    {
      id: 'qp-ctx-term',
      label: 'Wykres Terminala ROOT',
      prompt: 'Pokaż wykres aktywności Terminala ROOT i ostatnie polecenia',
    },
    {
      id: 'qp-ctx-modules',
      label: 'Zdrowie Modułów',
      prompt: 'Pokaż wykres modułów według kategorii',
    },
    {
      id: 'qp-ctx-fleet',
      label: 'Wykres Mocy Floty',
      prompt: 'Pokaż wykres mocy reaktorów całej floty',
    },
    {
      id: 'qp-ctx-delta9',
      label: 'Tabele Delta-9',
      prompt: 'Pokaż wykres tablic i spójność Projektu Delta-9',
    },
    {
      id: 'qp-ctx-github',
      label: 'Status GitHub',
      prompt: 'Sprawdź status repozytorium GitHub i ostatnie commity',
    },
    {
      id: 'qp-ctx-subagent',
      label: params.subagentEnabled ? 'Diagnostyka Subagenta' : 'Aktywuj Subagenta',
      prompt: params.subagentEnabled
        ? 'Wykonaj szybką diagnostykę subagenta System Linux_Jedi i węzła 10.240.0.101'
        : 'Włącz subagenta System Linux_Jedi i podaj status połączenia',
    },
  ];

  // Filter out the chart type just shown in the immediately preceding message so buttons stay fresh
  const filtered = pool.filter((item) => {
    if (params.lastChartKind === 'system_resources' && item.id === 'qp-ctx-res') return false;
    if (params.lastChartKind === 'ai_agents' && item.id === 'qp-ctx-agents') return false;
    if (params.lastChartKind === 'terminal_activity' && item.id === 'qp-ctx-term') return false;
    if (params.lastChartKind === 'modules_health' && item.id === 'qp-ctx-modules') return false;
    if (params.lastChartKind === 'reactor_power' && item.id === 'qp-ctx-fleet') return false;
    if (params.lastChartKind === 'delta9_tables' && item.id === 'qp-ctx-delta9') return false;
    return true;
  });

  const offset = Math.abs(params.turnCount) % filtered.length;
  const rotated = [...filtered.slice(offset), ...filtered.slice(0, offset)];
  return rotated.slice(0, 4);
}

/**
 * Returns matching slash commands whenever the composer starts with `/`.
 */
export function filterSlashCommands(draft: string): AriaSlashCommand[] {
  const trimmedStart = draft.trimStart();
  if (!trimmedStart.startsWith('/')) return [];
  const token = trimmedStart.split(/\s+/)[0].toLowerCase();
  if (token === '/') return ARIA_SLASH_COMMANDS;
  return ARIA_SLASH_COMMANDS.filter(
    (item) =>
      item.command.toLowerCase().startsWith(token) ||
      item.label.toLowerCase().startsWith(token.slice(1))
  );
}

/**
 * Pure, safe inline markdown tokenizer supporting **bold**, `inline code`,
 * `[label](https://...)` links, and bare `https://...` URLs.
 */
export function tokenizeInlineMarkdown(text: string): MarkdownInlineToken[] {
  const tokens: MarkdownInlineToken[] = [];
  const regex = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>()]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) });
    } else if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('[')) {
      const linkMatch = raw.match(/^\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        tokens.push({ type: 'link', value: linkMatch[1], href: linkMatch[2] });
      } else {
        tokens.push({ type: 'text', value: raw });
      }
    } else if (/^https?:\/\//i.test(raw)) {
      const cleanedUrl = raw.replace(/[.,;:!?]+$/, '');
      const trailing = raw.slice(cleanedUrl.length);
      tokens.push({ type: 'link', value: cleanedUrl, href: cleanedUrl });
      if (trailing) {
        tokens.push({ type: 'text', value: trailing });
      }
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens.length > 0 ? tokens : [{ type: 'text', value: text }];
}

/**
 * Pure block-level Markdown parser modeled after assistant-ui's MarkdownText primitive.
 * Parses fenced code blocks, headings, lists, blockquotes, and paragraphs without HTML injection.
 */
export function parseMarkdownBlocks(rawText: string): MarkdownBlock[] {
  const text = (rawText || '').replace(/\r\n/g, '\n');
  if (!text.trim()) return [];

  const blocks: MarkdownBlock[] = [];
  const lines = text.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block ```lang
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim() || 'text';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i += 1;
      }
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      continue;
    }

    // Heading (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i += 1;
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push({ type: 'quote', text: quoteLines.join('\n') });
      continue;
    }

    // Bullet or numbered list (-, *, •, 1.)
    if (/^(?:[-*•]|\d+\.)\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^(?:[-*•]|\d+\.)\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^(?:[-*•]|\d+\.)\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    // Regular paragraph (group contiguous non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^#{1,3}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('> ') &&
      !/^(?:[-*•]|\d+\.)\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join('\n') });
  }

  return blocks;
}
