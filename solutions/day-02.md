# Day 02 — Solution notes

These are explanations, not substitutes for predicting the snippets first. Each challenge in the lesson is independent unless it says otherwise.

## 1. Created is not initialized

- A: `undefined`, then `score` is assigned `10`. The `var` binding exists before its assignment.
- B: `ReferenceError`. `score` is in its lexical scope but is still uninitialized (TDZ).
- C: `ReferenceError`. The initializer reads the same `const` binding before initialization.
- D: `ReferenceError`. `typeof` does not suppress access to an uninitialized lexical binding.

## 2. Function declaration vs expression

The first `typeof` is `"function"`; the second is `"undefined"` with `var beta` and the final line prints the function result strings `A B`. Replacing `var beta` with `let beta` makes the early `typeof beta` throw `ReferenceError` because the lexical binding is in its TDZ.

## 3. Function, block scope and shadowing

Output: `undefined`, `function block`, `function`, `undefined`, `global`. The function-scoped `var item` shadows the outer binding throughout `inspect`, even before its assignment. `label` is block-scoped and is not visible after the block.

## 4. Default parameters

- A: `ReferenceError`; the parameter named `value` shadows the outer `value`, and its default initializer reads that uninitialized parameter binding.
- B: `[4, 8, 100]`; defaults are evaluated in parameter order, and the body-local `base` is not in scope for the parameter initializer.
- C: `ReferenceError`; the first parameter initializer attempts to read the later, not-yet-initialized parameter `second`.

## 5. Closures retain live bindings

Output: `changed`, `initial`, `latest`. Both functions returned from one call share that call's `state` binding; separate calls create independent bindings. A snapshot version can return `const snapshot = state` and close over `snapshot`, intentionally preventing later updates from changing the observed value.

## 6. Per-iteration environments

A: `[3, 3, 3]`; B: `[0, 1, 2]`; C: `[0, 1, 2]`. `var` uses one function-scoped binding. A classic `for` loop with `let` creates per-iteration bindings; C explicitly creates a fresh `const` binding inside each loop-body evaluation.

## 7. Global object vs module scope

A (Node ES module): both `globalThis` reads are `undefined`; the final line prints `module lexical`. B (browser classic script): `globalThis.scriptVar` is `"script"`, `globalThis.scriptLet` is `undefined`, and the final line prints `script lexical`. Browser modules behave like modules, not classic scripts.

## 8. Redeclaration

A and B are early syntax/declaration errors; no `console.log` executes. C is valid and prints `2`, then `1`. D is an early error because a parameter and a same-function lexical declaration cannot redeclare `message` in that way.

## 9. Lexical lookup implementation

See `src/day-02.js`. The algorithm scans environments from inner to outer and uses `Map.has`, not a truthiness check, so a present binding whose value is `undefined` is still found. It performs O(E) map lookups for E environments and does not mutate the inputs. Tests are in `tests/day-02.test.js`.

## 10. Integrated forensic trace

Output:

```text
outer:before undefined
outer 1 1
explicit mutated 2
after mutated 2
outer 10 10
global global
```

The local `var phase` binding is established before the first statement in `outer`, so the first log reads `undefined`, not the global string. Each call creates independent `phase` and `count` bindings. `report` resolves the `phase` and `count` belonging to its own `outer` invocation; `advance` mutates those same bindings. Replacing local `var phase` with `let phase` preserves the first log's `undefined` behavior because the binding is still in its TDZ at that point, so it actually changes the first result to a `ReferenceError`.
