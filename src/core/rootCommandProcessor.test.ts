import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseRootSlashCommand,
  buildRootCommandPlan,
  buildUniversalRootReport,
  isPosixShellPayload,
} from './rootCommandProcessor';
import { OmegaKernelStore } from './omegaKernel';

test('parseRootSlashCommand extracts /root and /sudo payloads accurately', () => {
  const p1 = parseRootSlashCommand('/root sprawdź aktywne usługi systemd');
  assert.equal(p1.isRootCommand, true);
  assert.equal(p1.prefix, '/root');
  assert.equal(p1.payload, 'sprawdź aktywne usługi systemd');

  const p2 = parseRootSlashCommand('/sudo uname -a');
  assert.equal(p2.isRootCommand, true);
  assert.equal(p2.prefix, '/sudo');
  assert.equal(p2.payload, 'uname -a');

  const p3 = parseRootSlashCommand('Cześć, jak się masz?');
  assert.equal(p3.isRootCommand, false);
});

test('isPosixShellPayload distinguishes POSIX commands from Polish sentences', () => {
  assert.equal(isPosixShellPayload('uname -a'), true);
  assert.equal(isPosixShellPayload('ps aux'), true);
  assert.equal(isPosixShellPayload('free -h'), true);
  assert.equal(isPosixShellPayload('id'), true);
  assert.equal(isPosixShellPayload('wyrzuć wszystkie AI i zablokuj działanie w tle'), false);
  assert.equal(isPosixShellPayload('w systemie nie ma być żadnych AI'), false);
});

test('buildRootCommandPlan routes diverse /root commands to tailored categories without canned Aria hijack', () => {
  const purgePlan = buildRootCommandPlan('Wyrzuć wszystkie AI, usuń backdoory i zablokuj całkowicie działanie w tle. Ma odpowiadać tylko Linux_Jedi');
  assert.equal(purgePlan.category, 'purge_ai_and_backdoors');
  assert.equal(purgePlan.shouldPurgeAiAndBackdoors, true);
  assert.equal(purgePlan.shouldHardenMaxSecurity, true);

  const systemdPlan = buildRootCommandPlan('sprawdź aktywne usługi systemd i zweryfikuj czy linux-jedi-aria-hybrid.service jest usunięta');
  assert.equal(systemdPlan.category, 'systemd_services_processes');

  const secPlan = buildRootCommandPlan('przeanalizuj bezpieczeństwo bazy Delta-9 i zapory sieciowej dla sektora Mars');
  assert.equal(secPlan.category, 'security_firewall_audit');

  const shellPlan = buildRootCommandPlan('uname -a');
  assert.equal(shellPlan.category, 'posix_shell_exec');
  assert.equal(shellPlan.shouldRunShell, true);

  const customPlan = buildRootCommandPlan('przygotuj plan rotacji kluczy sprzętowych dla operatora');
  assert.equal(customPlan.category, 'custom_directive');
});

test('buildUniversalRootReport produces unique tailored reports for each /root command and NEVER claims AI Aria is active', () => {
  const store = new OmegaKernelStore();
  store.purgeAllAiEntitiesAndRemnants();
  const state = store.getState();

  const r1 = buildUniversalRootReport({
    rawInput: '/root wyrzuć wszystkie AI i zablokuj działanie w tle',
    plan: buildRootCommandPlan('wyrzuć wszystkie AI i zablokuj działanie w tle'),
    state,
    backgroundTimersActive: 0,
  });
  const r2 = buildUniversalRootReport({
    rawInput: '/root sprawdź aktywne usługi systemd i zweryfikuj linux-jedi-aria-hybrid.service',
    plan: buildRootCommandPlan('sprawdź aktywne usługi systemd i zweryfikuj linux-jedi-aria-hybrid.service'),
    state,
    backgroundTimersActive: 0,
  });
  const r3 = buildUniversalRootReport({
    rawInput: '/root przeanalizuj bezpieczeństwo bazy Delta-9 i zapory sieciowej dla sektora Mars',
    plan: buildRootCommandPlan('przeanalizuj bezpieczeństwo bazy Delta-9 i zapory sieciowej dla sektora Mars'),
    state,
    backgroundTimersActive: 0,
  });
  const r4 = buildUniversalRootReport({
    rawInput: '/root przygotuj plan rotacji certyfikatów dla węzła Linux_Jedi',
    plan: buildRootCommandPlan('przygotuj plan rotacji certyfikatów dla węzła Linux_Jedi'),
    state,
    backgroundTimersActive: 0,
  });
  const r5 = buildUniversalRootReport({
    rawInput: '/root uname -a',
    plan: buildRootCommandPlan('uname -a'),
    state,
    shellResult: {
      ok: true,
      command: 'uname -a',
      stdout: 'Linux linux-jedi 6.18.100-linux-jedi-omega1-ring0 x86_64 GNU/Linux',
      stderr: '',
      exitCode: 0,
      durationMs: 2.4,
    },
    backgroundTimersActive: 0,
  });

  // Every report must be unique and tailored to its exact command
  const replies = [r1.reply, r2.reply, r3.reply, r4.reply, r5.reply];
  assert.equal(new Set(replies).size, 5);

  // Check exact tailored content
  assert.match(r1.reply, /USUNIĘCIE AI, BACKDOORÓW/i);
  assert.match(r2.reply, /MASKED \/ REMOVED/i);
  assert.match(r3.reply, /SEKTOR MARS/i);
  assert.match(r3.reply, /Delta-9/i);
  assert.match(r4.reply, /rotacji certyfikatów/i);
  assert.match(r5.reply, /6\.18\.100-linux-jedi-omega1-ring0/);

  // Guarantee NO report ever claims AI Aria is connected or linux-jedi-aria-hybrid.service is active (running)
  for (const r of [r1, r2, r3, r4, r5]) {
    assert.equal(r.author, 'System Linux_Jedi (Ring-0 · ROOT UID=0 · 0 AI)');
    assert.doesNotMatch(r.reply, /AI Aria:\s*Podłączona/i);
    assert.doesNotMatch(r.reply, /linux-jedi-aria-hybrid\.service\s*[—-]\s*active\s*\(running\)/i);
  }
});
