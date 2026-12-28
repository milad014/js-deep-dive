# Temporal Dead Zone: a binding exists before it can be read

A lexical binding introduced by `let`, `const`, or `class` is uninitialized from the start of its scope until evaluation reaches its declaration. Access during this interval throws `ReferenceError`. This interval is the **Temporal Dead Zone (TDZ)**.

```js
{
  // console.log(status); // ReferenceError
  let status = 'ready';
  console.log(status);
}
```

`typeof` does not bypass the TDZ:

```js
function inspect() {
  // typeof token; // ReferenceError
  let token = 'present';
}
inspect();
```

This differs from an unresolvable identifier, where `typeof missingName` returns `'undefined'`. The operator has a special case for unresolvable references, not uninitialized lexical bindings. `const` additionally requires initialization and disallows reassignment; it does not deeply freeze objects.

**Senior frontend connection:** TDZ errors can expose cyclic module initialization or a value read before setup. Fix initialization order rather than masking the exception with `typeof` checks.
