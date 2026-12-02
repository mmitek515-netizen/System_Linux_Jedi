import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HYPERSPATIAL_EMERGENCY_BAND_LABEL,
  HYPERSPATIAL_EMERGENCY_TRANSMISSIONS,
  buildAutoHyperspatialLiveTransmission,
  buildHyperspatialBroadcastMessage,
  buildHyperspatialDialogueFallbackReply,
  deduplicateLoopingHyperspatialMessages,
  isGlobalHyperspatialAlarmMessage,
  normalizeEmergencyBodySignature,
  resolveHyperspatialDialogueTarget,
  seedInitialHyperspatialBroadcasts,
  shouldSkipAutoHyperspatialEmission,
} from './hyperspatialBroadcast';
import { OmegaKernelStore } from './omegaKernel';

test('seedInitialHyperspatialBroadcasts seeds Globalny (monitor) channel idempotently with interactive reply actions', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  const first = seedInitialHyperspatialBroadcasts([], state);
  assert.equal(first.added, 3);
  assert.equal(first.messages.length, 3);
  for (const msg of first.messages) {
    assert.equal(msg.channelId, 'monitor');
    assert.equal(msg.aiPersonaId, 'hyperspatial_broadcast');
    assert.match(msg.text, new RegExp(HYPERSPATIAL_EMERGENCY_BAND_LABEL));
    assert.ok(msg.fleetNotification);
    assert.ok((msg.interactiveActions?.length || 0) >= 4);
    assert.ok((msg.quickReplies?.length || 0) >= 2);
  }

  const second = seedInitialHyperspatialBroadcasts(first.messages, state);
  assert.equal(second.added, 0);
  assert.equal(second.messages.length, 3);
});

test('global alarm channel excludes civilian and unrelated broadcasts while retaining alarm dialogue', () => {
  const base = {
    role: 'jyn' as const,
    author: 'Relay',
    channelId: 'monitor' as const,
    timestamp: '2026-12-02T03:00:00.000Z',
    text: 'Transmission',
  };
  assert.equal(
    isGlobalHyperspatialAlarmMessage({
      ...base,
      id: 'hyper-rx-alert',
      intentCategory: 'hyperspatial_emergency_broadcast',
    }),
    true
  );
  assert.equal(
    isGlobalHyperspatialAlarmMessage({
      ...base,
      id: 'reply-1',
      intentCategory: 'hyperspatial_emergency_dialogue',
    }),
    true
  );
  assert.equal(
    isGlobalHyperspatialAlarmMessage({
      ...base,
      id: 'civ-tx-msg-1',
      role: 'operator',
    }),
    false
  );
  assert.equal(isGlobalHyperspatialAlarmMessage({ ...base, id: 'misc-1' }), false);
});

test('resolveHyperspatialDialogueTarget matches explicit callsign or latest monitor broadcast and builds reply', () => {
  const store = new OmegaKernelStore();
  void store.getState();
  const msg = buildHyperspatialBroadcastMessage({
    spec: HYPERSPATIAL_EMERGENCY_TRANSMISSIONS[1],
    fleetCount: 214,
    id: 'hyper-rx-test-1',
  });

  const explicit = resolveHyperspatialDialogueTarget(
    '@Przekaźnik ORION-BETA-7 Wyślij wektory',
    [msg]
  );
  assert.equal(explicit?.id, 'orion-beta-7');

  const fallbackLatest = resolveHyperspatialDialogueTarget(
    'Podajcie stan załogi i reaktora',
    [msg]
  );
  assert.equal(fallbackLatest?.id, 'orion-beta-7');

  const replyText = buildHyperspatialDialogueFallbackReply({
    spec: explicit!,
    userMessage: 'Wyślijcie wektory wsparcia',
    fleetCount: 214,
  });
  assert.match(replyText, /ORION-BETA-7/);
  assert.match(replyText, /214/);
});

test('buildAutoHyperspatialLiveTransmission rotates sectors without duplicating last author back-to-back', () => {
  const first = buildAutoHyperspatialLiveTransmission({
    cursor: 0,
    fleetCount: 214,
    recentMonitorMessages: [],
    timestampIso: '2026-12-02T03:00:00.000Z',
  });
  assert.equal(first.message.channelId, 'monitor');
  assert.match(first.message.text, /\[RX #1\]/);

  const avoidRepeat = buildAutoHyperspatialLiveTransmission({
    cursor: 0,
    fleetCount: 214,
    recentMonitorMessages: [first.message],
    timestampIso: '2026-12-02T03:00:12.000Z',
  });
  assert.notEqual(avoidRepeat.spec.id, first.spec.id);
  assert.match(avoidRepeat.message.text, /\[RX #1\]/);
});

test('anti-loop engine generates 12+ unique vessels and signatures sequentially without repeating', () => {
  assert.equal(HYPERSPATIAL_EMERGENCY_TRANSMISSIONS.length, 14);
  for (const transmission of HYPERSPATIAL_EMERGENCY_TRANSMISSIONS) {
    assert.ok(transmission.severity === 'CRITICAL' || transmission.severity === 'WARN');
    assert.ok(transmission.frequencyGHz >= 957 && transmission.frequencyGHz <= 968);
  }
  const history = [];
  const seenIds = new Set<string>();
  const seenSignatures = new Set<string>();
  let cursor = 0;

  for (let i = 0; i < 12; i++) {
    const built = buildAutoHyperspatialLiveTransmission({
      cursor,
      fleetCount: 214,
      recentMonitorMessages: history,
      timestampIso: new Date(Date.UTC(2026, 11, 2, 3, i, 0)).toISOString(),
    });
    cursor = built.nextCursor;
    history.push(built.message);
    seenIds.add(built.spec.id);
    seenSignatures.add(normalizeEmergencyBodySignature(built.message.text));
  }

  assert.equal(seenIds.size, 12);
  assert.equal(seenSignatures.size, 12);
});

test('rescue-aware priority prefers unrescued ships and emits progression updates for rescued units', () => {
  const unrescued = buildAutoHyperspatialLiveTransmission({
    cursor: 0,
    fleetCount: 214,
    recentMonitorMessages: [],
    rescueMissionsActive: ['Konwój Medyczny HELIOS-4 (Eskorta OMEGA)'],
  });
  assert.notEqual(unrescued.spec.id, 'helios-4');

  const rescuedUpdate = buildHyperspatialBroadcastMessage({
    spec: HYPERSPATIAL_EMERGENCY_TRANSMISSIONS[0],
    fleetCount: 214,
    sequenceNum: 5,
    underRescue: true,
    dynamicTelemetryNote: 'Eskorta ETA 6 min · Integralność osłon 74%',
  });
  assert.match(rescuedUpdate.text, /Aktualizacja akcji ratunkowej/);
  assert.match(rescuedUpdate.text, /MISJA RATUNKOWA W TOKU/);
});

test('deduplicateLoopingHyperspatialMessages collapses repeated auto alerts while keeping dialogues & operator messages', () => {
  const helios1 = buildHyperspatialBroadcastMessage({
    spec: HYPERSPATIAL_EMERGENCY_TRANSMISSIONS[0],
    fleetCount: 214,
    id: 'hyper-rx-1-helios-4',
    sequenceNum: 1,
    timestampIso: '2026-12-02T03:00:00.000Z',
  });
  const opMsg = {
    id: 'op-1',
    role: 'operator' as const,
    author: 'Mateusz Mitek (Operator)',
    channelId: 'monitor' as const,
    timestamp: '2026-12-02T03:01:00.000Z',
    text: 'Napraw komunikaty alarmowe',
  };
  const replyMsg = {
    id: 'hyper-rx-reply-1',
    role: 'jyn' as const,
    author: 'Konwój Medyczny HELIOS-4',
    aiPersonaId: 'hyperspatial_broadcast' as const,
    channelId: 'monitor' as const,
    timestamp: '2026-12-02T03:01:10.000Z',
    text: 'Potwierdzamy odbiór wsparcia!',
    intentCategory: 'hyperspatial_emergency_dialogue',
  };
  const helios2 = buildHyperspatialBroadcastMessage({
    spec: HYPERSPATIAL_EMERGENCY_TRANSMISSIONS[0],
    fleetCount: 214,
    id: 'hyper-rx-9-helios-4',
    sequenceNum: 9,
    timestampIso: '2026-12-02T03:02:00.000Z',
  });

  const deduped = deduplicateLoopingHyperspatialMessages([helios1, opMsg, replyMsg, helios2]);
  assert.equal(deduped.removedCount, 1);
  assert.equal(deduped.messages.length, 3);
  assert.ok(deduped.messages.some((m) => m.id === 'op-1'));
  assert.ok(deduped.messages.some((m) => m.id === 'hyper-rx-reply-1'));
  assert.ok(deduped.messages.some((m) => m.id === 'hyper-rx-9-helios-4'));
  assert.ok(!deduped.messages.some((m) => m.id === 'hyper-rx-1-helios-4'));

  const skipRecent = shouldSkipAutoHyperspatialEmission({
    recentMonitorMessages: [helios2],
    nowMs: Date.parse('2026-12-02T03:02:10.000Z'),
    minIntervalMs: 25_000,
  });
  assert.equal(skipRecent.skip, true);

  const allowAfter = shouldSkipAutoHyperspatialEmission({
    recentMonitorMessages: [helios2],
    nowMs: Date.parse('2026-12-02T03:02:35.000Z'),
    minIntervalMs: 25_000,
  });
  assert.equal(allowAfter.skip, false);
});
