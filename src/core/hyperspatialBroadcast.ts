import type {
  ChatInteractiveAction,
  ChatTurnMessage,
  FleetNotificationSeverity,
  OmegaSystemState,
} from './types';

export interface HyperspatialTransmissionSpec {
  id: string;
  callsign: string;
  sector: string;
  frequencyGHz: number;
  severity: FleetNotificationSeverity;
  beaconCode: string;
  title: string;
  body: string;
  followUpReplies: string[];
  telemetryMetrics?: {
    crewOrSouls: number;
    oxygenReserveHrs: number;
    hullIntegrityPct: number;
  };
}

export const HYPERSPATIAL_EMERGENCY_TRANSMISSIONS: HyperspatialTransmissionSpec[] = [
  {
    id: 'helios-4',
    callsign: 'Konwój Medyczny HELIOS-4',
    sector: 'Sektor Sol-Outer · Orbita Ganimedesa',
    frequencyGHz: 960.4,
    severity: 'CRITICAL',
    beaconCode: 'MAYDAY-HX-904',
    title: 'Awaria ekranu termicznego i dryf wektorowy po burzy jonowej',
    body:
      'Tu Konwój Medyczny HELIOS-4 (184 członków załogi i pacjentów). Po przejściu fali koronalnej straciliśmy stabilizację steru plazmowego 2 i 3 oraz 38% integralności ekranu termicznego. Nadajemy na paśmie alarmowym 960.4 GHz — prosimy Centrum Floty Ziemskiej o korektę trajektorii i eskortę.',
    followUpReplies: [
      'Rozumiem HELIOS-4 — kierujemy do Was krążownik wsparcia i korygujemy trajektorię. Podajcie stan kapsuł.',
      'HELIOS-4, jakie macie zapasy tlenu O2 i energii reaktora na najbliższe 4 godziny?',
    ],
    telemetryMetrics: { crewOrSouls: 184, oxygenReserveHrs: 4.5, hullIntegrityPct: 62 },
  },
  {
    id: 'orion-beta-7',
    callsign: 'Przekaźnik ORION-BETA-7',
    sector: 'Korytarz Tranzytowy Mars–Pallas',
    frequencyGHz: 961.8,
    severity: 'WARN',
    beaconCode: 'ALERT-SUBSPACE-412',
    title: 'Anomalia grawimetryczna zakłóca korytarz skoku hiperprzestrzennego',
    body:
      'Automatyczny Przekaźnik ORION-BETA-7 zgłasza wykrycie niestabilnego echa hiperprzestrzennego o amplitudzie +19.2 dB wzdłuż osi Mars–Pallas. Dwa frachtowce cywilne oczekują przed oknem tranzytowym na bezpieczne przekierowanie z Ring-0.',
    followUpReplies: [
      'ORION-BETA-7, prześlijcie wektory obu frachtowców — wyznaczymy bezpieczny korytarz z Omega_1.',
      'Rozpoczynamy zdalną stabilizację przekaźnika ORION-BETA-7 i skan pasma pHz.',
    ],
    telemetryMetrics: { crewOrSouls: 26, oxygenReserveHrs: 48, hullIntegrityPct: 91 },
  },
  {
    id: 'kepler-9',
    callsign: 'Stacja Orbitalna KEPLER-9',
    sector: 'Punkt Lagrange’a L4 · Ziemska Strefa Zewnętrzna',
    frequencyGHz: 959.2,
    severity: 'INFO',
    beaconCode: 'BEACON-PRIORITY-207',
    title: 'Prośba o pilną synchronizację kryptograficzną kluczy DQST i medykamentów',
    body:
      'Stacja Badawcza KEPLER-9 wywołuje Centrum Floty Ziemskiej. Nasz moduł łączności kwantowej wymaga odświeżenia kluczy ML-KEM-1024 po restarcie zasilania pomocniczego, a sektor kwarantanny prosi o okno dokowania dla transportu kriogenicznego.',
    followUpReplies: [
      'KEPLER-9, przydzielamy okno dokowania i wysyłamy świeże klucze sesyjne Ring-0.',
      'Potwierdzam odbiór, KEPLER-9 — podajcie priorytet ładunku i stan reaktorów pomocniczych.',
    ],
    telemetryMetrics: { crewOrSouls: 64, oxygenReserveHrs: 72, hullIntegrityPct: 97 },
  },
  {
    id: 'svl-118',
    callsign: 'Patrol Floty SVL-118 „Valkiria”',
    sector: 'Sektor Księżycowy Tycho–Mare Orientale',
    frequencyGHz: 962.5,
    severity: 'WARN',
    beaconCode: 'DISTRESS-TAC-519',
    title: 'Wykryto nieautoryzowaną boję zakłócającą pasmo ratunkowe',
    body:
      'Jednostka patrolowa SVL-118 melduje namierzenie dryfującej boi zagłuszającej niskiego pasma w rejonie Tycho. Sygnał jest tłumiony przez tarczę Ironclad 960 GHz, ale oczekujemy potwierdzenia rozkazu neutralizacji lub holowania do analizy w Delta-9.',
    followUpReplies: [
      'SVL-118, zabezpieczcie boję bez otwierania obudowy i przeholujcie do hangaru badawczego.',
      'Podajcie sygnaturę radiową obiektu i odległość od najbliższej bazy orbitalnej.',
    ],
    telemetryMetrics: { crewOrSouls: 18, oxygenReserveHrs: 36, hullIntegrityPct: 94 },
  },
  {
    id: 'cygnus-x2',
    callsign: 'Sonda Dalekiego Pasma CYGNUS-X2',
    sector: 'Rubież Sektora Sol · Pas Kuipera',
    frequencyGHz: 964.0,
    severity: 'CRITICAL',
    beaconCode: 'SOS-DEEP-881',
    title: 'Mikrometeoryt przebił bufor chłodzenia — transmisja awaryjna telemetrii',
    body:
      'Autonomiczna Sonda CYGNUS-X2 nadaje na kanale awaryjnym: mikrometeoryt naruszył obieg chłodzenia głównego nadajnika. Przełączyliśmy się na awaryjne kondensatory hiperprzestrzenne — mamy okno łączności na 14 minut, gotowi do przekazania pakietu pomiarów i odbioru komend.',
    followUpReplies: [
      'CYGNUS-X2, odbieramy pakiet pomiarów — przełączcie nadajnik w tryb impulsowy i oszczędzajcie moc.',
      'Sprawdzamy możliwość przekierowania najbliższej jednostki z rejestru floty w stronę Pasa Kuipera.',
    ],
    telemetryMetrics: { crewOrSouls: 0, oxygenReserveHrs: 0, hullIntegrityPct: 58 },
  },
  {
    id: 'ceres-alpha',
    callsign: 'Stacja Wydobywcza CERES-ALPHA',
    sector: 'Pas Planetoid · Krater Occator',
    frequencyGHz: 958.7,
    severity: 'WARN',
    beaconCode: 'ALERT-SEISMIC-304',
    title: 'Wstrząsy podpowierzchniowe w sektorze śluz towarowych 4–7',
    body:
      'Stacja CERES-ALPHA zgłasza serię mikrowstrząsów kriowulkanicznych przy śluzie towarowej nr 6. Zautomatyzowane barki rudy oczekują na pozwolenie odcumowania awaryjnego oraz zdalną weryfikację wektorów przez Centrum Floty Ziemskiej.',
    followUpReplies: [
      'CERES-ALPHA, zezwalamy na odcumowanie awaryjne barek i synchronizujemy korytarz wyjścia.',
      'Podajcie odczyty sejsmiczne i status załogi w sektorze śluz.',
    ],
    telemetryMetrics: { crewOrSouls: 92, oxygenReserveHrs: 24, hullIntegrityPct: 81 },
  },
  {
    id: 'vega-12',
    callsign: 'Frachtowiec Kwarcowy VEGA-12',
    sector: 'Trasa Ziemia–Europa · Węzeł Jowiszowy',
    frequencyGHz: 963.1,
    severity: 'INFO',
    beaconCode: 'RELAY-LINK-772',
    title: 'Przekazanie telemetrii magnetosfery i prośba o przelot tranzytowy',
    body:
      'Frachtowiec VEGA-12 przechodzi przez pas radiacyjny Jowisza z ładunkiem izotopów dla biokopuł orbitalnych. Prosimy mostek Linux_JEDI o potwierdzenie okna czasoprzestrzennego oraz bieżący raport osłon sektora.',
    followUpReplies: [
      'VEGA-12, potwierdzamy czyste okno tranzytowe i aktywną tarczę 960 GHz na podejściu.',
      'Prześlijcie stan kontenerów kriogenicznych przed wejściem na orbitę geostacjonarną.',
    ],
    telemetryMetrics: { crewOrSouls: 14, oxygenReserveHrs: 60, hullIntegrityPct: 95 },
  },
  {
    id: 'l2-bastion',
    callsign: 'Platforma Sensorowa L2-BASTION',
    sector: 'Punkt Lagrange’a L2 · Daleka Tarcza Ziemi',
    frequencyGHz: 965.3,
    severity: 'CRITICAL',
    beaconCode: 'PRIORITY-SCAN-990',
    title: 'Wykryto silny impuls grawitacyjny spoza ekliptyki — pilna triangulacja',
    body:
      'Platforma L2-BASTION zarejestrowała nieznany impuls subprzestrzenny trwający 420 ms na granicy sektora L2. Przesyłamy sygnaturę widma bezpośrednio do kanału Globalnego — wymagana natychmiastowa koordynacja nasłuchu i ewentualny dialog identyfikacyjny.',
    followUpReplies: [
      'L2-BASTION, przejmujemy sygnaturę impulsu do analizy w OMEGA-1 i otwieramy kanał zwrotny.',
      'Potwierdźcie kierunek azymutu i czy aktywować dodatkowe satelity nasłuchowe.',
    ],
    telemetryMetrics: { crewOrSouls: 11, oxygenReserveHrs: 32, hullIntegrityPct: 89 },
  },
  {
    id: 'altair-med-3',
    callsign: 'Prom Ewakuacyjny ALTAIR-MED-3',
    sector: 'Sektor Wenusjański · Orbita Górnych Chmur',
    frequencyGHz: 966.2,
    severity: 'CRITICAL',
    beaconCode: 'MAYDAY-EVAC-615',
    title: 'Spadek ciśnienia w śluzie pasażerskiej B — 42 pasażerów w skafandrach',
    body:
      'Tu Prom Ewakuacyjny ALTAIR-MED-3! Podczas odcumowania od platformy badawczej doszło do rozszczelnienia pierścienia śluzy B. 42 naukowców przebywa w grodzi awaryjnej — potrzebujemy natychmiastowej korekty wektora ratunkowego i asysty medycznej z OMEGA-1.',
    followUpReplies: [
      'ALTAIR-MED-3, uruchamiamy procedurę ratunkową i wysyłamy prom przechwytujący OMEGA-MED. Utrzymujcie gródź B zamkniętą!',
      'Podajcie aktualne ciśnienie w grodzi awaryjnej i pozostały czas pracy pochłaniaczy CO2.',
    ],
    telemetryMetrics: { crewOrSouls: 42, oxygenReserveHrs: 3.1, hullIntegrityPct: 68 },
  },
  {
    id: 'titan-drill-8',
    callsign: 'Baza Wiertnicza TITAN-DRILL-8',
    sector: 'Księżyc Saturna Tytan · Morze Krakena',
    frequencyGHz: 957.9,
    severity: 'CRITICAL',
    beaconCode: 'SOS-CRYO-338',
    title: 'Zalanie komory geotermalnej ciekłym metanem — odcięta załoga w module C',
    body:
      'Alarm z bazy TITAN-DRILL-8 na Tytanie: pęknięcie zaworu kriogenicznego odcięło 19 techników w module schronowym C. Zasilanie rezerwowe działa z akumulatorów izotopowych przez 6 godzin — wzywamy lądownik ratunkowy floty.',
    followUpReplies: [
      'TITAN-DRILL-8, słyszymy Was! Zdalnie odcinamy sekcję zaworu i kierujemy lądownik ciężki z orbity Saturna.',
      'Prześlijcie telemetrię termiczną modułu C oraz pozycję lądowiska rezerwowego.',
    ],
    telemetryMetrics: { crewOrSouls: 19, oxygenReserveHrs: 6.0, hullIntegrityPct: 54 },
  },
  {
    id: 'europa-ice-5',
    callsign: 'Batyskaf Podlodowy EUROPA-ICE-5',
    sector: 'Księżyc Jowisza Europa · Rów Conamara',
    frequencyGHz: 967.4,
    severity: 'CRITICAL',
    beaconCode: 'SOS-DEPTH-502',
    title: 'Zablokowany kabel światłowodowy na głębokości 14 km pod pokrywą lodu',
    body:
      'Jednostka badawcza EUROPA-ICE-5 melduje zakleszczenie manipulatora i utratę głównego kabla na głębokości 14 km pod lodem Europy. Transmisja przebija się przez przekaźnik akustyczno-hiperprzestrzenny — potrzebny impuls odblokowujący i zdalne wyliczenie prądów oceanicznych.',
    followUpReplies: [
      'EUROPA-ICE-5, pobieramy Waszą mapę sonarową i wyliczamy wektor uwolnienia dla silników manewrowych.',
      'Jakie jest aktualne zużycie ogniw wodorowych przy ogrzewaniu kabiny?',
    ],
    telemetryMetrics: { crewOrSouls: 7, oxygenReserveHrs: 9.4, hullIntegrityPct: 76 },
  },
  {
    id: 'luna-arc-11',
    callsign: 'Kompleks Tunelowy LUNA-ARC-11',
    sector: 'Księżyc · Biegun Południowy (Krater Shackleton)',
    frequencyGHz: 960.9,
    severity: 'WARN',
    beaconCode: 'ALERT-POWER-114',
    title: 'Zwarcie magistrali solarnej — 110 mieszkańców na zasilaniu rezerwowym',
    body:
      'Centrum LUNA-ARC-11 w kraterze Shackleton zgłasza awarię głównego konwertera mocy po uderzeniu odłamka regolitu. Uruchomiono reaktor rezerwowy, lecz prosimy o pilny zrzut kondensatorów i przekierowanie bezzałogowego wahadłowca zaopatrzeniowego.',
    followUpReplies: [
      'LUNA-ARC-11, przekierowujemy wahadłowiec zaopatrzeniowy z orbity Księżyca (ETA 18 min).',
      'Potwierdźcie temperaturę systemu podtrzymywania życia w sektorze mieszkalnym.',
    ],
    telemetryMetrics: { crewOrSouls: 110, oxygenReserveHrs: 18, hullIntegrityPct: 86 },
  },
  {
    id: 'solaris-lin-2',
    callsign: 'Liniowiec Pasażerski SOLARIS-LIN-2',
    sector: 'Trasa Ziemia–Mars · Punkt Przelotu Hohmanna',
    frequencyGHz: 963.7,
    severity: 'CRITICAL',
    beaconCode: 'MAYDAY-NAV-740',
    title: 'Utrata żyroskopu kwantowego — 312 pasażerów w ruchu rotacyjnym',
    body:
      'Liniowiec SOLARIS-LIN-2 z 312 osobami na pokładzie stracił synchronizację żyroskopu pierścieniowego w połowie trasy Ziemia–Mars. Kapsuły ratunkowe są w gotowości, ale potrzebujemy natychmiastowej korekty impulsowej z systemu Ring-0 Linux_JEDI.',
    followUpReplies: [
      'SOLARIS-LIN-2, przejmujemy zdalnie wektor kontry i wysyłamy dwa krążowniki eskorty na kurs przechwytujący.',
      'Prześlijcie prędkość kątową rotacji i potwierdźcie zapięcie pasażerów w sekcjach A–D.',
    ],
    telemetryMetrics: { crewOrSouls: 312, oxygenReserveHrs: 28, hullIntegrityPct: 82 },
  },
  {
    id: 'phobos-tug-6',
    callsign: 'Holownik Orbitalny PHOBOS-TUG-6',
    sector: 'Orbita Marsa · Strefa Dokowania Fobos-1',
    frequencyGHz: 961.1,
    severity: 'WARN',
    beaconCode: 'ALERT-DOCK-268',
    title: 'Dryfujący moduł zbiornika paliwa zagraża stacji Fobos-1',
    body:
      'Holownik PHOBOS-TUG-6 stracił linę magnetyczną podczas stabilizacji zbiornika LH2 o masie 420 ton. Obiekt dryfuje w stronę stacji Fobos-1 — wymagamy wsparcia wiązki ściągającej z najbliższego niszczyciela floty.',
    followUpReplies: [
      'PHOBOS-TUG-6, wysyłamy wsparcie holownicze z orbity Marsa i otwieramy korytarz przechwycenia.',
      'Podajcie względną prędkość zbiornika i kierunek dryfu wobec stacji Fobos-1.',
    ],
    telemetryMetrics: { crewOrSouls: 8, oxygenReserveHrs: 40, hullIntegrityPct: 92 },
  },
  {
    id: 'enceladus-lab-1',
    callsign: 'Obserwatorium ENCELADUS-LAB-1',
    sector: 'Saturn · Gejzery Bieguna Południowego Enceladusa',
    frequencyGHz: 964.8,
    severity: 'WARN',
    beaconCode: 'DISTRESS-PLUME-451',
    title: 'Oblodzenie anten kierunkowych po nagłej erupcji gejzeru kriogenicznego',
    body:
      'Załoga ENCELADUS-LAB-1 (12 badaczy) przeszła na awaryjną antenę hiperprzestrzenną po zasypaniu głównej czaszy cząstkami lodu. System grzania potrzebuje sekwencji przesterowania mocy z Centrum Floty Ziemskiej.',
    followUpReplies: [
      'ENCELADUS-LAB-1, przesyłamy bezpieczny profil podgrzewania dysz antenowych i rezerwujemy kanał zapasowy.',
      'Sprawdźcie szczelność śluzy obserwacyjnej oraz poziom energii ogniw paliwowych.',
    ],
    telemetryMetrics: { crewOrSouls: 12, oxygenReserveHrs: 22, hullIntegrityPct: 88 },
  },
  {
    id: 'callisto-relay-9',
    callsign: 'Szpital Polowy CALLISTO-RELAY-9',
    sector: 'Księżyc Jowisza Kallisto · Baza Valhalla',
    frequencyGHz: 965.9,
    severity: 'CRITICAL',
    beaconCode: 'MAYDAY-MED-829',
    title: 'Przeciążenie respiratorów po awarii filtra atmosferycznego w skrzydle II',
    body:
      'Szpital Polowy CALLISTO-RELAY-9 (96 pacjentów i personelu) zgłasza krytyczny spadek wydolności filtrów O2 w skrzydle II po zapyleniu krzemianowym. Pilnie prosimy o zrzut butli medycznych i instrukcję przełączenia zaworów z Omega_1.',
    followUpReplies: [
      'CALLISTO-RELAY-9, kierujemy szybki transport medyczny z sektora Jowiszowego i otwieramy linię wsparcia technicznego.',
      'Przełączcie skrzydło II na obieg zamknięty z reaktora B i potwierdźcie poziom nasycenia O2.',
    ],
    telemetryMetrics: { crewOrSouls: 96, oxygenReserveHrs: 5.2, hullIntegrityPct: 79 },
  },
];

export function extractHyperspatialCallsignKey(msg: Pick<ChatTurnMessage, 'author' | 'fleetNotification' | 'text'>): string {
  const shipId = msg.fleetNotification?.shipId?.trim().toLowerCase();
  if (shipId) {
    return shipId;
  }
  const authorLower = (msg.author || '').toLowerCase();
  const matchedSpec = HYPERSPATIAL_EMERGENCY_TRANSMISSIONS.find(
    (s) =>
      authorLower.includes(s.callsign.toLowerCase()) ||
      authorLower.includes(s.id.toLowerCase()) ||
      (msg.text || '').toLowerCase().includes(s.beaconCode.toLowerCase())
  );
  if (matchedSpec) return matchedSpec.id;
  return authorLower || 'unknown';
}

export function normalizeEmergencyBodySignature(text: string): string {
  return String(text || '')
    .replace(/\[RX\s*#\d+\]/gi, '')
    .replace(/`[0-9.]+\s*GHz`/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140)
    .toLowerCase();
}

function isAutoEmergencyBroadcastMessage(msg: ChatTurnMessage): boolean {
  if (msg.role === 'operator') return false;
  if (msg.id.startsWith('hyper-rx-reply') || msg.id.startsWith('civ-')) return false;
  if (msg.intentCategory === 'hyperspatial_emergency_dialogue' || msg.intentCategory === 'civilian_hyperspatial_dialogue') {
    return false;
  }
  return msg.aiPersonaId === 'hyperspatial_broadcast' || msg.id.startsWith('hyper-rx-');
}

export function isSpecUnderRescueOrDialogue(params: {
  spec: HyperspatialTransmissionSpec;
  recentMonitorMessages?: ChatTurnMessage[];
  rescueMissionsActive?: string[];
}): boolean {
  const { spec, recentMonitorMessages = [], rescueMissionsActive = [] } = params;
  const idClean = spec.id.toLowerCase();
  const idSpace = idClean.replace(/-/g, ' ');
  const callLower = spec.callsign.toLowerCase();
  const shortToken = idClean.split('-')[0];

  for (const mission of rescueMissionsActive) {
    const mLower = mission.toLowerCase();
    if (
      mLower.includes(idClean) ||
      mLower.includes(idSpace) ||
      mLower.includes(callLower) ||
      (shortToken.length >= 4 && mLower.includes(shortToken))
    ) {
      return true;
    }
  }

  for (const m of recentMonitorMessages) {
    if (m.channelId !== 'monitor') continue;
    const isOperatorOrReply =
      m.role === 'operator' ||
      m.id.startsWith('hyper-rx-reply') ||
      m.intentCategory === 'hyperspatial_emergency_dialogue';
    if (!isOperatorOrReply) continue;
    const combined = `${m.author || ''} ${m.text || ''}`.toLowerCase();
    if (
      combined.includes(idClean) ||
      combined.includes(idSpace) ||
      combined.includes(callLower) ||
      combined.includes(spec.beaconCode.toLowerCase()) ||
      (shortToken.length >= 5 && combined.includes(shortToken))
    ) {
      return true;
    }
  }

  return false;
}

export function buildHyperspatialBroadcastMessage(params: {
  spec: HyperspatialTransmissionSpec;
  fleetCount: number;
  id?: string;
  timestampIso?: string;
  sequenceNum?: number;
  underRescue?: boolean;
  dynamicTelemetryNote?: string;
}): ChatTurnMessage {
  const { spec, sequenceNum, underRescue, dynamicTelemetryNote, fleetCount } = params;
  const ts = params.timestampIso || new Date().toISOString();
  const id = params.id || `hyper-rx-${Date.now()}-${spec.id}`;
  const liveCycleTag =
    typeof sequenceNum === 'number' && sequenceNum > 0 ? ` · [RX #${sequenceNum}]` : '';
  const freqDisplay =
    typeof sequenceNum === 'number' && sequenceNum > 0
      ? Number((spec.frequencyGHz + ((sequenceNum % 5) * 0.1 - 0.2)).toFixed(1))
      : spec.frequencyGHz;
  const primaryReplyPrompt = `Odpowiedz nadawcy [${spec.callsign}] (${spec.sector}): Potwierdzamy odbiór transmisji ${spec.beaconCode} na ${freqDisplay} GHz — nawiązujemy bezpośredni dialog. Jaki jest Wasz aktualny status?`;

  const rescueActionLabel = underRescue ? 'Aktualizuj ratunek' : 'Wyślij ratunek';
  const rescueActionPayload = underRescue
    ? `@${spec.callsign} Sprawdzamy postęp akcji ratunkowej w sektorze ${spec.sector} (Flota ${fleetCount} jednostek Ring-0). Podajcie ETA ewakuacji i parametry stabilizacji.`
    : `Wyślij misję ratunkową i eskortę floty do [${spec.callsign}] (${spec.sector}) — sygnał ${spec.beaconCode} na ${freqDisplay} GHz. Przechodzimy na priorytet ratowania załogi!`;

  const actions: ChatInteractiveAction[] = [
    {
      id: `hyper-reply-${spec.id}`,
      label: `Odpowiedz: ${spec.callsign.split(' ')[0]}`,
      kind: 'prompt',
      payload: primaryReplyPrompt,
      actionType: 'fleet_sync',
      tone: spec.severity === 'CRITICAL' ? 'rose' : spec.severity === 'WARN' ? 'amber' : 'cyan',
    },
    {
      id: `hyper-dialog-${spec.id}`,
      label: 'Nawiąż dialog',
      kind: 'prompt',
      payload: `@${spec.callsign} Zgłasza się Centrum Dowodzenia Linux_JEDI (ROOT UID=0). Odbieramy Wasz sygnał ${spec.beaconCode} — przechodzimy na kanał dialogowy.`,
      actionType: 'fleet_sync',
      tone: 'emerald',
    },
    {
      id: `hyper-rescue-${spec.id}`,
      label: rescueActionLabel,
      kind: 'prompt',
      payload: rescueActionPayload,
      actionType: 'fleet_sync',
      tone: underRescue ? 'cyan' : 'rose',
    },
  ];

  const mainNarrative = underRescue
    ? `**Aktualizacja akcji ratunkowej [${spec.callsign}]:** Eskorta z Centrum Floty Ziemskiej (${fleetCount} jednostek Ring-0) nawiązała śledzenie wektora w rejonie **${spec.sector}**. Załoga stabilizuje sekcje krytyczne i utrzymuje ciągły kanał zwrotny z mostkiem Linux_JEDI.`
    : spec.body;

  const telemetryLine = dynamicTelemetryNote ? `\n• **Telemetria na żywo:** ${dynamicTelemetryNote}` : '';
  const statusLine = underRescue
    ? 'MISJA RATUNKOWA W TOKU · Stabilizacja i dialog LIVE'
    : 'WYMAGANA POMOC · Gotowy na odpowiedź, dialog i wysyłkę ratunku';

  return {
    id,
    role: 'jyn',
    author: spec.callsign,
    aiPersonaId: 'hyperspatial_broadcast',
    channelId: 'monitor',
    timestamp: ts,
    text: `${mainNarrative}\n\n• **Sektor:** ${spec.sector}\n• **Kod alarmu:** \`${spec.beaconCode}\` · **Pasmo:** \`${freqDisplay} GHz\`${liveCycleTag}${telemetryLine}\n• **Status:** ${statusLine}`,
    intentCategory: 'hyperspatial_emergency_broadcast',
    model: `Hyper-Spatial Auto-RX · ${freqDisplay} GHz`,
    executionMs: 0.4,
    fleetNotification: {
      id: `ntf-${id}`,
      timestamp: ts,
      severity: underRescue && spec.severity === 'CRITICAL' ? 'WARN' : spec.severity,
      shipId: spec.id,
      shipName: spec.callsign,
      title: underRescue ? `${spec.beaconCode} · Ratunek w toku` : `${spec.beaconCode} · ${spec.title}`,
      message: spec.sector,
      metricLabel: 'Pasmo RX',
      metricValue: `${freqDisplay} GHz`,
    },
    interactiveActions: actions,
    quickReplies: spec.followUpReplies.slice(0, 2),
  };
}

function formatDynamicTelemetryNote(
  spec: HyperspatialTransmissionSpec,
  sequenceNum: number,
  underRescue: boolean
): string {
  const metrics = spec.telemetryMetrics || { crewOrSouls: 24, oxygenReserveHrs: 14, hullIntegrityPct: 82 };
  const driftDelta = Number((0.4 + ((sequenceNum * 7 + spec.id.length * 3) % 29) * 0.1).toFixed(1));
  const signalDb = -42 + ((sequenceNum * 3 + spec.frequencyGHz * 10) % 14);
  if (underRescue) {
    const etaMin = 3 + ((sequenceNum * 5 + spec.id.length) % 16);
    const hullRecovered = Math.min(99, metrics.hullIntegrityPct + 8 + (sequenceNum % 9));
    return `Eskorta ETA ${etaMin} min · Integralność osłon ${hullRecovered}% · Poziom sygnału ${signalDb} dBm`;
  }
  const soulsText = metrics.crewOrSouls > 0 ? `${metrics.crewOrSouls} osób na pokładzie` : 'Sonda bezzałogowa';
  const o2Text =
    metrics.oxygenReserveHrs > 0
      ? `Rezerwa O2: ${Math.max(1.2, Number((metrics.oxygenReserveHrs - (sequenceNum % 3) * 0.3).toFixed(1)))} h`
      : `Bufor mocy: ${48 - (sequenceNum % 15)}%`;
  return `${soulsText} · ${o2Text} · Kadłub ${metrics.hullIntegrityPct}% · Dryf ${driftDelta} m/s · Sygnał ${signalDb} dBm`;
}

export function buildAutoHyperspatialLiveTransmission(params: {
  cursor: number;
  fleetCount: number;
  recentMonitorMessages?: ChatTurnMessage[];
  rescueMissionsActive?: string[];
  timestampIso?: string;
}): { spec: HyperspatialTransmissionSpec; message: ChatTurnMessage; nextCursor: number } {
  const total = HYPERSPATIAL_EMERGENCY_TRANSMISSIONS.length;
  const normalized = Math.max(0, Math.floor(params.cursor));
  const recentMonitor = (params.recentMonitorMessages || []).filter((m) => m.channelId === 'monitor');
  const recentAutoBroadcasts = recentMonitor.filter(isAutoEmergencyBroadcastMessage);
  const cooldownWindow = Math.min(total - 2, 12);
  const recentCallsignCooldown = new Set(
    recentAutoBroadcasts.slice(-cooldownWindow).map((m) => extractHyperspatialCallsignKey(m))
  );
  const recentBodySignatures = new Set(
    recentAutoBroadcasts.slice(-16).map((m) => normalizeEmergencyBodySignature(m.text))
  );
  const lastBroadcast = recentAutoBroadcasts[recentAutoBroadcasts.length - 1];
  const lastCallsignId = lastBroadcast ? extractHyperspatialCallsignKey(lastBroadcast) : '';

  const candidates: Array<{ spec: HyperspatialTransmissionSpec; idx: number; underRescue: boolean }> = [];
  for (let i = 0; i < total; i++) {
    const idx = (normalized + i) % total;
    const spec = HYPERSPATIAL_EMERGENCY_TRANSMISSIONS[idx];
    const underRescue = isSpecUnderRescueOrDialogue({
      spec,
      recentMonitorMessages: recentMonitor,
      rescueMissionsActive: params.rescueMissionsActive,
    });
    candidates.push({ spec, idx, underRescue });
  }

  // Priority 1: Not in recent 12-broadcast cooldown AND NOT yet rescued/contacted
  let chosen = candidates.find((c) => !recentCallsignCooldown.has(c.spec.id) && !c.underRescue);
  // Priority 2: Not in recent 12-broadcast cooldown (allows progressive rescue update once cooldown elapsed)
  if (!chosen) {
    chosen = candidates.find((c) => !recentCallsignCooldown.has(c.spec.id));
  }
  // Priority 3: At minimum never repeat the last emitted author back-to-back
  if (!chosen) {
    chosen = candidates.find((c) => c.spec.id !== lastCallsignId) || candidates[0];
  }

  const sequenceNum = normalized + 1;
  const ts = params.timestampIso || new Date().toISOString();

  // Guarantee non-duplicate body signature across recent alerts
  let effectiveSeq = sequenceNum;
  let dynamicTelemetryNote = formatDynamicTelemetryNote(chosen.spec, effectiveSeq, chosen.underRescue);
  let candidateMsg = buildHyperspatialBroadcastMessage({
    spec: chosen.spec,
    fleetCount: params.fleetCount,
    id: `hyper-rx-${Date.now()}-${effectiveSeq}-${chosen.spec.id}`,
    timestampIso: ts,
    sequenceNum: effectiveSeq,
    underRescue: chosen.underRescue,
    dynamicTelemetryNote,
  });

  let guardAttempt = 0;
  while (recentBodySignatures.has(normalizeEmergencyBodySignature(candidateMsg.text)) && guardAttempt < 5) {
    guardAttempt += 1;
    effectiveSeq += guardAttempt;
    dynamicTelemetryNote = formatDynamicTelemetryNote(chosen.spec, effectiveSeq, chosen.underRescue);
    candidateMsg = buildHyperspatialBroadcastMessage({
      spec: chosen.spec,
      fleetCount: params.fleetCount,
      id: `hyper-rx-${Date.now()}-${sequenceNum}-${chosen.spec.id}`,
      timestampIso: ts,
      sequenceNum,
      underRescue: chosen.underRescue,
      dynamicTelemetryNote: `${dynamicTelemetryNote} · Sektor skanu #${sequenceNum + guardAttempt}`,
    });
  }

  return {
    spec: chosen.spec,
    message: candidateMsg,
    nextCursor: chosen.idx + 1 + Math.floor(normalized / total) * total,
  };
}

export function shouldSkipAutoHyperspatialEmission(params: {
  recentMonitorMessages: ChatTurnMessage[];
  nowMs?: number;
  minIntervalMs?: number;
}): { skip: boolean; reason?: string } {
  const nowMs = params.nowMs ?? Date.now();
  const minIntervalMs = params.minIntervalMs ?? 25_000;
  const recentMonitor = params.recentMonitorMessages.filter((m) => m.channelId === 'monitor');
  const recentAuto = recentMonitor.filter(isAutoEmergencyBroadcastMessage);
  const latest = recentAuto[recentAuto.length - 1];
  if (latest?.timestamp) {
    const latestMs = Date.parse(latest.timestamp);
    if (Number.isFinite(latestMs) && nowMs - latestMs < minIntervalMs) {
      return { skip: true, reason: 'cooldown_interval_active' };
    }
  }
  return { skip: false };
}

/**
 * Collapses historical looping emergency broadcasts in Kanał Globalny (monitor)
 * so every vessel keeps only its latest unique alert while preserving every
 * operator message, emergency dialogue reply, and civilian broadcast.
 */
export function deduplicateLoopingHyperspatialMessages(
  messages: ChatTurnMessage[],
  maxUniqueEmergencyCards = 14
): { messages: ChatTurnMessage[]; removedCount: number } {
  const seenCallsigns = new Set<string>();
  const seenSignatures = new Set<string>();
  const emergencyKeptReversed: ChatTurnMessage[] = [];
  const keepIndices = new Set<number>();

  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.channelId !== 'monitor' || !isAutoEmergencyBroadcastMessage(msg)) {
      keepIndices.add(i);
      continue;
    }

    const callsignKey = extractHyperspatialCallsignKey(msg);
    const sig = normalizeEmergencyBodySignature(msg.text);
    if (seenCallsigns.has(callsignKey) || seenSignatures.has(sig)) {
      continue;
    }
    if (emergencyKeptReversed.length >= maxUniqueEmergencyCards) {
      continue;
    }
    seenCallsigns.add(callsignKey);
    seenSignatures.add(sig);
    emergencyKeptReversed.push(msg);
    keepIndices.add(i);
  }

  const deduped = messages.filter((_, idx) => keepIndices.has(idx));
  return {
    messages: deduped,
    removedCount: messages.length - deduped.length,
  };
}

export function seedInitialHyperspatialBroadcasts(
  existingMessages: ChatTurnMessage[],
  state: OmegaSystemState
): { messages: ChatTurnMessage[]; added: number } {
  const existingIds = new Set(existingMessages.map((m) => m.id));
  const monitorCount = existingMessages.filter((m) => m.channelId === 'monitor').length;
  if (monitorCount >= 3) {
    return { messages: existingMessages, added: 0 };
  }

  const fleetCount = Math.max(
    state.fleetShips.length,
    state.linuxJediDirectives?.fleetRegistryTotalUnits || 0
  );
  const baseMs = Date.now() - 180_000;
  const toAdd: ChatTurnMessage[] = [];
  for (let i = 0; i < 3; i++) {
    const spec = HYPERSPATIAL_EMERGENCY_TRANSMISSIONS[i];
    const seedId = `hyper-rx-seed-${spec.id}`;
    if (existingIds.has(seedId)) continue;
    const underRescue = isSpecUnderRescueOrDialogue({
      spec,
      recentMonitorMessages: existingMessages,
      rescueMissionsActive: state.linuxJediDirectives?.rescueMissionsActive,
    });
    toAdd.push(
      buildHyperspatialBroadcastMessage({
        spec,
        fleetCount,
        id: seedId,
        timestampIso: new Date(baseMs + i * 45_000).toISOString(),
        underRescue,
        dynamicTelemetryNote: formatDynamicTelemetryNote(spec, i + 1, underRescue),
      })
    );
  }
  if (toAdd.length === 0) {
    return { messages: existingMessages, added: 0 };
  }
  return {
    messages: [...existingMessages, ...toAdd],
    added: toAdd.length,
  };
}

export function resolveHyperspatialDialogueTarget(
  userMessage: string,
  recentMonitorMessages: ChatTurnMessage[]
): HyperspatialTransmissionSpec | null {
  const text = (userMessage || '').trim();
  const lower = text.toLowerCase();

  for (const spec of HYPERSPATIAL_EMERGENCY_TRANSMISSIONS) {
    const callLower = spec.callsign.toLowerCase();
    const idToken = spec.id.toLowerCase();
    const idSpace = idToken.replace(/-/g, ' ');
    const codeLower = spec.beaconCode.toLowerCase();
    if (
      lower.includes(callLower) ||
      lower.includes(idToken) ||
      lower.includes(idSpace) ||
      lower.includes(codeLower)
    ) {
      return spec;
    }
  }

  const lastBroadcast = [...recentMonitorMessages]
    .reverse()
    .find((m) => m.channelId === 'monitor' && m.aiPersonaId === 'hyperspatial_broadcast');
  if (lastBroadcast) {
    const byAuthor = HYPERSPATIAL_EMERGENCY_TRANSMISSIONS.find(
      (s) => s.callsign.toLowerCase() === (lastBroadcast.author || '').toLowerCase()
    );
    if (byAuthor) return byAuthor;
  }

  return HYPERSPATIAL_EMERGENCY_TRANSMISSIONS[0];
}

export function buildHyperspatialDialogueFallbackReply(params: {
  spec: HyperspatialTransmissionSpec;
  userMessage: string;
  fleetCount: number;
}): string {
  const { spec, userMessage, fleetCount } = params;
  const lower = userMessage.toLowerCase();

  if (/(wsparc|eskort|ratunk|misj|korytarz|koordynat|pomoc)/.test(lower)) {
    return (
      `**[${spec.callsign} · Odpowiedź bezpośrednia na ${spec.frequencyGHz} GHz]:** Potwierdzamy odbiór koordynatów wsparcia i misji ratunkowej z Centrum Floty Ziemskiej (${fleetCount} jednostek w sieci Ring-0). ` +
      `Nasz transponder w strefie **${spec.sector}** zsynchronizował korytarz podejścia i utrzymuje otwarty kanał dialogowy na żywo. Przekazujemy aktualizację wektora co 5 sekund.`
    );
  }
  if (/(stan|za[łl]og|uszkodz|tlen|reaktor|raport|eta)/.test(lower)) {
    const crewInfo =
      spec.telemetryMetrics && spec.telemetryMetrics.crewOrSouls > 0
        ? `Wszyscy (${spec.telemetryMetrics.crewOrSouls} osób) są zlokalizowani w bezpiecznych przedziałach ciśnieniowych`
        : 'Instrumenty pokładowe są stabilne i zasilane z szyny awaryjnej';
    return (
      `**[${spec.callsign} · Raport zwrotny · ${spec.beaconCode}]:** ${crewInfo}, a reaktory pomocnicze pracują na 84% obciążenia nominalnego. ` +
      `Utrzymujemy łączność dwukierunkową w sektorze **${spec.sector}** — czekamy na kolejne dyspozycje z mostka System Linux_JEDI.`
    );
  }
  return (
    `**[${spec.callsign} · Kanał Hiperprzestrzenny ${spec.frequencyGHz} GHz]:** Odbieramy Waszą wiadomość głośno i wyraźnie, Centrum Linux_JEDI! ` +
    `Połączenie dwukierunkowe dla sygnału \`${spec.beaconCode}\` w rejonie **${spec.sector}** zostało ustabilizowane. Jakie parametry lub manewry mamy teraz potwierdzić?`
  );
}
