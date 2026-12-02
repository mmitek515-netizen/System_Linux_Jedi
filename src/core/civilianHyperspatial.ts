export interface CivilianHyperspatialBandPreset {
  id: string;
  label: string;
  frequencyLabel: string;
  globalWorldMulticast?: boolean;
}

export interface CivilianHyperspatialReply {
  id: string;
  senderName: string;
  sector: string;
  frequencyLabel: string;
  distanceLabel: string;
  text: string;
  timestamp: string;
}

export type CivilianBroadcastScope = 'GLOBAL_WORLD_MULTICAST' | 'SOL_CIVILIAN';

export interface CivilianHyperspatialBroadcastSession {
  id: string;
  bandLabel: string;
  author: string;
  message: string;
  startedAtIso: string;
  lastUpdatedIso: string;
  recipientsCount: number;
  broadcastScope?: CivilianBroadcastScope;
  worldRelaysActive?: number;
  continentsCovered?: number;
  activeRelaysLabel?: string;
  replies: CivilianHyperspatialReply[];
}

export const CIVILIAN_HYPERSPATIAL_BANDS: CivilianHyperspatialBandPreset[] = [
  {
    id: 'civ-world-multicast',
    label: 'CIV-WORLD 442.8 MHz · Global Broadcast Multicast (Cały Świat + Orbita)',
    frequencyLabel: '442.8 MHz',
    globalWorldMulticast: true,
  },
  {
    id: 'civ-open-sol',
    label: 'CIV-HYPER 960.1 MHz · Pasmo Hiperprzestrzenne Otwarte (Świat + Sol)',
    frequencyLabel: '960.1 MHz',
    globalWorldMulticast: true,
  },
  {
    id: 'civ-deep-transit',
    label: 'CIV-HYPER 1280.4 MHz · Daleki Tranzyt Cywilny Ziemia–Sol',
    frequencyLabel: '1280.4 MHz',
    globalWorldMulticast: true,
  },
];

interface CivilianResponderTemplate {
  id: string;
  senderName: string;
  sector: string;
  distanceLabel: string;
  worldEarth?: boolean;
  buildReply: (broadcastMessage: string) => string;
}

const CIVILIAN_RESPONDER_POOL: CivilianResponderTemplate[] = [
  {
    id: 'warsaw-hub',
    senderName: 'Cywilny Hub Łączności WARSZAWA-SOL',
    sector: 'Ziemia · Europa Środkowa',
    distanceLabel: '0.0000 AU',
    worldEarth: true,
    buildReply: (msg) =>
      `Hub WARSZAWA-SOL potwierdza globalną propagację multicast na cały świat dla komunikatu „${msg.slice(0, 52)}${msg.length > 52 ? '…' : ''}”. Wszystkie europejskie przekaźniki cywilne odbierają LIVE.`,
  },
  {
    id: 'nyc-atlantic',
    senderName: 'Węzeł Cywilny NOWY JORK · ATLANTIC-1',
    sector: 'Ziemia · Ameryka Północna',
    distanceLabel: '0.0000 AU',
    worldEarth: true,
    buildReply: () =>
      `Tu NOWY JORK · ATLANTIC-1! Transmisja z kanału Globalnego w trybie Global Broadcast Multicast dotarła czysto do odbiorników w całej Ameryce Północnej.`,
  },
  {
    id: 'tokyo-pacific',
    senderName: 'Stacja Odbiorcza TOKIO-PACIFIC-9',
    sector: 'Ziemia · Azja Wschodnia / Pacyfik',
    distanceLabel: '0.0000 AU',
    worldEarth: true,
    buildReply: () =>
      `TOKIO-PACIFIC-9 melduje 100% jakości nośnej na paśmie cywilnym. Retransmitujemy sygnał do wszystkich miast i statków cywilnych na Pacyfiku.`,
  },
  {
    id: 'sao-paulo-south',
    senderName: 'Przekaźnik AMERYKA-PŁD · SÃO PAULO',
    sector: 'Ziemia · Ameryka Południowa',
    distanceLabel: '0.0000 AU',
    worldEarth: true,
    buildReply: () =>
      `Ameryka Południowa odbiera transmisję z Centrum Linux_JEDI głośno i wyraźnie! Tysiące terminali cywilnych na naszym kontynencie są podłączone LIVE.`,
  },
  {
    id: 'nairobi-equator',
    senderName: 'Centrum Cywilne NAIROBI-AFRICA-3',
    sector: 'Ziemia · Afryka Wschodnia',
    distanceLabel: '0.0000 AU',
    worldEarth: true,
    buildReply: () =>
      `NAIROBI-AFRICA-3 potwierdza natychmiastowy odbiór ogólnoświatowy bez buforowania. Pozdrowienia od załóg i mieszkańców z kontynentu afrykańskiego!`,
  },
  {
    id: 'sydney-oceania',
    senderName: 'Bramka Cywilna SYDNEY-OCEANIA-2',
    sector: 'Ziemia · Australia i Oceania',
    distanceLabel: '0.0000 AU',
    worldEarth: true,
    buildReply: () =>
      `Sydney i cała Oceania słyszą Was na globalnym paśmie cywilnym! Jakość audio i telemetrii 99.9% — pozostajemy otwarci na dwukierunkowy dialog.`,
  },
  {
    id: 'reykjavik-north',
    senderName: 'Stacja Polarna REYKJAVIK-NORTH',
    sector: 'Ziemia · Północny Atlantyk / Arktyka',
    distanceLabel: '0.0000 AU',
    worldEarth: true,
    buildReply: () =>
      `REYKJAVIK-NORTH melduje odbiór globalny nad kołem podbiegunowym. Globalny multicast cywilny pracuje wzorowo nawet podczas burz magnetycznych.`,
  },
  {
    id: 'gdansk-lab',
    senderName: 'Radioteleskop GDAŃSK-ORB-1',
    sector: 'Orbita Niska LEO · 540 km',
    distanceLabel: '0.0001 AU',
    worldEarth: true,
    buildReply: () =>
      `GDAŃSK-ORB-1 potwierdza dekodowanie transmisji cywilnej na czystym widmie i synchronizację ze światową siatką 48 przekaźników naziemnych.`,
  },
  {
    id: 'teneryfa-deep',
    senderName: 'Obserwatorium TENERYFA-DEEP',
    sector: 'Ziemia · Wyspy Kanaryjskie',
    distanceLabel: '0.0001 AU',
    worldEarth: true,
    buildReply: () =>
      `Naziemny przekaźnik TENERYFA-DEEP zarejestrował pełny pakiet Global Broadcast Multicast. Jakość nośnej 99.8% — propagacja ogólnoświatowa potwierdzona.`,
  },
  {
    id: 'wisla-7',
    senderName: 'Kapitan Marek Nowak · Prom Cywilny WISŁA-7',
    sector: 'Orbita Geostacjonarna Ziemi',
    distanceLabel: '0.0003 AU',
    buildReply: (msg) =>
      `Odbieramy Waszą transmisję na pasie cywilnym głośno i czysto! Załoga promu WISŁA-7 (42 pasażerów) potwierdza odbiór komunikatu: „${msg.slice(0, 56)}${msg.length > 56 ? '…' : ''}”. Jesteśmy w kontakcie.`,
  },
  {
    id: 'luna-orbit-3',
    senderName: 'Dr Elena Kowalczyk · Stacja LUNA-ORBIT-3',
    sector: 'Sektor Księżycowy · Mare Tranquillitatis',
    distanceLabel: '0.0026 AU',
    buildReply: () =>
      `Stacja badawcza LUNA-ORBIT-3 odbiera sygnał z Ziemi na paśmie cywilnym bez żadnych zakłóceń. Pozdrawiamy Centrum Linux_JEDI — nasz transponder cywilny jest gotowy do dialogu.`,
  },
  {
    id: 'ares-dome-2',
    senderName: 'Marta Szymańska · Kopuła Cywilna ARES-2',
    sector: 'Mars · Równina Arcadia',
    distanceLabel: '1.52 AU',
    buildReply: () =>
      `Pozdrowienia z Marsa dla operatora Mateusza Mitka! Transmisja cywilna dotarła do Kopuły ARES-2 z opóźnieniem subprzestrzennym 0.2s — wszyscy w sektorze mieszkalnym ją słyszeli.`,
  },
  {
    id: 'kopernik-a',
    senderName: 'Inż. Tomasz Wiśniewski · Kolonia KOPERNIK-A',
    sector: 'Księżyc · Krater Kopernik',
    distanceLabel: '0.0026 AU',
    buildReply: () =>
      `Kolonia KOPERNIK-A melduje czysty odbiór transmisji cywilnej. Przekazaliśmy treść do 310 mieszkańców kopuły wschodniej — w razie potrzeby prosimy o wywołanie bezpośrednie.`,
  },
  {
    id: 'aurora-pl',
    senderName: 'Pilot Piotr Zieliński · Liniowiec AURORA-PL',
    sector: 'Trasa Ziemia–Mars · Korytarz 4',
    distanceLabel: '0.41 AU',
    buildReply: () =>
      `Tu liniowiec pasażerski AURORA-PL! Wszyscy podróżni na pokładzie odebrali komunikat na wspólnym kanale cywilnym hiperprzestrzeni. Dziękujemy za utrzymanie otwartej linii.`,
  },
];

function extractFrequency(bandLabel: string): string {
  const m = bandLabel.match(/(\d+(?:\.\d+)?\s*(?:MHz|GHz))/i);
  return m ? m[1] : '442.8 MHz';
}

export function createCivilianBroadcastSession(params: {
  message: string;
  bandLabel?: string;
  author?: string;
  nowIso?: string;
  globalWorldMode?: boolean;
}): CivilianHyperspatialBroadcastSession {
  const nowIso = params.nowIso || new Date().toISOString();
  const cleanMsg = params.message.trim();
  const bandLabel =
    params.bandLabel && params.bandLabel.trim()
      ? params.bandLabel.trim()
      : CIVILIAN_HYPERSPATIAL_BANDS[0].label;
  const freq = extractFrequency(bandLabel);
  const author = params.author || 'Mateusz Mitek (System Linux_JEDI)';
  const baseMs = Date.parse(nowIso) || Date.now();
  const isWorld =
    params.globalWorldMode !== undefined
      ? params.globalWorldMode
      : /ca[łl]y\s+[śs]wiat|global\s+broadcast|civ-world/i.test(bandLabel);

  const seedIndices = isWorld ? [0, 1, 2, 3] : [9, 10, 11];
  const initialReplies: CivilianHyperspatialReply[] = seedIndices.map((poolIdx, idx) => {
    const tpl = CIVILIAN_RESPONDER_POOL[poolIdx];
    return {
      id: `civ-rep-${baseMs}-${idx}-${tpl.id}`,
      senderName: tpl.senderName,
      sector: tpl.sector,
      frequencyLabel: freq,
      distanceLabel: tpl.distanceLabel,
      text: tpl.buildReply(cleanMsg),
      timestamp: new Date(baseMs + idx * 700).toISOString(),
    };
  });

  return {
    id: `civ-tx-${baseMs}`,
    bandLabel,
    author,
    message: cleanMsg,
    startedAtIso: nowIso,
    lastUpdatedIso: nowIso,
    recipientsCount: isWorld ? 14820 : 148,
    broadcastScope: isWorld ? 'GLOBAL_WORLD_MULTICAST' : 'SOL_CIVILIAN',
    worldRelaysActive: isWorld ? 48 : 8,
    continentsCovered: isWorld ? 7 : 2,
    activeRelaysLabel: isWorld
      ? 'Global Broadcast Multicast · Cały Świat (48 Węzłów Ziemi · 7 Kontynentów + Orbita LEO)'
      : 'Sieć Przekaźników Cywilnych Orbita–Sol (8 Węzłów)',
    replies: initialReplies,
  };
}

export function upgradeCivilianSessionToGlobalWorld(
  session: CivilianHyperspatialBroadcastSession,
  nowIso: string = new Date().toISOString()
): CivilianHyperspatialBroadcastSession {
  if (session.broadcastScope === 'GLOBAL_WORLD_MULTICAST' && (session.worldRelaysActive ?? 0) >= 48) {
    return session;
  }
  const freq = extractFrequency(session.bandLabel);
  const worldSeed = CIVILIAN_RESPONDER_POOL.filter((r) => r.worldEarth).slice(0, 3).map((tpl, idx) => ({
    id: `civ-rep-world-${Date.now()}-${idx}-${tpl.id}`,
    senderName: tpl.senderName,
    sector: tpl.sector,
    frequencyLabel: freq,
    distanceLabel: tpl.distanceLabel,
    text: tpl.buildReply(session.message),
    timestamp: nowIso,
  }));
  return {
    ...session,
    broadcastScope: 'GLOBAL_WORLD_MULTICAST',
    worldRelaysActive: 48,
    continentsCovered: 7,
    activeRelaysLabel: 'Global Broadcast Multicast · Cały Świat (48 Węzłów Ziemi · 7 Kontynentów + Orbita LEO)',
    recipientsCount: Math.max(session.recipientsCount + 12400, 14820),
    lastUpdatedIso: nowIso,
    replies: [...session.replies, ...worldSeed].slice(-10),
  };
}

export function tickCivilianBroadcastSession(params: {
  session: CivilianHyperspatialBroadcastSession;
  tickIndex: number;
  nowIso?: string;
  addReply?: boolean;
}): {
  next: CivilianHyperspatialBroadcastSession;
  addedReply?: CivilianHyperspatialReply;
} {
  const { session, tickIndex } = params;
  const nowIso = params.nowIso || new Date().toISOString();
  const isWorld = session.broadcastScope === 'GLOBAL_WORLD_MULTICAST';
  const increment = isWorld ? 340 + ((tickIndex * 173) % 890) : 19 + ((tickIndex * 13) % 47);
  const nextRecipients = session.recipientsCount + increment;

  let nextReplies = session.replies.slice(-10);
  let addedReply: CivilianHyperspatialReply | undefined;

  if (params.addReply !== false) {
    const poolIdx = (session.replies.length + tickIndex + 3) % CIVILIAN_RESPONDER_POOL.length;
    const tpl = CIVILIAN_RESPONDER_POOL[poolIdx];
    const freq = extractFrequency(session.bandLabel);
    addedReply = {
      id: `civ-rep-${Date.now()}-${tickIndex}-${tpl.id}`,
      senderName: tpl.senderName,
      sector: tpl.sector,
      frequencyLabel: freq,
      distanceLabel: tpl.distanceLabel,
      text: tpl.buildReply(session.message),
      timestamp: nowIso,
    };
    nextReplies = [...nextReplies, addedReply].slice(-10);
  }

  return {
    next: {
      ...session,
      lastUpdatedIso: nowIso,
      recipientsCount: nextRecipients,
      replies: nextReplies,
    },
    addedReply,
  };
}

export function resolveCivilianDialogueResponder(
  userMessage: string,
  session?: CivilianHyperspatialBroadcastSession | null
): CivilianHyperspatialReply | null {
  if (!session || !Array.isArray(session.replies) || session.replies.length === 0) return null;
  const lower = (userMessage || '').toLowerCase();

  for (const rep of [...session.replies].reverse()) {
    const fullLower = rep.senderName.toLowerCase();
    const parts = rep.senderName.split('·').map((s) => s.trim().toLowerCase());
    if (lower.includes(fullLower) || parts.some((p) => p.length >= 4 && lower.includes(p))) {
      return rep;
    }
  }
  return null;
}

export function buildCivilianDialogueFallbackReply(params: {
  responder: CivilianHyperspatialReply;
  broadcastMessage: string;
  userMessage: string;
}): string {
  const { responder, broadcastMessage, userMessage } = params;
  const lower = userMessage.toLowerCase();
  if (/(status|jak\s+u|sytuacj|bezpiecz|pomoc)/.test(lower)) {
    return (
      `**[${responder.senderName} · ${responder.frequencyLabel} · ${responder.distanceLabel}]:** ` +
      `U nas wszystko w najlepszym porządku, Operatorze! W sektorze **${responder.sector}** wszystkie systemy działają wzorowo, ` +
      `a Wasza transmisja cywilna („${broadcastMessage.slice(0, 40)}…”) dotarła w trybie Global Broadcast Multicast bez żadnych zakłóceń.`
    );
  }
  return (
    `**[${responder.senderName} · Dialog na Paśmie Cywilnym ${responder.frequencyLabel}]:** ` +
    `Odbieramy bezpośrednio, Centrum Linux_JEDI! Dziękujemy za odpowiedź w naszym sektorze (**${responder.sector}**, odległość ${responder.distanceLabel}). ` +
    `Łączność cywilna na cały świat działa czysto i czekamy na kolejne wiadomości.`
  );
}
