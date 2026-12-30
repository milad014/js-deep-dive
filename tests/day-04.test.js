import test from 'node:test';
import assert from 'node:assert/strict';
import { myBind, sumScores, createCommandRegistry } from '../src/day-04.js';

test('myBind fixes receiver and prepends arguments', () => {
  function format(prefix, value) { return `${prefix}:${this.name}:${value}`; }
  const bound = myBind(format, { name: 'Ada' }, 'user');
  assert.equal(bound('42'), 'user:Ada:42');
  assert.equal(bound.call({ name: 'Lin' }, '43'), 'user:Ada:43');
  assert.throws(() => myBind(null, {}, 'x'), TypeError);
});

test('myBind propagates the original thrown error', () => {
  const failure = new Error('original');
  const bound = myBind(() => { throw failure; }, null);
  assert.throws(bound, (error) => error === failure);
});

test('sumScores supports array-like objects without mutation', () => {
  const data = { 0: 4, 1: 7, 2: 9, length: 3 };
  assert.equal(sumScores(data), 20);
  assert.deepEqual(data, { 0: 4, 1: 7, 2: 9, length: 3 });
  assert.equal(sumScores({ length: 0 }), 0);
});

test('sumScores rejects invalid lengths, holes, non-finite values and throwing getters', () => {
  assert.throws(() => sumScores({ length: -1 }), RangeError);
  assert.throws(() => sumScores({ length: 1.5 }), RangeError);
  assert.throws(() => sumScores({ length: 1 }), /missing numeric entry/);
  assert.throws(() => sumScores({ 0: Infinity, length: 1 }), /finite number/);
  const hostile = { length: 1, get 0() { throw new Error('getter failed'); } };
  assert.throws(() => sumScores(hostile), /getter failed/);
});

test('registry uses context, supports bound handlers and replaces duplicates', () => {
  const registry = createCommandRegistry({ user: 'Ada' });
  registry.register('greet', function (message) { return `${this.user}: ${message}`; });
  assert.equal(registry.execute('greet', 'hello'), 'Ada: hello');
  registry.register('greet', function () { return this.user; });
  assert.equal(registry.execute('greet'), 'Ada');
  registry.registerBound('fixed', { user: 'Lin' }, function () { return this.user; });
  assert.equal(registry.execute('fixed'), 'Lin');
  assert.equal(registry.unregister('greet'), true);
  assert.equal(registry.unregister('greet'), false);
  assert.throws(() => registry.execute('greet'), /Unknown command/);
});

test('registry validates names and handlers while preserving thrown errors and promises', async () => {
  const registry = createCommandRegistry({});
  assert.throws(() => registry.register('', () => {}), TypeError);
  assert.throws(() => registry.register('bad', 1), TypeError);
  const failure = new Error('handler failure');
  registry.register('fail', function () { throw failure; });
  assert.throws(() => registry.execute('fail'), (error) => error === failure);
  registry.register('async', function () { return Promise.resolve(this); });
  assert.deepEqual(await registry.execute('async'), {});
});
