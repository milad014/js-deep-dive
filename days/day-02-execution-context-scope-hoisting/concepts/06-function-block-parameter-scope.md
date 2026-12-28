# Function, block and parameter environments

`var` is function-scoped (or script/global-scoped where applicable); `let` and `const` are block-scoped. A block declaration can shadow an outer binding without changing it.

```js
const mode = 'outer';
function run() {
  if (true) { const mode = 'inner'; console.log(mode); }
  console.log(mode);
}
run(); // inner, then outer
```

Default parameter initializers run when an argument is `undefined`, from left to right, and can refer to earlier parameters. They cannot read later parameters before initialization.

```js
function createLabel(prefix = 'item', value = prefix.toUpperCase()) {
  const bodyPrefix = 'body';
  return `${value}:${bodyPrefix}`;
}
console.log(createLabel()); // ITEM:body
```

The body-local `bodyPrefix` does not participate in parameter initialization. Non-simple parameter lists (defaults, destructuring, rest) have more nuanced environment behavior than a simplistic “one function scope” model.

**Senior frontend connection:** make configuration inputs explicit; defaults depending on hidden mutable outer state make components and utilities harder to test.
