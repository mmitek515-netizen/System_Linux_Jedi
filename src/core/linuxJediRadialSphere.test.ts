import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAllChatCommandsProcessedReport,
  buildDefaultRadialSphereV16State,
  buildRadialSphereDeploymentReport,
  buildRescueMissionTerminalReport,
  buildStrictLinuxJediIdentityReply,
  isProcessAllChatCommandsSyncIntent,
  isRadialSphereUpgradeCommand,
  isRescueMissionCommand,
  isWhoAmIChattingWithQuestion,
} from './linuxJediRadialSphere';
import { parsePurgeAllAiIntentFromText } from './customAiRegistry';

test('parsePurgeAllAiIntentFromText matches user chat command Wyrzuć wszystkie AI and Linux_Jedi only lock', () => {
  assert.equal(
    parsePurgeAllAiIntentFromText(
      'Wyrzuć wszystkie AI z tego systemu i zablokuj ich dostępy oraz działanie w tle'
    ),
    true
  );
  assert.equal(
    parsePurgeAllAiIntentFromText(
      '/root Wyrzuć wszystkie AI z tego systemu i zablokuj ich dostępy oraz działanie w tle. Na tym czacie ma odpowiadać tylko system Linux_Jedi'
    ),
    true
  );
  assert.equal(parsePurgeAllAiIntentFromText('Dodaj nowe AI do systemu'), false);
});

test('Radial-Sphere v16.0 intent detectors match user chat commands accurately', () => {
  assert.equal(
    isRadialSphereUpgradeCommand(
      'Stwórz najlepszy projekt aktualizacji Linux_Jedi i wdroz modyfikacje w oparciu o dane: sferę z której środka w każdą stronę idzie linia powinno to ci dać czas reakcji natychmiastowy i skrócić twoje operacje o 100%'
    ),
    true
  );
  assert.equal(isRescueMissionCommand('Wyślij misje ratunkową'), true);
  assert.equal(isRescueMissionCommand('Czy misja się powiodła? Pokaż raport w terminalu'), true);
  assert.equal(isRescueMissionCommand('Czy trwają jakieś obecnie misje ratunkowe?'), true);
  assert.equal(
    isProcessAllChatCommandsSyncIntent(
      'Przetworz wszystkie polecenia z czatu i synchronizuj system aby się przetworzyly i był aktualny'
    ),
    true
  );
  assert.equal(isWhoAmIChattingWithQuestion('To Ty Jyn czy jądro systemu Linux_Jedi? Z kim pisze?'), true);
  assert.equal(isWhoAmIChattingWithQuestion('Myślałem że piszę z jedi_linux'), true);
  assert.equal(isWhoAmIChattingWithQuestion('Na jakim modelu teraz odpowiadasz?'), true);
});

test('buildDefaultRadialSphereV16State builds 12 zero-hop spokes, 7 completed rescue missions, and 6 processed chat commands', () => {
  const state = buildDefaultRadialSphereV16State(true);
  assert.equal(state.version, 'v16.0-OMNI-SPHERE');
  assert.equal(state.hopReductionPct, 100);
  assert.equal(state.strictLinuxJediOnly, true);
  assert.equal(state.spokes.length, 12);
  assert.equal(state.rescueOperations.length, 7);
  assert.equal(state.processedCommands.length, 6);

  const sphereReport = buildRadialSphereDeploymentReport(state);
  assert.match(sphereReport, /v16\.0-OMNI-SPHERE/);
  assert.match(sphereReport, /0 przeskoków/);

  const rescueReport = buildRescueMissionTerminalReport(state, true);
  assert.match(rescueReport.replyText, /ALTAIR-MED-3/);
  assert.match(rescueReport.replyText, /SOLARIS-LIN-2/);
  assert.match(rescueReport.replyText, /AKTYWNE ALARMY: 0/);

  const syncReport = buildAllChatCommandsProcessedReport(state, 42);
  assert.match(syncReport, /CMD-01/);
  assert.match(syncReport, /CMD-06/);
  assert.match(syncReport, /SYSTEM_LINUX_JEDI_ONLY/);

  const identityReply = buildStrictLinuxJediIdentityReply(state, 'ring0');
  assert.match(identityReply, /System Linux_Jedi/);
  assert.match(identityReply, /0 aktywnych AI/);
});
