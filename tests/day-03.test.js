import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCounter,
  createSubscription,
  attachMetadata,
  readMetadata,
  memoize,
  onceAsync,
} from '../src/day-03.js';

test('counter instances retain independent private state', () => {
  const first = createCounter(2);
  const second = createCounter(2);
  assert.equal(first.increment(), 3);
  assert.equal(first.decrement(2), 1);
  assert.equal(first.value(), 1);
  assert.equal(second.value(), 2);
  assert.throws(() => first.increment(Infinity), TypeError);
  assert.throws(() => createCounter(NaN), TypeError);
  assert.equal(Object.isFrozen(first), true);
});

test('subscription cleanup is idempotent and emission uses a snapshot', () => {
  const source = createSubscription();
  const calls = [];
  let unsubscribeSecond;
  source.subscribe((value) => { calls.push(`first:${value}`); unsubscribeSecond(); });
  unsubscribeSecond = source.subscribe((value) => calls.push(`second:${value}`));
  source.emit('a');
  unsubscribeSecond();
  assert.deepEqual(calls, ['first:a', 'second:a']);
  assert.equal(source.listenerCount(), 1);
  source.clear();
  assert.equal(source.listenerCount(), 0);
});

test('subscription continues after listener errors and reports aggregate failure', () => {
  const source = createSubscription();
  let called = false;
  source.subscribe(() => { throw new Error('listener failure'); });
  source.subscribe(() => { called = true; });
  assert.throws(() => source.emit(1), AggregateError);
  assert.equal(called, true);
});

test('WeakMap metadata uses object identity and supports frozen objects/functions', () => {
  const target = Object.freeze({ id: 1 });
  const fn = () => {};
  attachMetadata(target, { cached: true });
  attachMetadata(fn, 'function');
  assert.deepEqual(readMetadata(target), { cached: true });
  assert.equal(readMetadata({ id: 1 }), undefined);
  assert.equal(readMetadata(fn), 'function');
  assert.throws(() => attachMetadata(1, {}), TypeError);
  assert.throws(() => readMetadata(null), TypeError);
});

test('memoize caches falsy and undefined values using Map.has', () => {
  let calls = 0;
  const compute = memoize((key) => { calls += 1; return key === 'zero' ? 0 : undefined; });
  assert.equal(compute('zero'), 0);
  assert.equal(compute('zero'), 0);
  assert.equal(compute('missing'), undefined);
  assert.equal(compute('missing'), undefined);
  assert.equal(calls, 2);
});

test('memoize preserves this, supports resolver and does not cache throws', () => {
  const context = { factor: 3 };
  let calls = 0;
  const multiply = memoize(function (value) {
    calls += 1;
    if (value < 0) throw new Error('negative');
    return this.factor * value;
  }, function (value) { return `${this.factor}:${value}`; });
  assert.equal(multiply.call(context, 4), 12);
  assert.equal(multiply.call(context, 4), 12);
  assert.equal(calls, 1);
  assert.throws(() => multiply.call(context, -1), /negative/);
  assert.throws(() => multiply.call(context, -1), /negative/);
  assert.equal(calls, 3);
});

test('onceAsync shares exact in-flight promise and caches fulfillment', async () => {
  let calls = 0;
  const load = onceAsync(async (id) => { calls += 1; return { id }; });
  const first = load(1);
  const second = load(2);
  assert.strictEqual(first, second);
  assert.deepEqual(await first, { id: 1 });
  assert.strictEqual(load(3), first);
  assert.equal(calls, 1);
});

test('onceAsync converts sync throws to a cached rejection', async () => {
  let calls = 0;
  const failure = new Error('offline');
  const run = onceAsync(() => { calls += 1; throw failure; });
  const first = run();
  assert.strictEqual(run(), first);
  await assert.rejects(first, (error) => error === failure);
  await assert.rejects(run(), (error) => error === failure);
  assert.equal(calls, 1);
});

test('onceAsync supports a non-promise return value', async () => {
  const run = onceAsync(() => 42);
  assert.equal(await run(), 42);
  assert.strictEqual(run(), run());
});
