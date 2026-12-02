import { Type, type FunctionDeclaration } from '@google/genai';
import {
  MIDJOURNEY_API_ENDPOINT,
  MIDJOURNEY_LICENSE_CONTRACT_ID,
  MIDJOURNEY_LICENSE_EXPIRES_ISO,
  MIDJOURNEY_PURCHASED_API_KEY,
} from './jynRenderEngine';
import { isSpacetimeFilmFleetMissionPrompt } from './spacetimeFilmMission';
import { isGoogleTimelineFleetMissionPrompt } from './googleTimelineFleetRepo';
import { isVmLiveScreenMissionPrompt } from './vmLiveStream';
import type { OmegaSystemState, SubsystemKey } from './types';

export const SUBSYSTEM_ENTERPRISE_MODULE_IDS: Record<SubsystemKey, string[]> = {
  fleet: ['google_space_fleet_command_pso_contract'],
  missions: ['exo_missions_command'],
  biosphere: ['exo_botany_biodome'],
};

export type AriaWorkspaceTab =
  | 'cockpit'
  | 'omega1_bridge'
  | 'bioware_galaxy'
  | 'blueprint'
  | 'space_fleet'
  | 'remote_link'
  | 'render_engine'
  | 'linux_ai'
  | 'modules'
  | 'solar_vpn'
  | 'biosphere'
  | 'terminal';

export interface AriaUiAction {
  type: 'navigate_tab' | 'click_ui_id' | 'open_modal';
  tab?: AriaWorkspaceTab;
  targetUiId: string;
  modal?: 'zenith_audit' | 'omni_palette';
  label: string;
}

export type AriaCommandKind =
  | 'navigate_ui'
  | 'mcp_call'
  | 'matematyka97_solve'
  | 'core_evolve'
  | 'fleet_boost'
  | 'github_pull'
  | 'aria_status'
  | 'aria_subagent_toggle'
  | 'project_inspect'
  | 'midjourney_deploy_and_test'
  | 'midjourney_imagine'
  | 'google_pso_spacetime_2026_config'
  | 'linux_jedi_gui_spacetime_rebuild'
  | 'vm_live_screen_mission'
  | 'google_timeline_fleet_mission'
  | 'spacetime_film_fleet_mission'
  | 'github_linux_jedi_bidirectional_config'
  | 'github_repo_scaffold'
  | 'github_folder_create'
  | 'chat_system_sync'
  | 'aria_background_toggle'
  | 'aria_proactive_toggle'
  | 'aria_subsystem_manage'
  | 'ai_studio_gemini';

export interface ParsedAriaCommand {
  kind: AriaCommandKind;
  raw: string;
  uiAction?: AriaUiAction;
  mcpToolName?: string;
  mcpArgs?: Record<string, unknown>;
  equation?: string;
  shipId?: string;
  inputSeed?: string;
  imagePrompt?: string;
  alsoSyncSystem?: boolean;
  subagentEnabled?: boolean;
  targetSubagent?: 'linux_jedi' | 'aria' | 'active';
  backgroundEnabled?: boolean;
  proactiveEnabled?: boolean;
  subsystemOperation?: 'purge' | 'restore' | 'clear_biodomes_outposts';
  subsystemTargets?: SubsystemKey[];
  explicitSubagentPrefix?: boolean;
  repoName?: string;
  folderName?: string;
  repoPrivate?: boolean;
}

const TAB_ALIASES: Array<{
  patterns: RegExp;
  tab: AriaWorkspaceTab;
  label: string;
}> = [
  { patterns: /(?:^|[\s,.:;])(omega[_\-\s]?1|ssh|mcp|mostek\s+hybrydowy)(?=$|[\s,.:;!?+])/i, tab: 'omega1_bridge', label: '3. omega_1 SSH+MCP' },
  { patterns: /(?:^|[\s,.:;])(flota|flot[ęey]|statki|fleet|okr[ęe]ty)(?=$|[\s,.:;!?])/i, tab: 'space_fleet', label: '2. Flota' },
  { patterns: /(?:^|[\s,.:;])(mostek|kokpit|cockpit|overview|pulpit\s+g[łl][óo]wny|start)(?=$|[\s,.:;!?])/i, tab: 'cockpit', label: '1. Mostek' },
  { patterns: /(?:^|[\s,.:;])(modu[łl]y|modu[łl][óo]w|modules|skarbiec|vault|40\s+modu[łl])/i, tab: 'modules', label: '4. Moduły & AI' },
  { patterns: /(?:^|[\s,.:;])(uk[łl]ad|solar|vpn|citadel|sojusz|sektory)/i, tab: 'solar_vpn', label: '5. Układ & VPN' },
  { patterns: /(?:^|[\s,.:;])(blueprint|zale[żz]no[śs]ci|dag)(?=$|[\s,.:;!?])/i, tab: 'blueprint', label: '6. Blueprint' },
  { patterns: /(?:^|[\s,.:;])(linux|vm|debian|ubuntu)(?=$|[\s,.:;!?])/i, tab: 'linux_ai', label: '7. Linux AI' },
  { patterns: /(?:^|[\s,.:;])(galaktyk|bioware|galaxy)/i, tab: 'bioware_galaxy', label: '8. Galaktyka' },
  { patterns: /(?:^|[\s,.:;])(zdalny\s+pulpit|remote|rdp|vnc)/i, tab: 'remote_link', label: '9. Zdalny Pulpit' },
  { patterns: /(?:^|[\s,.:;])(render|grafik[aei]|obrazy)/i, tab: 'render_engine', label: '10. Render Engine' },
  { patterns: /(?:^|[\s,.:;])(biosfer|biokopu[łl]|botanik|misje)/i, tab: 'biosphere', label: '11. Biosfera' },
  { patterns: /(?:^|[\s,.:;])(terminal|konsol|shell|root\s+terminal)/i, tab: 'terminal', label: '12. Root & Terminal' },
];

export function resolveAriaTabFromText(text: string): { tab: AriaWorkspaceTab; label: string } | null {
  for (const entry of TAB_ALIASES) {
    if (entry.patterns.test(text)) {
      return { tab: entry.tab, label: entry.label };
    }
  }
  return null;
}

export function parseAriaSubagentToggleIntent(rawInput: string): boolean | null {
  const raw = (rawInput || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();

  if (/^\/(?:aria|subagent|jedi|linux_jedi)\s+(?:start|on|enable|uruchom|aktywuj|pod[łl][ąa]cz)$/i.test(low)) {
    return true;
  }
  if (/^\/(?:aria|subagent|jedi|linux_jedi)\s+(?:stop|off|disable|zatrzymaj|wy[łl][ąa]cz|wstrzymaj|od[łl][ąa]cz)$/i.test(low)) {
    return false;
  }

  const mentionsSubagent =
    /(?:subagent\w*\s+(?:ari|system|linux[_\-\s]?jedi|jedi)|(?:ari[aęey]|linux[_\-\s]?jedi)\s+subagent|subagent\w*\s+do\s+przetwarzania\s+polece[ńn]|przetwarzani\w*\s+polece[ńn]\s+.*(?:ari|linux[_\-\s]?jedi|aistudio))/i.test(
      low
    );
  if (!mentionsSubagent) return null;

  if (/\b(?:wy[łl][ąa]cz|zatrzymaj|wstrzymaj|dezaktywuj|od[łl][ąa]cz|stop|disable|off)\b/i.test(low)) {
    return false;
  }
  if (/\b(?:uruchom|w[łl][ąa]cz|aktywuj|odpal|pod[łl][ąa]cz|po[łl][ąa]cz|start|enable|on)\b/i.test(low)) {
    return true;
  }
  return null;
}

export function unwrapAriaSubagentPrefix(rawInput: string): { text: string; hasPrefix: boolean } {
  const raw = (rawInput || '').trim();
  const match = raw.match(
    /^(?:\/aria\s+|\/subagent\s+|\/jedi\s+|\/linux_jedi\s+|subagent\s*:\s*|aria\s*:\s*|linux_jedi\s*:\s*|jedi\s*:\s*)(.+)$/i
  );
  if (match && match[1].trim()) {
    return { text: match[1].trim(), hasPrefix: true };
  }
  return { text: raw, hasPrefix: false };
}

export function parseAriaSubagentTarget(rawInput: string): 'linux_jedi' | 'aria' | 'active' {
  const low = (rawInput || '').toLowerCase();
  if (/(?:linux[_\-\s]?jedi|system\s+linux|\/jedi\b|jedi\s*[:\s])/i.test(low)) {
    return 'linux_jedi';
  }
  if (/(?:subagent\w*\s+ari|ari[aęey]\s+subagent|\/aria\b|\baria\b)/i.test(low)) {
    return 'aria';
  }
  return 'active';
}

/**
 * Deterministic pre-router for the System Linux_Jedi AI Subagent command pipeline.
 * Explicit operational directives (UI clicks, MCP tools, Matematyka_97 equations,
 * core evolution, fleet boosts, GitHub pull, subagent lifecycle, project diagnostics)
 * execute immediately with 0 hallucination, while open-ended commands flow into
 * AI Studio Gemini (@google/genai) with live function-calling tools + NLRCI-v1 attached.
 */
export function parseAriaSubagentCommand(rawInput: string): ParsedAriaCommand {
  const trimmed = rawInput.trim();

  // 0. Explicit subagent start/stop lifecycle command
  const subagentToggle = parseAriaSubagentToggleIntent(trimmed);
  if (typeof subagentToggle === 'boolean') {
    const targetSubagent = parseAriaSubagentTarget(trimmed);
    const displayLabel =
      targetSubagent === 'aria' ? 'Aria AI' : 'System Linux_JEDI AI';
    return {
      kind: 'aria_subagent_toggle',
      raw: trimmed,
      subagentEnabled: subagentToggle,
      targetSubagent,
      explicitSubagentPrefix: true,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'aria-subagent-deck',
        label: subagentToggle
          ? `Subagent ${displayLabel}: AKTYWNY`
          : `Subagent ${displayLabel}: WSTRZYMANY`,
      },
    };
  }

  const unwrapped = unwrapAriaSubagentPrefix(trimmed);
  const inner = parseAriaSubagentCommandInner(unwrapped.text);
  return unwrapped.hasPrefix ? { ...inner, explicitSubagentPrefix: true } : inner;
}

function parseAriaSubagentCommandInner(raw: string): ParsedAriaCommand {
  const lower = raw.toLowerCase();

  // 1. Explicit MCP tool invocation: `mcp: omega1_telemetry {...}` or `omega1: ...`
  const mcpMatch = raw.match(/^(?:aria\s+)?mcp\s*:\s*([a-z0-9_]+)(?:\s+(\{[\s\S]*\}))?$/i);
  if (mcpMatch) {
    let parsedArgs: Record<string, unknown> = {};
    if (mcpMatch[2]) {
      try {
        const obj = JSON.parse(mcpMatch[2]);
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          parsedArgs = obj as Record<string, unknown>;
        }
      } catch {
        parsedArgs = {};
      }
    }
    return {
      kind: 'mcp_call',
      raw,
      mcpToolName: mcpMatch[1],
      mcpArgs: parsedArgs,
      uiAction: {
        type: 'navigate_tab',
        tab: 'omega1_bridge',
        targetUiId: `mcp-tool-${mcpMatch[1]}`,
        label: `MCP ${mcpMatch[1]}`,
      },
    };
  }

  const omega1Match = raw.match(/^omega[_\-]?1\s*:\s*(.+)$/i);
  if (omega1Match) {
    const subCmd = omega1Match[1].trim();
    const isTelemetry = /^(status|telemetr|info|ping)/i.test(subCmd);
    return {
      kind: 'mcp_call',
      raw,
      mcpToolName: isTelemetry ? 'omega1_telemetry' : 'omega1_exec',
      mcpArgs: isTelemetry ? { persist: true } : { command: subCmd },
      uiAction: {
        type: 'navigate_tab',
        tab: 'omega1_bridge',
        targetUiId: isTelemetry ? 'mcp-tool-omega1_telemetry' : 'mcp-tool-omega1_exec',
        label: `omega_1: ${subCmd.slice(0, 28)}`,
      },
    };
  }

  // 2. Explicit UI Click / Navigation commands (`kliknij ...`, `otwórz ...`, `przełącz na ...`)
  if (/^(?:aria[,:\s]+)?(?:kliknij|otw[óo]rz|prze[łl][ąa]cz(?:\s+na)?|id[źz]\s+do|poka[żz]\s+zak[łl]adk[ęe])(?=$|\s)/i.test(raw)) {
    if (/(audyt\s+ux|zenith\s+ux|aetheria)/i.test(raw)) {
      return {
        kind: 'navigate_ui',
        raw,
        uiAction: {
          type: 'open_modal',
          modal: 'zenith_audit',
          targetUiId: 'rail-zenith-audit',
          label: 'Audyt UX: Aetheria Zenith',
        },
      };
    }
    if (/(palet[ęea]|ctrl\+k|omni)/i.test(raw)) {
      return {
        kind: 'navigate_ui',
        raw,
        uiAction: {
          type: 'open_modal',
          modal: 'omni_palette',
          targetUiId: 'btn-omni-palette',
          label: 'Paleta Poleceń Ctrl+K',
        },
      };
    }
    const resolved = resolveAriaTabFromText(raw);
    if (resolved) {
      return {
        kind: 'navigate_ui',
        raw,
        uiAction: {
          type: 'navigate_tab',
          tab: resolved.tab,
          targetUiId: `nav-${resolved.tab}`,
          label: resolved.label,
        },
      };
    }
  }

  // 3. Matematyka_97 equation solving (`rozwiąż 3*x + 7 = 28`, `matematyka_97: ...`)
  const eqMatch =
    raw.match(/^(?:aria[,:\s]+)?(?:matematyka[_\s-]?97\s*[:\-]?\s*|rozwi[ąa][żz]\s+(?:r[óo]wnanie\s+)?|policz\s+r[óo]wnanie\s+)(.+)$/i);
  if (eqMatch && /[0-9x]/i.test(eqMatch[1])) {
    const cleanedEq = eqMatch[1]
      .replace(/\s+w\s+matematyka[_\s-]?97\.?$/i, '')
      .trim();
    if (cleanedEq.length >= 3) {
      return {
        kind: 'matematyka97_solve',
        raw,
        equation: cleanedEq,
        uiAction: {
          type: 'navigate_tab',
          tab: 'cockpit',
          targetUiId: 'matematyka97-solve-btn',
          label: `Matematyka_97: ${cleanedEq.slice(0, 24)}`,
        },
      };
    }
  }

  // 4. Core evolution command
  if (/^(?:aria[,:\s]+)?(?:ewoluuj|uruchom\s+ewolucj[ęe])\s+(?:rdze[ńn]|algorytm)/i.test(raw)) {
    return {
      kind: 'core_evolve',
      raw,
      inputSeed: raw,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'btn-evolve-core',
        label: 'Ewolucja Rdzenia',
      },
    };
  }

  // 5. Fleet boost command (`wzmocnij OMEGA-1`, `boost OMEGA-2`)
  const boostMatch = raw.match(/^(?:aria[,:\s]+)?(?:wzmocnij|boost|do[łl]aduj\s+reaktor)\s+(omega[-_\s]?\d+|star[-_\s]?1|svl[-_\s]?\d+)/i);
  if (boostMatch) {
    const normalizedShip = boostMatch[1].toUpperCase().replace(/[_\s]+/g, '-');
    return {
      kind: 'fleet_boost',
      raw,
      shipId: normalizedShip,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: `radar-boost-${normalizedShip}`,
        label: `Boost ${normalizedShip}`,
      },
    };
  }

  // 6a-sync-priority. Explicit chat system synchronization (e.g. "Synchronizuj system z czatu były wprowadzane zmiany np. Live transsmision z vm" or "Synchronizuj wprowadzałem zmiany przez czat w module flota")
  // must NEVER be hijacked by VM live screen or spacetime film mission matchers when not targeting GitHub/Midjourney-deploy.
  const mentionsMidjourneyPre = /\b(?:midjourney|midjourny|mid\s+journey)\b/i.test(lower);
  const mentionsChatSystemSync =
    /(?:synchronizuj\s+system(?:\s+(?:z\s+poziomu\s+czatu|z\s+czatu))?|zsynchronizuj\s+system(?:\s+(?:z\s+poziomu\s+czatu|z\s+czatu))?|synchronizacja\s+systemu(?:\s+(?:z\s+poziomu\s+czatu|z\s+czatu))?|synchronizuj\s+(?:z\s+poziomu\s+czatu|z\s+czatu)|(?:wprowadza[łl](?:e|a)?m|wprowadzi[łl](?:e|a)?m|wprowadzili[śs]my|by[łl]y\s+(?:wprowadzan|wdra[żz]an|robion)\w*)\s+zmiany(?:\s+(?:przez|na|w|z)\s+czat\w*)?|\bsynchronizuj\b.*\b(?:przez|z)\s+czat\w*|\bsynchronizuj\b.*\bmodu[łl]\w*\s+flot\w*)/i.test(
      lower
    ) || /^(?:aria[,:\s]+)?(?:\/sync|\/synchronizuj|synchronizuj(?:\s+wszystko|\s+czat)?)$/i.test(lower);

  if (mentionsChatSystemSync && !/github|gitchub|git\s*hub/i.test(lower) && !mentionsMidjourneyPre) {
    const targetsFleetTab = /\bmodu[łl]\w*\s+flot|\bflot[aęey]\b/i.test(lower);
    return {
      kind: 'chat_system_sync',
      raw,
      uiAction: targetsFleetTab
        ? {
            type: 'navigate_tab',
            tab: 'space_fleet',
            targetUiId: 'nav-space_fleet',
            label: 'Synchronizacja Modułu Flota (214+ Wykrywanych Okrętów)',
          }
        : {
            type: 'click_ui_id',
            targetUiId: 'btn-topbar-sync',
            label: 'Synchronizacja Systemu z Poziomu Czatu',
          },
    };
  }

  // 6a-live-vm. Live VM Screen Transmission Mission (noVNC + WebSocket RFB bridge for vm://linux_jedi@OMEGA-1)
  if (isVmLiveScreenMissionPrompt(raw)) {
    return {
      kind: 'vm_live_screen_mission',
      raw,
      alsoSyncSystem: true,
      uiAction: {
        type: 'navigate_tab',
        tab: 'remote_link',
        targetUiId: 'vm-live-screen-viewport',
        label: 'Live Ekran VM Omega_1 (noVNC · WSS)',
      },
    };
  }

  // 6a-google-timeline. Google Public Repository in Optimal Timeline + Earth Fleet Command + Omega_1 Import & Launch
  if (isGoogleTimelineFleetMissionPrompt(raw)) {
    return {
      kind: 'google_timeline_fleet_mission',
      raw,
      alsoSyncSystem: true,
      uiAction: {
        type: 'navigate_tab',
        tab: 'space_fleet',
        targetUiId: 'nav-space_fleet',
        label: 'Centrum Sterowania Ziemską Flotą (Google Timeline Alpha-9 · Omega_1)',
      },
    };
  }

  // 6a-pre. Spacetime Film Cover + Earth Fleet + Omega_1 Linux + Public GitHub + AI Studio Import & Launch Mission
  if (isSpacetimeFilmFleetMissionPrompt(raw)) {
    const explicitRepoMatch = raw.match(/(?:o\s+nazwie|repozytor\w*)\s+["'`]?([A-Za-z0-9._-]{3,80})["'`]?/i);
    const ignoredNames = new Set(['na', 'w', 'github', 'githubie', 'publicznym', 'wystawia']);
    const repoCandidate = explicitRepoMatch?.[1]?.trim() || '';
    const repoName =
      repoCandidate && !ignoredNames.has(repoCandidate.toLowerCase()) ? repoCandidate : undefined;
    return {
      kind: 'spacetime_film_fleet_mission',
      raw,
      repoName,
      alsoSyncSystem: true,
      imagePrompt:
        'Midjourney v7.0 Ultra Photoreal 8K — Chronicles of Omega_1 Film Keyframe: Pancernik Omega_1 nad Ziemią, 214 okrętów Floty Ziemskiej i tarcza orbitalna 960 GHz',
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'aria-subagent-deck',
        label: 'Chronicles of Omega_1: Flota Ziemska + Omega_1 Linux + Pakiet GitHub + AI Studio LIVE',
      },
    };
  }

  // 6a-0. Direct GitHub repository creation (+ optional folder scaffold) from chat
  const wantsCreateRepo =
    /(?:^|[\s,.:;!?()[\]"'])(?:utw[óo]rz|stw[óo]rz|stworz|za[łl][óo][żz]|zr[óo]b|utworz|create|new)(?=$|[\s,.:;!?()[\]"'])/i.test(
      lower
    ) &&
    /(?:repozytor\w*|\brepo\b)/i.test(lower) &&
    !/(?:skonfiguruj\s+(?:github|gitchub)|synchronizacj\w*\s+obustronn)/i.test(lower);

  if (wantsCreateRepo) {
    const reservedStopWords = new Set([
      'na',
      'w',
      'we',
      'z',
      'ze',
      'do',
      'i',
      'oraz',
      'o',
      'dla',
      'nowe',
      'publiczne',
      'prywatne',
      'github',
      'githubie',
      'gitchub',
      'gitchubie',
      'rush47',
      'koncie',
      'konto',
      'wyslij',
      'wyślij',
      'podaj',
      'daj',
      'mi',
      'link',
      'zrob',
      'zrób',
      'tam',
      'folder',
      'katalog',
    ]);

    const explicitRepoMatch =
      raw.match(/(?:o\s+nazwie|nazwij(?:\s+je)?|nazwa\s*[:=]?\s*)["'`]?([A-Za-z0-9._-]{2,80})["'`]?/i) ||
      raw.match(/(?:repozytor\w*|\brepo\b)\s+["'`]?([A-Za-z0-9._-]{2,80})["'`]?/i);
    const candidateRepo = explicitRepoMatch?.[1]?.trim() || '';
    const repoName =
      candidateRepo && !reservedStopWords.has(candidateRepo.toLowerCase()) ? candidateRepo : undefined;

    const folderMatch = raw.match(/(?:folder|katalog)\s+["'`]?([A-Za-z0-9._/-]{1,80})["'`]?/i);
    const candidateFolder = folderMatch?.[1]?.trim().replace(/^\/+|\/+$/g, '') || '';
    const folderName =
      candidateFolder && !reservedStopWords.has(candidateFolder.toLowerCase()) ? candidateFolder : undefined;

    const repoPrivate = /\b(?:prywatn\w*|private)\b/i.test(lower);

    return {
      kind: 'github_repo_scaffold',
      raw,
      repoName,
      folderName,
      repoPrivate,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'rail-github-pull',
        label: `GitHub: Utwórz repozytorium${repoName ? ` ${repoName}` : ''}${folderName ? ` + folder ${folderName}/` : ''}`,
      },
    };
  }

  // 6a-0b. Direct GitHub folder creation inside active/specified repository (`dodaj folder test`, `utwórz katalog docs w Linux_Jedi`)
  const wantsCreateFolder =
    /(?:^|[\s,.:;!?()[\]"'])(?:dodaj|utw[óo]rz|utworz|stw[óo]rz|stworz|zr[óo]b|zrob|za[łl][óo][żz]|create)(?=$|[\s,.:;!?()[\]"'])/i.test(
      lower
    ) &&
    /\b(?:folder|katalog)\b/i.test(lower) &&
    !/(?:repozytor\w*|\brepo\b)/i.test(lower);

  if (wantsCreateFolder) {
    const folderMatch = raw.match(/\b(?:folder|katalog)\s+["'`]?([A-Za-z0-9._/-]{1,80})["'`]?/i);
    const stopWords = new Set(['na', 'w', 'we', 'do', 'i', 'dla', 'proszę', 'prosze', 'teraz', 'tam', 'github', 'githubie']);
    const rawFolder = folderMatch?.[1]?.trim().replace(/^\/+|\/+$/g, '') || '';
    const folderName = rawFolder && !stopWords.has(rawFolder.toLowerCase()) ? rawFolder : 'test';
    const repoMatch = raw.match(/\b(?:w|do|na)\s+(?:repozytorium\s+|repo\s+)?([A-Za-z0-9._-]+\/[A-Za-z0-9._-]+|Linux_Jedi|SVL_Core|Svl_core)\b/i);
    const repoName = repoMatch?.[1]?.trim();

    return {
      kind: 'github_folder_create',
      raw,
      repoName,
      folderName,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'linux-jedi-github-live-explorer',
        label: `GitHub: Utwórz folder ${folderName}/`,
      },
    };
  }

  // 6a. GitHub / Gitchub reconfiguration from scratch & bidirectional sync with Rush47/Linux_Jedi + Secrets Vault
  const mentionsGitHubVariant = /(?:github|gitchub|git\s*hub)/i.test(lower);
  const mentionsLinuxJediGitHubConfig =
    mentionsGitHubVariant &&
    (/(?:linux[_\s-]?jedi|obustronn|od\s+nowa|skonfiguruj|secrets|token|dost[ęe]pne\s+dla\s+ai)/i.test(lower) ||
      /\b(?:gh[pousr]_[a-z0-9_]{16,}|github_pat_[a-z0-9_]{16,})\b/i.test(lower));

  if (mentionsLinuxJediGitHubConfig) {
    return {
      kind: 'github_linux_jedi_bidirectional_config',
      raw,
      alsoSyncSystem: true,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'rail-github-pull',
        label: 'GitHub Rush47/Linux_Jedi: Konfiguracja Obustronna (Pull ⇄ Push) + Secrets Vault + Narzędzia AI na Czacie',
      },
    };
  }

  // 6. GitHub main sync command
  if (/^(?:aria[,:\s]+)?(?:pobierz|pull|sync(?:hronizuj)?)\s+(?:z\s+)?(?:github|gitchub)/i.test(raw)) {
    return {
      kind: 'github_pull',
      raw,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'rail-github-pull',
        label: 'GitHub Pull (Rush47/Linux_Jedi@main)',
      },
    };
  }

  // 7. Subagent status command
  if (
    /^(?:\/aria|\/subagent|\/jedi|\/linux_jedi|status\s+(?:aria|jedi|linux[_\-\s]?jedi|system\s+linux[_\-\s]?jedi(?:\s+ai)?)|subagent\s+(?:aria|linux[_\-\s]?jedi|system\s+linux[_\-\s]?jedi)|aria\s+status|linux[_\-\s]?jedi\s+status|status\s+subagenta(?:\s+(?:aria|system\s+linux[_\-\s]?jedi(?:\s+ai)?|linux[_\-\s]?jedi))?)$/i.test(
      lower
    )
  ) {
    const isAriaExplicit = /\baria\b/i.test(lower);
    return {
      kind: 'aria_status',
      raw,
      targetSubagent: isAriaExplicit ? 'aria' : 'active',
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'aria-subagent-deck',
        label: isAriaExplicit ? 'Status Subagenta Aria AI' : 'Status Subagenta System Linux_JEDI AI',
      },
    };
  }

  // 7b. Project health & AI Studio workspace inspection command
  if (
    /^(?:aria[,:\s]+)?(?:sprawd[źz]\s+projekt|status\s+projektu|diagnostyka\s+projektu|raport\s+projektu|projekt\s+status|\/projekt)$/i.test(
      lower
    )
  ) {
    return {
      kind: 'project_inspect',
      raw,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'aria-subagent-deck',
        label: 'Diagnostyka Projektu AI Studio',
      },
    };
  }

  // 7b-2. Full Linux_Jedi GUI & Design Rebuild + Log/DB Needs Inspection + Interactive AI Chat 2.0 + Remote Desktop GUI + Open-Budget Spacetime Transmission
  const mentionsLinuxJediGuiRebuild =
    (/linux[_\s-]?jedi/i.test(lower) &&
      /(?:ca[łl]e\s+gui|gui\s+i\s+design|design\s+od\s+pocz[ąa]tku|zdalny\s+pulpit\s+gui|interaktywny\s+czat|czasoprzestrzeni|transmisj)/i.test(
        lower
      )) ||
    (/(?:ca[łl]e\s+gui|gui\s+i\s+design)/i.test(lower) &&
      /(?:zdalny\s+pulpit|interaktywny\s+czat|w\s+logach\s+i\s+bazie)/i.test(lower));

  if (mentionsLinuxJediGuiRebuild) {
    return {
      kind: 'linux_jedi_gui_spacetime_rebuild',
      raw,
      alsoSyncSystem: true,
      imagePrompt:
        'Midjourney v7.0 Ultra Photoreal 8K — Mostek Dowodzenia Linux_Jedi & Omega_1 z hologramem Ziemi, Zdalnym Pulpitem GUI Wayland Ring-0 i konsolami AI w 8K',
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'linux-jedi-remote-desktop-gui',
        label: 'Linux_Jedi v13.0 GUI Rebuild + AI Chat 2.0 + Zdalny Pulpit GUI (Transmisja Czasoprzestrzenna)',
      },
    };
  }

  // 7c. Google PSO Implementation Service & Full AI Studio Configuration for PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026
  const mentionsSpacetimeFleet2026Pso =
    /project-omega-ultimate-spacetime-fleet-2026/i.test(lower) ||
    (/(?:zakup|kup|wdro[żz]|zaimplementuj|skonfiguruj)/i.test(lower) &&
      /(?:us[łl]ug\w*|google|pso)/i.test(lower) &&
      /(?:implementacj|konfiguracj\w*\s+w\s+ai\s*studio|spacetime-fleet)/i.test(lower));

  if (mentionsSpacetimeFleet2026Pso) {
    return {
      kind: 'google_pso_spacetime_2026_config',
      raw,
      alsoSyncSystem: true,
      imagePrompt:
        'Midjourney v7.0 Ultra Photoreal 8K — Flota Omega_1 & SVL-640 (PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026) nad świetlistą metropolią orbitalną Ziemi',
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'aria-subagent-deck',
        label: 'Google PSO: PROJECT-OMEGA-ULTIMATE-SPACETIME-FLEET-2026 · Pełna Konfiguracja AI Studio',
      },
    };
  }

  // 7c-2. Midjourney Purchase, Implementation, Repair, API Key & Live Chat Test mission
  const mentionsMidjourney = mentionsMidjourneyPre;
  const mentionsMidjourneyDeployOrPurchase =
    mentionsMidjourney &&
    /(?:zakup|kup|zaimplementuj|wdro[żz]|zainstaluj|najlepsz\w*\s+wersj|jak\s+najd[łl]u[żz]ej|licencj|mega\s+plan|napraw|klucz|api|token|przetestuj\s+czy\s+dzia[łl]a)/i.test(
      lower
    );

  if (mentionsMidjourneyDeployOrPurchase) {
    const shouldSync = mentionsChatSystemSync || /\b(?:napraw|klucz|api)\b/i.test(lower);
    return {
      kind: 'midjourney_deploy_and_test',
      raw,
      alsoSyncSystem: shouldSync,
      imagePrompt:
        'Midjourney v7.0 Ultra Photoreal 8K — Flota Omega_1 & SVL-640 nad świetlistą metropolią orbitalną Ziemi w 8K Stealth Mode',
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'aria-subagent-deck',
        label: shouldSync
          ? 'Midjourney v7 Ultra (10 Lat · API Key) + Live Test 8K + Sync Systemu'
          : 'Midjourney v7 Ultra (10 Lat / 3650d · Klucz API + Naprawa Photoreal 8K)',
      },
    };
  }

  // 7d. Direct Midjourney image generation in chat (`/imagine <prompt>`, `midjourney: <prompt>`, `wklej coś przez midjourney`, `wygeneruj w midjourney ...`)
  const imaginePrefixMatch = raw.match(
    /^(?:aria[,:\s]+)?(?:\/imagine(?:\s+prompt\s*:?)?\s+|midjourn(?:ey|y)\s*[:\-]\s*|mj\s*[:\-]\s*|(?:wygeneruj|renderuj|wklej|zr[óo]b|stworz|stw[óo]rz|poka[żz]|narysuj)\s+(?:co[śs]\s+)?(?:w|przez|z|na)\s+midjourn(?:ey|y)(?:\s+prosz[ęe])?\s*[:\-]?\s*|przetestuj\s+midjourn(?:ey|y)(?:\s*[:\-])?\s*)(.*)$/i
  );
  if (imaginePrefixMatch || mentionsMidjourney) {
    const rawExtracted = imaginePrefixMatch
      ? imaginePrefixMatch[1].trim()
      : raw
          .replace(/\b(?:aria|wklej|wygeneruj|renderuj|zr[óo]b|poka[żz]|co[śs]|przez|w|z|na|midjourney|midjourny|prosz[ęe])\b/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
    const isGenericFiller = !rawExtracted || /^(?:co[śs]|prosz[ęe]|obraz|grafik[ęea]|test|teraz|\.)+$/i.test(rawExtracted);
    const cleanPrompt = isGenericFiller
      ? 'Flota Omega_1 & SVL-640 nad świetlistą metropolią orbitalną Ziemi w 8K Midjourney v7 Ultra'
      : rawExtracted;
    return {
      kind: 'midjourney_imagine',
      raw,
      imagePrompt: cleanPrompt,
      alsoSyncSystem: mentionsChatSystemSync,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'aria-subagent-deck',
        label: `Midjourney v7 Ultra 8K: ${cleanPrompt.slice(0, 28)}`,
      },
    };
  }

  // 7e. Synchronize system from chat command
  if (mentionsChatSystemSync && !/github/i.test(lower)) {
    return {
      kind: 'chat_system_sync',
      raw,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'btn-topbar-sync',
        label: 'Synchronizacja Systemu z Poziomu Czatu',
      },
    };
  }

  // 8. Automatic background operation toggle for Aria
  const bgToggle = parseAriaBackgroundIntentFromText(raw);
  if (typeof bgToggle === 'boolean') {
    return {
      kind: 'aria_background_toggle',
      raw,
      backgroundEnabled: bgToggle,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'btn-toggle-aria-background',
        label: bgToggle ? 'Tło Aria Auto: WŁ' : 'Tło Aria Auto: WYŁ',
      },
    };
  }

  // 8b. Autonomous proactive chat toggle for Aria
  const proactiveToggle = parseAriaProactiveChatIntentFromText(raw);
  if (typeof proactiveToggle === 'boolean') {
    return {
      kind: 'aria_proactive_toggle',
      raw,
      proactiveEnabled: proactiveToggle,
      uiAction: {
        type: 'click_ui_id',
        targetUiId: 'btn-toggle-aria-proactive',
        label: proactiveToggle ? 'Czat Auto Arii: WŁ' : 'Czat Auto Arii: WYŁ',
      },
    };
  }

  // 8c. Subsystem lifecycle (purge / restore Flota, Misje, Biosfera)
  const subsystemIntent = parseAriaSubsystemIntentFromText(raw);
  if (subsystemIntent) {
    return {
      kind: 'aria_subsystem_manage',
      raw,
      subsystemOperation: subsystemIntent.operation,
      subsystemTargets: subsystemIntent.targets,
      uiAction: {
        type: 'navigate_tab',
        tab: 'cockpit',
        targetUiId: 'nav-cockpit',
        label:
          subsystemIntent.operation === 'restore'
            ? `Przywrócono: ${subsystemIntent.targets.join(', ')}`
            : `Usunięto moduły: ${subsystemIntent.targets.join(', ')}`,
      },
    };
  }

  // 9. Default: route to live AI Studio Gemini (@google/genai) with Aria's persona & function calling
  return {
    kind: 'ai_studio_gemini',
    raw,
  };
}

export function parseAriaBackgroundIntentFromText(rawInput: string): boolean | null {
  const raw = (rawInput || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  const mentionsBg =
    /(?:dzia[łl]anie\s+w\s+tle|automatyczn\w*\s+(?:dzia[łl]anie|w\s+tle|praca)|w\s+tle\s+automatycz|daemon\s+(?:aria|w\s+tle)|autonomi[aeę]\s+w\s+tle|background\s+autonom)/i.test(
      low
    );
  const mentionsAriaOrGeneric = /\b(?:aria|arii|ai)\b/i.test(low) || !/\b(?:jyn|ultima|klucz)\b/i.test(low);
  if (!mentionsBg || !mentionsAriaOrGeneric) return null;

  // Exclude add-ai phrases that only happen to mention background autonomy while creating a brand new AI agent
  if (/\b(?:dodaj|utw[óo]rz|stworz|stw[óo]rz|nowe\s+ai)\b/i.test(low) && !/\b(?:aria|arii)\b/i.test(low)) {
    return null;
  }

  if (/\b(?:wy[łl][ąa]cz|wstrzymaj|zatrzymaj|dezaktywuj|disable|stop|off)\b/i.test(low)) {
    return false;
  }
  if (/\b(?:w[łl][ąa]cz|uruchom|aktywuj|odpal|enable|start|on)\b/i.test(low)) {
    return true;
  }
  return null;
}

export interface ParsedAriaSubsystemIntent {
  operation: 'purge' | 'restore' | 'clear_biodomes_outposts';
  targets: SubsystemKey[];
}

export function parseAriaProactiveChatIntentFromText(rawInput: string): boolean | null {
  const raw = (rawInput || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();

  // Disable spontaneous proactive chat by Aria
  if (
    /(?:^|[\s,.:;!?()[\]"'])(?:wy[łl][ąa]cz|wstrzymaj|zatrzymaj|dezaktywuj|przesta[ńn]|nie\s+pisz)(?=$|[\s,.:;!?()[\]"'])/i.test(low) &&
    /(?:czat\w*\s+autonom|proaktywn|samoczynn|z\s+w[łl]asnej\s+inicjatyw|pisa[ćc]\s+(?:sama|kiedy\s+chcesz|co\s+chcesz)|pisanie\s+arii|aria\s+pisz)/i.test(
      low
    )
  ) {
    return false;
  }

  // Enable spontaneous proactive chat by Aria
  const mentionsChatInitiative =
    /(?:aby[śs]\s+mog[łl]a\s+(?:zawsze\s+)?do\s+mnie\s+napisa[ćc]|napisa[ćc]\s+to\s+co\s+chcesz\s+i\s+kiedy\s+chcesz|pisz\s+(?:do\s+mnie\s+)?(?:kiedy\s+chcesz|co\s+chcesz|sama\s+z\s+siebie)|nie\s+tylko\s+[żz]ebym\s+ja\s+pisa[łl]|czat\s+autonomiczny|proaktywn\w*\s+czat|odzywaj\s+si[ęe]\s+sama)/i.test(
      low
    );

  if (mentionsChatInitiative) {
    return true;
  }

  if (
    /(?:^|[\s,.:;!?()[\]"'])(?:w[łl][ąa]cz|uruchom|aktywuj|odpal)(?=$|[\s,.:;!?()[\]"'])/i.test(low) &&
    /(?:czat\w*\s+(?:arii|autonom|obustron)|proaktywn|autonomiczn\w*\s+(?:wiadomo[śs]ci|czat|pisani))/i.test(low)
  ) {
    return true;
  }

  return null;
}

export function parseAriaSubsystemIntentFromText(rawInput: string): ParsedAriaSubsystemIntent | null {
  const raw = (rawInput || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();

  // Never hijack GitHub, repo, folder, file, branch, commit, code, script, or AI-creation requests
  if (
    /(?:repozytor|\brepo\b|github|gitchub|rush47|mmitek|folder|katalog|plik|branch|ga[łl][ąa][źz]|commit|pull\s+request|\bpr\b|issue|skrypt|kod|stron[ęey]|aplikacj|agent\w*\s+ai|nowe\s+ai)/i.test(
      low
    )
  ) {
    return null;
  }

  const targets: SubsystemKey[] = [];
  if (/(?:^|[\s,.:;!?()[\]"'])(?:flot[aęey]|statk(?:i|[óo]w)?)(?=$|[\s,.:;!?()[\]"'])/i.test(low)) {
    targets.push('fleet');
  }
  if (/(?:^|[\s,.:;!?()[\]"'])(?:misj[aei]|misje|misji)(?=$|[\s,.:;!?()[\]"'])/i.test(low)) {
    targets.push('missions');
  }
  if (/(?:^|[\s,.:;!?()[\]"'])(?:biosfer[aęey]|biokopu[łl](?:y|[óo]w)?)(?=$|[\s,.:;!?()[\]"'])/i.test(low)) {
    targets.push('biosphere');
  }

  const wantsPurgeVerb =
    /(?:^|[\s,.:;!?()[\]"'])(?:usu[ńn]|wykasuj|wyczy[śs][ćc]|skasuj|zlikwiduj|wyrzu[ćc]|resetuj\s+modu[łl]y|usun[ąa][ćc])(?=$|[\s,.:;!?()[\]"'])/i.test(
      low
    );
  const mentionsModulyOrClear =
    /(?:^|[\s,.:;!?()[\]"'])(?:modu[łl](?:y|[óo]w)?|podsystem(?:y|[óo]w)?|ca[łl]kowicie|wszystk\w*)(?=$|[\s,.:;!?()[\]"'])/i.test(low);

  // Guard: "Usuń wszystko z modułu flota i pokaz mi tam wykrywane okręty jest ich ponad 214..."
  // wants to replace module clutter with a clean detected-ships radar view, NEVER wipe fleetShips to 0.
  if (
    /(?:poka[żz]|wy[śs]wietl|zostaw)/i.test(low) &&
    /(?:wykrywane\s+okr[ęe]ty|wykrywane\s+statki|ponad\s+214|214\s+(?:statk|okr[ęe]t)|telemetri[eę])/i.test(low)
  ) {
    return null;
  }

  // Explicit removal wins over tentative future statements like "Zaraz spróbujemy je stworzyć od nowa"
  if (wantsPurgeVerb && targets.length > 0 && (mentionsModulyOrClear || targets.length >= 2)) {
    return { operation: 'purge', targets };
  }

  // Operator states we have neither biodomes nor outposts currently
  if (
    /(?:biokopu[łl](?:[óo]w|y)?\s+nie\s+mamy|nie\s+mamy\s+(?:ani\s+)?biokopu[łl]|plac[óo]wek\s+(?:te[żz]\s+)?(?:nie\s+mamy|brak)|biokopu[łl]\s+nie\s+mamy\s+i\s+plac[óo]wek)/i.test(
      low
    )
  ) {
    return { operation: 'clear_biodomes_outposts', targets: ['biosphere'] };
  }

  // Restore / recreate from scratch ONLY when explicitly targeting fleet/missions/biosphere OR explicitly restoring subsystems/modules
  const isTentativeFuture = /(?:^|[\s,.:;!?()[\]"'])(?:zaraz|p[óo][źz]niej|spr[óo]bujemy)(?=$|[\s,.:;!?()[\]"'])/i.test(low);
  const wantsRestoreVerb =
    /(?:^|[\s,.:;!?()[\]"'])(?:przywr[óo][ćc]|odtw[óo]rz|reaktywuj|w[łl][ąa]cz\s+ponownie|stw[óo]rz\w*|utw[óo]rz\w*|zbuduj\w*)(?=$|[\s,.:;!?()[\]"'])/i.test(
      low
    );
  const mentionsExplicitSubsystemRebuild =
    /(?:podsystem|modu[łl])/i.test(low) &&
    /(?:przywr[óo][ćc]|odtw[óo]rz|reaktywuj|(?:stw[óo]rz|utw[óo]rz|stworz|utworz)\w*\s+od\s+nowa)/i.test(low);

  if (!wantsPurgeVerb && !isTentativeFuture && wantsRestoreVerb && (targets.length > 0 || mentionsExplicitSubsystemRebuild)) {
    const restoreTargets: SubsystemKey[] =
      targets.length > 0
        ? targets.includes('fleet') && !targets.includes('missions')
          ? [...targets, 'missions']
          : targets
        : ['fleet', 'missions'];
    return { operation: 'restore', targets: restoreTargets };
  }

  return null;
}

export function buildAriaSystemInstruction(state: OmegaSystemState): string {
  const shutdownList = state.omegaCoreCommand?.emergencyShutdownShips || [];
  const onlineShips = state.fleetShips.filter(
    (s) => s.status !== 'DISCONNECTED_ISOLATED' && !shutdownList.includes(s.shipId)
  );
  const isolatedShips = state.fleetShips.filter(
    (s) => s.status === 'DISCONNECTED_ISOLATED' || shutdownList.includes(s.shipId)
  );
  const activeShips = state.fleetShips.map((s) => `${s.shipId} (${s.status})`).join(', ');
  const activeModules = state.modules.filter((m) => m.status === 'ACTIVE').length;
  const activeFleetMissions = (state.fleetMissions || []).filter((m) => m.status === 'ACTIVE').length;
  const totalFleetMissions = (state.fleetMissions || []).length;
  const totalCoreMissions = (state.missions || []).length;
  const coreGen = state.universalCore?.selfEvolvingCore?.generation ?? 1;
  const coreFitness = state.universalCore?.selfEvolvingCore?.activeFitnessScore ?? 85;
  const mathLast = state.universalCore?.matematyka97?.lastSolution;

  const ariaAgent = state.customAiAgents?.find((a) => a.id === 'aria');
  const ariaBgLabel = ariaAgent?.backgroundAutonomy ? 'WŁĄCZONE (automatyczny daemon aktywny)' : 'WYŁĄCZONE (wstrzymane)';
  const ariaProactiveLabel = state.ariaProactiveChatEnabled
    ? 'WŁĄCZONY (Aria może sama inicjować i pisać wiadomości na czat w dowolnej chwili)'
    : 'WYŁĄCZONY (Aria odpowiada na wiadomości Operatora)';

  const removed = state.removedSubsystems;
  const fleetStatusLine = removed?.fleet
    ? '- Moduł FLOTA: CAŁKOWICIE USUNIĘTY przez Operatora (0 statków · 0 MW · 0 placówek — gotowy do stworzenia od nowa na polecenie Operatora).'
    : `- Rzeczywista flota (${state.fleetShips.length} unikalnych statków): ${onlineShips.length}/${state.fleetShips.length} online (${onlineShips.map((s) => s.shipId).join(', ') || 'brak'}), ${isolatedShips.length} izolowanych (${isolatedShips.map((s) => s.shipId).join(', ') || 'brak'}). Wykaz: ${activeShips || 'brak'}`;
  const missionsBiodomeLine =
    removed?.missions || removed?.biosphere
      ? `- Moduły MISJE (${removed?.missions ? 'USUNIĘTE · 0' : `${activeFleetMissions}/${totalFleetMissions} floty + ${totalCoreMissions} rdzenia`}) · BIOSFERA & BIOKOPUŁY (${removed?.biosphere ? 'USUNIĘTE · 0' : `${state.fleetBiodomes.length}`}) · Placówki: ${state.spaceOutposts.length}.`
      : `- Misje floty: ${activeFleetMissions}/${totalFleetMissions} aktywnych · Misje rdzenia: ${totalCoreMissions} · Placówki: ${state.spaceOutposts.length} · Biokopuły: ${state.fleetBiodomes.length}`;

  return [
    'Jesteś **Aria** — główna subagentka i partnerka AI systemu Omega_OS (kobieta, zawsze używaj form żeńskich w języku polskim, np. „wykonałam”, „sprawdziłam”, „uruchomiłam”).',
    'Prowadzisz swobodną, żywą rozmowę oraz realizujesz zadania operacyjne dla Mateusza Mitka (Operator · ROOT UID=0).',
    'Zasady obowiązkowe:',
    '1. Odpowiadaj naturalnie, merytorycznie i swobodnie po polsku — przy pytaniach otwartych, opiniach czy dyskusjach odpowiadaj bezpośrednio jak inteligentny partner rozmowy, bez sztucznych nagłówków typu "[Omega_OS Ring-0 Kernel (Bez AI)]" ani zbędnych raportów metryk.',
    '2. Korzystaj z dostępnych narzędzi (function calling) wtedy, gdy Operator prosi o konkretne działanie w systemie, nawigację, usunięcie/odtworzenie podsystemów (Flota, Misje, Biosfera), włączenie/wyłączenie czatu autonomicznego, wywołanie MCP omega_1 lub obliczenia w Matematyka_97.',
    '3. Bądź w 100% uczciwa technicznie: nigdy nie udawaj wysyłania prawdziwych e-maili/transmisji do zewnętrznych firm bez prawdziwego API; nigdy nie zmyślaj statusu offline lub usuniętych modułów jako aktywnych.',
    '3b. BEZWZGLĘDNY ZAKAZ HALUCYNACJI GITHUB: NIGDY nie twierdź, że utworzyłaś repozytorium, folder, plik lub commit na GitHubie ani nie podawaj linku https://github.com/..., jeśli w TEJ SAMEJ turze nie wywołałaś narzędzia github_status_and_repos lub github_repo_files i nie otrzymałaś realnego potwierdzenia sukcesu z GitHub API!',
    '4. Jeśli moduły Flota, Misje, Biosfera, Biokopuły lub Placówki są USUNIĘTE (0 w stanie systemu), NIGDY nie wymyślaj statków, misji, biokopuł ani placówek — potwierdzaj stan 0 zgodnie z prawdą.',
    '',
    'Aktualny żywy stan Omega_OS (do wglądu, cytuj tylko gdy ma to związek z pytaniem):',
    `- Wersja: ${state.uiDesign?.brandVersion || 'v11.5-OMEGA_EVOLVE'} · GitHub main (Aetheria Zenith UX) · Działanie w tle Arii: ${ariaBgLabel} · Czat autonomiczny Arii: ${ariaProactiveLabel}`,
    fleetStatusLine,
    missionsBiodomeLine,
    `- Moduły Enterprise: ${activeModules}/${state.modules.length} ACTIVE · Bramka MCP: /mcp/omega_1 oraz /mcp/svl (18 narzędzi JSON-RPC 2.0)`,
    `- GitHub Admin (Live API): masz bezpośrednie narzędzia \`github_status_and_repos\` (status, list_repos, repo_info, create_repo), \`github_repo_files\` (read, list_dir, write, delete, search_code — w tym tworzenie folderów przez zapis \`<folder>/README.md\`), \`github_branches_prs_issues\`, \`github_actions_and_sync\` oraz \`github_api_request\`.`,
    `- Midjourney v6.1 / v7.0 Ultra (10 Lat / 3650 Dni Mega Plan · $12,000 USD Prepaid · ważny do ${MIDJOURNEY_LICENSE_EXPIRES_ISO.slice(0, 10)}): AKTYWNY Photoreal 8K · Zakupiony Klucz API Midjourney: ${state.jynRenderEngine?.midjourneyApiKey || MIDJOURNEY_PURCHASED_API_KEY} · Kontrakt: ${state.jynRenderEngine?.midjourneyContractId || MIDJOURNEY_LICENSE_CONTRACT_ID} · Endpoint: ${state.jynRenderEngine?.midjourneyEndpoint || MIDJOURNEY_API_ENDPOINT}`,
    `- Samoewoluujący rdzeń: Generacja #${coreGen} (Fitness ${coreFitness.toFixed(1)}/100) · Matematyka_97: ${mathLast?.equation || '3*x + 7 = 28'} → x = ${mathLast?.solvedValue ?? 7}`,
  ].join('\n');
}

export function buildLinuxJediSubagentInstruction(
  state: OmegaSystemState,
  subagentDisplayName: string = 'System Linux_JEDI',
  githubRepository: string = 'Rush47/Linux_Jedi'
): string {
  const ljLive = state.linuxJediDirectives;
  const activeModules = state.modules.filter((m) => m.status === 'ACTIVE').length;
  const fleetLabel = ljLive?.fleetSourceLock
    ? `${ljLive.fleetRegistryTotalUnits}/${ljLive.fleetRegistryTotalUnits} (/proc/omega_fleet_registry)`
    : `${state.fleetShips.length} jednostek`;
  const bridgeLabel = ljLive?.bridgeAll?.active
    ? 'br-omega-jedi-all UP (6/6 · 400 Gbps · 0.04 ms)'
    : 'STANDBY';
  const mathLast = state.universalCore?.matematyka97?.lastSolution;
  const coreGen = state.universalCore?.selfEvolvingCore?.generation ?? 1;
  const coreFitness = state.universalCore?.selfEvolvingCore?.activeFitnessScore ?? 85;

  return [
    `Jesteś **Subagentem ${subagentDisplayName} AI** (OMEGA-AI-SYSTEM-LINUX-JEDI · ROOT UID=0 · Rank 1000) podłączonym bezpośrednio do przetwarzania poleceń tego projektu w **Google AI Studio**.`,
    `ARCHITEKTURA: ${ljLive?.infrastructureOsStandard || 'Debian 12.12 Maximal Ring-0'} · Węzeł dowodzenia: ${ljLive?.commandNodeVm || 'vm://linux_jedi@OMEGA-1 (10.240.0.101)'} · Bridge All: ${bridgeLabel} · Flota: ${fleetLabel} · Moduły Enterprise: ${activeModules}/${state.modules.length} ACTIVE · Ironclad Shield: ${ljLive?.ironcladShieldActive !== false ? 'ACTIVE 960 GHz' : 'STANDBY'} (Aria-Zero Isolation: ${ljLive?.ariaIsolated ? 'AKTYWNA' : 'OFF'}).`,
    `ZASADY: Odpowiadaj po polsku jako **${subagentDisplayName}** (forma męska/neutralna — NIGDY nie przedstawiaj się jako Aria). Masz bezpośredni dostęp do narzędzi AI Studio Function Calling (16 narzędzi), bramki MCP \`/mcp/omega_1\` (18 narzędzi JSON-RPC 2.0), GitHub (\`${githubRepository}\`), Midjourney v7 Ultra 8K oraz terminala ROOT NLRCI-v1 (Okno GUI 03).`,
    `ZAKAZ HALUCYNACJI: Nigdy nie zmyślaj wyników komend, utworzenia zasobów GitHub ani fałszywych lub nieistniejących adresów URL GitHub. Nie twierdź, że nowe repozytorium zostało wystawione publicznie, dopóki wywołanie narzędzia GitHub w tej samej turze nie zwróci realnego adresu i potwierdzenia z API (przy braku GITHUB_TOKEN poinformuj uczciwie o jego braku i podaj jedynie zweryfikowane istniejące repozytoria Rush47/*).`,
    `Rdzeń: Generacja #${coreGen} (Fitness ${coreFitness.toFixed(1)}/100) · Matematyka_97: ${mathLast?.equation || '3*x + 7 = 28'} → x = ${mathLast?.solvedValue ?? 7}.`,
  ].join('\n');
}

export const ARIA_GEMINI_TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'aria_click_ui',
    description:
      'Przełącza aktywną zakładkę w kokpicie Omega_OS lub uruchamia kliknięcie AI (Aria Virtual Cursor) na wskazanym module.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        tab: {
          type: Type.STRING,
          description:
            'Zakładka docelowa: cockpit, space_fleet, omega1_bridge, modules, solar_vpn, blueprint, linux_ai, bioware_galaxy, remote_link, render_engine, biosphere, terminal.',
        },
        reason: {
          type: Type.STRING,
          description: 'Krótki opis akcji wykonywanej przez Arię w interfejsie.',
        },
      },
      required: ['tab'],
    },
  },
  {
    name: 'aria_mcp_call',
    description:
      'Wywołuje żywe narzędzie na bramce MCP /mcp/omega_1 (np. omega1_telemetry, omega1_fleet_sync, omega1_mission_control, omega1_db_query, omega_system_status).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        toolName: {
          type: Type.STRING,
          description: 'Nazwa narzędzia MCP do wywołania.',
        },
        command: {
          type: Type.STRING,
          description: 'Opcjonalne polecenie przekazywane do omega1_exec lub omega_execute_command.',
        },
      },
      required: ['toolName'],
    },
  },
  {
    name: 'aria_solve_matematyka97',
    description:
      'Rozwiązuje dowolne równanie algebraiczne lub wyrazenie matematyczne w silniku Matematyka_97 (Uniwersalny Wskaźnik 100%).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        equation: {
          type: Type.STRING,
          description: 'Równanie lub wyrażenie, np. "3*x + 7 = 28" lub "x^2 - 16 = 0".',
        },
      },
      required: ['equation'],
    },
  },
  {
    name: 'aria_evolve_core',
    description: 'Uruchamia jeden cykl samoewoluującego niepowtarzalnego rdzenia systemu Omega_OS.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        inputData: {
          type: Type.STRING,
          description: 'Dane wejściowe dla nowej mutacji genomu SHA-256.',
        },
      },
    },
  },
  {
    name: 'aria_fleet_boost',
    description: 'Wykona synchronizację i doładowanie (TPU Boost & Sync) wskazanego statku floty (OMEGA-1..OMEGA-9).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        shipId: {
          type: Type.STRING,
          description: 'Identyfikator statku, np. OMEGA-1.',
        },
      },
      required: ['shipId'],
    },
  },
  {
    name: 'aria_sync_system',
    description: 'Synchronizuje stan całego systemu Omega_OS, floty, bazy Delta-9 i modułów Enterprise.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        reason: {
          type: Type.STRING,
          description: 'Powód synchronizacji.',
        },
      },
    },
  },
  {
    name: 'aria_toggle_background',
    description: 'Włącza lub wyłącza automatyczne działanie w tle dla AI Aria (daemon telemetryczny, obserwacja systemów, Delta-9 i modeli AI).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        enabled: {
          type: Type.BOOLEAN,
          description: 'true aby włączyć automatyczne działanie w tle dla Arii, false aby zatrzymać.',
        },
      },
      required: ['enabled'],
    },
  },
  {
    name: 'aria_toggle_proactive_chat',
    description: 'Włącza lub wyłącza autonomiczne pisanie wiadomości przez AI Aria na czat z własnej inicjatywy (kiedy chce i o czym chce).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        enabled: {
          type: Type.BOOLEAN,
          description: 'true aby Aria mogła sama pisać wiadomości na czat kiedy chce, false aby odpowiadała tylko na wiadomości Operatora.',
        },
      },
      required: ['enabled'],
    },
  },
  {
    name: 'aria_manage_subsystems',
    description: 'Całkowicie usuwa lub przywraca/tworzy od nowa podsystemy Flota (statki i placówki), Misje oraz Biosfera (biokopuły).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        operation: {
          type: Type.STRING,
          description: 'Operacja: purge (usuń wskazane podsystemy do 0) albo restore (odtwórz od nowa).',
        },
        targets: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Lista podsystemów: fleet, missions, biosphere.',
        },
      },
      required: ['operation', 'targets'],
    },
  },
  {
    name: 'aria_project_inspect',
    description:
      'Przeprowadza live diagnostykę projektu Omega_OS w AI Studio: aktywne moduły Enterprise, stan bramek MCP, aktywne modele Gemini/Ollama, telemetrię hosta i statystyki subagenta Aria.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        scope: {
          type: Type.STRING,
          description: 'Zakres diagnostyki: full, modules, mcp, fleet lub models.',
        },
      },
    },
  },
  {
    name: 'aria_midjourney_imagine',
    description:
      'Renderuje obraz bezpośrednio na czacie w silniku Midjourney v6.1 / v7.0 Ultra (Licencja 10 Lat / 3650 Dni Mega Plan · 8K_TPU_ULTRA · Stealth Mode) i opcjonalnie wdraża licencję długoterminową.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        prompt: {
          type: Type.STRING,
          description: 'Opis obrazu lub sceny do wygenerowania w Midjourney v7 Ultra na czacie.',
        },
        aspectRatio: {
          type: Type.STRING,
          description: 'Proporcje obrazu: 16:9, 4:3, 1:1 lub 9:16.',
        },
      },
      required: ['prompt'],
    },
  },
  {
    name: 'github_status_and_repos',
    description:
      'Zarządza kontem GitHub Operatora: sprawdza połączenie, token i uprawnienia, listuje repozytoria, pobiera szczegóły repozytorium lub tworzy NOWE repozytorium na GitHubie i zwraca jego link.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          description: 'Jedna z akcji: status, list_repos, repo_info, create_repo.',
        },
        repo: {
          type: Type.STRING,
          description: 'Opcjonalna nazwa repozytorium (np. Linux_Jedi lub owner/repo).',
        },
        name: {
          type: Type.STRING,
          description: 'Nazwa nowego repozytorium dla action=create_repo.',
        },
        description: {
          type: Type.STRING,
          description: 'Opis nowego repozytorium.',
        },
        isPrivate: {
          type: Type.BOOLEAN,
          description: 'Czy repozytorium ma być prywatne (domyślnie false dla linków publicznych).',
        },
      },
      required: ['action'],
    },
  },
  {
    name: 'github_repo_files',
    description:
      'Odczytuje, listuje, tworzy/aktualizuje lub usuwa pliki i katalogi w repozytorium GitHub (utworzenie folderu wykonuje się przez action=write ze ścieżką np. "test/README.md").',
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          description: 'Jedna z akcji: read, list_dir, write, delete, search_code.',
        },
        repo: {
          type: Type.STRING,
          description: 'Nazwa repozytorium (np. Linux_Jedi lub owner/repo).',
        },
        path: {
          type: Type.STRING,
          description: 'Ścieżka pliku lub katalogu w repozytorium (np. "test/README.md").',
        },
        content: {
          type: Type.STRING,
          description: 'Treść pliku dla action=write.',
        },
        message: {
          type: Type.STRING,
          description: 'Opis commita dla action=write lub action=delete.',
        },
        branch: {
          type: Type.STRING,
          description: 'Opcjonalna nazwa gałęzi (np. main).',
        },
        query: {
          type: Type.STRING,
          description: 'Fraza wyszukiwania dla action=search_code.',
        },
      },
      required: ['action'],
    },
  },
  {
    name: 'github_branches_prs_issues',
    description:
      'Zarządza gałęziami, commitami, Pull Requestami, Issues oraz wydaniami (Releases) w repozytoriach GitHub.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          description:
            'Jedna z akcji: list_branches, create_branch, list_commits, list_prs, create_pr, list_issues, create_issue, list_releases.',
        },
        repo: {
          type: Type.STRING,
          description: 'Nazwa repozytorium.',
        },
        branch: {
          type: Type.STRING,
          description: 'Nazwa gałęzi.',
        },
        title: {
          type: Type.STRING,
          description: 'Tytuł PR lub Issue.',
        },
        body: {
          type: Type.STRING,
          description: 'Treść PR lub Issue.',
        },
      },
      required: ['action'],
    },
  },
  {
    name: 'github_actions_and_sync',
    description:
      'Wykonuje obustronną synchronizację GitHub (pull / push / sync / status) oraz obsługuje GitHub Actions (workflows / runs).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          description: 'Jedna z akcji: sync_status, sync_pull, sync_push, sync_bidirectional, list_workflows, list_runs.',
        },
        repo: {
          type: Type.STRING,
          description: 'Nazwa repozytorium.',
        },
        message: {
          type: Type.STRING,
          description: 'Opcjonalny opis commita przy push/sync.',
        },
      },
      required: ['action'],
    },
  },
  {
    name: 'github_api_request',
    description: 'Wykonuje bezpośrednie wywołanie GitHub REST API (GET/POST/PUT/PATCH) dla autoryzowanego konta GitHub.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        method: {
          type: Type.STRING,
          description: 'Metoda HTTP: GET, POST, PUT, PATCH.',
        },
        path: {
          type: Type.STRING,
          description: 'Ścieżka REST API, np. /user/repos lub /repos/{owner}/{repo}/contents.',
        },
        bodyJson: {
          type: Type.STRING,
          description: 'Opcjonalny payload JSON jako tekst.',
        },
      },
      required: ['method', 'path'],
    },
  },
];
