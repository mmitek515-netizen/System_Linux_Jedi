import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRemoteDesktopSnapshotSvg,
  buildRemoteTargetDirectory,
  OMEGA_REMOTE_LINK_BIN_PATH,
  OMEGA_REMOTE_LINK_CODE,
  OMEGA_REMOTE_LINK_ENDPOINT,
  sanitizeChatDisplayText,
} from './omegaRemoteLink';
import { OmegaKernelStore } from './omegaKernel';

test('buildRemoteTargetDirectory builds all 17 remote nodes (6 ships + 6 outposts + 5 biodomes)', () => {
  const store = new OmegaKernelStore();
  const s = store.getState();
  const targets = buildRemoteTargetDirectory(s);

  assert.equal(targets.length, 17);
  assert.equal(targets.filter((t) => t.kind === 'ship').length, 6);
  assert.equal(targets.filter((t) => t.kind === 'outpost').length, 6);
  assert.equal(targets.filter((t) => t.kind === 'biodome').length, 5);

  const flagship = targets.find((t) => t.id === 'SVL-640');
  assert.equal(flagship?.endpoint, OMEGA_REMOTE_LINK_ENDPOINT);
});

test('buildRemoteDesktopSnapshotSvg renders grounded SVG for any target node', () => {
  const store = new OmegaKernelStore();
  const s = store.getState();
  const svg = buildRemoteDesktopSnapshotSvg(s, 'EUROPA-PRIME');
  assert.ok(svg.startsWith('<svg '));
  assert.ok(svg.includes(OMEGA_REMOTE_LINK_CODE));
  assert.ok(svg.includes('Europa Prime'));
  assert.ok(svg.includes(s.groundTruth.groundTruthSha256.slice(0, 16)));
});

test('sanitizeChatDisplayText strips raw LLM HTML spans while keeping text intact', () => {
  const raw = 'Status: <span style="color: #00ff00;">**IS DONE**</span><br/>OK';
  const cleaned = sanitizeChatDisplayText(raw);
  assert.equal(cleaned, 'Status: **IS DONE**\nOK');
  assert.ok(!cleaned.includes('<span'));
});

test('OmegaKernelStore executes OMEGA-REMOTE-LINK actions and persists state across restarts', () => {
  const store = new OmegaKernelStore();
  assert.equal(store.getState().omegaRemoteLink.binaryPath, OMEGA_REMOTE_LINK_BIN_PATH);

  const openRes = store.executeFleetCommandAction('remote_open_session', 'EUROPA-PRIME');
  assert.equal(openRes.ok, true);
  assert.equal(openRes.state.omegaRemoteLink.activeTargetId, 'OUTPOST-EUROPA-PRIME');
  assert.equal(openRes.state.omegaRemoteLink.sessionsLaunched, 2);

  const auditRes = store.executeFleetCommandAction('remote_audit_db');
  assert.equal(auditRes.ok, true);
  assert.equal(auditRes.state.omegaRemoteLink.dataLakeAuditsCount, 2);

  const ghRes = store.executeFleetCommandAction('remote_github_sync');
  assert.equal(ghRes.ok, true);
  assert.equal(ghRes.state.omegaRemoteLink.githubSyncCount, 2);

  const diagRes = store.executeFleetCommandAction('remote_diag');
  assert.equal(diagRes.ok, true);

  const updated = store.updateRemoteLinkConfig({
    qualityMode: '4K_BALANCED',
    protocolProfile: 'TENSOR_QUANTUM',
    jynGuiMirrorActive: false,
  });
  assert.equal(updated.omegaRemoteLink.qualityMode, '4K_BALANCED');
  assert.equal(updated.omegaRemoteLink.jynGuiMirrorActive, false);

  const snap = store.exportSnapshot([]);
  const restored = new OmegaKernelStore();
  restored.hydrateSnapshot(snap);
  assert.equal(restored.getState().omegaRemoteLink.activeTargetId, 'OUTPOST-EUROPA-PRIME');
  assert.equal(restored.getState().omegaRemoteLink.sessionsLaunched, 2);
  assert.equal(restored.getState().omegaRemoteLink.githubSyncCount, 2);
  assert.equal(restored.getState().omegaRemoteLink.qualityMode, '4K_BALANCED');
});
