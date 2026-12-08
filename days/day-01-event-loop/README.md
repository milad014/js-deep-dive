# Day 01 — The Event Loop

**Level:** Advanced → Expert  
**Runtime:** Node.js 20+ unless a challenge explicitly says browser  
**Goal:** Build a precise mental model of synchronous execution, the call stack, tasks, microtasks, promises, timers and async functions.

## Learning objectives

By the end of this lesson, you should be able to:

1. Distinguish synchronous execution from asynchronous scheduling.
2. Explain when Promise executors and `.then()` callbacks run.
3. Trace nested microtasks without guessing.
4. Explain the relationship between `await` and Promise jobs.
5. Identify why timers do not mean "run exactly after N milliseconds".
6. Recognize microtask starvation.
7. Explain why Node.js scheduling is not identical to browser scheduling.

## Mental model

A simplified model:

1. Run the current synchronous JavaScript to completion.
2. Drain the microtask queue at the relevant checkpoint.
3. The host runtime selects the next task/phase and continues.
4. Newly queued microtasks are processed at the next microtask checkpoint.

This is a useful model, not a complete specification of every browser or Node.js scheduling detail.

## The 10 challenges

For each challenge, predict the exact output and justify every line before running it.

### 1. Synchronous code vs microtasks

```js
console.log("A");

setTimeout(() => console.log("B"), 0);

Promise.resolve().then(() => console.log("C"));

console.log("D");
```

Questions:
- What is the exact output order?
- Why does the timer not run between the two synchronous logs?

### 2. Nested microtasks

```js
console.log("start");

Promise.resolve().then(() => {
  console.log("microtask 1");

  Promise.resolve().then(() => {
    console.log("nested microtask");
  });
});

Promise.resolve().then(() => console.log("microtask 2"));

console.log("end");
```

Questions:
- Does the nested callback run immediately?
- Does it run before or after the second top-level callback? Explain queue behavior.

### 3. Promise executor timing

```js
console.log("1");

new Promise((resolve) => {
  console.log("2");
  resolve();
  console.log("3");
}).then(() => console.log("4"));

console.log("5");
```

Questions:
- Which parts execute synchronously?
- Does calling `resolve()` stop the executor?

### 4. Promise chain ordering

```js
Promise.resolve()
  .then(() => {
    console.log("A");
    return "value";
  })
  .then((value) => {
    console.log("B", value);
    return Promise.resolve("next");
  })
  .then((value) => console.log("C", value));

Promise.resolve().then(() => console.log("D"));
```

Questions:
- What is the output order?
- Why does returning a promise affect when the next handler can run?

### 5. async/await boundary

```js
async function run() {
  console.log("inside 1");
  await null;
  console.log("inside 2");
}

console.log("before");
run();
console.log("after");

Promise.resolve().then(() => console.log("other microtask"));
```

Questions:
- Which part of the async function runs before the first `await`?
- Where is the continuation scheduled?
- Predict the exact order.

### 6. finally and promise propagation

```js
Promise.resolve("original")
  .finally(() => {
    console.log("finally");
    return "ignored";
  })
  .then((value) => console.log("then:", value));

Promise.reject(new Error("failure"))
  .finally(() => console.log("rejected finally"))
  .catch((error) => console.log("catch:", error.message));
```

Questions:
- Does a fulfilled promise keep its original value after a normal `finally` callback?
- Does `finally` convert a rejection into fulfillment?
- What if the callback passed to `finally` throws?

### 7. Timer vs microtask

```js
setTimeout(() => console.log("timer 1"), 0);

Promise.resolve().then(() => {
  console.log("microtask 1");
  setTimeout(() => console.log("timer 2"), 0);
});

queueMicrotask(() => console.log("microtask 2"));

console.log("sync");
```

Questions:
- Which callbacks are microtasks?
- Why should you avoid assuming an exact timer delay?
- What is the expected ordering in a normal Node.js run?

### 8. Microtask starvation

```js
let count = 0;

function scheduleForever() {
  queueMicrotask(() => {
    count += 1;

    if (count < 5) {
      console.log("microtask", count);
      scheduleForever();
    }
  });
}

setTimeout(() => console.log("timer"), 0);

scheduleForever();
console.log("sync");
```

Questions:
- Does the timer run before the recursively queued microtasks finish?
- What could happen if the recursion never stopped?
- Why can excessive microtasks harm responsiveness?

### 9. Implement a trace utility

Implement `traceExecution` in `src/day-01.js`.

Requirements:
- Accept a label and a callback.
- Log the label before executing the callback.
- Return the callback's return value.
- If the callback throws, log the error and rethrow it.
- Do not swallow errors.

Add tests in `tests/day-01.test.js`.

### 10. Browser vs Node.js scheduling

Compare these concepts:

- Browser task queues and microtask checkpoints
- Node.js event loop phases
- `setTimeout`, `setImmediate`, `process.nextTick`, `queueMicrotask`
- Promise reactions

Questions:
- Why is `process.nextTick` not a browser API?
- Why can the relative order of `setTimeout(fn, 0)` and `setImmediate(fn)` depend on context?
- Which scheduling assumptions are portable across browser and Node.js?

Do not answer this one by memorizing a single console output. Explain the host-runtime model.

## Completion checklist

- [ ] I predicted all 10 challenges before execution.
- [ ] I can explain each output without saying only "because it is async".
- [ ] I implemented and tested challenge 9.
- [ ] I can explain at least three differences between browser and Node.js scheduling.
