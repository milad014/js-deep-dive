# Day 08 — Iterators, Generators & the Iterable Protocol

**Level:** Advanced
**Runtime:** Node.js 20+ (ES modules unless a challenge says otherwise)
**Focus:** Pull-based iteration, iterator state, lazy evaluation, delegation, cleanup, and async iteration.

## Learning goals

By the end of this lesson, you should be able to:

- Distinguish an iterable from an iterator and explain the iterator protocol precisely.
- Predict the state transitions caused by `next()`, including the final `done: true` result.
- Implement iterable objects and reusable versus one-shot iteration.
- Use generator suspension, return values, `yield*`, and injected values/errors.
- Understand iterator closing through `return()` and abrupt loop completion.
- Build lazy pipelines and consume asynchronous sources with backpressure.

## Working rules

For every output-prediction task, write the exact output before running it and explain each transition. Unless stated otherwise, snippets run as JavaScript modules on Node.js 20+. Do not assume that an iterator is automatically reusable or that a generator's return value is yielded by a `for...of` loop.

## 1. Iterable or iterator? — inspect the protocol

Consider:

```js
const values = [10, 20];
const iterator = values[Symbol.iterator]();

console.log(typeof values[Symbol.iterator]);
console.log(iterator.next());
console.log(iterator.next());
console.log(iterator.next());
console.log(iterator[Symbol.iterator]() === iterator);
```

**Tasks**
1. Predict every logged value, including the complete result objects.
2. Explain which object is iterable, which is an iterator, and why the iterator is also iterable.
3. Inspect a plain object literal and determine why `for...of` rejects it by default.

**Expected behavior:** You can identify the required `Symbol.iterator` method and the iterator result shape `{ value, done }`.

**Constraints:** Do not modify `Array.prototype` or add a global iterator polyfill.

**Edge cases:** Explain what happens when `next()` is called repeatedly after completion, and whether the protocol requires every custom iterator to keep returning the same final value.

**Learning goal:** Separate the two protocols instead of treating “iterable” and “iterator” as synonyms.

## 2. Build a reusable range iterable

Implement `range(start, end, step = 1)` so this works:

```js
const numbers = range(2, 8, 2);
console.log([...numbers]); // [2, 4, 6]
console.log([...numbers]); // [2, 4, 6]
```

**Expected behavior**
- The end boundary is exclusive.
- Positive and negative steps are supported.
- Each call to `[Symbol.iterator]()` creates independent iteration state.
- A zero step or a step pointing away from the end throws a `RangeError`.

**Constraints:** Implement the protocol manually; do not use a generator for this exercise. Do not precompute an array of all values.

**Edge cases:** Empty ranges, equal start/end, fractional steps, negative boundaries, and floating-point precision (for example, repeated addition of `0.1`).

**Learning goal:** Model iterator state explicitly and make an iterable reusable without sharing cursor state.

## 3. A one-shot cursor versus a fresh iterator

Create a `Cursor` class around an array. The instance itself must be both iterable and iterator:

```js
const cursor = new Cursor(["a", "b", "c"]);
console.log([...cursor]); // ["a", "b", "c"]
console.log([...cursor]); // []
```

**Expected behavior:** Calling `[Symbol.iterator]()` returns `this`; iteration advances the same cursor.

**Tasks**
1. Implement `next()` and `[Symbol.iterator]()`.
2. Add `reset()` to explicitly rewind the cursor.
3. Explain why this design differs from the reusable `range` in Challenge 2.

**Constraints:** Do not expose the internal array for mutation. Keep the cursor position private with a private class field.

**Edge cases:** Empty input, reset before completion, reset after completion, and mutation of the original array after construction.

**Learning goal:** Recognize one-shot iteration and reason about ownership of iteration state.

## 4. Generator suspension and the hidden return value

Predict the output before running:

```js
function* sequence() {
  try {
    yield "first";
    yield "second";
    return "finished";
  } finally {
    console.log("cleanup");
  }
}

const iterator = sequence();
console.log(iterator.next());
console.log(iterator.next());
console.log(iterator.next());
console.log(iterator.next());
console.log([...sequence()]);
```

**Tasks**
1. Write the exact output and result objects in order.
2. Explain when the generator body starts executing.
3. Explain why the generator's return value is not present in the array produced by spread.
4. Call `next()` again after completion and inspect the result.

**Expected behavior:** You can distinguish yielded values from the generator's final return value and explain suspension points.

**Constraints:** Do not rewrite the generator as an ordinary function.

**Edge cases:** What changes if the first `next()` is never called? What if the generator throws before its first yield?

**Learning goal:** Understand generator execution as a resumable state machine.

## 5. Values sent into a generator with next(value)

Implement `askFor` as a generator that yields prompts and receives answers:

```js
function* askFor() {
  const name = yield "name?";
  const city = yield "city?";
  return { name, city };
}
```

Drive it manually so that the final result is `{ name: "Ada", city: "London" }`.

**Tasks**
1. Show every `next(value)` call and its result.
2. Explain why the value passed to the first `next("ignored")` is ignored.
3. Add validation: an empty name must cause a `TypeError`.
4. Demonstrate how `throw(error)` injects an exception at the suspended `yield`.

**Expected behavior:** The driver sends values into the currently suspended yield expression and receives the next yielded result.

**Constraints:** Do not use a third-party coroutine library.

**Edge cases:** Calling `next()` before starting, sending `undefined`, throwing into a generator with and without a surrounding `try/catch`, and calling `return()` while suspended.

**Learning goal:** Treat `next`, `throw`, and `return` as generator control operations, not just convenience methods.

## 6. Delegate correctly with yield*

Compose generators for a paginated data source:

```js
function* page(number, items) {
  // yield each item with its page number
}

function* allPages(pages) {
  // delegate to page(...) for each page
}
```

**Expected behavior:** Iterating `allPages` yields each item in page order without constructing an intermediate flattened array.

**Tasks**
1. Implement delegation with `yield*`.
2. Make each yielded value an object such as `{ page: 1, item: "a" }`.
3. Capture and return the final return value from a delegated generator.
4. Compare `yield* child()` with a manual `for...of` loop.

**Constraints:** Do not use `flatMap`, spread, or array concatenation.

**Edge cases:** Empty pages, a delegated generator that throws, and a delegated generator with a non-`undefined` return value.

**Learning goal:** Understand delegation of iteration and completion, not merely flattening syntax.

## 7. Iterator closing: break, throw, and return()

Create a generator that logs entry and cleanup:

```js
function* records() {
  try {
    yield 1;
    yield 2;
    yield 3;
  } finally {
    console.log("iterator closed");
  }
}
```

**Tasks**
1. Compare a full `for...of` loop with a loop that `break`s after the first value.
2. Manually call `return()` after the first `next()`.
3. Throw from inside the loop body and inspect whether cleanup runs.
4. Implement a custom iterator with a `return()` method that releases a simulated resource.

**Expected behavior:** You can demonstrate when the language asks an iterator to close after abrupt loop completion.

**Constraints:** Do not rely on garbage collection or finalizers for cleanup.

**Edge cases:** Normal exhaustion, `break`, an exception in the loop body, and an exception thrown by the iterator's own `return()`.

**Learning goal:** Use iterator closing for deterministic resource cleanup.

## 8. Build a lazy transformation pipeline

Implement composable helpers:

```js
const result = pipe(
  range(1, 100),
  mapIterable((n) => n * 2),
  filterIterable((n) => n % 3 === 0),
  takeIterable(4),
);

console.log([...result]); // [6, 12, 18, 24]
```

**Expected behavior:** Values are transformed only as the consumer requests them. `takeIterable(4)` must not pull a fifth source value.

**Tasks**
1. Implement `mapIterable`, `filterIterable`, and `takeIterable` as lazy iterables.
2. Add a side-effect counter to prove laziness.
3. Verify that early termination closes upstream iterators when possible.

**Constraints:** Do not materialize intermediate arrays. Each helper must accept any synchronous iterable.

**Edge cases:** Infinite sources, `takeIterable(0)), negative counts, mapper exceptions, and a source that throws from `next()`.

**Learning goal:** Compose pull-based processing with bounded work and predictable resource usage.

## 9. Async iteration, ordering, and backpressure

Implement an async generator `readChunks(chunks, delayMs)` that yields chunks one at a time after an awaited delay.

Then consume it:

```js
for await (const chunk of readChunks(["A", "B", "C"], 10)) {
  console.log(chunk);
}
```

**Tasks**
1. Explain why `for await...of` can consume both async and sync iterables.
2. Add a consumer that intentionally waits before requesting the next item.
3. Record timestamps to show that the producer does not eagerly emit all chunks.
4. Compare sequential `for await...of` consumption with starting independent promises and awaiting `Promise.all`.

**Expected behavior:** The producer advances in response to consumer demand; output order remains A, B, C.

**Constraints:** Use only built-in language features and timers. Keep delays injectable for tests.

**Edge cases:** Rejected promises yielded by an async generator, consumer break, abort/cancellation, and a slow consumer.

**Learning goal:** Understand async iterables as a demand-driven interface and identify where backpressure is applied.

## 10. Capstone — a cancellable lazy event stream

Build `createEventStream(source, options)` that accepts an async iterable and returns an async iterable with these features:

- Filter events using a predicate.
- Map accepted events to a new shape.
- Stop after a configurable maximum number of accepted events.
- Support an `AbortSignal`.
- Call upstream iterator cleanup when the consumer breaks, the signal aborts, or a transform throws.

**Example API**

```js
const stream = createEventStream(webSocketLikeSource, {
  filter: (event) => event.type === "message",
  map: (event) => event.payload,
  limit: 100,
  signal: controller.signal,
});

for await (const payload of stream) {
  console.log(payload);
  if (shouldStop(payload)) break;
}
```

**Expected behavior:** The stream is lazy, preserves source order, does not read beyond its limit, and closes upstream work deterministically.

**Constraints**
- Do not buffer the entire source.
- Do not swallow source, mapper, or predicate errors.
- Do not mutate the source.
- Document whether abort rejects with the signal's reason or a normalized `AbortError`.

**Edge cases:** Abort before the first pull, abort while awaiting the next item, a source without a meaningful `return()`, a mapper that throws, repeated calls to `return()`, and a source that completes naturally.

**Learning goal:** Combine iterator protocol semantics, async control flow, lazy transformations, cancellation, and cleanup into a reusable abstraction.

## Completion checklist

- [ ] I can explain the iterable and iterator protocols without conflating them.
- [ ] I can predict generator state and every `next()` result.
- [ ] I understand `yield*`, `throw()`, and `return()`.
- [ ] I can implement reusable and one-shot iterables.
- [ ] I can build lazy pipelines without intermediate arrays.
- [ ] I understand async iteration, demand, cancellation, and cleanup.
- [ ] I tested normal completion and every relevant early-exit path.

## Further reading

- [MDN: Iteration protocols](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols)
- [MDN: Iterators and generators](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators)
- [MDN: for...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of)
- [ECMAScript: Control Abstraction Objects](https://tc39.es/ecma262/#sec-control-abstraction-objects)
