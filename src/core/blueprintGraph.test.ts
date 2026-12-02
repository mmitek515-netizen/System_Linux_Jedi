import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createInitialBlueprintState,
  runBlueprintDependencyDiagnostic,
} from './blueprintGraph';
import { extractImageRequestsFromReply } from './chatMedia';
import { OmegaKernelStore } from './omegaKernel';
import {
  buildExpandedSyncProgressPool,
  parseInlineProgressLine,
} from './progressBars';

test('Blueprint UE5 dependency graph uses ai_root_commander with 10 nodes, 9 edges, and zero si_sphere_root or jyn_mitek_core remnants', () => {
  const initial = createInitialBlueprintState();
  assert.equal(initial.nodes.length, 10);
  assert.equal(initial.edges.length, 9);
  assert.equal(initial.nodes.some((n) => n.id === 'jyn_mitek_core'), false);
  assert.equal(initial.nodes.some((n) => n.id === 'si_sphere_root'), false);
  assert.equal(initial.nodes.some((n) => n.id === 'ai_root_commander'), true);

  const ch2Node = initial.nodes.find((n) => n.id === 'channel_monitor');
  assert.ok(ch2Node);
  assert.equal(ch2Node.title, 'Kanał 2 · GLOBAL');

  const nodeIds = new Set(initial.nodes.map((n) => n.id));
  for (const edge of initial.edges) {
    assert.equal(nodeIds.has(edge.fromNodeId), true, `Missing fromNodeId ${edge.fromNodeId}`);
    assert.equal(nodeIds.has(edge.toNodeId), true, `Missing toNodeId ${edge.toNodeId}`);
    assert.notEqual(edge.fromNodeId, 'jyn_mitek_core');
    assert.notEqual(edge.toNodeId, 'jyn_mitek_core');
    assert.notEqual(edge.fromNodeId, 'si_sphere_root');
  }

  const repaired = runBlueprintDependencyDiagnostic(initial, {
    fleetShipsCount: 8,
    dqstEquippedCount: 7,
    flagshipExcludedFromDqst: true,
    proactivePlaceholderFixed: true,
    siSphereAuthorityLevel: 'AI_ROOT_UID0',
    channelsConfiguredCount: 3,
  });

  assert.equal(repaired.systemHealthPct, 100);
  assert.equal(repaired.scansCompleted > initial.scansCompleted, true);
  assert.equal(repaired.diagnostics.length >= 3, true);
  assert.equal(repaired.nodes.length, 10);
  assert.equal(repaired.nodes.some((n) => n.id === 'jyn_mitek_core'), false);
  assert.equal(repaired.nodes.some((n) => n.id === 'si_sphere_root'), false);
  assert.equal(
    repaired.edges.some((e) => e.fromNodeId === 'ai_root_commander' && e.toNodeId === 'progress_engine'),
    true
  );
  assert.equal(repaired.nodes.find((n) => n.id === 'channel_monitor')?.title, 'Kanał 2 · GLOBAL');
});

test('OmegaKernelStore completely purges Ultima & SI_Sphere and boots in clean Zero-AI operator_root mode', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  assert.equal(state.customAiAgents.length, 0);
  assert.equal(state.siSphere.active, false);
  assert.equal(state.siSphere.authorityRank, 0);
  assert.equal(state.siSphere.auditLog.length, 0);
  assert.equal(state.siSphere.jynEvidenceRecords.length, 0);
  assert.equal(state.siSphere.activeResponder, 'operator_root');

  assert.equal(state.ultimaCore.active, false);
  assert.equal(state.ultimaCore.authorityRank, 0);
  assert.equal(state.ultimaCore.rootAccess, false);
  assert.equal(state.ultimaCore.backgroundCommandsAllowed, false);
  assert.equal(state.ultimaCore.autonomousBackgroundExecution, false);
  assert.equal(state.ultimaCore.autonomousBackgroundLoop, false);
  assert.equal(state.ultimaCore.autonomousMode, false);

  assert.equal(state.siSphere.channels.length, 4);
  assert.deepEqual(
    state.siSphere.channels.map((c) => c.channelId),
    ['private', 'monitor', 'broadcast', 'all']
  );

  const switched = store.updateSiSphereConfig({
    activeChannel: 'monitor',
    activeResponder: 'ultima',
  });
  assert.equal(switched.siSphere.activeChannel, 'monitor');
  assert.equal(switched.siSphere.activeResponder, 'operator_root');

  const audited = store.runSiSphereSecurityAudit('unit_test_audit');
  assert.equal(audited.siSphere.auditLog.length, 0);

  const bp = store.runBlueprintDiagnosticAndRepair('unit_test_bp');
  assert.equal(bp.blueprint.systemHealthPct, 100);
});

test('parseInlineProgressLine scrubs literal "Nazwa zadania" placeholder and expanded pool produces distinct tasks', () => {
  const scrubbed = parseInlineProgressLine('**Nazwa zadania:** [█████████░] 94%');
  assert.ok(scrubbed);
  assert.notEqual(scrubbed.label.toLowerCase(), 'nazwa zadania');
  assert.equal(scrubbed.percent, 94);

  const poolA = buildExpandedSyncProgressPool(9, 1);
  const poolB = buildExpandedSyncProgressPool(9, 2);
  assert.equal(poolA.length, 7);
  assert.equal(new Set(poolA.map((p) => p.label)).size, 7);
  assert.equal(poolA.some((p) => /nazwa zadania/i.test(p.label)), false);
  assert.notDeepEqual(
    poolA.map((p) => p.percent),
    poolB.map((p) => p.percent)
  );
});

test('extractImageRequestsFromReply converts [WIZUALIZACJA: BLUEPRINT ...] into technical_blueprint render request', () => {
  const input =
    'Generuję mapę systemu:\n[WIZUALIZACJA: BLUEPRINT PROJECT - MAPA DEPENDENCJI SYSTEMU OMEGA_OS]\nGotowe.';
  const extracted = extractImageRequestsFromReply(input);
  assert.equal(extracted.imageRequests.length, 1);
  assert.equal(extracted.imageRequests[0]?.style, 'technical_blueprint');
  assert.equal(extracted.cleanedText.includes('[WIZUALIZACJA:'), false);
});
