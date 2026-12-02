import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildStandardChatMessages,
  normalizeOllamaBaseUrl,
  resolveInferenceTarget,
} from './inferenceRouter';

test('resolveInferenceTarget routes OpenAI, Gemini, OpenRouter, and Local Ollama accurately', () => {
  const openai = resolveInferenceTarget('gpt-4.1');
  assert.equal(openai.engine, 'openai');
  assert.equal(openai.apiModel, 'gpt-4.1');

  const codex = resolveInferenceTarget('codex-1');
  assert.equal(codex.engine, 'openai');
  assert.equal(codex.apiModel, 'gpt-4.1');

  const gemini = resolveInferenceTarget('gemini-4-hydrogen');
  assert.equal(gemini.engine, 'gemini');
  assert.equal(gemini.apiModel, 'gemini-4-hydrogen');

  const local14bUncensored = resolveInferenceTarget('local-ollama:qwen2.5-14b-uncensored:latest');
  assert.equal(local14bUncensored.engine, 'ollama_local');
  assert.equal(local14bUncensored.apiModel, 'qwen2.5-14b-uncensored:latest');

  const localOllama = resolveInferenceTarget('local-ollama:qwen2.5:7b');
  assert.equal(localOllama.engine, 'ollama_local');
  assert.equal(localOllama.apiModel, 'qwen2.5:7b');

  const ex1000 = resolveInferenceTarget('ollama-core-ex-1000:latest');
  assert.equal(ex1000.engine, 'ollama_local');
  assert.equal(ex1000.apiModel, 'ollama-core-ex-1000:latest');
  assert.equal(ex1000.providerLabel.includes('OLLAMA-CORE-EX-1000'), true);

  const localEx1000 = resolveInferenceTarget('local-ollama:ollama-core-ex-1000:latest');
  assert.equal(localEx1000.engine, 'ollama_local');
  assert.equal(localEx1000.apiModel, 'ollama-core-ex-1000:latest');
  assert.equal(localEx1000.providerLabel.includes('OLLAMA-CORE-EX-1000'), true);

  const bare14b = resolveInferenceTarget('dolphin-qwen2.5:14b');
  assert.equal(bare14b.engine, 'ollama_local');
  assert.equal(bare14b.apiModel, 'dolphin-qwen2.5:14b');

  const openRouterDefault = resolveInferenceTarget('openrouter:omega-apex-auto');
  assert.equal(openRouterDefault.engine, 'openrouter');
  assert.equal(openRouterDefault.apiModel, 'openrouter/auto');
  assert.equal(openRouterDefault.providerLabel.includes('OpenRouter API'), true);

  const omega1Ship14b = resolveInferenceTarget('omega1-ollama:omega1-qwen2.5-14b:latest');
  assert.equal(omega1Ship14b.engine, 'ollama_omega1');
  assert.equal(omega1Ship14b.apiModel, 'omega1-qwen2.5-14b:latest');
  assert.equal(omega1Ship14b.providerLabel.includes('Omega_1'), true);

  const omega1Apex = resolveInferenceTarget('svl364-apex-uncensored:latest');
  assert.equal(omega1Apex.engine, 'ollama_omega1');
  assert.equal(omega1Apex.apiModel, 'svl364-apex-uncensored:latest');
});

test('normalizeOllamaBaseUrl cleans valid HTTP(S) URLs and rejects invalid protocols', () => {
  assert.equal(normalizeOllamaBaseUrl('http://127.0.0.1:11434///', 'http://fallback'), 'http://127.0.0.1:11434');
  assert.equal(normalizeOllamaBaseUrl('https://ollama.omega.local:11434/', 'http://fallback'), 'https://ollama.omega.local:11434');
  assert.equal(normalizeOllamaBaseUrl('javascript:alert(1)', 'http://127.0.0.1:11434'), 'http://127.0.0.1:11434');
  assert.equal(normalizeOllamaBaseUrl('', 'http://127.0.0.1:11434'), 'http://127.0.0.1:11434');
});

test('buildStandardChatMessages maps system, history, and user message cleanly for OpenAI and Ollama', () => {
  const msgs = buildStandardChatMessages(
    'Jesteś Jyn Mitek.',
    [
      { role: 'user', text: 'Cześć' },
      { role: 'model', text: 'Cześć Mateuszu!' },
    ],
    'Test połączenia'
  );
  assert.equal(msgs.length, 4);
  assert.deepEqual(msgs[0], { role: 'system', content: 'Jesteś Jyn Mitek.' });
  assert.deepEqual(msgs[1], { role: 'user', content: 'Cześć' });
  assert.deepEqual(msgs[2], { role: 'assistant', content: 'Cześć Mateuszu!' });
  assert.deepEqual(msgs[3], { role: 'user', content: 'Test połączenia' });
});
