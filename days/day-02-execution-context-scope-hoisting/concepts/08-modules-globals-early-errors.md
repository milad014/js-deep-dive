# Modules, globals and early errors

Top-level declarations in an ES module belong to its module environment; they do not become properties of `globalThis`. Browser classic scripts have different global declaration behavior, and Node.js modules have host-specific module environments.

```js
// Run as an ES module (`package.json` sets type=module).
var localToModule = 'value';
let lexicalToModule = 'other';
console.log(globalThis.localToModule);    // undefined
console.log(globalThis.lexicalToModule);  // undefined
```

State the host and script kind whenever discussing globals. Some declaration conflicts are **early errors**: source is rejected before ordinary statements execute. A same-scope `let`/`var` conflict is invalid; nested lexical shadowing is valid because bindings belong to different scopes.

```js
{ const item = 'outer'; { const item = 'inner'; console.log(item); } }
```

**TypeScript:** compiler diagnostics catch many duplicate declarations, but emitted JavaScript and runtime module boundaries remain the execution model. **Senior frontend connection:** module boundaries prevent accidental global collisions and make dependencies explicit.
