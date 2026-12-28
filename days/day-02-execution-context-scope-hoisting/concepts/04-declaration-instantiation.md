# Declaration instantiation: hoisting is an incomplete metaphor

Before a script, module, or function body executes its statements, ECMAScript performs declaration-instantiation work. Bindings are established according to declaration kind; later execution initializes or assigns values at defined points.

```js
console.log(typeof handler); // function
console.log(count);          // undefined
function handler() {}
var count = 3;
```

The function declaration is available before ordinary statement execution. The `var` binding exists and initially has value `undefined`; its assignment happens at the statement. “The declaration moves to the top” hides these differences. `let` and `const` bindings are also established early but remain uninitialized until their declaration is evaluated.

**TypeScript:** `declare const client: Client` emits no runtime initialization. It describes a value expected from the surrounding environment; it does not create one.

**Senior frontend connection:** prefer explicit module initialization and dependency boundaries over relying on declaration-order tricks.
