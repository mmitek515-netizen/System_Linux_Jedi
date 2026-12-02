import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDefaultGlobalUiDesignState,
  mergeGlobalUiDesignState,
  parseGlobalUiAndServiceIntentFromText,
  UI_DESIGN_PRESETS,
} from './globalDesignSync';
import { OmegaKernelStore } from './omegaKernel';

test('buildDefaultGlobalUiDesignState initializes Cyber-Minimalist Emerald/Cyan theme and Global Live Sync', () => {
  const d = buildDefaultGlobalUiDesignState('2026-11-30T07:15:00.000Z');
  assert.equal(d.themePreset, 'cyber_emerald');
  assert.equal(d.brandTitle, 'Omega_OS');
  assert.equal(d.brandVersion, 'v10.7-APEX');
  assert.equal(d.moduleLayout, 'grid');
  assert.equal(d.globalSyncEnabled, true);
  assert.equal(d.isLight, false);
  assert.equal(Object.keys(UI_DESIGN_PRESETS).length, 5);
});

test('mergeGlobalUiDesignState switches presets cleanly and increments syncRevision', () => {
  const initial = buildDefaultGlobalUiDesignState('2026-11-30T07:15:00.000Z');
  const amber = mergeGlobalUiDesignState(initial, {
    themePreset: 'tactical_amber',
    density: 'compact',
    moduleLayout: 'table',
    activeWorkspaceTab: 'modules',
  });
  assert.equal(amber.themePreset, 'tactical_amber');
  assert.equal(amber.accentPrimary, UI_DESIGN_PRESETS.tactical_amber.accentPrimary);
  assert.equal(amber.density, 'compact');
  assert.equal(amber.moduleLayout, 'table');
  assert.equal(amber.activeWorkspaceTab, 'modules');
  assert.equal(amber.syncRevision, initial.syncRevision + 1);

  const light = mergeGlobalUiDesignState(amber, { themePreset: 'clinical_light' });
  assert.equal(light.isLight, true);
  assert.equal(light.canvasBg, '#f8fafc');
});

test('parseGlobalUiAndServiceIntentFromText detects visual module rebuild, theme, layout, tab, and global sync commands', () => {
  const rebuildIntent = parseGlobalUiAndServiceIntentFromText(
    'Zbuduj wszystkie moduły od nowa tak żeby było lepiej wizualnie'
  );
  assert.ok(rebuildIntent);
  assert.equal(rebuildIntent.moduleAction?.operation, 'rebuild_all_visual');
  assert.equal(rebuildIntent.designPatch?.modulesVisualVersion, 'v10.4-CYBER-MINIMALISM');

  const syncIntent = parseGlobalUiAndServiceIntentFromText(
    'Napraw globalna synchronizacje aby zmiany z czatu były odrazu widoczne gui designu usług'
  );
  assert.ok(syncIntent);
  assert.equal(syncIntent.forceGlobalSync, true);
  assert.equal(syncIntent.designPatch?.globalSyncEnabled, true);

  const comboIntent = parseGlobalUiAndServiceIntentFromText(
    'Zmień motyw GUI na taktyczny bursztyn, widok tabeli modułów, tryb kompaktowy i otwórz zakładkę moduły'
  );
  assert.ok(comboIntent);
  assert.equal(comboIntent.designPatch?.themePreset, 'tactical_amber');
  assert.equal(comboIntent.designPatch?.moduleLayout, 'table');
  assert.equal(comboIntent.designPatch?.density, 'compact');
  assert.equal(comboIntent.designPatch?.activeWorkspaceTab, 'modules');

  const renameIntent = parseGlobalUiAndServiceIntentFromText('Zmień nazwę systemu na ApexCore_OS');
  assert.ok(renameIntent);
  assert.equal(renameIntent.designPatch?.brandTitle, 'ApexCore_OS');
});

test('OmegaKernelStore updates uiDesign, toggles/rebuilds modules, and preserves uiDesign across snapshot round-trip', () => {
  const storeA = new OmegaKernelStore();
  const s1 = storeA.updateGlobalUiDesign({
    themePreset: 'quantum_cobalt',
    moduleLayout: 'table',
    density: 'compact',
    summary: 'Testowa zmiana motywu z czatu',
  });
  assert.equal(s1.uiDesign.themePreset, 'quantum_cobalt');
  assert.equal(s1.uiDesign.moduleLayout, 'table');

  const firstModId = s1.modules[0].serviceId;
  const toggled = storeA.manageSystemModule(firstModId, 'toggle_status');
  assert.equal(toggled.ok, true);
  assert.equal(toggled.state.modules[0].status, 'STANDBY');
  assert.equal(toggled.state.wallet.activeModulesCount, toggled.state.modules.length - 1);

  const rebuilt = storeA.manageSystemModule('all', 'rebuild_all_visual');
  assert.equal(rebuilt.ok, true);
  assert.equal(rebuilt.state.wallet.activeModulesCount, rebuilt.state.modules.length);

  const snap = storeA.exportSnapshot([]);
  const storeB = new OmegaKernelStore();
  storeB.hydrateSnapshot(snap);
  const stateB = storeB.getState();
  assert.equal(stateB.uiDesign.themePreset, 'quantum_cobalt');
  assert.equal(stateB.uiDesign.moduleLayout, 'table');
  assert.equal(stateB.uiDesign.density, 'compact');
});
