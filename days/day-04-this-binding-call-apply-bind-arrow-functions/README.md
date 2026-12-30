# Day 04 — `this` Binding, Function Methods & Arrow Functions

**Level:** Advanced → Expert · **Runtime:** Node.js 20+ ES modules (strict mode)

این روز از ۱۰ challenge موجود در همین پوشه استفاده می‌کند و آن‌ها را با درس‌های مفهومی، راه‌حل‌ها و پیاده‌سازی تست‌پذیر تکمیل می‌کند. برای هر snippet ابتدا خروجی را پیش‌بینی کن و بعد اجرا کن.

## Learning path

1. [Call-time `this`](concepts/01-this-is-a-call-time-binding.md)
2. [Binding modes and strictness](concepts/02-this-modes-and-strictness.md)
3. [`call`, `apply` and forwarding](concepts/03-call-apply-and-argument-forwarding.md)
4. [`bind` and partial application](concepts/04-bind-bound-functions-and-partial-application.md)
5. [Constructor binding and `new.target`](concepts/05-constructor-binding-and-new-target.md)
6. [Arrow functions and lexical `this`](concepts/06-arrow-functions-and-lexical-this.md)
7. [Callback contracts and method extraction](concepts/07-callback-contracts-and-method-extraction.md)
8. [TypeScript `this` typing](concepts/08-typing-this-and-safe-utilities.md)

## Practice and implementation

- Complete the 10 challenges below this index, especially challenges 8–10.
- Read [`solutions/day-04.md`](../../../solutions/day-04.md) only after attempting the exercises.
- Run `node --test tests/day-04.test.js` and `npm test`.
- Runtime utility implementation: [`src/day-04.js`](../../../src/day-04.js).

## Senior frontend review

Review callback receiver contracts, stable function identity, class-field arrow trade-offs, event host differences, and TypeScript receiver signatures. Distinguish receiver correctness from stale-closure correctness in UI code.

## Completion checklist

- [ ] Predict default, implicit, explicit, constructor and lexical binding.
- [ ] Explain detached methods and callback host contracts.
- [ ] Explain why bound `this` is ignored by `new`.
- [ ] Implement and test a bind-like utility with documented limitations.
- [ ] Use TypeScript `this` parameters without confusing them with runtime arguments.
## 1. The call site wins

**Problem.** Predict every output. Explain why the same function can observe different receivers.

~~~js
"use strict";

function identify() {
  return this?.name ?? "no receiver";
}

const first = { name: "first", identify };
const second = { name: "second", identify };

console.log(first.identify());
console.log(second.identify());

const detached = first.identify;
console.log(detached());
~~~

**Expected behavior.** Give the three exact lines. Identify the receiver in each call and explain the strict-mode default binding behavior.

**Constraints.** Do not modify `identify` or either object.

**Learning goals.** Implicit method binding, detached function references, and strict-mode `this`.

**Edge cases.** Replace the optional-chain expression with `this.name`. Which call throws, and why? What would change in a non-strict classic script?

## 2. `call` versus `apply`

**Problem.** Implement `format(prefix, suffix)` so that it reads `name` and `score` from its receiver. Invoke it for two different records using both `call` and `apply`.

~~~js
"use strict";

function format(prefix, suffix) {
  return prefix + this.name + ": " + this.score + suffix;
}

const player = { name: "Ada", score: 42 };
~~~

**Expected behavior.** Produce identical strings using `format.call(...)` and `format.apply(...)`.

**Constraints.** Do not copy properties onto the function or use global variables. Keep the function reusable with arbitrary compatible records.

**Learning goals.** Explicit receiver selection and the difference between positional arguments and an argument array.

**Edge cases.** Test an empty argument list, an array-like object with numeric keys and `length`, and a missing receiver. Explain what strict mode changes for the last case.

## 3. Bound functions and partial application

**Problem.** Predict the output and explain which values are fixed by `bind`.

~~~js
"use strict";

function describe(prefix, punctuation) {
  return prefix + this.name + punctuation;
}

const original = { name: "Mina" };
const replacement = { name: "Reza" };
const bound = describe.bind(original, "Hello, ");

console.log(bound("!"));
console.log(bound.call(replacement, "?"));
console.log(bound.apply(replacement, ["..."]));
~~~

**Expected behavior.** Give all three exact strings. Explain why later explicit receiver arguments do or do not replace the bound receiver.

**Constraints.** Do not change the function or the binding expression.

**Learning goals.** Bound `this`, pre-applied arguments, and the precedence of binding mechanisms.

**Edge cases.** Rebind `bound` to another object. Does it replace the original bound receiver? What happens if the bound function is called with extra arguments?

## 4. Constructor calls and bound functions

**Problem.** Predict the values and the result of the `instanceof` checks.

~~~js
function Account(owner) {
  this.owner = owner;
}

const BoundAccount = Account.bind({ owner: "ignored" }, "Nora");
const account = new BoundAccount();

console.log(account.owner);
console.log(account instanceof Account);
console.log(account instanceof BoundAccount);
~~~

**Expected behavior.** Explain why construction is not equivalent to an ordinary call of the bound function.

**Constraints.** Do not alter the constructor or bound function.

**Learning goals.** The `new` call form, constructor binding, and bound function prototype behavior.

**Edge cases.** Add an explicit object return from `Account`. Then return a primitive instead. Explain which returned value becomes the result of construction.

## 5. Arrow functions are not methods with shorter syntax

**Problem.** Predict the output, then repair the API without changing its public method names.

~~~js
"use strict";

const counter = {
  value: 0,
  increment: () => {
    this.value += 1;
    return this.value;
  },
  read() {
    return this.value;
  },
};

console.log(counter.increment());
console.log(counter.read());
~~~

**Expected behavior.** Explain why the arrow does not receive `counter` as its `this`. Rewrite `increment` so it updates the counter.

**Constraints.** Keep `value`, `increment`, and `read`. Do not introduce a global counter.

**Learning goals.** Lexical `this` in arrows versus dynamic `this` in ordinary functions.

**Edge cases.** Move the object into a factory function and compare an arrow created inside the factory with one created at module top level.

## 6. Callback APIs and lost receivers

**Problem.** Diagnose the failure and implement two correct alternatives.

~~~js
"use strict";

const service = {
  prefix: "[service]",
  handle(message) {
    return this.prefix + " " + message;
  },
};

const messages = ["connected", "ready"];
const output = messages.map(service.handle);
console.log(output);
~~~

**Expected behavior.** Return `[service] connected` and `[service] ready` in order.

**Constraints.** Keep `handle` reusable. Implement one solution with an arrow wrapper and one with `bind`. Do not edit `Array.prototype`.

**Learning goals.** Callback invocation semantics and why passing a method reference does not preserve its original receiver.

**Edge cases.** Explain the extra arguments supplied by `map` (`value`, `index`, `array`). Why can binding the receiver still be preferable to forwarding callback arguments manually?

## 7. Event handlers: dynamic versus lexical receiver

**Problem.** A UI-like object exposes a handler that should increment its own `clicks` field. Compare these two definitions and explain their behavior when passed to a callback system that invokes handlers with a chosen receiver.

~~~js
const widget = {
  clicks: 0,
  onClick() {
    this.clicks += 1;
  },
  onClickArrow: () => {
    this.clicks += 1;
  },
};
~~~

**Expected behavior.** Describe which handler can use the callback system's receiver and which cannot. Write a small host simulation that invokes a handler with `handler.call(widget)`.

**Constraints.** No browser DOM is required. Do not assume Node's `EventEmitter` has browser DOM receiver semantics.

**Learning goals.** Host callback contracts, dynamic receiver assignment, and lexical `this`.

**Edge cases.** Compare `handler.call(widget)` with `const detached = widget.onClick; detached()` under strict mode. Explain the resulting error or state change.

## 8. Build a safe `bind`-like utility

**Problem.** Implement `myBind(fn, receiver, ...presetArgs)` for ordinary function calls.

~~~js
function myBind(fn, receiver, ...presetArgs) {
  // TODO
}
~~~

**Expected behavior.** The returned function invokes `fn` with `receiver` and concatenates preset arguments before call-time arguments.

**Constraints.** Validate that `fn` is callable. Preserve the receiver even if the returned function is called with `call` or `apply`. Document that this exercise does not implement native `new` behavior, function `name`, or exact `length` metadata.

**Learning goals.** Explicit receiver forwarding, rest parameters, and partial application.

**Edge cases.** Test zero preset arguments, zero call-time arguments, primitive receivers in strict mode, and a function that throws. The thrown error must propagate unchanged.

## 9. Method borrowing without mutation

**Problem.** Implement `sumScores` that borrows `Array.prototype.reduce` to sum a numeric array-like object.

~~~js
const data = {
  0: 4,
  1: 7,
  2: 9,
  length: 3,
};
~~~

**Expected behavior.** Return `20` without converting `data` into an array or adding methods to it.

**Constraints.** Use `call` or `apply` to borrow `reduce`. Do not mutate the input. Reject invalid lengths and non-finite numeric entries.

**Learning goals.** Generic built-in methods, receiver requirements, and array-like objects.

**Edge cases.** Test length zero, sparse indexes, a fractional length, a negative length, and a getter that throws. Decide which cases your validation handles and document the rest.

## 10. Integrated challenge: a receiver-safe command registry

**Problem.** Build a `CommandRegistry` that stores command handlers and executes them with a defined context.

Required API:

~~~js
const registry = createCommandRegistry({ user: "Ada" });

registry.register("greet", function (message) {
  return this.user + ": " + message;
});

registry.execute("greet", "hello"); // "Ada: hello"
registry.registerBound("fixed", someObject, handler);
registry.execute("fixed", "hello");
registry.unregister("greet");
~~~

**Expected behavior.** `execute` invokes ordinary registered handlers with the registry context. `registerBound` uses the explicitly supplied receiver. Unknown commands throw a descriptive error. Unregistering a missing command returns `false`; removing an existing command returns `true`.

**Constraints.** Do not mutate handler functions or global state. Validate command names and handler callability. Keep storage private. Do not use arrow functions for handlers whose `this` is intentionally supplied by the registry.

**Learning goals.** Combine call-site reasoning, explicit binding, method design, validation, and encapsulation into a testable API.

**Edge cases.** Test duplicate registration policy, empty names, a handler that throws, a handler returning a Promise, a bound handler registered twice, and attempts to execute after unregistering. State whether duplicate registration replaces or rejects, and prove it with tests.

---

## Completion checklist

- [ ] Predicted every output and exception before execution.
- [ ] Explained the call form that supplies `this` in each case.
- [ ] Distinguished lexical `this` from dynamically supplied `this`.
- [ ] Tested strict-mode behavior in Node.js ES modules.
- [ ] Implemented challenges 8–10 with `node:test`.
- [ ] Documented any deliberate differences from native `bind`.
