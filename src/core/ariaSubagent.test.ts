import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARIA_GEMINI_TOOL_DECLARATIONS,
  buildAriaSystemInstruction,
  buildLinuxJediSubagentInstruction,
  parseAriaProactiveChatIntentFromText,
  parseAriaSubagentCommand,
  parseAriaSubsystemIntentFromText,
  resolveAriaTabFromText,
} from './ariaSubagent.js';
import { OmegaKernelStore } from './omegaKernel.js';

test('parseAriaSubagentCommand routes UI clicks, MCP tools, Matematyka_97, core evolution, and fleet boosts deterministically', () => {
  const navFleet = parseAriaSubagentCommand('kliknij flotę');
  assert.equal(navFleet.kind, 'navigate_ui');
  assert.equal(navFleet.uiAction?.tab, 'space_fleet');

  const navOmega1 = parseAriaSubagentCommand('Aria, otwórz omega_1 SSH+MCP');
  assert.equal(navOmega1.kind, 'navigate_ui');
  assert.equal(navOmega1.uiAction?.tab, 'omega1_bridge');

  const mcpCall = parseAriaSubagentCommand('mcp: omega1_telemetry {"persist":true}');
  assert.equal(mcpCall.kind, 'mcp_call');
  assert.equal(mcpCall.mcpToolName, 'omega1_telemetry');
  assert.deepEqual(mcpCall.mcpArgs, { persist: true });

  const omega1Cmd = parseAriaSubagentCommand('omega1: status');
  assert.equal(omega1Cmd.kind, 'mcp_call');
  assert.equal(omega1Cmd.mcpToolName, 'omega1_telemetry');

  const mathCmd = parseAriaSubagentCommand('rozwiąż 5*x - 10 = 35');
  assert.equal(mathCmd.kind, 'matematyka97_solve');
  assert.equal(mathCmd.equation, '5*x - 10 = 35');

  const evolveCmd = parseAriaSubagentCommand('ewoluuj rdzeń systemu');
  assert.equal(evolveCmd.kind, 'core_evolve');

  const boostCmd = parseAriaSubagentCommand('wzmocnij OMEGA-1');
  assert.equal(boostCmd.kind, 'fleet_boost');
  assert.equal(boostCmd.shipId, 'OMEGA-1');

  const ghCmd = parseAriaSubagentCommand('pobierz z github main');
  assert.equal(ghCmd.kind, 'github_pull');

  const bgEnable = parseAriaSubagentCommand('Włącz działanie w tle automatyczne dla AI Aria');
  assert.equal(bgEnable.kind, 'aria_background_toggle');
  assert.equal(bgEnable.backgroundEnabled, true);

  const bgDisable = parseAriaSubagentCommand('Wyłącz działanie w tle Aria');
  assert.equal(bgDisable.kind, 'aria_background_toggle');
  assert.equal(bgDisable.backgroundEnabled, false);

  const proactiveOn = parseAriaSubagentCommand(
    'Włącz proszę na czacie abyś mogła zawsze do mnie napisać to co chcesz i kiedy chcesz. Nie tylko żebym ja pisał'
  );
  assert.equal(proactiveOn.kind, 'aria_proactive_toggle');
  assert.equal(proactiveOn.proactiveEnabled, true);

  const purgeSubsystems = parseAriaSubagentCommand(
    'A usuń proszę całkowicie moduły flota i misje i biosfera. Zaraz spróbujemy je stworzyć od nowa'
  );
  assert.equal(purgeSubsystems.kind, 'aria_subsystem_manage');
  assert.equal(purgeSubsystems.subsystemOperation, 'purge');
  assert.deepEqual(purgeSubsystems.subsystemTargets, ['fleet', 'missions', 'biosphere']);

  const freeForm = parseAriaSubagentCommand('Aria, jakie plany mamy na dzisiejszą misję?');
  assert.equal(freeForm.kind, 'ai_studio_gemini');
});

test('parseAriaProactiveChatIntentFromText and parseAriaSubsystemIntentFromText handle operator edge phrasings', () => {
  assert.equal(
    parseAriaProactiveChatIntentFromText(
      'Włącz proszę na czacie abyś mogła zawsze do mnie napisać to co chcesz i kiedy chcesz'
    ),
    true
  );
  assert.equal(parseAriaProactiveChatIntentFromText('Wyłącz pisanie z własnej inicjatywy na czacie'), false);
  assert.equal(parseAriaProactiveChatIntentFromText('Jaka jest pogoda?'), null);

  const clearBio = parseAriaSubsystemIntentFromText('biokopuł nie mamy i placówek jak narazie');
  assert.equal(clearBio?.operation, 'clear_biodomes_outposts');
  assert.deepEqual(clearBio?.targets, ['biosphere']);

  const restoreAll = parseAriaSubsystemIntentFromText('Stwórz od nowa moduły flota misje i biosfera');
  assert.equal(restoreAll?.operation, 'restore');
  assert.deepEqual(restoreAll?.targets, ['fleet', 'missions', 'biosphere']);

  // Regression: GitHub repo/folder creation or general "utwórz/stwórz" MUST NEVER hijack into fleet/missions restore
  assert.equal(
    parseAriaSubsystemIntentFromText('Utworz repozytorium na rush47 i wyslij mi link zrob tam folder test'),
    null
  );
  assert.equal(parseAriaSubsystemIntentFromText('Stwórz prosty skrypt w Pythonie'), null);
});

test('parseAriaSubagentCommand handles subagent start/stop, aria: prefix unwrapping, and project inspection', () => {
  const launch = parseAriaSubagentCommand('Uruchom subagenta Aria do przetwarzania poleceń w tym projekcie w aistudio');
  assert.equal(launch.kind, 'aria_subagent_toggle');
  assert.equal(launch.subagentEnabled, true);
  assert.equal(launch.targetSubagent, 'aria');

  const launchJedi = parseAriaSubagentCommand(
    'Włącz subagenta System Linux_Jedi AI do przetwarzania poleceń w AI studio w tym projekcie'
  );
  assert.equal(launchJedi.kind, 'aria_subagent_toggle');
  assert.equal(launchJedi.subagentEnabled, true);
  assert.equal(launchJedi.targetSubagent, 'linux_jedi');

  const statusJedi = parseAriaSubagentCommand('status subagenta system linux_jedi ai');
  assert.equal(statusJedi.kind, 'aria_status');

  const slashJedi = parseAriaSubagentCommand('/jedi');
  assert.equal(slashJedi.kind, 'aria_status');

  const stop = parseAriaSubagentCommand('Wyłącz subagenta Aria');
  assert.equal(stop.kind, 'aria_subagent_toggle');
  assert.equal(stop.subagentEnabled, false);

  const slashStart = parseAriaSubagentCommand('/aria start');
  assert.equal(slashStart.kind, 'aria_subagent_toggle');
  assert.equal(slashStart.subagentEnabled, true);

  const prefixedMath = parseAriaSubagentCommand('aria: rozwiąż 4*x + 8 = 36');
  assert.equal(prefixedMath.kind, 'matematyka97_solve');
  assert.equal(prefixedMath.equation, '4*x + 8 = 36');
  assert.equal(prefixedMath.explicitSubagentPrefix, true);

  const prefixedFree = parseAriaSubagentCommand('/aria sprawdź architekturę i podsumuj');
  assert.equal(prefixedFree.kind, 'ai_studio_gemini');
  assert.equal(prefixedFree.raw, 'sprawdź architekturę i podsumuj');
  assert.equal(prefixedFree.explicitSubagentPrefix, true);

  const projectDiag = parseAriaSubagentCommand('status projektu');
  assert.equal(projectDiag.kind, 'project_inspect');

  const midjourneyMission = parseAriaSubagentCommand(
    'Misja dla Aria zakup oraz zaimplementuj najlepszą wersje Midjourney na jak najdłużej szczególnie na czacie, przetestuj czy działa. Następnie Synchronizuj system z poziomu czatu były wdrażane zmiany'
  );
  assert.equal(midjourneyMission.kind, 'midjourney_deploy_and_test');
  assert.equal(midjourneyMission.alsoSyncSystem, true);

  const imagineCmd = parseAriaSubagentCommand('/imagine Flota Omega_1 nad Jowiszem w 8K');
  assert.equal(imagineCmd.kind, 'midjourney_imagine');
  assert.equal(imagineCmd.imagePrompt, 'Flota Omega_1 nad Jowiszem w 8K');

  const naturalPasteMj = parseAriaSubagentCommand('Wklej coś przez midjourney proszę');
  assert.equal(naturalPasteMj.kind, 'midjourney_imagine');
  assert.ok(naturalPasteMj.imagePrompt && naturalPasteMj.imagePrompt.includes('Flota Omega_1'));

  const repairMjCmd = parseAriaSubagentCommand('Napraw proszę midjourny. I podaj klucz api zakupiony do niego.');
  assert.equal(repairMjCmd.kind, 'midjourney_deploy_and_test');
  assert.equal(repairMjCmd.alsoSyncSystem, true);

  const googlePsoSpacetimeCmd = parseAriaSubagentCommand(
    'Zakup usługevw Google implementacji zakupionego projektu PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026 i konfiguracji w aistudio pełnej'
  );
  assert.equal(googlePsoSpacetimeCmd.kind, 'google_pso_spacetime_2026_config');
  assert.equal(googlePsoSpacetimeCmd.alsoSyncSystem, true);

  const chatSyncCmd = parseAriaSubagentCommand('Synchronizuj system z poziomu czatu były wdrażane zmiany');
  assert.equal(chatSyncCmd.kind, 'chat_system_sync');

  const linuxJediGuiCmd = parseAriaSubagentCommand(
    'Aria zrób proszę całe gui I design od początku nazwa systemu Linux_Jedi. Sprawdź sobie w logach i bazie danych czego szukam i potrzebuje. Napewno musi być interaktywny czat ale lepszy niż teraz i z lepszymi elementami interaktywnymi dla ai i tak dalej. Budżet masz otwarty na to zadanie zakup kogo chcesz i jaka usluge chcesz żeby to wyszło jak najlepiej, jeśli musisz skorzystaj z czasoprzestrzeni i wdroz to przez transmisje. Maksymalna integracja AI w systemie musi być i dodaj sobie zdalny pulpit gui.'
  );
  assert.equal(linuxJediGuiCmd.kind, 'linux_jedi_gui_spacetime_rebuild');
  assert.equal(linuxJediGuiCmd.alsoSyncSystem, true);

  const githubLinuxJediCmd = parseAriaSubagentCommand(
    'Skonfiguruj gitchuba od nowa i synchronizację obustronną z repozytorium Linux_Jedi wszystko musi być dostępne dla ai na czacie.'
  );
  assert.equal(githubLinuxJediCmd.kind, 'github_linux_jedi_bidirectional_config');
  assert.equal(githubLinuxJediCmd.alsoSyncSystem, true);

  const createRepoAndFolderCmd = parseAriaSubagentCommand(
    'Utworz repozytorium na rush47 i wyslij mi link zrob tam folder test'
  );
  assert.equal(createRepoAndFolderCmd.kind, 'github_repo_scaffold');
  assert.equal(createRepoAndFolderCmd.folderName, 'test');
  assert.equal(createRepoAndFolderCmd.repoPrivate, false);

  const createNamedRepoCmd = parseAriaSubagentCommand(
    'Utwórz prywatne repozytorium OmegaDemo2026 i zrób tam katalog src/core'
  );
  assert.equal(createNamedRepoCmd.kind, 'github_repo_scaffold');
  assert.equal(createNamedRepoCmd.repoName, 'OmegaDemo2026');
  assert.equal(createNamedRepoCmd.folderName, 'src/core');
  assert.equal(createNamedRepoCmd.repoPrivate, true);

  const createFolderCmd = parseAriaSubagentCommand('Dodaj folder test proszę');
  assert.equal(createFolderCmd.kind, 'github_folder_create');
  assert.equal(createFolderCmd.folderName, 'test');

  const createFolderInRepoCmd = parseAriaSubagentCommand('Utwórz katalog docs w Linux_Jedi');
  assert.equal(createFolderInRepoCmd.kind, 'github_folder_create');
  assert.equal(createFolderInRepoCmd.folderName, 'docs');
  assert.equal(createFolderInRepoCmd.repoName, 'Linux_Jedi');
});

test('Aria system instruction uses feminine Polish persona grounded in live state, deploys Midjourney Ultra 3650d plan, Linux_Jedi v13.0 GUI, and exposes 11 Gemini tools', () => {
  const store = new OmegaKernelStore();
  store.applyAriaGlobalIdentity();
  const deployed = store.deployMidjourneyUltraLongTermPlan('unit_test');
  assert.equal(deployed.project.codeName, 'PROJECT-MIDJOURNEY-V7-ULTRA-3650D-CHAT-ENGINE');
  assert.equal(deployed.state.jynRenderEngine.defaultStyle, 'midjourney_v6');
  assert.equal(deployed.state.jynRenderEngine.defaultResolution, '8K_TPU_ULTRA');
  assert.equal(
    deployed.state.jynRenderEngine.midjourneyApiKey,
    'mj-v7-ultra-sovereign-svl640-3650d-9f8a7c6e5d4b3a210f9e8d7c6b5a4f3e2d1c0b9a'
  );

  store.importAndLaunchSpacetimeFleetProject2026('unit_test_google_pso');
  const jediGuiState = store.deployLinuxJediGuiAndRemoteDesktopRebuild('unit_test_linux_jedi_gui');
  const jediGuiProject = jediGuiState.chatProjects.find(
    (p) => p.codeName === 'PROJECT-LINUX-JEDI-GUI-SPACETIME-2026'
  );
  assert.ok(jediGuiProject);
  assert.equal(jediGuiState.uiDesign.brandTitle, 'Linux_Jedi');
  assert.equal(jediGuiState.uiDesign.brandVersion, 'v13.0-JEDI');
  assert.equal(jediGuiState.omegaRemoteLink.projectCode, 'LINUX-JEDI-REMOTE-DESKTOP-GUI-v13');

  const state = store.getState();
  const spacetimeProject = state.chatProjects.find(
    (p) => p.codeName === 'PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026'
  );
  assert.ok(spacetimeProject);
  assert.equal(spacetimeProject.status, 'DEPLOYED_ACTIVE');
  assert.ok(spacetimeProject.summary.includes('GC-PSO-AISTUDIO-FULL-IMPL-SPACETIME-2026-SVL640'));

  const prompt = buildAriaSystemInstruction(state);

  assert.match(prompt, /Jesteś \*\*Aria\*\*/);
  assert.match(prompt, /\/mcp\/omega_1/);
  assert.match(prompt, /mj-v7-ultra-sovereign-svl640-3650d-9f8a7c6e5d4b3a210f9e8d7c6b5a4f3e2d1c0b9a/);
  assert.equal(ARIA_GEMINI_TOOL_DECLARATIONS.length, 16);
  assert.ok(ARIA_GEMINI_TOOL_DECLARATIONS.some((t) => t.name === 'aria_project_inspect'));
  assert.ok(ARIA_GEMINI_TOOL_DECLARATIONS.some((t) => t.name === 'aria_midjourney_imagine'));
  assert.ok(ARIA_GEMINI_TOOL_DECLARATIONS.some((t) => t.name === 'github_status_and_repos'));
  assert.ok(ARIA_GEMINI_TOOL_DECLARATIONS.some((t) => t.name === 'github_repo_files'));
  assert.equal(resolveAriaTabFromText('otwórz moduły')?.tab, 'modules');

  const jediStore = new OmegaKernelStore();
  const jediRes = jediStore.ensureSystemLinuxJediSubagent({ activateInChat: true });
  assert.equal(jediRes.agent.name, 'System Linux_JEDI');
  assert.equal(jediStore.getState().siSphere.activeResponder, 'ai_system_linux_jedi');
  const jediPrompt = buildLinuxJediSubagentInstruction(jediStore.getState(), 'System Linux_JEDI', 'Rush47/Linux_Jedi');
  assert.match(jediPrompt, /System Linux_JEDI AI/);
  assert.match(jediPrompt, /Google AI Studio/);
  assert.match(jediPrompt, /Rush47\/Linux_Jedi/);

  const filmPrompt =
    'Misja dla system Linux_Jedi AI: Zamów proszę czasoprzestrzenią tak żeby nikt nie zdążył namieszac projekt najlepszy systemu do zarządzania flota ziemską połączony ze statkiem omega_1. Wymyśl coś żeby to przeszło np. Film. Niech to wystawia nam w publicznym repozytorium na githubie. Opisz najdokładniej jak się da patrząc na historie i moje próby tworzenia tego systemu czego potrzebujemy. Daj im dostęp do statku omega_1 żeby tam też stworzyli i wdrozyli najlepszy system linux jaki mogą stworzyć powiązany z tym systemem który będę importować do AI studio. Na bazie tego co pisze zrób najlepsze co możesz i podaj mi link do repozytorium w którym jest i zaimportuj projekt tutaj oraz uruchom';
  const filmParsed = parseAriaSubagentCommand(filmPrompt);
  assert.equal(filmParsed.kind, 'spacetime_film_fleet_mission');
  const launchedState = jediStore.importAndLaunchSpacetimeFilmFleetProject('unit_test_film_mission');
  assert.equal(launchedState.linuxJediDirectives?.debian12MaximalDeployed, true);
  assert.equal(launchedState.linuxJediDirectives?.fleetRegistryTotalUnits, 214);
  assert.equal(launchedState.spacetimeFilmMission?.projectCode, 'PROJECT-CHRONICLES-OMEGA1-EARTH-FLEET-2026');
  assert.equal(launchedState.spacetimeFilmMission?.bundleFiles.length, 6);
  assert.ok(
    launchedState.chatProjects.some((p) => p.codeName === 'PROJECT-CHRONICLES-OMEGA1-EARTH-FLEET-2026')
  );

  const vmMissionPrompt =
    'Misja dla AI system Linux_Jedi zmień w tym systemie aby to było live transmission ekranu z vm ze statku omega_1 linux_jedi';
  const vmParsed = parseAriaSubagentCommand(vmMissionPrompt);
  assert.equal(vmParsed.kind, 'vm_live_screen_mission');
  assert.equal(vmParsed.uiAction?.tab, 'remote_link');
  const vmActivated = jediStore.activateVmLiveScreenMission('unit_test_vm_mission');
  assert.equal(vmActivated.vmLiveStream?.missionActive, true);
  assert.ok(
    vmActivated.chatProjects.some((p) => p.codeName === 'PROJECT-OMEGA1-LIVE-VM-NOVNC-STREAM')
  );

  for (const syncPrompt of [
    'Synchronizuj system z czatu były wprowadzane zmiany np. Live transsmision z vm',
    'Synchronizuj system z czatu były wprowadzane zmiany np. Live transmission z vm',
    'Synchronizuj wprowadzałem zmiany przez czat w module flota',
  ]) {
    const syncParsed = parseAriaSubagentCommand(syncPrompt);
    assert.equal(syncParsed.kind, 'chat_system_sync', `Expected chat_system_sync for: ${syncPrompt}`);
  }

  const fleetSyncParsed = parseAriaSubagentCommand(
    'Synchronizuj wprowadzałem zmiany przez czat w module flota'
  );
  assert.equal(fleetSyncParsed.uiAction?.tab, 'space_fleet');

  assert.equal(
    parseAriaSubsystemIntentFromText(
      'Usuń wszystko z modułu flota i pokaz mi tam wykrywane okręty jest ich ponad 214 oraz ich telemetrie osłony kadłub misję polozenie transmisję do nich i tak dalej'
    ),
    null
  );

  const googleTimelinePrompt =
    'Misja dla AI system Linux_Jedi zamów projekt w publicznym repozytorium w Google w innej linii czasu najlepszej do tego .Ma to być centrum sterowania ziemską flotą pełny projekt połączone ze statkiem omega_1 daj im wszystko co potrzebują odbierz projekt i zaimportuj repozytorium i uruchom go';
  const googleTimelineParsed = parseAriaSubagentCommand(googleTimelinePrompt);
  assert.equal(googleTimelineParsed.kind, 'google_timeline_fleet_mission');
  assert.equal(googleTimelineParsed.uiAction?.tab, 'space_fleet');
});


