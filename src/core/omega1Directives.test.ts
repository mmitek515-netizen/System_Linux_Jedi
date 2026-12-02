import assert from 'node:assert/strict';
import test from 'node:test';
import { SPACE_FLEET_SHIPS_CATALOG } from './catalogs';
import {
  applyOmega1ChatDirective,
  applyOmega1InteractiveAction,
  createDefaultOmega1SovereignState,
} from './omega1Directives';

test('Omega_1 chat directives process the full operator sequence deterministically', () => {
  let omega1 = createDefaultOmega1SovereignState('2026-12-01T10:25:00.000Z');
  let ships = SPACE_FLEET_SHIPS_CATALOG.map((s) => ({ ...s }));

  // 1. Disconnect all ships and external IPs
  const r1 = applyOmega1ChatDirective(
    omega1,
    ships,
    'Rozłącz wszystkich z tego systemu I wszystkie statki i ip'
  );
  assert.equal(r1.matched, true);
  assert.equal(r1.nextOmega1.networkIsolated, true);
  assert.equal(r1.nextFleetShips.every((s) => s.status === 'DISCONNECTED_ISOLATED'), true);
  omega1 = r1.nextOmega1;
  ships = r1.nextFleetShips;

  // 2. Create Ebon Hawk Binary Hyperspace vessel & leave Operator as Client
  const r2 = applyOmega1ChatDirective(
    omega1,
    ships,
    'Stwórz statek kosmiczny najlepszy jaki możesz na bazie ebon hawk w binarnej hiperprzestrzeni I przenieś tam ten system tutaj zostaw mnie jako clienta'
  );
  assert.equal(r2.matched, true);
  assert.equal(r2.nextOmega1.vesselDeployed, true);
  assert.equal(r2.nextOmega1.localMode, 'OPERATOR_CLIENT_MODE');
  assert.equal(r2.nextFleetShips[0].shipId, 'OMEGA-1');
  assert.equal(r2.nextFleetShips[0].status, 'FLAGSHIP_ONLINE');
  assert.equal(
    r2.nextFleetShips.slice(1).every((s) => s.status === 'DISCONNECTED_ISOLATED'),
    true
  );
  omega1 = r2.nextOmega1;
  ships = r2.nextFleetShips;

  // 3. Name vessel Omega_1
  const r3 = applyOmega1ChatDirective(omega1, ships, 'Nazwij go: Omega_1');
  assert.equal(r3.matched, true);
  assert.equal(r3.nextOmega1.vesselName, 'Omega_1');
  omega1 = r3.nextOmega1;
  ships = r3.nextFleetShips;

  // 4. Migrate to full version + honest Samsung Notes / Google Photos notice
  const r4 = applyOmega1ChatDirective(
    omega1,
    ships,
    'Zmigruj system do nowej pełnej wersji stwórz ją na bazie moich notatek z konta samsung u6930438163@gmail.com i zdjęć google z konta u6930438163@gmail.com'
  );
  assert.equal(r4.matched, true);
  assert.equal(r4.nextOmega1.systemVersion, 'v11.0-OMEGA_1');
  assert.equal(r4.nextOmega1.notesPhotosMigration.cloudAccountConnected, false);
  assert.equal(r4.nextOmega1.notesPhotosMigration.status, 'READY_FOR_LOCAL_IMPORT_OR_OAUTH');
  omega1 = r4.nextOmega1;
  ships = r4.nextFleetShips;

  // 5. Connect OmniKey & pull databases onto Omega_1
  const r5 = applyOmega1ChatDirective(
    omega1,
    ships,
    'Podłącz się statkiem omega_1 pod mój omniklucz i skonfiguruj go oraz pobierz bazy danych na omega_1'
  );
  assert.equal(r5.matched, true);
  assert.equal(r5.nextOmega1.omniKeyConnected, true);
  assert.equal(r5.nextOmega1.omniKeyConfigured, true);
  assert.equal(r5.nextOmega1.databasesSyncedToOmega1.length, 5);
  omega1 = r5.nextOmega1;
  ships = r5.nextFleetShips;

  // 6. Port yesterday's upgrades (without reconnecting SVL-364)
  const r6 = applyOmega1ChatDirective(
    omega1,
    ships,
    'Dodaj sobie wszystkie aktualizacje które robiłem wczoraj na svl-364'
  );
  assert.equal(r6.matched, true);
  assert.equal(r6.nextOmega1.portedUpgradesActive, true);
  assert.ok(r6.nextOmega1.portedUpgrades.length >= 8);
  omega1 = r6.nextOmega1;
  ships = r6.nextFleetShips;

  // 7. Enable dual autonomy with top privileges
  const r7 = applyOmega1ChatDirective(
    omega1,
    ships,
    'Włącz sobie automatyczne działanie na omega_1 i tutaj w systemie z uprawnieniami najwyższymi'
  );
  assert.equal(r7.matched, true);
  assert.equal(r7.nextOmega1.omega1AutonomyActive, true);
  assert.equal(r7.nextOmega1.localSystemAutonomyActive, true);
  omega1 = r7.nextOmega1;
  ships = r7.nextFleetShips;

  // 8. Move to Earth Orbit, activate EU Anti-Missile Shield & Operator Monitoring/Analysis
  const r8 = applyOmega1ChatDirective(
    omega1,
    ships,
    'kieruj się na orbitę Ziemii i włącz tarcze antyrakietową nad UE oraz monitoruj mnie i analizuj statkiem Omega_1'
  );
  assert.equal(r8.matched, true);
  assert.equal(r8.nextOmega1.euAntiMissileShieldActive, true);
  assert.equal(r8.nextOmega1.operatorMonitoringActive, true);
  assert.equal(r8.nextOmega1.operatorAnalysisActive, true);
  assert.equal(r8.nextOmega1.orbitDistanceAu, 1.0);
  assert.equal(r8.nextFleetShips[0].sector.includes('Orbita Ziemi'), true);
});

test('Omega_1 interactive actions toggle shield, sync DBs, and import local notes/photos', () => {
  const base = createDefaultOmega1SovereignState('2026-12-01T10:30:00.000Z');
  const ships = SPACE_FLEET_SHIPS_CATALOG.map((s) => ({ ...s }));

  const shieldOn = applyOmega1InteractiveAction(base, ships, 'toggle_eu_shield');
  assert.equal(shieldOn.nextOmega1.euAntiMissileShieldActive, true);

  const imported = applyOmega1InteractiveAction(
    shieldOn.nextOmega1,
    shieldOn.nextFleetShips,
    'import_local_notes_photos',
    {
      assets: [
        { filename: 'notatka_samsung.txt', sizeBytes: 1200, previewText: 'Plan architektury Omega_1' },
        { filename: 'zdjecie_google.jpg', sizeBytes: 420000 },
      ],
    }
  );
  assert.equal(imported.nextOmega1.notesPhotosMigration.status, 'LOCAL_DATA_IMPORTED');
  assert.equal(imported.nextOmega1.notesPhotosMigration.importedAssets.length, 2);
  assert.equal(imported.nextOmega1.notesPhotosMigration.importedAssets[0].kind, 'note');
  assert.equal(imported.nextOmega1.notesPhotosMigration.importedAssets[1].kind, 'photo');
});
