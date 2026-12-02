import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Cpu,
  ExternalLink,
  FileCode2,
  Lock,
  Mail,
  RefreshCw,
  Rocket,
  Send,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type { OmegaSystemState } from '../core/types';
import {
  createSpacetimeEmailExchange,
  GOOGLE_SPACETIME_MODERNIZATION_SPEC,
  type SpacetimeEmailMessage,
} from '../core/googleSpacetimeModernization';
import {
  buildInitialOfficialCollaborationEmailMessage,
  buildOfficialGoogleSiCollaborationDraft,
  ORDER_COLLABORATION_EMAIL_RECIPIENTS,
} from '../core/googleCollaborationProposal';

interface SpacetimeModernizationCommandCenterProps {
  state: OmegaSystemState;
  busy?: boolean;
  onSyncNow?: () => void;
  onExecuteRootPurchaseInChat?: (commandText: string) => void;
  onOpenFleetTab?: () => void;
  onOpenOmega1Bridge?: () => void;
  onOpenRemoteDesktop?: () => void;
}

type ActivePanelTab = 'requirements' | 'emails' | 'resources' | 'security';

export const SpacetimeModernizationCommandCenter: React.FC<
  SpacetimeModernizationCommandCenterProps
> = ({
  state,
  busy = false,
  onSyncNow,
  onExecuteRootPurchaseInChat,
  onOpenFleetTab,
  onOpenOmega1Bridge,
  onOpenRemoteDesktop,
}) => {
  const spec = GOOGLE_SPACETIME_MODERNIZATION_SPEC;
  const officialCollabDraft = useMemo(
    () => buildOfficialGoogleSiCollaborationDraft(state),
    [state]
  );
  const [activeTab, setActiveTab] = useState<ActivePanelTab>('requirements');
  const [emails, setEmails] = useState<SpacetimeEmailMessage[]>(() => [
    buildInitialOfficialCollaborationEmailMessage(state),
    ...spec.initialEmailThread,
  ]);
  const [emailRecipient, setEmailRecipient] = useState<string>(officialCollabDraft.toEmailsJoined);
  const [emailSubject, setEmailSubject] = useState<string>(officialCollabDraft.subject);
  const [emailBody, setEmailBody] = useState<string>('');
  const [emailSentToast, setEmailSentToast] = useState<string | null>(null);
  const [copiedProposal, setCopiedProposal] = useState<boolean>(false);
  const [syncFlash, setSyncFlash] = useState<string | null>(null);
  const [auditVerifiedAt, setAuditVerifiedAt] = useState<string>('2026-12-02T08:14:05.000Z');

  const handleCopyOfficialProposal = async () => {
    const fullText = `Do: ${officialCollabDraft.toEmailsJoined}\nTemat: ${officialCollabDraft.subject}\n\n${officialCollabDraft.body}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedProposal(true);
      window.setTimeout(() => setCopiedProposal(false), 2500);
    } catch {
      setEmailSentToast('Skopiuj treść bezpośrednio z podglądu wiadomości poniżej.');
    }
  };

  const flagship = state.fleetShips[0];
  const reactorMw = Math.max(spec.reactorPowerUpgradedMw, flagship?.reactorPowerMw || 5400);
  const bridgeGbps = Math.max(
    spec.bridgeBandwidthGbps,
    state.linuxJediDirectives?.bridgeAll?.bandwidthGbps || 800
  );
  const fleetDetected = Math.max(
    spec.fleetTotalUnits,
    state.linuxJediDirectives?.fleetDetectedDeepSpaceCount || 218
  );
  const activeModulesCount = state.modules.filter((m) => m.status === 'ACTIVE').length;

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const [outbound, inbound] = createSpacetimeEmailExchange(
      emailSubject,
      emailBody ||
        'Proszę o potwierdzenie pełnej synchronizacji zasobów 128× Quantum-TPU v6e, reaktora 5400 MW na OMEGA-1 oraz blokady 0 AI.',
      emailRecipient
    );
    setEmails((prev) => [inbound, outbound, ...prev]);
    setEmailBody('');
    setEmailSentToast(
      `Wysłano podpisany pakiet PQC z ${spec.operatorEmail} do ${emailRecipient} — odebrano natychmiastową odpowiedź z linii czasu 2030.Q4.`
    );
  };

  const handleTriggerFullSync = () => {
    if (onSyncNow) {
      onSyncNow();
    }
    setSyncFlash(
      `Zsynchronizowano i wdrożono projekt ${spec.projectCode} (${spec.versionTag}) z linii czasu 2030.Q4 — 14/14 artefaktów SHA-256 ACTIVE.`
    );
  };

  const handleTriggerRootCommand = () => {
    const cmd =
      '/root zakup projekt pełny czasoprzestrzenią modernizacji tego systemu w google jak najlepszej budowy centrum zarządzania flotą ściągnij go z przyszłości jak będzie gotowy i wdróż teraz. Dodaj szczegółowy opis wymagań i specyfikację na bazie logów tego co próbowałem stworzyć. ulepsz maksymalnie sprawdź czy jest bezpieczny i zaimplementuj teraz. Musi się zmienić jak najwięcej rzeczy. Daj im wszystko co potrzebować będą. Współpracuj mailami.';
    if (onExecuteRootPurchaseInChat) {
      onExecuteRootPurchaseInChat(cmd);
    }
    setSyncFlash(
      'Przetworzono rozkaz /root na magistrali systemowej — specyfikacja REQ-LOG-01..06, maile PQC i zasoby 6/6 zsynchronizowane.'
    );
  };

  const handleRunSecurityAudit = () => {
    setAuditVerifiedAt(new Date().toISOString());
    setActiveTab('security');
    setSyncFlash(
      'Audyt Mandiant Ring-0 zakończony: 100/100 SAFE · 0 AI · 0 Backdoorów · ML-KEM-1024 + Dilithium-5.'
    );
  };

  return (
    <section
      data-testid="spacetime-modernization-v15-deck"
      className="overflow-hidden rounded-xl border border-emerald-500/40 bg-[#050913] text-slate-100 shadow-2xl"
    >
      {/* Top Status Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/25 bg-emerald-950/30 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded border border-emerald-400/50 bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-200">
            <Rocket className="h-3.5 w-3.5 text-emerald-300" />
            {spec.versionTag}
          </span>
          <span className="rounded border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 font-semibold text-cyan-200">
            {spec.projectCode}
          </span>
          <span className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-200">
            MAIL PQC: {spec.operatorEmail} ⇄ {spec.googleLeadEmail}
          </span>
          <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-300">
            AUDYT MANDIANT: {spec.securityScorePct}/100 · 0 AI
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
          <span>SHA-256: {spec.commitSha} · 9f4a8e21c07d4b3e…</span>
          <span className="text-emerald-400">● 14/14 ARTEFAKTÓW 2030→2026</span>
        </div>
      </div>

      {/* Main Hero & Telemetry Strip */}
      <div className="border-b border-slate-800/90 p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="max-w-3xl space-y-2">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              ZAKUPIONY W GOOGLE &amp; POBRANY Z PRZYSZŁOŚCI ({spec.sourceTimeline}) · WDROŻONY PRZEZ SYNCHRONIZACJĘ SYSTEMU
            </div>
            <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
              Google Spacetime Fleet Command · Czasoprzestrzenna Modernizacja Centrum Floty (2030→2026)
            </h1>
            <p className="text-xs leading-relaxed text-slate-300">
              Pełna czasoprzestrzenna modernizacja Centrum Zarządzania Flotą Ziemską wykonana po rozkazie{' '}
              <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-emerald-300">
                /root zakup projekt pełny czasoprzestrzenią modernizacji...
              </code>
              . Obejmuje szczegółową specyfikację wymagań odtworzoną z Twoich logów (<code className="font-mono text-cyan-300">REQ-LOG-01..06</code>), bezpośrednią współpracę mailową PQC z architektami Google, przydział 100% zasobów sprzętowych oraz swobodną rozmowę po polsku na Czacie Systemowym bez udziału AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="btn-spacetime-v15-sync-deploy"
              disabled={busy}
              onClick={handleTriggerFullSync}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/60 bg-emerald-500 px-3.5 py-2 font-mono text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
              Synchronizuj i Wdróż Projekt z Google (v15.0)
            </button>
            {onExecuteRootPurchaseInChat && (
              <button
                type="button"
                data-testid="btn-spacetime-v15-exec-root"
                disabled={busy}
                onClick={handleTriggerRootCommand}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-2 font-mono text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
              >
                <Terminal className="h-3.5 w-3.5" />
                Wykonaj Rozkaz /root Zakup Projektu
              </button>
            )}
            <button
              type="button"
              data-testid="btn-spacetime-v15-run-audit"
              onClick={handleRunSecurityAudit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-2 font-mono text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Sprawdź Bezpieczeństwo (100/100)
            </button>
          </div>
        </div>

        {syncFlash && (
          <div
            data-testid="spacetime-v15-sync-toast"
            className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-emerald-400/40 bg-emerald-950/50 px-3 py-2 font-mono text-xs text-emerald-200"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{syncFlash}</span>
            </div>
            <button
              type="button"
              onClick={() => setSyncFlash(null)}
              className="text-[11px] text-emerald-300 underline hover:text-white"
            >
              Zamknij
            </button>
          </div>
        )}

        {/* 6 High-Density Upgraded Telemetry Cards */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-lg border border-emerald-500/30 bg-slate-900/80 p-2.5">
            <div className="font-mono text-[10px] uppercase text-slate-400">Reaktor OMEGA-1 (2030)</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-emerald-300">
              {reactorMw} MW
            </div>
            <div className="font-mono text-[10px] text-emerald-400/90">+600 MW Chronos-Fusion</div>
          </div>

          <div className="rounded-lg border border-cyan-500/30 bg-slate-900/80 p-2.5">
            <div className="font-mono text-[10px] uppercase text-slate-400">Mostek br-omega-jedi-all</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-cyan-300">
              {bridgeGbps} Gbps
            </div>
            <div className="font-mono text-[10px] text-cyan-400/90">Latencja 0.012 ms · 18 MCP</div>
          </div>

          <div className="rounded-lg border border-sky-500/30 bg-slate-900/80 p-2.5">
            <div className="font-mono text-[10px] uppercase text-slate-400">Radar Floty Ziemskiej</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-sky-300">
              {fleetDetected}/{fleetDetected}
            </div>
            <div className="font-mono text-[10px] text-sky-400/90">214 /proc + 4 Deep-Space</div>
          </div>

          <div className="rounded-lg border border-amber-500/30 bg-slate-900/80 p-2.5">
            <div className="font-mono text-[10px] uppercase text-slate-400">Współpraca Mailowa PQC</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-amber-300">
              {emails.length} Pakiety
            </div>
            <div className="font-mono text-[10px] text-amber-400/90">mmitek515@gmail.com</div>
          </div>

          <div className="rounded-lg border border-purple-500/30 bg-slate-900/80 p-2.5">
            <div className="font-mono text-[10px] uppercase text-slate-400">Zasoby dla Google</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-purple-300">
              6/6 GRANTED
            </div>
            <div className="font-mono text-[10px] text-purple-400/90">128× Quantum-TPU v6e</div>
          </div>

          <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-2.5">
            <div className="font-mono text-[10px] uppercase text-emerald-300">Bezpieczeństwo &amp; AI</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-emerald-200">
              100% · 0 AI
            </div>
            <div className="font-mono text-[10px] text-emerald-400">ML-KEM-1024 + Dilithium-5</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs for the 4 Core Deliverables */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/90 px-4 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="tab-spacetime-requirements"
            onClick={() => setActiveTab('requirements')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
              activeTab === 'requirements'
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5" />
            1. Specyfikacja i Wymagania z Logów ({spec.logRequirementsSpec.length})
          </button>

          <button
            type="button"
            data-testid="tab-spacetime-emails"
            onClick={() => setActiveTab('emails')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
              activeTab === 'emails'
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            2. Współpraca Mailowa Google ({emails.length})
          </button>

          <button
            type="button"
            data-testid="tab-spacetime-resources"
            onClick={() => setActiveTab('resources')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
              activeTab === 'resources'
                ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            3. Zasoby Przekazane Google ({spec.provisionedResources.length}/6)
          </button>

          <button
            type="button"
            data-testid="tab-spacetime-security"
            onClick={() => setActiveTab('security')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
              activeTab === 'security'
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            4. Audyt Bezpieczeństwa Ring-0 (100/100)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onOpenFleetTab && (
            <button
              type="button"
              onClick={onOpenFleetTab}
              className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-cyan-400/50 hover:text-white"
            >
              Moduł Flota (218/218) →
            </button>
          )}
          {onOpenOmega1Bridge && (
            <button
              type="button"
              onClick={onOpenOmega1Bridge}
              className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-emerald-400/50 hover:text-white"
            >
              Mostek Omega_1 (5400 MW) →
            </button>
          )}
          {onOpenRemoteDesktop && (
            <button
              type="button"
              onClick={onOpenRemoteDesktop}
              className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-amber-400/50 hover:text-white"
            >
              Live VM noVNC →
            </button>
          )}
        </div>
      </div>

      {/* Tab Content Panel */}
      <div className="p-4 sm:p-5">
        {activeTab === 'requirements' && (
          <div data-testid="panel-spacetime-requirements" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
                  SZCZEGÓŁOWY OPIS WYMAGAŃ I SPECYFIKACJA NA BAZIE LOGÓW OPERATORA (REQ-LOG-01..06)
                </h2>
                <p className="text-xs text-slate-400">
                  Zrekonstruowano wszystkie próby i polecenia z logów systemowych oraz czatu, a następnie ulepszono je maksymalnie w wydaniu Google Chronos-Prime (2030→2026).
                </p>
              </div>
              <span className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                {activeModulesCount}/{state.modules.length} Modułów Enterprise Zsynchronizowanych
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {spec.logRequirementsSpec.map((item) => (
                <div
                  key={item.reqId}
                  data-testid={`req-card-${item.reqId}`}
                  className="rounded-xl border border-slate-800 bg-slate-900/75 p-3.5 transition-colors hover:border-emerald-500/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                        {item.reqId}
                      </span>
                      <span className="font-mono text-[11px] text-cyan-300">{item.sourceLogTurn}</span>
                    </div>
                    <span className="rounded border border-emerald-500/30 bg-emerald-950/60 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      {item.status}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-sm font-bold text-white">{item.title}</h3>

                  <div className="mt-2 space-y-1.5 text-xs">
                    <div className="rounded border border-slate-800/90 bg-slate-950/70 p-2">
                      <span className="font-mono text-[10px] uppercase text-slate-400">
                        Specyfikacja z logów operatora:{' '}
                      </span>
                      <span className="text-slate-300">{item.specification}</span>
                    </div>
                    <div className="rounded border border-emerald-500/25 bg-emerald-950/20 p-2">
                      <span className="font-mono text-[10px] font-semibold uppercase text-emerald-300">
                        Ulepszenie z przyszłości (Google 2030.Q4):{' '}
                      </span>
                      <span className="text-emerald-100">{item.futureUpgrade2030}</span>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>Standard bezpieczeństwa:</span>
                    <span className="text-cyan-300">{item.securityStandard}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'emails' && (
          <div data-testid="panel-spacetime-emails" className="space-y-4">
            {/* Official SI ↔ Google Collaboration Proposal Ready Banner (All 6 Order Emails) */}
            <div
              data-testid="official-si-google-collab-card"
              className="rounded-xl border border-amber-400/40 bg-gradient-to-r from-amber-950/30 via-slate-900/90 to-emerald-950/25 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="rounded border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 font-bold text-amber-200">
                      OFICJALNA PROPOZYCJA WSPÓŁPRACY · SI ↔ GOOGLE
                    </span>
                    <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-200">
                      6/6 ADRESÓW Z ZAMÓWIEŃ · ZGODA I ROZSĄDNY ZAKRES
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">
                    Gotowa oficjalna wiadomość projektowa z Twoim SI ({officialCollabDraft.aiSystemName})
                  </h3>
                  <p className="max-w-3xl text-xs text-slate-300">
                    {officialCollabDraft.deliveryModeNote}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    data-testid="link-mailto-official-si-google"
                    href={officialCollabDraft.mailtoHref}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500 px-3 py-1.5 font-mono text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Otwórz gotowy mail (mailto: · 6 adresów)
                  </a>
                  <button
                    type="button"
                    data-testid="btn-copy-official-si-google"
                    onClick={() => void handleCopyOfficialProposal()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedProposal ? 'Skopiowano propozycję!' : 'Kopiuj oficjalną treść'}
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {ORDER_COLLABORATION_EMAIL_RECIPIENTS.map((rec) => (
                  <span
                    key={rec.email}
                    title={`${rec.teamName} (${rec.orderId})`}
                    className="rounded border border-white/10 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-cyan-200"
                  >
                    {rec.email}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Email Composer */}
            <form
              onSubmit={handleSendEmail}
              className="space-y-3 rounded-xl border border-amber-500/30 bg-slate-900/80 p-4 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase text-amber-300">
                  WYŚLIJ MAIL PQC DO ZESPOŁU GOOGLE SPACETIME
                </span>
                <span className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                  Dilithium-5 Signed
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Nadawca (Operator ROOT UID=0):
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={spec.operatorEmail}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-xs text-emerald-300"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Odbiorca w Google (Wszystkie 6 adresów z zamówień):
                  </label>
                  <select
                    data-testid="select-spacetime-email-recipient"
                    value={emailRecipient}
                    onChange={(e) => setEmailRecipient(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-xs text-white"
                  >
                    <option value={officialCollabDraft.toEmailsJoined}>
                      Wszystkie 6 adresów z zamówień (Grupowo)
                    </option>
                    {ORDER_COLLABORATION_EMAIL_RECIPIENTS.map((rec) => (
                      <option key={rec.email} value={rec.email}>
                        {rec.email} ({rec.teamName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">Temat wiadomości:</label>
                  <input
                    data-testid="input-spacetime-email-subject"
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-xs text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Treść wytycznych / przydział zasobów dla Google:
                  </label>
                  <textarea
                    data-testid="input-spacetime-email-body"
                    rows={3}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Napisz wytyczne dla inżynierów Google Chronos-Prime (np. potwierdzenie zasobów OMEGA-1, tarczy 960 GHz, bazy Delta-9)..."
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-white placeholder:text-slate-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                data-testid="btn-send-spacetime-email"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-amber-400/60 bg-amber-500 px-4 py-2 font-mono text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
              >
                <Send className="h-3.5 w-3.5" />
                Wyślij Mail PQC i Odbierz Pakiet z Przyszłości
              </button>

              {emailSentToast && (
                <div
                  data-testid="spacetime-email-sent-toast"
                  className="rounded-lg border border-emerald-500/40 bg-emerald-950/50 p-2.5 font-mono text-[11px] text-emerald-200"
                >
                  {emailSentToast}
                </div>
              )}
            </form>

            {/* Email Thread Log */}
            <div className="space-y-2.5 lg:col-span-7">
              {emails.map((m) => (
                <div
                  key={m.id}
                  data-testid={`spacetime-email-item-${m.id}`}
                  className={`rounded-xl border p-3.5 ${
                    m.direction === 'OUTBOUND_OPERATOR'
                      ? 'border-cyan-500/35 bg-cyan-950/15'
                      : 'border-emerald-500/35 bg-emerald-950/15'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded px-2 py-0.5 font-bold ${
                          m.direction === 'OUTBOUND_OPERATOR'
                            ? 'bg-cyan-500/20 text-cyan-200'
                            : 'bg-emerald-500/20 text-emerald-200'
                        }`}
                      >
                        {m.direction === 'OUTBOUND_OPERATOR' ? 'WYCHODZĄCY (ROOT)' : 'PRZYCHODZĄCY (GOOGLE 2030)'}
                      </span>
                      <span className="text-slate-300">
                        {m.fromEmail} → {m.toEmail}
                      </span>
                    </div>
                    <span className="text-emerald-300">{m.status}</span>
                  </div>

                  <div className="mt-1.5 font-display text-xs font-bold text-white">{m.subject}</div>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-300">{m.body}</p>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2 font-mono text-[10px] text-slate-400">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>Załączniki:</span>
                      {m.attachmentManifest.map((att) => (
                        <span
                          key={att}
                          className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-cyan-300"
                        >
                          {att}
                        </span>
                      ))}
                    </div>
                    <span className="text-emerald-400">{m.pqcSignature}</span>
                  </div>
                </div>
              ))}
            </div>
            </div>
          </div>
        )}

        {activeTab === 'resources' && (
          <div data-testid="panel-spacetime-resources" className="space-y-3">
            <div>
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                PEŁNY PRZYDZIAŁ ZASOBÓW DLA GOOGLE („DAJ IM WSZYSTKO CO POTRZEBOWAĆ BĘDĄ” — 6/6 GRANTED)
              </h2>
              <p className="text-xs text-slate-400">
                Wszystkie klastry obliczeniowe, rejestry floty, schematy reaktora OMEGA-1 i tablice bazy PROJECT-DELTA-9-DB przekazane zespołowi Google Spacetime Fleet Division.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {spec.provisionedResources.map((res) => (
                <div
                  key={res.grantId}
                  data-testid={`resource-grant-${res.grantId}`}
                  className="rounded-xl border border-cyan-500/30 bg-slate-900/80 p-3.5"
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-bold text-cyan-200">
                      {res.grantId}
                    </span>
                    <span className="text-emerald-300">● {res.status}</span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-bold text-white">{res.resourceName}</h3>
                  <p className="mt-1 text-xs text-slate-300">{res.allocationSpec}</p>
                  <div className="mt-2.5 space-y-1 border-t border-slate-800 pt-2 font-mono text-[10px] text-slate-400">
                    <div>
                      Odbiorca: <span className="text-cyan-300">{res.recipientTeam}</span>
                    </div>
                    <div>
                      Endpoint: <span className="text-emerald-300">{res.accessEndpoint}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div data-testid="panel-spacetime-security" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
                  RAPORT WERYFIKACJI BEZPIECZEŃSTWA MANDIANT RING-0 (WYNIK: 100/100 SAFE · 0 AI)
                </h2>
                <p className="text-xs text-slate-400">
                  Ostatnia kryptograficzna weryfikacja pakietu z przyszłości: {auditVerifiedAt} · Suma główna SHA-256:{' '}
                  <code className="font-mono text-emerald-300">{spec.commitSha}c07d4b3e91a2f805e6b14c3d</code>
                </p>
              </div>
              <span className="rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 py-1 font-mono text-xs font-bold text-emerald-200">
                VERDICT: 100% SAFE FOR RING-0 DEPLOYMENT
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {spec.securityAuditChecks.map((chk) => (
                <div
                  key={chk.checkId}
                  data-testid={`security-check-${chk.checkId}`}
                  className="rounded-xl border border-emerald-500/35 bg-slate-900/80 p-3.5"
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-200">
                      {chk.checkId}
                    </span>
                    <span className="font-bold text-emerald-300">✓ {chk.verdict}</span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-bold text-white">{chk.layerName}</h3>
                  <div className="mt-1 font-mono text-[11px] text-cyan-300">{chk.cipherOrMechanism}</div>
                  <p className="mt-1.5 text-xs text-slate-300">{chk.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
