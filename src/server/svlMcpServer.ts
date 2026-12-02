// Serwer MCP całego systemu SVL Python OS (/mcp/svl) — dla klientów MCP i agentów SVL.
// Narzędzia korzystają z tych samych endpointów co interfejs aplikacji
// (wywołania przez loopback z tokenem operatora), więc działają identycznie jak przyciski w GUI.

import fs from 'node:fs/promises';
import path from 'node:path';
import { Server as McpServer } from '@modelcontextprotocol/sdk/server/index.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

export interface SvlMcpContext {
  baseUrl: string; // np. http://127.0.0.1:3000
  operatorToken: string;
  logDir: string;
  universalMcpUrl?: string; // np. http://127.0.0.1:3334/mcp
  universalMcpToken?: string;
}

const AGENTS = ['Jyn', 'SI_Sphere', 'JEDI_Omni_OS'] as const;
const CHANNELS: Record<string, string> = {
  wszyscy: 'conv-rodzina-mitek-wszyscy',
  jyn: 'conv-ai-jyn-20261125',
  si_sphere: 'conv-ai-si-sphere-20261125',
  jedi: 'conv-jedi-omni-os',
};
const LOG_FILES: Record<string, string> = {
  system: 'system_wszystko.txt',
  gateway: 'backend_gateway.txt',
  python: 'backend_python.txt',
  gui: 'gui_zdarzenia.txt',
};
const TERMINALS = ['linux', 'python', 'github', 'agents'];

const str = (v: unknown, max = 4000) => String(v ?? '').slice(0, max);

async function call(ctx: SvlMcpContext, method: 'GET' | 'POST', apiPath: string, body?: unknown, timeoutMs = 60000) {
  const res = await fetch(`${ctx.baseUrl}${apiPath}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-SVL-Operator-Token': ctx.operatorToken,
      'X-SVL-Origin': 'mcp-svl',
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  let data: any = text;
  try {
    data = JSON.parse(text);
  } catch {
    // odpowiedź tekstowa
  }
  if (!res.ok || (data && typeof data === 'object' && data.ok === false)) {
    const err = (data && typeof data === 'object' && (data.error || data.summary)) || `HTTP ${res.status}`;
    throw new Error(String(err).slice(0, 600));
  }
  return data;
}

const asText = (value: unknown) => ({
  content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value, null, 2).slice(0, 60000) }],
});

const TOOLS = [
  {
    name: 'svl_status',
    description: 'Stan systemu SVL: jądro Python, Ollama i modele, moduły, rewizja synchronizacji, GitHub (Rush47/SVL_Core).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'svl_mcp_hub_status',
    description: 'Stan Universal MCP Hub i dostępu bez stałego IP (tunel Cloudflare / Tailscale / ngrok / ssh-reverse, wykryte adresy mesh, wszystkie punkty MCP i usługi).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'svl_ollama_router',
    description: 'Stan routera Ollama (lokalna + opcjonalna zdalna), lista modeli i aktywne routowanie.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'svl_services_overview',
    description: 'Przekrojowy stan wszystkich skonfigurowanych usług systemu SVL (brama, jądro Python, Ollama, ComfyUI, MCP, tunel zero-IP).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'svl_chat',
    description:
      'Wysyła wiadomość lub polecenie do Jyn, SI_Sphere lub JEDI_Omni_OS (ROOT) przez maszynę wirtualną JEDI Omni-OS v12 w czacie SVL i zwraca odpowiedź. ' +
      'Wiadomość i odpowiedź są zapisane w kanale (widoczne w aplikacji, podpisane „SVL MCP”). ' +
      'Obsługuje też polecenia czatu, np. "/jedi status", "/status", "/moduly", "/github status", "/gh pr list".',
    inputSchema: {
      type: 'object',
      properties: {
        message: { type: 'string', minLength: 1, maxLength: 8000 },
        agent: { type: 'string', enum: [...AGENTS], description: 'Domyślnie Jyn.' },
        channel: { type: 'string', enum: Object.keys(CHANNELS), description: 'jyn | si_sphere | jedi | wszyscy (domyślnie kanał agenta).' },
      },
      required: ['message'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false },
  },
  {
    name: 'svl_conversation',
    description: 'Ostatnie wiadomości z kanału czatu (jyn / si_sphere / jedi / wszyscy), w tym powiadomienia Jyn.',
    inputSchema: {
      type: 'object',
      properties: {
        channel: { type: 'string', enum: Object.keys(CHANNELS) },
        limit: { type: 'number', minimum: 1, maximum: 100 },
      },
      required: ['channel'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'svl_terminal',
    description:
      'Wykonuje polecenie w terminalu SVL (te same terminale co w aplikacji): linux (powłoka ROOT hosta), python (REPL z jądrem), ' +
      'github (gh / status / synchronizuj), agents. Wynik zapisuje się w historii terminala.',
    inputSchema: {
      type: 'object',
      properties: {
        terminal: { type: 'string', enum: TERMINALS },
        command: { type: 'string', minLength: 1, maxLength: 4000 },
      },
      required: ['terminal', 'command'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'svl_infrastructure_registry',
    description:
      'Odczytuje lub aktualizuje przez MCP dokładną liczbę i lokalizacje placówek, statków i infrastruktury SVL, ' +
      'aktywne misje, badania naukowe oraz stan modułów botanicznych w poszczególnych obiektach.',
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['overview', 'sync_mcp', 'upsert_asset', 'upsert_mission', 'upsert_research', 'update_botany', 'order_upgrade'],
        },
        payload: {
          type: 'object',
          description: 'Dane obiektu do zapisania lub zaktualizowania (placówka/statek/infrastruktura, misja, badanie, botanika).',
        },
      },
      required: ['action'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false },
  },
  {
    name: 'svl_logs',
    description: 'Ostatnie wpisy z logów systemu (katalog logi/): system, gateway, python, gui. Opcjonalny filtr tekstu i poziomu.',
    inputSchema: {
      type: 'object',
      properties: {
        file: { type: 'string', enum: Object.keys(LOG_FILES) },
        lines: { type: 'number', minimum: 1, maximum: 500 },
        contains: { type: 'string', maxLength: 200, description: 'np. ai_chat, github, ship_monitor' },
        level: { type: 'string', enum: ['INFO', 'WARN', 'ERROR'], description: 'Minimalny poziom.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'svl_memory_search',
    description: 'Wyszukuje w pamięci długotrwałej agenta (SQLite + hiperprzestrzeń 128D).',
    inputSchema: {
      type: 'object',
      properties: {
        agent: { type: 'string', enum: [...AGENTS] },
        query: { type: 'string', maxLength: 500 },
        limit: { type: 'number', minimum: 1, maximum: 50 },
      },
      required: ['agent', 'query'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'svl_memory_add',
    description: 'Zapisuje fakt / preferencję / decyzję w pamięci długotrwałej agenta.',
    inputSchema: {
      type: 'object',
      properties: {
        agent: { type: 'string', enum: [...AGENTS] },
        content: { type: 'string', minLength: 1, maxLength: 2000 },
        kind: { type: 'string', enum: ['fact', 'preference', 'decision', 'task'] },
      },
      required: ['agent', 'content'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false },
  },
  {
    name: 'svl_github',
    description:
      'GitHub Rush47/SVL_Core: synchronizacja obustronna katalogu projektu (status | pull | push | sync) albo polecenie gh (pole gh, np. "pr list"). ' +
      'Tylko to repozytorium; token z .env serwera.',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['status', 'pull', 'push', 'sync'] },
        gh: { type: 'string', maxLength: 2000, description: 'Argumenty gh (zamiast action).' },
        message: { type: 'string', maxLength: 200, description: 'Opis commitu dla push/sync.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'svl_notify',
    description: 'Publikuje powiadomienie od Jyn na kanale „Rodzina Mitek (wszyscy)”.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 200 },
        message: { type: 'string', maxLength: 3000 },
        severity: { type: 'string', enum: ['INFO', 'WARN', 'ALERT'] },
      },
      required: ['title'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false },
  },
  {
    name: 'svl_antivirus_scan',
    description: 'Uruchamia skan antywirusowy SVL-365 (pliki + baza); wynik publikuje Jyn na kanale „wszyscy”.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'svl_report',
    description: 'Generuje pełny raport SVL_System (host, moduły, pamięć); publikuje go Jyn na kanale „wszyscy”.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: false },
  },
];

export const SVL_MCP_TOOL_COUNT = TOOLS.length;

const LEVEL_RANK: Record<string, number> = { INFO: 0, WARN: 1, ERROR: 2 };

export async function readLogTail(
  logDir: string,
  file = 'system',
  lines = 80,
  contains = '',
  level = '',
): Promise<string> {
  const name = LOG_FILES[file] || LOG_FILES.system;
  const full = path.join(logDir, name);
  let content = '';
  try {
    const stat = await fs.stat(full);
    const handle = await fs.open(full, 'r');
    try {
      const size = Math.min(stat.size, 2 * 1024 * 1024); // ostatnie 2 MB
      const buf = Buffer.alloc(size);
      await handle.read(buf, 0, size, stat.size - size);
      content = buf.toString('utf8');
    } finally {
      await handle.close();
    }
  } catch {
    return `Brak pliku logów ${name}.`;
  }
  const minRank = LEVEL_RANK[String(level).toUpperCase()] ?? -1;
  const needle = String(contains || '').toLowerCase();
  const rows = content.split('\n').filter((row) => {
    if (!row.startsWith('[')) return false;
    if (needle && !row.toLowerCase().includes(needle)) return false;
    if (minRank >= 0) {
      const m = /\]\s\[(INFO|WARN|ERROR|DEBUG)\]/.exec(row);
      if (!m || (LEVEL_RANK[m[1]] ?? 0) < minRank) return false;
    }
    return true;
  });
  return rows.slice(-Math.max(1, Math.min(500, Number(lines) || 80))).join('\n') || '(brak pasujących wpisów)';
}

export function createSvlMcpServer(ctx: SvlMcpContext): McpServer {
  const server = new McpServer(
    { name: 'svl-core', version: '2.0.0' },
    {
      capabilities: { tools: {}, resources: {} },
      instructions:
        'SVL Python OS (Rush47/SVL_Core): czat z AI Jyn / SI_Sphere / JEDI_Omni_OS (ROOT) przetwarzanym przez VM JEDI Omni-OS v12, ' +
        'terminale ROOT, Ollama, tunel Zero-IP/Mesh, logi, pamięć 128D, GitHub. ' +
        'Wiadomości wysłane przez svl_chat są widoczne w aplikacji jako „SVL MCP”.',
    },
  );
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: [
      { uri: 'svl://mcp/hub', name: 'Status Universal MCP Hub i tunelu Zero-IP', mimeType: 'application/json' },
      { uri: 'svl://system/status', name: 'Stan systemu SVL, Ollama i GitHub', mimeType: 'application/json' },
    ],
  }));
  server.setRequestHandler(ReadResourceRequestSchema, async (req) => {
    const uri = String(req.params.uri || 'svl://mcp/hub');
    const data =
      uri === 'svl://system/status'
        ? await call(ctx, 'GET', '/api/py/health')
        : await call(ctx, 'GET', '/api/mcp/hub/status');
    return {
      contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2).slice(0, 60000) }],
    };
  });
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const args: Record<string, unknown> = (request.params.arguments as Record<string, unknown>) || {};
    try {
      switch (request.params.name) {
        case 'svl_status': {
          const [health, github, ollamaRouter] = await Promise.all([
            call(ctx, 'GET', '/api/py/health'),
            call(ctx, 'GET', '/api/github/status?fetch=0').catch((e) => ({ error: String(e.message || e) })),
            call(ctx, 'GET', '/api/ollama/router').catch(() => null),
          ]);
          return asText({
            kernel: { serverRevision: health.serverRevision, version: health.version || health.kernel_version },
            ollama: ollamaRouter || {
              host: health.ollama?.ollama_host,
              reachable: health.ollama?.daemon_reachable,
              busy: health.ollama?.busy,
              models: (health.ollama?.models || []).map((m: any) => m.name),
            },
            modules: (health.system_modules || []).map((m: any) => `${m.id} (${m.status})`),
            github: github?.error
              ? github
              : { repository: github.repository, branch: github.branch, tokenValid: github.token?.valid, sync: github.sync },
          });
        }
        case 'svl_mcp_hub_status':
          return asText(await call(ctx, 'GET', '/api/mcp/hub/status'));
        case 'svl_ollama_router':
          return asText(await call(ctx, 'GET', '/api/ollama/router'));
        case 'svl_services_overview': {
          const [health, mcpHub] = await Promise.all([
            call(ctx, 'GET', '/api/py/health', undefined, 60000).catch((e) => ({ error: String(e.message || e) })),
            call(ctx, 'GET', '/api/mcp/hub/status').catch((e) => ({ error: String(e.message || e) })),
          ]);
          return asText({ health, mcpHub });
        }
        case 'svl_chat': {
          const agent = AGENTS.includes(String(args.agent) as any) ? String(args.agent) : 'Jyn';
          const defaultChannel = agent === 'SI_Sphere' ? 'si_sphere' : agent === 'JEDI_Omni_OS' ? 'jedi' : 'jyn';
          const channelKey = String(args.channel || defaultChannel);
          const conversationId = CHANNELS[channelKey] || CHANNELS.jyn;
          const message = str(args.message, 8000);
          const msgId = `user-mcp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          await call(ctx, 'POST', '/api/py/chat/conversations/message', {
            conversation_id: conversationId,
            title: '',
            model: 'svl-hybrid-router',
            origin: 'mcp-svl',
            eventId: `evt-${msgId}`,
            message: {
              id: msgId,
              role: 'user',
              sender: 'SVL MCP',
              timestamp: new Date().toISOString(),
              content: message,
            },
          });
          const reply = await call(
            ctx,
            'POST',
            '/api/chat',
            { message, targetAgent: agent, conversationId, origin: 'mcp-svl', history: [] },
            180000,
          );
          return asText(`${reply.sender} [${reply.modelUsed}]\n\n${reply.reply}`);
        }
        case 'svl_conversation': {
          const conversationId = CHANNELS[String(args.channel)] || CHANNELS.wszyscy;
          const data = await call(ctx, 'GET', '/api/py/chat/conversations');
          const conv = (data.conversations || []).find((c: any) => c.id === conversationId);
          const limit = Math.max(1, Math.min(100, Number(args.limit) || 20));
          const msgs = (conv?.messages || []).slice(-limit).map(
            (m: any) => `[${m.timestamp}] ${m.sender}${m.role === 'system' ? ' (powiadomienie)' : ''}: ${str(m.content, 1500)}`,
          );
          return asText(msgs.join('\n\n') || '(kanał pusty)');
        }
        case 'svl_terminal': {
          const terminal = TERMINALS.includes(String(args.terminal)) ? String(args.terminal) : 'linux';
          const r = await call(
            ctx,
            'POST',
            '/api/terminal/exec',
            { terminalType: terminal, command: str(args.command), origin: 'mcp-svl' },
            120000,
          ).catch((e) => ({ ok: false, stderr: String(e.message || e) }));
          return asText([r.stdout, r.stderr ? `STDERR:\n${r.stderr}` : ''].filter(Boolean).join('\n') || '(brak wyjścia)');
        }
        case 'svl_infrastructure_registry': {
          const action = String(args.action || 'overview').trim().toLowerCase();
          const payload = args.payload && typeof args.payload === 'object' ? args.payload : {};
          if (action === 'overview' || action === 'sync_mcp') {
            const q = action === 'sync_mcp' ? '?sync=1' : '';
            return asText(await call(ctx, 'GET', `/api/infrastructure/overview${q}`, undefined, 30000));
          }
          if (action === 'upsert_asset') return asText(await call(ctx, 'POST', '/api/infrastructure/assets', payload));
          if (action === 'upsert_mission') return asText(await call(ctx, 'POST', '/api/infrastructure/missions', payload));
          if (action === 'upsert_research') return asText(await call(ctx, 'POST', '/api/infrastructure/research', payload));
          if (action === 'update_botany') return asText(await call(ctx, 'POST', '/api/infrastructure/botany', payload));
          if (action === 'order_upgrade') return asText(await call(ctx, 'POST', '/api/infrastructure/procurement', payload));
          return { content: [{ type: 'text' as const, text: `Nieznana akcja svl_infrastructure_registry: ${action}` }], isError: true };
        }
        case 'svl_logs':
          return asText(await readLogTail(ctx.logDir, String(args.file || 'system'), Number(args.lines) || 80, str(args.contains, 200), str(args.level, 10)));
        case 'svl_memory_search': {
          const r = await call(ctx, 'POST', '/api/py/agents/memory/search', {
            agent: String(args.agent || 'Jyn'),
            query: str(args.query, 500),
            limit: Math.max(1, Math.min(50, Number(args.limit) || 12)),
          });
          return asText((r.memories || []).map((m: any) => `- [${m.kind}] ${m.content}`).join('\n') || '(brak wspomnień)');
        }
        case 'svl_memory_add': {
          const r = await call(ctx, 'POST', '/api/py/agents/memory', {
            agent: String(args.agent || 'Jyn'),
            kind: String(args.kind || 'fact'),
            content: str(args.content, 2000),
            source: 'mcp-svl',
            origin: 'mcp-svl',
          });
          return asText(r.deduplicated ? 'Ten wpis już był w pamięci.' : 'Zapisano w pamięci.');
        }
        case 'svl_github': {
          if (args.gh) {
            const r = await call(ctx, 'POST', '/api/github/cli', { args: str(args.gh, 2000) }, 120000);
            return asText(r.output);
          }
          const r = await call(
            ctx,
            'POST',
            '/api/github/sync',
            { action: String(args.action || 'status'), message: str(args.message || 'SVL: synchronizacja przez MCP', 200) },
            180000,
          );
          return asText(r.summary);
        }
        case 'svl_notify': {
          const r = await call(ctx, 'POST', '/api/py/notifications/emit', {
            title: str(args.title, 200),
            message: str(args.message, 3000),
            severity: String(args.severity || 'INFO'),
            category: 'mcp',
            origin: 'mcp-svl',
          });
          return asText(r.deduplicated ? 'Takie powiadomienie już istnieje.' : 'Jyn opublikował powiadomienie na kanale „wszyscy”.');
        }
        case 'svl_antivirus_scan': {
          const r = await call(ctx, 'POST', '/api/security/antivirus/scan', { emitToChat: true, origin: 'mcp-svl' }, 120000);
          return asText(r.reportMarkdown || r);
        }
        case 'svl_report': {
          const r = await call(ctx, 'POST', '/api/py/kernel/markdown-report', {
            directive: 'Raport SVL_System na żądanie SVL MCP',
            emitToChat: true,
            origin: 'mcp-svl',
          });
          return asText(r.report || r);
        }
        default: {
          const toolName = String(request.params.name || '').trim();
          const hubUrl = ctx.universalMcpUrl || 'http://127.0.0.1:3334/mcp';
          const hubToken = ctx.universalMcpToken || ctx.operatorToken;
          if (hubUrl && toolName) {
            const hubRes = await fetch(hubUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json, text/event-stream',
                ...(hubToken ? { Authorization: `Bearer ${hubToken}` } : {}),
              },
              body: JSON.stringify({
                jsonrpc: '2.0',
                id: `svl-hub-${Date.now()}`,
                method: 'tools/call',
                params: { name: toolName, arguments: args },
              }),
              signal: AbortSignal.timeout(120000),
            });
            const rawText = await hubRes.text();
            let parsed: any = null;
            for (const line of rawText.split('\n')) {
              const s = line.trim().replace(/^data:\s*/, '');
              if (s.startsWith('{') && s.endsWith('}')) {
                try {
                  parsed = JSON.parse(s);
                } catch {
                  // ignore
                }
              }
            }
            if (!parsed) {
              try {
                parsed = JSON.parse(rawText);
              } catch {
                // ignore
              }
            }
            if (parsed?.result?.content) {
              return {
                content: parsed.result.content,
                isError: Boolean(parsed.result.isError),
              };
            }
          }
          return { content: [{ type: 'text' as const, text: `Nieznane narzędzie: ${request.params.name}` }], isError: true };
        }
      }
    } catch (error) {
      return {
        content: [{ type: 'text' as const, text: error instanceof Error ? error.message : String(error) }],
        isError: true,
      };
    }
  });
  return server;
}
