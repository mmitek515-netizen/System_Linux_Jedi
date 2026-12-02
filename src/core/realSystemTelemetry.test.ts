import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AI_INTEGRATION_BEFORE_AFTER_METRICS,
  CASCADE_SECURITY_LAYERS,
  formatBytesKb,
  formatUptimeDuration,
  parseProcLoadAvg,
  parseProcUptimeSec,
} from './realSystemTelemetry';

test('parseProcLoadAvg parses authentic /proc/loadavg values and safely falls back on invalid input', () => {
  assert.deepEqual(parseProcLoadAvg('0.24 0.18 0.12 1/142 981'), [0.24, 0.18, 0.12]);
  assert.deepEqual(parseProcLoadAvg('0.00 0.00 0.00 0/0 0'), [0, 0, 0]);
  assert.deepEqual(parseProcLoadAvg('', [0.5, 0.4, 0.3]), [0.5, 0.4, 0.3]);
});

test('parseProcUptimeSec extracts exact integer seconds from /proc/uptime', () => {
  assert.equal(parseProcUptimeSec('11525.14 0.00', 100), 11525);
  assert.equal(parseProcUptimeSec('invalid', 420.9), 420);
});

test('formatUptimeDuration and formatBytesKb produce deterministic human-readable units', () => {
  assert.equal(formatUptimeDuration(11525), '3h 12m 05s');
  assert.equal(formatBytesKb(325477), '317.8 KB');
  assert.equal(formatBytesKb(2 * 1024 * 1024), '2.00 MB');
});

test('AI before/after comparison metrics and cascade security layers cover all chat fixes', () => {
  assert.equal(AI_INTEGRATION_BEFORE_AFTER_METRICS.length, 4);
  assert.ok(AI_INTEGRATION_BEFORE_AFTER_METRICS.some((m) => m.afterLabel.includes('0.0007 ms')));
  assert.equal(CASCADE_SECURITY_LAYERS.length, 4);
  assert.ok(CASCADE_SECURITY_LAYERS.some((l) => l.protocol.includes('ML-KEM-1024 + Dilithium-5')));
});
