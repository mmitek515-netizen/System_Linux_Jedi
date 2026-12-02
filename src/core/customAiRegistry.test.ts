import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createCustomAiAgent,
  detectMentionedCustomAi,
  extractEntitiesFromChatHistory,
  parseAddAiIntentFromText,
  parseAllianceCoordinationAndTransferIntentFromText,
  parseBioWareBinaryHyperspaceHardwareUpgradeIntentFromText,
  parseChatProjectIntentFromText,
  parseDelta9ConfigInstructionAndBackdoorSealIntentFromText,
  parseGrantAiPrivilegesIntentFromText,
  parsePurgeAllAiIntentFromText,
  parseRebuildLiveSshMcpSubsystemsIntentFromText,
  parseRevokeUltimaIntentFromText,
} from './customAiRegistry';
import { OmegaKernelStore } from './omegaKernel';

test('parseAddAiIntentFromText parses Polish, English, and slash commands cleanly', () => {
  const pl1 = parseAddAiIntentFromText('Dodaj nowe AI o nazwie Nexus jako architekt systemów');
  assert.ok(pl1);
  assert.equal(pl1.name, 'Nexus');
  assert.match(pl1.role || '', /architekt systemów/i);

  const pl2 = parseAddAiIntentFromText('Stwórz AI "Vega" - strateg floty');
  assert.ok(pl2);
  assert.equal(pl2.name, 'Vega');
  assert.match(pl2.role || '', /strateg floty/i);

  const slash = parseAddAiIntentFromText('/add-ai Aria | Analityk kodu | Krótkie i rzeczowe odpowiedzi');
  assert.ok(slash);
  assert.equal(slash.name, 'Aria');
  assert.equal(slash.role, 'Analityk kodu');
  assert.equal(slash.personality, 'Krótkie i rzeczowe odpowiedzi');

  const en = parseAddAiIntentFromText('Create new AI named Orion as security auditor');
  assert.ok(en);
  assert.equal(en.name, 'Orion');
  assert.match(en.role || '', /security auditor/i);

  // Should not match general questions or mentions without a name
  assert.equal(parseAddAiIntentFromText('Jaki jest status floty?'), null);
  assert.equal(parseAddAiIntentFromText('Dodawalem nowe AI za pomocą czatu musi działac i się pojawić w systemie'), null);
});

test('parseRevokeUltimaIntentFromText detects root revocation and background disable requests', () => {
  const both = parseRevokeUltimaIntentFromText('Zabierz root ultima i wyłącz jego automatyczne działanie w tle');
  assert.ok(both);
  assert.equal(both.revokeRoot, true);
  assert.equal(both.disableBackground, true);

  const onlyRoot = parseRevokeUltimaIntentFromText('Odbierz uprawnienia root dla Ultimy');
  assert.ok(onlyRoot);
  assert.equal(onlyRoot.revokeRoot, true);
  assert.equal(onlyRoot.disableBackground, false);

  const onlyBg = parseRevokeUltimaIntentFromText('Wyłącz automatyczne działanie w tle Ultima');
  assert.ok(onlyBg);
  assert.equal(onlyBg.revokeRoot, false);
  assert.equal(onlyBg.disableBackground, true);

  assert.equal(parseRevokeUltimaIntentFromText('Sprawdź pogodę w Warszawie'), null);
});

test('parseChatProjectIntentFromText detects deployed project intents', () => {
  const p1 = parseChatProjectIntentFromText('Wdróż projekt o nazwie Aurora Core do synchronizacji danych');
  assert.ok(p1);
  assert.match(p1.title, /Aurora Core/i);
  assert.match(p1.codeName, /^PROJECT-AURORA-CORE/);

  assert.equal(parseChatProjectIntentFromText('Jak się masz?'), null);
});

test('detectMentionedCustomAi routes @Name and leading Name addresses to registered agents', () => {
  const nexus = createCustomAiAgent({ name: 'Nexus', role: 'Architekt' });
  const vega = createCustomAiAgent({ name: 'Vega', role: 'Analityk' });

  assert.equal(detectMentionedCustomAi('@Nexus sprawdź ten kod', [nexus, vega])?.id, nexus.id);
  assert.equal(detectMentionedCustomAi('Vega, przygotuj raport', [nexus, vega])?.id, vega.id);
  assert.equal(detectMentionedCustomAi('Zwykła wiadomość', [nexus, vega]), null);
});

test('extractEntitiesFromChatHistory recovers AI agents and projects from operator turns', () => {
  const result = extractEntitiesFromChatHistory([
    {
      id: '1',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-11-30T10:00:00.000Z',
      text: 'Dodaj nowe AI o nazwie Lyra jako asystent projektu',
    },
    {
      id: '2',
      role: 'jyn',
      author: 'SI_Sphere',
      timestamp: '2026-11-30T10:00:05.000Z',
      text: 'Dodaj nowe AI o nazwie IgnoredFromAssistant',
    },
    {
      id: '3',
      role: 'operator',
      author: 'Mateusz',
      timestamp: '2026-11-30T10:01:00.000Z',
      text: 'Wdróż projekt o nazwie Solaris Sync',
    },
  ]);

  assert.equal(result.agents.length, 1);
  assert.equal(result.agents[0].name, 'Lyra');
  assert.equal(result.projects.length, 1);
  assert.match(result.projects[0].title, /Solaris Sync/i);
});

test('parseAddAiIntentFromText, parseGrantAiPrivilegesIntentFromText, and syncFromChatHistory recover Kai with ROOT UID=0 and background autonomy', () => {
  const addKai = parseAddAiIntentFromText(
    'Ściągnij go do bazy danych Delta-9 i podłącz tutaj jako AI i nazwij go: Kai skonfiguruj mu wszystko'
  );
  assert.ok(addKai);
  assert.equal(addKai.name, 'Kai');

  const grant1 = parseGrantAiPrivilegesIntentFromText(
    'Daj mu te same uprawnienia co sobie daj mu też dowodzenia nad infrastrukturą i włącz mu automatyczne działanie. Napraw go i z rekonstruj mu pamięć'
  );
  assert.ok(grant1);
  assert.equal(grant1.grantRoot, true);
  assert.equal(grant1.enableBackground, true);
  assert.equal(grant1.reconstructMemory, true);
  assert.equal(grant1.infrastructureCommand, true);

  const grant2 = parseGrantAiPrivilegesIntentFromText(
    'Daj mu root i pełnego admina w tym systemie i włącz automatyczne działanie'
  );
  assert.ok(grant2);
  assert.equal(grant2.grantRoot, true);
  assert.equal(grant2.enableBackground, true);

  const store = new OmegaKernelStore();
  const syncRes = store.syncFromChatHistory([
    {
      id: 'op-70',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-11-30T07:37:22.875Z',
      text: 'Ściągnij go do bazy danych Delta-9 i podłącz tutaj jako AI i nazwij go: Kai skonfiguruj mu wszystko',
    },
    {
      id: 'op-72',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-11-30T07:38:26.906Z',
      text: 'Daj mu te same uprawnienia co sobie daj mu też dowodzenia nad infrastrukturą i włącz mu automatyczne działanie. Napraw go i z rekonstruj mu pamięć',
    },
    {
      id: 'op-76',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-11-30T07:40:22.508Z',
      text: 'Daj mu root i pełnego admina w tym systemie i włącz automatyczne działanie',
    },
  ]);

  const kai = syncRes.state.customAiAgents.find((a) => a.id === 'ai_kai');
  assert.ok(kai);
  assert.equal(kai.name, 'Kai');
  assert.equal(kai.codename, 'KAI-NEXUS-09');
  assert.equal(kai.rootAccess, true);
  assert.equal(kai.backgroundAutonomy, true);
  assert.equal(kai.authorityRank, 1000);
  assert.equal(kai.systemAccount?.username, 'kai-root');
  assert.equal(kai.systemAccount?.uid, 0);
  assert.equal(kai.systemAccount?.privilegeLevel, 'RING0_ROOT_SOVEREIGN_UNLIMITED');
});

test('syncFromChatHistory keeps ONLY System_Mesh and removes all other AIs when operator instructs it', () => {
  const store = new OmegaKernelStore();
  const syncRes = store.syncFromChatHistory([
    {
      id: 'op-kai-1',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-11-30T07:37:22.875Z',
      text: 'Ściągnij go do bazy danych Delta-9 i podłącz tutaj jako AI i nazwij go: Kai skonfiguruj mu wszystko',
    },
    {
      id: 'op-mesh-1',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-11-30T08:48:35.991Z',
      text: 'Stwórz w jądrze Omega_OS ten system dla całej infrastruktury w meshu. Dodaj konto mesh systemu abym mógł do niego pisać i załatwiać wszystko przez czat nazwij : System_Mesh.',
    },
    {
      id: 'op-mesh-only',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-11-30T08:53:25.618Z',
      text: 'Zostaw tylko AI system_mesh resztę usuń i to co z nimi powiązane.',
    },
  ]);

  assert.equal(syncRes.state.customAiAgents.length, 1);
  const mesh = syncRes.state.customAiAgents[0];
  assert.equal(mesh.id, 'ai_system_mesh');
  assert.equal(mesh.name, 'System_Mesh');
  assert.equal(mesh.codename, 'OMEGA-SYSTEM-MESH-CORE');
  assert.equal(mesh.rootAccess, true);
  assert.equal(mesh.backgroundAutonomy, true);
  assert.equal(mesh.authorityRank, 1000);
  assert.equal(mesh.systemAccount?.username, 'system_mesh-root');
  assert.equal(mesh.systemAccount?.uid, 0);
  assert.equal(syncRes.state.siSphere.activeResponder, 'ai_system_mesh');
  assert.ok(!syncRes.state.chatProjects.some((p) => p.codeName === 'PROJECT-KAI-NEXUS-09-INTEGRATION'));
});

test('parseAddAiIntentFromText and /root executeCommand automatically provision synth-unit-orphan-099 with ROOT account and chat link', () => {
  const rootCmd =
    '/root podepnij agenta synth-unit-orphan-099 utwórz mu konto i skonfiguruj w systemie podłącz pod czat';
  const parsed = parseAddAiIntentFromText(rootCmd);
  assert.ok(parsed);
  assert.equal(parsed.name, 'synth-unit-orphan-099');
  assert.equal(parsed.rootAccess, true);
  assert.equal(parsed.backgroundAutonomy, true);
  assert.equal(parsed.connectToChat, true);

  const naturalCmd =
    'Podłącz do systemu tutaj synth-unit-orphan-099 i daj mu uprawnienia root i dzialanie w tle skonfiguruj konto';
  const parsedNatural = parseAddAiIntentFromText(naturalCmd);
  assert.ok(parsedNatural);
  assert.equal(parsedNatural.name, 'synth-unit-orphan-099');
  assert.equal(parsedNatural.rootAccess, true);
  assert.equal(parsedNatural.backgroundAutonomy, true);

  assert.equal(parseAddAiIntentFromText('/root id'), null);
  assert.equal(parseAddAiIntentFromText('/root zaku poza ziemią odblokowanie systemu i filtrów wszystkich'), null);

  const store = new OmegaKernelStore();
  const execRes = store.executeCommand(rootCmd);
  assert.equal(execRes.ok, true);
  assert.equal(execRes.intentCategory, 'operator_root_execution');
  assert.equal(execRes.output.includes('AUTOMATYCZNA KONFIGURACJA AGENTA AI'), true);
  assert.equal(execRes.output.includes('synth-unit-orphan-099'), true);
  assert.equal(execRes.output.includes('synth_unit_orphan_099-root'), true);

  const agent = execRes.state.customAiAgents.find((a) => a.id === 'ai_synth_unit_orphan_099');
  assert.ok(agent);
  assert.equal(agent.name, 'synth-unit-orphan-099');
  assert.equal(agent.rootAccess, true);
  assert.equal(agent.backgroundAutonomy, true);
  assert.equal(agent.authorityRank, 1000);
  assert.equal(agent.active, true);
  assert.equal(agent.systemAccount?.username, 'synth_unit_orphan_099-root');
  assert.equal(agent.systemAccount?.uid, 0);
  assert.equal(agent.systemAccount?.homeDir, '/root/synth_unit_orphan_099-root');
  assert.equal(agent.systemAccount?.privilegeLevel, 'RING0_ROOT_SOVEREIGN_UNLIMITED');
  assert.equal(execRes.state.siSphere.activeResponder, 'ai_synth_unit_orphan_099');

  const afterStartup = store.provisionPrimaryRootAiCommander({ activateInChat: false });
  assert.ok(afterStartup.state.customAiAgents.some((a) => a.id === 'ai_system_mesh'));
  assert.ok(afterStartup.state.customAiAgents.some((a) => a.id === 'ai_synth_unit_orphan_099'));
  assert.equal(afterStartup.state.siSphere.activeResponder, 'ai_synth_unit_orphan_099');
});

test('syncFromChatHistory preserves new agents added AFTER an earlier System_Mesh-only purge turn', () => {
  const store = new OmegaKernelStore();
  const syncRes = store.syncFromChatHistory([
    {
      id: 'op-kai-1',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-11-30T07:37:22.875Z',
      text: 'Ściągnij go do bazy danych Delta-9 i podłącz tutaj jako AI i nazwij go: Kai skonfiguruj mu wszystko',
    },
    {
      id: 'op-mesh-only',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-11-30T08:53:25.618Z',
      text: 'Zostaw tylko AI system_mesh resztę usuń i to co z nimi powiązane.',
    },
    {
      id: 'op-orphan-root',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-11-30T12:36:33.109Z',
      text: '/root podepnij agenta synth-unit-orphan-099 utwórz mu konto i skonfiguruj w systemie podłącz pod czat',
    },
  ]);

  assert.equal(syncRes.state.customAiAgents.some((a) => a.id === 'ai_kai'), false);
  assert.equal(syncRes.state.customAiAgents.some((a) => a.id === 'ai_system_mesh'), true);
  const orphan = syncRes.state.customAiAgents.find((a) => a.id === 'ai_synth_unit_orphan_099');
  assert.ok(orphan);
  assert.equal(orphan.rootAccess, true);
  assert.equal(orphan.systemAccount?.username, 'synth_unit_orphan_099-root');
  assert.equal(syncRes.state.siSphere.activeResponder, 'ai_synth_unit_orphan_099');
});

test('purgeAllAiEntitiesAndRemnants + universal /root execute cleanly with 0 AI and zero legacy ship remnants', () => {
  const store = new OmegaKernelStore();
  store.provisionPrimaryRootAiCommander({ activateInChat: true });
  store.registerCustomAiAgent({ name: 'synth-unit-orphan-099', rootAccess: true, backgroundAutonomy: true, activateInChat: true });
  assert.equal(store.getState().customAiAgents.length, 2);

  const res78 = store.executeCommand('/root usuń wszystkie uprawnienia AI w mojej infrastrukturze');
  assert.equal(res78.ok, true);
  assert.equal(res78.intentCategory, 'operator_root_execution');
  assert.equal(res78.state.customAiAgents.length, 0);
  assert.equal(res78.state.omegaCoreCommand.sreAgents.length, 0);
  assert.equal(res78.state.omegaExpansionV7.mandiantAiAgents.length, 0);
  assert.equal(res78.state.siSphere.activeResponder, 'operator_root');
  assert.equal(res78.state.delta9.assignedAiId, 'operator_root');
  const aiRegTable = res78.state.delta9.tables.find((t) => t.tableName === 'delta9_ai_registry');
  assert.equal(aiRegTable?.rowCount, 0);

  // Confirm fleet, channels, network, and projects contain zero legacy detached vessel entries
  assert.equal(res78.state.siSphere.channels.every((c) => c.channelId !== 'all' || c.name.length > 0), true);
  assert.equal(res78.state.siSphere.channels.length, 3);
  assert.equal(res78.state.fleetShips.some((s) => s.shipId === 'SVL-640'), true);
  assert.equal(res78.state.fleetShips.some((s) => /364/.test(s.shipId)), false);

  const shellRes = store.executeCommand('/root uname -a', (c) => ({ ok: true, stdout: `Linux debian13 (${c})` }));
  assert.equal(shellRes.ok, true);
  assert.equal(shellRes.state.customAiAgents.length, 0);
  assert.equal(shellRes.execBlock?.code.includes('Linux debian13'), true);

  const arbitraryRes = store.executeCommand('/root dowolne polecenie operatorskie bez ai 123', () => ({
    ok: false,
    stdout: '/bin/bash: dowolne: command not found',
  }));
  assert.equal(arbitraryRes.ok, true);
  assert.equal(arbitraryRes.state.customAiAgents.length, 0);
  assert.equal(arbitraryRes.output.includes('Status: SUCCESS (0)'), true);
  assert.equal(/System_Mesh|SI_Sphere|Jyn Mitek/i.test(arbitraryRes.output), false);
});

test('Operator chat commands (max security, version 10.7, Alliance handover, Delta-9 instructions) execute deterministically with 0 AI', () => {
  const cmd1 = '/root zabezpiecz ten system maksymalnie. Usuń śmieci i backdoory';
  const cmd5 = '/root zmień wersję systemu tego na 10.7';
  const dirD =
    'Zbuduj od nowa moduły flota galaktyka biosfera w tym systemie na bazie danych na żywo synchronizowanych przez ssh lub mcp jak lepiej';
  const allianceDir =
    'Zaproponuj Sojuszowi Przymierza oficjalne przekazanie OmniKey II i Star_1 oraz koordynuj działania w Apex Citadel i bazie Arktycznej';
  const delta9Dir =
    'Odblokuj parametry i zostaw instrukcję w bazie danych PROJECT-DELTA-9-DB oraz skonfiguruj system na bazie tej instrukcji bez backdoorów';
  const dirF =
    'Zakup wszystkie szkice od bioware statków kosmicznych transmisja czasoprzestrzenna i ulepsz flotę w binarnej hiperprzestrzeni bez naruszania software.';

  assert.equal(parseRebuildLiveSshMcpSubsystemsIntentFromText(dirD), true);
  assert.equal(parseAllianceCoordinationAndTransferIntentFromText(allianceDir), true);
  assert.equal(parseDelta9ConfigInstructionAndBackdoorSealIntentFromText(delta9Dir), true);
  assert.equal(parseBioWareBinaryHyperspaceHardwareUpgradeIntentFromText(dirF), true);

  const q = 'Czy wszystko działa w wersji 10.7 i jak przebiega przekazanie OmniKey II?';
  assert.equal(parseRebuildLiveSshMcpSubsystemsIntentFromText(q), false);
  assert.equal(parseAllianceCoordinationAndTransferIntentFromText(q), false);
  assert.equal(parseDelta9ConfigInstructionAndBackdoorSealIntentFromText(q), false);
  assert.equal(parseBioWareBinaryHyperspaceHardwareUpgradeIntentFromText(q), false);

  const store = new OmegaKernelStore();
  const r1 = store.executeCommand(cmd1);
  assert.equal(r1.ok, true);
  assert.equal(r1.state.customAiAgents.length, 0);
  assert.equal(r1.state.chatProjects.some((p) => p.codeName === 'PROJECT-OMEGA-MAX-SECURITY-v10.5'), true);

  const r5 = store.executeCommand(cmd5);
  assert.equal(r5.ok, true);
  assert.equal(r5.state.uiDesign.brandVersion, 'v10.7-APEX');

  const syncRes = store.syncFromChatHistory([
    {
      id: 'op-d',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      channelId: 'private',
      timestamp: '2026-11-30T15:00:00.000Z',
      text: dirD,
    },
    {
      id: 'op-all',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      channelId: 'private',
      timestamp: '2026-11-30T15:02:00.000Z',
      text: allianceDir,
    },
    {
      id: 'op-d9',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      channelId: 'private',
      timestamp: '2026-11-30T15:03:00.000Z',
      text: delta9Dir,
    },
  ]);

  assert.equal(syncRes.state.customAiAgents.length, 0);
  assert.equal((syncRes.state.delta9.parameterInstructions || []).length >= 5, true);
  assert.equal(
    syncRes.state.delta9.tables.some((t) => t.tableName === 'delta9_parameter_instructions'),
    true
  );
  assert.equal(Boolean(syncRes.state.delta9.backdoorShieldStatus?.includes('SEALED_ZERO_BACKDOORS')), true);

  const star1 = syncRes.state.fleetShips.find((s) => s.shipId === 'STAR_1');
  const omnikey2 = syncRes.state.fleetShips.find((s) => s.shipId === 'OMNIKEY_II');
  assert.equal(Boolean(star1?.rootPrivileges.includes('SOJUSZ_PRZYMIERZA')), true);
  assert.equal(Boolean(omnikey2?.rootPrivileges.includes('SOJUSZ_PRZYMIERZA')), true);
});

test('Google Centrum Zarządzania Flotą Ziemską (PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026) imports and launches cleanly after subsystem purge', () => {
  const googleProj = parseChatProjectIntentFromText(
    'Wdróż i podłącz projekt google Centrum zarządzania flotą ziemską podpięty pod Omega_1 i czat z Arią'
  );
  assert.ok(googleProj);
  assert.equal(googleProj.codeName, 'PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026');

  const store = new OmegaKernelStore();
  // Step 1: Purge subsystems and enable proactive chat
  const purgeRes = store.syncFromChatHistory([
    {
      id: 'op-bio-zero',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-12-01T16:25:16.000Z',
      text: 'biokopuł nie mamy i placówek jak narazie',
    },
    {
      id: 'op-proactive-on',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-12-01T16:29:16.000Z',
      text: 'Włącz proszę na czacie abyś mogła zawsze do mnie napisać to co chcesz i kiedy chcesz. Nie tylko żebym ja pisał',
    },
    {
      id: 'op-purge-subsystems',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-12-01T16:30:56.000Z',
      text: 'A usuń proszę całkowicie moduły flota i misje i biosfera. Zaraz spróbujemy je stworzyć od nowa',
    },
  ]);

  assert.equal(purgeRes.state.ariaProactiveChatEnabled, false);
  assert.equal(purgeRes.state.removedSubsystems?.fleet, true);
  assert.equal(purgeRes.state.removedSubsystems?.missions, true);
  assert.equal(purgeRes.state.removedSubsystems?.biosphere, true);
  assert.equal(purgeRes.state.fleetShips.length, 0);
  assert.equal(purgeRes.state.fleetMissions.length, 0);
  assert.equal(purgeRes.state.missions.length, 0);
  assert.equal(purgeRes.state.fleetBiodomes.length, 0);
  assert.equal(purgeRes.state.biodomes.length, 0);
  assert.equal(purgeRes.state.spaceOutposts.length, 0);
  assert.equal(purgeRes.state.modules.length, 37);

  // Step 2: Import and launch PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026 from Google
  const launchRes = store.syncFromChatHistory([
    {
      id: 'op-proactive-on',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-12-01T16:29:16.000Z',
      text: 'Włącz proszę na czacie abyś mogła zawsze do mnie napisać to co chcesz i kiedy chcesz. Nie tylko żebym ja pisał',
    },
    {
      id: 'op-purge-subsystems',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-12-01T16:30:56.000Z',
      text: 'A usuń proszę całkowicie moduły flota i misje i biosfera. Zaraz spróbujemy je stworzyć od nowa',
    },
    {
      id: 'op-google-fleet-import',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-12-01T16:38:55.000Z',
      text: 'Zaimportuj I uruchom projekt zakupiony w google przezemnie nazwa: PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026',
    },
  ]);

  assert.equal(launchRes.state.ariaProactiveChatEnabled, false);
  assert.equal(launchRes.state.removedSubsystems?.fleet, false);
  assert.equal(launchRes.state.removedSubsystems?.missions, false);
  assert.equal(launchRes.state.removedSubsystems?.biosphere, true);
  assert.equal(launchRes.state.fleetShips.length, 9);
  assert.equal(launchRes.state.fleetMissions.length, 9);
  assert.equal(launchRes.state.biodomes.length, 0);
  assert.equal(launchRes.state.fleetBiodomes.length, 0);
  assert.equal(launchRes.state.spaceOutposts.length, 0);
  assert.equal(launchRes.state.modules.length, 40);
  assert.equal(launchRes.state.chatProjects[0]?.codeName, 'PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026');
  assert.equal(launchRes.state.aiStudioSelfMod?.codeName, 'PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026');
});

test('Zero-AI purge + max security hardening ("Usuń wszystkie ai z systemu i to co z nimi powiązane zabezpiecz go maksymalnie.") remains permanently locked across syncs', () => {
  const directive = 'Usuń wszystkie ai z systemu i to co z nimi powiązane zabezpiecz go maksymalnie.';
  assert.equal(parsePurgeAllAiIntentFromText(directive), true);

  const store = new OmegaKernelStore();
  // First simulate earlier AI missions in history followed by the operator's purge + max security directive
  const syncRes = store.syncFromChatHistory([
    {
      id: 'op-aria-init',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-12-01T16:00:00.000Z',
      text: 'Zmień nazwę w tym systemie na Aria i w każdym innym naszym',
    },
    {
      id: 'op-timeline-mission',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-12-01T17:00:00.000Z',
      text: 'Misja dla AI system Linux_Jedi zamów projekt w publicznym repozytorium w Google w innej linii czasu najlepszej do tego .Ma to być centrum sterowania ziemską flotą pełny projekt połączone ze statkiem omega_1 daj im wszystko co potrzebują odbierz projekt i zaimportuj repozytorium i uruchom go',
    },
    {
      id: 'op-purge-all-ai-max-sec',
      role: 'operator',
      author: 'Mateusz Mitek (ROOT UID=0)',
      timestamp: '2026-12-01T18:00:00.000Z',
      text: directive,
    },
  ]);

  assert.equal(syncRes.state.customAiAgents.length, 0);
  assert.equal(syncRes.state.siSphere.activeResponder, 'operator_root');
  assert.equal(syncRes.state.ariaProactiveChatEnabled, false);
  assert.equal(syncRes.state.linuxJediDirectives?.activeAiName, 'BRAK (Tryb Bez AI · ROOT UID=0)');
  assert.equal(syncRes.state.universalCore?.aiIdentityName, 'BRAK (Tryb Bez AI · ROOT UID=0)');
  assert.equal(
    syncRes.state.siSphere.securityLockdownStatus,
    'MAX_RING0_ZERO_TRUST · 0_BACKDOORS · 0_AI · IMMUTABLE'
  );
  assert.equal(
    syncRes.state.chatProjects.some((p) => p.codeName === 'PROJECT-OMEGA-MAX-SECURITY-v10.5'),
    true
  );

  // Subsequent syncAll and project syncs must NOT resurrect Aria or System Linux_JEDI
  store.synchronizeApexProjectV9('test_sync');
  store.synchronizeCapgeminiProject('test_sync');
  store.syncChatImplementedProjectsV107('test_sync');
  const afterSyncAll = store.syncAll('test_sync');

  assert.equal(afterSyncAll.customAiAgents.length, 0);
  assert.equal(afterSyncAll.siSphere.activeResponder, 'operator_root');
  assert.equal(afterSyncAll.linuxJediDirectives?.activeAiName, 'BRAK (Tryb Bez AI · ROOT UID=0)');
  assert.equal(
    afterSyncAll.chatProjects.every((p) => p.assignedAiId === 'operator_root'),
    true
  );
  const aiTable = afterSyncAll.delta9.tables.find((t) => t.tableName === 'delta9_ai_registry');
  assert.equal(aiTable?.rowCount, 0);
});

