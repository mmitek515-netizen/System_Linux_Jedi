// Multi-endpoint Ollama Router: obsługuje lokalną Ollamę (np. :11434)
// oraz opcjonalną drugą zdalną Ollamę (np. OLLAMA_SECONDARY_HOST).
// Zapobiega cichemu podmianom jawnie wybranego modelu Ollama na Gemini.

import { resolveCachedOllamaModel, type ResolveCachedOllamaResult } from './ollamaOptimizer.ts';

export type OllamaEndpointId = 'local' | 'secondary';

export interface OllamaEndpointConfig {
  id: OllamaEndpointId;
  label: string;
  host: string;
  source: 'local' | 'remote';
  enabled: boolean;
  explicit: boolean;
}

export interface ParsedModelSpec {
  raw: string;
  kind: 'ollama' | 'gemini' | 'router' | 'other';
  modelName: string;
  /** Preferowany węzeł Ollamy (np. prefiks ollama:local: lub ollama:secondary:). */
  preferredEndpoint: OllamaEndpointId | null;
  /** Czy użytkownik jawnie wymusił konkretny węzeł (ollama:local:... / ollama:secondary:...). */
  strictEndpoint: boolean;
}

export interface EndpointProbeAttempt {
  endpoint: OllamaEndpointConfig;
  ok: boolean;
  model?: string;
  exactMatch?: boolean;
  substituted?: boolean;
  installedModels?: string[];
  version?: string;
  reason?: string;
}

export type MultiOllamaResolution =
  | {
      ok: true;
      endpoint: OllamaEndpointConfig;
      model: string;
      requestedModel: string;
      exactMatch: boolean;
      substituted: boolean;
      installedModels: string[];
      version: string;
      attempts: EndpointProbeAttempt[];
    }
  | {
      ok: false;
      requestedModel: string;
      reason: string;
      attempts: EndpointProbeAttempt[];
    };

export function normalizeOllamaBaseUrl(raw: string | undefined | null): string | null {
  const clean = String(raw || '').trim().replace(/\/+$/, '');
  if (!clean) return null;
  const withScheme = /^https?:\/\//i.test(clean) ? clean : `http://${clean}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Zwraca true dla dużych modeli GPU preferujących zdalny węzeł secondary (jeśli skonfigurowany).
 */
export function isSecondaryPreferredModel(modelName: string): boolean {
  const low = String(modelName || '').trim().toLowerCase();
  if (!low) return false;
  return (
    low.includes('apex-uncensored') ||
    /(?:^|[:\-_])(?:8x22b|8x7b|70b|90b|30b|32b|34b)\b/.test(low)
  );
}

/**
 * Parsuje wybór modelu z czatu:
 * - `ollama:secondary:dolphin-llama3:70b` → węzeł `secondary`, model `dolphin-llama3:70b`
 * - `ollama:local:qwen2.5:7b` → węzeł `local`, model `qwen2.5:7b`
 * - `ollama:qwen2.5:14b` → automatyczny wybór osiągalnego węzła
 * - `gemini-*` → jawny Gemini
 * - `svl-hybrid-router` → router (Ollama → Gemini fallback)
 */
export function parseOllamaModelSpec(
  rawModel: string,
  defaultOllamaModel = 'qwen2.5:14b',
): ParsedModelSpec {
  const raw = String(rawModel || '').trim();
  if (!raw || raw === 'svl-hybrid-router') {
    return {
      raw: raw || 'svl-hybrid-router',
      kind: 'router',
      modelName: defaultOllamaModel,
      preferredEndpoint: isSecondaryPreferredModel(defaultOllamaModel) ? 'secondary' : null,
      strictEndpoint: false,
    };
  }
  if (/^gemini-/i.test(raw)) {
    return {
      raw,
      kind: 'gemini',
      modelName: raw,
      preferredEndpoint: null,
      strictEndpoint: false,
    };
  }
  if (/^ollama:/i.test(raw)) {
    const rest = raw.slice('ollama:'.length).trim();
    const scopedMatch = /^(local|secondary):(.+)$/i.exec(rest);
    if (scopedMatch) {
      const scope = scopedMatch[1].toLowerCase() as OllamaEndpointId;
      const modelName = scopedMatch[2].trim() || defaultOllamaModel;
      return {
        raw,
        kind: 'ollama',
        modelName,
        preferredEndpoint: scope,
        strictEndpoint: true,
      };
    }
    const modelName = rest || defaultOllamaModel;
    return {
      raw,
      kind: 'ollama',
      modelName,
      preferredEndpoint: isSecondaryPreferredModel(modelName) ? 'secondary' : null,
      strictEndpoint: false,
    };
  }
  return {
    raw,
    kind: 'other',
    modelName: raw,
    preferredEndpoint: null,
    strictEndpoint: false,
  };
}

/**
 * Domyślnie jawnie wybrany model `ollama:*` NIE przełącza się po cichu na Gemini.
 * Dopiero SVL_ALLOW_EXPLICIT_OLLAMA_GEMINI_FALLBACK=1 (albo tryb `svl-hybrid-router`) zezwala na fallback.
 */
export function shouldAllowExplicitOllamaFallbackToGemini(
  env: Record<string, string | undefined> = process.env,
): boolean {
  const flag = String(env.SVL_ALLOW_EXPLICIT_OLLAMA_GEMINI_FALLBACK || '').trim().toLowerCase();
  return flag === '1' || flag === 'true' || flag === 'yes' || flag === 'on';
}

/**
 * Buduje deduplikowaną listę węzłów Ollamy:
 * 1) Lokalna / główna Ollama (`primaryHost` / `OLLAMA_HOST`, domyślnie http://127.0.0.1:11434)
 * 2) Opcjonalna zdalna/druga Ollama (`OLLAMA_SECONDARY_HOST` / `SVL_SECOND_OLLAMA_HOST`)
 */
export function buildOllamaEndpoints(opts: {
  primaryHost?: string | null;
  env?: Record<string, string | undefined>;
}): OllamaEndpointConfig[] {
  const env = opts.env ?? process.env;
  const primary =
    normalizeOllamaBaseUrl(opts.primaryHost) ||
    normalizeOllamaBaseUrl(env.OLLAMA_HOST) ||
    'http://127.0.0.1:11434';

  const secondaryUrl =
    normalizeOllamaBaseUrl(env.OLLAMA_SECONDARY_HOST) ||
    normalizeOllamaBaseUrl(env.SVL_SECOND_OLLAMA_HOST);

  const byUrl = new Map<string, OllamaEndpointConfig>();

  byUrl.set(primary, {
    id: 'local',
    label: 'Lokalna',
    host: primary,
    source: 'local',
    enabled: true,
    explicit: true,
  });

  if (secondaryUrl && !byUrl.has(secondaryUrl)) {
    byUrl.set(secondaryUrl, {
      id: 'secondary',
      label: 'Druga Ollama (Zdalna)',
      host: secondaryUrl,
      source: 'remote',
      enabled: true,
      explicit: true,
    });
  }

  return [...byUrl.values()];
}

/**
 * Dobiera najlepszy działający węzeł Ollamy i model spośród skonfigurowanych instancji
 * (lokalna + opcjonalna zdalna).
 */
export async function resolveOllamaAcrossEndpoints(
  endpoints: OllamaEndpointConfig[],
  requestedModel: string,
  opts: {
    preferredEndpoint?: OllamaEndpointId | null;
    strictEndpoint?: boolean;
    requireVision?: boolean;
    allowSubstitution?: boolean;
    forceRefresh?: boolean;
    probeTimeoutMs?: number;
    fetchImpl?: typeof fetch;
  } = {},
): Promise<MultiOllamaResolution> {
  const allowSubstitution = opts.allowSubstitution !== false;
  const preferred = opts.preferredEndpoint ?? (isSecondaryPreferredModel(requestedModel) ? 'secondary' : null);

  let candidates = [...endpoints];
  if (opts.strictEndpoint && preferred) {
    candidates = candidates.filter((ep) => ep.id === preferred);
  }

  candidates.sort((a, b) => {
    const aPref = preferred && a.id === preferred ? 0 : 1;
    const bPref = preferred && b.id === preferred ? 0 : 1;
    if (aPref !== bPref) return aPref - bPref;
    if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
    return 0;
  });

  if (candidates.length === 0) {
    return {
      ok: false,
      requestedModel,
      reason: opts.strictEndpoint && preferred
        ? `Wybrany węzeł Ollamy (${preferred}) nie jest skonfigurowany.`
        : 'Brak skonfigurowanych węzłów Ollama.',
      attempts: [],
    };
  }

  const probeResults = await Promise.all(
    candidates.map(async (endpoint): Promise<EndpointProbeAttempt> => {
      const isLoopback = /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::|\/|$)/i.test(endpoint.host);
      const defaultProbeMs = endpoint.explicit ? (isLoopback ? 2000 : 3500) : 1500;
      const effectiveProbeTimeoutMs =
        opts.probeTimeoutMs !== undefined
          ? endpoint.explicit
            ? opts.probeTimeoutMs
            : Math.min(opts.probeTimeoutMs, 600)
          : defaultProbeMs;
      const res: ResolveCachedOllamaResult = await resolveCachedOllamaModel(
        endpoint.host,
        requestedModel,
        {
          requireVision: opts.requireVision,
          forceRefresh: opts.forceRefresh,
          probeTimeoutMs: effectiveProbeTimeoutMs,
          fetchImpl: opts.fetchImpl,
        },
      );
      if (res.ok) {
        return {
          endpoint,
          ok: true,
          model: res.model,
          exactMatch: res.exactMatch,
          substituted: res.substituted,
          installedModels: res.installedModels,
          version: res.version,
        };
      }
      return {
        endpoint,
        ok: false,
        reason: res.reason,
      };
    }),
  );

  const localExact = !preferred && !opts.strictEndpoint ? probeResults.find((a) => a.ok && a.exactMatch && a.endpoint.id === 'local') : null;
  const exactWinner = localExact || probeResults.find((a) => a.ok && a.exactMatch && a.model);
  if (exactWinner && exactWinner.model) {
    return {
      ok: true,
      endpoint: exactWinner.endpoint,
      model: exactWinner.model,
      requestedModel,
      exactMatch: true,
      substituted: false,
      installedModels: exactWinner.installedModels || [],
      version: exactWinner.version || '',
      attempts: probeResults,
    };
  }

  if (allowSubstitution) {
    const fallbackOllama = probeResults.find((a) => a.ok && a.model);
    if (fallbackOllama && fallbackOllama.model) {
      return {
        ok: true,
        endpoint: fallbackOllama.endpoint,
        model: fallbackOllama.model,
        requestedModel,
        exactMatch: false,
        substituted: Boolean(fallbackOllama.substituted),
        installedModels: fallbackOllama.installedModels || [],
        version: fallbackOllama.version || '',
        attempts: probeResults,
      };
    }
  }

  const relevantFailures = probeResults.filter((a) => !a.ok && (a.endpoint.explicit || probeResults.length === 1));
  const detailLines = (relevantFailures.length > 0 ? relevantFailures : probeResults).map(
    (a) => `${a.endpoint.label} (${a.endpoint.host}): ${a.reason || 'niedostępna'}`,
  );
  return {
    ok: false,
    requestedModel,
    reason: detailLines.join(' | '),
    attempts: probeResults,
  };
}

/**
 * Czytelna, w 100% prawdziwa etykieta silnika dla odpowiedzi Ollamy.
 */
export function formatOllamaBadge(opts: {
  speakerName: string;
  endpointLabel: string;
  actualModel: string;
  requestedModel?: string;
  substituted?: boolean;
  roleTag?: string;
  vision?: boolean;
}): string {
  const roleSuffix = opts.roleTag ? ` · ${opts.roleTag}` : '';
  const visionSuffix = opts.vision ? ' · Vision' : '';
  if (opts.substituted && opts.requestedModel && opts.requestedModel !== opts.actualModel) {
    return `${opts.speakerName} · Ollama [${opts.endpointLabel}] (${opts.actualModel} · zamiennik za ${opts.requestedModel}${roleSuffix})${visionSuffix}`;
  }
  return `${opts.speakerName} · Ollama [${opts.endpointLabel}] (${opts.actualModel}${roleSuffix})${visionSuffix}`;
}

/**
 * Czytelna etykieta silnika dla odpowiedzi Gemini — nigdy nie udaje modelu Ollamy.
 */
export function formatGeminiBadge(opts: {
  speakerName: string;
  geminiModel: string;
  isFallbackFromOllama?: boolean;
  vision?: boolean;
}): string {
  const visionSuffix = opts.vision ? ' · Vision' : '';
  if (opts.isFallbackFromOllama) {
    return `${opts.speakerName} · Gemini (${opts.geminiModel} · fallback, Ollama niedostępna)${visionSuffix}`;
  }
  return `${opts.speakerName} · Gemini (${opts.geminiModel})${visionSuffix}`;
}

export interface ApexCreatePayload {
  model: string;
  from: string;
  system: string;
  parameters: Record<string, number>;
  stream: false;
}

/**
 * Wybiera najlepszy dostępny model bazowy na danym węźle Ollamy do zbudowania `omega-apex-uncensored:latest`.
 */
export function selectBaseModelForApex(installedModels: string[], preferredBase?: string): string | null {
  const clean = installedModels.map((m) => String(m || '').trim())
    .filter((m) => /^dolphin-llama3:70b(?:$|-)/i.test(m));
  return clean.find((m) => m.toLowerCase() === preferredBase?.toLowerCase())
    ?? clean.find((m) => m.toLowerCase() === 'dolphin-llama3:70b')
    ?? clean[0] ?? null;
}

/**
 * Parsuje plik Modelfile.apex-uncensored na nowoczesny payload `POST /api/create` Ollamy (>= 0.5).
 */
export function buildApexCreatePayload(modelfileContent: string, baseModel: string, targetName = 'omega-apex-uncensored:latest'): ApexCreatePayload {
  const parameters: Record<string, number> = {};
  for (const line of modelfileContent.split(/\r?\n/)) {
    const m = /^\s*PARAMETER\s+([a-z0-9_]+)\s+([-+]?\d+(?:\.\d+)?)\s*$/i.exec(line);
    if (m) {
      parameters[m[1]] = Number(m[2]);
    }
  }
  const sysMatch = /SYSTEM\s+"""([\s\S]*?)"""/i.exec(modelfileContent) || /SYSTEM\s+"([^"]*)"/i.exec(modelfileContent);
  const system = sysMatch?.[1]?.trim() ?? '';
  return {
    model: targetName,
    from: baseModel,
    system,
    parameters: Object.keys(parameters).length > 0 ? parameters : { num_ctx: 16384, temperature: 0.75, top_p: 0.92, repeat_penalty: 1.08 },
    stream: false,
  };
}

/** Model rzeczywiście użyty przez API Ollama (nie model wybrany w GUI). */
export function readOllamaActualModel(data: unknown, expected: string): string {
  if (!data || typeof data !== 'object') throw new Error('Niepoprawna odpowiedź Ollamy');
  const result = data as Record<string, unknown>;
  const actual = String(result.routed_model || result.model || '').trim();
  if (!actual) throw new Error('Ollama nie podała rzeczywistego modelu');
  const normalize = (name: string) => name.toLowerCase().replace(/:latest$/i, '');
  if (normalize(actual) !== normalize(expected)) {
    throw new Error(`Ollama podmieniła wybrany model: ${actual} zamiast ${expected}`);
  }
  return actual;
}

export function useRawOllamaTextChat(opts: { hasImage: boolean; hasTools: boolean; systemCommand: boolean; enabled?: boolean }): boolean {
  return opts.enabled !== false && !opts.hasImage && !opts.hasTools && !opts.systemCommand;
}
