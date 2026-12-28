# Identifier resolution and the scope chain

Identifier lookup begins in the current lexical environment and follows outer environments. The nearest matching binding wins: this is **lexical shadowing**.

```js
const theme = 'light';
function render() {
  const theme = 'dark';
  function button() { return theme; }
  return button();
}
console.log(render()); // dark
```

Lookup depends on where `button` is defined, not where it is called. A useful model: test the innermost environment, then follow `[[OuterEnv]]` until a binding is found or the chain ends. A binding whose value is `undefined` still exists; existence and value are different questions.

**TypeScript:** the compiler resolves type and value names at compile time. Runtime JavaScript still performs ECMAScript binding lookup; a type annotation does not create a runtime variable.

**Senior frontend connection:** deep shadowing of names like `state`, `data`, and `event` obscures ownership. Prefer names such as `requestState` or `rowData` when nested scopes are complex.

A small TypeScript example makes the compile-time/runtime boundary concrete:

```ts
type User = { id: string };
const currentUser: User = { id: 'u-1' };
function getUserId(): string { return currentUser.id; }
```

`User` is erased during compilation; `currentUser` and its lexical binding remain at runtime.
