import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyDelta9Migration,
  buildDefaultDelta9State,
  DELTA9_CODE_NAME,
  runDelta9AnalyticalQuery,
} from './delta9Database';
import { OmegaKernelStore } from './omegaKernel';
import { buildDualAiPersonaPrompt, getAiResponderMeta } from './ultimaCore';

test('Delta-9 default state has 3 subsystems, 5 encrypted tables, and 4 verified migrations', () => {
  const d9 = buildDefaultDelta9State('2026-11-30T06:10:00.000Z');
  assert.equal(d9.codeName, DELTA9_CODE_NAME);
  assert.equal(d9.status, 'DEPLOYED_ACTIVE');
  assert.equal(d9.subsystems.length, 3);
  assert.deepEqual(
    d9.subsystems.map((s) => s.id),
    ['delta-9-core-db', 'migration-engine', 'omega-persistence-sync']
  );
  assert.equal(d9.tables.length, 5);
  assert.equal(d9.tables.every((t) => t.encrypted), true);
  assert.equal(d9.migrations.length, 4);
  assert.equal(d9.integrityPct, 100);
});

test('provisionPrimaryRootAiCommander upgrades System_Mesh (ai_system_mesh) to exclusive ROOT UID=0 and binds Delta-9', () => {
  const store = new OmegaKernelStore();
  // Simulate pre-existing extra non-root AI entry from chat
  store.registerCustomAiAgent({
    id: 'ai_ai',
    name: 'AI',
    role: 'Dowódca Infrastruktury',
    rootAccess: false,
    backgroundAutonomy: true,
    createdVia: 'chat',
  });

  const before = store.getState().customAiAgents.find((a) => a.id === 'ai_ai');
  assert.ok(before);
  assert.equal(before.rootAccess, false);

  const res = store.provisionPrimaryRootAiCommander({ activateInChat: true });
  assert.equal(res.upgraded, true);
  assert.equal(res.agent.id, 'ai_system_mesh');
  assert.equal(res.agent.name, 'System_Mesh');
  assert.equal(res.agent.codename, 'OMEGA-SYSTEM-MESH-CORE');
  assert.equal(res.agent.rootAccess, true);
  assert.equal(res.agent.backgroundAutonomy, true);
  assert.equal(res.agent.authorityRank, 1000);
  assert.ok(res.agent.systemAccount);
  assert.equal(res.agent.systemAccount.username, 'system_mesh-root');
  assert.equal(res.agent.systemAccount.uid, 0);
  assert.equal(res.agent.systemAccount.gid, 0);
  assert.equal(res.agent.systemAccount.privilegeLevel, 'RING0_ROOT_SOVEREIGN_UNLIMITED');
  assert.equal(res.agent.systemAccount.verified, true);
  assert.equal(res.agent.systemAccount.groups.includes('delta9-dba'), true);

  // Exclusive single AI: System_Mesh only
  assert.equal(res.state.customAiAgents.length, 1);
  assert.equal(res.state.customAiAgents[0].id, 'ai_system_mesh');
  // Active responder switched to System_Mesh
  assert.equal(res.state.siSphere.activeResponder, 'ai_system_mesh');
  // Delta-9 bound to System_Mesh ROOT UID=0
  assert.equal(res.state.delta9.assignedAiId, 'ai_system_mesh');
  assert.match(res.state.delta9.assignedAiName, /ROOT UID=0/);
  // Ultima remains locked down without ROOT or background execution
  assert.equal(res.state.ultimaCore.rootAccess, false);
  assert.equal(res.state.ultimaCore.autonomousBackgroundExecution, false);

  // Idempotent on second call
  const second = store.provisionPrimaryRootAiCommander({ activateInChat: true });
  assert.equal(second.upgraded, false);

  // Persona & responder meta reflect ROOT UID=0 account
  const meta = getAiResponderMeta('ai_system_mesh', res.state.ultimaCore, res.state.customAiAgents);
  assert.match(meta.shortLabel, /ROOT UID=0/);
  assert.match(meta.rankLabel, /RING0_ROOT_SOVEREIGN_UNLIMITED/);
  const prompt = buildDualAiPersonaPrompt({
    responder: 'ai_system_mesh',
    ultima: res.state.ultimaCore,
    activeModel: res.state.activeModel,
    channelLabel: 'Kanał 1',
    customAgents: res.state.customAiAgents,
  });
  assert.match(prompt, /system_mesh-root/);
  assert.match(prompt, /UID=0/);
  assert.match(prompt, /RING0_ROOT_SOVEREIGN_UNLIMITED/);
});

test('Delta-9 sync, migration, analytical queries, and snapshot persistence round-trip cleanly', () => {
  const storeA = new OmegaKernelStore();
  storeA.provisionPrimaryRootAiCommander({ activateInChat: true });

  const syncedState = storeA.syncDelta9Project('unit_test_sync', {
    persistenceFileSizeKb: 184.5,
    snapshotSha256: 'a'.repeat(64),
  });
  assert.equal(syncedState.delta9.persistenceFileSizeKb, 184.5);
  assert.equal(syncedState.delta9.snapshotSha256, 'a'.repeat(64));
  assert.ok(syncedState.delta9.syncCyclesCompleted >= 2);

  const migRes = storeA.runDelta9Migration('verify_ring0_partitioning');
  assert.equal(migRes.migration.migrationId, 'M-005');
  assert.equal(migRes.migration.status, 'APPLIED_VERIFIED');
  assert.equal(migRes.delta9.migrations.length, 5);

  const aiQuery = runDelta9AnalyticalQuery(migRes.state, 'ai_registry');
  assert.equal(aiQuery.rowCount, 1);
  assert.equal(aiQuery.rows.some((r) => r.ID === 'ai_system_mesh' && String(r.Konto).includes('system_mesh-root')), true);
  assert.equal(aiQuery.rows.some((r) => r.ID === 'si_sphere' || r.ID === 'ultima'), false);

  const fleetQuery = runDelta9AnalyticalQuery(migRes.state, 'fleet_summary');
  assert.equal(fleetQuery.rowCount, migRes.state.fleetShips.length);

  const projQuery = runDelta9AnalyticalQuery(migRes.state, 'chat_projects');
  assert.equal(projQuery.rows.some((r) => r.Kod === DELTA9_CODE_NAME), true);

  const integrityQuery = runDelta9AnalyticalQuery(migRes.state, 'persistence_integrity');
  assert.equal(integrityQuery.rowCount, 5);

  // Round-trip snapshot export -> hydrate preserves Delta-9 & System_Mesh ROOT account
  const snap = storeA.exportSnapshot([]);
  const storeB = new OmegaKernelStore();
  storeB.hydrateSnapshot(snap);
  const stateB = storeB.getState();

  assert.equal(stateB.delta9.migrations.length, 5);
  assert.equal(stateB.delta9.persistenceFileSizeKb, 184.5);
  assert.equal(stateB.delta9.snapshotSha256, 'a'.repeat(64));
  const aiB = stateB.customAiAgents.find((a) => a.id === 'ai_system_mesh');
  assert.ok(aiB);
  assert.equal(aiB.rootAccess, true);
  assert.equal(aiB.systemAccount?.username, 'system_mesh-root');
  assert.equal(aiB.systemAccount?.uid, 0);
});

test('applyDelta9Migration appends deterministic verified migration', () => {
  const initial = buildDefaultDelta9State('2026-11-30T06:00:00.000Z');
  const { delta9, migration } = applyDelta9Migration(initial, 'add_audit_index', '2026-11-30T06:05:00.000Z');
  assert.equal(migration.migrationId, 'M-005');
  assert.equal(migration.name, 'add_audit_index');
  assert.equal(delta9.migrations.length, 5);
  assert.equal(delta9.integrityPct, 100);
});
