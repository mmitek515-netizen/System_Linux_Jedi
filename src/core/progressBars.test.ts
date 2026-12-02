import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDefaultInteractiveStreamTasks,
  buildInteractiveSyncProgressBars,
  computeThinkingProgress,
  parseInlineProgressLine,
} from './progressBars';

test('parseInlineProgressLine detects ASCII block progress bars with percentage', () => {
  const parsed = parseInlineProgressLine('**Analiza pasma:** [██████████] 100%');
  assert.ok(parsed);
  assert.equal(parsed.label, 'Analiza pasma');
  assert.equal(parsed.percent, 100);
  assert.equal(parsed.tone, 'purple');

  const partial = parseInlineProgressLine('• Ewakuacja APEX-SURVIVAL-SIM: [████░░░░░░] 40% (Pokład 3)');
  assert.ok(partial);
  assert.equal(partial.label, 'Ewakuacja APEX-SURVIVAL-SIM');
  assert.equal(partial.percent, 40);
  assert.equal(partial.detail, '(Pokład 3)');
  assert.equal(partial.tone, 'rose');
});

test('parseInlineProgressLine infers percentage when numeric % is omitted and ignores normal text', () => {
  const inferred = parseInlineProgressLine('Kalibracja THz/pHz: [██████----]');
  assert.ok(inferred);
  assert.equal(inferred.percent, 60);
  assert.equal(inferred.tone, 'emerald');

  assert.equal(parseInlineProgressLine('Normalna wiadomość bez paska [ok]'), null);
  assert.equal(parseInlineProgressLine(''), null);
});

test('computeThinkingProgress smoothly progresses through stages up to 96%', () => {
  const start = computeThinkingProgress(0);
  assert.equal(start.percent, 8);
  assert.equal(start.stageIndex, 0);

  const mid = computeThinkingProgress(3500);
  assert.equal(mid.percent > 50 && mid.percent < 90, true);
  assert.equal(mid.stageIndex >= 1, true);

  const late = computeThinkingProgress(30000);
  assert.equal(late.percent, 96);
  assert.equal(late.stageIndex, 3);
});

test('buildDefaultInteractiveStreamTasks and buildInteractiveSyncProgressBars isolate Ring-0 flagship in DQST count', () => {
  const tasks = buildDefaultInteractiveStreamTasks(8);
  assert.equal(tasks.length, 4);
  const dqstTask = tasks.find((t) => t.id === 'dqst_fleet');
  assert.ok(dqstTask);
  assert.equal(dqstTask.title.includes('7/8'), true);
  assert.equal(dqstTask.shortCode, 'DQST FLEET');

  const syncBars = buildInteractiveSyncProgressBars(8);
  assert.equal(syncBars.length, 4);
  assert.equal(syncBars.some((b) => b.label.includes('7/8 Ring-0')), true);
  assert.equal(syncBars.some((b) => b.label.includes('APEX-SURVIVAL-SIM')), true);
});
