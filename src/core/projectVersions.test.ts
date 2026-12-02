import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_FRONTEND_BUILD_VERSION,
  buildProjectVersionsStatusList,
  getDefaultActiveProjectVersionId,
  isValidProjectVersionId,
  PROJECT_VERSIONS_CATALOG,
  resolveProjectVersionById,
} from './projectVersions';
import { OmegaKernelStore } from './omegaKernel';

test('PROJECT_VERSIONS_CATALOG exposes all 7 deployed versions with unique ids and valid descriptors', () => {
  assert.equal(PROJECT_VERSIONS_CATALOG.length, 7);
  const ids = new Set(PROJECT_VERSIONS_CATALOG.map((v) => v.id));
  assert.equal(ids.size, 7);
  assert.equal(isValidProjectVersionId('v15_google_spacetime_modernization'), true);
  assert.equal(isValidProjectVersionId('v14_google_timeline_alpha9'), true);
  assert.equal(isValidProjectVersionId('v13_8_live_vm_novnc'), true);
  assert.equal(isValidProjectVersionId('non_existent'), false);
  assert.equal(resolveProjectVersionById('v13_5_chronicles_omega1').brandVersion, 'v13.5-CHRONICLES');
  assert.ok(APP_FRONTEND_BUILD_VERSION.length > 8);
});

test('activateProjectVersion switches UI branding & survives syncChatImplementedProjectsV107 and syncFromChatHistory without rollback', () => {
  const store = new OmegaKernelStore();
  store.importAndLaunchGoogleTimelineFleetRepo('unit_test', 'commit99');
  assert.equal(store.getState().activeProjectVersionId, 'v14_google_timeline_alpha9');
  assert.equal(store.getState().uiDesign.brandTitle, 'Earth Fleet Command · Omega_1');

  // Legacy syncChatImplementedProjectsV107 MUST NOT revert v14.0 Alpha-9 back to Linux_Jedi v13.0-JEDI
  store.syncChatImplementedProjectsV107('regression_sync_test');
  assert.equal(store.getState().activeProjectVersionId, 'v14_google_timeline_alpha9');
  assert.equal(store.getState().uiDesign.brandTitle, 'Earth Fleet Command · Omega_1');
  assert.match(store.getState().uiDesign.brandVersion, /v14\.0-ALPHA9/i);

  // Replaying old chat messages MUST NOT revert v14.0 back to v13.0
  store.syncFromChatHistory([
    {
      id: 'old-v13',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-12-02T05:41:27.903Z',
      text: '/root Przygotuj gui i design oraz wszystkie moduły wraz z czatem interaktywnym z systemem Linux_Jedi',
    },
  ]);
  assert.equal(store.getState().activeProjectVersionId, 'v14_google_timeline_alpha9');
  assert.equal(store.getState().uiDesign.brandTitle, 'Earth Fleet Command · Omega_1');

  // Explicit version switch to v13_8_live_vm_novnc updates branding & persists through snapshot hydration
  const switched = store.activateProjectVersion('v13_8_live_vm_novnc', 'user_switch');
  assert.equal(switched.activeProjectVersionId, 'v13_8_live_vm_novnc');
  assert.equal(switched.uiDesign.brandVersion, 'v13.8-NOVNC-LIVE');
  assert.equal(getDefaultActiveProjectVersionId(switched), 'v13_8_live_vm_novnc');

  const statusList = buildProjectVersionsStatusList(switched);
  assert.equal(statusList.length, 7);
  assert.equal(statusList.find((v) => v.id === 'v13_8_live_vm_novnc')?.isActive, true);

  const snap = store.exportSnapshot([]);
  const restored = new OmegaKernelStore();
  restored.hydrateSnapshot(snap);
  assert.equal(restored.getState().activeProjectVersionId, 'v13_8_live_vm_novnc');
  assert.equal(restored.getState().uiDesign.brandVersion, 'v13.8-NOVNC-LIVE');
});

