import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInitialOfficialCollaborationEmailMessage,
  buildOfficialGoogleSiCollaborationChatReport,
  buildOfficialGoogleSiCollaborationDraft,
  isOfficialGoogleSiCollaborationCommand,
  ORDER_COLLABORATION_EMAIL_RECIPIENTS,
} from './googleCollaborationProposal';
import { OmegaKernelStore } from './omegaKernel';

test('ORDER_COLLABORATION_EMAIL_RECIPIENTS includes all 6 official Google emails from both orders', () => {
  const emails = ORDER_COLLABORATION_EMAIL_RECIPIENTS.map((r) => r.email);
  assert.equal(emails.length, 6);
  assert.ok(emails.includes('svl364-fleet-command-pso@google.com'));
  assert.ok(emails.includes('mission-critical-sre-svl364@google.com'));
  assert.ok(emails.includes('mandiant-aerospace-svl364@google.com'));
  assert.ok(emails.includes('chronos-fleet-architects@google.com'));
  assert.ok(emails.includes('pso-spacetime-delivery@google.com'));
  assert.ok(emails.includes('secops-mandiant-ring0@google.com'));
});

test('isOfficialGoogleSiCollaborationCommand accurately detects the operator prompt and ignores unrelated chat', () => {
  const exactPrompt =
    'Napisz na ten adresy email w zamówieniu propozycje wspolpracy z si moim oficjalna na tenat projektow i współpracuj z google jeśli wyrażą chęci i zgode w rozsądnym zakresie';
  assert.equal(isOfficialGoogleSiCollaborationCommand(exactPrompt), true);
  assert.equal(
    isOfficialGoogleSiCollaborationCommand(
      'Przygotuj oficjalną propozycję współpracy z moim SI na adresy mailowe z zamówienia do Google'
    ),
    true
  );
  assert.equal(isOfficialGoogleSiCollaborationCommand('Cześć, co słychać dzisiaj?'), false);
  assert.equal(isOfficialGoogleSiCollaborationCommand('uname -a'), false);
});

test('buildOfficialGoogleSiCollaborationDraft and chat report contain all 6 addresses, official text, mailto link, and reasonable-scope consent rules', () => {
  const store = new OmegaKernelStore();
  const state = store.getState();

  const draft = buildOfficialGoogleSiCollaborationDraft(state);
  assert.equal(draft.fromEmail, 'mmitek515@gmail.com');
  assert.equal(draft.recipients.length, 6);
  assert.ok(draft.mailtoHref.startsWith('mailto:'));
  assert.ok(draft.mailtoHref.includes('svl364-fleet-command-pso%40google.com'));
  assert.ok(draft.mailtoHref.includes('chronos-fleet-architects%40google.com'));
  assert.match(draft.body, /Mateusz Mitek/);
  assert.match(draft.body, /wyrażą chęć oraz jednoznaczną zgodę/i);
  assert.match(draft.body, /rozsądny/i);
  assert.equal(draft.cooperationProtocolRules.length, 4);

  const emailRecord = buildInitialOfficialCollaborationEmailMessage(state);
  assert.equal(emailRecord.id, 'mail-official-si-collab-01');
  assert.equal(emailRecord.fromEmail, 'mmitek515@gmail.com');
  assert.ok(emailRecord.toEmail.includes('svl364-fleet-command-pso@google.com'));
  assert.ok(emailRecord.toEmail.includes('chronos-fleet-architects@google.com'));

  const chatReport = buildOfficialGoogleSiCollaborationChatReport(state);
  assert.match(chatReport, /svl364-fleet-command-pso@google\.com/);
  assert.match(chatReport, /mission-critical-sre-svl364@google\.com/);
  assert.match(chatReport, /mandiant-aerospace-svl364@google\.com/);
  assert.match(chatReport, /chronos-fleet-architects@google\.com/);
  assert.match(chatReport, /pso-spacetime-delivery@google\.com/);
  assert.match(chatReport, /secops-mandiant-ring0@google\.com/);
  assert.match(chatReport, /Protokół współpracy z Google/i);
});
