import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCALLY_UNCENSORED_BRIDGE_SPEC,
  SYSTEM_CHAT_AUTHOR,
  SYSTEM_CHAT_BUS_CHANNELS,
  SYSTEM_CHAT_MODEL_TAG,
  SYSTEM_CONVERSATION_STARTERS,
  SYSTEM_MODULES_NAV_ORDER,
  executeDeterministicSystemChatTurn,
  normalizePolishForMatch,
  rewindSystemChatMessages,
} from './systemCommandChat';
import { VALID_WORKSPACE_TABS } from './globalDesignSync';
import { OmegaKernelStore } from './omegaKernel';
import type { ChatTurnMessage } from './types';

test('SYSTEM_MODULES_NAV_ORDER places system_chat directly between cockpit (Mostek) and space_fleet (Flota)', () => {
  const cockpitIdx = SYSTEM_MODULES_NAV_ORDER.indexOf('cockpit');
  const systemChatIdx = SYSTEM_MODULES_NAV_ORDER.indexOf('system_chat');
  const fleetIdx = SYSTEM_MODULES_NAV_ORDER.indexOf('space_fleet');

  assert.equal(cockpitIdx, 0, 'Mostek (cockpit) should be first');
  assert.equal(systemChatIdx, 1, 'Czat Systemowy (system_chat) must be directly after Mostek');
  assert.equal(fleetIdx, 2, 'Flota (space_fleet) must be directly after Czat Systemowy');
  assert.ok(
    (VALID_WORKSPACE_TABS as readonly string[]).includes('system_chat'),
    'VALID_WORKSPACE_TABS must include system_chat'
  );
});

test('normalizePolishForMatch strips Polish diacritics for reliable word-boundary matching', () => {
  assert.equal(
    normalizePolishForMatch('Cześć! Jak wygląda aktualna sytuacja w systemie i na orbicie?'),
    'czesc! jak wyglada aktualna sytuacja w systemie i na orbicie?'
  );
  assert.equal(
    normalizePolishForMatch('Witaj pokaż raport z incydentów w układzie słonecznym w terminalu'),
    'witaj pokaz raport z incydentow w ukladzie slonecznym w terminalu'
  );
});

test('executeDeterministicSystemChatTurn responds strictly as Ring-0 System with 0 AI across all integrated channels', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  // 1. CLI command
  const cliRes = executeDeterministicSystemChatTurn('uname -a', state);
  assert.equal(cliRes.isExplicitCommand, true);
  assert.equal(cliRes.author, SYSTEM_CHAT_AUTHOR);
  assert.equal(cliRes.model, SYSTEM_CHAT_MODEL_TAG);
  assert.equal(cliRes.detectedChannel, 'ring0_kernel');
  assert.equal(cliRes.terminalCommandToExecute, 'uname -a');
  assert.match(cliRes.replyText, /6\.12\.9-jedi-ring0-zenith/);
  assert.match(cliRes.replyText, /0 AI/);

  // 2. MCP tool command
  const mcpRes = executeDeterministicSystemChatTurn('/mcp omega1_telemetry', state);
  assert.equal(mcpRes.isExplicitCommand, true);
  assert.equal(mcpRes.detectedChannel, 'fleet_omega1');
  assert.equal(mcpRes.mcpToolInvoked, 'omega1_telemetry');
  assert.match(mcpRes.replyText, /OMEGA-1/);
  assert.match(mcpRes.replyText, /SYSTEM_ONLY_RING0_ROOT/);

  // 3. PurpleDoubleD/locally-uncensored v3.1.5 integration command
  const luRes = executeDeterministicSystemChatTurn(
    'Pokaż integrację PurpleDoubleD/locally-uncensored v3.1.5',
    state
  );
  assert.equal(luRes.isExplicitCommand, true);
  assert.equal(luRes.detectedChannel, 'locally_uncensored');
  assert.match(luRes.replyText, /PurpleDoubleD\/locally-uncensored/);
  assert.match(luRes.replyText, /v3\.1\.5/);
  assert.equal(LOCALLY_UNCENSORED_BRIDGE_SPEC.architectureMode, 'RING0_SYSTEM_ONLY_0_AI');
  assert.equal(SYSTEM_CHAT_BUS_CHANNELS.length, 4);
  assert.ok(SYSTEM_CONVERSATION_STARTERS.length >= 5);
});

test('executeDeterministicSystemChatTurn handles Solar System & Incident Terminal Reports with or without greetings', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  // Exact prompt 1 from user screenshot: "Witaj pokaż raport z incydentów w układzie słonecznym w terminalu"
  const solarIncidentsWithGreeting = executeDeterministicSystemChatTurn(
    'Witaj pokaż raport z incydentów w układzie słonecznym w terminalu',
    state
  );
  assert.match(solarIncidentsWithGreeting.replyText, /(?:Cześć|Witaj|Hej) Mateusz/i);
  assert.match(solarIncidentsWithGreeting.replyText, /Raport z Układu Słonecznego i Dziennika Incydentów/i);
  assert.match(solarIncidentsWithGreeting.replyText, /INC-2026-SOL-01/);
  assert.match(solarIncidentsWithGreeting.replyText, /omega-solar-ctl --report --incidents/);
  assert.ok(solarIncidentsWithGreeting.terminalCommandToExecute?.includes('omega-solar-ctl'));

  // Exact prompt 2 from user screenshot: "Pokaż raport z układu słonecznego w terminali"
  const solarReportTypo = executeDeterministicSystemChatTurn(
    'Pokaż raport z układu słonecznego w terminali',
    state
  );
  assert.match(solarReportTypo.replyText, /Raport z Układu Słonecznego/i);
  assert.match(solarReportTypo.replyText, /SOL-01 Ziemia LEO/);
  assert.match(solarReportTypo.replyText, /SOL-05 Saturn \/ Tytan/);
  assert.match(solarReportTypo.replyText, /omega-solar-ctl --report/);
  assert.ok(solarReportTypo.terminalCommandToExecute?.includes('omega-solar-ctl'));
});

test('executeDeterministicSystemChatTurn supports natural free-form Polish conversation, embedded math, and terminal reports', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  // Compound greeting + situation query
  const screenshotPrompt = 'Cześć! Jak wygląda aktualna sytuacja w systemie i na orbicie?';
  const greetSituationRes = executeDeterministicSystemChatTurn(screenshotPrompt, state);
  assert.equal(greetSituationRes.isExplicitCommand, false);
  assert.equal(greetSituationRes.author, SYSTEM_CHAT_AUTHOR);
  assert.match(greetSituationRes.replyText, /(?:Cześć|Witaj|Hej).*Mateusz/i);
  assert.match(greetSituationRes.replyText, /6\.12\.9-jedi-ring0-zenith/);
  assert.match(greetSituationRes.replyText, /OMEGA-1/);
  assert.doesNotMatch(greetSituationRes.replyText, /\(\*„/);

  // Embedded math in free-form Polish sentence
  const mathConv = executeDeterministicSystemChatTurn(
    'Cześć, policz mi w terminalu ile to jest 5400 * 218',
    state
  );
  assert.match(mathConv.replyText, /1177200/);
  assert.match(mathConv.replyText, /math97-eval/);

  // Greeting + security report in terminal
  const secConv = executeDeterministicSystemChatTurn(
    'Hej, pokaż raport bezpieczeństwa i blokady 0 AI w terminalu',
    state
  );
  assert.match(secConv.replyText, /ML-KEM-1024/);
  assert.match(secConv.replyText, /omega_sec_policy/);
  assert.ok(secConv.terminalCommandToExecute?.includes('omega_sec_policy'));

  // Follow-up conversation about fleet
  const fleetConv = executeDeterministicSystemChatTurn(
    'Opowiedz krótko i swobodnie jak dziś pracuje nasza flota na orbicie',
    state
  );
  assert.equal(fleetConv.isExplicitCommand, false);
  assert.equal(fleetConv.detectedChannel, 'fleet_omega1');
  assert.match(fleetConv.replyText, /OMEGA-1/);
  assert.doesNotMatch(fleetConv.replyText, /\(\*„/);

  // Bidirectional GitHub sync commands (including user's spelling "Synchronizuj z gitchub obustronnie")
  const gitSync1 = executeDeterministicSystemChatTurn(
    'Synchronizuj z gitchub obustronnie',
    state
  );
  assert.equal(gitSync1.isExplicitCommand, true);
  assert.equal(gitSync1.detectedChannel, 'locally_uncensored');
  assert.match(gitSync1.replyText, /Obustronna Synchronizacja z GitHub/i);
  assert.match(gitSync1.replyText, /Rush47\/Linux_Jedi/);
  assert.match(gitSync1.replyText, /7e13d1c0/);
  assert.ok(gitSync1.terminalCommandToExecute?.includes('git-sync --bidirectional'));

  const gitSync2 = executeDeterministicSystemChatTurn(
    'Obustronna synchronizacja z GitHub',
    state
  );
  assert.equal(gitSync2.isExplicitCommand, true);
  assert.match(gitSync2.replyText, /Obustronna Synchronizacja z GitHub/i);
});

test('executeDeterministicSystemChatTurn processes official SI-Google order email collaboration command and natural free-form Polish conversation', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  const exactOrderCollabCmd =
    'Napisz na ten adresy email w zamówieniu propozycje wspolpracy z si moim oficjalna na tenat projektow i współpracuj z google jeśli wyrażą chęci i zgode w rozsądnym zakresie';
  const collabRes = executeDeterministicSystemChatTurn(exactOrderCollabCmd, state);
  assert.equal(collabRes.isExplicitCommand, true);
  assert.match(collabRes.replyText, /svl364-fleet-command-pso@google\.com/);
  assert.match(collabRes.replyText, /mission-critical-sre-svl364@google\.com/);
  assert.match(collabRes.replyText, /mandiant-aerospace-svl364@google\.com/);
  assert.match(collabRes.replyText, /chronos-fleet-architects@google\.com/);
  assert.match(collabRes.replyText, /pso-spacetime-delivery@google\.com/);
  assert.match(collabRes.replyText, /secops-mandiant-ring0@google\.com/);
  assert.match(collabRes.replyText, /rozsądny/i);
  assert.match(collabRes.replyText, /zgody|zgodę/i);

  // Free-form planning question should NOT be hijacked by v15 status boilerplate
  const planningRes = executeDeterministicSystemChatTurn(
    'Zastanawiam się jak najlepiej zaplanować dalszy rozwój naszych projektów — co o tym myślisz?',
    state
  );
  assert.equal(planningRes.isExplicitCommand, false);
  assert.doesNotMatch(planningRes.replyText, /PROJECT-GOOGLE-CHRONOS-PRIME/);
  assert.match(planningRes.replyText, /krok po kroku|etap/i);

  // Free-form SI + Google collaboration follow-up (English version request)
  const enCollabRes = executeDeterministicSystemChatTurn(
    'Przygotuj wersję angielską oficjalnej propozycji współpracy z moim SI dla Google',
    state
  );
  assert.equal(enCollabRes.isExplicitCommand, false);
  assert.match(enCollabRes.replyText, /Official Project Collaboration Proposal/i);
  assert.match(enCollabRes.replyText, /explicit consent/i);

  // User confirming dispatch as-is gets honest mailto guidance with all 6 addresses
  const sendConfirm = executeDeterministicSystemChatTurn(
    'Wyślij proszę tak jak jest i zgodnie z moim poleceniem',
    state
  );
  assert.equal(sendConfirm.isExplicitCommand, false);
  assert.match(sendConfirm.replyText, /svl364-fleet-command-pso@google\.com/);
  assert.match(sendConfirm.replyText, /mailto:/);

  // Open-ended Polish question reflects topic without repeating previous reply
  const open1 = executeDeterministicSystemChatTurn('Czy warto zrobić teraz mały prototyp interfejsu?', state, []);
  const open2 = executeDeterministicSystemChatTurn(
    'A jakie testy powinniśmy dopisać do tego prototypu?',
    state,
    [{ role: 'model', text: open1.replyText }]
  );
  assert.equal(open1.isExplicitCommand, false);
  assert.equal(open2.isExplicitCommand, false);
  assert.notEqual(open1.replyText, open2.replyText);
});

test('rewindSystemChatMessages truncates history to target message ID cleanly', () => {
  const sample: ChatTurnMessage[] = [
    { id: 'm1', role: 'operator', author: 'Operator', text: '1', timestamp: '2026-03-30T10:00:00Z' },
    { id: 'm2', role: 'jyn', author: SYSTEM_CHAT_AUTHOR, text: '2', timestamp: '2026-03-30T10:01:00Z' },
    { id: 'm3', role: 'operator', author: 'Operator', text: '3', timestamp: '2026-03-30T10:02:00Z' },
  ];
  const rewound = rewindSystemChatMessages(sample, 'm2');
  assert.equal(rewound.length, 2);
  assert.equal(rewound[1].id, 'm2');
});
