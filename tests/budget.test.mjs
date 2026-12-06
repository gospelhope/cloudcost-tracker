import test from "node:test";
import assert from "node:assert/strict";
import { parseBudget, budgetSummary, sampleSpend, defaultBudget } from "../assets/js/cost-utils.mjs";
import { loadBudget, saveBudget } from "../assets/js/storage.mjs";

test("sample cost totals match the report", () => assert.equal(sampleSpend, 124500));
test("budget parsing preserves cents", () => {
  assert.equal(parseBudget("1500.25"), 150025);
  assert.equal(parseBudget("0.01"), 1);
  for (const invalid of ["", "0", "-1", "1.001", "Infinity", "NaN", "1e4", "999999999999999999"]) assert.equal(parseBudget(invalid), null);
});
test("budget thresholds and remaining cents", () => {
  assert.deepEqual(budgetSummary(0, 100), { percent: 0, remaining: 100, status: "Within budget" });
  assert.equal(budgetSummary(79, 100).status, "Within budget");
  assert.equal(budgetSummary(80, 100).status, "Approaching limit");
  assert.equal(budgetSummary(100, 100).status, "Budget reached");
  assert.equal(budgetSummary(125, 100).remaining, -25);
  assert.equal(budgetSummary(125, 100).status, "Over budget");
  assert.throws(() => budgetSummary(100, 0), RangeError);
});
test("budget persists between loads", () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  assert.equal(loadBudget(storage), defaultBudget);
  assert.equal(saveBudget(storage, 175025), true);
  assert.equal(loadBudget(storage), 175025);
  assert.equal(saveBudget(storage, -1), false);
  assert.equal(loadBudget(storage), 175025);
});
test("invalid or blocked storage falls back safely", () => {
  for (const value of ["bad", "-10", "0", "1.5"]) assert.equal(loadBudget({ getItem: () => value }), defaultBudget);
  const blocked = { getItem() { throw Error("blocked"); }, setItem() { throw Error("blocked"); } };
  assert.equal(loadBudget(blocked), defaultBudget);
  assert.equal(saveBudget(blocked, 100), false);
  assert.equal(saveBudget(null, 100), false);
});
