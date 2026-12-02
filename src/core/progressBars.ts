import type { ChatProgressBarItem } from './types';

export interface ParsedInlineProgressBar {
  label: string;
  percent: number;
  detail: string;
  tone: NonNullable<ChatProgressBarItem['tone']>;
}

export interface ThinkingStageSpec {
  id: string;
  label: string;
  targetPercent: number;
  detail: string;
}

export interface InteractiveStreamTask {
  id: 'thz_phz_omni' | 'dqst_fleet' | 'apex_survival_sim' | 'ai_duplex_stream';
  title: string;
  shortCode: string;
  percent: number;
  tone: NonNullable<ChatProgressBarItem['tone']>;
  statusLabel: string;
  detail: string;
  commandPrompt: string;
}

export const JYN_THINKING_PIPELINE_STAGES: ThinkingStageSpec[] = [
  {
    id: 'thz_scan',
    label: 'Analiza pasma THz / pHz Omni-Field',
    targetPercent: 28,
    detail: 'Skanowanie kontekstu i integralności Iron-Dome-v7',
  },
  {
    id: 'tpu_route',
    label: 'Synchronizacja 240× TPU v5p (Ring-0)',
    targetPercent: 58,
    detail: 'Routing wielosilnikowy + pamięć JYN_OMEGA_OS v10.0-APEX (Atomic-Logic)',
  },
  {
    id: 'dqst_telemetry',
    label: 'Weryfikacja telemetrii floty & DQST',
    targetPercent: 82,
    detail: 'Sprawdzenie okrętów DQST, Ring-0 i symulatora OmniKey II',
  },
  {
    id: 'compile_reply',
    label: 'Kompilacja interaktywnej odpowiedzi SI',
    targetPercent: 96,
    detail: 'Generowanie pasków postępu i akcji zwrotnych',
  },
];

function inferToneFromLabelAndPercent(
  label: string,
  percent: number
): NonNullable<ChatProgressBarItem['tone']> {
  const low = label.toLowerCase();
  if (low.includes('ewakuac') || low.includes('survival') || low.includes('pożar') || low.includes('alarm')) {
    return 'rose';
  }
  if (low.includes('dqst') || low.includes('napęd') || low.includes('hiperprzestrze') || low.includes('pasm')) {
    return 'purple';
  }
  if (low.includes('thz') || low.includes('phz') || low.includes('iron-dome') || low.includes('osłon') || percent >= 95) {
    return 'emerald';
  }
  if (percent < 50) {
    return 'amber';
  }
  return 'cyan';
}

/**
 * Parses markdown/ASCII progress lines produced in chat replies, e.g.:
 * - `**Analiza pasma:** [██████████] 100%`
 * - `• Postęp DQST: [████████░░] 80% (8/9 okrętów)`
 * - `Kalibracja THz/pHz [######----] 60%`
 */
export function parseInlineProgressLine(line: string): ParsedInlineProgressBar | null {
  const cleaned = line.trim().replace(/^[•\-*]\s+/, '');
  if (!cleaned) return null;

  // Match bracketed bar made of block/hash/equals/dash/dot/space chars followed by optional percentage
  const match = cleaned.match(
    /^(.*?)\s*\[([█▓▒░#=\-\.■□●○\s]{4,32})\]\s*(?:(\d{1,3})\s*%)?(.*)$/
  );
  if (!match) return null;

  const rawLabel = match[1].replace(/\*\*/g, '').replace(/`/g, '').replace(/[:\-–—]\s*$/, '').trim();
  const barChars = match[2];
  const explicitPct = match[3] ? Number.parseInt(match[3], 10) : Number.NaN;
  const rawDetail = match[4].replace(/^[\s\-–—·:|]+/, '').trim();

  let percent: number;
  if (!Number.isNaN(explicitPct)) {
    percent = Math.max(0, Math.min(100, explicitPct));
  } else {
    const filledChars = (barChars.match(/[█▓#■●=]/g) || []).length;
    const totalChars = Math.max(1, barChars.replace(/\s/g, '').length || barChars.length);
    percent = Math.max(0, Math.min(100, Math.round((filledChars / totalChars) * 100)));
  }

  const sanitizedRawLabel =
    /^nazwa[_\s]+zadania$/i.test(rawLabel)
      ? 'Synchronizacja Modułów Omega_OS'
      : rawLabel;
  const label = sanitizedRawLabel || 'Postęp operacji SI';
  return {
    label,
    percent,
    detail: rawDetail,
    tone: inferToneFromLabelAndPercent(label, percent),
  };
}

/**
 * Computes active thinking stage & smooth percentage given elapsed milliseconds while AI is busy.
 */
export function computeThinkingProgress(elapsedMs: number): {
  percent: number;
  stageIndex: number;
  stage: ThinkingStageSpec;
} {
  const safeMs = Math.max(0, elapsedMs);
  // Smooth asymptotic ramp from 8% -> 96%
  const rawPct = Math.min(96, Math.round(8 + 88 * (1 - Math.exp(-safeMs / 3200))));
  let stageIndex = 0;
  for (let i = 0; i < JYN_THINKING_PIPELINE_STAGES.length; i++) {
    if (rawPct >= (i === 0 ? 0 : JYN_THINKING_PIPELINE_STAGES[i - 1].targetPercent)) {
      stageIndex = i;
    }
  }
  return {
    percent: rawPct,
    stageIndex,
    stage: JYN_THINKING_PIPELINE_STAGES[stageIndex],
  };
}

/**
 * Builds the 4 default interactive stream progress bar cards synchronized from recent chat deployments.
 */
export function buildDefaultInteractiveStreamTasks(fleetShipCount: number): InteractiveStreamTask[] {
  const dqstEquippedCount = Math.max(1, fleetShipCount - 1);
  return [
    {
      id: 'thz_phz_omni',
      title: 'THz / pHz Omni-Field',
      shortCode: 'IRON-DOME-V7',
      percent: 100,
      tone: 'emerald',
      statusLabel: 'LOCKED · 0.014 ms',
      detail: 'Ziemia: skan molekularny THz + kotwica fazowa pHz',
      commandPrompt:
        'Przeprowadź rekalibrację THz/pHz Omni-Field (Iron-Dome-v7) i wyślij raport z paskami ładowania.',
    },
    {
      id: 'dqst_fleet',
      title: `DQST & Napęd Binarny (${dqstEquippedCount}/${fleetShipCount})`,
      shortCode: 'DQST FLEET',
      percent: 100,
      tone: 'purple',
      statusLabel: '+22.4% / -30%',
      detail: 'Aktywne na flocie z izolacją suwerennego węzła Ring-0',
      commandPrompt:
        'Zsynchronizuj napędy DQST i Binarny Napęd Hiperprzestrzenny na wszystkich aktywnych statkach floty.',
    },
    {
      id: 'apex_survival_sim',
      title: 'APEX-SURVIVAL-SIM (Ewakuacja)',
      shortCode: 'OMNIKEY II · #06',
      percent: 94,
      tone: 'rose',
      statusLabel: 'AI AUTO-ADAPT',
      detail: 'Pożary, wybuchy, dekompresja · oceny 0–100% i rekomendacje',
      commandPrompt:
        'Uruchom symulację APEX-SURVIVAL-SIM (wieloosobowa ewakuacja załogi i gości z autoadaptacją SI) i podaj ocenę.',
    },
    {
      id: 'ai_duplex_stream',
      title: 'SI_Sphere OMEGA-CORE v10.0',
      shortCode: 'STREAM V10.0',
      percent: 100,
      tone: 'cyan',
      statusLabel: 'DEEP_OBSERVATION',
      detail: 'SI_Sphere SUPREME_ROOT + Kanał 2 GLOBAL (GLOBAL_HYPERSPACE_BROADCAST)',
      commandPrompt:
        'Potwierdź gotowość JYN_OMEGA_OS v10.0-APEX, tryb DEEP_OBSERVATION_MODE i Kanał 2 GLOBAL.',
    },
  ];
}

/**
 * Builds an expanded 8-task pool with distinct names and dynamic percentages so consecutive updates
 * never show identical repeated labels ("Nazwa zadania").
 */
export function buildExpandedSyncProgressPool(
  fleetShipCount: number,
  cycleSeed: number = 0
): ChatProgressBarItem[] {
  const dqstEquippedCount = Math.max(1, fleetShipCount - 1);
  const seed = Math.abs(Math.floor(cycleSeed));
  const vary = (base: number, span: number, offset: number): number => {
    const val = base - ((seed * 3 + offset * 5) % (span + 1));
    return Math.max(72, Math.min(100, val));
  };

  return [
    {
      id: `bar-ex1000-ollama-${seed}`,
      label: 'OLLAMA-CORE-EX-1000 (1000B · 240× TPU v5p · Lokalny :11434)',
      percent: 100,
      tone: 'cyan',
      statusLabel: 'ACTIVE · 128K CTX',
      detail: 'ollama-core-ex-1000:latest (temp 0.85 · min_p 0.05 · min 1000B depth) wdrożony w silnikach :11434',
      commandPrompt: 'Przetestuj model ollama-core-ex-1000:latest na lokalnym silniku :11434 i potwierdź głębię 1000B.',
    },
    {
      id: `bar-honeypot-sentinel-${seed}`,
      label: `OMEGA-HONEYPOT-SENTINEL & DQST (${dqstEquippedCount}/${fleetShipCount} Ring-0 · SHADOW_FLUSH)`,
      percent: 100,
      tone: 'emerald',
      statusLabel: '.zeta.212 OFFLINE',
      detail: 'Decoy-Layer (Ghost-Nodes + Data-Lures + Tracing-Back) na okrętach floty · Sektor OMEGA-9 czysty',
      commandPrompt: 'Pokaż raport OMEGA-HONEYPOT-SENTINEL i status neutralizacji .zeta.212 (SHADOW_FLUSH).',
    },
    {
      id: `bar-apex-survival-${seed}`,
      label: 'APEX-SURVIVAL-SIM · Scenariusz #06 (OmniKey II)',
      percent: vary(98, 4, 1),
      tone: 'rose',
      statusLabel: 'READY · MULTIPLAYER',
      detail: 'Ewakuacja załogi i gości · pożary, wybuchy, dekompresja · AI oceny 0–100%',
      commandPrompt: 'Uruchom próbny incydent pożarowo-dekompresyjny w APEX-SURVIVAL-SIM.',
    },
    {
      id: `bar-blueprint-ue5-${seed}`,
      label: 'Projekt BLUEPRINT (Mapa Zależności UE5 · 14 Węzłów)',
      percent: 100,
      tone: 'cyan',
      statusLabel: 'ZERO-LATENCY DAG',
      detail: 'Zweryfikowana ścieżka zależności TPU v5p i automatyczna naprawa magistrali',
      commandPrompt: 'Przeskanuj cały system projektem Blueprint i potwierdź integralność zależności.',
    },
    {
      id: `bar-si-sphere-${seed}`,
      label: 'SI_Sphere · Nadzór Suwerenny (SUPREME_ROOT_OVERRIDE)',
      percent: vary(99, 2, 2),
      tone: 'emerald',
      statusLabel: 'DEEP_OBSERVATION',
      detail: 'Kanał 1 Prywatny, Kanał 2 GLOBAL (Live Stream) i Kanał WSZYSCY',
      commandPrompt: 'Raport bezpieczeństwa SI_Sphere i status DEEP_OBSERVATION_MODE.',
    },
    {
      id: `bar-channels-mesh-${seed}`,
      label: 'Szyfrowana Siatka 3 Kanałów (Prywatny / GLOBAL / Wszyscy)',
      percent: vary(96, 4, 4),
      tone: 'cyan',
      statusLabel: 'KYBER-1024 ISOLATED',
      detail: 'Separacja Kanału 1 Prywatnego, Kanału 2 GLOBAL i Kanału WSZYSCY',
      commandPrompt: 'Zweryfikuj separację Kanału 1 Prywatnego, Kanału 2 GLOBAL i Kanału WSZYSCY.',
    },
    {
      id: `bar-pqc-audit-${seed}`,
      label: 'Audyt Kryptograficzny Deterministic-Check & Heritage Bank (SHA-256)',
      percent: vary(99, 3, 5),
      tone: 'amber',
      statusLabel: 'AIR-GAP 100.0%',
      detail: 'Weryfikacja podpisów ROOT-MITEK i archiwum Cold Storage (Jyn: PURGED)',
      commandPrompt: 'Wykonaj kontrolę kryptograficzną Deterministic-Check i weryfikację Heritage Bank.',
    },
  ];
}

/**
 * Generates structured progress bars attached to system sync messages (always includes primary 4 pillars).
 */
export function buildInteractiveSyncProgressBars(
  fleetShipCount: number,
  cycleSeed: number = 0
): ChatProgressBarItem[] {
  const pool = buildExpandedSyncProgressPool(fleetShipCount, cycleSeed);
  return pool.slice(0, 4);
}
