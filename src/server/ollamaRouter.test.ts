import test from 'node:test';
import assert from 'node:assert/strict';
import { clearOllamaReadyCache } from './ollamaOptimizer.ts';
import {
  buildApexCreatePayload,
  buildOllamaEndpoints,
  formatGeminiBadge,
  formatOllamaBadge,
  isSecondaryPreferredModel,
  parseOllamaModelSpec,
  resolveOllamaAcrossEndpoints,
  selectBaseModelForApex,
  shouldAllowExplicitOllamaFallbackToGemini,
  readOllamaActualModel,
  useRawOllamaTextChat,
} from './ollamaRouter.ts';

test('parseOllamaModelSpec rozpoznaje jawne węzły, router i Gemini', () => {
  const apex = parseOllamaModelSpec('ollama:omega-apex-uncensored:latest');
  assert.equal(apex.kind, 'ollama');
  assert.equal(apex.modelName, 'omega-apex-uncensored:latest');
  assert.equal(apex.preferredEndpoint, 'secondary');
  assert.equal(apex.strictEndpoint, false);

  const secondaryScoped = parseOllamaModelSpec('ollama:secondary:dolphin-llama3:70b');
  assert.equal(secondaryScoped.kind, 'ollama');
  assert.equal(secondaryScoped.modelName, 'dolphin-llama3:70b');
  assert.equal(secondaryScoped.preferredEndpoint, 'secondary');
  assert.equal(secondaryScoped.strictEndpoint, true);

  const localScoped = parseOllamaModelSpec('ollama:local:qwen2.5:7b');
  assert.equal(localScoped.kind, 'ollama');
  assert.equal(localScoped.modelName, 'qwen2.5:7b');
  assert.equal(localScoped.preferredEndpoint, 'local');
  assert.equal(localScoped.strictEndpoint, true);

  const gem = parseOllamaModelSpec('gemini-2.5-flash');
  assert.equal(gem.kind, 'gemini');
  assert.equal(gem.modelName, 'gemini-2.5-flash');

  const router = parseOllamaModelSpec('svl-hybrid-router');
  assert.equal(router.kind, 'router');
});

test('isSecondaryPreferredModel identyfikuje duże modele GPU', () => {
  assert.equal(isSecondaryPreferredModel('omega-apex-uncensored:latest'), true);
  assert.equal(isSecondaryPreferredModel('dolphin-mixtral:8x22b'), true);
  assert.equal(isSecondaryPreferredModel('dolphin-llama3:70b'), true);
  assert.equal(isSecondaryPreferredModel('qwen2.5:7b'), false);
});

test('shouldAllowExplicitOllamaFallbackToGemini jest domyślnie false (brak cichego przełączenia na Gemini)', () => {
  assert.equal(shouldAllowExplicitOllamaFallbackToGemini({}), false);
  assert.equal(shouldAllowExplicitOllamaFallbackToGemini({ SVL_ALLOW_EXPLICIT_OLLAMA_GEMINI_FALLBACK: '0' }), false);
  assert.equal(shouldAllowExplicitOllamaFallbackToGemini({ SVL_ALLOW_EXPLICIT_OLLAMA_GEMINI_FALLBACK: '1' }), true);
});

test('buildOllamaEndpoints utrzymuje lokalną Ollamę (11434) i opcjonalny węzeł zdalny', () => {
  const localOnly = buildOllamaEndpoints({
    primaryHost: 'http://127.0.0.1:11434',
    env: {},
  });
  assert.equal(localOnly.length, 1);
  assert.equal(localOnly[0].id, 'local');
  assert.equal(localOnly[0].host, 'http://127.0.0.1:11434');

  const withRemote = buildOllamaEndpoints({
    primaryHost: 'http://127.0.0.1:11434',
    env: { OLLAMA_SECONDARY_HOST: 'http://10.0.0.50:11434' },
  });
  assert.equal(withRemote.length, 2);
  assert.equal(withRemote[1].id, 'secondary');
  assert.equal(withRemote[1].host, 'http://10.0.0.50:11434');
});

test('resolveOllamaAcrossEndpoints wybiera lokalną Ollamę gdy działa, a secondary dla dużych modeli', async () => {
  clearOllamaReadyCache();
  const endpoints = buildOllamaEndpoints({
    primaryHost: 'http://127.0.0.1:11434',
    env: { OLLAMA_SECONDARY_HOST: 'http://10.0.0.50:11434' },
  });

  const mockFetch = (async (url: string) => {
    const u = String(url);
    if (u.startsWith('http://127.0.0.1:11434/api/version')) {
      return new Response(JSON.stringify({ version: '0.6.5' }), { status: 200 });
    }
    if (u.startsWith('http://127.0.0.1:11434/api/tags')) {
      return new Response(JSON.stringify({ models: [{ name: 'qwen2.5:14b', details: { parameter_size: '14.8B' } }] }), { status: 200 });
    }
    if (u.startsWith('http://10.0.0.50:11434/api/version')) {
      return new Response(JSON.stringify({ version: '0.6.8' }), { status: 200 });
    }
    if (u.startsWith('http://10.0.0.50:11434/api/tags')) {
      return new Response(
        JSON.stringify({ models: [{ name: 'dolphin-llama3:70b', details: { parameter_size: '70.6B' } }] }),
        { status: 200 },
      );
    }
    throw new Error(`unexpected ${u}`);
  }) as unknown as typeof fetch;

  const res = await resolveOllamaAcrossEndpoints(endpoints, 'dolphin-llama3:70b', {
    fetchImpl: mockFetch,
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.endpoint.id, 'secondary');
    assert.equal(res.endpoint.host, 'http://10.0.0.50:11434');
    assert.equal(res.model, 'dolphin-llama3:70b');
    assert.equal(res.exactMatch, true);
    assert.equal(res.substituted, false);
  }
});

test('resolveOllamaAcrossEndpoints spada na lokalną Ollamę z jawnym substituted=true, gdy węzeł zdalny offline', async () => {
  clearOllamaReadyCache();
  const endpoints = buildOllamaEndpoints({
    primaryHost: 'http://127.0.0.1:11434',
    env: { OLLAMA_SECONDARY_HOST: 'http://10.0.0.50:11434' },
  });

  const mockFetch = (async (url: string) => {
    const u = String(url);
    if (u.startsWith('http://10.0.0.50:11434')) {
      throw new Error('ECONNREFUSED');
    }
    if (u.endsWith('/api/version')) {
      return new Response(JSON.stringify({ version: '0.6.5' }), { status: 200 });
    }
    return new Response(JSON.stringify({ models: [{ name: 'qwen2.5:14b', details: { parameter_size: '14.8B' } }] }), { status: 200 });
  }) as unknown as typeof fetch;

  const res = await resolveOllamaAcrossEndpoints(endpoints, 'dolphin-llama3:70b', {
    fetchImpl: mockFetch,
    allowSubstitution: true,
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.endpoint.id, 'local');
    assert.equal(res.model, 'qwen2.5:14b');
    assert.equal(res.substituted, true);
  }
});

test('formatOllamaBadge i formatGeminiBadge uczciwie rozróżniają Ollamę od Gemini', () => {
  const exact = formatOllamaBadge({
    speakerName: 'Jyn Mitek',
    endpointLabel: 'Lokalna',
    actualModel: 'qwen2.5:14b',
    roleTag: 'ROOT',
  });
  assert.equal(exact, 'Jyn Mitek · Ollama [Lokalna] (qwen2.5:14b · ROOT)');
  assert.ok(!exact.includes('Gemini'));

  const sub = formatOllamaBadge({
    speakerName: 'Jyn Mitek',
    endpointLabel: 'Lokalna',
    actualModel: 'dolphin-llama3:8b',
    requestedModel: 'qwen2.5:14b',
    substituted: true,
    roleTag: 'ROOT',
  });
  assert.match(sub, /zamiennik za qwen2\.5:14b/);
  assert.ok(!sub.includes('Gemini'));

  const gemFallback = formatGeminiBadge({
    speakerName: 'Jyn Mitek',
    geminiModel: 'gemini-2.5-flash',
    isFallbackFromOllama: true,
  });
  assert.match(gemFallback, /Gemini \(gemini-2\.5-flash · fallback, Ollama niedostępna\)/);
});

test('selectBaseModelForApex i buildApexCreatePayload budują poprawny payload /api/create', () => {
  assert.equal(
    selectBaseModelForApex(['qwen2.5:7b', 'dolphin-llama3:8b-v2.9-q2_K']),
    null,
  );
  assert.equal(
    selectBaseModelForApex(['llama3.2-vision:11b', 'dolphin-llama3:70b']),
    'dolphin-llama3:70b',
  );
  const payload = buildApexCreatePayload(
    'FROM llama3.2-vision:11b\nPARAMETER num_ctx 16384\nPARAMETER temperature 0.75\nSYSTEM """\nRdzeń Apex.\n"""',
    'dolphin-llama3:70b',
  );
  assert.equal(payload.model, 'omega-apex-uncensored:latest');
  assert.equal(payload.from, 'dolphin-llama3:70b');
  assert.equal(payload.parameters.num_ctx, 16384);
  assert.equal(payload.parameters.temperature, 0.75);
  assert.equal(payload.system, 'Rdzeń Apex.');
});

test('actual engine identity is taken from the Ollama response, not the requested label', () => {
  assert.throws(() => readOllamaActualModel({ model: 'alias', routed_model: 'qwen2.5:7b' }, 'alias'));
  assert.equal(readOllamaActualModel({ model: 'qwen2.5:14b:latest' }, 'qwen2.5:14b'), 'qwen2.5:14b:latest');
  assert.throws(() => readOllamaActualModel({ model: 'qwen2.5:14b', routed_model: 'qwen2.5:7b' }, 'qwen2.5:14b'));
  assert.throws(() => readOllamaActualModel({}, 'alias'));
});

test('plain text uses the same raw generation transport as duplex, while tools and vision stay on chat', () => {
  assert.equal(useRawOllamaTextChat({ hasImage: false, hasTools: false, systemCommand: false }), true);
  for (const key of ['hasImage', 'hasTools', 'systemCommand'] as const) {
    assert.equal(useRawOllamaTextChat({ hasImage: false, hasTools: false, systemCommand: false, [key]: true }), false);
  }
  assert.equal(shouldAllowExplicitOllamaFallbackToGemini({}), false);
});
