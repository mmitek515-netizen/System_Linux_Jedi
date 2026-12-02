import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildBioWareGalaxySnapshot,
  getGalacticRelayEdges,
  SEQUENTIAL_PIPELINE_BENCHMARKS,
} from './biowareGalaxy';
import { OmegaKernelStore } from './omegaKernel';

test('buildBioWareGalaxySnapshot generates 9 galactic nodes anchored on Omega_OS Ring-0 and maps all fleet ships', () => {
  const store = new OmegaKernelStore();
  store.syncChatDeployedFleetExpansion();
  const state = store.getState();
  const snapshot = buildBioWareGalaxySnapshot(state, 1);

  assert.equal(snapshot.projectCode, 'PROJECT-TACHYON-BIOWARE-APEX');
  assert.equal(snapshot.sectors.length, 9);
  assert.equal(snapshot.sectors[0].id, 'sec-omega-core');
  assert.equal(snapshot.swarmVectors.length, state.fleetShips.length);
  assert.ok(snapshot.avgTachyonLatencyMs < 1.0);
  assert.ok(snapshot.totalFleetPowerMw > 2000);
  assert.ok(snapshot.activeLinksCount >= 10);

  // Flagship SVL-640 stays in RING0_FLAGSHIP mode without DQST
  const flagship = snapshot.swarmVectors.find((v) => v.shipId === 'SVL-640');
  assert.ok(flagship);
  assert.equal(flagship.autonomyMode, 'RING0_FLAGSHIP');
  assert.equal(flagship.dqstActive, false);
  assert.equal(flagship.sectorId, 'sec-omega-core');

  // Other ships operate in SWARM_PREDICTIVE mode with DQST active
  const others = snapshot.swarmVectors.filter((v) => v.shipId !== flagship.shipId);
  assert.equal(others.length, state.fleetShips.length - 1);
  assert.ok(others.length >= 7);
  assert.ok(others.every((v) => v.autonomyMode === 'SWARM_PREDICTIVE' && v.dqstActive));
});

test('getGalacticRelayEdges returns unique undirected edges between valid galactic sectors', () => {
  const store = new OmegaKernelStore();
  const snapshot = buildBioWareGalaxySnapshot(store.getState(), 0);
  const edges = getGalacticRelayEdges(snapshot.sectors);

  assert.equal(edges.length, snapshot.activeLinksCount);
  const ids = new Set(edges.map((e) => e.id));
  assert.equal(ids.size, edges.length);
  assert.ok(edges.some((e) => e.from.id === 'sec-omega-core' || e.to.id === 'sec-omega-core'));
});

test('SEQUENTIAL_PIPELINE_BENCHMARKS accurately record before vs after sequential metrics', () => {
  assert.equal(SEQUENTIAL_PIPELINE_BENCHMARKS.length, 4);
  const latency = SEQUENTIAL_PIPELINE_BENCHMARKS.find((m) => m.id === 'tachyon_latency');
  assert.ok(latency);
  assert.ok(latency.afterValue < latency.beforeValue);
  const stability = SEQUENTIAL_PIPELINE_BENCHMARKS.find((m) => m.id === 'stream_stability');
  assert.ok(stability);
  assert.equal(stability.afterValue, 100.0);
});
