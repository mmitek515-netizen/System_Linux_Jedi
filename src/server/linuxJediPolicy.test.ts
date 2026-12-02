import assert from 'node:assert/strict';
import test from 'node:test';
import { buildLinuxJediReply, isLinuxJediDiagnosticId, LINUX_JEDI_VERSION } from './linuxJediPolicy';

test('Linux_Jedi v16 policy exposes only fixed local diagnostics', () => {
  assert.equal(LINUX_JEDI_VERSION, 'v16.0 OMNI-SPHERE');
  assert.equal(isLinuxJediDiagnosticId('uname'), true);
  assert.equal(isLinuxJediDiagnosticId('failedServices'), true);
  assert.equal(isLinuxJediDiagnosticId('shell'), false);
  assert.equal(isLinuxJediDiagnosticId('../etc/passwd'), false);
});

test('Linux_Jedi chat responses are deterministic and never invoke AI', () => {
  assert.match(buildLinuxJediReply('status'), /v16\.0 OMNI-SPHERE/u);
  assert.match(buildLinuxJediReply('help'), /Nie wykonuję poleceń powłoki/u);
  assert.match(buildLinuxJediReply('dowolna wiadomość'), /nie korzysta z AI/u);
});
