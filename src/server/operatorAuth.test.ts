import assert from 'node:assert/strict';
import test from 'node:test';
import { hasPrivilegedOperatorRequestAuth } from './operatorAuth';

const TOKEN = 'linux_jedi_operator_token_48_chars_long_for_tests';

test('privileged Linux_Jedi endpoints require the configured token', () => {
  assert.equal(hasPrivilegedOperatorRequestAuth({ headers: {} }, TOKEN), false);
  assert.equal(
    hasPrivilegedOperatorRequestAuth({ headers: { 'x-linux-jedi-operator-token': 'wrong-token' } }, TOKEN),
    false,
  );
  assert.equal(
    hasPrivilegedOperatorRequestAuth({ headers: { 'x-linux-jedi-operator-token': TOKEN } }, TOKEN),
    true,
  );
  assert.equal(
    hasPrivilegedOperatorRequestAuth({ headers: { authorization: `Bearer ${TOKEN}` } }, TOKEN),
    true,
  );
});
