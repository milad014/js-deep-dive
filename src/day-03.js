/** Create an independently stateful counter backed by a closure. */
export function createCounter(initialValue = 0) {
  assertFinite(initialValue, 'initialValue');
  let current = initialValue;

  return Object.freeze({
    increment(step = 1) {
      assertFinite(step, 'step');
      current += step;
      return current;
    },
    decrement(step = 1) {
      assertFinite(step, 'step');
      current -= step;
      return current;
    },
    value() {
      return current;
    },
  });
}

function assertFinite(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${label} must be a finite number`);
  }
}

/** A tiny event source; emit iterates a snapshot for deterministic mutation semantics. */
export function createSubscription() {
  const listeners = new Set();

  return Object.freeze({
    subscribe(listener) {
      if (typeof listener !== 'function') throw new TypeError('listener must be a function');
      listeners.add(listener);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        listeners.delete(listener);
      };
    },
    emit(value) {
      const errors = [];
      for (const listener of [...listeners]) {
        try {
          listener(value);
        } catch (error) {
          errors.push(error);
        }
      }
      if (errors.length) throw new AggregateError(errors, 'One or more listeners failed');
    },
    clear() { listeners.clear(); },
    listenerCount() { return listeners.size; },
  });
}

const metadataStore = new WeakMap();
export function attachMetadata(target, metadata) {
  if ((typeof target !== 'object' && typeof target !== 'function') || target === null) {
    throw new TypeError('target must be an object or function');
  }
  metadataStore.set(target, metadata);
}
export function readMetadata(target) {
  if ((typeof target !== 'object' && typeof target !== 'function') || target === null) {
    throw new TypeError('target must be an object or function');
  }
  return metadataStore.get(target);
}

/** Cache successful results only; preserve receiver and pass all arguments. */
export function memoize(fn, keyResolver = (...args) => args[0]) {
  if (typeof fn !== 'function' || typeof keyResolver !== 'function') {
    throw new TypeError('fn and keyResolver must be functions');
  }
  const cache = new Map();
  return function (...args) {
    const key = keyResolver.apply(this, args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

/** Share the first invocation's exact promise; both fulfillment and rejection are cached. */
export function onceAsync(fn) {
  if (typeof fn !== 'function') throw new TypeError('fn must be a function');
  let promise;
  return function (...args) {
    if (promise === undefined) {
      promise = Promise.resolve().then(() => fn.apply(this, args));
    }
    return promise;
  };
}
