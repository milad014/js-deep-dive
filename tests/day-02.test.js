import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveBinding } from '../src/day-02.js';

const environments = () => [
  { name: 'block', bindings: new Map([['count', 3]]) },
  { name: 'function', bindings: new Map([['count', 2], ['label', 'inner']]) },
  { name: 'global', bindings: new Map([['count', 1], ['root', true]]) },
];

test('resolves the nearest binding from the innermost environment', () => {
  const chain = environments();
  assert.deepEqual(resolveBinding('count', chain), { value: 3, environment: chain[0] });
});

test('resolves a binding found only in an outer environment', () => {
  const chain = environments();
  assert.deepEqual(resolveBinding('root', chain), { value: true, environment: chain[2] });
});

test('reports a missing binding explicitly', () => {
  assert.deepEqual(resolveBinding('missing', environments()), { found: false });
});

test('treats a present undefined value as a found binding', () => {
  const environment = { name: 'block', bindings: new Map([['value', undefined]]) };
  assert.deepEqual(resolveBinding('value', [environment]), { value: undefined, environment });
});

test('rejects empty or non-string names', () => {
  for (const name of ['', '   ', 1, null]) {
    assert.throws(() => resolveBinding(name, []), TypeError);
  }
});

test('rejects a non-array environment collection', () => {
  assert.throws(() => resolveBinding('x', null), TypeError);
  assert.throws(() => resolveBinding('x', {}), TypeError);
});

test('rejects malformed environment entries', () => {
  assert.throws(() => resolveBinding('x', [{}]), TypeError);
  assert.throws(() => resolveBinding('x', [null]), TypeError);
});

test('handles an empty environment chain', () => {
  assert.deepEqual(resolveBinding('x', []), { found: false });
});

test('does not mutate the environment chain or its maps', () => {
  const chain = environments();
  const snapshot = chain.map(({ name, bindings }) => [name, [...bindings.entries()]]);
  resolveBinding('count', chain);
  assert.deepEqual(chain.map(({ name, bindings }) => [name, [...bindings.entries()]]), snapshot);
});
