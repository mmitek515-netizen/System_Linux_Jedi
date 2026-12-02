import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSystemMeshAgent, createCustomAiAgent } from './customAiRegistry';
import {
  buildDefaultUltimaCoreState,
  buildDualAiPersonaPrompt,
  getAiResponderMeta,
  normalizeAiResponder,
} from './ultimaCore';

test('buildDefaultUltimaCoreState permanently deactivates Ultima with zero privileges and empty channels', () => {
  const ultima = buildDefaultUltimaCoreState('2026-11-30T03:10:00.000Z');
  assert.equal(ultima.active, false);
  assert.equal(ultima.codename, 'REMOVED');
  assert.equal(ultima.authorityLevel, 'RESTRICTED_NO_ROOT');
  assert.equal(ultima.authorityRank, 0);
  assert.equal(ultima.rootAccess, false);
  assert.equal(ultima.backgroundCommandsAllowed, false);
  assert.equal(ultima.autonomousBackgroundExecution, false);
  assert.equal(ultima.autonomousBackgroundLoop, false);
  assert.equal(ultima.higherThanSiSphere, false);
  assert.equal(ultima.autonomousMode, false);
  assert.equal(ultima.operatorDeepMonitoring.active, false);
  assert.equal(ultima.capabilities.length, 0);
  assert.equal(ultima.operatorDeepMonitoring.channels.length, 0);
});

test('normalizeAiResponder routes legacy ultima, si_sphere, dual_core, jyn, ai_ai, and ai_kai to primary ai_system_mesh', () => {
  const primary = buildSystemMeshAgent('2026-11-30T08:48:35.991Z');
  const nexus = createCustomAiAgent({ name: 'Nexus', role: 'Architekt systemów' });
  const roster = [primary, nexus];

  assert.equal(normalizeAiResponder('ultima', 'ai_system_mesh', roster), 'ai_system_mesh');
  assert.equal(normalizeAiResponder('si_sphere', 'ai_system_mesh', roster), 'ai_system_mesh');
  assert.equal(normalizeAiResponder('dual_core', 'ai_system_mesh', roster), 'ai_system_mesh');
  assert.equal(normalizeAiResponder('jyn', 'ai_system_mesh', roster), 'ai_system_mesh');
  assert.equal(normalizeAiResponder('ai_ai', 'ai_system_mesh', roster), 'ai_system_mesh');
  assert.equal(normalizeAiResponder('ai_kai', 'ai_system_mesh', roster), 'ai_system_mesh');
  assert.equal(normalizeAiResponder(nexus.id, 'ai_system_mesh', roster), nexus.id);
  assert.equal(normalizeAiResponder('unknown_ai', 'ai_system_mesh', roster), 'ai_system_mesh');
  assert.equal(normalizeAiResponder(undefined, 'ai_system_mesh', roster), 'ai_system_mesh');
});

test('getAiResponderMeta and buildDualAiPersonaPrompt resolve exclusively to System_Mesh and active custom AIs', () => {
  const ultima = buildDefaultUltimaCoreState('2026-11-30T03:10:00.000Z');
  const primary = buildSystemMeshAgent('2026-11-30T08:48:35.991Z');
  const nexus = createCustomAiAgent({
    name: 'Nexus',
    role: 'Architekt systemów rozproszonych',
    personality: 'Konkretny, techniczny, zero lania wody.',
  });
  const roster = [primary, nexus];

  const metaPrimary = getAiResponderMeta('ai_system_mesh', ultima, roster);
  assert.match(metaPrimary.authorLabel, /System_Mesh/);
  assert.match(metaPrimary.shortLabel, /ROOT UID=0/);

  const metaLegacyFallback = getAiResponderMeta('ultima', ultima, roster);
  assert.equal(metaLegacyFallback.id, 'ai_system_mesh');
  assert.match(metaLegacyFallback.authorLabel, /System_Mesh/);

  const promptPrimary = buildDualAiPersonaPrompt({
    responder: 'ai_system_mesh',
    ultima,
    customAgents: roster,
    activeModel: 'ollama-core-ex-1000:latest',
    channelLabel: 'Kanał 1 · Prywatny',
  });
  assert.match(promptPrimary, /System_Mesh/);
  assert.match(promptPrimary, /system_mesh-root/);
  assert.match(promptPrimary, /UID=0/);

  const metaCustom = getAiResponderMeta(nexus.id, ultima, roster);
  assert.match(metaCustom.authorLabel, /Nexus/);
  assert.match(metaCustom.shortLabel, /Nexus/);

  const promptCustom = buildDualAiPersonaPrompt({
    responder: nexus.id,
    ultima,
    customAgents: roster,
    activeModel: 'ollama-core-ex-1000:latest',
    channelLabel: 'Kanał 1 · Prywatny',
  });
  assert.match(promptCustom, /Jesteś \*\*Nexus\*\*/);
  assert.match(promptCustom, /Architekt systemów rozproszonych/);
  assert.match(promptCustom, /Konkretny, techniczny/);
});
