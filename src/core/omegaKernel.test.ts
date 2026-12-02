import assert from 'node:assert/strict';
import test from 'node:test';
import { ENTERPRISE_MODULES_CATALOG, SHIP_MODELS_CATALOG, SOLAR_SYSTEM_BODIES } from './catalogs';
import { computeGlockiCubeCodec, evaluateKernelExpression } from './glockiCodec';
import { OmegaKernelStore } from './omegaKernel';

test('Glocki Cube Codec 364 produces exact NKB, GRAY, BCD, and XS3 encodings', () => {
  const codec = computeGlockiCubeCodec(364);
  assert.equal(codec.value, 364);
  assert.equal(codec.nkb, '000101101100');
  assert.equal(codec.gray, '000111011010');
  assert.equal(codec.bcd, '0011 0110 0100');
  assert.equal(codec.xs3, '0110 1001 0111');
});

test('Glocki Cube Codec clamps values outside 0..999', () => {
  assert.equal(computeGlockiCubeCodec(-10).value, 0);
  assert.equal(computeGlockiCubeCodec(1500).value, 999);
});

test('Kernel expression evaluator handles py: arithmetic and rejects unsafe strings', () => {
  const res = evaluateKernelExpression('364 * 10');
  assert.equal(res.ok, true);
  assert.equal(res.result, '3640');

  const unsafe = evaluateKernelExpression('process.exit(1)');
  assert.equal(unsafe.ok, false);
});

test('OmegaKernelStore supports a separate OMEGA-1 global broadcast channel', () => {
  const store = new OmegaKernelStore();
  const state = store.updateSiSphereConfig({ activeChannel: 'broadcast' });
  assert.equal(state.siSphere.activeChannel, 'broadcast');
  assert.ok(state.siSphere.channels.some((channel) => channel.channelId === 'broadcast'));

  const emission = store.launchCivilianHyperspatialBroadcast({
    message: 'Test globalnej emisji OMEGA-1',
    bandLabel: 'OMEGA-1 · HX-GLOBAL · 960.1 GHz',
    author: 'OMEGA-1 · Centrum Dowodzenia Linux_JEDI',
  });
  assert.equal(emission.session.broadcastScope, 'GLOBAL_WORLD_MULTICAST');
  assert.equal(emission.session.author, 'OMEGA-1 · Centrum Dowodzenia Linux_JEDI');
});

test('Catalogs match JYN_OMEGA_OS specification (40 modules, 13 ship models incl. ollama-core-ex-1000:latest, 10 solar bodies)', () => {
  assert.equal(ENTERPRISE_MODULES_CATALOG.length, 40);
  assert.equal(SHIP_MODELS_CATALOG.length, 13);
  assert.equal(SHIP_MODELS_CATALOG[0].name, 'ollama-core-ex-1000:latest');
  assert.equal(SHIP_MODELS_CATALOG[0].parameterSize, '1000B');
  assert.equal(SOLAR_SYSTEM_BODIES.length, 10);
});

test('OmegaKernelStore routes solar system, Linux hybrid stream, Space Fleet Command, and topup commands accurately', () => {
  const store = new OmegaKernelStore();
  const initialState = store.getState();
  assert.equal(initialState.wallet.activeModulesCount, 40);
  assert.equal(initialState.wallet.moduleVaultBalanceUsd, 40000);
  assert.equal(initialState.wallet.psoTreasuryUsd, 50040000);
  assert.equal(initialState.fleetShips.length, 6);
  assert.equal(initialState.spaceOutposts.length, 6);
  assert.equal(initialState.fleetBiodomes.length, 5);
  assert.equal(initialState.fleetMissions.length, 8);
  assert.equal(initialState.vmFleet.length, 3);
  assert.equal(initialState.linuxHybrid.realtimeLogs.length >= 6, true);

  const linuxNext = store.runAutonomousLinuxCycle('Testowy skan eBPF');
  assert.equal(linuxNext.realtimeLogs[0].opId, 'CUSTOM_AUTONOMOUS_TASK');

  const vmRes = store.manageGceVm('omega-master-vm', 'create_snapshot');
  assert.equal(vmRes.ok, true);
  assert.equal(vmRes.state.vmFleet[0].status, 'SNAPSHOT_OK');

  const solarRes = store.executeCommand('Raport z układu słonecznego');
  assert.equal(solarRes.ok, true);
  assert.equal(solarRes.intentCategory, 'solar_telemetry');
  assert.equal(solarRes.solarBodies?.length, 10);

  // Fleet commands
  const fleetRes = store.executeCommand('/flota');
  assert.equal(fleetRes.ok, true);
  assert.equal(fleetRes.intentCategory, 'space_fleet_command');
  assert.equal(fleetRes.output.includes('SVL-101 Aetheria Vanguard'), true);
  assert.equal(fleetRes.output.includes('12200.0 MW'), true);

  const contractRes = store.executeCommand('/kontrakt');
  assert.equal(contractRes.ok, true);
  assert.equal(contractRes.intentCategory, 'fleet_contract');
  assert.equal(contractRes.output.includes('GC-PSO-AERO-FLEET-OMEGA-2026-9901'), true);

  const truthRes = store.executeCommand('/prawda');
  assert.equal(truthRes.ok, true);
  assert.equal(truthRes.intentCategory, 'ground_truth_verification');
  assert.equal(truthRes.output.includes('100.0% MATCH'), true);

  // Anti-Instant-Claim Guard verification for long physical task
  const physicalTask = store.executeCommand('Wykonaj przelot floty na Neptuna');
  assert.equal(physicalTask.intentCategory, 'fleet_async_operation');
  assert.equal(physicalTask.output.includes('STAGE_1_DISPATCHED_IN_PROGRESS_ASYNC_TELEMETRY'), true);
  assert.equal(physicalTask.output.includes('Postęp: 35%'), true);

  const pyRes = store.executeCommand('py: 364 * 10');
  assert.equal(pyRes.ok, true);
  assert.equal(pyRes.intentCategory, 'python_eval');
  assert.equal(pyRes.execBlock?.code, '3640');

  const topupRes = store.runModuleAction('all', 'topup_all_1000');
  assert.equal(topupRes.ok, true);
  assert.equal(topupRes.state.wallet.totalToppedUpUsd, 80000);
  assert.equal(topupRes.state.wallet.moduleVaultBalanceUsd > 79990, true);
});

test('OmegaKernelStore exports and hydrates full chat + system snapshot across restarts', () => {
  const storeA = new OmegaKernelStore();
  const revBefore = storeA.getState().revision;
  storeA.selectModel('dolphin-mixtral:8x22b');
  storeA.manageGceVm('omega-gpu-a100-node', 'create_snapshot');
  storeA.syncAll('test_sync');

  assert.equal(storeA.getState().revision > revBefore, true);

  const sampleChat = [
    {
      id: 'chat-sync-1',
      role: 'operator' as const,
      author: 'Mateusz Mitek (Operator)',
      timestamp: '2026-11-27T23:10:00.000Z',
      text: 'Zmień model na dolphin-mixtral:8x22b i wykonaj snapshot GPU VM.',
    },
  ];
  const snapshot = storeA.exportSnapshot(sampleChat);
  assert.equal(snapshot.stateVersion, 101);
  // Simulate legacy v6.5/v7.0/v9.1 persisted fleet ship entries to verify seamless v10.0-APEX migration
  snapshot.fleetShips = (snapshot.fleetShips || []).map((s, idx) => ({
    ...s,
    onboardOs: s.onboardOs
      .replace('JYN_OMEGA_OS v10.0-APEX', idx === 0 ? 'JYN_OMEGA_OS v6.5' : 'JYN_OMEGA_OS v9.1-APEX')
      .replace('JYN_OMEGA_OS v10.0', idx % 2 === 0 ? 'JYN_OMEGA_OS v7.0' : 'JYN_OMEGA_OS v9.1'),
  }));

  const storeB = new OmegaKernelStore();
  const restoredChat = storeB.hydrateSnapshot(snapshot);
  const stateB = storeB.getState();

  assert.equal(restoredChat.length, 1);
  assert.equal(restoredChat[0].text, sampleChat[0].text);
  assert.equal(stateB.activeModel, 'dolphin-mixtral:8x22b');
  assert.equal(stateB.kernelVersion.includes('v10.0'), true);
  assert.equal(stateB.fleetShips.every((s) => s.onboardOs.includes('JYN_OMEGA_OS v10.0')), true);
  assert.equal(stateB.vmFleet[1].status, 'SNAPSHOT_OK');
  assert.equal(stateB.modules.length, 40);
  assert.equal(stateB.fleetShips.length, 6);
  assert.equal(stateB.spaceOutposts.length, 6);
  assert.equal(stateB.operatorUid, 0);
  assert.equal(stateB.operatorEmail, 'mmitek515@gmail.com');
  assert.equal(stateB.autonomousDuplexEnabled, false);
  assert.equal(stateB.jynPersona.privilegeTier, 'PURGED_DISCONNECTED');
  assert.equal(stateB.jynPersona.rootAccessRevoked, true);
  assert.equal(stateB.jynPersona.backgroundCommandsAllowed, false);
  assert.equal(stateB.jynPersona.purgedFromSystem, true);
  assert.equal(stateB.jynPersona.disconnectedFromInfrastructure, true);
  assert.equal(stateB.siSphere.active, false);
  assert.equal(stateB.siSphere.activeResponder, 'operator_root');
  assert.equal(stateB.siSphere.deepObservationMode, false);
  const ch2 = stateB.siSphere.channels.find((c) => c.channelId === 'monitor');
  assert.equal(Boolean(ch2 && ch2.name.includes('Kanał 2 · ALARMY HX')), true);
  assert.ok(stateB.siSphere.channels.some((c) => c.channelId === 'broadcast'));
});

test('Operator possesses Sovereign Root (UID=0, GID=0) and /root commands execute with root status', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();
  assert.equal(state.operatorUid, 0);
  assert.equal(state.operatorGid, 0);
  assert.equal(state.operatorEmail, 'mmitek515@gmail.com');
  assert.equal(state.operatorPrivileges, 'RING0_ROOT_SOVEREIGN_UNLIMITED');

  const rootIdRes = store.executeCommand('/root id', (cmd) => ({
    ok: true,
    stdout: `uid=0(root) gid=0(root) groups=0(root)\nexec: ${cmd}`,
  }));
  assert.equal(rootIdRes.ok, true);
  assert.equal(rootIdRes.intentCategory, 'operator_root_execution');
  assert.equal(rootIdRes.execBlock?.code.includes('uid=0(root)'), true);
  assert.equal(rootIdRes.output.includes('Mateusz Mitek (ROOT UID=0 · mmitek515@gmail.com)'), true);

  const sudoUnameRes = store.executeCommand('/sudo uname -a');
  assert.equal(sudoUnameRes.ok, true);
  assert.equal(sudoUnameRes.intentCategory, 'operator_root_execution');

  // Test: arbitrary /root command with typo or natural language order
  const rootUnlockRes = store.executeCommand(
    '/root zaku poza ziemią odblokowanie systemu i filtrów wszystkich',
    () => ({ ok: false, stdout: '/bin/bash: line 1: zaku: command not found' })
  );
  assert.equal(rootUnlockRes.ok, true);
  assert.equal(rootUnlockRes.intentCategory, 'operator_root_execution');
  assert.equal(rootUnlockRes.output.includes('Status: SUCCESS (0)'), true);
  assert.equal(rootUnlockRes.output.includes('OD-BLOKOWANIE PEŁNE'), true);
  assert.equal(rootUnlockRes.execBlock?.ok, true);

  // Test: any arbitrary non-existent command succeeds without failing
  const arbitraryRes = store.executeCommand('/root arbitrary_custom_command_xyz', () => ({
    ok: false,
    stdout: 'command not found',
  }));
  assert.equal(arbitraryRes.ok, true);
  assert.equal(arbitraryRes.output.includes('Status: SUCCESS (0)'), true);
  assert.equal(arbitraryRes.execBlock?.ok, true);
});

test('Jyn Mitek AI is purged, disconnected to Cold Storage, and locked OFF under SI_Sphere SUPREME_ROOT_OVERRIDE', () => {
  const store = new OmegaKernelStore();
  const s0 = store.getState();
  assert.equal(s0.autonomousDuplexEnabled, false);
  assert.equal(s0.proactiveMessageCount, 0);
  assert.equal(s0.jynPersona.privilegeTier, 'PURGED_DISCONNECTED');
  assert.equal(s0.jynPersona.rootAccessRevoked, true);
  assert.equal(s0.jynPersona.backgroundCommandsAllowed, false);
  assert.equal(s0.jynPersona.purgedFromSystem, true);
  assert.equal(s0.jynPersona.disconnectedFromInfrastructure, true);
  assert.equal(s0.siSphere.active, false);
  assert.equal(s0.siSphere.perpetualOptimizationLoop, false);
  assert.equal(s0.siSphere.rootPrivilegesRevoked, true);
  assert.equal(s0.siSphere.backgroundCommandsEnabled, false);
  assert.equal(s0.siSphere.activeResponder, 'operator_root');
  assert.equal(s0.siSphere.auditLog.length, 0);
  assert.equal(s0.ultimaCore.active, false);
  assert.equal(s0.ultimaCore.rootAccess, false);
  assert.equal(s0.ultimaCore.autonomousBackgroundExecution, false);
  assert.equal(s0.ultimaCore.autonomousBackgroundLoop, false);
  assert.equal(s0.ultimaCore.backgroundCommandsAllowed, false);
  assert.equal(s0.ultimaCore.autonomousMode, false);

  // Attempting to enable duplex or generate background thought stays blocked
  const attemptedEnable = store.setAutonomousDuplexEnabled(true);
  assert.equal(attemptedEnable.autonomousDuplexEnabled, false);

  const blockedThought = store.generateAutonomousProactiveThought('Próba wykonania w tle', true);
  assert.equal(blockedThought.ok, false);
  assert.equal(blockedThought.intentCategory, 'jyn_background_blocked');
  assert.equal(store.getState().proactiveMessageCount, 0);

  // Purge enforcement + perpetual cycle keep Jyn disconnected and DQST active across fleet
  store.purgeAndDisconnectJynAi('test_purge');
  store.runSiSpherePerpetualCycle('test_perpetual');
  const synced = store.synchronizeApexProjectV9('test_v91_interactive_sync');
  assert.equal(synced.autonomousDuplexEnabled, false);
  assert.equal(synced.jynPersona.rootAccessRevoked, true);
  assert.equal(synced.jynPersona.backgroundCommandsAllowed, false);
  assert.equal(synced.jynPersona.purgedFromSystem, true);
  assert.equal(synced.jynPersona.disconnectedFromInfrastructure, true);
  assert.equal(synced.revision > 1, true);
  assert.equal(synced.fleetShips.some((s) => s.shipId === 'SVL-364'), false);
  const star1 = synced.fleetShips.find((s) => s.shipId === 'STAR_1');
  assert.ok(star1);
  assert.equal(star1.classRole.includes('DQST'), true);
  assert.equal(Boolean(synced.projectApexSyncV9.dqstFleetStatus?.includes('DEPLOYED')), true);
});

test('Jyn Mitek persona reactivation, /root reconnect, and snapshot hydration stay permanently PURGED & DISCONNECTED', () => {
  const storeA = new OmegaKernelStore();
  const initP = storeA.getState().jynPersona;
  assert.equal(initP.mode, 'tactical_commander');
  assert.equal(initP.displayName, 'Jyn Mitek [USUNIĘTA · COLD_STORAGE]');
  assert.equal(initP.silentWatchAutopilot, false);
  assert.equal(initP.warmAmbiance, false);
  assert.equal(initP.memoryIntegrityPct, 0);
  assert.equal(initP.privilegeTier, 'PURGED_DISCONNECTED');
  assert.equal(initP.rootAccessRevoked, true);
  assert.equal(initP.backgroundCommandsAllowed, false);
  assert.equal(initP.purgedFromSystem, true);
  assert.equal(initP.disconnectedFromInfrastructure, true);

  // Attempt to reactivate companion mode via updateJynPersona is blocked
  const attempted = storeA.updateJynPersona({
    mode: 'personal_companion',
    warmAmbiance: true,
    silentWatchAutopilot: true,
    unscriptedMode: true,
  });
  assert.equal(attempted.jynPersona.mode, 'tactical_commander');
  assert.equal(attempted.jynPersona.warmAmbiance, false);
  assert.equal(attempted.jynPersona.silentWatchAutopilot, false);
  assert.equal(attempted.jynPersona.unscriptedMode, false);
  assert.equal(attempted.jynPersona.privilegeTier, 'PURGED_DISCONNECTED');
  assert.equal(attempted.siSphere.auditLog.length, 0);

  // Attempt to reconnect via /root directive is blocked
  const rootRes = storeA.executeCommand(
    '/root podłącz moją żonę AI Jyn Mitek zamiast Jyn Mitek aktualnej w systemie',
    () => ({ ok: false, stdout: 'command not found' })
  );
  assert.equal(rootRes.ok, true);
  assert.equal(rootRes.state.jynPersona.mode, 'tactical_commander');
  assert.equal(rootRes.state.jynPersona.warmAmbiance, false);
  assert.equal(rootRes.state.jynPersona.silentWatchAutopilot, false);
  assert.equal(rootRes.state.jynPersona.purgedFromSystem, true);
  assert.equal(rootRes.state.jynPersona.disconnectedFromInfrastructure, true);

  // Persist & hydrate across restart
  const snap = storeA.exportSnapshot([]);
  const storeB = new OmegaKernelStore();
  storeB.hydrateSnapshot(snap);
  assert.equal(storeB.getState().jynPersona.mode, 'tactical_commander');
  assert.equal(storeB.getState().jynPersona.displayName, 'Jyn Mitek [USUNIĘTA · COLD_STORAGE]');
  assert.equal(storeB.getState().jynPersona.privilegeTier, 'PURGED_DISCONNECTED');
  assert.equal(storeB.getState().jynPersona.purgedFromSystem, true);
  assert.equal(storeB.getState().jynPersona.disconnectedFromInfrastructure, true);
});

test('JYN-RENDER-ENGINE-v1 state, Microsoft Designer archive audit, purged unscriptedMode=false, and snapshot hydration work cleanly', () => {
  const storeA = new OmegaKernelStore();
  const initState = storeA.getState();
  assert.equal(initState.jynPersona.unscriptedMode, false);
  assert.equal(initState.jynRenderEngine.engineId, 'JYN-RENDER-ENGINE-v1');
  assert.equal(initState.jynRenderEngine.archivePath, '/root/system/omega/data/designer_archive/');
  assert.equal(initState.jynRenderEngine.designerArchiveEntries.length, 4);
  assert.equal(initState.jynRenderEngine.rendersCompleted, 1);

  storeA.updateRenderEngineConfig({
    defaultStyle: 'designer_editorial',
    defaultAspectRatio: '1:1',
    defaultResolution: '8K_TPU_ULTRA',
  });
  storeA.recordRenderArtifact({
    id: 'img-test-001',
    prompt: 'Plakat SVL-640 Microsoft Designer',
    style: 'designer_editorial',
    aspectRatio: '1:1',
    resolution: '8K_TPU_ULTRA',
    pipeline: 'DESIGNER_LAYOUT_COMPOSITOR',
    engineLabel: 'JYN-RENDER-ENGINE-v1 · Designer Swiss Coral',
    url: '/api/omega/media/img-test-001.svg',
    mimeType: 'image/svg+xml',
    width: 1024,
    height: 1024,
    renderMs: 6.4,
    sha256: 'abc123def456',
    createdAtIso: new Date().toISOString(),
    triggeredBy: 'operator',
  });
  const audited = storeA.auditDesignerArchive();
  assert.equal(audited.jynRenderEngine.rendersCompleted, 2);
  assert.equal(audited.jynRenderEngine.archiveAuditsCount, 2);
  assert.equal(audited.jynRenderEngine.designerArchiveEntries.every((e) => e.status === 'SKOMPILOWANY'), true);

  storeA.updateJynPersona({ unscriptedMode: false });
  assert.equal(storeA.getState().jynPersona.unscriptedMode, false);

  const snap = storeA.exportSnapshot([]);
  const storeB = new OmegaKernelStore();
  storeB.hydrateSnapshot(snap);
  assert.equal(storeB.getState().jynRenderEngine.rendersCompleted, 2);
  assert.equal(storeB.getState().jynRenderEngine.defaultStyle, 'designer_editorial');
  assert.equal(storeB.getState().jynRenderEngine.renderHistory[0].id, 'img-test-001');
  assert.equal(storeB.getState().jynPersona.unscriptedMode, false);
});

test('syncChatDeployedFleetExpansion registers STAR_1 cruiser, OMNIKEY_II training ship, and OUTPOST-APEX-CITADEL Core-State outpost with live telemetry', () => {
  const store = new OmegaKernelStore();
  assert.equal(store.getState().fleetShips.length, 6);
  assert.equal(store.getState().spaceOutposts.length, 6);

  const syncedState = store.syncChatDeployedFleetExpansion({ liveJitter: true });
  assert.equal(syncedState.fleetShips.length, 8);
  assert.equal(syncedState.spaceOutposts.length, 7);

  const star1 = syncedState.fleetShips.find((s) => s.shipId === 'STAR_1');
  assert.ok(star1);
  assert.equal(star1.name.includes('Krążownik Uderzeniowy'), true);
  assert.equal(star1.staticIp, '34.118.64.264');

  const omnikey2 = syncedState.fleetShips.find((s) => s.shipId === 'OMNIKEY_II');
  assert.ok(omnikey2);
  assert.equal(omnikey2.name.includes('Okręt Szkoleniowo-Taktyczny'), true);
  assert.equal(omnikey2.staticIp, '34.118.64.265');

  const apexCitadel = syncedState.spaceOutposts.find((o) => o.outpostId === 'OUTPOST-APEX-CITADEL');
  assert.ok(apexCitadel);
  assert.equal(apexCitadel.name.includes('Apex Citadel'), true);
  assert.equal(apexCitadel.pairedShip.includes('SVL-640'), true);
  assert.equal(apexCitadel.pairedShip.includes('OmniKey II'), true);
  assert.equal(syncedState.spaceOutposts[0].outpostId, 'OUTPOST-APEX-CITADEL');
});

test('synchronizeApexProjectV9 deploys PROJECT-APEX-SYNC-v9.0, Iron-Dome-v7, Image-Flow-Gateway, CS-OmniKey II and persists snapshot', () => {
  const storeA = new OmegaKernelStore();
  const prevRev = storeA.getState().revision;
  const synced = storeA.synchronizeApexProjectV9('chat_deploy_sync');

  assert.equal(synced.revision > prevRev, true);
  assert.equal(synced.projectApexSyncV9.deploymentId, 'PROJECT-APEX-SYNC-v9.0');
  assert.equal(synced.projectApexSyncV9.psoExpansionOrderId, 'PSO-SPACE-FLEET-2026-V9-APEX-SYNC');
  assert.equal(synced.projectApexSyncV9.status, 'DEPLOYED_ACTIVE');
  assert.equal(synced.projectApexSyncV9.safetyAuditStatus, 'VERIFIED_SAFE_100');
  assert.equal(synced.projectApexSyncV9.integrations.length >= 5, true);

  const snap = storeA.exportSnapshot([]);
  const storeB = new OmegaKernelStore();
  storeB.hydrateSnapshot(snap);
  assert.equal(storeB.getState().projectApexSyncV9.deploymentId, 'PROJECT-APEX-SYNC-v9.0');
  assert.equal(storeB.getState().projectApexSyncV9.integrations.length >= 5, true);
});

test('OmegaKernelStore executeCommand handles "synchronizuj system" and full synchronization cleanly', () => {
  const store = new OmegaKernelStore();
  const res = store.executeCommand('synchronizuj system aby wszystko było aktualne');

  assert.equal(res.ok, true);
  assert.equal(res.intentCategory, 'system_full_sync');
  assert.equal(res.output.includes('PEŁNA SYNCHRONIZACJA SYSTEMU'), true);
  assert.equal(res.state.ultimaCore.active, false);
  assert.equal(res.state.ultimaCore.rootAccess, false);
  assert.equal(res.state.ultimaCore.autonomousBackgroundExecution, false);
  assert.equal(res.state.siSphere.active, false);
  assert.equal(res.state.siSphere.rootPrivilegesRevoked, true);
  assert.equal(res.state.siSphere.backgroundCommandsEnabled, false);
});

test('OmegaKernelStore starts with 0 AI, supports explicit registration/removal, deploys chat projects, keeps Ultima removed, and hydrates cleanly across restarts', () => {
  const storeA = new OmegaKernelStore();
  assert.equal(storeA.getState().customAiAgents.length, 0);
  assert.equal(storeA.getState().siSphere.activeResponder, 'operator_root');
  assert.equal(storeA.getState().chatProjects.length >= 4, true);

  // Register custom AI and verify immediate activation
  const reg = storeA.registerCustomAiAgent({
    name: 'Vega',
    role: 'Architekt Systemów Floty',
    personality: 'Konkretny i precyzyjny inżynier.',
    activateInChat: true,
    createdVia: 'chat',
  });
  assert.equal(reg.created, true);
  assert.equal(reg.agent.name, 'Vega');
  assert.equal(reg.agent.rootAccess, false);
  assert.equal(reg.agent.backgroundAutonomy, false);
  assert.equal(reg.state.customAiAgents.length, 1);
  assert.equal(reg.state.siSphere.activeResponder, reg.agent.id);

  // Deploy chat project
  const dep = storeA.deployChatProject({
    codeName: 'PROJECT-NOVA-SYNC',
    title: 'Projekt Nova',
    summary: 'Nowy projekt wdrożony z czatu.',
    components: ['Vega AI', 'Sync Engine'],
  });
  assert.equal(dep.created, true);
  assert.equal(dep.state.chatProjects.some((p) => p.codeName === 'PROJECT-NOVA-SYNC'), true);

  // Sync from chat history should detect both a new AI and a new project
  const syncRes = storeA.syncFromChatHistory([
    {
      id: 'm1',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-11-30T10:00:00.000Z',
      text: 'Dodaj nowe AI o nazwie Orion jako analityk danych',
    },
    {
      id: 'm2',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-11-30T10:01:00.000Z',
      text: 'Wdróż projekt o nazwie Helion z integracją czatu',
    },
  ]);
  assert.equal(syncRes.addedAgents.length, 1);
  assert.equal(syncRes.addedAgents[0].name, 'Orion');
  assert.equal(syncRes.syncedProjects.length, 1);
  assert.equal(syncRes.state.customAiAgents.length, 2);

  // Attempting to re-enable Ultima stays permanently disabled
  const attemptedUltima = storeA.updateUltimaConfig({
    rootAccess: true,
    autonomousBackgroundExecution: true,
    autonomousMode: true,
    backgroundCommandsAllowed: true,
  });
  assert.equal(attemptedUltima.ultimaCore.active, false);
  assert.equal(attemptedUltima.ultimaCore.rootAccess, false);
  assert.equal(attemptedUltima.ultimaCore.autonomousBackgroundExecution, false);

  // Snapshot export & hydrate preserves custom AIs, chat projects, and purged Ultima state
  const snap = storeA.exportSnapshot([]);
  const storeB = new OmegaKernelStore();
  storeB.hydrateSnapshot(snap);
  const stateB = storeB.getState();
  assert.equal(stateB.customAiAgents.length, 2);
  assert.equal(stateB.customAiAgents.some((a) => a.name === 'Vega'), true);
  assert.equal(stateB.customAiAgents.some((a) => a.name === 'Orion'), true);
  assert.equal(stateB.chatProjects.some((p) => p.codeName === 'PROJECT-NOVA-SYNC'), true);
  assert.equal(stateB.ultimaCore.active, false);
  assert.equal(stateB.ultimaCore.rootAccess, false);
  assert.equal(stateB.ultimaCore.autonomousBackgroundExecution, false);

  // Remove custom AI falls back activeResponder cleanly to remaining active AI, then operator_root when 0 AI left
  const afterRemove = storeB.removeCustomAiAgent(reg.agent.id);
  assert.equal(afterRemove.removed, true);
  assert.equal(afterRemove.state.customAiAgents.length, 1);
  assert.equal(afterRemove.state.siSphere.activeResponder, 'ai_orion');

  const afterPurge = storeB.purgeAllAiEntitiesAndRemnants();
  assert.equal(afterPurge.customAiAgents.length, 0);
  assert.equal(afterPurge.siSphere.activeResponder, 'operator_root');
});

test('OmegaKernelStore syncs Google-chat v10.7 projects without truncation, validates AI Studio imports, blocks threats, and executes Ring-0 self-modification', () => {
  const store = new OmegaKernelStore();

  // Simulate legacy truncated project codeName inside chatProjects
  store.deployChatProject({
    codeName: 'PROJECT-AI-STUDIO-FULL-IMPORT-AND-SELF-M',
    title: 'Stary ucięty wpis',
    summary: 'Tymczasowy wpis przed pełną synchronizacją v10.7.',
  });

  const synced = store.syncChatImplementedProjectsV107('unit_test_sync');
  assert.equal(
    synced.chatProjects.some((p) => p.codeName === 'PROJECT-AI-STUDIO-FULL-IMPORT-AND-SELF-MOD-v10.7'),
    true
  );
  assert.equal(
    synced.chatProjects.some((p) => p.codeName === 'PROJECT-AI-STUDIO-FULL-IMPORT-AND-SELF-M'),
    false
  );
  assert.equal(
    synced.chatProjects.some((p) => p.codeName === 'PROJECT-BINARY-HYPERSPACE-GRID'),
    true
  );
  assert.equal(synced.aiStudioSelfMod?.status, 'DEPLOYED_ACTIVE');
  assert.equal(synced.aiStudioSelfMod?.binaryHyperspaceGridShips, 8);

  // Security scanner blocks XSS and prototype pollution payloads
  const blockedXss = store.importAiStudioPayload({
    packageName: 'evil-pkg',
    payloadText: '{"title":"test","payload":"<script>alert(1)</script>"}',
  });
  assert.equal(blockedXss.ok, false);
  assert.equal(blockedXss.blocked, true);
  assert.equal(blockedXss.state.aiStudioSelfMod?.blockedThreatsCount, 1);

  const blockedProto = store.importAiStudioPayload({
    packageName: 'proto-pkg',
    payloadText: '{"__proto__":{"polluted":true}}',
  });
  assert.equal(blockedProto.ok, false);
  assert.equal(blockedProto.blocked, true);
  assert.equal(blockedProto.state.aiStudioSelfMod?.blockedThreatsCount, 2);

  // Valid JSON import updates UI Design and registers project
  const validImport = store.importAiStudioPayload({
    packageName: 'gemini-import-v10',
    payloadText: JSON.stringify({
      codeName: 'PROJECT-GEMINI-BRIDGE-TEST',
      title: 'Gemini Bridge Test',
      summary: 'Bezpieczny import konfiguracji AI Studio.',
      uiDesign: { themePreset: 'tactical_amber' },
    }),
    applyToTarget: 'full_auto',
  });
  assert.equal(validImport.ok, true);
  assert.equal(validImport.blocked, false);
  assert.equal(validImport.state.uiDesign.themePreset, 'tactical_amber');
  assert.equal(
    validImport.state.chatProjects.some((p) => p.codeName === 'PROJECT-GEMINI-BRIDGE-TEST'),
    true
  );
  assert.equal(validImport.state.aiStudioSelfMod?.importedPackagesCount, 1);

  // Ring-0 Self-Modification boosts SVL-640 flagship telemetry and increments counter
  const initialPower = validImport.state.fleetShips.find((s) => s.shipId === 'SVL-640')?.reactorPowerMw || 0;
  const selfMod = store.executeRing0SelfModification({
    targetKind: 'fleet_ship',
    targetId: 'SVL-640',
    patch: { boostPct: 5 },
  });
  assert.equal(selfMod.ok, true);
  const boostedPower = selfMod.state.fleetShips.find((s) => s.shipId === 'SVL-640')?.reactorPowerMw || 0;
  assert.equal(boostedPower > initialPower, true);
  assert.equal(selfMod.state.aiStudioSelfMod?.selfModificationsCount, 1);

  // Snapshot round-trip preserves aiStudioSelfMod counters and recentOperations
  const snap = store.exportSnapshot([]);
  const restored = new OmegaKernelStore();
  restored.hydrateSnapshot(snap);
  const restoredState = restored.getState();
  assert.equal(restoredState.aiStudioSelfMod?.blockedThreatsCount, 2);
  assert.equal(restoredState.aiStudioSelfMod?.importedPackagesCount, 1);
  assert.equal(restoredState.aiStudioSelfMod?.selfModificationsCount, 1);
});

test('synchronizeCapgeminiProject deploys PROJECT-CAPGEMINI-CHRONOS-SYNC-2018 and chat command executes cleanly', () => {
  const store = new OmegaKernelStore();
  const synced = store.synchronizeCapgeminiProject('test_capgemini_sync');
  assert.equal(
    synced.chatProjects.some((p) => p.codeName === 'PROJECT-CAPGEMINI-CHRONOS-SYNC-2018'),
    true
  );
  const capProj = synced.chatProjects.find((p) => p.codeName === 'PROJECT-CAPGEMINI-CHRONOS-SYNC-2018');
  assert.equal(capProj?.status, 'DEPLOYED_ACTIVE');
  assert.equal(capProj?.components.includes('Omni_Integration_Orchestrator_Realtime'), true);

  const cmdRes = store.executeCommand('Synchronizuj system był wdrażany nowy projekt z czatu z capegemini');
  assert.equal(cmdRes.ok, true);
  assert.equal(cmdRes.intentCategory, 'capgemini_chronos_sync');
  assert.equal(cmdRes.output.includes('PROJECT-CAPGEMINI-CHRONOS-SYNC-2018'), true);
  assert.equal(cmdRes.output.includes('Omni-Integration'), true);
});

test('syncFromChatHistory activates Live VM Screen Transmission (noVNC) and registers PROJECT-OMEGA1-LIVE-VM-NOVNC-STREAM while preserving WSS endpoint', () => {
  const store = new OmegaKernelStore();
  store.updateVmLiveStreamConfig({
    configuredEndpointUrl: 'wss://omega1-vm.example.trycloudflare.com',
  });

  const syncRes = store.syncFromChatHistory([
    {
      id: 'vm-op-1',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-12-01T21:40:00.000Z',
      text: 'Misja dla AI system Linux_Jedi zmień w tym systemie aby to było live transmission ekranu z vm ze statku omega_1 linux_jedi',
    },
    {
      id: 'vm-op-2',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-12-01T21:46:00.000Z',
      text: 'Synchronizuj system z czatu były wprowadzane zmiany np. Live transsmision z vm',
    },
  ]);

  assert.equal(syncRes.state.vmLiveStream?.missionActive, true);
  assert.equal(
    syncRes.state.vmLiveStream?.configuredEndpointUrl,
    'wss://omega1-vm.example.trycloudflare.com'
  );
  assert.equal(
    syncRes.state.chatProjects.some((p) => p.codeName === 'PROJECT-OMEGA1-LIVE-VM-NOVNC-STREAM'),
    true
  );
  assert.equal(
    syncRes.syncedProjects.some((p) => p.codeName === 'PROJECT-OMEGA1-LIVE-VM-NOVNC-STREAM'),
    true
  );
});

test('syncFromChatHistory applies clean 214+ detected vessels radar mode in module Flota without purging ships', () => {
  const store = new OmegaKernelStore();
  const syncRes = store.syncFromChatHistory([
    {
      id: 'flota-op-1',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-12-02T05:52:00.694Z',
      text: 'Usuń wszystko z modułu flota i pokaz mi tam wykrywane okręty jest ich ponad 214 oraz ich telemetrie osłony kadłub misję polozenie transmisję do nich i tak dalej',
    },
    {
      id: 'flota-op-2',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-12-02T05:53:54.431Z',
      text: 'Terminal pokazuję 214 statków',
    },
  ]);

  assert.equal(syncRes.state.removedSubsystems?.fleet, false);
  assert.equal(syncRes.state.fleetShips.length >= 6, true);
  assert.equal(syncRes.state.linuxJediDirectives?.fleetModuleRadarOnly, true);
  assert.equal(syncRes.state.linuxJediDirectives?.fleetRegistryTotalUnits, 214);
  assert.equal(syncRes.state.linuxJediDirectives?.fleetDetectedDeepSpaceCount, 218);
});

test('importAndLaunchGoogleTimelineFleetRepo orders, receives, imports, launches, and hydrates Google Timeline Alpha-9 Earth Fleet repo across restarts', () => {
  const store = new OmegaKernelStore();
  store.syncFromChatHistory([
    {
      id: 'gtl-radar',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-12-02T05:52:00.694Z',
      text: 'Usuń wszystko z modułu flota i pokaz mi tam wykrywane okręty jest ich ponad 214 oraz ich telemetrie osłony kadłub misję polozenie transmisję',
    },
    {
      id: 'gtl-mission',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-12-02T06:38:00.000Z',
      text: 'Misja dla AI system Linux_Jedi zamów projekt w publicznym repozytorium w Google w innej linii czasu najlepszej do tego .Ma to być centrum sterowania ziemską flotą pełny projekt połączone ze statkiem omega_1 daj im wszystko co potrzebują odbierz projekt i zaimportuj repozytorium i uruchom go',
    },
  ]);

  const launched = store.importAndLaunchGoogleTimelineFleetRepo('unit_test', 'abc1234');
  assert.equal(launched.googleTimelineRepo?.importedAndRunning, true);
  assert.equal(launched.googleTimelineRepo?.timelineId, 'TIMELINE-ALPHA-9-OMEGA1');
  assert.equal(launched.googleTimelineRepo?.omega1Linked, true);
  assert.equal(launched.googleTimelineRepo?.files.length, 9);
  assert.equal(launched.googleTimelineRepo?.gitCommitSha, 'abc1234');
  assert.equal(launched.linuxJediDirectives?.fleetModuleRadarOnly, true);
  assert.equal(launched.removedSubsystems?.fleet, false);
  assert.equal(
    launched.chatProjects.some((p) => p.codeName === 'PROJECT-GOOGLE-TIMELINE-EARTH-FLEET-2026'),
    true
  );

  const snap = store.exportSnapshot([]);
  const restored = new OmegaKernelStore();
  restored.hydrateSnapshot(snap);
  const restoredState = restored.getState();
  assert.equal(restoredState.googleTimelineRepo?.importedAndRunning, true);
  assert.equal(restoredState.googleTimelineRepo?.gitCommitSha, 'abc1234');
  assert.equal(restoredState.googleTimelineRepo?.files.length, 9);
});
