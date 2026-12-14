# Day 07 — Async/Await & Concurrency Patterns

**Advanced JavaScript curriculum · 14 December 2026**

`async`/`await` changes how asynchronous control flow is expressed; it does not make work parallel, cancel operations, or remove Promise semantics. Today focuses on orchestration: deciding what should run sequentially, concurrently, or under a shared lifecycle.

## Learning goals

- Explain the Promise returned by every `async` function and the effect of `await` on control flow.
- Distinguish sequential dependency from independent work that can run concurrently.
- Preserve ordering while allowing tasks to finish out of order.
- Coordinate cancellation and cleanup with `AbortController`.
- Consume asynchronous data sources safely with `for await...of`.
- Recognize race conditions, shared-state hazards, and unhandled work.
- Build bounded, observable concurrency primitives.

## Working rules

Assume Node.js 20+ and modern ECMAScript. Predict logs before executing snippets. For timing-sensitive tasks, use deferred promises or explicit gates rather than guessing with arbitrary delays. Every implementation exercise should include tests for success, failure, empty input, and relevant boundary values. Do not confuse a timeout with cancellation.

## 1. `await` pauses a function, not the JavaScript thread

**Problem.** Predict the exact log order and explain which statements run synchronously and which continue in Promise reactions.

```js
async function read() {
  console.log("read:start");
  const value = await Promise.resolve("ready");
  console.log("read:after", value);
  return "done";
}

console.log("script:start");
const result = read();
result.then((value) => console.log("read:result", value));
console.log("script:end");
```

**Expected behavior.** Write the complete output in order. Explain why the first log inside `read` happens before `read()` returns, why the continuation happens later, and why `result` is a Promise even though the function returns a string.

**Constraints.** Do not describe `await` as blocking the thread. Add a second run with `await 0` and compare the continuation timing.

**Learning goal.** Understand the synchronous prefix and asynchronous continuation of an async function.

## 2. Sequential `await` versus concurrent start

**Problem.** Three independent services provide profile, permissions, and notifications. Implement both a sequential version and a concurrent version.

```js
async function loadDashboard() {
  const profile = await getProfile();
  const permissions = await getPermissions();
  const notifications = await getNotifications();
  return { profile, permissions, notifications };
}
```

**Expected behavior.** In the sequential version, each request starts only after the previous one fulfills. In the concurrent version, all three start before awaiting their combined results, while the returned object keeps its named fields.

**Constraints.** Use deferred promises to prove start order. Do not parallelize a request if it genuinely depends on a previous result. Include the case where one request rejects and explain what happens to the other already-started requests.

**Learning goal.** Identify dependency boundaries and avoid accidental serialization of independent I/O.

## 3. Partial success with independent operations

**Problem.** A dashboard should show whichever independent panels load successfully instead of failing completely when one panel is unavailable.

Implement `loadPanels(loaders)` where `loaders` is an object of named async functions. Return an object mapping each name to either `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`.

**Expected behavior.** All loaders start concurrently. One failure does not prevent other outcomes from being reported. The result retains the input keys.

**Constraints.** Do not stringify errors as the only representation. Handle an empty object, a synchronous throw from a loader, and a loader returning a non-Promise value. Do not mutate the caller's `loaders` object.

**Learning goal.** Design resilient orchestration when partial data is more useful than all-or-nothing success.

## 4. A timeout is not cancellation

**Problem.** Implement `fetchWithDeadline(url, { timeoutMs, signal })` using `fetch` and `AbortController`.

**Expected behavior.** If the deadline expires, the request is aborted and the function rejects with a documented timeout error. If the caller aborts first, preserve the caller-cancellation distinction. If the request finishes first, clear the timeout timer.

**Constraints.** Validate the timeout. Do not overwrite or ignore a caller-provided signal: combine signals using `AbortSignal.any` where supported by the required runtime, or implement an equivalent listener cleanup strategy. Test caller abort before start, abort during flight, timeout, success, and HTTP error status. Remember that `fetch` normally fulfills for HTTP 404/500; check `response.ok` explicitly.

**Learning goal.** Connect cancellation to the underlying operation rather than merely racing its Promise against a timer.

## 5. Prevent stale responses from winning a race

**Problem.** A search box starts request A for `"ca"`, then request B for `"cat"`. B finishes first, but A finishes later and overwrites the newer results.

Implement a `LatestRequest` helper or equivalent UI-independent controller that ensures only the newest request may publish a result.

**Expected behavior.** Starting a new request invalidates the previous request. A stale completion must not update visible state. If possible, abort the previous request to save resources.

**Constraints.** Test out-of-order success, out-of-order rejection, a request that ignores its AbortSignal, and two requests started in the same tick. Do not rely solely on cancellation for correctness; a non-cooperative task may still settle.

**Learning goal.** Distinguish resource cancellation from stale-result suppression and reason about race conditions.

## 6. Bounded concurrency with stable result ordering

**Problem.** Implement `mapConcurrent(items, limit, mapper)` so at most `limit` mapper calls are active simultaneously.

**Expected behavior.** Results are returned in original input order even when tasks complete out of order. Empty input returns `[]`. A valid limit is a positive integer. No item is processed more than once.

**Constraints.** Do not start every task and then wrap the promises in `Promise.all`; the concurrency limit must constrain task starts. Test limit 1, limit greater than item count, synchronous mapper throws, rejection while other work is active, and out-of-order completion. Document whether the pool stops scheduling new work after the first rejection and implement that policy consistently.

**Learning goal.** Combine shared scheduling state, asynchronous workers, and deterministic result placement.

## 7. Consume an async iterable with backpressure

**Problem.** Implement `takeAsync(source, count)` as an async generator that yields at most `count` values from an async iterable.

**Expected behavior.** Values are yielded in source order. The source is not pulled again after the requested count is reached. Early consumer exit must trigger the iterator's cleanup behavior when it provides `return()`.

**Constraints.** Validate `count` as a non-negative integer. Test zero, fewer values than requested, a source that rejects during iteration, and a consumer that breaks early. Do not convert the entire source into an array.

**Learning goal.** Understand lazy async iteration, demand-driven consumption, and iterator cleanup.

## 8. Process a stream with controlled batching

**Problem.** Implement `processInBatches(source, batchSize, processBatch)` for an async iterable. Collect up to `batchSize` items, process each batch, and yield the processed batch result before reading the next batch.

**Expected behavior.** The final partial batch is processed. Empty sources produce no results. A failed batch stops iteration and propagates its error.

**Constraints.** Keep memory bounded to one batch plus the current result. Validate `batchSize`. Test exact multiples, a partial final batch, source failure halfway through a batch, and processor failure. Explain why starting every batch concurrently would change the backpressure and memory guarantees.

**Learning goal.** Build a streaming pipeline that controls both memory use and downstream pressure.

## 9. Structured task lifecycle and cleanup

**Problem.** Implement `runGroup(tasks, { signal })` where each task receives a shared `AbortSignal`. If one task fails, abort sibling work, wait for all started tasks to settle, then reject with the original failure.

**Expected behavior.** A failure triggers cancellation promptly. The function does not return while started tasks are still running cleanup. The first failure remains the primary error; later cleanup failures may be attached or reported separately.

**Constraints.** Handle an already-aborted external signal, tasks that ignore cancellation, synchronous task throws, and an empty task list. Remove event listeners in all paths. Avoid an unhandled rejection from any started task.

**Learning goal.** Treat concurrent work as a lifecycle with ownership, cancellation, and cleanup rather than detached Promises.

## 10. Integrated challenge — resilient concurrent data pipeline

**Problem.** Build `createPipeline({ source, concurrency, transform, persist, signal })`. `source` is an async iterable. Each item is transformed concurrently with a strict limit, then persisted. The pipeline returns a summary containing processed count and ordered per-item outcomes.

**Expected behavior.**

- Source items are consumed lazily; do not eagerly materialize an unbounded source.
- No more than `concurrency` transforms are active at once.
- Outcomes preserve source order even when transforms finish out of order.
- A transform or persist failure is represented according to a documented policy (fail-fast or per-item result); do not silently drop it.
- External cancellation stops new scheduling and is passed to cooperative work.
- Iterator cleanup runs when the pipeline exits early.

**Constraints.** Test empty and finite sources, a source that fails, transform and persistence failures, duplicate values with distinct positions, cancellation during active work, and a task that ignores its signal. Track active transforms and prove the maximum never exceeds the limit. Document the memory bound and any unavoidable limitation when a dependency is not cancellation-aware.

**Learning goal.** Integrate async iteration, bounded concurrency, cancellation, ordering, error policy, and resource cleanup into one production-minded abstraction.

## Completion checklist

- [ ] I can explain exactly where each async function yields control.
- [ ] I can justify which operations are sequential and which are concurrent.
- [ ] I tested out-of-order completion without relying on wall-clock guesses.
- [ ] I distinguished cancellation from ignoring a late result.
- [ ] I verified iterator cleanup and bounded memory behavior.
- [ ] I tested failure and cancellation while sibling tasks were active.

## Further reading

- [MDN — async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [MDN — await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await)
- [MDN — AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [MDN — for await...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of)
- [ECMAScript — Async Function Definitions](https://tc39.es/ecma262/#sec-async-function-definitions)

---

Happy debugging!
