import test from "node:test";
import assert from "node:assert/strict";
import { ALL, HOME, compareAll, compareRow, nibudRows, pairOf, postNames, POSTS, priceNames, priceOf, pricesUntil, range, spendRows, startYear, streams, totals, wholeMonths, yearTable, years } from "../src/analysis.ts";

const nl = (en, dutch) => dutch;
const every = (from, until, amount) => Object.fromEntries(range(from, until).map((month, n) => [month, typeof amount === "function" ? amount(month, n) : amount]));
const spend = (id, months, more = {}) => ({ id, name: id, group: "g", group_name: "Daily", months, price: ALL, post: "household", chosen: [], ...more });
const make = (more = {}) => ({
  ready: true, edit: true, today: "2026-04-10", first: "2025-01-02", whole: { from: "2025-01", until: "2026-03" }, income: [{ id: "pay", name: "Pay", group: "i", group_name: "Income", months: every("2025-01", "2026-04", 300000) }],
  spending: [spend("food", every("2025-01", "2026-04", month => month < "2026" ? 10000 : 11000), { price: "CPI010000" }), spend("home", every("2025-01", "2026-04", 100000), { price: null, post: "housing", group: "h", group_name: "Fixed" })],
  loose: { in: {}, out: {} }, moved: { in: {}, out: {} }, accounts: [], nibud: { amounts: { household: 9000 }, saved: "2026-04-01" },
  prices: { busy: false, failed: false, index: { [ALL]: every("2025-01", "2026-03", month => month < "2026" ? 100 : 103), CPI010000: every("2025-01", "2026-03", month => month < "2026" ? 100 : 105) } }, ...more,
});

test("only whole months are compared, and only when both years have them", () => {
  const data = make(); assert.equal(wholeMonths(data).length, 15); assert.deepEqual(pairOf(data, "2026"), { now: ["2026-01", "2026-02", "2026-03"], before: ["2025-01", "2025-02", "2025-03"] });
  assert.deepEqual(pairOf(data, "2025"), { now: [], before: [] }); assert.deepEqual(years(data), ["2026", "2025"]); assert.equal(startYear(data), "2026");
  // On the second of January the new year has nothing to show yet.
  assert.equal(startYear(make({ today: "2026-01-02", whole: { from: "2025-01", until: "2025-12" } })), "2025"); assert.equal(startYear(make({ today: "2027-01-02", first: "2026-12-13", whole: { from: null, until: null } })), "2026"); assert.equal(startYear(make({ today: "2027-01-02", first: "2027-01-01", whole: { from: null, until: null } })), "2027");
});
test("what prices did is taken off per kind of spending", () => {
  const data = make(), { now, before } = pairOf(data, "2026"), found = compareAll(spendRows(data, nl), data.prices, now, before), food = found.rows.find(row => row.id === "food"), home = found.rows.find(row => row.id === "home");
  assert.equal(food.before, 30000); assert.equal(food.now, 33000); assert.equal(food.expected, 31500); assert.ok(Math.abs(food.rate - 0.05) < 1e-9);
  // A mortgage has no prices: it counts as if it stayed the same, also in their own inflation.
  assert.equal(home.expected, undefined); assert.equal(found.expected, 331500); assert.ok(Math.abs(found.own - 1500 / 330000) < 1e-9); assert.ok(Math.abs(found.general - 0.03) < 1e-9);
  const none = compareAll(spendRows(data, nl), { index: {}, busy: false, failed: true }, now, before); assert.equal(none.known, false); assert.equal(none.expected, none.before); assert.equal(none.own, undefined); assert.equal(none.general, undefined);
});
test("the last known price counts for a month that CBS does not have yet, but not for long", () => {
  const { prices } = make(); assert.equal(pricesUntil(prices), "2026-03"); assert.equal(priceOf(prices, ALL, "2026-04"), 103); assert.equal(priceOf(prices, ALL, "2026-07"), 103); assert.equal(priceOf(prices, ALL, "2026-09"), undefined); assert.equal(priceOf(prices, ALL, "2024-12"), undefined); assert.equal(priceOf(prices, null, "2026-01"), undefined);
  // Months with other amounts get the price change of that month.
  const row = compareRow(spend("x", { "2025-01": 1000, "2025-02": 3000, "2026-01": 0, "2026-02": 0 }, { price: "k" }), { index: { k: { "2025-01": 100, "2025-02": 100, "2026-01": 110, "2026-02": 120 } } }, ["2026-01", "2026-02"], ["2025-01", "2025-02"]); assert.equal(row.expected, 1100 + 3600);
});
test("years per month, also in the prices of now", () => {
  const list = yearTable(make(), spendRows(make(), nl)); assert.deepEqual(list.map(row => [row.year, row.count, row.in, row.out, row.left]), [["2026", 3, 300000, 111000, 189000], ["2025", 12, 300000, 110000, 190000]]);
  assert.equal(list[1].real, 110500); assert.equal(list[0].real, 111000); assert.ok(Math.abs(list[0].kept - 0.63) < 1e-9);
});
test("Nibud goes next to the last twelve whole months", () => {
  const data = make({ loose: { in: {}, out: every("2026-01", "2026-03", 400) } }), found = nibudRows(data, spendRows(data, nl)), row = found.list.find(value => value.post === "household");
  assert.equal(found.months.length, 12); assert.equal(row.own, Math.round((9 * 10000 + 3 * 11000) / 12)); assert.equal(row.theirs, 9000); assert.equal(found.list.find(value => value.post === "housing").theirs, undefined);
  assert.equal(found.own, row.own); assert.equal(found.theirs, 9000); assert.deepEqual(found.rest, { names: ["Nog niet ingedeeld"], total: 100 });
});
test("in the streams everything that comes in goes somewhere", () => {
  const check = (data, width) => {
    const found = streams(data, ["2026-01"], width, nl), home = found.nodes.find(node => node.id === HOME), into = found.streams.filter(stream => stream.to === home), out = found.streams.filter(stream => stream.from === home), plus = list => list.reduce((total, row) => total + row.value, 0);
    assert.equal(plus(into), home.value); assert.equal(plus(out), home.value); assert.equal(home.value, Math.max(found.in, found.out));
    for (const node of found.nodes) { assert.ok(node.y >= -0.01 && node.y + node.height <= found.height + 0.01, node.id); assert.ok(node.x >= 0 && node.x < width); const from = found.streams.filter(stream => stream.from === node), to = found.streams.filter(stream => stream.to === node); if (from.length && to.length) assert.equal(plus(from), plus(to), node.id); }
    for (let column = 0; column < 4; column++) { const list = found.nodes.filter(node => node.column === column).sort((a, b) => a.y - b.y); for (let n = 1; n < list.length; n++) assert.ok(list[n].y + list[n].height / 2 - (list[n - 1].y + list[n - 1].height / 2) >= 16, `${list[n - 1].id} and ${list[n].id} are too close`); }
    const all = totals(data, ["2026-01"]); assert.equal(found.in - found.out, all.left); return found;
  };
  for (const width of [340, 900]) {
    assert.ok(check(make(), width).nodes.some(node => node.id === "left" && node.value === 189000));
    // More out than in, something that came back, and a lot of small ones.
    const more = make({ income: [], loose: { in: { "2026-01": 700 }, out: { "2026-01": 5000 } }, moved: { in: { "2026-01": 20000 }, out: { "2026-01": 300 } } }); more.spending.push(spend("back", { "2026-01": -2500 }), ...Array.from({ length: 14 }, (_, n) => spend(`small ${n}`, { "2026-01": 100 + n })));
    const found = check(more, width); assert.ok(found.nodes.some(node => node.id === "short")); assert.ok(found.nodes.some(node => node.id === "back:back")); if (width > 640) assert.equal(found.nodes.find(node => node.id === "small:group:g").parts.length, 14);
  }
  assert.equal(streams(make(), ["2024-01"], 900, nl), undefined);
  // The colour of a group does not depend on what is shown.
  const one = streams(make(), ["2026-01"], 900, nl), two = make(); two.spending[0].months = { "2026-01": 9999999 }; assert.equal(one.nodes.find(node => node.id === "group:h").tone, streams(two, ["2026-01"], 900, nl).nodes.find(node => node.id === "group:h").tone);
});
test("everything has a name", () => { assert.deepEqual(Object.keys(postNames(nl)), POSTS); assert.equal(new Set(Object.values(priceNames(nl))).size, Object.keys(priceNames(nl)).length); });
