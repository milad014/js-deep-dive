/** Bind an ordinary function call; intentionally does not emulate native construction. */
export function myBind(fn, receiver, ...presetArgs) {
  if (typeof fn !== 'function') throw new TypeError('fn must be callable');
  return function (...callArgs) {
    return Reflect.apply(fn, receiver, [...presetArgs, ...callArgs]);
  };
}

/** Sum a validated array-like object without mutating or copying it. */
export function sumScores(data) {
  if (data === null || (typeof data !== 'object' && typeof data !== 'function')) {
    throw new TypeError('data must be array-like');
  }
  const { length } = data;
  if (!Number.isSafeInteger(length) || length < 0) {
    throw new RangeError('length must be a non-negative safe integer');
  }
  let total = 0;
  for (let index = 0; index < length; index += 1) {
    if (!(index in data)) throw new TypeError(`missing numeric entry at index ${index}`);
    const value = data[index];
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new TypeError(`entry ${index} must be a finite number`);
    }
    total += value;
  }
  return total;
}

/** Private command storage; duplicate names replace existing handlers. */
export function createCommandRegistry(context) {
  const commands = new Map();
  function validateName(name) {
    if (typeof name !== 'string' || name.trim() === '') throw new TypeError('command name must be non-empty');
  }
  function validateHandler(handler) {
    if (typeof handler !== 'function') throw new TypeError('handler must be callable');
  }
  return Object.freeze({
    register(name, handler) {
      validateName(name); validateHandler(handler);
      commands.set(name, { handler, receiver: context });
    },
    registerBound(name, receiver, handler) {
      validateName(name); validateHandler(handler);
      commands.set(name, { handler, receiver });
    },
    execute(name, ...args) {
      const entry = commands.get(name);
      if (!entry) throw new Error(`Unknown command: ${name}`);
      return Reflect.apply(entry.handler, entry.receiver, args);
    },
    unregister(name) { return commands.delete(name); },
    has(name) { return commands.has(name); },
  });
}
