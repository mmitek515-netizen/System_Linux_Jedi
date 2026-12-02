import type {
  GlobalUiDensity,
  GlobalUiDesignState,
  GlobalUiModuleLayout,
  GlobalUiThemePresetId,
} from './types';

export interface UiThemePresetSpec {
  id: GlobalUiThemePresetId;
  label: string;
  shortLabel: string;
  description: string;
  isLight: boolean;
  canvasBg: string;
  surfaceBg: string;
  surfaceElevatedBg: string;
  borderTone: string;
  accentPrimary: string;
  accentSecondary: string;
  textPrimary: string;
  textMuted: string;
}

export const UI_DESIGN_PRESETS: Record<GlobalUiThemePresetId, UiThemePresetSpec> = {
  cyber_emerald: {
    id: 'cyber_emerald',
    label: 'Cyber-Minimalizm · Szmaragd & Cyjan',
    shortLabel: 'Szmaragd',
    description: 'Głęboka matowa czerń obsydianu z akcentami szmaragdu i kwantowego cyjanu.',
    isLight: false,
    canvasBg: '#05080f',
    surfaceBg: '#0a101d',
    surfaceElevatedBg: '#0f172a',
    borderTone: '#182438',
    accentPrimary: '#10b981',
    accentSecondary: '#06b6d4',
    textPrimary: '#f1f5f9',
    textMuted: '#94a3b8',
  },
  tactical_amber: {
    id: 'tactical_amber',
    label: 'Taktyczny · Bursztyn & Złoto',
    shortLabel: 'Bursztyn',
    description: 'Wojskowy kokpit dowodzenia Omega_OS w ciemnym graficie i bursztynie.',
    isLight: false,
    canvasBg: '#090806',
    surfaceBg: '#12100c',
    surfaceElevatedBg: '#1c1812',
    borderTone: '#2c2519',
    accentPrimary: '#f59e0b',
    accentSecondary: '#fb923c',
    textPrimary: '#f8fafc',
    textMuted: '#a8a29e',
  },
  quantum_cobalt: {
    id: 'quantum_cobalt',
    label: 'Kwantowy · Kobalt & Błękit',
    shortLabel: 'Kobalt',
    description: 'Głęboki granat kosmiczny z precyzyjnym kobaltem i błękitem telemetrycznym.',
    isLight: false,
    canvasBg: '#040814',
    surfaceBg: '#091126',
    surfaceElevatedBg: '#101c3b',
    borderTone: '#1b2d56',
    accentPrimary: '#3b82f6',
    accentSecondary: '#38bdf8',
    textPrimary: '#f1f5f9',
    textMuted: '#94a3b8',
  },
  obsidian_mono: {
    id: 'obsidian_mono',
    label: 'Obsydian · Monochromatyczny',
    shortLabel: 'Grafit',
    description: 'Surowy inżynierski interfejs o maksymalnym kontraście i zerowym szumie wizualnym.',
    isLight: false,
    canvasBg: '#060709',
    surfaceBg: '#0d0f13',
    surfaceElevatedBg: '#15181e',
    borderTone: '#232833',
    accentPrimary: '#e2e8f0',
    accentSecondary: '#94a3b8',
    textPrimary: '#f8fafc',
    textMuted: '#9ca3af',
  },
  clinical_light: {
    id: 'clinical_light',
    label: 'Laboratoryjny · Jasny',
    shortLabel: 'Jasny',
    description: 'Kliniczna biel laboratoryjna z wysokim kontrastem do pracy dziennej.',
    isLight: true,
    canvasBg: '#f8fafc',
    surfaceBg: '#ffffff',
    surfaceElevatedBg: '#f1f5f9',
    borderTone: '#cbd5e1',
    accentPrimary: '#059669',
    accentSecondary: '#0284c7',
    textPrimary: '#0f172a',
    textMuted: '#475569',
  },
};

export const VALID_WORKSPACE_TABS = [
  'cockpit',
  'system_chat',
  'omega1_bridge',
  'bioware_galaxy',
  'blueprint',
  'space_fleet',
  'remote_link',
  'render_engine',
  'linux_ai',
  'modules',
  'solar_vpn',
  'biosphere',
  'terminal',
] as const;

export type ValidWorkspaceTab = (typeof VALID_WORKSPACE_TABS)[number];

export function buildDefaultGlobalUiDesignState(nowIso: string = new Date().toISOString()): GlobalUiDesignState {
  const preset = UI_DESIGN_PRESETS.cyber_emerald;
  return {
    themePreset: 'cyber_emerald',
    density: 'comfortable',
    moduleLayout: 'grid',
    brandTitle: 'Omega_OS',
    brandVersion: 'v10.7-APEX',
    canvasBg: preset.canvasBg,
    surfaceBg: preset.surfaceBg,
    surfaceElevatedBg: preset.surfaceElevatedBg,
    borderTone: preset.borderTone,
    accentPrimary: preset.accentPrimary,
    accentSecondary: preset.accentSecondary,
    textPrimary: preset.textPrimary,
    textMuted: preset.textMuted,
    isLight: preset.isLight,
    modulesVisualVersion: 'v10.7-RING0-MAX',
    globalSyncEnabled: true,
    activeWorkspaceTab: undefined,
    lastDesignChangeSummary:
      'Zsynchronizowano rdzeń Omega_OS v10.7-APEX (Ring-0 Sovereign) + Globalny potok SSE Live Sync.',
    lastUpdatedIso: nowIso,
    syncRevision: 1,
  };
}

export interface GlobalUiDesignPatch {
  themePreset?: GlobalUiThemePresetId;
  density?: GlobalUiDensity;
  moduleLayout?: GlobalUiModuleLayout;
  brandTitle?: string;
  brandVersion?: string;
  accentPrimary?: string;
  accentSecondary?: string;
  activeWorkspaceTab?: string;
  modulesVisualVersion?: string;
  globalSyncEnabled?: boolean;
  summary?: string;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function mergeGlobalUiDesignState(
  prev: GlobalUiDesignState,
  patch: GlobalUiDesignPatch,
  nowIso: string = new Date().toISOString()
): GlobalUiDesignState {
  const nextPresetId: GlobalUiThemePresetId =
    patch.themePreset && patch.themePreset in UI_DESIGN_PRESETS ? patch.themePreset : prev.themePreset;
  const presetChanged = patch.themePreset !== undefined && patch.themePreset in UI_DESIGN_PRESETS;
  const preset = UI_DESIGN_PRESETS[nextPresetId];

  const nextDensity: GlobalUiDensity =
    patch.density === 'comfortable' || patch.density === 'compact' || patch.density === 'ultra_dense'
      ? patch.density
      : prev.density;

  const nextLayout: GlobalUiModuleLayout =
    patch.moduleLayout === 'grid' || patch.moduleLayout === 'table' || patch.moduleLayout === 'grouped'
      ? patch.moduleLayout
      : prev.moduleLayout;

  const safeTab =
    typeof patch.activeWorkspaceTab === 'string' &&
    (VALID_WORKSPACE_TABS as readonly string[]).includes(patch.activeWorkspaceTab)
      ? patch.activeWorkspaceTab
      : prev.activeWorkspaceTab;

  const nextAccentPrimary =
    typeof patch.accentPrimary === 'string' && HEX_COLOR_RE.test(patch.accentPrimary.trim())
      ? patch.accentPrimary.trim()
      : presetChanged
      ? preset.accentPrimary
      : prev.accentPrimary;

  const nextAccentSecondary =
    typeof patch.accentSecondary === 'string' && HEX_COLOR_RE.test(patch.accentSecondary.trim())
      ? patch.accentSecondary.trim()
      : presetChanged
      ? preset.accentSecondary
      : prev.accentSecondary;

  return {
    ...prev,
    themePreset: nextPresetId,
    density: nextDensity,
    moduleLayout: nextLayout,
    brandTitle:
      typeof patch.brandTitle === 'string' && patch.brandTitle.trim()
        ? patch.brandTitle.trim().slice(0, 40)
        : prev.brandTitle,
    brandVersion:
      typeof patch.brandVersion === 'string' && patch.brandVersion.trim()
        ? patch.brandVersion.trim().slice(0, 24)
        : prev.brandVersion,
    canvasBg: presetChanged ? preset.canvasBg : prev.canvasBg,
    surfaceBg: presetChanged ? preset.surfaceBg : prev.surfaceBg,
    surfaceElevatedBg: presetChanged ? preset.surfaceElevatedBg : prev.surfaceElevatedBg,
    borderTone: presetChanged ? preset.borderTone : prev.borderTone,
    accentPrimary: nextAccentPrimary,
    accentSecondary: nextAccentSecondary,
    textPrimary: presetChanged ? preset.textPrimary : prev.textPrimary,
    textMuted: presetChanged ? preset.textMuted : prev.textMuted,
    isLight: presetChanged ? preset.isLight : prev.isLight,
    modulesVisualVersion:
      typeof patch.modulesVisualVersion === 'string' && patch.modulesVisualVersion.trim()
        ? patch.modulesVisualVersion.trim().slice(0, 48)
        : prev.modulesVisualVersion,
    globalSyncEnabled:
      typeof patch.globalSyncEnabled === 'boolean' ? patch.globalSyncEnabled : prev.globalSyncEnabled,
    activeWorkspaceTab: safeTab,
    lastDesignChangeSummary:
      typeof patch.summary === 'string' && patch.summary.trim()
        ? patch.summary.trim().slice(0, 220)
        : `Aktualizacja GUI (${preset.shortLabel} · ${nextLayout} · ${nextDensity})`,
    lastUpdatedIso: nowIso,
    syncRevision: (prev.syncRevision || 0) + 1,
  };
}

export interface ParsedGlobalChatUiAndServiceIntent {
  designPatch?: GlobalUiDesignPatch;
  moduleAction?: {
    moduleId: string;
    operation: 'toggle_status' | 'restart' | 'rebuild_all_visual' | 'activate_all';
  };
  forceGlobalSync?: boolean;
  summaryLines: string[];
}

/**
 * Deterministic Polish + English parser for immediate chat -> GUI / Design / Modules / Services sync.
 * Ensures that changes requested in chat immediately materialize in state and SSE without waiting on LLM quirks.
 */
export function parseGlobalUiAndServiceIntentFromText(
  rawText: string
): ParsedGlobalChatUiAndServiceIntent | null {
  const text = (rawText || '').trim();
  if (!text) return null;
  const lower = text.toLowerCase();

  const designPatch: GlobalUiDesignPatch = {};
  let hasDesignChange = false;
  let moduleAction: ParsedGlobalChatUiAndServiceIntent['moduleAction'] | undefined;
  let forceGlobalSync = false;
  const summaryLines: string[] = [];

  // 1. Theme / palette changes
  const mentionsThemeContext =
    /(?:motyw|kolor|design|wygląd|wyglad|styl|palet|interfejs|gui|skórk|skork|theme|ciemny|jasny|bursztyn|szmaragd|kobalt|grafit)/i.test(
      lower
    );

  if (mentionsThemeContext) {
    if (/(?:bursztyn|amber|złot|zlot|pomarańcz|pomarancz|taktyczn)/i.test(lower)) {
      designPatch.themePreset = 'tactical_amber';
      hasDesignChange = true;
      summaryLines.push('Motyw GUI → Taktyczny Bursztyn');
    } else if (/(?:kobalt|niebiesk|błękit|blekit|cobalt|blue)/i.test(lower)) {
      designPatch.themePreset = 'quantum_cobalt';
      hasDesignChange = true;
      summaryLines.push('Motyw GUI → Kwantowy Kobalt');
    } else if (/(?:jasny|biały|bialy|light|dzienn|laboratoryjn)/i.test(lower)) {
      designPatch.themePreset = 'clinical_light';
      hasDesignChange = true;
      summaryLines.push('Motyw GUI → Jasny Laboratoryjny');
    } else if (/(?:grafit|mono|monochrom|minimalistyczn.*czar|surowy)/i.test(lower)) {
      designPatch.themePreset = 'obsidian_mono';
      hasDesignChange = true;
      summaryLines.push('Motyw GUI → Obsydian Monochromatyczny');
    } else if (/(?:szmaragd|cyjan|emerald|cyan|zielon|cyber[- ]?minimal)/i.test(lower)) {
      designPatch.themePreset = 'cyber_emerald';
      hasDesignChange = true;
      summaryLines.push('Motyw GUI → Cyber-Minimalizm Szmaragd/Cyjan');
    }
  }

  // 2. Density changes
  if (/(?:kompaktow|gęst|gesty|compact|mniejsze odstępy)/i.test(lower)) {
    designPatch.density = 'compact';
    hasDesignChange = true;
    summaryLines.push('Gęstość GUI → Kompaktowa');
  } else if (/(?:ultra\s*gęst|ultra\s*dense|maksymalna gęstość)/i.test(lower)) {
    designPatch.density = 'ultra_dense';
    hasDesignChange = true;
    summaryLines.push('Gęstość GUI → Ultra-Dense');
  } else if (/(?:komfortow|luźny|luzny|standardow.*gęsto|comfortable)/i.test(lower)) {
    designPatch.density = 'comfortable';
    hasDesignChange = true;
    summaryLines.push('Gęstość GUI → Komfortowa');
  }

  // 3. Module view layout
  if (/(?:widok\s+tabel|tabel[aęy]\s+moduł|table\s+view)/i.test(lower)) {
    designPatch.moduleLayout = 'table';
    hasDesignChange = true;
    summaryLines.push('Widok modułów → Tabela wysokiej gęstości');
  } else if (/(?:widok\s+kategor|grupuj\s+moduł|mapa\s+kategor)/i.test(lower)) {
    designPatch.moduleLayout = 'grouped';
    hasDesignChange = true;
    summaryLines.push('Widok modułów → Mapa kategorii');
  } else if (/(?:widok\s+siatk|siatk[aę]\s+kart|grid\s+view)/i.test(lower)) {
    designPatch.moduleLayout = 'grid';
    hasDesignChange = true;
    summaryLines.push('Widok modułów → Siatka kart');
  }

  // 4. Visual rebuild of all modules
  if (
    /(?:zbuduj|przebuduj|odśwież|odswiez|ulepsz|zmodernizuj)\s+(?:wszystkie\s+)?moduł/i.test(lower) ||
    /(?:moduły|moduly)\s+(?:od\s+nowa|lepiej\s+wizualnie)/i.test(lower)
  ) {
    moduleAction = { moduleId: 'all', operation: 'rebuild_all_visual' };
    designPatch.modulesVisualVersion = 'v10.4-CYBER-MINIMALISM';
    hasDesignChange = true;
    summaryLines.push('Przebudowa wizualna 40 modułów → v10.4-CYBER-MINIMALISM');
  } else if (/(?:włącz|wlacz|aktywuj|uruchom)\s+wszystkie\s+(?:moduły|moduly|usługi|uslugi)/i.test(lower)) {
    moduleAction = { moduleId: 'all', operation: 'activate_all' };
    summaryLines.push('Aktywacja wszystkich 40 modułów i usług');
  }

  // 5. Brand title rename
  const renameMatch = text.match(
    /(?:zmień|zmien|ustaw)\s+(?:nazwę|nazwe)\s+(?:systemu|nagłówka|naglowka|aplikacji|os)\s+na\s+["'`„”]?([A-Za-z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ_\-. ]{2,36})["'`„”]?/i
  );
  if (renameMatch?.[1]) {
    designPatch.brandTitle = renameMatch[1].trim();
    hasDesignChange = true;
    summaryLines.push(`Nazwa systemu w GUI → ${designPatch.brandTitle}`);
  }

  // 5b. System version change or migration (e.g. "zmień wersję systemu tego na 10.5" or "/root zrób migracje do wersji systemu 10.6...")
  const versionMatch =
    text.match(
      /(?:zmień|zmien|ustaw|zaktualizuj|podnieś|podnies)\s+wersj[ęe]\s+(?:tego\s+|systemu\s+|tego\s+systemu\s+|systemu\s+tego\s+|aplikacji\s+|os\s+)*na\s+["'`„”]?v?([0-9]+(?:\.[0-9]+)*(?:-[A-Za-z0-9_.-]+)?)["'`„”]?/i
    ) ||
    text.match(
      /(?:migracj[ęea]|zmigruj|przejd[źz]|aktualizacj[ęea]|stw[óo]rz).{0,55}?wersj[ięe]\s+(?:tego\s+|systemu\s+|tego\s+systemu\s+|systemu\s+tego\s+|os\s+)*["'`„”]?v?([0-9]+(?:\.[0-9]+)*(?:-[A-Za-z0-9_.-]+)?)["'`„”]?/i
    );
  if (versionMatch?.[1]) {
    const rawVer = versionMatch[1].trim();
    const formattedVer = rawVer.includes('-') ? `v${rawVer.replace(/^v/i, '')}` : `v${rawVer.replace(/^v/i, '')}-APEX`;
    designPatch.brandVersion = formattedVer;
    designPatch.modulesVisualVersion = `v${rawVer.replace(/^v/i, '')}-RING0-MAX`;
    hasDesignChange = true;
    summaryLines.push(`Wersja systemu Omega_OS → ${formattedVer}`);
  }

  // 6. Navigation tab switching from chat
  if (/(?:otwórz|otworz|przełącz|przelacz|pokaż|pokaz|przejdź|przejdz)\s+(?:zakładk|zakladk|widok|panel|na)\s*/i.test(lower)) {
    if (/(?:moduł|modul|vault)/i.test(lower)) {
      designPatch.activeWorkspaceTab = 'modules';
      hasDesignChange = true;
      summaryLines.push('Nawigacja GUI → 40 Modułów');
    } else if (/(?:flot|statk)/i.test(lower)) {
      designPatch.activeWorkspaceTab = 'space_fleet';
      hasDesignChange = true;
      summaryLines.push('Nawigacja GUI → Flota');
    } else if (/(?:blueprint|graf|ue5)/i.test(lower)) {
      designPatch.activeWorkspaceTab = 'blueprint';
      hasDesignChange = true;
      summaryLines.push('Nawigacja GUI → Blueprint');
    } else if (/(?:linux|jądr|jadr|gce)/i.test(lower)) {
      designPatch.activeWorkspaceTab = 'linux_ai';
      hasDesignChange = true;
      summaryLines.push('Nawigacja GUI → Linux AI');
    } else if (/(?:galaktyk|bioware)/i.test(lower)) {
      designPatch.activeWorkspaceTab = 'bioware_galaxy';
      hasDesignChange = true;
      summaryLines.push('Nawigacja GUI → Galaktyka BioWare');
    } else if (/(?:terminal|konsol)/i.test(lower)) {
      designPatch.activeWorkspaceTab = 'terminal';
      hasDesignChange = true;
      summaryLines.push('Nawigacja GUI → Terminal');
    } else if (/(?:zdaln|pulpit|remote)/i.test(lower)) {
      designPatch.activeWorkspaceTab = 'remote_link';
      hasDesignChange = true;
      summaryLines.push('Nawigacja GUI → Zdalny Pulpit');
    } else if (/(?:render|grafik)/i.test(lower)) {
      designPatch.activeWorkspaceTab = 'render_engine';
      hasDesignChange = true;
      summaryLines.push('Nawigacja GUI → Render Engine');
    } else if (/(?:biosfer|ekosystem)/i.test(lower)) {
      designPatch.activeWorkspaceTab = 'biosphere';
      hasDesignChange = true;
      summaryLines.push('Nawigacja GUI → Biosfera');
    } else if (/(?:układ|uklad|vpn|solar)/i.test(lower)) {
      designPatch.activeWorkspaceTab = 'solar_vpn';
      hasDesignChange = true;
      summaryLines.push('Nawigacja GUI → Układ & HA VPN');
    }
  }

  // 7. Global sync fix/activation
  if (
    /(?:napraw|włącz|wlacz|uruchom|wymuś|wymus)\s+(?:globaln[aąe]|live|natychmiastow[aąe])?\s*synchronizacj/i.test(lower) ||
    /synchronizuj\s+system/i.test(lower) ||
    /napraw\s+globaln[aąe]\s+synchronizacj/i.test(lower) ||
    /(?:capgemini|capegemini|chronos[-_\s]?sync)/i.test(lower)
  ) {
    designPatch.globalSyncEnabled = true;
    hasDesignChange = true;
    forceGlobalSync = true;
    if (/(?:capgemini|capegemini)/i.test(lower)) {
      summaryLines.push('Synchronizacja projektu Capgemini Chronos-Sync (2018) & Omni-Integration Orchestrator → AKTYWNA');
    } else {
      summaryLines.push('Globalna Synchronizacja Live (Czat → GUI/Design/Usługi) → AKTYWNA (SSE)');
    }
  }

  if (!hasDesignChange && !moduleAction && !forceGlobalSync) {
    return null;
  }

  if (hasDesignChange) {
    designPatch.summary = summaryLines.join(' · ');
  }

  return {
    designPatch: hasDesignChange ? designPatch : undefined,
    moduleAction,
    forceGlobalSync,
    summaryLines,
  };
}

/**
 * Applies GlobalUiDesignState to document.documentElement in real time (<16ms).
 * Safe no-op on server (Node.js).
 */
export function applyDesignCssVariablesToDocument(design?: GlobalUiDesignState): void {
  if (typeof document === 'undefined' || !design) return;
  const root = document.documentElement;
  root.style.setProperty('--omega-bg', design.canvasBg);
  root.style.setProperty('--omega-surface', design.surfaceBg);
  root.style.setProperty('--omega-surface-elevated', design.surfaceElevatedBg);
  root.style.setProperty('--omega-border', design.borderTone);
  root.style.setProperty('--omega-accent', design.accentPrimary);
  root.style.setProperty('--omega-accent-2', design.accentSecondary);
  root.style.setProperty('--omega-text', design.textPrimary);
  root.style.setProperty('--omega-muted', design.textMuted);
  root.dataset.omegaTheme = design.themePreset;
  root.dataset.omegaDensity = design.density;
  if (design.isLight) {
    root.classList.remove('dark');
    root.classList.add('omega-light');
  } else {
    root.classList.add('dark');
    root.classList.remove('omega-light');
  }
}
