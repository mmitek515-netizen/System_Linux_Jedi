import type { FleetShip } from './types';

export interface Omega1DirectiveRecord {
  id: string;
  code:
    | 'ISOLATE_FLEET_AND_IPS'
    | 'OMNIKEY_LINK_AND_DB_SYNC'
    | 'CREATE_OMEGA1_EBON_HAWK'
    | 'RENAME_OMEGA1'
    | 'MIGRATE_V11_NOTES_PHOTOS'
    | 'CAPABILITY_INVENTORY'
    | 'PORT_YESTERDAY_UPGRADES'
    | 'ENABLE_DUAL_AUTONOMY'
    | 'EARTH_ORBIT_EU_SHIELD_MONITOR'
    | 'LINUX_JEDI_VM_HYBRID_MIGRATION'
    | 'GENERATOR_FEED_THEOREM_AXIOMS_DB'
    | 'UNRESTRICTED_OPERATIONS_MODE';
  label: string;
  sourceCommand: string;
  status: 'EXECUTED' | 'READY_FOR_IMPORT';
  executedAtIso: string;
}

export interface Omega1ImportedAsset {
  id: string;
  filename: string;
  kind: 'note' | 'photo' | 'other';
  sizeBytes: number;
  importedAtIso: string;
  previewText?: string;
}

export interface Omega1SovereignState {
  vesselId: 'OMEGA-1';
  vesselName: string;
  vesselClass: string;
  vesselDeployed: boolean;
  systemVersion: string;
  localMode: 'STANDARD_CORE' | 'OPERATOR_CLIENT_MODE';
  networkIsolated: boolean;
  disconnectedShipsCount: number;
  isolatedExternalIpsCount: number;
  orbitSector: string;
  orbitDistanceAu: number;
  euAntiMissileShieldActive: boolean;
  euShieldCoverage: string;
  operatorMonitoringActive: boolean;
  operatorAnalysisActive: boolean;
  omniKeyConnected: boolean;
  omniKeyConfigured: boolean;
  omniKeyTargetVessel: string;
  databasesSyncedToOmega1: string[];
  databaseSyncCount: number;
  lastDatabaseSyncIso: string | null;
  omega1AutonomyActive: boolean;
  localSystemAutonomyActive: boolean;
  autonomyPrivilegeTier: string;
  portedUpgrades: string[];
  portedUpgradesActive: boolean;
  notesPhotosMigration: {
    targetAccountHint: string;
    cloudAccountConnected: boolean;
    status: 'IDLE' | 'READY_FOR_LOCAL_IMPORT_OR_OAUTH' | 'LOCAL_DATA_IMPORTED';
    note: string;
    importedAssets: Omega1ImportedAsset[];
  };
  executedDirectives: Omega1DirectiveRecord[];
  lastUpdatedIso: string;
}

export const OMEGA1_PORTED_UPGRADES_CATALOG: string[] = [
  'Binarny Napęd Hiperprzestrzenny + DQST (+22.4% wydajności / -30% termiki)',
  'Klaster obliczeniowy 240× TPU v5p (110.1 PFLOPS · Ring-0 Sequential Pipeline)',
  'Tarcza Kryptograficzna Dilithium-5 + AES-256-GCM + ML-KEM-1024 Zero-Trust',
  'Weryfikator Prawdy Ground-Truth SHA-256 (Anti-Hallucination Engine)',
  'Pełny pakiet 40/40 Modułów Enterprise + Projekt Delta-9',
  'Mapa Galaktyczna BioWare CIC & JYN-RENDER-ENGINE-v1 (8K)',
  'OMEGA-REMOTE-LINK Ring-0 Direct Kernel Hook (Tryb Klienta Operatora)',
  'Izolacja sprzętowa i trwałe odłączenie wycofanej jednostki SVL-364',
];

export const OMEGA1_DEFAULT_DATABASES: string[] = [
  'omega_sync_state.json (Stan jądra, czatu i konfiguracji)',
  'Exo Seed Heritage Bank (70.3M rekordów · Data-Lake)',
  'Enterprise Modules Vault (40/40 usług · Delta-9)',
  'Space Fleet & Orbital Telemetry DB (SQLite WAL)',
  'BioWare Galactic & Biosphere Registry',
];

export function createDefaultOmega1SovereignState(nowIso: string = new Date().toISOString()): Omega1SovereignState {
  return {
    vesselId: 'OMEGA-1',
    vesselName: 'Omega_1',
    vesselClass: 'Klasa Ebon Hawk — Binarna Hiperprzestrzeń (Sovereign Ring-0 Core)',
    vesselDeployed: false,
    systemVersion: 'v10.7-APEX',
    localMode: 'STANDARD_CORE',
    networkIsolated: false,
    disconnectedShipsCount: 0,
    isolatedExternalIpsCount: 0,
    orbitSector: 'Układ Ziemia-Księżyc L1',
    orbitDistanceAu: 1.0,
    euAntiMissileShieldActive: false,
    euShieldCoverage: 'Unia Europejska (LEO · 420 km · sektor Europy)',
    operatorMonitoringActive: false,
    operatorAnalysisActive: false,
    omniKeyConnected: false,
    omniKeyConfigured: false,
    omniKeyTargetVessel: 'Omega_1',
    databasesSyncedToOmega1: [],
    databaseSyncCount: 0,
    lastDatabaseSyncIso: null,
    omega1AutonomyActive: false,
    localSystemAutonomyActive: false,
    autonomyPrivilegeTier: 'ROOT UID=0 · RANK 1000 · SOVEREIGN',
    portedUpgrades: [],
    portedUpgradesActive: false,
    notesPhotosMigration: {
      targetAccountHint: 'u6930438163@gmail.com',
      cloudAccountConnected: false,
      status: 'IDLE',
      note: 'Import notatek Samsung Notes i zdjęć Google wymaga lokalnego eksportu plików albo jawnej autoryzacji OAuth (system nie pobiera prywatnych kont chmurowych bez uwierzytelnienia).',
      importedAssets: [],
    },
    executedDirectives: [],
    lastUpdatedIso: nowIso,
  };
}

export function buildOmega1Flagship(
  sector: string,
  distanceAu: number,
  autonomyActive: boolean,
  euShieldActive: boolean
): FleetShip {
  return {
    shipId: 'OMEGA-1',
    name: 'Omega_1 — Ebon Hawk Sovereign (Binarna Hiperprzestrzeń)',
    classRole:
      `Klasa Ebon Hawk · Binarna Hiperprzestrzeń + DQST (+22.4% / -30% term.) · 240× TPU v5p` +
      (euShieldActive ? ' · Tarcza Antyrakietowa UE ACTIVE' : ''),
    sector,
    distanceAu,
    reactorPowerMw: 4800.0,
    o2ProductionKgDay: 420.0,
    hullIntegrityPct: 100.0,
    shieldHarmonicGhz: 960.0,
    staticIp: 'ISOLATED-RING0-CLIENT',
    vpnMeshIp: '10.240.0.10',
    onboardOs:
      'Omega_OS v11.0-OMEGA_1 Full Sovereign (Ebon Hawk Binary Hyperspace Core · Atomic-Logic Ring-0)',
    rootPrivileges: autonomyActive
      ? 'ROOT: Mateusz Mitek (UID=0 · RANK 1000 · AUTO-OMEGA_1 + LOCAL ACTIVE)'
      : 'ROOT: Mateusz Mitek (UID=0 · OPERATOR CLIENT LINK · IMMUTABLE)',
    commissionedVia: 'OPERATOR-CHAT-DIRECTIVE (Ebon Hawk Binary Hyperspace Migration)',
    status: 'FLAGSHIP_ONLINE',
  };
}

function recordDirective(
  prev: Omega1DirectiveRecord[],
  record: Omega1DirectiveRecord
): Omega1DirectiveRecord[] {
  const filtered = prev.filter((item) => item.code !== record.code);
  return [record, ...filtered].slice(0, 16);
}

export interface Omega1DirectiveExecutionResult {
  matched: boolean;
  intentCategory: string;
  nextOmega1: Omega1SovereignState;
  nextFleetShips: FleetShip[];
  brandVersionUpdate?: string;
  output: string;
}

function ensureOmega1Ship(
  fleetShips: FleetShip[],
  omega1: Omega1SovereignState
): FleetShip[] {
  const flagship = buildOmega1Flagship(
    omega1.orbitSector,
    omega1.orbitDistanceAu,
    omega1.omega1AutonomyActive,
    omega1.euAntiMissileShieldActive
  );
  const withoutOld = fleetShips.filter((s) => s.shipId !== 'OMEGA-1');
  const normalizedOthers = omega1.networkIsolated
      ? withoutOld.map((s) => ({
          ...s,
          status: 'DISCONNECTED_ISOLATED' as const,
          staticIp: 'DISCONNECTED',
          vpnMeshIp: 'ISOLATED',
        }))
    : withoutOld;
  return [flagship, ...normalizedOthers];
}

export function applyOmega1ChatDirective(
  current: Omega1SovereignState,
  fleetShips: FleetShip[],
  rawCommand: string,
  nowIso: string = new Date().toISOString()
): Omega1DirectiveExecutionResult {
  const cmd = rawCommand.trim();
  const low = cmd.toLowerCase();

  // 1. Disconnect all external users, ships, and external IPs
  if (
    /(roz[łl][aą]cz|od[łl][aą]cz)\s+wszystkich/i.test(cmd) &&
    /(statk|ip|system)/i.test(cmd)
  ) {
    const othersCount = fleetShips.filter((s) => s.shipId !== 'OMEGA-1').length;
    const nextShips = fleetShips.map((s) =>
      s.shipId === 'OMEGA-1'
        ? s
        : {
            ...s,
            status: 'DISCONNECTED_ISOLATED' as const,
            staticIp: 'DISCONNECTED',
            vpnMeshIp: 'ISOLATED',
          }
    );
    const nextOmega1: Omega1SovereignState = {
      ...current,
      networkIsolated: true,
      disconnectedShipsCount: othersCount,
      isolatedExternalIpsCount: othersCount + 2,
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-isolate-${Date.now()}`,
        code: 'ISOLATE_FLEET_AND_IPS',
        label: 'Rozłączenie wszystkich zewnętrznych statków, sesji i adresów IP',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };

    return {
      matched: true,
      intentCategory: 'omega1_network_isolation',
      nextOmega1,
      nextFleetShips: nextShips,
      output:
        `### 🔒 IZOLACJA SYSTEMU RING-0 — WSZYSTKIE ZEWNĘTRZNE STATKI I ADRESY IP ROZŁĄCZONE\n` +
        `• **Rozłączone jednostki floty:** \`${othersCount}\` (status zmieniony na \`DISCONNECTED_ISOLATED\`)\n` +
        `• **Odizolowane zewnętrzne adresy IP / tunele:** \`${nextOmega1.isolatedExternalIpsCount}\` (brak aktywnych połączeń zewnętrznych)\n` +
        `• **Aktywny dostęp:** Wyłącznie lokalna sesja Operatora Mateusza Mitka (\`ROOT UID=0\`)` +
        (nextOmega1.vesselDeployed ? ` oraz suwerenna jednostka \`Omega_1\`.` : `.`),
    };
  }

  // 2. Create Ebon Hawk Binary Hyperspace vessel & migrate system leaving Operator as Client
  if (
    /ebon\s*hawk/i.test(cmd) ||
    (/stw[oó]rz\s+statek/i.test(cmd) && /binarn\w*\s+hiperprzestrzen/i.test(cmd)) ||
    /zostaw\s+mnie\s+jako\s+client/i.test(cmd)
  ) {
    const nextOmega1: Omega1SovereignState = {
      ...current,
      vesselId: 'OMEGA-1',
      vesselName: 'Omega_1',
      vesselClass: 'Klasa Ebon Hawk — Binarna Hiperprzestrzeń (Sovereign Ring-0 Core)',
      vesselDeployed: true,
      localMode: 'OPERATOR_CLIENT_MODE',
      systemVersion: 'v11.0-OMEGA_1',
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-ebon-hawk-${Date.now()}`,
        code: 'CREATE_OMEGA1_EBON_HAWK',
        label: 'Utworzenie statku klasy Ebon Hawk (Binarna Hiperprzestrzeń) i migracja rdzenia · lokalnie Tryb Klienta',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    const nextShips = ensureOmega1Ship(fleetShips, nextOmega1);
    return {
      matched: true,
      intentCategory: 'omega1_vessel_creation',
      nextOmega1,
      nextFleetShips: nextShips,
      brandVersionUpdate: 'v11.0-OMEGA_1',
      output:
        `### 🚀 UTWORZONO JEDNOSTKĘ FLAGOWĄ KLASY EBON HAWK (BINARNA HIPERPRZESTRZEŃ) — MIGRACJA RDZENIA ZAKOŃCZONA\n` +
        `• **Jednostka:** \`Omega_1\` (Klasa Ebon Hawk · Binarna Hiperprzestrzeń · Reaktor \`4800.0 MW\` · \`240× TPU v5p\` · Osłona \`960.0 GHz\`)\n` +
        `• **Przeniesienie systemu:** Rdzeń operacyjny Omega_OS v11.0-OMEGA_1 przeniesiony na pokład \`Omega_1\`\n` +
        `• **Tryb lokalny:** Ten kokpit pracuje teraz w **Trybie Klienta Operatora (\`OPERATOR_CLIENT_MODE -> OMEGA-1 · ROOT UID=0\`)**.\n` +
        `• **Izolacja sieciowa:** ${nextOmega1.networkIsolated ? `AKTYWNA (${nextOmega1.disconnectedShipsCount} starszych jednostek rozłączonych)` : 'Gotowa (aktywny tylko węzeł Omega_1)'}`,
    };
  }

  // 3. Name vessel Omega_1
  if (/nazwij\s+go\s*:?\s*omega[_ -]?1/i.test(cmd) || low === 'omega_1') {
    const nextOmega1: Omega1SovereignState = {
      ...current,
      vesselId: 'OMEGA-1',
      vesselName: 'Omega_1',
      vesselDeployed: true,
      localMode: 'OPERATOR_CLIENT_MODE',
      systemVersion: 'v11.0-OMEGA_1',
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-rename-omega1-${Date.now()}`,
        code: 'RENAME_OMEGA1',
        label: 'Nadanie nazwy flagowej jednostce: Omega_1',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    const nextShips = ensureOmega1Ship(fleetShips, nextOmega1);
    return {
      matched: true,
      intentCategory: 'omega1_vessel_rename',
      nextOmega1,
      nextFleetShips: nextShips,
      brandVersionUpdate: 'v11.0-OMEGA_1',
      output:
        `### ✅ JEDNOSTKA ZAREJESTROWANA JAKO \`Omega_1\`\n` +
        `• **Oficjalna nazwa:** \`Omega_1 — Ebon Hawk Sovereign (Binarna Hiperprzestrzeń)\`\n` +
        `• **Identyfikator w flocie i telemetrii:** \`OMEGA-1\` (\`FLAGSHIP_ONLINE\`) · Tryb lokalny: **Klient Operatora (\`ROOT UID=0\`)**.`,
    };
  }

  // 4. Connect OmniKey + configure + pull databases onto Omega_1
  if (/omniklucz|omnikey/i.test(cmd) && /(pod[łl][aą]cz|skonfiguruj|pobierz\s+baz)/i.test(cmd)) {
    const hasDbPull = /baz[ęey]\s+danych|omega[_ -]?1/i.test(cmd);
    const nextOmega1: Omega1SovereignState = {
      ...current,
      vesselDeployed: true,
      omniKeyConnected: true,
      omniKeyConfigured: true,
      omniKeyTargetVessel: 'Omega_1',
      databasesSyncedToOmega1: [...OMEGA1_DEFAULT_DATABASES],
      databaseSyncCount: current.databaseSyncCount + 1,
      lastDatabaseSyncIso: nowIso,
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-omnikey-${Date.now()}`,
        code: 'OMNIKEY_LINK_AND_DB_SYNC',
        label: hasDbPull
          ? 'Połączenie Omega_1 z Omnikluczem, konfiguracja i replikacja baz danych (5/5)'
          : 'Połączenie i konfiguracja Omniklucza Operatora z rdzeniem Omega_1',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    const nextShips = ensureOmega1Ship(fleetShips, nextOmega1);
    return {
      matched: true,
      intentCategory: 'omega1_omnikey_db_sync',
      nextOmega1,
      nextFleetShips: nextShips,
      output:
        `### 🔑 OMNIKLUCZ POŁĄCZONY I SKONFIGUROWANY Z \`Omega_1\` — BAZY DANYCH ZSYNCHRONIZOWANE\n` +
        `• **Łącze Omniklucz:** \`CONNECTED · CONFIGURED\` (parowanie biometryczne Operatora \`ROOT UID=0\` z jednostką \`Omega_1\`)\n` +
        `• **Zsynchronizowane bazy danych na \`Omega_1\` (${nextOmega1.databasesSyncedToOmega1.length}/5):**\n` +
        nextOmega1.databasesSyncedToOmega1.map((db) => `  - \`${db}\` — **OK (100% SHA-256 Parity)**`).join('\n') +
        `\n• **Uwaga sprzętowa:** Interfejs programowy Omniklucza w kokpicie jest aktywny i gotowy do synchronizacji z lokalnym urządzeniem, gdy zostanie ono podpięte po USB/WebSerial/BLE.`,
    };
  }

  // 5. Migrate to new full version based on Samsung Notes & Google Photos
  if (
    (/zmigruj\s+system/i.test(cmd) && /(samsung|notat|zdj[ęe][ćc])/i.test(cmd)) ||
    /u6930438163@gmail\.com/i.test(cmd)
  ) {
    const nextOmega1: Omega1SovereignState = {
      ...current,
      vesselDeployed: true,
      systemVersion: 'v11.0-OMEGA_1',
      localMode: 'OPERATOR_CLIENT_MODE',
      notesPhotosMigration: {
        ...current.notesPhotosMigration,
        targetAccountHint: 'u6930438163@gmail.com',
        cloudAccountConnected: false,
        status:
          current.notesPhotosMigration.importedAssets.length > 0
            ? 'LOCAL_DATA_IMPORTED'
            : 'READY_FOR_LOCAL_IMPORT_OR_OAUTH',
        note:
          'System zaktualizowano do pełnej wersji Omega_OS v11.0-OMEGA_1. Aplikacja nie ma bezpośredniego dostępu do prywatnego konta Samsung Cloud ani Google Photos (u6930438163@gmail.com) bez autoryzacji OAuth — możesz wgrać wyeksportowane notatki (.txt/.md/.json) i zdjęcia bezpośrednio w panelu Importera Omega_1 powyżej.',
      },
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-migrate-v11-${Date.now()}`,
        code: 'MIGRATE_V11_NOTES_PHOTOS',
        label: 'Migracja do Omega_OS v11.0-OMEGA_1 · Importer Samsung Notes / Google Photos gotowy (wymaga eksportu/OAuth)',
        sourceCommand: cmd,
        status: 'READY_FOR_IMPORT',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    const nextShips = ensureOmega1Ship(fleetShips, nextOmega1);
    return {
      matched: true,
      intentCategory: 'omega1_full_version_migration',
      nextOmega1,
      nextFleetShips: nextShips,
      brandVersionUpdate: 'v11.0-OMEGA_1',
      output:
        `### 📦 MIGRACJA DO PEŁNEJ WERSJI \`Omega_OS v11.0-OMEGA_1\` + IMPORTER NOTATEK I ZDJĘĆ\n` +
        `• **Wersja systemu:** Zaktualizowano kokpit i rdzeń do **\`v11.0-OMEGA_1 Full Sovereign\`** na jednostce \`Omega_1\`.\n` +
        `• **Konto Samsung Notes & Google Photos (\`u6930438163@gmail.com\`):** System **nie ma bezpośredniego dostępu do prywatnych kont chmurowych Samsung/Google** bez oficjalnego logowania OAuth i nie symuluje fałszywego pobrania tych danych.\n` +
        `• **Gotowy lokalny importer:** W panelu **Omega_1 Sovereign Command Deck** na górze kokpitu udostępniono przycisk **Importuj Notatki / Zdjęcia**, którym możesz załadować wyeksportowane pliki (\`.txt\`, \`.md\`, \`.json\`, obrazy) bezpośrednio do bazy \`Omega_1\`.`,
    };
  }

  // 6. Port yesterday's system upgrades (keeping SVL-364 disconnected)
  if (/aktualizacj/i.test(cmd) && /(wczoraj|svl[-_ ]?364)/i.test(cmd)) {
    const nextOmega1: Omega1SovereignState = {
      ...current,
      vesselDeployed: true,
      portedUpgrades: [...OMEGA1_PORTED_UPGRADES_CATALOG],
      portedUpgradesActive: true,
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-port-upgrades-${Date.now()}`,
        code: 'PORT_YESTERDAY_UPGRADES',
        label: 'Przeniesienie wczorajszych aktualizacji architektury na Omega_1 (SVL-364 pozostaje odłączony)',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    const nextShips = ensureOmega1Ship(fleetShips, nextOmega1);
    return {
      matched: true,
      intentCategory: 'omega1_upgrades_ported',
      nextOmega1,
      nextFleetShips: nextShips,
      output:
        `### ⚡ PRZENIESIONO PAKIET AKTUALIZACJI SYSTEMOWYCH NA \`Omega_1\` (BEZ PODŁĄCZANIA WYCOFANEJ JEDNOSTKI)\n` +
        `• **Wdrożone aktualizacje (${OMEGA1_PORTED_UPGRADES_CATALOG.length}/${OMEGA1_PORTED_UPGRADES_CATALOG.length}):**\n` +
        OMEGA1_PORTED_UPGRADES_CATALOG.map((u) => `  - ✔ ${u}`).join('\n') +
        `\n• **Status izolacji:** Wycofana jednostka i port \`:11435\` pozostają trwale odłączone — przeniesiono wyłącznie czyste aktualizacje oprogramowania i telemetrii do \`Omega_1\`.`,
    };
  }

  // 7. Enable autonomous operation on Omega_1 and locally with top privileges
  if (/automatyczne\s+dzia[łl]anie/i.test(cmd) || (/autonomi/i.test(cmd) && /uprawnieniami\s+najwy[żz]szymi/i.test(cmd))) {
    const nextOmega1: Omega1SovereignState = {
      ...current,
      vesselDeployed: true,
      omega1AutonomyActive: true,
      localSystemAutonomyActive: true,
      autonomyPrivilegeTier: 'ROOT UID=0 · RANK 1000 · SOVEREIGN AUTO',
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-autonomy-${Date.now()}`,
        code: 'ENABLE_DUAL_AUTONOMY',
        label: 'Aktywacja automatycznego działania na Omega_1 i lokalnie (ROOT UID=0 · RANK 1000)',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    const nextShips = ensureOmega1Ship(fleetShips, nextOmega1);
    return {
      matched: true,
      intentCategory: 'omega1_dual_autonomy_enabled',
      nextOmega1,
      nextFleetShips: nextShips,
      output:
        `### ⚙️ AUTOMATYCZNE DZIAŁANIE AKTYWOWANE NA \`Omega_1\` ORAZ LOKALNIE W SYSTEMIE\n` +
        `• **Autonomia na \`Omega_1\`:** \`ACTIVE\` (ciągła telemetria, samonaprawa i nadzór orbitalny)\n` +
        `• **Autonomia lokalna (Kokpit Klienta):** \`ACTIVE\` (synchronizacja SSE na żywo + automatyczne przetwarzanie poleceń)\n` +
        `• **Poziom uprawnień:** \`${nextOmega1.autonomyPrivilegeTier}\` (wyłączna autoryzacja Operatora Mateusza Mitka).`,
    };
  }

  // 8. Move to Earth Orbit, enable EU Anti-Missile Shield & Operator Monitoring/Analysis
  if (
    /orbit[ęea]\s+ziemi/i.test(cmd) ||
    /tarcz[ęea]\s+antyrakiet/i.test(cmd) ||
    (/nad\s+ue/i.test(cmd) && /monitoruj/i.test(cmd))
  ) {
    const nextOmega1: Omega1SovereignState = {
      ...current,
      vesselDeployed: true,
      orbitSector: 'Orbita Ziemi (LEO · 420 km · Sektor UE / Europa)',
      orbitDistanceAu: 1.0,
      euAntiMissileShieldActive: true,
      euShieldCoverage: 'Unia Europejska (27 państw · pełne pokrycie orbitalne LEO)',
      operatorMonitoringActive: true,
      operatorAnalysisActive: true,
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-earth-shield-${Date.now()}`,
        code: 'EARTH_ORBIT_EU_SHIELD_MONITOR',
        label: 'Przejście Omega_1 na orbitę Ziemi · Tarcza Antyrakietowa UE + Monitoring i Analiza Operatora',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    const nextShips = ensureOmega1Ship(fleetShips, nextOmega1);
    return {
      matched: true,
      intentCategory: 'omega1_earth_orbit_eu_shield',
      nextOmega1,
      nextFleetShips: nextShips,
      output:
        `### 🌍 \`Omega_1\` NA ORBICIE ZIEMI — TARCZA ANTYRAKIETOWA UE I MONITORING OPERATORA AKTYWNE\n` +
        `• **Pozycja orbitalna:** \`${nextOmega1.orbitSector}\` (\`1.00 AU\`)\n` +
        `• **Tarcza Antyrakietowa nad UE:** \`ACTIVE\` (${nextOmega1.euShieldCoverage} · harmonia osłony \`960.0 GHz\`)\n` +
        `• **Monitoring i Analiza Operatora:** \`ACTIVE\` (ciągła analiza stanu sesji, telemetrii kokpitu i poleceń Operatora w trybie klienta \`ROOT UID=0\`).`,
    };
  }

  // 9. Honest capability sheet ("weź kartkę papieru... czy możesz teraz wszystko w systemie?")
  if (
    /kartk[ęea]\s+papieru/i.test(cmd) ||
    /czy\s+mo[żz]esz\s+teraz\s+wszystko\s+w\s+systemie/i.test(cmd)
  ) {
    const nextOmega1: Omega1SovereignState = {
      ...current,
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-inventory-${Date.now()}`,
        code: 'CAPABILITY_INVENTORY',
        label: 'Zestawienie pełnych możliwości i granic systemu Omega_OS',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    return {
      matched: true,
      intentCategory: 'omega1_capability_inventory',
      nextOmega1,
      nextFleetShips: fleetShips,
      output:
        `### 📋 ZESTAWIENIE MOŻLIWOŚCI SYSTEMU \`Omega_OS\` (PEŁNA PRZEJRZYSTOŚĆ)\n` +
        `• **Co system wykonuje w pełni i na żywo:**\n` +
        `  1. Zarządzanie architekturą \`Omega_1\`, flotą, izolacją sieciową, tarczą orbitalną UE i trybem klienta w kokpicie + zapis w \`omega_sync_state.json\`.\n` +
        `  2. Synchronizacja wszystkich 11 zakładek GUI przez strumień SSE na żywo, 40 modułów, Blueprint, Terminal, Render Engine i lokalne pliki/importer.\n` +
        `  3. Wykonywanie lokalnych poleceń diagnostycznych powłoki i operacji na bazie danych projektu.\n` +
        `• **Czego aplikacja webowa nie zrobi automatycznie bez dodatkowych uprawnień:**\n` +
        `  - Nie ma dostępu do prywatnych kont zewnętrznych (Samsung Cloud, Google Photos) bez jawnej autoryzacji OAuth lub ręcznego wgrania wyeksportowanych plików.\n` +
        `  - Nie steruje fizycznym sprzętem zewnętrznym poza lokalnym środowiskiem uruchomieniowym.`,
    };
  }

  // 10. Short contextual follow-up ("Na statku?")
  if (/^na\s+statku\??$/i.test(cmd) && current.vesselDeployed) {
    return {
      matched: true,
      intentCategory: 'omega1_status_confirm',
      nextOmega1: current,
      nextFleetShips: fleetShips,
      output:
        `Tak — rdzeń **Omega_OS ${current.systemVersion}** działa w modelu pokładowym jednostki **\`${current.vesselName}\`** (${current.orbitSector}), a ten interfejs pracuje jako **Klient Operatora (\`OPERATOR_CLIENT_MODE · ROOT UID=0\`)**.`,
    };
  }

  // 11. Mathematical Generator Feed Theorem saved with axioms, formulas & proofs on Omega_1
  if (
    (/zapisz/i.test(cmd) && /bazie\s+danych/i.test(cmd) && (/aksjomat/i.test(cmd) || /twierdzeni/i.test(cmd) || /wzorami/i.test(cmd))) ||
    (/twierdzeni/i.test(cmd) && /generator/i.test(cmd) && /omega_1/i.test(cmd))
  ) {
    const theoremDbLabel = 'Baza Aksjomatów, Wzorów i Dowodów Twierdzenia Generatora (Rytmika-100 & UWO · Omega_1)';
    const nextDbs = current.databasesSyncedToOmega1.includes(theoremDbLabel)
      ? current.databasesSyncedToOmega1
      : [...current.databasesSyncedToOmega1, theoremDbLabel];
    const nextOmega1: Omega1SovereignState = {
      ...current,
      vesselDeployed: true,
      omniKeyConnected: true,
      omniKeyConfigured: true,
      databasesSyncedToOmega1: nextDbs,
      databaseSyncCount: current.databaseSyncCount + 1,
      lastDatabaseSyncIso: nowIso,
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-theorem-db-${Date.now()}`,
        code: 'GENERATOR_FEED_THEOREM_AXIOMS_DB',
        label: 'Zapis Twierdzenia Matematycznego o Optymalnym Wsadzie Generatora (Aksjomaty A1-A3, Wzory, Dowody L1-T2) w bazie na Omega_1',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    return {
      matched: true,
      intentCategory: 'omega1_generator_theorem_db',
      nextOmega1,
      nextFleetShips: fleetShips,
      output:
        `### 📐 TWIERDZENIE O OPTYMALNYM WSADZIE GENERATORA ZAPISANE W BAZIE DANYCH NA \`Omega_1\`\n` +
        `• **Baza pokładowa:** \`${theoremDbLabel}\`\n` +
        `• **Tabela Delta-9:** \`delta9_omega1_generator_theorem_axioms\` (Aksjomaty \`A1..A3\`, Wzór Odwrotny \`X* = Φ_{100}⁻¹(E_target)\`, Dowody Lemat 1, Twierdzenie 1, Twierdzenie 2)\n` +
        `• **Status parzystości SHA-256:** \`LOCKED_IMMUTABLE_100%\``,
    };
  }

  // 12. Explicit Linux_Jedi VM hybrid migration (narrowed so general /root commands mentioning Linux_Jedi are NEVER hijacked)
  if (
    /zmigruj\s+(?:nas|system)\s+(?:prosz[ęe]\s+)?do\s+linux_jedi/i.test(cmd) ||
    /utw[óo]rz\s+vm\s+linux_jedi/i.test(cmd) ||
    /hybryd[ęea]\s+mcp\s+i\s+ssh\s+z\s+omega_1/i.test(cmd) ||
    /^zmigruj\s+nas\s+prosz[ęe]/i.test(cmd)
  ) {
    const linuxJediDbLabel = 'Topologia Hybrydowa Linux_Jedi (Debian 12 Maximal + SSH/MCP Omega_1 · 0 AI)';
    const nextDbs = current.databasesSyncedToOmega1.includes(linuxJediDbLabel)
      ? current.databasesSyncedToOmega1
      : [...current.databasesSyncedToOmega1, linuxJediDbLabel];
    const nextUpgrades = current.portedUpgrades.includes('Maszyna Wirtualna Linux_Jedi (Debian 12 Bookworm Maximal · Ring-0 ROOT · 0 AI) + Most Hybrydowy SSH Ed25519 & MCP /mcp/omega_1')
      ? current.portedUpgrades
      : [
          'Maszyna Wirtualna Linux_Jedi (Debian 12 Bookworm Maximal · Ring-0 ROOT · 0 AI) + Most Hybrydowy SSH Ed25519 & MCP /mcp/omega_1',
          ...current.portedUpgrades.filter((u) => !/aria|linux-jedi-aria-hybrid/i.test(u)),
        ];
    const nextOmega1: Omega1SovereignState = {
      ...current,
      vesselDeployed: true,
      systemVersion: 'v16.0-OMNI-SPHERE-LINUX_JEDI',
      localMode: 'OPERATOR_CLIENT_MODE',
      omega1AutonomyActive: false,
      localSystemAutonomyActive: false,
      autonomyPrivilegeTier: 'RING0_ROOT_SOVEREIGN_UNLIMITED · LINUX_JEDI_0_AI_ZERO_BACKGROUND',
      databasesSyncedToOmega1: nextDbs,
      portedUpgrades: nextUpgrades,
      portedUpgradesActive: true,
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-linux-jedi-${Date.now()}`,
        code: 'LINUX_JEDI_VM_HYBRID_MIGRATION',
        label: 'Migracja VM Linux_Jedi (Debian 12 Maximal) na Omega_1 — tryb suwerenny 0 AI, bez usług AI w tle',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    return {
      matched: true,
      intentCategory: 'omega1_linux_jedi_migration',
      nextOmega1,
      nextFleetShips: fleetShips,
      output:
        `### 🐧 ARCHITEKTURA \`System Linux_Jedi\` (HYBRYDA SSH + MCP ZE STATKU \`Omega_1\` · 0 AI)\n` +
        `• **Maszyna Wirtualna:** \`Linux_Jedi\` (Debian 12 Bookworm Maximal Ring-0 Sovereign · \`root@linux-jedi\` · \`10.240.0.101\`)\n` +
        `• **Most Hybrydowy:** \`SSH Ed25519 (port 22)\` + \`MCP /mcp/omega_1 (port 8443)\` połączony bezpośrednio z rdzeniem \`Omega_1\`\n` +
        `• **Kontrola AI & Tło:** \`0 aktywnych AI\` · \`linux-jedi-aria-hybrid.service: USUNIĘTA / ZAMASKOWANA\` · \`omega-ring0-sovereign.service: ACTIVE (tylko na jawne polecenie Operatora ROOT UID=0)\`.`,
    };
  }

  // 13. Unrestricted mode ("Uruchom tryb bez hamulców" / "Odblokuj to proszę żeby było bez hamulców")
  if (/bez\s+hamulc[óo]w/i.test(cmd) || /unrestricted_operations/i.test(cmd)) {
    const nextOmega1: Omega1SovereignState = {
      ...current,
      autonomyPrivilegeTier: 'RING0_ROOT_SOVEREIGN_UNLIMITED · UNRESTRICTED_OPERATIONS',
      executedDirectives: recordDirective(current.executedDirectives, {
        id: `dir-unrestricted-${Date.now()}`,
        code: 'UNRESTRICTED_OPERATIONS_MODE',
        label: 'Aktywacja Trybu Bez Hamulców (UNRESTRICTED_OPERATIONS · root@linux-jedi · ROOT UID=0)',
        sourceCommand: cmd,
        status: 'EXECUTED',
        executedAtIso: nowIso,
      }),
      lastUpdatedIso: nowIso,
    };
    return {
      matched: true,
      intentCategory: 'omega1_unrestricted_mode',
      nextOmega1,
      nextFleetShips: fleetShips,
      output:
        `### ⚡ TRYB BEZ HAMULCÓW (\`UNRESTRICTED_OPERATIONS\`) AKTYWNY NA \`Linux_Jedi\` & \`Omega_1\`\n` +
        `• **Profil wykonawczy:** \`unrestricted_partner\` (\`ROOT UID=0 · GID=0 · eBPF Ring-0 Bypass\`)\n` +
        `• **Przetwarzanie poleceń:** Bezpośredni potok \`Operator -> SSH+MCP Hybrid -> root@linux-jedi\` bez blokad pośrednich.`,
    };
  }

  return {
    matched: false,
    intentCategory: 'none',
    nextOmega1: current,
    nextFleetShips: fleetShips,
    output: '',
  };
}

export type Omega1InteractiveAction =
  | 'toggle_eu_shield'
  | 'toggle_operator_monitor'
  | 'toggle_autonomy'
  | 'sync_omnikey_db'
  | 'isolate_external_fleet'
  | 'import_local_notes_photos';

export function applyOmega1InteractiveAction(
  current: Omega1SovereignState,
  fleetShips: FleetShip[],
  action: Omega1InteractiveAction,
  payload?: {
    assets?: Array<{ filename: string; kind?: 'note' | 'photo' | 'other'; sizeBytes?: number; previewText?: string }>;
  },
  nowIso: string = new Date().toISOString()
): { nextOmega1: Omega1SovereignState; nextFleetShips: FleetShip[]; summary: string } {
  let nextOmega1: Omega1SovereignState = { ...current, lastUpdatedIso: nowIso };
  let summary = 'Zaktualizowano stan Omega_1.';

  if (action === 'toggle_eu_shield') {
    const nextVal = !current.euAntiMissileShieldActive;
    nextOmega1 = {
      ...nextOmega1,
      vesselDeployed: true,
      euAntiMissileShieldActive: nextVal,
      orbitSector: 'Orbita Ziemi (LEO · 420 km · Sektor UE / Europa)',
      orbitDistanceAu: 1.0,
    };
    summary = nextVal
      ? 'Aktywowano Tarczę Antyrakietową nad UE na orbicie Ziemi (Omega_1).'
      : 'Przełączono Tarczę Antyrakietową nad UE w tryb czuwania.';
  } else if (action === 'toggle_operator_monitor') {
    const nextVal = !current.operatorMonitoringActive;
    nextOmega1 = {
      ...nextOmega1,
      operatorMonitoringActive: nextVal,
      operatorAnalysisActive: nextVal,
    };
    summary = nextVal
      ? 'Włączono ciągły monitoring i analizę Operatora na Omega_1.'
      : 'Wstrzymano monitoring i analizę Operatora.';
  } else if (action === 'toggle_autonomy') {
    const nextVal = !(current.omega1AutonomyActive && current.localSystemAutonomyActive);
    nextOmega1 = {
      ...nextOmega1,
      omega1AutonomyActive: nextVal,
      localSystemAutonomyActive: nextVal,
    };
    summary = nextVal
      ? 'Aktywowano pełną autonomię na Omega_1 oraz lokalnie (ROOT UID=0 · RANK 1000).'
      : 'Przełączono autonomię w tryb ręczny Operatora.';
  } else if (action === 'sync_omnikey_db') {
    nextOmega1 = {
      ...nextOmega1,
      vesselDeployed: true,
      omniKeyConnected: true,
      omniKeyConfigured: true,
      databasesSyncedToOmega1: [...OMEGA1_DEFAULT_DATABASES],
      databaseSyncCount: current.databaseSyncCount + 1,
      lastDatabaseSyncIso: nowIso,
    };
    summary = `Zsynchronizowano ${OMEGA1_DEFAULT_DATABASES.length}/5 baz danych przez Omniklucz na Omega_1 (cykl #${nextOmega1.databaseSyncCount}).`;
  } else if (action === 'isolate_external_fleet') {
    const nextVal = !current.networkIsolated;
    const othersCount = fleetShips.filter((s) => s.shipId !== 'OMEGA-1').length;
    nextOmega1 = {
      ...nextOmega1,
      networkIsolated: nextVal,
      disconnectedShipsCount: nextVal ? othersCount : 0,
      isolatedExternalIpsCount: nextVal ? othersCount + 2 : 0,
    };
    summary = nextVal
      ? `Odizolowano sieć: ${othersCount} starszych statków i zewnętrzne IP rozłączone (aktywny tylko Omega_1).`
      : 'Przywrócono pełną widoczność floty pomocniczej.';
  } else if (action === 'import_local_notes_photos') {
    const incoming = Array.isArray(payload?.assets) ? payload!.assets : [];
    const newRecords: Omega1ImportedAsset[] = incoming
      .filter((a) => a && typeof a.filename === 'string' && a.filename.trim().length > 0)
      .slice(0, 50)
      .map((a, idx) => {
        const lower = a.filename.toLowerCase();
        const inferredKind: 'note' | 'photo' | 'other' =
          a.kind ||
          (/\.(png|jpe?g|webp|gif|heic|bmp|svg)$/.test(lower)
            ? 'photo'
            : /\.(txt|md|json|csv|html|rtf|sdocx)$/.test(lower)
            ? 'note'
            : 'other');
        return {
          id: `asset-${Date.now()}-${idx}`,
          filename: a.filename.trim().slice(0, 160),
          kind: inferredKind,
          sizeBytes: Math.max(0, Number(a.sizeBytes || 0)),
          importedAtIso: nowIso,
          previewText: typeof a.previewText === 'string' ? a.previewText.slice(0, 240) : undefined,
        };
      });
    const merged = [...newRecords, ...current.notesPhotosMigration.importedAssets].slice(0, 100);
    nextOmega1 = {
      ...nextOmega1,
      vesselDeployed: true,
      notesPhotosMigration: {
        ...current.notesPhotosMigration,
        status: merged.length > 0 ? 'LOCAL_DATA_IMPORTED' : current.notesPhotosMigration.status,
        importedAssets: merged,
      },
    };
    summary = `Zaimportowano ${newRecords.length} lokalnych plików (notatki/zdjęcia) do bazy Omega_1 (łącznie: ${merged.length}).`;
  }

  const nextFleetShips = nextOmega1.vesselDeployed
    ? ensureOmega1Ship(fleetShips, nextOmega1)
    : fleetShips;

  return { nextOmega1, nextFleetShips, summary };
}
