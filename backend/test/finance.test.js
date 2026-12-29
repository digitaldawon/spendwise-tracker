import test from "node:test";
import assert from "node:assert/strict";
import { localDate, dayStart, addDays, monthRange, validDate, totals, inRupees } from "../src/finance/dates.js";
test("India calendar crosses UTC day and month correctly", () => {
  assert.equal(localDate(new Date("2026-12-31T19:00:00Z")), "2027-01-01");
  assert.equal(dayStart("2027-01-01").toISOString(), "2026-12-31T18:30:00.000Z");
  assert.equal(addDays("2026-12-31"), "2027-01-01");
  assert.deepEqual(monthRange("2028-02"), { first: "2028-02-01", after: "2028-03-01" });
  assert.equal(validDate("2028-02-29"), true);
  assert.equal(validDate("2026-02-29"), false);
});
test("totals remain integer paise until display and opening balance is not income", () => {
  const rows = totals([{ _id: "income", amount: 500000, count: 1 }, { _id: "expense", amount: 150050, count: 2 }]);
  assert.equal(inRupees(1000000 + rows.income - rows.expense), 13499.5);
  assert.equal(inRupees(rows.income), 5000);
  assert.deepEqual(totals(), { income: 0, expense: 0, count: 0 });
});
