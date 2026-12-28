/**
 * Resolve a name through an ordered lexical environment chain.
 * @param {string} name Identifier to find.
 * @param {Array<{name?: string, bindings: Map<string, unknown>}>} environments
 *   Environments ordered from innermost to outermost.
 * @returns {{found: false} | {value: unknown, environment: object}}
 * @throws {TypeError} If the name or environment collection is invalid.
 * @complexity O(E) Map lookups, where E is the number of environments.
 */
export function resolveBinding(name, environments) {
  if (typeof name !== 'string' || name.trim().length === 0) {
    throw new TypeError('name must be a non-empty string');
  }
  if (!Array.isArray(environments)) {
    throw new TypeError('environments must be an array');
  }

  for (const environment of environments) {
    if (
      environment === null ||
      typeof environment !== 'object' ||
      !(environment.bindings instanceof Map)
    ) {
      throw new TypeError('each environment must contain a Map named bindings');
    }

    if (environment.bindings.has(name)) {
      return { value: environment.bindings.get(name), environment };
    }
  }

  return { found: false };
}
