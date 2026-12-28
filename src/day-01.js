/**
 * Day 01 implementation workspace.
 * Keep this module dependency-free so it can be studied in isolation.
 */

/**
 * Logs a trace label, executes callback, and returns its result.
 * If callback throws, logs the error and rethrows the same error object.
 *
 * @template T
 * @param {string} label
 * @param {() => T} callback
 * @returns {T}
 * @throws {TypeError} When callback is not a function.
 */
export function traceExecution(label, callback) {
  if (typeof callback !== 'function') {
    throw new TypeError('callback must be a function');
  }

  console.log(label);

  try {
    return callback();
  } catch (error) {
    console.error(error);
    throw error;
  }
}
