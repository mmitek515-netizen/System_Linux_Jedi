import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLiveFleetSummary,
  computeShipSpacetimeCoordinates,
  getShipMissions,
  reconcileLiveFleetState,
} from './liveFleetSync.js';
import { OmegaKernelStore } from './omegaKernel.js';

test('reconcileLiveFleetState aligns all OMEGA ships 1:1 with ship missions and live online/isolated parity', () => {
  const store = new OmegaKernelStore();
  store.syncChatDeployedFleetExpansion({ liveJitter: false });
  store.applyAriaGlobalIdentity();
  const base = store.getState();

  // Ensure we test a full 9-ship OMEGA-1..OMEGA-9 fleet matching production snapshot
  const nineShips =
    base.fleetShips.length >= 9
      ? base.fleetShips.slice(0, 9)
      : [
          ...base.fleetShips,
          ...Array.from({ length: 9 - base.fleetShips.length }, (_, idx) => ({
            ...base.fleetShips[base.fleetShips.length - 1],
            shipId: `OMEGA-${base.fleetShips.length + idx + 1}`,
            name: `Omega_${base.fleetShips.length + idx + 1} — Okręt Wsparcia Taktycznego`,
          })),
        ];

  // Simulate OMEGA-1 online, OMEGA-2..9 isolated
  const shipsWithIsolation = nineShips.map((s, idx) => ({
    ...s,
    shipId: `OMEGA-${idx + 1}`,
    status: idx === 0 ? ('FLAGSHIP_ONLINE' as const) : ('DISCONNECTED_ISOLATED' as const),
  }));

  const reconciled = reconcileLiveFleetState({
    fleetShips: shipsWithIsolation,
    fleetMissions: base.fleetMissions,
    missions: base.missions,
    spaceOutposts: base.spaceOutposts,
  });

  assert.equal(reconciled.fleetShips.length, 9);
  assert.equal(reconciled.fleetMissions.length, 9);
  assert.equal(
    reconciled.fleetMissions.some((m) => /SVL-/i.test(m.leadShip)),
    false,
    'No legacy SVL-* ship references should remain in fleetMissions'
  );
  assert.equal(
    reconciled.fleetShips.some((s) => /\bDSM\b/i.test(s.name)),
    false,
    'No legacy DSM wording should remain in ship names'
  );
  assert.equal(reconciled.fleetMissions[0].status, 'ACTIVE');
  assert.equal(reconciled.fleetMissions[1].status, 'STANDBY_ISOLATED');
  assert.equal(reconciled.missions.every((m) => m.aiLead.includes('Aria')), true);

  const summary = computeLiveFleetSummary({
    ...base,
    fleetShips: reconciled.fleetShips,
    fleetMissions: reconciled.fleetMissions,
    missions: reconciled.missions,
    spaceOutposts: reconciled.spaceOutposts,
  });

  assert.equal(summary.totalShips, 9);
  assert.equal(summary.onlineShips, 1);
  assert.equal(summary.isolatedShips, 8);
  assert.equal(summary.activeFleetMissions, 1);
  assert.equal(summary.standbyFleetMissions, 8);
  assert.equal(summary.totalFleetMissions, 9);
  assert.equal(summary.totalCoreMissions, 4);
  assert.equal(summary.totalAllMissions, 13);
  assert.equal(summary.activeTotalMissions, 5);
  assert.ok(summary.onlinePowerMw > 0 && summary.onlinePowerMw < summary.totalPowerMw);

  // Bringing OMEGA-2 online immediately flips its mission to ACTIVE and updates live counts
  const twoOnline = reconciled.fleetShips.map((s) =>
    s.shipId === 'OMEGA-2' ? { ...s, status: 'COMMISSIONED_ONLINE' as const } : s
  );
  const reconciled2 = reconcileLiveFleetState({
    fleetShips: twoOnline,
    fleetMissions: reconciled.fleetMissions,
    missions: reconciled.missions,
    spaceOutposts: reconciled.spaceOutposts,
  });
  const summary2 = computeLiveFleetSummary({
    ...base,
    fleetShips: reconciled2.fleetShips,
    fleetMissions: reconciled2.fleetMissions,
    missions: reconciled2.missions,
    spaceOutposts: reconciled2.spaceOutposts,
  });
  assert.equal(summary2.onlineShips, 2);
  assert.equal(summary2.activeFleetMissions, 2);
  assert.equal(summary2.shipMissionMap['OMEGA-2']?.status, 'ACTIVE');
});

test('activating an isolated ship via tpu_boost_sync stays online across subsequent live sync polls', () => {
  const store = new OmegaKernelStore();
  store.syncChatDeployedFleetExpansion({ liveJitter: false });
  store.executeUniversalCoreAction('enforce_omega_fleet_names');
  store.executeOmega1Action('toggle_eu_shield');
  // Ensure external ships are isolated (isolate_external_fleet toggles isolation)
  if (store.getState().omega1Sovereign?.networkIsolated) {
    store.executeOmega1Action('isolate_external_fleet');
  }
  store.executeOmega1Action('isolate_external_fleet');
  const before = computeLiveFleetSummary(store.getState());
  assert.equal(before.onlineShips, 1);

  store.executeFleetCommandAction('tpu_boost_sync', 'OMEGA-2');
  const afterBoost = computeLiveFleetSummary(store.getState());
  assert.equal(afterBoost.onlineShips, 2);
  assert.equal(afterBoost.shipMissionMap['OMEGA-2']?.status, 'ACTIVE');

  // Subsequent live telemetry poll must NOT re-isolate OMEGA-2
  store.syncChatDeployedFleetExpansion({ liveJitter: true });
  const afterPoll = computeLiveFleetSummary(store.getState());
  assert.equal(afterPoll.onlineShips, 2);
  assert.equal(afterPoll.shipMissionMap['OMEGA-2']?.status, 'ACTIVE');
});

test('computeShipSpacetimeCoordinates returns 3D vector, velocity, and UWO for all OMEGA ships', () => {
  const store = new OmegaKernelStore();
  store.importAndLaunchSpacetimeFleetProject2026('test_spacetime_fleet');
  const state = store.getState();
  const ships = state.fleetShips;

  for (const ship of ships) {
    const coords = computeShipSpacetimeCoordinates(ship);
    assert.equal(coords.shipId, ship.shipId);
    assert.equal(coords.vector3d.length, 3);
    assert.ok(coords.vectorDisplay.includes('AU'));
    assert.ok(coords.orbitalVelocityKmS > 0);
    assert.ok(coords.uwoSingularityIndex > 0);
  }

  // OMEGA-1 specific checks
  const o1 = ships.find((s) => s.shipId === 'OMEGA-1') || ships[0];
  const o1Coords = computeShipSpacetimeCoordinates(o1);
  assert.equal(o1Coords.quantumResonanceGhz, 960.0);
  assert.equal(o1Coords.orbitalVelocityKmS, 7.66);
  assert.equal(o1Coords.inclinationDeg, 51.64);

  // Check missions per ship
  const o1Missions = getShipMissions('OMEGA-1', state);
  assert.ok(o1Missions.length >= 1);
  assert.ok(o1Missions.some((m) => m.isPrimary));
  assert.ok(o1Missions.some((m) => m.missionId.includes('OMEGA1') || m.codeName.includes('TARCZA')));
});

