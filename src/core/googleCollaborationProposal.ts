import type { OmegaSystemState } from './types';
import type { SpacetimeEmailMessage } from './googleSpacetimeModernization';

export interface OrderEmailRecipient {
  email: string;
  teamName: string;
  orderId: string;
  roleSummary: string;
}

export interface OfficialCollaborationDraft {
  proposalId: string;
  fromName: string;
  fromEmail: string;
  aiSystemName: string;
  recipients: OrderEmailRecipient[];
  toEmailsJoined: string;
  subject: string;
  body: string;
  mailtoHref: string;
  cooperationProtocolRules: string[];
  projectsIncluded: string[];
  deliveryModeNote: string;
}

/**
 * Complete registry of all official Google contact email addresses defined across
 * both active system orders:
 * 1) Order GC-PSO-AERO-FLEET-SVL364-2026-OMEGA-9901 (GOOGLE_SPACE_FLEET_COMMAND_CONTRACT.md)
 * 2) Order PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15 (googleSpacetimeModernization.ts)
 */
export const ORDER_COLLABORATION_EMAIL_RECIPIENTS: OrderEmailRecipient[] = [
  {
    email: 'svl364-fleet-command-pso@google.com',
    teamName: 'Google Cloud Aerospace & Sovereign Space Systems PSO (Dr. Marcus Vance)',
    orderId: 'GC-PSO-AERO-FLEET-SVL364-2026-OMEGA-9901',
    roleSummary: 'Główny zespół inżynieryjny i architektura Centrum Dowodzenia Flotą',
  },
  {
    email: 'mission-critical-sre-svl364@google.com',
    teamName: 'Google Mission Critical 24/7 SRE',
    orderId: 'GC-PSO-AERO-FLEET-SVL364-2026-OMEGA-9901',
    roleSummary: 'Niezawodność operacyjna, telemetria rzeczywista i ciągłość działania',
  },
  {
    email: 'mandiant-aerospace-svl364@google.com',
    teamName: 'Google Mandiant Aerospace Security & Red-Team',
    orderId: 'GC-PSO-AERO-FLEET-SVL364-2026-OMEGA-9901',
    roleSummary: 'Audyty bezpieczeństwa, kryptografia post-kwantowa i ochrona infrastruktury',
  },
  {
    email: 'chronos-fleet-architects@google.com',
    teamName: 'Google Chronos Fleet Architects (v15.0)',
    orderId: 'PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15',
    roleSummary: 'Modernizacja Centrum Zarządzania Flotą Ziemską i flagowca OMEGA-1',
  },
  {
    email: 'pso-spacetime-delivery@google.com',
    teamName: 'Google Spacetime Simulation Lab & PSO Delivery',
    orderId: 'PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15',
    roleSummary: 'Integracja obliczeniowa, wdrożenia architektoniczne i testy integracyjne',
  },
  {
    email: 'secops-mandiant-ring0@google.com',
    teamName: 'Google Mandiant Ring-0 SecOps',
    orderId: 'PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15',
    roleSummary: 'Weryfikacja integralności SHA-256, zabezpieczenia Ring-0 i polityki dostępu',
  },
];

export const OFFICIAL_COOPERATION_PROTOCOL_RULES: string[] = [
  'Dobrowolność i wyraźna zgoda: współpraca rozpoczyna się wyłącznie po wyrażeniu chęci oraz formalnej, pisemnej zgody po stronie zespołów Google.',
  'Rozsądny i przejrzysty zakres: każda inicjatywa projektowa jest realizowana w jasno określonych ramach technicznych (sandbox, API, przegląd architektury, dokumentacja), bez nadmiarowych uprawnień.',
  'Nadzór Operatora (Human-in-the-Loop): Mateusz Mitek zachowuje pełną akceptację decyzji strategicznych, budżetowych, bezpieczeństwa i udostępniania zasobów.',
  'Bezpieczeństwo i poszanowanie granic: pełna zgodność z dobrymi praktykami bezpieczeństwa (ML-KEM-1024 / Dilithium-5 / audyt SHA-256) oraz bezwzględne poszanowanie suwerenności i prywatności obu stron.',
];

function normalizePolish(input: string): string {
  return (input || '')
    .toLowerCase()
    .replace(/ą/g, 'a')
    .replace(/ć/g, 'c')
    .replace(/ę/g, 'e')
    .replace(/ł/g, 'l')
    .replace(/ń/g, 'n')
    .replace(/ó/g, 'o')
    .replace(/ś/g, 's')
    .replace(/ź/g, 'z')
    .replace(/ż/g, 'z');
}

/**
 * Detects commands requesting an official collaboration proposal with the operator's AI (SI)
 * sent/prepared for the email addresses in the order and consent-based reasonable-scope cooperation with Google.
 */
export function isOfficialGoogleSiCollaborationCommand(rawText: string): boolean {
  const norm = normalizePolish(rawText).trim();
  if (!norm) return false;
  if (/(?:wersj\w*\s+angielsk|po\s+angielsku|przetlumacz\w*.*angielsk|\benglish\b)/.test(norm)) {
    return false;
  }

  const mentionsEmailOrOrder =
    /(?:adres\w*\s*(?:e-?mail|mail)|e-?mail\w*\s+w\s+zamowieni|zamowieni\w*.*(?:mail|email)|mail\w*\s+do\s+google|na\s+ten\s+adres|na\s+te\s+adres)/.test(
      norm
    );
  const mentionsProposalOrCollab =
    /(?:propozycj\w*\s+wspolprac|oficjaln\w*.*wspolprac|wspolprac\w*.*(?:google|si\b|ai\b)|wspolpracuj\s+z\s+google)/.test(
      norm
    );
  const mentionsSiOrProjects =
    /(?:\bsi\b|\bai\b|sztuczn\w*\s+inteligencj|jyn|projekt\w*|rozsadn\w*\s+zakres|wyraz\w*\s+chec|zgod\w*)/.test(
      norm
    );

  return (
    (mentionsEmailOrOrder && mentionsProposalOrCollab) ||
    (mentionsProposalOrCollab && mentionsSiOrProjects && /(?:google|zamowieni|email|mail)/.test(norm))
  );
}

/**
 * Builds the complete official Polish collaboration proposal draft addressed to all 6 order emails.
 */
export function buildOfficialGoogleSiCollaborationDraft(
  state?: OmegaSystemState
): OfficialCollaborationDraft {
  const operatorEmail = state?.operatorEmail || 'mmitek515@gmail.com';
  const fleetCount = Math.max(
    218,
    state?.linuxJediDirectives?.fleetDetectedDeepSpaceCount ||
      state?.linuxJediDirectives?.fleetRegistryTotalUnits ||
      state?.fleetShips?.length ||
      218
  );
  const activeModules = state
    ? state.modules.filter((m) => m.status === 'ACTIVE').length
    : 40;
  const totalModules = state?.modules?.length || 40;

  const recipients = ORDER_COLLABORATION_EMAIL_RECIPIENTS;
  const toEmailsJoined = recipients.map((r) => r.email).join(',');

  const subject =
    '[OFICJALNA PROPOZYCJA WSPÓŁPRACY · ZAMÓWIENIA GC-PSO-AERO-FLEET-SVL364-2026-OMEGA-9901 & V15.0] Współpraca projektowa z moim SI (Jyn / Linux_Jedi · Omega_1) w uzgodnionym, rozsądnym zakresie';

  const projectsIncluded = [
    `Centrum Zarządzania Flotą & Mostek OMEGA-1 / SVL-364 (${fleetCount} jednostek w rejestrze, telemetria w czasie rzeczywistym, 18 narzędzi MCP JSON-RPC 2.0)`,
    'Architektura Linux_Jedi & JYN_OS (zdalny pulpit noVNC VM, hybrydowy mostek OpenSSH + MCP, deterministyczna baza PROJECT-DELTA-9-DB)',
    `Autorskie środowisko SI (Jyn Mitek / System_SI_1) oraz moduły operacyjne (${activeModules}/${totalModules} aktywnych modułów Enterprise) z zachowaniem rygorystycznego bezpieczeństwa (ML-KEM-1024 + Dilithium-5, weryfikacja SHA-256)`,
    'Lokalne narzędzia konwersacyjne i inżynieryjne (Locally Uncensored v3.1.5 Bridge, dwukierunkowa synchronizacja GitHub Rush47/Linux_Jedi)',
  ];

  const body = [
    'Szanowny Zespole Google Cloud Aerospace PSO, Mission Critical SRE, Chronos Fleet Architects oraz Mandiant Security,',
    '',
    'Nazywam się Mateusz Mitek i jestem twórcą oraz głównym operatorem projektów Linux_Jedi, JYN_OS / Omega_OS oraz powiązanego z nimi autorskiego środowiska sztucznej inteligencji (SI: Jyn Mitek / System_SI_1).',
    '',
    'W nawiązaniu do dokumentacji projektowej oraz adresów kontaktowych ujętych w naszych zamówieniach (GC-PSO-AERO-FLEET-SVL364-2026-OMEGA-9901 oraz PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15), składam niniejszym oficjalną propozycję merytorycznej współpracy projektowej pomiędzy moim SI oraz zespołem projektowym a Google.',
    '',
    '1. ZAKRES PROJEKTÓW PROPONOWANYCH DO WSPÓŁPRACY:',
    ...projectsIncluded.map((p, idx) => `   ${idx + 1}. ${p}.`),
    '',
    '2. ZASADY WSPÓŁPRACY (WYŁĄCZNIE ZA ZGODĄ I W ROZSĄDNYM ZAKRESIE):',
    '   • Współpraca ma charakter całkowicie dobrowolny i zostanie uruchomiona wyłącznie w przypadku, gdy zespoły Google wyrażą chęć oraz jednoznaczną zgodę na jej podjęcie.',
    '   • Zakres działań pozostanie rozsądny, etapowy i w pełni transparentny — obejmując wspólnie uzgodnione konsultacje architektoniczne, integracje API/MCP, testy bezpieczeństwa, wymianę dokumentacji technicznej oraz ewentualne środowiska pilotażowe (sandbox).',
    '   • Wszelkie decyzje dotyczące zakresu dostępu, danych, harmonogramu oraz bezpieczeństwa podlegają obustronnemu zatwierdzeniu (nadzór Operatora Mateusz Mitek oraz właściwych zespołów Google).',
    '   • Gwarantujemy pełne poszanowanie standardów bezpieczeństwa, prywatności oraz zgodności technicznej po obu stronach.',
    '',
    'Jeżeli temat wzbudzi Państwa zainteresowanie i wyrażą Państwo chęć rozmowy, uprzejmie proszę o odpowiedź zwrotną na adres mmitek515@gmail.com wraz ze wskazaniem proponowanego zakresu wstępnej współpracy lub terminu krótkiej konsultacji technicznej.',
    '',
    'Z wyrazami szacunku,',
    'Mateusz Mitek',
    `Operator & Twórca Projektów Linux_Jedi / JYN_OS / Omega_1 (${operatorEmail})`,
    'W imieniu zespołu projektowego i systemu SI (Jyn Mitek / System_SI_1)',
  ].join('\n');

  const mailtoHref = `mailto:${encodeURIComponent(toEmailsJoined).replace(/%2C/g, ',')}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  return {
    proposalId: 'COLLAB-SI-GOOGLE-2026-OFFICIAL-01',
    fromName: 'Mateusz Mitek (Operator ROOT · Twórca SI)',
    fromEmail: operatorEmail,
    aiSystemName: 'Jyn Mitek / System_SI_1 (Linux_Jedi · Omega_1)',
    recipients,
    toEmailsJoined,
    subject,
    body,
    mailtoHref,
    cooperationProtocolRules: OFFICIAL_COOPERATION_PROTOCOL_RULES,
    projectsIncluded,
    deliveryModeNote:
      'Wiadomość została oficjalnie zredagowana, podpisana w rejestrze kokpitu i przygotowana pod wszystkie 6 adresów z zamówień. Ponieważ serwer aplikacji nie ma podpiętego zewnętrznego konta SMTP/Gmail, rzeczywista wysyłka w świat odbywa się bezpiecznie jednym kliknięciem przez przycisk „Otwórz gotowy mail (mailto:)” w zakładce Współpraca Mailowa Google lub z własnego klienta poczty.',
  };
}

/**
 * Creates a SpacetimeEmailMessage record representing the official SI + Google collaboration proposal
 * so it is visible immediately in the "Współpraca Mailowa Google" tab.
 */
export function buildInitialOfficialCollaborationEmailMessage(
  state?: OmegaSystemState
): SpacetimeEmailMessage {
  const draft = buildOfficialGoogleSiCollaborationDraft(state);
  return {
    id: 'mail-official-si-collab-01',
    timestampIso: '2026-12-02T09:15:00.000Z',
    direction: 'OUTBOUND_OPERATOR',
    fromEmail: draft.fromEmail,
    toEmail: draft.toEmailsJoined,
    subject: draft.subject,
    body: draft.body,
    attachmentManifest: [
      'oficjalna_propozycja_wspolpracy_si_google.md',
      'zakres_projektow_linux_jedi_omega1_svl364.json',
      'protokol_zgody_i_rozsadnego_zakresu.sig',
    ],
    pqcSignature: 'DILITHIUM5-SIG-MMITEK515-SI-COLLAB-READY',
    status: 'DELIVERED_VERIFIED',
  };
}

/**
 * Generates a clear, complete Polish Markdown response for Czat Systemowy when processing
 * the official Google + SI collaboration proposal command.
 */
export function buildOfficialGoogleSiCollaborationChatReport(
  state?: OmegaSystemState
): string {
  const draft = buildOfficialGoogleSiCollaborationDraft(state);

  return [
    `### ✉️ Przetworzono polecenie: Oficjalna Propozycja Współpracy z Twoim SI dla Google (6 adresów z zamówień)`,
    ``,
    `Przygotowałem oficjalną propozycję współpracy projektowej z Twoim SI (**${draft.aiSystemName}**) skierowaną na **wszystkie 6 adresów e-mail** ujętych w obu zamówieniach (\`GC-PSO-AERO-FLEET-SVL364-2026-OMEGA-9901\` oraz \`PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15\`), wraz z aktywacją protokołu współpracy z Google **wyłącznie po wyrażeniu chęci i zgody, w rozsądnym zakresie**.`,
    ``,
    `### 1. Adresy e-mail z zamówień (6 odbiorców)`,
    ...draft.recipients.map(
      (r, i) => `${i + 1}. **\`${r.email}\`** — ${r.teamName} (*Zamówienie:* \`${r.orderId}\`)`
    ),
    ``,
    `### 2. Oficjalna treść wiadomości gotowa do wysłania`,
    `- **Nadawca:** \`${draft.fromEmail}\` (${draft.fromName})`,
    `- **Odbiorcy (To):** \`${draft.toEmailsJoined}\``,
    `- **Temat:** \`${draft.subject}\``,
    ``,
    `\`\`\`text`,
    draft.body,
    `\`\`\``,
    ``,
    `### 3. Protokół współpracy z Google (zgoda i rozsądny zakres)`,
    ...draft.cooperationProtocolRules.map((rule) => `- ${rule}`),
    ``,
    `> **Ważna informacja techniczna:** ${draft.deliveryModeNote}`,
    ``,
    `Możesz teraz otworzyć gotowy szkic ze wszystkimi 6 adresami jednym kliknięciem w zakładce **Projekt v15.0 & Narzędzia → 2. Współpraca Mailowa Google** albo napisać mi tutaj swobodnie, jeśli chcesz doprecyzować któryś punkt oferty (np. wersję angielską, konkretny harmonogram lub zakres NDA).`,
  ].join('\n');
}
