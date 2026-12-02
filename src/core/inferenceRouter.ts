export type InferenceEngineId =
  | 'gemini'
  | 'openrouter'
  | 'openai'
  | 'ollama_local'
  | 'ollama_omega1';

export const ALL_INFERENCE_ENGINE_IDS: readonly InferenceEngineId[] = [
  'gemini',
  'openrouter',
  'openai',
  'ollama_local',
  'ollama_omega1',
];

export interface ResolvedInferenceTarget {
  engine: InferenceEngineId;
  requestedModel: string;
  apiModel: string;
  providerLabel: string;
}

export interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

export interface OpenAiChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OllamaChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface InferenceEngineProbeResult {
  engine: InferenceEngineId;
  label: string;
  endpoint: string;
  targetModel: string;
  status: 'ONLINE' | 'RATE_LIMITED' | 'UNCONFIGURED' | 'OFFLINE' | 'AUTH_ERROR' | 'ERROR';
  ok: boolean;
  latencyMs: number;
  detail: string;
  sampleReply?: string;
  availableModels?: string[];
  checkedAtIso: string;
}

export const LOCAL_OLLAMA_MODELS: ReadonlyArray<{ id: string; model: string; label: string; size: string }> = [
  { id: 'local-ollama:qwen2.5-14b-uncensored:latest', model: 'qwen2.5-14b-uncensored:latest', label: 'Ollama Lokalna 14B · qwen2.5-14b-uncensored:latest (:11434)', size: '14B' },
  { id: 'local-ollama:qwen2.5:14b', model: 'qwen2.5:14b', label: 'Ollama Lokalna 14B · qwen2.5:14b (Modelfile.14b · :11434)', size: '14B' },
  { id: 'local-ollama:dolphin-qwen2.5:14b', model: 'dolphin-qwen2.5:14b', label: 'Ollama Lokalna 14B · dolphin-qwen2.5:14b (:11434)', size: '14B' },
  { id: 'local-ollama:ollama-core-ex-1000:latest', model: 'ollama-core-ex-1000:latest', label: 'Ollama Lokalna · ollama-core-ex-1000:latest (1000B · :11434)', size: '1000B' },
  { id: 'local-ollama:llama3.2:latest', model: 'llama3.2:latest', label: 'Ollama Lokalna · llama3.2:latest (:11434)', size: '3B' },
  { id: 'local-ollama:qwen2.5:7b', model: 'qwen2.5:7b', label: 'Ollama Lokalna · qwen2.5:7b (:11434)', size: '7B' },
  { id: 'local-ollama:deepseek-r1:7b', model: 'deepseek-r1:7b', label: 'Ollama Lokalna · deepseek-r1:7b (:11434)', size: '7B' },
  { id: 'local-ollama:mistral:7b', model: 'mistral:7b', label: 'Ollama Lokalna · mistral:7b (:11434)', size: '7B' },
];

export const OMEGA1_OLLAMA_MODELS: ReadonlyArray<{ id: string; model: string; label: string; size: string }> = [
  { id: 'omega1-ollama:omega1-qwen2.5-14b:latest', model: 'omega1-qwen2.5-14b:latest', label: 'Ollama Statku Omega_1 · omega1-qwen2.5-14b:latest (14B · :11435)', size: '14B' },
  { id: 'omega1-ollama:svl364-apex-uncensored:latest', model: 'svl364-apex-uncensored:latest', label: 'Ollama Statku Omega_1 · svl364-apex-uncensored:latest (70B · :11435)', size: '70B' },
  { id: 'omega1-ollama:dolphin-llama3:70b', model: 'dolphin-llama3:70b', label: 'Ollama Statku Omega_1 · dolphin-llama3:70b (70B · :11435)', size: '70B' },
  { id: 'omega1-ollama:llama3.2-vision:11b', model: 'llama3.2-vision:11b', label: 'Ollama Statku Omega_1 · llama3.2-vision:11b (11B Vision · :11435)', size: '11B' },
];

export const DEFAULT_OPENROUTER_MODEL = 'openrouter:omega-apex-auto';

export const OPENROUTER_MODELS: ReadonlyArray<{ id: string; apiModel: string; label: string }> = [
  {
    id: 'openrouter:omega-apex-auto',
    apiModel: 'openrouter/auto',
    label: 'OpenRouter Auto · Omega_OS Router (openrouter/auto)',
  },
  {
    id: 'openrouter:anthropic/claude-3.7-sonnet',
    apiModel: 'anthropic/claude-3.7-sonnet',
    label: 'OpenRouter · Claude 3.7 Sonnet',
  },
  {
    id: 'openrouter:google/gemini-3.1-flash-lite',
    apiModel: 'google/gemini-3.1-flash-lite',
    label: 'OpenRouter · Gemini 3.1 Flash Lite',
  },
  {
    id: 'openrouter:qwen/qwen-2.5-72b-instruct',
    apiModel: 'qwen/qwen-2.5-72b-instruct',
    label: 'OpenRouter · Qwen 2.5 72B Instruct',
  },
];

export const OPENAI_MODELS: ReadonlyArray<{ id: string; apiModel: string; label: string }> = [
  { id: 'gpt-4.1', apiModel: 'gpt-4.1', label: 'OpenAI GPT-4.1 (ChatGPT Business)' },
  { id: 'gpt-4.1-mini', apiModel: 'gpt-4.1-mini', label: 'OpenAI GPT-4.1 Mini (Fast)' },
  { id: 'codex-1', apiModel: 'gpt-4.1', label: 'OpenAI Codex (codex-1 → gpt-4.1)' },
];

export const GEMINI_MODELS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'gemini-4-hydrogen', label: 'Google Gemini 4 Hydrogen (Live Chat)' },
  { id: 'gemini-3.5-flash-lite', label: 'Google Gemini 3.5 Flash Lite (Fast Live)' },
  { id: 'gemini-3.1-flash-lite', label: 'Google Gemini 3.1 Flash Lite (Fast)' },
  { id: 'gemini-4-neon', label: 'Google Gemini 4 Neon (Pro)' },
  { id: 'gemini-4-carbon', label: 'Google Gemini 4 Carbon (Deep)' },
];

export function normalizeOllamaBaseUrl(rawUrl: string | undefined, fallback: string): string {
  const candidate = (rawUrl || '').trim();
  if (!candidate) return fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return fallback;
    return candidate.replace(/\/+$/, '');
  } catch {
    return fallback;
  }
}

export function resolveInferenceTarget(activeModel: string): ResolvedInferenceTarget {
  const clean = (activeModel || '').trim() || 'gemini-4-hydrogen';
  const lower = clean.toLowerCase();

  if (lower.startsWith('omega1-ollama:') || lower.startsWith('ship-ollama:')) {
    const apiModel = clean.replace(/^(?:omega1-ollama|ship-ollama):/i, '').trim() || 'omega1-qwen2.5-14b:latest';
    return {
      engine: 'ollama_omega1',
      requestedModel: clean,
      apiModel,
      providerLabel: 'Ollama ze statku Omega_1 (Mostek SSH+MCP · :11435)',
    };
  }

  if (lower.startsWith('omega1-') || lower.startsWith('svl364-')) {
    return {
      engine: 'ollama_omega1',
      requestedModel: clean,
      apiModel: clean,
      providerLabel: 'Ollama ze statku Omega_1 (Mostek SSH+MCP · :11435)',
    };
  }

  if (clean.startsWith('local-ollama:')) {
    const apiModel = clean.slice('local-ollama:'.length).trim() || 'qwen2.5-14b-uncensored:latest';
    const isEx1000 = apiModel.toLowerCase().includes('ex-1000');
    const is14b = apiModel.toLowerCase().includes('14b');
    return {
      engine: 'ollama_local',
      requestedModel: clean,
      apiModel,
      providerLabel: isEx1000
        ? 'Ollama Lokalna (tutaj · :11434 · OLLAMA-CORE-EX-1000 · 1000B)'
        : is14b
        ? 'Ollama Lokalna 14B (tutaj · :11434 · Modelfile.14b)'
        : 'Ollama Lokalna (tutaj · :11434)',
    };
  }

  if (lower.startsWith('openrouter:') || lower.startsWith('openrouter/')) {
    const mapped = OPENROUTER_MODELS.find((m) => m.id === clean);
    return {
      engine: 'openrouter',
      requestedModel: clean,
      apiModel: mapped ? mapped.apiModel : clean.replace(/^openrouter:/i, '') || 'openrouter/auto',
      providerLabel: 'OpenRouter API (openrouter.ai/api/v1)',
    };
  }

  if (lower.startsWith('gemini-') || lower.startsWith('gemma-')) {
    return {
      engine: 'gemini',
      requestedModel: clean,
      apiModel: clean,
      providerLabel: 'Google Gemini API',
    };
  }

  if (lower.startsWith('gpt-') || lower.startsWith('o1') || lower.startsWith('o3') || lower.startsWith('o4') || lower.includes('codex')) {
    const mapped = OPENAI_MODELS.find((m) => m.id === clean);
    return {
      engine: 'openai',
      requestedModel: clean,
      apiModel: mapped ? mapped.apiModel : clean,
      providerLabel: 'OpenAI Chat Completions API',
    };
  }

  const LOCAL_14B_MODEL_NAMES = new Set([
    'qwen2.5-14b-uncensored:latest',
    'dolphin-qwen2.5:14b',
    'qwen2.5:14b',
  ]);
  if (LOCAL_14B_MODEL_NAMES.has(lower)) {
    return {
      engine: 'ollama_local',
      requestedModel: clean,
      apiModel: clean,
      providerLabel: 'Ollama Lokalna 14B (tutaj · :11434 · Modelfile.14b)',
    };
  }

  if (lower.includes('ex-1000')) {
    return {
      engine: 'ollama_local',
      requestedModel: clean,
      apiModel: clean,
      providerLabel: 'Ollama Lokalna (tutaj · :11434 · OLLAMA-CORE-EX-1000 · 1000B)',
    };
  }

  return {
    engine: 'ollama_local',
    requestedModel: clean,
    apiModel: clean,
    providerLabel: 'Ollama Lokalna (tutaj · :11434)',
  };
}

export function buildStandardChatMessages(
  systemInstruction: string,
  history: readonly ChatHistoryTurn[],
  userMessage: string
): OpenAiChatMessage[] {
  const msgs: OpenAiChatMessage[] = [];
  if (systemInstruction.trim()) {
    msgs.push({ role: 'system', content: systemInstruction.trim() });
  }
  for (const turn of history.slice(-16)) {
    const content = (turn.text || '').trim();
    if (!content) continue;
    msgs.push({
      role: turn.role === 'model' ? 'assistant' : 'user',
      content,
    });
  }
  msgs.push({ role: 'user', content: userMessage.trim() });
  return msgs;
}
