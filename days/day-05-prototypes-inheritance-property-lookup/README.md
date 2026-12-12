# Day 05 — Prototypes, Inheritance & Property Lookup

**Date:** 2026-12-12
**Level:** Advanced → Expert
**Runtime:** Node.js 20+ ES modules. Each challenge is independent unless stated otherwise.

## Learning goals

- Explain the difference between an object's own properties and properties found through its prototype chain.
- Predict lookup, shadowing, mutation, and deletion behavior.
- Inspect and define property descriptors safely.
- Build objects with `Object.create` and constructor functions.
- Understand class inheritance, `super`, and the limits of `instanceof`.
- Avoid prototype-pollution hazards and accidental shared mutable state.

**Method:** Predict exact output or errors first. Draw the prototype chain, identify the object where each property is found, then run the snippet. For implementation tasks, write tests for the listed edge cases.

---

## 1. Trace the property lookup chain

**Problem.** Predict every output and identify the exact object that supplies each value.

~~~js
const grandparent = { region: "north", status: "active" };
const parent = Object.create(grandparent);
parent.team = "platform";
const child = Object.create(parent);
child.name = "Ada";

console.log(child.name);
console.log(child.team);
console.log(child.region);
console.log(Object.hasOwn(child, "region"));
console.log("region" in child);
~~~

**Expected behavior.** Explain why the final two checks differ even though both concern `region`.

**Constraints.** Do not copy inherited properties onto `child`.

**Learning goals.** Own-property checks, `in`, and prototype-chain traversal.

**Edge cases.** Set `child.region = undefined`. Compare `Object.hasOwn`, `in`, and the value. Then delete it and predict the result.

## 2. Shadowing is not mutation of the prototype

**Problem.** Predict the values before and after assignments and deletion.

~~~js
const defaults = { retries: 3 };
const config = Object.create(defaults);

config.retries = 5;
console.log(config.retries, defaults.retries);
delete config.retries;
console.log(config.retries, defaults.retries);
~~~

**Expected behavior.** Explain which object each operation changes and why deleting the own property reveals the inherited value again.

**Constraints.** Do not mutate `defaults` directly.

**Learning goals.** Assignment creates or updates an own property; `delete` removes an own configurable property rather than deleting an inherited one.

**Edge cases.** Try assigning to an inherited non-writable data property in strict mode. What happens? Contrast it with an inherited setter.

## 3. Property descriptors and surprising assignment behavior

**Problem.** Inspect and predict the behavior of these properties.

~~~js
const account = {};
Object.defineProperty(account, "id", {
  value: 42,
  enumerable: false,
});
Object.defineProperty(account, "balance", {
  get() { return this._balance ?? 0; },
  set(value) { this._balance = Math.max(0, value); },
  enumerable: true,
});

account.balance = -10;
console.log(account.id, account.balance);
console.log(Object.keys(account));
console.log(Object.getOwnPropertyDescriptor(account, "id"));
~~~

**Expected behavior.** Give the output and descriptor flags. Explain the defaults omitted from each descriptor.

**Constraints.** Do not replace either property with a normal assignment.

**Learning goals.** Data versus accessor descriptors and descriptor defaults.

**Edge cases.** Attempt to redefine `id` as writable, then attempt to delete it. Explain the result in an ES module's strict mode.

## 4. Build a prototype without invoking a constructor

**Problem.** Create `guest` so it inherits `describe` from `userPrototype`, but has its own `name` and `role`.

~~~js
const userPrototype = {
  describe() {
    return `${this.name} (${this.role})`;
  },
};
~~~

**Expected behavior.** `guest.describe()` returns `Lin (guest)`. `Object.hasOwn(guest, "describe")` is false.

**Constraints.** Use `Object.create`; do not use a class or constructor function. Keep the prototype method generic.

**Learning goals.** Delegation through prototypes and receiver-sensitive inherited methods.

**Edge cases.** Compare `Object.create(null)` with `{}`. Which inherited methods are absent? Safely test for a property named `toString` on both.

## 5. Constructor functions, prototype, and `new`

**Problem.** Implement `Device` with `serial` as an own property and `identify` shared through its prototype.

~~~js
function Device(serial) {
  // TODO
}

Device.prototype.identify = function () {
  return `Device ${this.serial}`;
};
~~~

**Expected behavior.** Two devices have independent serials, share the same `identify` function, and both satisfy `instanceof Device`.

**Constraints.** Do not define `identify` inside the constructor. Do not use class syntax.

**Learning goals.** Constructor invocation, `new` object creation, and the constructor's `.prototype` link.

**Edge cases.** Return an explicit object from the constructor, then return a primitive. Explain how each affects the value produced by `new`. What happens if the constructor is called without `new` in strict mode?

## 6. Class inheritance and `super` lookup

**Problem.** Predict the output and explain the order in which constructors and methods run.

~~~js
class Base {
  constructor(name) { this.name = name; }
  label() { return `Base:${this.name}`; }
}

class Premium extends Base {
  constructor(name, level) {
    super(name);
    this.level = level;
  }
  label() {
    return `${super.label()} [${this.level}]`;
  }
}

const item = new Premium("Mina", "gold");
console.log(item.label());
console.log(item instanceof Premium, item instanceof Base);
~~~

**Expected behavior.** Produce the exact output and draw the instance-to-prototype chain.

**Constraints.** Do not change the class definitions.

**Learning goals.** `extends`, mandatory `super()` before using `this` in a derived constructor, and `super.method()` lookup.

**Edge cases.** Remove `super(name)`. Predict whether the error is a parse-time or runtime error. Explain why `super.label()` uses the current receiver rather than creating a Base instance.

## 7. Static properties, instance properties, and inheritance

**Problem.** Determine which values are visible on the constructor and on instances.

~~~js
class Parser {
  static format = "json";
  formatInput(value) { return String(value); }
}
class CsvParser extends Parser {
  static format = "csv";
}
const parser = new CsvParser();

console.log(CsvParser.format);
console.log(parser.format);
console.log(parser.formatInput(12));
console.log(Object.hasOwn(CsvParser, "format"));
~~~

**Expected behavior.** Explain why static inheritance and instance method inheritance follow different prototype links.

**Constraints.** Do not add an instance field named `format`.

**Learning goals.** The constructor inheritance chain versus the instance prototype chain.

**Edge cases.** Assign `parser.format = "custom"`. Which lookup changes? Does `CsvParser.format` change? Explain own-property shadowing.

## 8. `instanceof` is a prototype-chain question

**Problem.** Predict the checks before and after changing a constructor's prototype.

~~~js
function Alpha() {}
function Beta() {}
const value = new Alpha();

console.log(value instanceof Alpha);
console.log(value instanceof Beta);
Alpha.prototype = Beta.prototype;
console.log(value instanceof Alpha);
console.log(value instanceof Beta);
~~~

**Expected behavior.** Explain why changing `Alpha.prototype` later can change the result for an already-created object.

**Constraints.** Do not recreate `value`.

**Learning goals.** The ordinary `instanceof` algorithm and its dependence on the constructor's current `.prototype` object.

**Edge cases.** Compare `Object.getPrototypeOf(value) === Alpha.prototype` before and after reassignment. Research and describe how `Symbol.hasInstance` can customize `instanceof`.

## 9. Implement safe deep property lookup without prototype surprises

**Problem.** Implement `getOwnPath(object, path)` that reads a dot-separated path only through own properties.

~~~js
getOwnPath({ user: { profile: { name: "Ada" } } }, "user.profile.name"); // "Ada"
getOwnPath({}, "constructor.prototype"); // undefined
~~~

**Expected behavior.** Return `undefined` when a segment is missing or inherited. Preserve legitimate falsy values such as `0`, `false`, and `""`.

**Constraints.** Do not use `in`. Do not evaluate strings as code. Reject an empty path and handle non-object intermediate values.

**Learning goals.** Defensive property traversal, own-property checks, and prototype-pollution awareness.

**Edge cases.** Test `null`, arrays, an object created with `Object.create(null)`, an own property whose value is `undefined`, and keys named `__proto__`, `prototype`, and `constructor`. Document your policy for dangerous path segments.

## 10. Integrated challenge — a safe plugin registry

**Problem.** Build a small plugin registry with prototype-based behavior but no shared mutable state or inherited-key confusion.

Required API:

~~~js
const registry = createRegistry();
registry.register("format", { run(input) { return input.trim(); } });
registry.has("format");       // true
registry.run("format", "  hello  "); // "hello"
registry.unregister("format");
registry.has("format");       // false
~~~

**Expected behavior.** Registered plugins are discoverable only when explicitly registered. Unknown names throw a descriptive error. Each registry has independent storage. A plugin's `run` method receives the plugin as its receiver.

**Constraints.** Use a `Map` or a null-prototype dictionary for storage. Never write user-controlled names onto a normal `{}` object. Validate plugin shape before registration. Do not mutate plugin objects.

**Learning goals.** Prototype-safe API design, method receiver preservation, encapsulation, and validation boundaries.

**Edge cases.** Test names `toString`, `constructor`, and `__proto__`; duplicate registration; unregistering a missing plugin; a plugin whose `run` getter throws; and two registries with the same key. Add tests proving one registry cannot affect another.

## Completion checklist

- [ ] I drew the prototype chain for challenges 1, 4, 6, and 8.
- [ ] I predicted every output before executing the snippets.
- [ ] I tested descriptor and strict-mode edge cases.
- [ ] I implemented challenges 5, 9, and 10 with automated tests.
- [ ] I can explain why prototypes provide delegation, not automatic copying or class-style privacy.
