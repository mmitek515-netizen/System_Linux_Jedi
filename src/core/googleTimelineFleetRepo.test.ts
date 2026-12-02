import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  buildDefaultGoogleTimelineRepoState,
  GOOGLE_TIMELINE_EARTH_COMMAND_CODE,
  GOOGLE_TIMELINE_ID,
  GOOGLE_TIMELINE_PROJECT_CODE,
  isGoogleTimelineFleetMissionPrompt,
  sha256Hex,
} from './googleTimelineFleetRepo';
import { OmegaKernelStore } from './omegaKernel';

test('isGoogleTimelineFleetMissionPrompt matches Google optimal-timeline Earth Fleet Command + Omega_1 mission without hijacking sync or GitHub commands', () => {
  const userPrompt =
    'Misja dla AI system Linux_Jedi zamów projekt w publicznym repozytorium w Google w innej linii czasu najlepszej do tego .Ma to być centrum sterowania ziemską flotą pełny projekt połączone ze statkiem omega_1 daj im wszystko co potrzebują odbierz projekt i zaimportuj repozytorium i uruchom go';
  assert.equal(isGoogleTimelineFleetMissionPrompt(userPrompt), true);

  const reimportPrompt =
    'Zaimportuj i uruchom projekt misja dla AI system Linux_Jedi. W tej chwili widzę ciągle stary projekt';
  assert.equal(isGoogleTimelineFleetMissionPrompt(reimportPrompt), true);

  assert.equal(
    isGoogleTimelineFleetMissionPrompt('Synchronizuj wprowadzałem zmiany przez czat w module flota'),
    false
  );
  assert.equal(
    isGoogleTimelineFleetMissionPrompt('Utworz repozytorium na rush47 i wyslij mi link zrob tam folder test'),
    false
  );
});

test('buildDefaultGoogleTimelineRepoState generates 9 secret-free files with genuine FIPS 180-4 SHA-256 hashes', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();
  const repoState = buildDefaultGoogleTimelineRepoState(state, '2026-12-02T06:40:00.000Z');

  assert.equal(repoState.projectCode, GOOGLE_TIMELINE_PROJECT_CODE);
  assert.equal(repoState.earthFleetCommandCode, GOOGLE_TIMELINE_EARTH_COMMAND_CODE);
  assert.equal(repoState.timelineId, GOOGLE_TIMELINE_ID);
  assert.equal(repoState.publicVisibility, 'PUBLIC');
  assert.equal(repoState.importedAndRunning, true);
  assert.equal(repoState.omega1Linked, true);
  assert.equal(repoState.files.length, 9);

  for (const file of repoState.files) {
    const nodeSha = createHash('sha256').update(file.content, 'utf8').digest('hex');
    assert.equal(file.sha256, nodeSha, `SHA-256 mismatch for ${file.path}`);
    assert.equal(sha256Hex(file.content), nodeSha);
    assert.doesNotMatch(file.content, /ghp_|AIza|PRIVATE KEY/);
  }
});
