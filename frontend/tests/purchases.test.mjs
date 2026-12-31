import test from "node:test";
import assert from "node:assert/strict";
import { howMuch, kindName, kindNames, lastMonths, problemText } from "../src/purchases.ts";
import { organizerRoute, presetCapability } from "../src/helpers.ts";

const nl = (en, dutch) => dutch, money = value => `€${value.toFixed(2)}`, number = value => String(value).replace(".", ",");
test("the months in a row, also the empty ones, but not from before the first receipt", () => {
  const month = (month, total) => ({ month, total, count: 1, saved: 0, kinds: {} });
  const row = lastMonths([month("2026-02", 40), month("2025-11", 10)], "2026-02-10");
  assert.deepEqual(row.map(value => [value.month, value.total]), [["2025-11", 10], ["2025-12", 0], ["2026-01", 0], ["2026-02", 40]]);
  assert.deepEqual(lastMonths([], "2026-02-10").map(value => value.month), ["2026-02"]);
  assert.equal(lastMonths([month("2020-01", 1), month("2025-03", 1)], "2026-02-10").length, 12);
});
test("how much of something", () => {
  assert.equal(howMuch({ quantity: 2, price: 1.25 }, money, number), "2 × €1.25");
  assert.equal(howMuch({ quantity: 3 }, money, number), "3 ×");
  assert.equal(howMuch({ quantity: 1, price: 2 }, money, number), "");
  assert.equal(howMuch({ quantity: 1, weight: "0.532 kg" }, money, number), "0,532 kg");
});
test("words for kinds and problems", () => {
  assert.equal(kindName("dairy", nl), "Zuivel, kaas en eieren"); assert.equal(kindName("new", nl), "Overig");
  for (const [icon, en, dutch, color] of Object.values(kindNames)) assert.ok(icon.startsWith("mdi:") && en && dutch && /^#[0-9a-f]{6}$/.test(color));
  assert.match(problemText("ah_login", nl), /plak de nieuwe meteen/); assert.match(problemText("", nl), /lukte niet/);
});
test("the page has its own address, and children do not see it", () => {
  assert.equal(organizerRoute("#fo/purchases").page, "purchases");
  assert.equal(presetCapability("child", "view_finances"), false); assert.equal(presetCapability("parent", "view_finances"), true);
});
