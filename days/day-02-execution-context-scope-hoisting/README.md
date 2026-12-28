# Day 02 — Execution Context, Scope Chain & Hoisting

**Date:** 2026-12-29
**Level:** Advanced → Expert
**Runtime:** ECMAScript semantics; verify with Node.js 20+. Each snippet is independent and runs as an ES module (strict mode), unless stated otherwise.

## Learning goals

Understand declaration instantiation versus initialization, TDZ, function and block scope, lexical lookup, closures, per-iteration bindings, module/global differences, and early declaration errors.

**Method:** For every puzzle, commit to the exact output or exception before running it. Identify the binding being read, the environment that owns it, and whether it has been initialized.

## Concept notes

1. [Execution contexts and the call stack](concepts/01-execution-contexts.md)
2. [Environment Records and lexical scope](concepts/02-environment-records.md)
3. [Identifier resolution and the scope chain](concepts/03-identifier-resolution.md)
4. [Declaration instantiation and hoisting](concepts/04-declaration-instantiation.md)
5. [Temporal Dead Zone and initialization](concepts/05-tdz-initialization.md)
6. [Function, block and parameter environments](concepts/06-function-block-parameter-scope.md)
7. [Closures and per-iteration bindings](concepts/07-closures-per-iteration.md)
8. [Modules, globals and early errors](concepts/08-modules-globals-early-errors.md)

## 1. Created is not initialized

Predict each independent snippet. Give the exact exception type where applicable and identify the first failing statement.

A:
~~~js
console.log(score);
var score = 10;
~~~

B:
~~~js
console.log(score);
let score = 10;
~~~

C:
~~~js
const score = score + 1;
console.log(score);
~~~

D:
~~~js
function read() { return typeof token; }
console.log(read());
let token = "ready";
~~~

Questions: Why is typeof not an escape hatch for an uninitialized lexical binding? Which declarations create bindings before their source line executes? Distinguish creation from initialization.

**Goal:** declaration instantiation and the Temporal Dead Zone.

## 2. Function declaration vs function expression

Predict output and whether later statements execute.

~~~js
console.log(typeof alpha);
console.log(typeof beta);

function alpha() { return "A"; }
var beta = function () { return "B"; };

console.log(alpha(), beta());
~~~

Now change only var beta to let beta and predict again.

Questions: Why can alpha be called before its textual declaration? Is the function expression hoisted, or is its variable binding created before assignment? Why does one keyword change the early observations?

**Goal:** function declaration instantiation versus runtime assignment.

## 3. Function scope, block scope, and shadowing

~~~js
var item = "global";

function inspect() {
  console.log(item);
  if (true) {
    var item = "function";
    let label = "block";
    console.log(item, label);
  }
  console.log(item);
  console.log(typeof label);
}

inspect();
console.log(item);
~~~

Predict every line. Then replace only the inner var item with let item.

Questions: Which declaration shadows the outer item for the entire function? Why does the first log inside inspect not read the global? Which environment owns label?

**Goal:** var function scope, lexical block scope, and shadowing.

## 4. Default parameters have their own initialization rules

Predict each snippet independently.

A:
~~~js
const value = 5;
function calculate(value = value) { return value; }
console.log(calculate());
~~~

B:
~~~js
const base = 4;
function calculate(input = base, doubled = input * 2) {
  const base = 100;
  return [input, doubled, base];
}
console.log(calculate());
~~~

C:
~~~js
function pair(first = second, second = 2) { return [first, second]; }
console.log(pair());
~~~

Questions: Which environment is consulted by a default initializer? Why does the body-local base not affect the initializer? What changes when arguments are explicitly supplied?

**Goal:** parameter environment and left-to-right parameter initialization.

## 5. Closures retain live bindings

~~~js
function createReaders() {
  let state = "initial";
  const read = () => state;
  const update = (next) => { state = next; };
  return { read, update };
}

const first = createReaders();
const second = createReaders();
first.update("changed");
console.log(first.read());
console.log(second.read());

const { read, update } = first;
update("latest");
console.log(read());
~~~

Predict output. Then rewrite createReaders so the reader observes an immutable snapshot. Explain the lifetime and memory trade-off between a retained lexical binding and a copied value.

**Goal:** closure environments are not frozen snapshots.

## 6. Per-iteration environments

Predict the final arrays.

A:
~~~js
const callbacks = [];
for (var i = 0; i < 3; i += 1) callbacks.push(() => i);
console.log(callbacks.map((fn) => fn()));
~~~

B:
~~~js
const callbacks = [];
for (let i = 0; i < 3; i += 1) callbacks.push(() => i);
console.log(callbacks.map((fn) => fn()));
~~~

C:
~~~js
const callbacks = [];
for (let i = 0; i < 3; i += 1) {
  const snapshot = i;
  callbacks.push(() => snapshot);
}
console.log(callbacks.map((fn) => fn()));
~~~

Questions: Why does let in a classic for loop behave differently from one outer let? Which binding does each callback retain? Is C observably different from B here?

**Goal:** per-iteration lexical environments.

## 7. Global object vs module scope

A — Node.js ES module:
~~~js
var moduleVar = "module";
let moduleLet = "lexical";
console.log(globalThis.moduleVar);
console.log(globalThis.moduleLet);
console.log(moduleVar, moduleLet);
~~~

B — Browser classic script in a fresh page (not type=module):
~~~js
var scriptVar = "script";
let scriptLet = "lexical";
console.log(globalThis.scriptVar);
console.log(globalThis.scriptLet);
console.log(scriptVar, scriptLet);
~~~

Questions: Which declarations create global-object properties in each host? What changes for a browser module? Explain why top-level module declarations are not equivalent to classic-script declarations.

**Goal:** distinguish ECMAScript scope rules from host environment behavior.

## 8. Redeclaration: early error or runtime error?

For each snippet classify whether it fails during parsing/declaration instantiation or while executing. State whether any log can occur.

A:
~~~js
let mode = "safe";
var mode = "fast";
console.log(mode);
~~~

B:
~~~js
function run() {
  var status = "started";
  let status = "finished";
}
run();
~~~

C:
~~~js
{
  let count = 1;
  {
    let count = 2;
    console.log(count);
  }
  console.log(count);
}
~~~

D:
~~~js
function announce(message) {
  let message = "override";
  return message;
}
console.log(announce("hello"));
~~~

Questions: Why is nested shadowing valid but same-scope redeclaration invalid? Which failures happen before any statement runs? How can linting catch them?

**Goal:** lexical declaration conflicts and early errors.

## 9. Implement lexical scope lookup

Implement resolveBinding(name, environments) in src/day-02.js.

Input contract:
~~~js
const environments = [
  { name: "block", bindings: new Map([["count", 3]]) },
  { name: "function", bindings: new Map([["count", 2], ["label", "inner"]]) },
  { name: "global", bindings: new Map([["count", 1], ["root", true]]) },
];
~~~

Requirements:
1. Search from first environment to last (innermost to outermost).
2. Return { value, environment } for the nearest environment containing the name.
3. Return { found: false } if absent.
4. A present binding with value undefined still counts as found.
5. Do not mutate the input array, objects, or Maps.
6. Throw TypeError for a non-string/empty name or non-array environments.
7. Use an iterative algorithm and document time complexity.

Write tests in tests/day-02.test.js using node:test. Cover: innermost match; outer-only match; missing name; present undefined; empty name; invalid argument types; duplicate names proving nearest-scope precedence; empty environment list.

**Goal:** turn scope-chain lookup into a deterministic, tested algorithm.

## 10. Integrated forensic trace

Predict every output and identify every binding read before running.

~~~js
var phase = "global";

function outer(seed) {
  console.log("outer:before", phase);
  var phase = "outer";
  let count = seed;

  function report(label = phase) {
    console.log(label, phase, count);
  }

  return {
    report,
    advance() {
      count += 1;
      phase = "mutated";
      report("explicit");
    },
  };
}

const first = outer(1);
const second = outer(10);
first.report();
first.advance();
first.report("after");
second.report();
console.log("global", phase);
~~~

Questions: Why does outer:before not print global? Which phase does report resolve? Why do the two calls to outer have independent count and phase bindings? Which binding does advance mutate? Would changing the local var phase to let phase alter the result?

**Goal:** integrate hoisting, lexical environments, closures, shadowing, and parameter defaults.

---

## Completion checklist

- [ ] Predicted all outputs and exceptions before execution.
- [ ] Explained binding creation separately from initialization.
- [ ] Identified the owning environment for every shadowed identifier.
- [ ] Implemented resolveBinding and all required tests.
- [ ] Distinguished browser classic scripts, browser modules, and Node.js modules.
- [ ] Used strict mode and avoided accidental globals.

## Verification

Run the focused tests and the complete suite:

~~~bash
npm test
~~~


~~~bash
node --test tests/day-02.test.js
~~~

Keep your implementation and tests in src/ and tests/. Do not put solutions in this challenge document; it should remain reusable for a second attempt.
