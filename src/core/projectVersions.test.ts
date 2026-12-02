import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_FRONTEND_BUILD_VERSION,
  buildProjectVersionsStatusList,
  CURRENT_PROJECT_VERSION_ID,
  getDefaultActiveProjectVersionId,
  isValidProjectVersionId,
  isSelectableProjectVersionId,
  PROJECT_VERSIONS_CATALOG,
  resolveProjectVersionById,
} from './projectVersions';
import { OmegaKernelStore } from './omegaKernel';

const CURRENT_VERSION_ID = CURRENT_PROJECT_VERSION_ID;

test('only Linux_Jedi v18 VM desktop is selectable while legacy release data remains compatible', () => {
  assert.equal(PROJECT_VERSIONS_CATALOG.length, 10);
  assert.equal(CURRENT_PROJECT_VERSION_ID, 'v18_0_linux_jedi_vm_desktop');
  assert.equal(PROJECT_VERSIONS_CATALOG[0].id, CURRENT_VERSION_ID);
  assert.equal(PROJECT_VERSIONS_CATALOG[0].brandVersion, 'v18.0 VM DESKTOP');
  assert.equal(PROJECT_VERSIONS_CATALOG[0].primaryTab, 'remote_link');
  assert.equal(isValidProjectVersionId(CURRENT_VERSION_ID), true);
  assert.equal(isValidProjectVersionId('v17_0_linux_jedi_vm_client'), true);
  assert.equal(isValidProjectVersionId('v16_0_linux_jedi_omni_sphere'), true);
  assert.equal(isValidProjectVersionId('v15_google_spacetime_modernization'), true);
  assert.equal(isValidProjectVersionId('non_existent'), false);
  assert.equal(isSelectableProjectVersionId(CURRENT_VERSION_ID), true);
  assert.equal(isSelectableProjectVersionId('v16_0_linux_jedi_omni_sphere'), false);
  assert.equal(isSelectableProjectVersionId('v15_google_spacetime_modernization'), false);
  assert.equal(resolveProjectVersionById('v14_google_timeline_alpha9').id, 'v14_google_timeline_alpha9');
  assert.equal(APP_FRONTEND_BUILD_VERSION, 'linux-jedi-v18.0.0');
});

test('legacy snapshots are normalized to Linux_Jedi v18 VM desktop', () => {
  const store = new OmegaKernelStore();
  const snapshot = store.exportSnapshot([]);
  snapshot.activeProjectVersionId = 'v17_0_linux_jedi_vm_client';

  const restored = new OmegaKernelStore();
  restored.hydrateSnapshot(snapshot);

  assert.equal(restored.getState().activeProjectVersionId, CURRENT_VERSION_ID);
  assert.equal(getDefaultActiveProjectVersionId(restored.getState()), CURRENT_VERSION_ID);
  assert.equal(restored.getState().uiDesign.brandVersion, 'v18.0 VM DESKTOP');
  assert.equal(restored.getState().uiDesign.activeWorkspaceTab, 'remote_link');

  const statusList = buildProjectVersionsStatusList(restored.getState());
  assert.deepEqual(statusList.map((version) => version.id), [CURRENT_VERSION_ID]);
  assert.equal(statusList[0].isActive, true);
});
