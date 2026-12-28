# Execution Contexts: the runtime bookkeeping model

An **Execution Context** is the ECMAScript specification's model for tracking evaluation. It is not a JavaScript object you can inspect, nor must an engine implement it as a literal record. The currently running context is the top of an agent's execution-context stack.

When a function is called, evaluation enters a new context; when it returns, that context stops being the running one. This model explains call-stack traces, local bindings, and why synchronous JavaScript runs to completion before another task is selected.

```js
function parse(input) { return normalize(input); }
function normalize(value) { return value.trim().toLowerCase(); }
console.log(parse('  HELLO  '));
```

Conceptually, `parse` calls `normalize`, so `normalize` is active until it returns. Do not confuse this abstract model with engine-specific stack-frame layouts. An execution context tracks components including `LexicalEnvironment`, `VariableEnvironment`, and (where relevant) `PrivateEnvironment`; these are specification components, not guaranteed one-to-one memory allocations.

**Senior frontend connection:** async callbacks resume in a later turn/context; they do not keep the original synchronous call stack alive. When debugging, distinguish source nesting from the actual call path.

**Check yourself:** Is an Execution Context observable from ordinary JavaScript? Does every context map to one physical stack frame? Explain why both answers matter.
