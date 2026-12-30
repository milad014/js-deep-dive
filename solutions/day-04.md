# Day 04 — Solutions and reasoning

## Challenge guide

1. `obj.method()` and `(obj.method)()` preserve the property-reference receiver; assigning/destructuring the function first loses it. In strict mode the detached call sees `undefined`.
2. `call` takes positional arguments; `apply` takes an array-like argument list. Both supply the receiver explicitly.
3. `bind` fixes the original receiver and prepends preset arguments. Later `call`/`apply` receiver values are ignored.
4. A bound constructor preserves preset arguments. `new` creates the instance and ignores the bound receiver; the instance remains an instance of the target constructor.
5. An arrow object property captures the surrounding lexical `this`; use method shorthand for a receiver supplied by the call-site.
6. Use `messages.map((message) => service.handle(message))`, `messages.map(service.handle, service)`, or `messages.map(service.handle.bind(service))`.
7. A normal method can receive a host-supplied receiver through `call`; an arrow cannot be rebound.
8. See `myBind` in `src/day-04.js`. It validates callability, preserves the receiver and prepends arguments. It deliberately omits native `new` semantics and function metadata.
9. `sumScores` validates a safe non-negative integer length, dense numeric entries and finite values without mutating the array-like object.
10. `createCommandRegistry` keeps a private Map, uses registry context for `register`, explicit receiver for `registerBound`, replaces duplicate names and returns booleans from `unregister`.

## TypeScript patterns

```ts
type ReceiverFunction<T, A extends unknown[], R> = (this: T, ...args: A) => R;
function invokeWith<T, A extends unknown[], R>(
  fn: ReceiverFunction<T, A, R>, receiver: T, args: A,
): R {
  return fn.apply(receiver, args);
}
```

`this` parameters are erased at runtime. Use tuple generics to preserve argument positions and return types; avoid widening everything to `any[]` in public APIs.

## Design notes

A receiver-safe callback is not automatically lifecycle-safe: a React callback can have the correct `this` and still capture stale state. Treat function identity, receiver semantics, and closure freshness as separate concerns.
