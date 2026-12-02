import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSpacetimeModernizationDeploymentReport,
  createSpacetimeEmailExchange,
  GOOGLE_SPACETIME_MODERNIZATION_SPEC,
  isSpacetimeModernizationPurchaseCommand,
} from './googleSpacetimeModernization';
import { executeDeterministicSystemChatTurn } from './systemCommandChat';
import { OmegaKernelStore } from './omegaKernel';

test('GOOGLE_SPACETIME_MODERNIZATION_SPEC contains full requirements from logs, resource grants, PQC email collaboration, and 100/100 security audit', () => {
  assert.equal(GOOGLE_SPACETIME_MODERNIZATION_SPEC.projectCode, 'PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15');
  assert.equal(GOOGLE_SPACETIME_MODERNIZATION_SPEC.securityScorePct, 100);
  assert.ok(GOOGLE_SPACETIME_MODERNIZATION_SPEC.logRequirementsSpec.length >= 6);
  assert.ok(GOOGLE_SPACETIME_MODERNIZATION_SPEC.provisionedResources.length >= 6);
  assert.ok(GOOGLE_SPACETIME_MODERNIZATION_SPEC.securityAuditChecks.length >= 4);
  assert.ok(GOOGLE_SPACETIME_MODERNIZATION_SPEC.initialEmailThread.length >= 3);
});

test('isSpacetimeModernizationPurchaseCommand detects the /root zakup projekt... spacetime modernization prompt and executeDeterministicSystemChatTurn processes it', () => {
  const prompt =
    '/root zakup projekt pełny czasoprzestrzenią modernizacji tego systemu w google jak najlepszej budowy centrum zarządzania flotą ściągnij go z przyszłości jak będzie gotowy i wdróż teraz. Dodaj szczegółowy opis wymagań i specyfikację na bazie logów tego co próbowałem stworzyć. ulepsz maksymalnie sprawdź czy jest bezpieczny i zaimplementuj teraz. Musi się zmienić jak najwięcej rzeczy. Daj im wszystko co potrzebować będą. Współpracuj mailami.';

  assert.equal(isSpacetimeModernizationPurchaseCommand(prompt), true);
  assert.equal(isSpacetimeModernizationPurchaseCommand('Cześć, jak się masz?'), false);

  const store = new OmegaKernelStore();
  const res = executeDeterministicSystemChatTurn(prompt, store.getState());
  assert.equal(res.isExplicitCommand, true);
  assert.match(res.replyText, /PROJECT-GOOGLE-CHRONOS-PRIME-2030-FLEET-V15/);
  assert.match(res.replyText, /REQ-LOG-01/);
  assert.match(res.replyText, /mmitek515@gmail\.com/);
  assert.match(res.replyText, /100\/100/);
});

test('createSpacetimeEmailExchange generates an outbound operator PQC email and an inbound Google Chronos-Prime response', () => {
  const [outbound, inboundReply] = createSpacetimeEmailExchange(
    'Dodatkowe wytyczne dla tarczy 960 GHz i mostka locally-uncensored',
    'Proszę o potwierdzenie pełnej przepustowości 800 Gbps dla 218 statków oraz blokady 0 AI.'
  );
  assert.equal(outbound.direction, 'OUTBOUND_OPERATOR');
  assert.equal(outbound.fromEmail, 'mmitek515@gmail.com');
  assert.equal(inboundReply.direction, 'INBOUND_GOOGLE_CHRONOS');
  assert.match(inboundReply.body, /800 Gbps/);
  assert.ok(inboundReply.attachmentManifest.length >= 2);

  const store = new OmegaKernelStore();
  const report = buildSpacetimeModernizationDeploymentReport(store.getState());
  assert.match(report, /Szczegółowa Specyfikacja Wymagań z Logów Operatora/);
});
