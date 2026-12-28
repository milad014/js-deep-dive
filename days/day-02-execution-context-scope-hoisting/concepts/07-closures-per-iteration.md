# Closures and per-iteration bindings

A **closure** is a function together with preserved access to its lexical environment. Closures observe bindings, not automatically frozen copies of their values.

```js
function counter() {
  let value = 0;
  return { increment() { value += 1; }, read() { return value; } };
}
const a = counter(); const b = counter();
a.increment(); console.log(a.read(), b.read()); // 1 0
```

Each invocation creates an independent `value` binding. Classic `for (let ...)` loops create per-iteration bindings:

```js
const callbacks = [];
for (let index = 0; index < 3; index += 1) callbacks.push(() => index);
console.log(callbacks.map((callback) => callback())); // [0, 1, 2]
```

With `var`, callbacks share one function-scoped binding and observe its final value. **Senior frontend connection:** closures power hooks, callbacks, listeners, and selectors, but can also capture stale state or retain memory. Ask which binding is retained and how long the callback remains reachable.
