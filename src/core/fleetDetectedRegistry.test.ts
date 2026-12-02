import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDetectedFleetRegistry, filterDetectedFleetRegistry } from './fleetDetectedRegistry';
import { OmegaKernelStore } from './omegaKernel';

test('buildDetectedFleetRegistry produces 218 detected ships (>214) with telemetry, shields, hull, mission, coordinates, and transmission', () => {
  const store = new OmegaKernelStore();
  store.syncFromChatHistory([
    {
      id: 'reg-1',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-12-02T05:52:00.694Z',
      text: 'Usuń wszystko z modułu flota i pokaz mi tam wykrywane okręty jest ich ponad 214 oraz ich telemetrie osłony kadłub misję polozenie transmisję do nich',
    },
    {
      id: 'reg-2',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-12-02T05:53:54.431Z',
      text: 'Terminal pokazuję 214 statków',
    },
  ]);
  const state = store.getState();

  const { vessels, summary } = buildDetectedFleetRegistry(state);

  assert.equal(summary.procRegistryCount, 214);
  assert.equal(summary.deepScanCount, 4);
  assert.equal(summary.totalDetectedCount, 218);
  assert.equal(vessels.length, 218);

  const flagshipId = state.fleetShips[0].shipId;
  const flagship = vessels.find((v) => v.shipId === flagshipId);
  assert.ok(flagship);
  assert.equal(flagship.source, 'flagship');
  assert.ok(flagship.reactorPowerMw > 0);
  assert.ok(flagship.shieldFrequencyGhz > 0);
  assert.ok(flagship.hullIntegrityPct > 0);
  assert.ok(flagship.missionCode.length > 0);
  assert.match(flagship.coordinates3d, /AU/);
  assert.ok(flagship.transmissionChannel.length > 0);

  const omega200 = vessels.find((v) => v.shipId === 'OMEGA-200');
  assert.ok(omega200);
  assert.equal(omega200.source, 'proc_registry');

  const cygnus = vessels.find((v) => v.shipId === 'RECON-KUI-215');
  assert.ok(cygnus);
  assert.equal(cygnus.source, 'deep_scan');

  const filtered = filterDetectedFleetRegistry(vessels, 'OMEGA-200', 'all');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].shipId, 'OMEGA-200');
});
