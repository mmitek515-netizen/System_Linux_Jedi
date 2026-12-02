import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildBiodomeInlineChart,
  buildFleetNotification,
  buildReactorInlineChart,
  computeFleetRadarMetrics,
  computeShipTelemetrySeries,
  OMEGA_CORE_EXPANSION_BUDGET_USD,
  OMEGA_CORE_PROJECT_CODE,
  validateExternalImageUrl,
} from './fleetTelemetry';
import { OmegaKernelStore } from './omegaKernel';

test('validateExternalImageUrl allows public HTTPS URLs and blocks SSRF/private/credential targets', () => {
  const valid = validateExternalImageUrl('https://images.nasa.gov/details/jupiter.jpg');
  assert.equal(valid.ok, true);
  assert.equal(valid.normalizedUrl, 'https://images.nasa.gov/details/jupiter.jpg');

  const blockedCases = [
    '',
    'not-a-url',
    'file:///etc/passwd',
    'ftp://example.com/a.png',
    'https://user:pass@example.com/a.png',
    'http://localhost:3000/secret.png',
    'http://127.0.0.1/img.png',
    'http://169.254.169.254/latest/meta-data/',
    'http://192.168.1.10/cam.jpg',
    'http://10.0.0.1/internal.png',
    'http://172.16.5.2/internal.png',
    'http://[::1]/loopback.png',
    'http://service.internal/img.png',
  ];

  for (const url of blockedCases) {
    const res = validateExternalImageUrl(url);
    assert.equal(res.ok, false, `Expected URL to be rejected: ${url}`);
  }
});

test('computeShipTelemetrySeries reflects nominal, Ring-0 Override (+12%), and Emergency Shutdown modes accurately', () => {
  const store = new OmegaKernelStore();
  const ships = store.getState().fleetShips;
  const flagship = ships.find((s) => s.shipId === 'SVL-640')!;

  const nominal = computeShipTelemetrySeries(ships, [], false);
  const nominalFlagship = nominal.find((p) => p.shipId === 'SVL-640')!;
  assert.equal(nominalFlagship.mode, 'NOMINAL');
  assert.equal(nominalFlagship.reactorMw, flagship.reactorPowerMw);
  assert.equal(nominalFlagship.hel3BurnKgHour > 0, true);

  const override = computeShipTelemetrySeries(ships, [], true);
  const overrideFlagship = override.find((p) => p.shipId === 'SVL-640')!;
  assert.equal(overrideFlagship.mode, 'OVERRIDE');
  assert.equal(overrideFlagship.reactorMw, Number((flagship.reactorPowerMw * 1.12).toFixed(1)));
  assert.equal(overrideFlagship.hel3BurnKgHour > nominalFlagship.hel3BurnKgHour, true);

  const shutdown = computeShipTelemetrySeries(ships, ['SVL-640'], false);
  const shutdownFlagship = shutdown.find((p) => p.shipId === 'SVL-640')!;
  assert.equal(shutdownFlagship.mode, 'SHUTDOWN');
  assert.equal(shutdownFlagship.reactorMw <= 180, true);
  assert.equal(shutdownFlagship.loadPct, 6.4);
});

test('computeFleetRadarMetrics and inline chart builders return calibrated 6-axis and ship/biodome points', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  const radar = computeFleetRadarMetrics(state.fleetShips, state.fleetBiodomes, ['SVL-204'], false);
  assert.equal(radar.length, 6);
  const readinessAxis = radar.find((r) => r.axis === 'Gotowość Floty')!;
  assert.equal(readinessAxis.displayValue, '5/6');

  const reactorChart = buildReactorInlineChart(state.fleetShips, [], true);
  assert.equal(reactorChart.points.length, 6);
  assert.equal(reactorChart.points[0].status, 'OVERRIDE');

  const bioChart = buildBiodomeInlineChart(state.fleetBiodomes);
  assert.equal(bioChart.points.length, 5);
  assert.equal(bioChart.kind, 'oxygen_biodomes');

  const ntf = buildFleetNotification(state.fleetShips, 1, { shipId: 'SVL-408', severity: 'CRITICAL', source: 'HYBRID' });
  assert.equal(ntf.shipId, 'SVL-408');
  assert.equal(ntf.severity, 'CRITICAL');
  assert.equal(ntf.source, 'HYBRID');
});

test('OmegaKernelStore executes OMEGA-CORE-COMMAND-2026 interactive actions and persists state across restarts', () => {
  const storeA = new OmegaKernelStore();
  const init = storeA.getState();
  assert.equal(init.omegaCoreCommand.projectCode, OMEGA_CORE_PROJECT_CODE);
  assert.equal(init.omegaCoreCommand.prepaidExpansionUsd, OMEGA_CORE_EXPANSION_BUDGET_USD);
  assert.equal(init.omegaCoreCommand.combinedPrepaidUsd, 125_040_000);
  assert.equal(init.omegaCoreCommand.sreAgents.length, 0);

  // Override toggle on
  const ovRes = storeA.executeFleetCommandAction('override');
  assert.equal(ovRes.ok, true);
  assert.equal(ovRes.state.omegaCoreCommand.activeOverrideMode, true);
  assert.equal(ovRes.inlineChart?.points.length, 6);
  assert.equal((ovRes.interactiveActions?.length ?? 0) >= 3, true);

  // Emergency shutdown on SVL-204 and recovery
  const sdRes = storeA.executeFleetCommandAction('emergency_shutdown', 'SVL-204');
  assert.equal(sdRes.ok, true);
  assert.equal(sdRes.state.omegaCoreCommand.emergencyShutdownShips.includes('SVL-204'), true);

  // SRE cycle executes cleanly even with 0 AI SRE agents
  const sreRes = storeA.executeFleetCommandAction('sre_cycle');
  assert.equal(sreRes.ok, true);
  assert.equal(sreRes.state.omegaCoreCommand.sreAgents.length, 0);

  // Emit real-time fleet notification
  const { notification } = storeA.emitFleetNotification({
    shipId: 'SVL-640',
    severity: 'WARN',
    title: 'Testowy alert telemetrii',
  });
  assert.equal(notification.shipId, 'SVL-640');
  assert.equal(notification.severity, 'WARN');

  // Toggle fleet notifications in chat
  storeA.setFleetNotificationsInChat(false);
  assert.equal(storeA.getState().omegaCoreCommand.fleetNotificationsInChat, false);

  // Persist & rehydrate across restart
  const snap = storeA.exportSnapshot([]);
  const storeB = new OmegaKernelStore();
  storeB.hydrateSnapshot(snap);
  const restored = storeB.getState().omegaCoreCommand;
  assert.equal(restored.activeOverrideMode, true);
  assert.equal(restored.emergencyShutdownShips.includes('SVL-204'), true);
  assert.equal(restored.fleetNotificationsInChat, false);
  assert.equal(restored.sreAgents.length, 0);
  assert.equal(restored.notifications[0].title, 'Testowy alert telemetrii');

  // Recovery toggle removes SVL-204 from shutdown list
  const recRes = storeB.executeFleetCommandAction('emergency_shutdown', 'SVL-204');
  assert.equal(recRes.state.omegaCoreCommand.emergencyShutdownShips.includes('SVL-204'), false);
});

test('OMEGA-CORE-EXPANSION-2026-X (v7.0 Alpha) & OMEGA-SHIELD-INFINITY actions mutate state and persist cleanly', async () => {
  const { computeBoostedBiodomeO2, OMEGA_SHIELD_PROTOCOL, OMEGA_V7_KERNEL_RELEASE, OMEGA_V7_PROJECT_CODE } =
    await import('./fleetTelemetry');

  const storeA = new OmegaKernelStore();
  const initV7 = storeA.getState().omegaExpansionV7;
  assert.equal(initV7.projectCode, OMEGA_V7_PROJECT_CODE);
  assert.equal(initV7.kernelReleaseV7, OMEGA_V7_KERNEL_RELEASE);
  assert.equal(initV7.shieldProtocol, OMEGA_SHIELD_PROTOCOL);
  assert.equal(initV7.tpuFleetNodes.length, 6);
  assert.equal(initV7.mandiantAiAgents.length, 0);
  assert.equal(initV7.biosphereBoostPct, 250);
  assert.equal(initV7.cinemaCoverMode, false);

  // +250% Biosphere O2 boost equals 3.5x baseline
  const bio = computeBoostedBiodomeO2(storeA.getState().fleetBiodomes, 250);
  assert.equal(bio.multiplier, 3.5);
  assert.equal(bio.boostedTotalKgDay > bio.baselineTotalKgDay * 3.4, true);

  // Toggle Cinema 8K VFX Cover Mode
  const cinOn = storeA.executeFleetCommandAction('toggle_cinema_mode');
  assert.equal(cinOn.ok, true);
  assert.equal(cinOn.state.omegaExpansionV7.cinemaCoverMode, true);

  // AI-Self-Healing sub-millisecond test
  const cyclesBefore = cinOn.state.omegaExpansionV7.selfHealingCycles;
  const healRes = storeA.executeFleetCommandAction('self_healing_test');
  assert.equal(healRes.ok, true);
  assert.equal(healRes.state.omegaExpansionV7.selfHealingCycles, cyclesBefore + 1);
  assert.equal(healRes.state.omegaExpansionV7.selfHealingLatencyMs < 0.001, true);

  // Honey-Pot 8K VFX audit redirect
  const hpBefore = healRes.state.omegaExpansionV7.honeypotRedirectsCount;
  const hpRes = storeA.executeFleetCommandAction('honeypot_audit');
  assert.equal(hpRes.ok, true);
  assert.equal(hpRes.state.omegaExpansionV7.honeypotRedirectsCount, hpBefore + 1);

  // TPU v5p fleet sync
  const tpuRes = storeA.executeFleetCommandAction('tpu_boost_sync');
  assert.equal(tpuRes.ok, true);
  assert.equal(tpuRes.state.omegaExpansionV7.tpuFleetNodes.every((n) => n.enclaveStatus === 'ISOLATED_RING0_ONLY'), true);

  // Snapshot export & hydrate retains v7 state
  const snap = storeA.exportSnapshot([]);
  const storeB = new OmegaKernelStore();
  storeB.hydrateSnapshot(snap);
  const restoredV7 = storeB.getState().omegaExpansionV7;
  assert.equal(restoredV7.cinemaCoverMode, true);
  assert.equal(restoredV7.selfHealingCycles, cyclesBefore + 1);
  assert.equal(restoredV7.honeypotRedirectsCount, hpBefore + 1);
});

