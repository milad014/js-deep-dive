# Day 03 — Solutions and review notes

Do the ten prompts in [the challenge lab](../days/day-03-closures-lexical-environments-memory/challenges.md) before reading this guide.

## Expected reasoning

1. The `var` callbacks share one function-scoped binding and observe `3`; each `let` loop iteration has its own binding and returns `0,1,2`. Combined output: `3,3,3,0,1,2`.
2. Each `createCounter` call creates an independent `current` binding. The implementation is in `src/day-03.js`; it validates finite numbers and freezes only the public API surface.
3. `read()` first returns `draft`, then `published`: the closure reads a live binding. Replacing `let` with `const` makes `publish` throw on assignment.
4. A wallet should validate before mutation. Keep the balance in a lexical binding and expose only operations; never return the binding itself.
5. Lookup starts at `inner`, then `middle`, `outer`, and global. `count` is updated in `outer`; `label` resolves globally only if no nearer binding shadows it; `suffix` resolves in `middle`.
6. Synchronous logs occur before timer callbacks. The callback reads the binding when it runs, so it sees `updated`; do not infer exact timer latency from delay zero.
7. `createSubscription` snapshots listeners for each emission, makes unsubscribe idempotent, continues after individual failures, then throws `AggregateError`. This policy is explicit and tested.
8. WeakMap keys use identity, not structural equality. Frozen objects and functions are valid keys. Garbage collection timing cannot be asserted deterministically.
9. `memoize` uses `Map.has`, preserves `this`, and does not cache thrown calls. The default resolver uses the first argument; supply a domain-specific resolver for other signatures.
10. `onceAsync` stores the first promise before the wrapped function executes (the function is entered in a microtask). It shares the exact promise and permanently caches rejection as well as fulfillment. Change this only with an explicitly designed retry state machine.

## Verification

```bash
node --test tests/day-03.test.js
npm test
```

The tests assert behavior, not garbage-collector timing or engine-specific memory layout.

## TypeScript design exercise

A useful public contract is `type Unsubscribe = () => void` and `type Listener<T> = (value: T) => void`. Model the API with generics, keep internal state typed as `unknown` where appropriate, and remember that static types do not prove cleanup, identity, or retention behavior.
