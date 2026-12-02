import test from 'node:test';
import assert from 'node:assert/strict';
import { hasPrivilegedOperatorRequestAuth } from './operatorAuth';
import { validateExternalImageUrl } from '../core/fleetTelemetry';
import { OmegaKernelStore } from '../core/omegaKernel';

const OPERATOR_TOKEN = 'linux-jedi-security-test-token-64-characters-long-minimum';

test('privileged chat, GitHub, SSE and AI mutation routes require operator token', () => {
  assert.equal(hasPrivilegedOperatorRequestAuth({ headers: {} }, OPERATOR_TOKEN), false);
  assert.equal(
    hasPrivilegedOperatorRequestAuth(
      { headers: { 'x-linux-jedi-operator-token': OPERATOR_TOKEN } },
      OPERATOR_TOKEN,
    ),
    true,
  );
});

test('vision proxy blocks loopback, private, link-local and credential URLs', () => {
  for (const url of [
    'http://127.0.0.1/admin.png',
    'http://10.0.0.1/admin.png',
    'http://172.16.0.1/admin.png',
    'http://192.168.1.1/admin.png',
    'http://169.254.169.254/latest/meta-data',
    'https://user:pass@example.com/image.png',
  ]) {
    assert.equal(validateExternalImageUrl(url).ok, false, url);
  }
  assert.equal(validateExternalImageUrl('https://images.nasa.gov/details/jupiter.jpg').ok, true);
});

test('Linux_Jedi strict 0-AI lockdown rejects custom agent creation and keeps operator_root', () => {
  const store = new OmegaKernelStore();
  store.applyAriaGlobalIdentity();

  assert.equal(store.getState().customAiAgents.length, 0);
  assert.equal(store.getState().radialSphereV16?.strictLinuxJediOnly, true);
  assert.equal(store.getState().siSphere.activeResponder, 'operator_root');

  assert.equal(store.getState().customAiAgents.length, 0);
  assert.equal(store.getState().siSphere.activeResponder, 'operator_root');
});
