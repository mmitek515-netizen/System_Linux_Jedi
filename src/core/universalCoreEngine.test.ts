import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyUniversalCoreChatDirective,
  applyUniversalCoreInteractiveAction,
  computeUniversalIndicator100,
  createDefaultUniversalCoreState,
  evolveCoreAlgorithm,
  generateRandomContainerProfile,
} from './universalCoreEngine';

test('Universal 100% Indicator computes exact height and volume for any irregular random container across 0%-100%', () => {
  const container = generateRandomContainerProfile('test-irregular-seed-42', '2026-12-01T12:00:00.000Z');
  assert.equal(container.widths.length, 12);

  const testPercents = [0, 10, 25, 33.33, 50, 72.5, 90, 100];
  let prevHeight = -1;
  for (const pct of testPercents) {
    const m = computeUniversalIndicator100(container, pct);
    assert.equal(m.targetPercent, pct);
    assert.ok(m.calibrationErrorPct < 0.002, `Expected calibration error < 0.002%, got ${m.calibrationErrorPct}`);
    assert.ok(m.fillHeightPercent >= prevHeight, 'Height must increase monotonically with target percentage');
    assert.ok(Math.abs(m.filledUnits + m.remainingUnits - container.totalCapacityUnits) < 0.05);
    prevHeight = m.fillHeightPercent;
  }
});

test('Self-Evolving Core never repeats a genome hash and only deploys when candidate fitness strictly improves', () => {
  const base = createDefaultUniversalCoreState('2026-12-01T12:00:00.000Z');
  let core = base.selfEvolvingCore;
  const seenHashes = new Set<string>([core.activeGenomeHash]);

  for (let i = 1; i <= 15; i++) {
    const prevFitness = core.activeFitnessScore;
    const prevActiveHash = core.activeGenomeHash;
    const { next, record } = evolveCoreAlgorithm(core, `live-telemetry-input-${i}`, `2026-12-01T12:00:${String(i).padStart(2, '0')}.000Z`);

    assert.equal(seenHashes.has(record.genomeHash), false, 'Genome hash must never repeat');
    seenHashes.add(record.genomeHash);

    if (record.deployed) {
      assert.ok(next.activeFitnessScore > prevFitness, 'Deployed genome must strictly improve fitness');
      assert.equal(next.activeGenomeHash, record.genomeHash);
    } else {
      assert.equal(next.activeFitnessScore, prevFitness, 'Rejected genome must preserve previous fitness');
      assert.equal(next.activeGenomeHash, prevActiveHash);
    }
    core = next;
  }

  assert.equal(core.generation, 15);
  assert.equal(core.seenGenomes.length, 16);
});

test('applyUniversalCoreChatDirective processes all recent operator chat commands sequentially', () => {
  let state = createDefaultUniversalCoreState('2026-12-01T12:43:00.000Z');
  const ctx = { modules: [], fleetShips: [], ollamaOnline: false };

  const r1 = applyUniversalCoreChatDirective(
    state,
    'Stwórz aktualizacje swojego rdzenia systemu. Ma to być aktualizacja która ulepszy algorytm twojego rdzenia. Ma być samoewolujacy na bazie danych wejściowych i nie powtarzający się nigdy. Wdroz ja jeśli będzie lepiej',
    ctx
  );
  assert.equal(r1.matched, true);
  assert.equal(r1.intentCategory, 'omega_self_evolving_core');
  assert.ok(r1.nextState.selfEvolvingCore.generation >= 1);
  state = r1.nextState;

  const r2 = applyUniversalCoreChatDirective(
    state,
    'Skonfiguruj cały system I środowisko od nowa w systemie I każdy parametr I tak dalej',
    ctx
  );
  assert.equal(r2.matched, true);
  assert.equal(r2.nextState.environmentSync.calibratedParametersCount, 128);
  state = r2.nextState;

  const r3 = applyUniversalCoreChatDirective(
    state,
    'Stwórz projekt na bazie tego: masz losowe opakowanie ale dzięki uniwersalenmu wskaźnikowi 100% jesteś zawsze w stanie wskazać dowolny procent opakowania. Stworz na bazie tego najlepszy projekt',
    ctx
  );
  assert.equal(r3.matched, true);
  assert.equal(r3.nextState.universalIndicator.deployedInSystem, true);
  assert.ok(r3.nextState.universalIndicator.measurement.calibrationErrorPct < 0.002);
  state = r3.nextState;

  const r4 = applyUniversalCoreChatDirective(
    state,
    'Stwórz aktualizacje systemu na bazie tego i wdróż w twoim systemie',
    ctx
  );
  assert.equal(r4.matched, true);
  assert.equal(r4.nextState.systemRelease, 'v11.5-OMEGA_EVOLVE');
  state = r4.nextState;

  const r5 = applyUniversalCoreChatDirective(
    state,
    'Zaktualizuj mi wszystko w systemie co mam statki ollame żeby działała i mcp I tak dalej żeby to używane było',
    ctx
  );
  assert.equal(r5.matched, true);
  assert.equal(r5.nextState.environmentSync.mcpStatus, 'ONLINE');
  assert.equal(r5.nextState.environmentSync.mcpToolsCount, 12);
  state = r5.nextState;

  const interactive = applyUniversalCoreInteractiveAction(
    state,
    'set_target_percent',
    { targetPercent: 82.5 },
    ctx
  );
  assert.equal(interactive.nextState.universalIndicator.targetPercent, 82.5);
  assert.ok(interactive.nextState.universalIndicator.measurement.calibrationErrorPct < 0.002);

  const r6 = applyUniversalCoreChatDirective(
    state,
    'Stwórz projekt na bazie poprzedniego projektu że wskaźnikiem 100%. W projekcie ma byc sposob liczenia uniwersalny na bazie tego dowolnego równania. PROJECT nazwij: Matematyka_97',
    ctx
  );
  assert.equal(r6.matched, true);
  assert.equal(r6.nextState.matematyka97.deployed, true);
  assert.equal(r6.nextState.matematyka97.projectName, 'Matematyka_97');
  state = r6.nextState;

  const solved = applyUniversalCoreInteractiveAction(
    state,
    'solve_matematyka97',
    { equation: '3*x + 7 = 28' },
    ctx
  );
  assert.equal(solved.nextState.matematyka97.lastSolution.solvedValue, 7);
  assert.equal(solved.nextState.matematyka97.lastSolution.indicatorConvergencePct, 100);

  const r7 = applyUniversalCoreChatDirective(
    state,
    'Zmień nazwę w tym systemie na Aria i w każdym innym naszym',
    ctx
  );
  assert.equal(r7.matched, true);
  assert.equal(r7.renameAiToAria, true);
  assert.equal(r7.nextState.aiIdentityName, 'Aria');
});

test('renameFleetToOmegaSequence deduplicates repeated ships and keeps Omega_1..Omega_N stable across repeated syncs', async () => {
  const { renameFleetToOmegaSequence } = await import('./universalCoreEngine.js');
  const { OmegaKernelStore } = await import('./omegaKernel.js');

  const store = new OmegaKernelStore();
  store.executeCommand('Zmień nazwy statków żeby było od Omega_2 i tak dalej. Utrzymuj tę nazewnictwo');
  // First sync adds STAR_1 & OMNIKEY_II if not yet present and normalizes them into Omega sequence
  store.syncChatDeployedFleetExpansion({ liveJitter: false });
  const steadyCount = store.getState().fleetShips.length;
  assert.ok(steadyCount >= 7 && steadyCount <= 10, `Expected clean unique fleet count, got ${steadyCount}`);

  // Subsequent repeated syncs MUST NEVER duplicate STAR_1 / OMNIKEY_II
  store.syncChatDeployedFleetExpansion({ liveJitter: false });
  store.syncChatDeployedFleetExpansion({ liveJitter: false });
  store.syncChatDeployedFleetExpansion({ liveJitter: true });

  const shipsAfter = store.getState().fleetShips;
  assert.equal(shipsAfter.length, steadyCount);
  assert.ok(shipsAfter.every((s) => /^OMEGA-\d+$/i.test(s.shipId)));

  // Even if handed artificially duplicated ships, renameFleetToOmegaSequence collapses them back cleanly
  const duplicated = [...shipsAfter, { ...shipsAfter[1], shipId: 'OMEGA-99' }, { ...shipsAfter[2], shipId: 'OMEGA-100' }];
  const deduped = renameFleetToOmegaSequence(duplicated);
  assert.equal(deduped.length, steadyCount);
});

