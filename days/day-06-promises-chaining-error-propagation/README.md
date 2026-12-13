# Day 06 — Promises, Chaining & Error Propagation

**Advanced JavaScript curriculum · 13 December 2026**

Promises are not just a nicer callback syntax. They are state machines with precise settlement rules, a chaining algorithm, thenable assimilation, and reactions scheduled as microtasks. Today you will predict those rules, implement small utilities, and debug realistic asynchronous flows.

## Learning goals

- Distinguish a Promise's executor timing from its reaction timing.
- Explain how `then`, `catch`, and `finally` create new promises.
- Trace fulfillment, rejection, thrown errors, and returned thenables.
- Use `Promise.all`, `allSettled`, `race`, and `any` correctly.
- Recognize common async bugs: floating promises, accidental swallowing, and cleanup that changes outcomes.
- Implement reliable promise utilities and test edge cases.

## How to work

For every prediction exercise, write the exact output before running it. Assume modern Node.js 20+ unless a task says otherwise. Do not rely on timer durations for ordering; use explicit promises and microtask reasoning. Add tests with `node:test` for implementation tasks.

## 1. Executor now, reaction later

**Problem.** Predict the exact output and explain why the Promise executor and `.then` callback run at different times.

```js
console.log("A");
const p = new Promise((resolve) => {
  console.log("B");
  resolve("C");
  console.log("D");
});
p.then((value) => console.log(value));
console.log("E");
```

**Expected behavior.** Provide the complete output order and identify which statements execute in the current call stack and which execute as a microtask.

**Constraints.** Do not answer merely “Promises are asynchronous”; the executor itself is synchronous.

**Learning goal.** Separate Promise construction/settlement from reaction scheduling.

## 2. A chain is a sequence of new promises

**Problem.** Predict the output and final state. What value does each `.then` return to the next link?

```js
Promise.resolve(2)
  .then((value) => {
    console.log("first", value);
    return value * 3;
  })
  .then((value) => {
    console.log("second", value);
    // Deliberately return nothing.
  })
  .then((value) => console.log("third", value));
```

**Expected behavior.** Explain why the third callback receives its value and state the fulfillment value of the last promise.

**Constraints.** Do not treat the original promise as being mutated by `.then`.

**Learning goal.** Understand value propagation and implicit `undefined` returns.

## 3. Thenable assimilation and the single-settlement rule

**Problem.** Determine what the outer promise fulfills with and how many times its fulfillment handler runs.

```js
const thenable = {
  then(resolve, reject) {
    resolve("first");
    reject(new Error("second"));
    resolve("third");
  },
};

Promise.resolve(thenable).then(
  (value) => console.log("fulfilled", value),
  (error) => console.log("rejected", error.message),
);
```

Then create a custom thenable whose `then` getter throws. Observe how `Promise.resolve` handles it.

**Expected behavior.** The adopted state must be settled once; explain why a thenable is not required to be a native Promise.

**Constraints.** Do not implement the resolution procedure yourself in this task.

**Learning goal.** Learn thenable assimilation and first-settlement-wins behavior.

## 4. Errors travel down the chain

**Problem.** Predict which handlers run and the value logged at the end.

```js
Promise.resolve("start")
  .then((value) => {
    throw new Error(`${value}:boom`);
  })
  .then(() => console.log("unreachable"))
  .catch((error) => {
    console.log("caught", error.message);
    return "recovered";
  })
  .then((value) => console.log("next", value));
```

**Expected behavior.** Explain how a thrown exception becomes a rejection of the promise returned by that `.then`, and why returning from `catch` recovers the chain.

**Constraints.** Add a second version where the `catch` handler throws again. Trace the new rejection.

**Learning goal.** Model rejection propagation as ordinary chain data flow, not as a global exception handler.

## 5. `finally` is cleanup, not a value transformer

**Problem.** Compare these two chains and predict their outcomes.

```js
const original = Promise.resolve("saved");

const a = original.finally(() => console.log("cleanup A"));
const b = original.finally(() => Promise.reject(new Error("cleanup failed")));

a.then((value) => console.log("a", value));
b.then(
  (value) => console.log("b", value),
  (error) => console.log("b error", error.message),
);
```

**Expected behavior.** Explain why the first chain preserves the original value while the second rejects.

**Constraints.** Also test a `finally` callback that returns a pending promise. Do not assume cleanup is synchronous.

**Learning goal.** Understand cleanup sequencing and how a rejected/throwing cleanup callback overrides the prior outcome.

## 6. Choose the correct Promise combinator

**Problem.** Build a small experiment using four jobs: two fulfill, one rejects quickly, and one fulfills later. Compare `all`, `allSettled`, `race`, and `any`.

**Expected behavior.** For each combinator, document its settlement condition, result shape, and whether input order or completion order determines array positions. Include the empty-array case for all four methods.

**Constraints.** Use controlled deferred promises rather than arbitrary `setTimeout` values to make the experiment deterministic. For `any`, include the case where every input rejects and inspect the resulting `AggregateError.errors`.

**Learning goal.** Select combinators by semantics, not by whichever method name sounds appropriate.

## 7. The floating promise bug

**Problem.** Fix a function that reports success before its write operation finishes and silently loses write failures.

```js
async function saveProfile(profile) {
  try {
    database.write(profile); // returns a Promise
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}
```

**Expected behavior.** The function must not resolve with `{ ok: true }` until the write fulfills, and a rejected write must be represented by the documented failure result.

**Constraints.** Implement and test both a fulfillment and rejection path. Also explain the alternative of allowing the function itself to reject instead of converting the error into a result object.

**Learning goal.** Recognize that `try/catch` does not catch a rejection from an un-awaited Promise.

## 8. Implement `withTimeout` without leaking the losing operation

**Problem.** Implement:

```ts
function withTimeout<T>(
  operation: Promise<T>,
  timeoutMs: number,
): Promise<T>;
```

It should reject with a named `TimeoutError` if the deadline wins, otherwise preserve the operation's value or rejection.

**Expected behavior.** Test an operation that fulfills first, rejects first, and never settles. Ensure the timer is cleared when the operation settles first.

**Constraints.** Validate `timeoutMs`; do not leave a live timer after settlement. Document an important limitation: racing a promise does not cancel the underlying work. Propose an `AbortSignal`-based extension for cancellable operations.

**Learning goal.** Compose promises while distinguishing timeout notification from actual cancellation.

## 9. Implement `retry` with bounded attempts and backoff

**Problem.** Implement a generic helper:

```ts
async function retry<T>(
  task: (attempt: number) => Promise<T>,
  options: {
    retries: number;
    delayMs: (attempt: number) => number;
    shouldRetry?: (error: unknown) => boolean;
  },
): Promise<T>;
```

**Expected behavior.** Attempt numbering starts at 1. Resolve immediately on success; after the configured number of retries, reject with the last error. If `shouldRetry` returns false, stop immediately.

**Constraints.** Reject invalid negative/non-integer retry counts and invalid delays. Do not retry programmer errors by default. Test success on the first attempt, success after two failures, permanent failure, and a task that throws synchronously before returning a Promise.

**Learning goal.** Design predictable retry policies and understand that an async function converts synchronous throws into rejected promises.

## 10. Integrated challenge — a concurrency-limited task pool

**Problem.** Implement `runPool(tasks, concurrency)` where `tasks` is an array of functions returning promises. Run no more than `concurrency` tasks at once and return results in the original input order.

**Expected behavior.** A task rejection should reject the returned promise with that error. No task should start twice; empty input should resolve to an empty array. Concurrency must be a positive integer.

**Constraints.**

- Do not use a third-party concurrency library.
- Do not start every task and then wrap the results in `Promise.all`; the limit must be real.
- Decide and document whether the pool stops scheduling new tasks after the first rejection. Implement that policy consistently.
- Test out-of-order completion, synchronous task throws, rejection while other tasks are running, `concurrency: 1`, and `concurrency` greater than the task count.
- Add a trace that records active task count and prove it never exceeds the limit.

**Learning goal.** Combine Promise chaining, rejection propagation, shared scheduling state, and deterministic result ordering into a reusable primitive.

## Completion checklist

- [ ] I predicted every output before running the snippet.
- [ ] I explained each Promise state transition and reaction ordering.
- [ ] I tested thrown errors, rejected promises, and returned thenables separately.
- [ ] I tested empty inputs and boundary values for combinators/utilities.
- [ ] I can explain why a Promise timeout does not automatically cancel work.
- [ ] My implementations have tests for both success and failure paths.

## Further reading

- [MDN — Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- [ECMAScript — Promise Objects](https://tc39.es/ecma262/#sec-promise-objects)
