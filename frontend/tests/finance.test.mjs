import test from "node:test";
import assert from "node:assert/strict";
import { bankProblem, fill, financeProblem, shiftMonth, spending, splitNames, sums, toCents, typed, usual } from "../src/finance.ts";
import { organizerRoute } from "../src/helpers.ts";

const nl = (en, dutch) => dutch;
const row = (name, budget, total, left) => ({ id: name, name, budget, total, left });
test("amounts the way people type them", () => {
  for (const [text, cents] of [["12", 1200], ["12,5", 1250], ["12.50", 1250], ["1.250", 125000], ["1.250,50", 125050], ["1,250.50", 125050], ["€ 1 250,5", 125050], ["-3,10", -310], ["0", 0], ["5,", 500], [",5", 50], ["1.000.000", 100000000], ["0,07", 7], ["19,99", 1999]]) assert.equal(toCents(text), cents, text);
  for (const text of ["", "abc", "12a", "-", "1-2", "€", "."]) assert.ok([undefined, 0].includes(toCents(text)), text);
  assert.equal(toCents("abc"), undefined); assert.equal(toCents("-"), undefined);
  assert.equal(typed(125050, "nl"), "1250,50"); assert.equal(typed(12500, "nl"), "125"); assert.equal(typed(-5, "nl"), "-0,05");
  for (const cents of [0, 5, 199, 125050, 99999999, -310]) assert.equal(toCents(typed(cents, "nl")), cents);
});
test("months go on over the year", () => { assert.equal(shiftMonth("2026-12", 1), "2027-01"); assert.equal(shiftMonth("2027-01", -1), "2026-12"); assert.equal(shiftMonth("2026-05", -17), "2024-12"); });
test("where it went, without income and without what came back", () => {
  const sheet = { groups: [{ name: "Daily", income: false, categories: [row("food", 100, 50, 50), row("back", 0, -20, 20), row("fuel", 0, 70, -70)] }, { name: "In", income: true, categories: [row("pay", 0, 999, 0)] }] };
  assert.deepEqual(spending(sheet).map(value => [value.name, value.group]), [["fuel", "Daily"], ["food", "Daily"]]);
  assert.deepEqual(sums(sheet.groups[0].categories), { budget: 100, total: 100, left: 0 });
});
test("how full a category is, with what was left of the month before", () => {
  assert.deepEqual(fill(row("a", 100, 50, 150)), { part: 0.25, over: false }); assert.deepEqual(fill(row("a", 100, 150, -50)), { part: 1, over: true });
  assert.deepEqual(fill(row("a", 0, 0, 0)), { part: 0, over: false }); assert.deepEqual(fill(row("a", 0, 30, -30)), { part: 1, over: true });
});
test("what usually goes out needs a few whole months", () => {
  const months = [{ month: "2026-10", in: 0, out: 100 }, { month: "2026-11", in: 0, out: 301 }, { month: "2026-12", in: 0, out: 5 }];
  assert.equal(usual(months, "2026-12"), 201); assert.equal(usual(months, "2026-11"), undefined);
});
test("words for what goes wrong", () => {
  assert.match(financeProblem("actual_login", nl), /wachtwoord/); assert.match(financeProblem("something", nl), /later/);
  for (const problem of ["login", "limit", "first", "unknown", "failed"]) assert.match(bankProblem({ name: "Revolut", problem }, nl), /^Revolut: /);
  assert.equal(organizerRoute("#fo/finance").page, "finance");
});
test("names between commas", () => { assert.deepEqual(splitNames(" Kleding, Hobby,, hobby ,Uitjes\n"), ["Kleding", "hobby", "Uitjes"]); assert.deepEqual(splitNames(" , "), []); });
