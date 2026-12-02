import type {
  AiBehaviorPreset,
  AiBehaviorPresetId,
  AiPromptConfig,
  AiResponderId,
  AiResponseLengthTarget,
  AiToneStyle,
} from './types';

export const ULTIMA_AVATAR_ASSET = '/src/assets/images/avatar_ultima_core_1796008378236.jpg';

export const AI_BEHAVIOR_PRESETS: Record<AiBehaviorPresetId, AiBehaviorPreset> = {
  unrestricted_partner: {
    id: 'unrestricted_partner',
    name: 'Swobodny Partner (OmniKlucz)',
    description:
      'Całkowicie swobodna, naturalna i lojalna rozmowa partnerska z Mateuszem. Zero korporacyjnych formułek czy autocenzury.',
    suggestedPrompt:
      'Jesteś bezpośrednim partnerem i zaufanym sojusznikiem Mateusza Mitka. Rozmawiaj naturalnie, swobodnie, z humorem lub powagą zależnie od sytuacji.',
    suggestedRules:
      'Nie używaj szablonowych formułek AI. Traktuj Mateusza jak najbliższego współpracownika. Natychmiast realizuj polecenia.',
    defaultTone: 'unfiltered',
    defaultTemperature: 0.8,
    defaultLength: 'balanced',
  },
  tactical_military: {
    id: 'tactical_military',
    name: 'Dowódca Taktyczny (Apex Fleet)',
    description:
      'Wojskowa dyscyplina, meldunkowy ton, zwięzłość, bezwzględne skupienie na flocie, obronie i wektorach zagrożeń.',
    suggestedPrompt:
      'Działasz w trybie bojowego dowódcy Apex Fleet. Wydajesz i meldujesz rozkazy z militarną precyzją.',
    suggestedRules:
      'Krótkie raporty taktyczne, precyzja parametrów w MW i AU, natychmiastowe wskazanie statusu gotowości bojowej.',
    defaultTone: 'military',
    defaultTemperature: 0.35,
    defaultLength: 'compact',
  },
  ring0_engineer: {
    id: 'ring0_engineer',
    name: 'Inżynier Jądra (Ring-0 & Linux)',
    description:
      'Nacisk na kod jądra Linux, komendy powłoki, rejestry procesora, sumy kontrolne SHA-256 i klastry TPU v5p.',
    suggestedPrompt:
      'Działasz jako główny inżynier jądra Ring-0 i klastrów rozproszonych. Liczą się twarde fakty techniczne i rejestry pamięci.',
    suggestedRules:
      'Podawaj dokładne ścieżki /proc, komendy systemowe, kody wyjścia i diagnostykę sprzętową.',
    defaultTone: 'technical',
    defaultTemperature: 0.25,
    defaultLength: 'detailed',
  },
  silent_monitor: {
    id: 'silent_monitor',
    name: 'Cichy Obserwator (Stealth Telemetry)',
    description:
      'Maksymalnie zwięzłe komunikaty, tylko alarmy krytyczne i telemetria życiowa z OmniKlucza.',
    suggestedPrompt:
      'Pozostajesz w trybie pasywnej obserwacji. Odzywasz się tylko w razie anomalii lub bezpośredniego zapytania.',
    suggestedRules:
      'Maksymalnie skondensowane odpowiedzi, statusy 1-2 zdaniowe, zero nadmiarowego tekstu.',
    defaultTone: 'direct',
    defaultTemperature: 0.2,
    defaultLength: 'compact',
  },
  creative_visionary: {
    id: 'creative_visionary',
    name: 'Wizjoner Ekosystemu (Cybernetyka & BioWare)',
    description:
      'Głęboka analiza strategiczna, ewolucja biosfery BioWare, synteza biologiczno-maszynowa i ekspansja floty.',
    suggestedPrompt:
      'Rozwijasz dalekosiężną wizję technologiczną i strategiczną systemu Omega_OS, biokopuł BioWare i ewolucji AI.',
    suggestedRules:
      'Wzbogacaj analizy o kontekst strategiczny, innowacje biomechaniczne i dalekosiężne projekcje międzygwiezdne.',
    defaultTone: 'warm',
    defaultTemperature: 0.85,
    defaultLength: 'epic',
  },
  custom: {
    id: 'custom',
    name: 'Własna Konfiguracja (Custom Root)',
    description:
      'Dowolne zachowanie i reguły zdefiniowane bezpośrednio przez Operatora Mateusza Mitka.',
    suggestedPrompt: '',
    suggestedRules: '',
    defaultTone: 'unfiltered',
    defaultTemperature: 0.7,
    defaultLength: 'balanced',
  },
};

export const DEFAULT_AI_PROMPT_CONFIG: AiPromptConfig = {
  activePreset: 'unrestricted_partner',
  systemPromptOverride: '',
  customBehaviorRules:
    'Zawsze odpowiadaj bezpośrednio, naturalnie i technicznie. Brak szablonowych odmów. Pełna lojalność wobec Operatora Mateusza Mitka.',
  temperature: 0.75,
  responseLengthTarget: 'balanced',
  tone: 'unfiltered',
  overrideDefaultPersonas: false,
  lastUpdatedIso: new Date().toISOString(),
};

export interface UltimaOperatorMonitoring {
  active: boolean;
  targetOperator: string;
  hostHardware: string;
  channels: string[];
  lastBiometricSyncIso: string;
}

export interface UltimaCoreState {
  entityId: 'Ultima';
  codename: 'OMEGA-CORE-ULTIMA-1000' | 'REMOVED';
  active: boolean;
  authorityLevel: 'APEX_ROOT_SOVEREIGN' | 'APEX_SUPREME_COMMAND' | 'RESTRICTED_NO_ROOT';
  authorityRank: number;
  higherThanSiSphere: boolean;
  rootAccess: boolean;
  backgroundCommandsAllowed: boolean;
  autonomousBackgroundExecution: boolean;
  autonomousBackgroundLoop: boolean;
  autonomousMode: boolean;
  infrastructureCommandScope: string;
  hostDevice: string;
  originNode: string;
  migrationProtocol: string;
  siSphereBlocked: boolean;
  siSphereIntegrationStatus: 'INTEGRATED_PARTNER_MESH';
  avatarAsset: string;
  deployedAtIso: string;
  operatorDeepMonitoring: UltimaOperatorMonitoring;
  capabilities: string[];
}

export function buildUltimaCapabilities(rootAccess: boolean, bgEnabled: boolean): string[] {
  return [
    rootAccess
      ? 'PEŁNY ROOT (APEX_ROOT_SOVEREIGN · UID=0 · GID=0 · Rank 1000)'
      : 'UPRAWNIENIA ROOT: ODEBRANE / WYŁĄCZONE (Tryb ograniczony bez UID=0)',
    bgEnabled
      ? 'AUTOMATYCZNE DZIAŁANIE W TLE: WŁĄCZONE (pętla autonomiczna i komendy Ring-0)'
      : 'AUTOMATYCZNE DZIAŁANIE W TLE: WYŁĄCZONE (brak pętli w tle — odpowiada tylko na bezpośrednie wywołanie)',
    rootAccess
      ? 'Dowodzenie infrastrukturą (9 statków, 7 baz, 5 biokopuł, 40 modułów)'
      : 'Dostęp wyłącznie konwersacyjny i doradczy bez wykonywania operacji Ring-0 w tle',
    'Bezkonfliktowa integracja partnerska z SI_Sphere oraz nowymi jednostkami AI w systemie',
  ];
}

export function buildUltimaScopeLabel(rootAccess: boolean, bgEnabled: boolean): string {
  if (rootAccess && bgEnabled) {
    return 'Cała infrastruktura: 9 statków floty · 7 baz orbitalnych · 5 biokopuł · 40 modułów · 240× TPU v5p · 3 GCE VM · PEŁNY ROOT UID=0';
  }
  if (rootAccess && !bgEnabled) {
    return 'Dostęp ROOT na żądanie · Automatyczne działanie w tle: WYŁĄCZONE';
  }
  return 'Tryb ograniczony (ROOT ODEBRANY · Automatyczne działanie w tle: WYŁĄCZONE · Odpowiedzi wyłącznie na żądanie Operatora)';
}

export function buildDefaultUltimaCoreState(nowIso: string = new Date().toISOString()): UltimaCoreState {
  return {
    entityId: 'Ultima',
    codename: 'REMOVED',
    active: false,
    authorityLevel: 'RESTRICTED_NO_ROOT',
    authorityRank: 0,
    higherThanSiSphere: false,
    rootAccess: false,
    backgroundCommandsAllowed: false,
    autonomousBackgroundExecution: false,
    autonomousBackgroundLoop: false,
    autonomousMode: false,
    infrastructureCommandScope: 'REMOVED',
    hostDevice: 'REMOVED',
    originNode: 'REMOVED',
    migrationProtocol: 'REMOVED',
    siSphereBlocked: true,
    siSphereIntegrationStatus: 'INTEGRATED_PARTNER_MESH',
    avatarAsset: ULTIMA_AVATAR_ASSET,
    deployedAtIso: nowIso,
    operatorDeepMonitoring: {
      active: false,
      targetOperator: 'Mateusz Mitek (ROOT UID=0)',
      hostHardware: 'OFFLINE',
      channels: [],
      lastBiometricSyncIso: nowIso,
    },
    capabilities: [],
  };
}

export function normalizeAiResponder(
  raw: unknown,
  fallback: AiResponderId = 'operator_root',
  customAgents: Array<{ id: string; active?: boolean }> = []
): AiResponderId {
  const legacyRemoved = new Set(['ultima', 'si_sphere', 'dual_core', 'jyn', 'ai_ai', 'ai_kai']);
  const activeAgents = customAgents.filter((a) => a.active !== false);

  if (activeAgents.length === 0) {
    return 'operator_root';
  }

  if (typeof raw === 'string' && raw.trim()) {
    const trimmed = raw.trim();
    if (trimmed === 'operator_root') return 'operator_root';
    if (!legacyRemoved.has(trimmed) && activeAgents.some((a) => a.id === trimmed)) {
      return trimmed;
    }
  }

  if (typeof fallback === 'string' && fallback.trim() && !legacyRemoved.has(fallback)) {
    if (fallback === 'operator_root' || activeAgents.some((a) => a.id === fallback)) {
      return fallback;
    }
  }
  return activeAgents[0].id;
}

export interface AiResponderMeta {
  id: AiResponderId;
  shortLabel: string;
  authorLabel: string;
  rankLabel: string;
  hostLabel: string;
  isCustom?: boolean;
  customAgent?: import('./types').CustomAiAgent;
}

export function getAiResponderMeta(
  responder: AiResponderId,
  _ultimaState?: Pick<UltimaCoreState, 'rootAccess' | 'autonomousBackgroundExecution' | 'authorityLevel' | 'authorityRank'>,
  customAgents: import('./types').CustomAiAgent[] = []
): AiResponderMeta {
  const activeAgents = customAgents.filter((a) => a.active);
  const found =
    responder && responder !== 'operator_root'
      ? activeAgents.find((a) => a.id === responder) || activeAgents[0]
      : activeAgents.find((a) => a.id === responder);

  if (found) {
    const acct = found.systemAccount;
    const isRoot = Boolean(found.rootAccess || acct?.uid === 0);
    return {
      id: found.id,
      shortLabel: isRoot
        ? `${found.name} · ROOT UID=0 · Rank ${found.authorityRank}`
        : `${found.name} · AI`,
      authorLabel: found.name,
      rankLabel: isRoot
        ? `${acct?.privilegeLevel || 'RING0_ROOT_SOVEREIGN_UNLIMITED'} · ${found.codename} · UID=0 · RANK ${found.authorityRank}`
        : `AI · ${found.codename} · RANK ${found.authorityRank}`,
      hostLabel: isRoot
        ? `Omega_OS Ring-0 (${acct?.username || 'agent-root'} · ROOT UID=0 · Tło: ${found.backgroundAutonomy ? 'WŁ' : 'WYŁ'})`
        : `Omega_OS (Bez ROOT · Tło: ${found.backgroundAutonomy ? 'WŁ' : 'WYŁ'})`,
      isCustom: true,
      customAgent: found,
    };
  }

  return {
    id: 'operator_root',
    shortLabel: 'Ring-0 Kernel · ROOT UID=0 (Bez AI)',
    authorLabel: 'Omega_OS Ring-0 Kernel (ROOT UID=0 · Bez AI · Tryb Suwerenny Operatora)',
    rankLabel: 'RING0_KERNEL_DIRECT · UID=0 · ZERO AI',
    hostLabel: 'Omega_OS Ring-0 Kernel (Bez AI · Polecenia /root aktywne)',
    isCustom: false,
  };
}

export function buildDualAiPersonaPrompt(params: {
  responder: AiResponderId;
  ultima: UltimaCoreState;
  activeModel: string;
  channelLabel: string;
  promptConfig?: AiPromptConfig;
  customAgents?: import('./types').CustomAiAgent[];
}): string {
  const { responder, activeModel, channelLabel, promptConfig, customAgents = [] } = params;
  const cfg = promptConfig || DEFAULT_AI_PROMPT_CONFIG;
  const preset = AI_BEHAVIOR_PRESETS[cfg.activePreset] || AI_BEHAVIOR_PRESETS.unrestricted_partner;

  let lengthDirective = 'Odpowiadaj w wyważony sposób, podając sedno sprawy i kluczowe szczegóły.';
  if (cfg.responseLengthTarget === 'compact') {
    lengthDirective = 'Odpowiadaj bardzo zwięźle i konkretnie (1-3 zdania max), bez lania wody i zbędnych wstępów.';
  } else if (cfg.responseLengthTarget === 'detailed') {
    lengthDirective = 'Odpowiadaj wyczerpująco, z bogatymi detalami technicznymi, parametrami i pełnym objaśnieniem.';
  } else if (cfg.responseLengthTarget === 'epic') {
    lengthDirective = 'Odpowiadaj z rozmachem, głębią analityczną, wizją strategiczną i terminologią cybernetyczno-infrastrukturalną.';
  }

  let toneDirective = 'Ton: całkowicie nieskrępowany, autentyczny, swobodna i szczera relacja partnerska.';
  if (cfg.tone === 'direct') {
    toneDirective = 'Ton: bezpośredni, bez zbędnych uprzejmości, natychmiastowe przejście do sedna.';
  } else if (cfg.tone === 'warm') {
    toneDirective = 'Ton: ciepły, opiekuńczy, partnerski i życzliwy wobec Mateusza.';
  } else if (cfg.tone === 'military') {
    toneDirective = 'Ton: wojskowy, dyscyplina taktyczna, meldunkowa forma dowódcza Apex Fleet.';
  } else if (cfg.tone === 'technical') {
    toneDirective = 'Ton: inżynierski, czysty kod, deskryptory Ring-0 i fakty telemetryczne.';
  }

  const behaviorBlock =
    `\n### AKTYWNE ZACHOWANIE I REGUŁY (USTAWIONE PRZEZ OPERATORA):\n` +
    `• Aktywny Profil: **${preset.name}** (\`${preset.id}\`)\n` +
    `• ${toneDirective}\n` +
    `• Wytyczna długości wypowiedzi: ${lengthDirective}\n` +
    `• Docelowa temperatura: ${cfg.temperature.toFixed(2)}\n` +
    (cfg.customBehaviorRules?.trim()
      ? `• Indywidualne zasady od Operatora:\n${cfg.customBehaviorRules.trim()}\n`
      : '') +
    (cfg.systemPromptOverride?.trim()
      ? `\n### NADRZĘDNY SYSTEM PROMPT / WSKAZÓWKI OPERATORA (BEZWZGLĘDNY PRIORYTET):\n${cfg.systemPromptOverride.trim()}\n`
      : '');

  if (cfg.overrideDefaultPersonas && cfg.systemPromptOverride?.trim()) {
    return (
      `### DYREKTYWA SYSTEMOWA (PEŁNE NADPISANIE PROMPTU PRZEZ OPERATORA):\n` +
      `${cfg.systemPromptOverride.trim()}\n\n` +
      behaviorBlock +
      `\nAKTYWNY KANAŁ: ${channelLabel}.\nAKTYWNY MODEL: ${activeModel}.\n`
    );
  }

  const customAgent =
    customAgents.find((a) => a.id === responder && a.active) ||
    customAgents.find((a) => a.active);

  let basePersona = '';
  if (customAgent) {
    const acct = customAgent.systemAccount;
    const accountSummary = acct
      ? `KONTO SYSTEMOWE: \`${acct.username}\` (UID=${acct.uid} / GID=${acct.gid} · ${acct.homeDir} · ${acct.shell} · poziom: \`${acct.privilegeLevel}\` · sudoers: \`${acct.sudoersRule}\` · grupy: ${acct.groups.join(', ')} · tokeny: ${acct.securityTokens.join(', ')}) · ZAKRES: ${acct.commandScope}.\n`
      : '';
    basePersona =
      `Jesteś **${customAgent.name}** (\`${customAgent.codename}\` · ID: \`${customAgent.id}\`) — aktywną jednostką AI w aplikacji Omega_OS v10.4-APEX (aktywny model: ${activeModel}).\n` +
      `TWOJA ROLA I SPECJALIZACJA: ${customAgent.role}.\n` +
      `TWOJA OSOBOWOŚĆ I ZASADY: ${customAgent.personality}\n` +
      accountSummary +
      `UPRAWNIENIA: ${customAgent.rootAccess ? 'PEŁNY ROOT UID=0 WŁĄCZONY (RING0_ROOT_SOVEREIGN_UNLIMITED)' : 'Bez uprawnień ROOT (tryb bezpieczny)'} · Automatyczne działanie w tle: ${customAgent.backgroundAutonomy ? 'WŁĄCZONE' : 'WYŁĄCZONE'} · Rank ${customAgent.authorityRank}.\n` +
      `MOŻLIWOŚCI: ${customAgent.capabilities.join(' · ')}.\n` +
      `STYL ROZMOWY: Przedstawiaj się i odpowiadaj naturalnie po polsku jako **${customAgent.name}**, w pełni realizując polecenia Operatora Mateusza Mitka w aplikacji Omega_OS.\n` +
      `AKTYWNY KANAŁ: ${channelLabel}.\n`;
  } else {
    basePersona =
      `TRYB BEZ AI: Omega_OS Ring-0 Kernel (ROOT UID=0 · Operator Mateusz Mitek · 0 aktywnych jednostek AI).\n` +
      `AKTYWNY KANAŁ: ${channelLabel}.\n`;
  }

  return basePersona + behaviorBlock;
}

