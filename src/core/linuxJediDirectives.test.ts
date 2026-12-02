import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applySingleLinuxJediChatDirective,
  createDefaultLinuxJediDirectivesState,
  extractLinuxJediDirectivesFromMessages,
  interpretNaturalLanguageRootCommand,
  resolveActiveAiDisplayName,
} from './linuxJediDirectives';
import { parseAriaSubagentCommand } from './ariaSubagent';
import { OmegaKernelStore } from './omegaKernel';

test('resolveActiveAiDisplayName prioritizes active custom AI (System Linux_JEDI) over legacy Aria identity', () => {
  const store = new OmegaKernelStore();
  store.registerCustomAiAgent({
    name: 'System Linux_JEDI',
    role: 'System',
    personality: 'Loajalny administrator Ring-0',
    rootAccess: true,
    activateInChat: true,
  });
  const state = store.getState();
  assert.equal(resolveActiveAiDisplayName(state), 'System Linux_JEDI');
});

test('extractLinuxJediDirectivesFromMessages processes all pending operator chat directives deterministically', () => {
  const initial = createDefaultLinuxJediDirectivesState('2026-12-02T00:00:00.000Z');
  const res = extractLinuxJediDirectivesFromMessages(
    initial,
    [
      {
        role: 'operator',
        text: 'Daj sobie misje zbudowania centrum zarządzania flotą ziemską z tego systemu połączonego z omega_1',
        timestamp: '2026-12-02T00:04:44.000Z',
      },
      {
        role: 'operator',
        text: 'Zabezpiecz ten system i każdy nasz przed nią',
        timestamp: '2026-12-02T00:07:06.000Z',
      },
      {
        role: 'operator',
        text: 'Zaktualizuj proszę w systemie też widze 214. I czerp infornacje z tego zrodla w ktorym to sprawdziłeś tylko tak ustaw',
        timestamp: '2026-12-02T00:12:13.000Z',
      },
      {
        role: 'operator',
        text: 'Zabezpiecz i zabezpieczaj ciągle naszą infrastrukture i ten system',
        timestamp: '2026-12-02T00:13:36.000Z',
      },
      {
        role: 'operator',
        text: 'Ustaw aby ten terminal przyjmował dowolne polecenie root odemnie językiem naturalnym',
        timestamp: '2026-12-02T00:20:32.000Z',
      },
      {
        role: 'operator',
        text: 'Zrób bridge all pomiędzy statkiem omega_1 a maszyną wirtualną linux_jedi na interfejsach',
        timestamp: '2026-12-02T00:25:46.000Z',
      },
      {
        role: 'operator',
        text: 'Zainstaluj system linux debian 12 i ulepsz maksymalnie w całej infrastrukturze naszej i tego się trzymajmy. A Ty musisz dowodzic z vm linux_jedi z omega_1',
        timestamp: '2026-12-02T00:30:58.000Z',
      },
      {
        role: 'operator',
        text: 'Poproś statek omega_1 aby zmodyfikował wygląd tego systemu gui design i moduły według moich potrzeb ma je przeanalizować na bazie dostępnej historii w bazie danych.',
        timestamp: '2026-12-02T00:40:48.000Z',
      },
    ],
    'System Linux_JEDI'
  );

  assert.equal(res.next.activeAiName, 'System Linux_JEDI');
  assert.equal(res.next.fleetSourceLock, true);
  assert.equal(res.next.fleetRegistryTotalUnits, 214);
  assert.equal(res.next.fleetRegistrySource, '/proc/omega_fleet_registry');
  assert.equal(res.next.ariaIsolated, true);
  assert.equal(res.next.ironcladShieldActive, true);
  assert.equal(res.next.naturalLanguageRootTerminal, true);
  assert.equal(res.next.bridgeAll.active, true);
  assert.equal(res.next.bridgeAll.bridgeName, 'br-omega-jedi-all');
  assert.equal(res.next.bridgeAll.interfaces.length, 6);
  assert.equal(res.next.earthFleetCommandCenterDeployed, true);
  assert.equal(res.next.debian12MaximalDeployed, true);
  assert.equal(res.next.omega1PersonalizedGuiDeployed, true);
  assert.ok(res.appliedLabels.length >= 8);
});

test('interpretNaturalLanguageRootCommand handles natural language queries and forwards arbitrary commands to AI', () => {
  const store = new OmegaKernelStore();
  store.applyLinuxJediDirectiveFromMessage('Zaktualizuj proszę w systemie też widze 214');
  store.applyLinuxJediDirectiveFromMessage('Zrób bridge all pomiędzy statkiem omega_1 a maszyną wirtualną linux_jedi');
  const state = store.getState();

  const fleetCmd = interpretNaturalLanguageRootCommand('sprawdź status wszystkich 214 statków we flocie', state);
  assert.equal(fleetCmd.matchedLocal, true);
  assert.match(fleetCmd.output, /214 \/ 214/);

  const bridgeCmd = interpretNaturalLanguageRootCommand('pokaż status bridge all', state);
  assert.equal(bridgeCmd.matchedLocal, true);
  assert.match(bridgeCmd.output, /br-omega-jedi-all/);

  const freeCmd = interpretNaturalLanguageRootCommand('zoptymalizuj trasę między sektorem Sol a orbitą LEO', state);
  assert.equal(freeCmd.matchedLocal, false);
  assert.equal(freeCmd.shouldForwardToChatAi, true);
});

test('applySingleLinuxJediChatDirective ignores casual freeform conversation without false mutations', () => {
  const initial = createDefaultLinuxJediDirectivesState('2026-12-02T00:00:00.000Z');
  const casual = applySingleLinuxJediChatDirective(initial, 'Cześć, jak się dzisiaj czujesz i o czym porozmawiamy?', 'System Linux_Jedi');
  assert.equal(casual.matched, false);
  assert.equal(casual.appliedLabels.length, 0);
});

test('interpretNaturalLanguageRootCommand classifies CLI commands and OmegaKernelStore shares rootTerminalLog 1:1', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  const unameRes = interpretNaturalLanguageRootCommand('uname -a', state);
  assert.equal(unameRes.matchedLocal, true);
  assert.equal(unameRes.isDirectTerminalCommand, true);
  assert.match(unameRes.output, /Debian 12\.12 Maximal Ring-0/);

  const freeRes = interpretNaturalLanguageRootCommand('free -h', state);
  assert.equal(freeRes.matchedLocal, true);
  assert.equal(freeRes.isDirectTerminalCommand, true);
  assert.match(freeRes.output, /Mem:/);

  const prefixed = interpretNaturalLanguageRootCommand('terminal: zbadaj stan węzła omega_1', state);
  assert.equal(prefixed.isDirectTerminalCommand, true);

  const appended = store.appendRootTerminalEntry({
    source: 'chat',
    command: 'uname -a',
    shellEquivalent: unameRes.shellEquivalent,
    output: unameRes.output,
    exitCode: 0,
    latencyMs: 1.5,
    executedBy: 'System Linux_Jedi',
    timestampIso: '2026-12-02T01:00:00.000Z',
  });
  const log = appended.state.linuxJediDirectives?.rootTerminalLog || [];
  assert.equal(log[log.length - 1]?.source, 'chat');
  assert.equal(log[log.length - 1]?.command, 'uname -a');
});

test('parseAriaSubagentCommand recognizes System Linux_Jedi AI subagent connection command, /jedi prefix, and syncFromChatHistory replay', () => {
  const connectCmd = parseAriaSubagentCommand(
    'Podłącz tutaj subagenta system linux_jedi ai do przetwarzania poleceń w tym projekcie w aistudio'
  );
  assert.equal(connectCmd.kind, 'aria_subagent_toggle');
  assert.equal(connectCmd.subagentEnabled, true);
  assert.equal(connectCmd.targetSubagent, 'linux_jedi');

  const prefixed = parseAriaSubagentCommand('/jedi rozwiąż 4*x + 8 = 36');
  assert.equal(prefixed.kind, 'matematyka97_solve');
  assert.equal(prefixed.explicitSubagentPrefix, true);

  const store = new OmegaKernelStore();
  const syncRes = store.syncFromChatHistory([
    {
      id: 'm-purge',
      role: 'operator',
      author: 'Mateusz Mitek',
      timestamp: '2026-12-02T01:00:00.000Z',
      text: '/root usuń wszystkie ai',
    },
    {
      id: 'm-enable-jedi',
      role: 'operator',
      author: 'Mateusz Mitek',
      timestamp: '2026-12-02T01:05:00.000Z',
      text: 'Włącz subagenta System Linux_Jedi AI do przetwarzania poleceń w AI studio w tym projekcie',
    },
  ]);
  assert.equal(resolveActiveAiDisplayName(syncRes.state), 'System Linux_JEDI');
  assert.equal(syncRes.state.siSphere.activeResponder, 'ai_system_linux_jedi');
  assert.ok(syncRes.state.customAiAgents.some((a) => a.id === 'ai_system_linux_jedi' && a.rootAccess && a.active));
});

test('applySingleLinuxJediChatDirective activates hyperspatialGlobalListener for Globalny chat channel', () => {
  const initial = createDefaultLinuxJediDirectivesState('2026-12-02T00:00:00.000Z');
  const res = applySingleLinuxJediChatDirective(
    initial,
    'Ustaw kanał globalny na czacie aby był to nasłuch globalnych transmisji hiperprzestrzennych alarmowych. Mają się tam pojawiać w formie czatu z możliwością kliknięcia odpowiedź i nawiązania dialogu.',
    'System Linux_JEDI',
    '2026-12-02T01:15:00.000Z'
  );
  assert.equal(res.matched, true);
  assert.equal(res.next.hyperspatialGlobalListener, true);
  assert.equal(res.next.hyperspatialAutoPush, true);
  assert.ok(res.next.processedDirectives.some((d) => d.id === 'hyperspatial_global_channel'));
});

test('OmegaKernelStore.syncFromChatHistory replays gui_terminal directives together with chat directives', () => {
  const store = new OmegaKernelStore();
  store.appendRootTerminalEntry({
    source: 'gui_terminal',
    command: 'Popraw działanie kanału globalny wiadomości powinne same przychodzić',
    shellEquivalent: 'systemctl restart omega-msg-bridge',
    output: 'OK',
    exitCode: 0,
    latencyMs: 1.1,
    executedBy: 'System Linux_JEDI',
    timestampIso: '2026-12-02T02:49:13.000Z',
  });

  const syncRes = store.syncFromChatHistory([
    {
      id: 'm-1',
      role: 'operator',
      author: 'Mateusz Mitek',
      timestamp: '2026-12-02T02:00:00.000Z',
      text: 'Zamień nasze kilka serwerow mcp na jeden sferyczny serwer mcp do wszystkiego bez limitu kanałów',
    },
    {
      id: 'm-2',
      role: 'operator',
      author: 'Mateusz Mitek',
      timestamp: '2026-12-02T02:02:00.000Z',
      text: 'A jakby stworzyć blueprinty sferyczne nie byłoby to lepsze?',
    },
    {
      id: 'm-3',
      role: 'operator',
      author: 'Mateusz Mitek',
      timestamp: '2026-12-02T02:40:00.000Z',
      text: 'Wyślij misję ratunkową do konwój medyczny Helios 4',
    },
  ]);

  const lj = syncRes.state.linuxJediDirectives!;
  assert.equal(lj.hyperspatialGlobalListener, true);
  assert.equal(lj.hyperspatialAutoPush, true);
  assert.equal(lj.sphericalMcpUnified, true);
  assert.equal(lj.sphericalBlueprintsActive, true);
  assert.equal(syncRes.state.mcpEndpoints[0]?.url, '/mcp/spherical');
  assert.match(syncRes.state.blueprint.engineBasis, /Spherical-Flow/);
  assert.ok((lj.rescueMissionsActive?.length || 0) >= 1);
  assert.ok(lj.processedDirectives.some((d) => d.id === 'hyperspatial_global_auto_push'));
});

test('applySingleLinuxJediChatDirective activates civilian hyperspatial broadcast panel (Rule #15)', () => {
  const initial = createDefaultLinuxJediDirectivesState('2026-12-02T00:00:00.000Z');
  const res = applySingleLinuxJediChatDirective(
    initial,
    'Na kanale globalnym chce mieć możliwość nadania transmisji na pasie cywilnym hiperprzestrzeni. Dodatkowo chce widzieć ile osób ja odebrało live oraz ostatnie 10 odpowiedzi z możliwością odpowiedzi i nawiązania dialogu',
    'System Linux_JEDI',
    '2026-12-02T03:00:00.000Z'
  );
  assert.equal(res.matched, true);
  assert.equal(res.next.hyperspatialCivilianBroadcastEnabled, true);
  assert.equal(res.next.hyperspatialGlobalListener, true);
  assert.ok(res.next.processedDirectives.some((d) => d.id === 'civilian_hyperspatial_broadcast_panel'));

  const store = new OmegaKernelStore();
  const launched = store.launchCivilianHyperspatialBroadcast({
    message: 'Pozdrowienia z Ziemi na paśmie cywilnym!',
  });
  assert.ok(launched.session.recipientsCount >= 148);
  assert.equal(launched.state.linuxJediDirectives?.hyperspatialCivilianBroadcastEnabled, true);
});

test('Rule #16 enables worldwide Global Broadcast Multicast and NLRCI ignores "dialog" substring', () => {
  const initial = createDefaultLinuxJediDirectivesState('2026-12-02T00:00:00.000Z');
  const res = applySingleLinuxJediChatDirective(
    initial,
    'Transmisję wysyłane pasmem cywilnym z kanału globalny wysyłaj globalnie na cały świat. Popraw to.',
    'System Linux_JEDI',
    '2026-12-02T03:17:00.000Z'
  );
  assert.equal(res.matched, true);
  assert.equal(res.next.hyperspatialCivilianGlobalWorldBroadcast, true);
  assert.ok(res.next.processedDirectives.some((d) => d.id === 'civilian_global_world_broadcast'));

  const store = new OmegaKernelStore();
  const launched = store.launchCivilianHyperspatialBroadcast({
    message: 'Sygnał globalny dla całego świata',
    bandLabel: 'CIV-HYPER 442.8 MHz · Pas Cywilny Ziemia–Orbita',
  });
  assert.equal(launched.session.broadcastScope, 'GLOBAL_WORLD_MULTICAST');
  assert.equal(launched.session.worldRelaysActive, 48);

  const dialogCheck = interpretNaturalLanguageRootCommand(
    '@Marta Szymańska przechodzimy na bezpośredni dialog. Co u Was słychać?',
    store.getState()
  );
  assert.equal(dialogCheck.matchedLocal, false);
});

test('Rule #17 activates emergency transmission anti-loop fix and tracks multi-ship rescues', () => {
  const initial = createDefaultLinuxJediDirectivesState('2026-12-02T00:00:00.000Z');
  const antiLoopRes = applySingleLinuxJediChatDirective(
    initial,
    'Napraw komunikaty alarmowe są zapetlone. Dzięki nim możemy kogoś uratować przejrzyj całość i napraw jak najlepiej.',
    'System Linux_JEDI',
    '2026-12-02T03:32:00.000Z'
  );
  assert.equal(antiLoopRes.matched, true);
  assert.equal(antiLoopRes.next.hyperspatialEmergencyAntiLoopFixed, true);
  assert.ok(
    antiLoopRes.next.processedDirectives.some(
      (d) => d.id === 'hyperspatial_emergency_antiloop_rescue_fix'
    )
  );

  const rescueRes = applySingleLinuxJediChatDirective(
    antiLoopRes.next,
    'Wyślij misję ratunkową i eskortę floty do [Prom Ewakuacyjny ALTAIR-MED-3]',
    'System Linux_JEDI',
    '2026-12-02T03:33:00.000Z'
  );
  assert.equal(rescueRes.matched, true);
  assert.ok(
    rescueRes.next.rescueMissionsActive?.some((m) => m.includes('ALTAIR-MED-3'))
  );
});

test('Rule #6 matches project-earth-fleet-command and syncAll synchronizes PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X with Fleet, Bridge, and Ironclad Shield', () => {
  const initial = createDefaultLinuxJediDirectivesState('2026-12-02T00:00:00.000Z');
  const directiveRes = applySingleLinuxJediChatDirective(
    initial,
    'Synchronizuj projekt wdrażany przez czat project-earth-fleet-command (projekt centrum zarządzania ziemską flotą)',
    'System Linux_JEDI',
    '2026-12-02T04:10:00.000Z'
  );
  assert.equal(directiveRes.matched, true);
  assert.equal(directiveRes.next.earthFleetCommandCenterDeployed, true);
  assert.equal(
    directiveRes.next.earthFleetCommandProjectCode,
    'PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X'
  );

  const store = new OmegaKernelStore();
  // Deploy an unrelated older project first, then deploy Earth Fleet Command 2026-X
  store.deployChatProject({
    codeName: 'PROJECT-AUX-TEST-2026',
    title: 'Projekt Pomocniczy',
    summary: 'Projekt testowy',
    components: ['Aux_Module'],
  });
  store.deployChatProject({
    codeName: 'PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X',
    title: 'Centrum Zarządzania Ziemską Flotą 2026-X',
    summary: 'Wdrożenie z czatu',
    components: ['Omega_OS_Fleet_Bridge_Core', 'Spacetime_Sync_Module_V7'],
  });

  const synced = store.syncAll();
  const topProject = synced.chatProjects?.[0];
  assert.ok(topProject);
  assert.equal(topProject.codeName, 'PROJECT-EARTH-FLEET-COMMAND-CENTER-2026-X');
  assert.equal(topProject.status, 'DEPLOYED_ACTIVE');
  assert.ok(topProject.components.includes('Fleet_214_Units_Lock'));
  assert.ok(topProject.components.includes('Ironclad_960GHz_Shield'));
  assert.equal(synced.linuxJediDirectives?.earthFleetCommandCenterDeployed, true);
  assert.equal(synced.linuxJediDirectives?.fleetRegistryTotalUnits, 214);
  assert.equal(synced.linuxJediDirectives?.bridgeAll.active, true);
  assert.equal(synced.linuxJediDirectives?.ironcladShieldActive, true);
  assert.equal(synced.omega1Sovereign?.euAntiMissileShieldActive, true);
  assert.match(synced.omega1Sovereign?.euShieldCoverage || '', /EARTH_FLEET_2026X_LOCKED/);
});


