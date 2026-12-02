import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildLiveInlineChartFromState,
  deduplicateChatInteractiveActions,
  deduplicateChatProgressBars,
  enrichAiReplyWithInteractiveWidgets,
  parseAiInteractiveDirectives,
} from './chatInteractiveEngine';
import { OmegaKernelStore } from './omegaKernel';

test('parseAiInteractiveDirectives extracts buttons, progress bars, quick replies, and charts cleanly', () => {
  const raw = [
    'Zsynchronizowano piaskownicę NT-Linux gVisor z kryptografią ML-KEM-1024 + Dilithium-5.',
    '[PRZYCISK: Otwórz Moduły | tab:modules]',
    '[PRZYCISK: Motyw Bursztyn | theme:tactical_amber]',
    '[PRZYCISK: Tabela Modułów | layout:table]',
    '[PRZYCISK: Synchronizuj | sync:now]',
    '[PRZYCISK: Przebuduj Moduły | module:rebuild_all_visual]',
    '[PRZYCISK: Optymalizuj Flotę | fleet:optimize:SVL-640]',
    '[POSTĘP: Izolacja gVisor PQ | 100% | SECURED | Uruchom audyt bezpieczeństwa]',
    '[POSTĘP: Migracja Delta-9 | 88% | AKTYWNE]',
    '[WYKRES: resources]',
    '[ODPOWIEDŹ: Pokaż wykres mocy floty]',
    '[ODPOWIEDŹ: Przełącz motyw na kobalt]',
  ].join('\n');

  const parsed = parseAiInteractiveDirectives(raw);

  assert.equal(
    parsed.cleanedText,
    'Zsynchronizowano piaskownicę NT-Linux gVisor z kryptografią ML-KEM-1024 + Dilithium-5.'
  );
  assert.equal(parsed.interactiveActions.length, 6);
  assert.equal(parsed.interactiveActions[0].kind, 'tab');
  assert.equal(parsed.interactiveActions[0].payload, 'modules');
  assert.equal(parsed.interactiveActions[1].kind, 'theme');
  assert.equal(parsed.interactiveActions[1].payload, 'tactical_amber');
  assert.equal(parsed.interactiveActions[2].kind, 'layout');
  assert.equal(parsed.interactiveActions[2].payload, 'table');
  assert.equal(parsed.interactiveActions[3].kind, 'sync');
  assert.equal(parsed.interactiveActions[4].kind, 'module');
  assert.equal(parsed.interactiveActions[4].payload, 'rebuild_all_visual');
  assert.equal(parsed.interactiveActions[5].kind, 'fleet');
  assert.equal(parsed.interactiveActions[5].actionType, 'optimize');
  assert.equal(parsed.interactiveActions[5].targetShipId, 'SVL-640');

  assert.equal(parsed.progressBars.length, 2);
  assert.equal(parsed.progressBars[0].percent, 100);
  assert.equal(parsed.progressBars[0].tone, 'emerald');
  assert.equal(parsed.progressBars[0].commandPrompt, 'Uruchom audyt bezpieczeństwa');
  assert.equal(parsed.progressBars[1].percent, 88);
  assert.equal(parsed.progressBars[1].tone, 'cyan');

  assert.equal(parsed.requestedChartKind, 'resources');
  assert.deepEqual(parsed.quickReplies, [
    'Pokaż wykres mocy floty',
    'Przełącz motyw na kobalt',
  ]);
});

test('parseAiInteractiveDirectives treats plain targets as prompt actions', () => {
  const parsed = parseAiInteractiveDirectives('[BUTTON: Run Audit | prompt:Wykonaj pełny audyt Delta-9]');
  assert.equal(parsed.interactiveActions.length, 1);
  assert.equal(parsed.interactiveActions[0].kind, 'prompt');
  assert.equal(parsed.interactiveActions[0].payload, 'Wykonaj pełny audyt Delta-9');
});

test('buildLiveInlineChartFromState produces valid charts for resources, delta9, fleet, and biodomes', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  const resources = buildLiveInlineChartFromState('resources', state);
  assert.equal(resources.kind, 'system_resources');
  assert.equal(resources.points.length, 5);

  const delta9 = buildLiveInlineChartFromState('delta9', state);
  assert.equal(delta9.kind, 'delta9_tables');
  assert.ok(delta9.points.length >= 4);

  const fleet = buildLiveInlineChartFromState('fleet', state);
  assert.equal(fleet.kind, 'reactor_power');
  assert.ok(fleet.points.length >= 1);

  const biodomes = buildLiveInlineChartFromState('biodomes', state);
  assert.equal(biodomes.kind, 'oxygen_biodomes');
  assert.ok(biodomes.points.length >= 1);
});

test('enrichAiReplyWithInteractiveWidgets auto-populates widgets for Windows/sandbox & modules queries', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  const winEnriched = enrichAiReplyWithInteractiveWidgets({
    rawReply: 'Wdrożono bezpieczną piaskownicę NT-Linux gVisor z ML-KEM-1024 dla aplikacji Windows.',
    userMessage: 'To ulepsz proszę to rozwiązanie i pokaż statystyki',
    state,
  });

  assert.ok(winEnriched.interactiveActions.length >= 3);
  assert.ok(winEnriched.progressBars.length >= 2);
  assert.ok(winEnriched.quickReplies.length >= 2);
  assert.equal(winEnriched.inlineChart?.kind, 'system_resources');

  const guiEnriched = enrichAiReplyWithInteractiveWidgets({
    rawReply: 'Zaktualizowano wygląd 40 modułów i zsynchronizowano motyw GUI.',
    userMessage: 'Przebuduj moduły i zmień motyw',
    state,
  });

  assert.ok(guiEnriched.interactiveActions.some((a) => a.kind === 'tab' && a.payload === 'modules'));
  assert.ok(guiEnriched.interactiveActions.some((a) => a.kind === 'layout' && a.payload === 'table'));
  assert.ok(guiEnriched.quickReplies.length >= 2);

  // Tag-only AI reply must never leak raw [WYKRES: ...] into display text
  const tagOnly = enrichAiReplyWithInteractiveWidgets({
    rawReply: '[WYKRES: fleet]',
    userMessage: 'Skoczyli?',
    state,
  });
  assert.equal(tagOnly.text.includes('[WYKRES:'), false);
  assert.equal(tagOnly.inlineChart?.kind, 'reactor_power');
  assert.ok(tagOnly.interactiveActions.length >= 2);
});

test('deduplicateChatInteractiveActions and deduplicateChatProgressBars eliminate exact duplicates and disambiguate colliding IDs', () => {
  const actions = deduplicateChatInteractiveActions([
    {
      id: 'ai-act-1-tab-cockpit',
      label: 'Kokpit Główny',
      kind: 'tab',
      payload: 'cockpit',
      actionType: 'fleet_sync',
      tone: 'cyan',
    },
    {
      id: 'ai-act-1-tab-cockpit',
      label: 'Kokpit Główny',
      kind: 'tab',
      payload: 'cockpit',
      actionType: 'fleet_sync',
      tone: 'cyan',
    },
    {
      id: 'ai-act-1-tab-cockpit',
      label: 'Otwórz Kokpit Ring-0',
      kind: 'tab',
      payload: 'cockpit',
      actionType: 'fleet_sync',
      tone: 'emerald',
    },
  ]);

  assert.equal(actions.length, 2);
  assert.equal(actions[0].id, 'ai-act-1-tab-cockpit');
  assert.equal(actions[1].id, 'ai-act-1-tab-cockpit-2');

  const bars = deduplicateChatProgressBars([
    {
      id: 'ai-prog-1-100',
      label: 'Optymalizacja Responsywności',
      percent: 100,
      statusLabel: 'MAXIMUM BOOST',
      tone: 'emerald',
      commandPrompt: 'ZAKOŃCZONO',
    },
    {
      id: 'ai-prog-1-100',
      label: 'Optymalizacja Responsywności',
      percent: 100,
      statusLabel: 'MAXIMUM BOOST',
      tone: 'emerald',
      commandPrompt: 'ZAKOŃCZONO',
    },
    {
      id: 'ai-prog-1-100',
      label: 'Synchronizacja Modułów',
      percent: 100,
      statusLabel: 'OK',
      tone: 'emerald',
    },
  ]);

  assert.equal(bars.length, 2);
  assert.equal(bars[0].id, 'ai-prog-1-100');
  assert.equal(bars[1].id, 'ai-prog-1-100-2');
});

test('enrichAiReplyWithInteractiveWidgets never emits duplicate action or progress bar IDs when merging existing widgets', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  const enriched = enrichAiReplyWithInteractiveWidgets({
    rawReply: [
      'Zoptymalizowano responsywność interfejsu.',
      '[POSTĘP: Optymalizacja Responsywności | 100% | MAXIMUM BOOST | ZAKOŃCZONO]',
      '[PRZYCISK: Kokpit Główny | tab:cockpit]',
      '[PRZYCISK: 40 Modułów | tab:modules]',
    ].join('\n'),
    userMessage: 'Zoptymalizuj responsywność',
    state,
    existingProgressBars: [
      {
        id: 'ai-prog-1-100',
        label: 'Optymalizacja Responsywności',
        percent: 100,
        statusLabel: 'MAXIMUM BOOST',
        tone: 'emerald',
        commandPrompt: 'ZAKOŃCZONO',
      },
    ],
    existingActions: [
      {
        id: 'ai-act-1-tab-cockpit',
        label: 'Kokpit Główny',
        kind: 'tab',
        payload: 'cockpit',
        actionType: 'fleet_sync',
        tone: 'cyan',
      },
    ],
  });

  const barIds = enriched.progressBars.map((b) => b.id);
  const actIds = enriched.interactiveActions.map((a) => a.id);
  assert.equal(new Set(barIds).size, barIds.length);
  assert.equal(new Set(actIds).size, actIds.length);
  assert.equal(enriched.progressBars.length, 1);
  assert.equal(
    enriched.interactiveActions.filter((a) => a.label === 'Kokpit Główny').length,
    1
  );
});

test('parseAiInteractiveDirectives strips hallucinated call_number/send_message actions and parses terminal/chart targets', () => {
  const raw = [
    'Gotowe do pracy w Terminalu ROOT.',
    '[PRZYCISK: Nawiąż połączenie | fleet:call_number]',
    '[PRZYCISK: Wyślij wiadomość | fleet:send_message]',
    '[PRZYCISK: Terminal: uname -a | terminal:uname -a]',
    '[PRZYCISK: Pokaż Agentów | chart:agents]',
    '[WYKRES: terminal]',
  ].join('\n');

  const parsed = parseAiInteractiveDirectives(raw);
  assert.equal(parsed.interactiveActions.length, 2);
  assert.equal(parsed.interactiveActions[0].kind, 'terminal');
  assert.equal(parsed.interactiveActions[0].payload, 'uname -a');
  assert.equal(parsed.interactiveActions[1].kind, 'chart');
  assert.equal(parsed.interactiveActions[1].payload, 'agents');
  assert.equal(parsed.requestedChartKind, 'terminal');
});

test('buildLiveInlineChartFromState builds agents, terminal, and modules charts dynamically', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  const agents = buildLiveInlineChartFromState('agents', state);
  assert.equal(agents.kind, 'ai_agents');
  assert.equal(agents.visualStyle, 'donut');
  assert.ok(agents.points.length >= 1);

  const terminal = buildLiveInlineChartFromState('terminal', state);
  assert.equal(terminal.kind, 'terminal_activity');
  assert.equal(terminal.visualStyle, 'trend');
  assert.ok(terminal.points.length >= 2);

  const modules = buildLiveInlineChartFromState('modules', state);
  assert.equal(modules.kind, 'modules_health');
  assert.ok(modules.points.length >= 1);
});

test('enrichAiReplyWithInteractiveWidgets varies charts, actions, bars, and quickReplies across consecutive turns', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  const turn1 = enrichAiReplyWithInteractiveWidgets({
    rawReply: 'Sprawdzono obciążenie systemu i pamięć hosta.',
    userMessage: 'Pokaż statystyki CPU i RAM oraz raport',
    state,
    turnSeed: 1,
  });

  const turn2 = enrichAiReplyWithInteractiveWidgets({
    rawReply: 'Sprawdzono statystyki pracy systemu i terminala.',
    userMessage: 'Pokaż kolejne statystyki i wykres systemu',
    state,
    recentMessages: [
      {
        role: 'jyn',
        text: turn1.text,
        inlineChart: turn1.inlineChart,
        interactiveActions: turn1.interactiveActions,
        progressBars: turn1.progressBars,
        quickReplies: turn1.quickReplies,
      },
    ],
    turnSeed: 2,
  });

  assert.ok(turn1.inlineChart);
  assert.ok(turn2.inlineChart);
  assert.notEqual(turn2.inlineChart?.kind, turn1.inlineChart?.kind);
  assert.notDeepEqual(turn2.quickReplies, turn1.quickReplies);
  assert.notDeepEqual(
    turn2.interactiveActions.map((a) => a.label),
    turn1.interactiveActions.map((a) => a.label)
  );

  // Casual greeting does not spam identical 3 telemetry progress bars
  const casualTurn = enrichAiReplyWithInteractiveWidgets({
    rawReply: 'Cześć! W czym mogę pomóc w kokpicie Linux_Jedi?',
    userMessage: 'Cześć, jak się masz?',
    state,
    recentMessages: [
      {
        role: 'jyn',
        text: turn2.text,
        inlineChart: turn2.inlineChart,
        interactiveActions: turn2.interactiveActions,
        progressBars: turn2.progressBars,
        quickReplies: turn2.quickReplies,
      },
    ],
    turnSeed: 3,
  });

  assert.equal(casualTurn.progressBars.length, 0);
  assert.equal(casualTurn.inlineChart, undefined);
});


