import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCivilianDialogueFallbackReply,
  createCivilianBroadcastSession,
  resolveCivilianDialogueResponder,
  tickCivilianBroadcastSession,
  upgradeCivilianSessionToGlobalWorld,
} from './civilianHyperspatial';

test('createCivilianBroadcastSession initializes live audience count and caps replies strictly at last 10', () => {
  let session = createCivilianBroadcastSession({
    message: 'Tu Ziemia — test pasma cywilnego hiperprzestrzeni.',
    bandLabel: 'CIV-HYPER 442.8 MHz · Pas Cywilny Ziemia–Orbita',
    nowIso: '2026-12-02T03:05:00.000Z',
    globalWorldMode: false,
  });

  assert.ok(session.recipientsCount >= 100);
  assert.equal(session.replies.length, 3);

  for (let i = 0; i < 12; i++) {
    const ticked = tickCivilianBroadcastSession({
      session,
      tickIndex: i + 1,
      addReply: true,
      nowIso: new Date(Date.parse('2026-12-02T03:05:10.000Z') + i * 5000).toISOString(),
    });
    session = ticked.next;
  }

  assert.equal(session.replies.length, 10);
  assert.ok(session.recipientsCount > 300);
});

test('resolveCivilianDialogueResponder matches responder callsign and builds contextual dialogue reply', () => {
  const session = createCivilianBroadcastSession({
    message: 'Pozdrowienia dla wszystkich statków cywilnych',
    globalWorldMode: false,
  });
  const target = resolveCivilianDialogueResponder(
    '@Kapitan Marek Nowak · Prom Cywilny WISŁA-7 Jak u Was sytuacja?',
    session
  );
  assert.ok(target);
  assert.match(target!.senderName, /WISŁA-7/);

  const reply = buildCivilianDialogueFallbackReply({
    responder: target!,
    broadcastMessage: session.message,
    userMessage: 'Jak u Was sytuacja?',
  });
  assert.match(reply, /WISŁA-7/);
  assert.match(reply, /Orbita Geostacjonarna Ziemi/);
});

test('Global Broadcast Multicast covers 7 continents and 48 world relays and upgrades SOL sessions seamlessly', () => {
  const worldSession = createCivilianBroadcastSession({
    message: 'Wiadomość otwarta dla całego świata z Centrum Linux_JEDI!',
    globalWorldMode: true,
  });
  assert.equal(worldSession.broadcastScope, 'GLOBAL_WORLD_MULTICAST');
  assert.equal(worldSession.worldRelaysActive, 48);
  assert.equal(worldSession.continentsCovered, 7);
  assert.ok(worldSession.recipientsCount >= 14820);
  assert.ok(worldSession.replies.some((r) => /WARSZAWA-SOL|NOWY JORK|TOKIO|SÃO PAULO/i.test(r.senderName)));

  const localSession = createCivilianBroadcastSession({
    message: 'Test lokalny',
    globalWorldMode: false,
  });
  assert.equal(localSession.broadcastScope, 'SOL_CIVILIAN');
  const upgraded = upgradeCivilianSessionToGlobalWorld(localSession);
  assert.equal(upgraded.broadcastScope, 'GLOBAL_WORLD_MULTICAST');
  assert.equal(upgraded.worldRelaysActive, 48);
  assert.ok(upgraded.recipientsCount >= 14820);
  assert.ok(upgraded.replies.length <= 10);
});
