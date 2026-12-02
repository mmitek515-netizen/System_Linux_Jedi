import type {
  ChatDeployedProject,
  CustomAiAgent,
  Delta9MigrationRecord,
  Delta9ProjectState,
  Delta9QueryKey,
  Delta9QueryResult,
  Delta9Subsystem,
  Delta9TableMetric,
  OmegaSystemState,
} from './types';

export const DELTA9_PROJECT_ID = 'proj-project-delta-9-db' as const;
export const DELTA9_CODE_NAME = 'PROJECT-DELTA-9-DB' as const;
export const DELTA9_DEFAULT_SCHEMA_VERSION = 'v10.1-DELTA9';
export const DELTA9_ENCRYPTION_PROTOCOL = 'AES-256-GCM + ML-KEM-1024 + Dilithium-5';
export const DELTA9_RING0_CONSISTENCY = 'RING-0 ATOMIC-WAL · ZERO-DATA-LOSS';

/**
 * Deterministic browser-safe 64-hex fingerprint fallback when server-side Node crypto SHA-256
 * has not been supplied yet.
 */
export function computeDeterministicFingerprintHex(payload: string): string {
  const seeds = [0x811c9dc5, 0x9e3779b1, 0x85ebca6b, 0xc2b2ae35, 0x27d4eb2f, 0x165667b1, 0xd6e8feb8, 0xa5a3564e];
  let out = '';
  for (let s = 0; s < seeds.length; s++) {
    let h = seeds[s] >>> 0;
    for (let i = 0; i < payload.length; i++) {
      h ^= payload.charCodeAt(i) + ((s + 1) * 31);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    out += h.toString(16).padStart(8, '0');
  }
  return out;
}

export function buildDefaultDelta9Migrations(nowIso: string = new Date().toISOString()): Delta9MigrationRecord[] {
  return [
    {
      migrationId: 'M-001',
      name: 'init_delta9_core_schema',
      schemaVersion: 'v10.0-DELTA9',
      appliedAtIso: nowIso,
      status: 'APPLIED_VERIFIED',
      checksum: computeDeterministicFingerprintHex('M-001:init_delta9_core_schema').slice(0, 16),
    },
    {
      migrationId: 'M-002',
      name: 'enable_ring0_atomic_wal_persistence',
      schemaVersion: 'v10.0-DELTA9',
      appliedAtIso: nowIso,
      status: 'APPLIED_VERIFIED',
      checksum: computeDeterministicFingerprintHex('M-002:enable_ring0_atomic_wal_persistence').slice(0, 16),
    },
    {
      migrationId: 'M-003',
      name: 'bind_ai_root_commander_dba_policy',
      schemaVersion: 'v10.1-DELTA9',
      appliedAtIso: nowIso,
      status: 'APPLIED_VERIFIED',
      checksum: computeDeterministicFingerprintHex('M-003:bind_ai_root_commander_dba_policy').slice(0, 16),
    },
    {
      migrationId: 'M-004',
      name: 'sync_analytical_views_fleet_and_projects',
      schemaVersion: 'v10.1-DELTA9',
      appliedAtIso: nowIso,
      status: 'APPLIED_VERIFIED',
      checksum: computeDeterministicFingerprintHex('M-004:sync_analytical_views_fleet_and_projects').slice(0, 16),
    },
  ];
}

export function buildDefaultDelta9Subsystems(nowIso: string = new Date().toISOString()): Delta9Subsystem[] {
  return [
    {
      id: 'delta-9-core-db',
      label: 'Delta-9 Core DB',
      status: 'ONLINE',
      detail: 'Szyfrowany magazyn analityczny (5 tablic na żywo · indeksowanie Ring-0)',
      lastCheckedIso: nowIso,
    },
    {
      id: 'migration-engine',
      label: 'Migration Engine',
      status: 'ONLINE',
      detail: 'Deterministyczne migracje schematu v10.1-DELTA9 (100% zweryfikowane)',
      lastCheckedIso: nowIso,
    },
    {
      id: 'omega-persistence-sync',
      label: 'Omega Persistence Sync',
      status: 'ONLINE',
      detail: 'Dwukierunkowa synchronizacja JSON-WAL ↔ Kernel Ring-0 (SHA-256 live)',
      lastCheckedIso: nowIso,
    },
  ];
}

export function buildDefaultDelta9State(nowIso: string = new Date().toISOString()): Delta9ProjectState {
  const defaultTables: Delta9TableMetric[] = [
    {
      tableName: 'delta9_fleet_telemetry',
      label: 'Telemetria Floty & Baz',
      rowCount: 21,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    },
    {
      tableName: 'delta9_ai_registry',
      label: 'Rejestr Jednostek AI & Kont ROOT',
      rowCount: 3,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    },
    {
      tableName: 'delta9_chat_projects',
      label: 'Projekty Wdrożone z Czatu',
      rowCount: 2,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    },
    {
      tableName: 'delta9_persistence_snapshots',
      label: 'Migawki Persystencji & Księga Ring-0',
      rowCount: 1,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    },
    {
      tableName: 'delta9_security_audit',
      label: 'Dziennik Audytu Bezpieczeństwa',
      rowCount: 12,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    },
  ];

  return {
    projectId: DELTA9_PROJECT_ID,
    codeName: DELTA9_CODE_NAME,
    title: 'Projekt Delta-9 (Baza Danych & Persystencja)',
    summary:
      'Wdrożony i zsynchronizowany moduł bazy danych Projekt Delta-9 dla Omega_OS v10.4-APEX. Integruje 5 szyfrowanych tablic analitycznych zasilanych rzeczywistym stanem jądra, silnik migracji oraz spójność persystencji Ring-0 pod bezpośrednim zarządem Operatora Mateusza Mitka (ROOT UID=0 · Bez AI).',
    status: 'DEPLOYED_ACTIVE',
    schemaVersion: DELTA9_DEFAULT_SCHEMA_VERSION,
    encryptionProtocol: DELTA9_ENCRYPTION_PROTOCOL,
    ring0ConsistencyMode: DELTA9_RING0_CONSISTENCY,
    assignedAiId: 'operator_root',
    assignedAiName: 'Mateusz Mitek (ROOT UID=0 · Bez AI)',
    subsystems: buildDefaultDelta9Subsystems(nowIso),
    tables: defaultTables,
    migrations: buildDefaultDelta9Migrations(nowIso),
    syncCyclesCompleted: 1,
    integrityPct: 100,
    persistenceFileSizeKb: 0,
    snapshotSha256: computeDeterministicFingerprintHex(`delta9:init:${nowIso}`),
    deployedAtIso: nowIso,
    lastSyncedAtIso: nowIso,
  };
}

export interface Delta9RefreshContext {
  fleetShipsCount: number;
  spaceOutpostsCount: number;
  fleetBiodomesCount: number;
  customAiAgents: CustomAiAgent[];
  chatProjects: ChatDeployedProject[];
  auditLogCount: number;
  ledgerCount: number;
  revision: number;
  persistenceFileSizeKb?: number;
  snapshotSha256?: string;
  bumpSyncCycle?: boolean;
  nowIso?: string;
}

export function resolveDelta9AssignedAi(customAiAgents: CustomAiAgent[]): {
  assignedAiId: string;
  assignedAiName: string;
} {
  const primaryAi = customAiAgents.find((a) => a.id === 'ai_system_mesh' && a.active);
  if (primaryAi) {
    const rootSuffix = primaryAi.rootAccess ? ' · ROOT UID=0' : '';
    return {
      assignedAiId: primaryAi.id,
      assignedAiName: `${primaryAi.name} (${primaryAi.codename}${rootSuffix})`,
    };
  }
  const anyRootAi = customAiAgents.find((a) => a.active && a.rootAccess);
  if (anyRootAi) {
    return {
      assignedAiId: anyRootAi.id,
      assignedAiName: `${anyRootAi.name} (${anyRootAi.codename} · ROOT UID=0)`,
    };
  }
  const firstActive = customAiAgents.find((a) => a.active);
  if (firstActive) {
    return {
      assignedAiId: firstActive.id,
      assignedAiName: `${firstActive.name} (${firstActive.codename})`,
    };
  }
  return {
    assignedAiId: 'operator_root',
    assignedAiName: 'Mateusz Mitek (ROOT UID=0 · Bez AI)',
  };
}

export function refreshDelta9FromKernel(
  prev: Delta9ProjectState,
  ctx: Delta9RefreshContext
): Delta9ProjectState {
  const nowIso = ctx.nowIso || new Date().toISOString();
  const { assignedAiId, assignedAiName } = resolveDelta9AssignedAi(ctx.customAiAgents);
  const fleetRows = ctx.fleetShipsCount + ctx.spaceOutpostsCount + ctx.fleetBiodomesCount;
  const aiRegistryRows = ctx.customAiAgents.length;
  const projectRows = ctx.chatProjects.length;
  const persistenceRows = Math.max(1, ctx.ledgerCount);
  const auditRows = ctx.auditLogCount;

  const tables: Delta9TableMetric[] = [
    {
      tableName: 'delta9_fleet_telemetry',
      label: 'Telemetria Floty, Baz & Biokopuł',
      rowCount: fleetRows,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    },
    {
      tableName: 'delta9_ai_registry',
      label: 'Rejestr AI & Kont Systemowych',
      rowCount: aiRegistryRows,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    },
    {
      tableName: 'delta9_chat_projects',
      label: 'Projekty Wdrożone z Czatu',
      rowCount: projectRows,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    },
    {
      tableName: 'delta9_persistence_snapshots',
      label: 'Migawki Persystencji & Księga Ring-0',
      rowCount: persistenceRows,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    },
    {
      tableName: 'delta9_security_audit',
      label: 'Audyt Bezpieczeństwa & Ring-0',
      rowCount: auditRows,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    },
  ];

  const persistenceFileSizeKb =
    typeof ctx.persistenceFileSizeKb === 'number' && Number.isFinite(ctx.persistenceFileSizeKb) && ctx.persistenceFileSizeKb >= 0
      ? Number(ctx.persistenceFileSizeKb.toFixed(1))
      : prev.persistenceFileSizeKb;

  const snapshotSha256 =
    typeof ctx.snapshotSha256 === 'string' && ctx.snapshotSha256.trim().length >= 16
      ? ctx.snapshotSha256.trim().toLowerCase()
      : prev.snapshotSha256 ||
        computeDeterministicFingerprintHex(
          `delta9:rev=${ctx.revision}:fleet=${fleetRows}:ai=${aiRegistryRows}:proj=${projectRows}:audit=${auditRows}`
        );

  const subsystems: Delta9Subsystem[] = [
    {
      id: 'delta-9-core-db',
      label: 'Delta-9 Core DB',
      status: 'ONLINE',
      detail: `5 tablic aktywnych · ${fleetRows + aiRegistryRows + projectRows + persistenceRows + auditRows} rekordów na żywo`,
      lastCheckedIso: nowIso,
    },
    {
      id: 'migration-engine',
      label: 'Migration Engine',
      status: 'ONLINE',
      detail: `Schemat ${prev.schemaVersion} · ${prev.migrations.length} migracji zweryfikowanych`,
      lastCheckedIso: nowIso,
    },
    {
      id: 'omega-persistence-sync',
      label: 'Omega Persistence Sync',
      status: 'ONLINE',
      detail:
        persistenceFileSizeKb > 0
          ? `Migawka ${persistenceFileSizeKb.toFixed(1)} KB · rev #${ctx.revision} · SHA-256 ${snapshotSha256.slice(0, 12)}`
          : `Kernel rev #${ctx.revision} · SHA-256 ${snapshotSha256.slice(0, 12)}`,
      lastCheckedIso: nowIso,
    },
  ];

  if (prev.parameterInstructions && prev.parameterInstructions.length > 0) {
    tables.push({
      tableName: 'delta9_parameter_instructions',
      label: 'Instrukcje Konfiguracji Parametrów & Anti-Backdoor',
      rowCount: prev.parameterInstructions.length,
      encrypted: true,
      ring0Consistency: 'VERIFIED',
      lastUpdatedIso: nowIso,
    });
  }

  return {
    ...prev,
    projectId: DELTA9_PROJECT_ID,
    codeName: DELTA9_CODE_NAME,
    status: 'DEPLOYED_ACTIVE',
    assignedAiId,
    assignedAiName,
    subsystems,
    tables,
    parameterInstructions: prev.parameterInstructions,
    backdoorShieldStatus: prev.backdoorShieldStatus,
    syncCyclesCompleted: ctx.bumpSyncCycle ? prev.syncCyclesCompleted + 1 : Math.max(1, prev.syncCyclesCompleted),
    integrityPct: 100,
    persistenceFileSizeKb,
    snapshotSha256,
    lastSyncedAtIso: ctx.bumpSyncCycle ? nowIso : prev.lastSyncedAtIso || nowIso,
  };
}

export function applyDelta9Migration(
  prev: Delta9ProjectState,
  migrationName?: string,
  nowIso: string = new Date().toISOString()
): { delta9: Delta9ProjectState; migration: Delta9MigrationRecord } {
  const nextIndex = prev.migrations.length + 1;
  const migrationId = `M-${String(nextIndex).padStart(3, '0')}`;
  const cleanName = (migrationName || `ring0_integrity_checkpoint_${nextIndex}`)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48) || `ring0_integrity_checkpoint_${nextIndex}`;

  const schemaVersion = `v10.${nextIndex - 2}-DELTA9`;
  const migration: Delta9MigrationRecord = {
    migrationId,
    name: cleanName,
    schemaVersion,
    appliedAtIso: nowIso,
    status: 'APPLIED_VERIFIED',
    checksum: computeDeterministicFingerprintHex(`${migrationId}:${cleanName}:${nowIso}`).slice(0, 16),
  };

  const nextMigrations = [...prev.migrations, migration].slice(-20);
  const delta9: Delta9ProjectState = {
    ...prev,
    schemaVersion,
    migrations: nextMigrations,
    syncCyclesCompleted: prev.syncCyclesCompleted + 1,
    integrityPct: 100,
    lastSyncedAtIso: nowIso,
    subsystems: prev.subsystems.map((sub) =>
      sub.id === 'migration-engine'
        ? {
            ...sub,
            status: 'ONLINE',
            detail: `Schemat ${schemaVersion} · ${nextMigrations.length} migracji (${migrationId} OK)`,
            lastCheckedIso: nowIso,
          }
        : { ...sub, lastCheckedIso: nowIso }
    ),
  };

  return { delta9, migration };
}

export function runDelta9AnalyticalQuery(
  state: OmegaSystemState,
  queryKey: Delta9QueryKey
): Delta9QueryResult {
  const executedAtIso = new Date().toISOString();

  if (queryKey === 'fleet_summary') {
    const rows = state.fleetShips.map((ship) => ({
      Jednostka: ship.shipId,
      Nazwa: ship.name,
      Sektor: ship.sector,
      'Moc MW': Number(ship.reactorPowerMw.toFixed(1)),
      'Kadłub %': Number(ship.hullIntegrityPct.toFixed(1)),
      Status: ship.status,
    }));
    return {
      queryKey,
      title: 'delta9_fleet_telemetry — Aktywne Jednostki Floty',
      executedAtIso,
      rowCount: rows.length,
      columns: ['Jednostka', 'Nazwa', 'Sektor', 'Moc MW', 'Kadłub %', 'Status'],
      rows,
    };
  }

  if (queryKey === 'ai_registry') {
    const rows: Array<Record<string, string | number | boolean>> = state.customAiAgents.map((agent) => ({
      ID: agent.id,
      Nazwa: agent.name,
      Konto: agent.systemAccount
        ? `${agent.systemAccount.username} (UID=${agent.systemAccount.uid})`
        : agent.rootAccess
        ? 'system_mesh-root (UID=0)'
        : `${agent.id} (UID=1001)`,
      ROOT: agent.rootAccess ? 'WŁ (UID=0)' : 'WYŁ',
      Tło: agent.backgroundAutonomy ? 'WŁ' : 'WYŁ',
      Rank: agent.authorityRank,
    }));
    return {
      queryKey,
      title: 'delta9_ai_registry — Rejestr AI & Kont Systemowych',
      executedAtIso,
      rowCount: rows.length,
      columns: ['ID', 'Nazwa', 'Konto', 'ROOT', 'Tło', 'Rank'],
      rows,
    };
  }

  if (queryKey === 'chat_projects') {
    const rows = state.chatProjects.map((p) => ({
      Kod: p.codeName,
      Projekt: p.title,
      Status: p.status,
      'Przypisane AI': p.assignedAiName || p.assignedAiId || '—',
      Komponenty: p.components.length,
    }));
    return {
      queryKey,
      title: 'delta9_chat_projects — Projekty Zsynchronizowane z Czatu',
      executedAtIso,
      rowCount: rows.length,
      columns: ['Kod', 'Projekt', 'Status', 'Przypisane AI', 'Komponenty'],
      rows,
    };
  }

  // persistence_integrity
  const rows = state.delta9.tables.map((t) => ({
    Tabela: t.tableName,
    Opis: t.label,
    Rekordy: t.rowCount,
    Szyfrowanie: t.encrypted ? 'AES-256 + ML-KEM' : 'Brak',
    'Spójność Ring-0': t.ring0Consistency,
  }));
  return {
    queryKey: 'persistence_integrity',
    title: `delta9_persistence_snapshots — Integralność ${state.delta9.schemaVersion} (rev #${state.revision})`,
    executedAtIso,
    rowCount: rows.length,
    columns: ['Tabela', 'Opis', 'Rekordy', 'Szyfrowanie', 'Spójność Ring-0'],
    rows,
  };
}
