import test from "node:test";
import assert from "node:assert/strict";
import { combineAgeMonths, formatAgeMonths, splitAgeMonths } from "../src/utils/ageEligibility.js";

test("age values convert between years/months and stored total months", () => {
  assert.equal(combineAgeMonths(5, 0), 60);
  assert.equal(combineAgeMonths(5, 2), 62);
  assert.deepEqual(splitAgeMonths(62), { years: 5, months: 2 });
  assert.equal(formatAgeMonths(62), "5 Years 2 Months");
});

test("age helpers reject invalid ages and allow an optional maximum age", () => {
  assert.equal(combineAgeMonths("", "", { optional: true }), null);
  assert.throws(() => combineAgeMonths(5, 12));
  assert.throws(() => combineAgeMonths(-1, 0));
});
