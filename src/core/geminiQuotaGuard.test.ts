import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyGeminiError,
  formatCooldownHuman,
  formatQuotaExceededMessage,
  ModelQuotaTracker,
  parseRetryDelaySeconds,
} from './geminiQuotaGuard';

test('parseRetryDelaySeconds extracts JSON retryDelay and human-readable duration strings', () => {
  const realErr =
    '{"error":{"code":429,"message":"Please retry in 1h1m54.123139977s.","status":"RESOURCE_EXHAUSTED","details":[{"retryDelay":"3714s"}]}}';
  assert.equal(parseRetryDelaySeconds(realErr), 3714);
  assert.equal(parseRetryDelaySeconds('Please retry in 1h1m54.123s.'), 3715);
  assert.equal(parseRetryDelaySeconds('Please retry in 45s.'), 45);
  assert.equal(parseRetryDelaySeconds('Unknown error without delay', 600), 600);
});

test('classifyGeminiError distinguishes quota, auth, not_found, and transient errors', () => {
  assert.equal(classifyGeminiError('{"code":429,"status":"RESOURCE_EXHAUSTED"}'), 'quota');
  assert.equal(classifyGeminiError('PERMISSION_DENIED 403'), 'auth');
  assert.equal(classifyGeminiError('NOT_FOUND 404 model missing'), 'not_found');
  assert.equal(classifyGeminiError('503 UNAVAILABLE'), 'transient');
  assert.equal(classifyGeminiError('Unexpected JSON parse error'), 'other');
});

test('ModelQuotaTracker skips rate-limited models and short-circuits when all models are exhausted', () => {
  const tracker = new ModelQuotaTracker();
  const t0 = 1_700_000_000_000;
  const models = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];

  assert.deepEqual(tracker.getReadyModels(models, t0), models);
  assert.equal(tracker.getShortestCooldownSeconds(models, t0), 0);

  tracker.markRateLimited('gemini-4-hydrogen', '{"retryDelay":"120s"}', t0);
  assert.deepEqual(tracker.getReadyModels(models, t0 + 1000), ['gemini-3.1-flash-lite']);

  tracker.markRateLimited('gemini-3.1-flash-lite', '{"retryDelay":"3714s"}', t0);
  assert.deepEqual(tracker.getReadyModels(models, t0 + 1000), []);
  assert.equal(tracker.getShortestCooldownSeconds(models, t0 + 1000), 119);

  // After 125 seconds, gemini-4-hydrogen becomes ready again while flash-lite remains cooled down
  assert.deepEqual(tracker.getReadyModels(models, t0 + 125_000), ['gemini-4-hydrogen']);
  assert.equal(tracker.getShortestCooldownSeconds(models, t0 + 125_000), 0);
});

test('formatCooldownHuman and formatQuotaExceededMessage produce clear Polish guidance', () => {
  assert.equal(formatCooldownHuman(3714), '1 godz. 2 min');
  assert.equal(formatCooldownHuman(90), '2 min');
  assert.equal(formatCooldownHuman(42), '42 sek.');

  const msg = formatQuotaExceededMessage(3714);
  assert.ok(msg.includes('429 RESOURCE_EXHAUSTED'));
  assert.ok(msg.includes('1 godz. 2 min'));
  assert.ok(msg.includes('Settings > Secrets'));
});
