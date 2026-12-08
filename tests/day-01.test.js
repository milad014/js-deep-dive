import test from "node:test";
import assert from "node:assert/strict";
import { traceExecution } from "../src/day-01.js";

test("traceExecution returns the callback result", () => {
  const result = traceExecution("calculation", () => 2 + 3);
  assert.equal(result, 5);
});

test("traceExecution rethrows callback errors", () => {
  const expected = new Error("boom");

  assert.throws(
    () => traceExecution("failure", () => {
      throw expected;
    }),
    (actual) => actual === expected
  );
});
