import test from 'node:test';
import assert from 'node:assert/strict';
import { OmegaKernelStore } from '../core/omegaKernel';
import {
  AriaBackgroundCoordinator,
  clampAriaBackgroundIntervalMs,
  isAriaBackgroundEnabledInState,
  summarizeAriaBackgroundCycle,
} from './ariaBackgroundDaemon';

test('clampAriaBackgroundIntervalMs clamps within 5s..300s bounds', () => {
  assert.equal(clampAriaBackgroundIntervalMs(undefined), 20_000);
  assert.equal(clampAriaBackgroundIntervalMs(100), 5_000);
  assert.equal(clampAriaBackgroundIntervalMs(999_999), 300_000);
  assert.equal(clampAriaBackgroundIntervalMs(30_000), 30_000);
});

test('isAriaBackgroundEnabledInState remains false despite agent/background enable requests', () => {
  const store = new OmegaKernelStore();
  store.applyAriaGlobalIdentity();
  assert.equal(isAriaBackgroundEnabledInState(store.getState()), false);

  store.updateCustomAiAgent('aria', { backgroundAutonomy: false });
  assert.equal(isAriaBackgroundEnabledInState(store.getState()), false);

  store.updateCustomAiAgent('aria', { backgroundAutonomy: true });
  assert.equal(isAriaBackgroundEnabledInState(store.getState()), false);
});

test('AriaBackgroundCoordinator tracks cycles, toggle state, and real 9-ship fleet counts', () => {
  const store = new OmegaKernelStore();
  store.applyAriaGlobalIdentity();
  store.syncChatDeployedFleetExpansion({ liveJitter: false });
  store.executeUniversalCoreAction('enforce_omega_fleet_names');
  store.executeOmega1Action('isolate_external_fleet');
  store.executeFleetCommandAction('tpu_boost_sync', 'OMEGA-2');
  const base = store.getState();
  const nineShips =
    base.fleetShips.length >= 9
      ? base.fleetShips.slice(0, 9)
      : [
          ...base.fleetShips,
          ...Array.from({ length: 9 - base.fleetShips.length }, (_, idx) => ({
            ...base.fleetShips[base.fleetShips.length - 1],
            shipId: `OMEGA-${base.fleetShips.length + idx + 1}`,
            name: `OMEGA-${base.fleetShips.length + idx + 1} — Okręt Wsparcia`,
            status: 'DISCONNECTED_ISOLATED' as const,
          })),
        ];
  const nineMissions =
    base.fleetMissions.length >= 9
      ? base.fleetMissions.slice(0, 9)
      : [
          ...base.fleetMissions,
          ...Array.from({ length: 9 - base.fleetMissions.length }, (_, idx) => ({
            ...base.fleetMissions[base.fleetMissions.length - 1],
            missionId: `MSN-TEST-${idx + 1}`,
            status: 'STANDBY_ISOLATED' as const,
          })),
        ];
  const state = {
    ...base,
    fleetShips: nineShips.map((s, idx) => ({
      ...s,
      shipId: `OMEGA-${idx + 1}`,
      status: idx < 2 ? ('COMMISSIONED_ONLINE' as const) : ('DISCONNECTED_ISOLATED' as const),
    })),
    fleetMissions: nineMissions.map((m, idx) => ({
      ...m,
      status: idx < 2 ? ('ACTIVE' as const) : ('STANDBY_ISOLATED' as const),
    })),
  };

  const coord = new AriaBackgroundCoordinator(true, 15_000);
  assert.equal(coord.beginCycle(), true);
  assert.equal(coord.beginCycle(), false); // prevents concurrent overlap

  const record = coord.finishCycle(state, {
    geminiReady: true,
    trigger: 'startup',
    latencyMs: 4.32,
    nowMs: 1_700_000_000_000,
  });

  assert.equal(record.cycle, 1);
  assert.equal(record.totalShips, 9);
  assert.equal(record.onlineShips, 2);
  assert.equal(record.activeMissions, 2);
  assert.equal(record.geminiReady, true);

  const status = coord.getStatus();
  assert.equal(status.enabled, true);
  assert.equal(status.running, false);
  assert.equal(status.cyclesCompleted, 1);
  assert.equal(status.recentCycles.length, 1);
  assert.ok(status.nextRunIso);

  const disabled = coord.setEnabled(false);
  assert.equal(disabled.enabled, false);
  assert.equal(disabled.nextRunIso, null);

  const summary = summarizeAriaBackgroundCycle(state, {
    geminiReady: false,
    trigger: 'manual',
    cycleNumber: 2,
    latencyMs: 2.1,
  });
  assert.ok(summary.summary.includes('2/9 online'));
});

test('AriaBackgroundCoordinator gates autonomous proactive chat cadence and summarizes purged subsystems cleanly', () => {
  const store = new OmegaKernelStore();
  store.applyAriaGlobalIdentity();
  store.purgeSubsystems(['fleet', 'missions', 'biosphere']);
  const purgedState = store.getState();

  const purgedSummary = summarizeAriaBackgroundCycle(purgedState, {
    geminiReady: true,
    trigger: 'manual',
    cycleNumber: 1,
    latencyMs: 1.5,
  });
  assert.ok(purgedSummary.summary.includes('Flota USUNIĘTA (0)'));
  assert.ok(purgedSummary.summary.includes('Misje USUNIĘTE (0)'));

  const coord = new AriaBackgroundCoordinator(true, 20_000, false, 60_000);
  assert.equal(coord.shouldTriggerProactiveChat(1_700_000_000_000), false);

  coord.setProactiveChatEnabled(true);
  assert.equal(coord.shouldTriggerProactiveChat(1_700_000_000_000), true);

  coord.recordProactiveChatTurn(1_700_000_000_000);
  assert.equal(coord.shouldTriggerProactiveChat(1_700_000_030_000), false);
  assert.equal(coord.shouldTriggerProactiveChat(1_700_000_065_000), true);
  assert.equal(coord.getStatus().proactiveChatCount, 1);
  assert.equal(coord.getStatus().proactiveChatEnabled, true);
});
