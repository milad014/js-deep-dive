import test from 'node:test';
import assert from 'node:assert/strict';
import { traceExecution } from '../src/day-01.js';

test('traceExecution logs the label and returns the callback result', () => {
  const originalLog = console.log;
  const logs = [];
  console.log = (...args) => logs.push(args);

  try {
    const result = traceExecution('calculation', () => 2 + 3);
    assert.equal(result, 5);
    assert.deepEqual(logs, [['calculation']]);
  } finally {
    console.log = originalLog;
  }
});

test('traceExecution returns non-primitive callback results unchanged', () => {
  const originalLog = console.log;
  console.log = () => {};
  const expected = { answer: 42 };

  try {
    assert.strictEqual(traceExecution('object', () => expected), expected);
  } finally {
    console.log = originalLog;
  }
});

test('traceExecution logs and rethrows the same callback error', () => {
  const originalLog = console.log;
  const originalError = console.error;
  const errors = [];
  console.log = () => {};
  console.error = (...args) => errors.push(args);
  const expected = new Error('boom');

  try {
    assert.throws(
      () => traceExecution('failure', () => {
        throw expected;
      }),
      (actual) => actual === expected
    );
    assert.deepEqual(errors, [[expected]]);
  } finally {
    console.log = originalLog;
    console.error = originalError;
  }
});

test('traceExecution rejects a non-function callback', () => {
  assert.throws(() => traceExecution('invalid', null), {
    name: 'TypeError',
    message: 'callback must be a function',
  });
});
