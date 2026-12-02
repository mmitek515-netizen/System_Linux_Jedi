import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDefaultVmLiveStreamState,
  buildOmega1VmStartupScript,
  isVmLiveScreenMissionPrompt,
  maskVmStreamUrlForDisplay,
  validateVmStreamEndpointUrl,
} from './vmLiveStream';

test('validateVmStreamEndpointUrl accepts valid public wss:// tunnel URLs and strips/rejects SSRF targets', () => {
  const valid = validateVmStreamEndpointUrl('wss://omega1-vm.example.trycloudflare.com/websockify');
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.protocol, 'wss:');
    assert.equal(valid.host, 'omega1-vm.example.trycloudflare.com');
  }

  for (const blocked of [
    '',
    'https://omega1.example.com',
    'javascript:alert(1)',
    'ws://omega1.example.com',
    'wss://user:pass@omega1.example.com',
    'wss://omega1.example.com/websockify?access_token=secret',
    'wss://omega1.example.com/websockify#access_token=secret',
    'wss://127.0.0.1:6080',
    'wss://localhost:6080',
    'wss://10.240.0.101:6080',
    'wss://192.168.1.50:6080',
    'wss://172.16.0.5:6080',
    'wss://169.254.169.254/latest',
    'wss://metadata.google.internal/',
  ]) {
    const res = validateVmStreamEndpointUrl(blocked);
    assert.equal(res.ok, false, `Expected ${blocked} to be rejected`);
  }
});

test('maskVmStreamUrlForDisplay removes query tokens while preserving host and path', () => {
  assert.equal(
    maskVmStreamUrlForDisplay('wss://omega1-vnc.ts.net/stream?token=secret123'),
    'wss://omega1-vnc.ts.net/stream'
  );
  assert.equal(maskVmStreamUrlForDisplay(null), null);
});

test('buildOmega1VmStartupScript includes wayvnc, websockify, and cloudflared tunnel commands', () => {
  const script = buildOmega1VmStartupScript();
  assert.match(script, /wayvnc/);
  assert.match(script, /websockify/);
  assert.match(script, /cloudflared tunnel/);
  assert.match(script, /uwierzytelnianie hasłem/);
  assert.doesNotMatch(script, /&\s*$/m);
});

test('isVmLiveScreenMissionPrompt matches live VM screen transmission directives cleanly', () => {
  assert.equal(
    isVmLiveScreenMissionPrompt(
      'Misja dla AI system Linux_Jedi zmień w tym systemie aby to było live transmission ekranu z vm ze statku omega_1 linux_jedi'
    ),
    true
  );
  assert.equal(
    isVmLiveScreenMissionPrompt('podłącz live ekran z vm linux_jedi na omega_1 przez noVNC'),
    true
  );
  assert.equal(
    isVmLiveScreenMissionPrompt('włącz live transsmision z vm omega_1'),
    true
  );
  assert.equal(isVmLiveScreenMissionPrompt('jaki jest status floty'), false);
});

test('buildDefaultVmLiveStreamState initializes honest disconnected defaults', () => {
  const def = buildDefaultVmLiveStreamState('2026-12-01T21:00:00.000Z');
  assert.equal(def.missionActive, false);
  assert.equal(def.configuredEndpointUrl, null);
  assert.equal(def.protocol, 'RFB_NOVNC_WSS');
  assert.equal(def.scaleToViewport, true);
});
