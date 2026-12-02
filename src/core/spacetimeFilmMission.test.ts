import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPACETIME_FILM_PROJECT_CODE,
  analyzeOperatorHistoryAndNeeds,
  buildDefaultSpacetimeFilmMissionState,
  buildSpacetimeFilmRepoScaffold,
  isSpacetimeFilmFleetMissionPrompt,
} from './spacetimeFilmMission.js';
import { OmegaKernelStore } from './omegaKernel.js';
import { containsLikelySecret } from '../utils/githubFiles.js';

test('isSpacetimeFilmFleetMissionPrompt matches spacetime film + earth fleet + omega_1 mission without hijacking simple repo commands', () => {
  const userMissionPrompt =
    'Misja dla system Linux_Jedi AI: Zamów proszę czasoprzestrzenią tak żeby nikt nie zdążył namieszac projekt najlepszy systemu do zarządzania flota ziemską połączony ze statkiem omega_1. Wymyśl coś żeby to przeszło np. Film. Niech to wystawia nam w publicznym repozytorium na githubie. Opisz najdokładniej jak się da patrząc na historie i moje próby tworzenia tego systemu czego potrzebujemy. Daj im dostęp do statku omega_1 żeby tam też stworzyli i wdrozyli najlepszy system linux jaki mogą stworzyć powiązany z tym systemem który będę importować do AI studio. Na bazie tego co pisze zrób najlepsze co możesz i podaj mi link do repozytorium w którym jest i zaimportuj projekt tutaj oraz uruchom';

  assert.equal(isSpacetimeFilmFleetMissionPrompt(userMissionPrompt), true);
  assert.equal(
    isSpacetimeFilmFleetMissionPrompt('Wygląd się nie zmienił zaimportuj projekt ponownie misja dla system Linux_Jedi'),
    true
  );
  assert.equal(
    isSpacetimeFilmFleetMissionPrompt('Utworz repozytorium na rush47 i wyslij mi link zrob tam folder test'),
    false
  );
  assert.equal(
    isSpacetimeFilmFleetMissionPrompt('Utwórz prywatne repozytorium OmegaDemo2026 i zrób tam katalog src/core'),
    false
  );
});

test('buildSpacetimeFilmRepoScaffold synthesizes operator history, Omega_1 Linux access, and secret-free public repo files', () => {
  const store = new OmegaKernelStore();
  store.ensureSystemLinuxJediSubagent({ activateInChat: true });
  store.importAndLaunchSpacetimeFilmFleetProject('test_setup');
  const state = store.getState();

  assert.equal(state.uiDesign.themePreset, 'tactical_amber');
  assert.equal(state.uiDesign.brandTitle, 'Chronicles of Omega_1 · Linux_JEDI');
  assert.equal(state.chatProjects[0]?.codeName, SPACETIME_FILM_PROJECT_CODE);

  const synthesis = analyzeOperatorHistoryAndNeeds(state);
  assert.ok(synthesis.projectCount >= 1);
  assert.ok(synthesis.historicalGaps.length >= 4);
  assert.ok(synthesis.coreRequirements.length >= 5);

  const files = buildSpacetimeFilmRepoScaffold(state, '2026-12-02T05:10:00.000Z');
  assert.equal(files.length, 6);
  const paths = files.map((f) => f.path);
  assert.ok(paths.includes('README.md'));
  assert.ok(paths.includes('docs/HISTORIA_I_SPECYFIKACJA_SYSTEMU.md'));
  assert.ok(paths.includes('omega1-bridge/omega1-access-and-deployment.json'));
  assert.ok(paths.includes('linux-os/deploy-omega1-debian12-ring0.sh'));
  assert.ok(paths.includes('aistudio/aistudio-import-manifest.json'));
  assert.ok(paths.includes('film-treatment/CHRONICLES_OF_OMEGA1_SCREENPLAY_SPEC.md'));

  for (const file of files) {
    assert.ok(file.bytes > 100);
    assert.equal(containsLikelySecret(file.content), false, `Secret leaked in ${file.path}`);
  }

  const missionState = buildDefaultSpacetimeFilmMissionState(state, '2026-12-02T05:10:00.000Z');
  assert.equal(missionState.projectCode, SPACETIME_FILM_PROJECT_CODE);
  assert.equal(missionState.importedAndRunning, true);
  assert.equal(missionState.omega1LinuxDeployed, true);
  assert.equal(missionState.omega1AccessGranted, true);
  assert.equal(missionState.githubStatus, 'AWAITING_GITHUB_TOKEN');
});
