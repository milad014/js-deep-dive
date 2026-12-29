# Day 03 — Closures, Lexical Environments & Memory

**Level:** Advanced
**Runtime:** Node.js 20+ unless a browser-specific behavior is stated.
**Method:** Predict first, run second, explain every result.

Closures are functions that retain access to their lexical environment. This lesson progresses from output prediction to implementation, testing, and lifecycle reasoning.

## How to work

For every prediction challenge, write the exact output and order before running it. Explain which binding is read, when it is read, and why that binding remains reachable. For implementation tasks, add tests using node:test and node:assert/strict.

---

## 1. The loop that remembers the wrong thing

**Problem.** Predict the output and explain the environment captured by each callback.

~~~js
function makeTasks() {
  const tasks = [];
  for (var i = 0; i < 3; i++) tasks.push(() => i);
  for (let j = 0; j < 3; j++) tasks.push(() => j);
  return tasks;
}
console.log(makeTasks().map((fn) => fn()).join(","));
~~~

**Expected behavior.** Determine the exact six values in order. Rewrite only the first loop so its callbacks return distinct values without changing the callback body.

**Constraints.** Do not use setTimeout, an IIFE, or a global variable. Preserve the three-iteration loop.

**Learning goals.** Distinguish function-scoped var, per-iteration lexical bindings created by let, and closure capture from value copying.

**Edge case.** What changes if each callback is invoked synchronously inside the loop?

## 2. Independent state, shared state

**Problem.** Implement createCounter(initialValue = 0). Each returned counter exposes increment(step = 1), decrement(step = 1), and value().

**Expected behavior.** Two counters created with different initial values evolve independently. Calling value() never mutates state.

**Constraints.** Keep mutable state inaccessible from outside. Reject non-finite initial values and steps with TypeError. Do not use classes, module-level mutable state, or object properties as storage.

**Learning goals.** Use a factory and closure to encapsulate private state; understand why each factory call creates a distinct lexical environment.

**Edge cases.** Test zero, negative steps, NaN, Infinity, omitted arguments, and two counters with the same initial value. Equal values must not imply shared state.

## 3. A binding is not a snapshot

**Problem.** Predict the output. Do not assume a closure freezes a value.

~~~js
function createReader() {
  let status = "draft";
  const read = () => status;
  const publish = () => { status = "published"; };
  return { read, publish };
}
const state = createReader();
const first = state.read;
console.log(first());
state.publish();
console.log(first());
~~~

**Expected behavior.** State the two output lines and explain why the same function observes a changed value.

**Constraints.** Keep the returned API unchanged.

**Learning goals.** Explain lexical bindings and live access to a binding rather than a copied primitive value.

**Edge case.** Change status from let to const. Identify which operation becomes invalid and when the error occurs.

## 4. Private state and controlled access

**Problem.** Implement createWallet(openingBalance) with deposit(amount), withdraw(amount), and getBalance().

**Expected behavior.** Deposits increase the balance; valid withdrawals decrease it; invalid operations leave the balance unchanged and throw a meaningful error.

**Constraints.** Balance must not be directly readable or writable. Reject non-finite or non-positive transaction amounts. Reject withdrawals greater than the balance. Do not return the internal state object.

**Learning goals.** Use closures as an encapsulation boundary and distinguish an API from hidden implementation state.

**Edge cases.** Test zero opening balance, exact withdrawal to zero, negative zero, NaN, and attempts to mutate the returned API. Decide whether freezing the API is useful and justify your choice.

## 5. Nested environments and name resolution

**Problem.** Predict the output and draw the lexical lookup path for every identifier.

~~~js
const label = "global";
function outer() {
  const label = "outer";
  let count = 1;
  return function middle() {
    const suffix = "!";
    return function inner() {
      count += 1;
      return label + ":" + count + suffix;
    };
  };
}
const get = outer()();
console.log(get());
console.log(get());
console.log(label);
~~~

**Expected behavior.** Give the exact three output lines. For each identifier inside inner, identify the environment where it is resolved.

**Constraints.** Do not execute until you have written the lookup chain.

**Learning goals.** Understand lexical scope, shadowing, retained outer bindings, and mutation of a captured binding.

**Edge case.** Add a same-named count inside inner. Predict what changes if it is declared with let and explain why shadowing does not update the outer binding.

## 6. The delayed callback and stale data

**Problem.** Predict the output and explain synchronous execution, timer callbacks, and closure reads.

~~~js
function scheduleReport() {
  let message = "scheduled";
  const report = () => console.log(message);
  setTimeout(report, 0);
  message = "updated";
  console.log("sync:", message);
}
scheduleReport();
console.log("after call");
~~~

**Expected behavior.** Provide the complete output order for Node.js 20+ and explain why the timer callback observes that value.

**Constraints.** Do not assume setTimeout(..., 0) means immediate execution. Separate guaranteed JavaScript semantics from environment-specific scheduling details.

**Learning goals.** Connect closures to asynchronous execution and distinguish capturing a binding from capturing a snapshot.

**Edge cases.** Compare passing report with passing a precomputed string to a helper. What is evaluated at scheduling time?

## 7. A listener that never lets go

**Problem.** Implement a subscription utility with subscribe(listener), emit(value), clear(), and listenerCount(). subscribe returns an unsubscribe function.

**Expected behavior.** Unsubscribing twice is safe. A listener removed before an emission is not called. clear leaves zero active listeners.

**Constraints.** Keep the listener collection private. Define whether listeners added or removed during emission affect that same emission; implement the rule consistently.

**Learning goals.** Reason about reachability: a closure can keep data alive, and a long-lived publisher can retain callbacks and everything they reference.

**Edge cases.** Test duplicate registration, unsubscribe during emission, a listener that throws, and a listener that subscribes another listener. Decide whether one throwing listener prevents later listeners. Prove cleanup with listenerCount.

## 8. WeakMap metadata without ownership

**Problem.** Implement attachMetadata(target, metadata) and readMetadata(target) using WeakMap.

**Expected behavior.** Metadata is retrieved for the exact object used as a key. A structurally identical object must not retrieve it.

**Constraints.** Do not attach metadata as a property. Reject primitive keys with a clear error. Do not attempt to enumerate the WeakMap.

**Learning goals.** Understand object identity, weak-keyed associations, and why a WeakMap is useful when metadata should not itself keep a key alive.

**Edge cases.** Test two objects with identical properties, a frozen object, a function as key, and a primitive key. Explain why a garbage-collection test is not a reliable ordinary unit test: collection timing is nondeterministic.

## 9. Memoization with identity and falsy values

**Problem.** Implement memoize(fn, keyResolver?). Repeated calls with the same resolved key reuse the first computed result.

**Expected behavior.** The wrapped function runs once per cached key. Its return value may be undefined, false, zero, or an empty string; those values must still be cached.

**Constraints.** Preserve this and arguments. Use Map for the default key strategy. The optional resolver receives the same this and arguments and returns a valid Map key. Do not serialize arguments with JSON.stringify as the default strategy.

**Learning goals.** Apply closure-backed caches, understand Map key equality and object identity, and avoid confusing “not cached” with “cached a falsy value.”

**Edge cases.** Test zero arguments, one object passed twice, distinct but structurally equal objects, undefined results, thrown exceptions, and a resolver returning NaN. Decide whether thrown results are cached; choose and test a consistent policy. Explain how an unbounded cache can become a memory leak.

## 10. Final challenge — A once-only async operation

**Problem.** Implement onceAsync(fn), returning a function that invokes fn at most once and shares the same in-flight promise and settled result across every call.

**Expected behavior.** Concurrent callers receive the exact same Promise object. A successful result is reused. Explicitly define whether rejection is cached permanently or allows a later retry; document and test the policy.

**Constraints.** Preserve this and arguments on the first invocation. Handle synchronous throws and returned promises. Do not create a new wrapper promise for each caller. Do not use external libraries.

**Learning goals.** Combine closure state, promise identity, error propagation, and reentrancy-safe initialization.

**Edge cases.** Test simultaneous calls, different arguments after the first call, synchronous throw, rejected promise, non-promise return value, and reentrant invocation before the first call settles. Verify promise identity with strictEqual, not merely equal resolved values.

**Deliverables.** Submit the implementation, at least eight focused tests, and a short note explaining retained state and rejection policy. Include a test that fails if the wrapper creates a fresh Promise for every invocation.

---

## Completion checklist

- [ ] Predicted every output before running it.
- [ ] Explained which lexical binding each closure reads.
- [ ] Distinguished a captured binding from a copied value.
- [ ] Tested independent factory instances and private state.
- [ ] Identified at least two retention or cleanup risks.
- [ ] Implemented and tested memoization and async-once utilities.
- [ ] Documented runtime assumptions and intentionally unspecified behavior.

## Further reading

- [MDN — Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)
- [ECMAScript — Environment Records](https://tc39.es/ecma262/#sec-environment-records)
- [MDN — WeakMap](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap)
