import assert from 'node:assert/strict';
import test from 'node:test';
import {
  filterLinuxAiAddons,
  getLinuxAiSuiteSummary,
  LINUX_AI_ADDONS_CATALOG,
} from './linuxAiAddons';

test('LINUX_AI_ADDONS_CATALOG exposes 18 Ring-0 audited AI add-ons and programs including System_Mesh and pulled GitHub services', () => {
  const summary = getLinuxAiSuiteSummary();
  assert.equal(summary.suiteCode, 'LINUX-AI-INTEGRATION-SUITE-v10.0');
  assert.equal(summary.totalPrograms, 18);
  assert.equal(summary.auditedCount, 18);
  assert.ok(summary.avgLatencyMs > 0 && summary.avgLatencyMs < 0.5);
  assert.ok(summary.totalMemoryGb > 1);
  assert.equal(LINUX_AI_ADDONS_CATALOG.length, 18);
  assert.ok(LINUX_AI_ADDONS_CATALOG.some((p) => p.binaryName === 'omega-system-mesh-core.service'));
  assert.ok(LINUX_AI_ADDONS_CATALOG.some((p) => p.binaryName === 'omega-github-ai-bridge.service'));
  assert.ok(LINUX_AI_ADDONS_CATALOG.some((p) => p.binaryName === 'omega-continuous-daemon.service'));
  assert.ok(LINUX_AI_ADDONS_CATALOG.some((p) => p.binaryName === 'omega-omni-integration-orchestrator.service'));
  assert.ok(LINUX_AI_ADDONS_CATALOG.some((p) => p.binaryName === 'omega-enterprise-ai-controller.service'));
  assert.ok(LINUX_AI_ADDONS_CATALOG.some((p) => p.binaryName === 'nt-hybrid-gvisor-pe-wrapper'));
  assert.ok(LINUX_AI_ADDONS_CATALOG.some((p) => p.binaryName === 'omega-ai-ring0-tensor.ko'));
  assert.ok(LINUX_AI_ADDONS_CATALOG.some((p) => p.binaryName === 'ollama-ex1000-shm-daemon'));
  assert.ok(LINUX_AI_ADDONS_CATALOG.some((p) => p.binaryName === 'sqlite-wal-syncd'));
  assert.ok(LINUX_AI_ADDONS_CATALOG.some((p) => p.binaryName === 'ulhb-vr-physics-engine'));
});

test('filterLinuxAiAddons filters accurately by category and search query', () => {
  const aiRuntime = filterLinuxAiAddons('ai_runtime');
  assert.equal(aiRuntime.length, 5);
  assert.ok(aiRuntime.every((p) => p.category === 'ai_runtime'));

  const walSearch = filterLinuxAiAddons('all', 'sqlite');
  assert.equal(walSearch.length, 2);
  assert.ok(walSearch.some((p) => p.binaryName === 'sqlite-wal-syncd'));
  assert.ok(walSearch.some((p) => p.binaryName === 'omega-continuous-daemon.service'));

  const dsmSearch = filterLinuxAiAddons('sim_biosphere', 'DSM');
  assert.equal(dsmSearch.length, 1);
  assert.equal(dsmSearch[0].binaryName, 'ulhb-vr-physics-engine');
});
