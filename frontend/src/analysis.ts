// Comparing months and years. Only plain functions here. Amounts are whole cents, and months are like '2026-12'.
import { shiftMonth } from "./finance.ts";

export type Months = Record<string, number>;
export type FlowRow = { id: string; name: string; group: string; group_name: string; months: Months };
export type SpendRow = FlowRow & { price: string | null; post: string | null; chosen: string[] };
export type Sides = { in: Months; out: Months };
export type Prices = { index: Record<string, Months>; busy: boolean; failed: boolean };
export type Nibud = { amounts: Record<string, number>; saved: string | null };
export type Analysis = {
  ready: boolean; edit: boolean; today: string; first: string | null; whole: { from: string | null; until: string | null };
  income: FlowRow[]; spending: SpendRow[]; loose: Sides; moved: Sides; accounts: { name: string; first: string }[]; prices: Prices; nibud?: Nibud;
};
type Say = (en: string, nl: string) => string;

/** All prices together, for what has no kind of its own. */
export const ALL = "T001112";
export const LOOSE = "loose", MOVED = "moved", LEFT = "left", SHORT = "short", HOME = "the home";

export const sum = (months: Months, among: string[]) => among.reduce((total, month) => total + (months[month] || 0), 0);
export function range(from: string, until: string) { const result: string[] = []; for (let month = from; month <= until && result.length < 1200; month = shiftMonth(month, 1)) result.push(month); return result; }
/** The months that are whole: not the one that is still going on, nor a first one that began halfway. */
export const wholeMonths = (data: Analysis) => data.whole.from && data.whole.until ? range(data.whole.from, data.whole.until) : [];
export const yearBefore = (month: string) => shiftMonth(month, -12);
export const change = (now: number, before: number) => before > 0 ? now / before - 1 : undefined;

/** Everything that went out as rows, also what has no category and what went to somebody's own account. */
export function spendRows(data: Analysis, s: Say): SpendRow[] {
  const extra = (id: string, name: string, months: Months, price: string | null): SpendRow => ({ id, name, group: id, group_name: "", months, price, post: null, chosen: [] });
  return [...data.spending, extra(LOOSE, s("Not sorted yet", "Nog niet ingedeeld"), data.loose.out, ALL), extra(MOVED, s("To own accounts", "Naar eigen rekeningen"), data.moved.out, null)].filter(row => Object.values(row.months).some(Boolean));
}
export function incomeRows(data: Analysis, s: Say): FlowRow[] {
  const extra = (id: string, name: string, months: Months): FlowRow => ({ id, name, group: id, group_name: "", months });
  return [...data.income, extra(LOOSE, s("Not sorted yet", "Nog niet ingedeeld"), data.loose.in), extra(MOVED, s("From own accounts", "Van eigen rekeningen"), data.moved.in)].filter(row => Object.values(row.months).some(Boolean));
}
export function totals(data: Analysis, among: string[]) {
  const plus = (rows: { months: Months }[]) => rows.reduce((total, row) => total + sum(row.months, among), 0);
  const came = plus(data.income) + sum(data.loose.in, among) + sum(data.moved.in, among), went = plus(data.spending) + sum(data.loose.out, among) + sum(data.moved.out, among);
  return { in: came, out: went, left: came - went };
}

// ---- Prices

/** The index of a month. A month that CBS does not have yet gets the last one that is known. */
export function priceOf(prices: Prices, code: string | null, month: string): number | undefined {
  const found = code ? prices.index[code] : undefined; if (!found) return undefined;
  if (found[month]) return found[month];
  const last = Object.keys(found).filter(value => value < month).sort().pop(); return last && last >= shiftMonth(month, -4) ? found[last] : undefined;
}
/** The last month with prices. */
export const pricesUntil = (prices: Prices) => Object.keys(prices.index[ALL] || {}).sort().pop();
export type Compared = { id: string; name: string; group: string; before: number; now: number; /** What the same would cost at the prices of now. */ expected?: number; rate?: number };

/** One row, in these months and in the ones that belong to it from before. */
export function compareRow(row: SpendRow, prices: Prices, now: string[], before: string[]): Compared {
  const result: Compared = { id: row.id, name: row.name, group: row.group_name, before: sum(row.months, before), now: sum(row.months, now) };
  let expected = 0, rates = 0;
  for (let n = 0; n < now.length; n++) {
    const old = priceOf(prices, row.price, before[n]), current = priceOf(prices, row.price, now[n]); if (!old || !current) return result;
    expected += (row.months[before[n]] || 0) * current / old; rates += current / old;
  }
  if (!now.length) return result;
  return { ...result, expected: Math.round(expected), rate: result.before > 0 ? expected / result.before - 1 : rates / now.length - 1 };
}
/** All rows together. What has no prices, like a mortgage, counts as if it stayed the same. */
export function compareAll(rows: SpendRow[], prices: Prices, now: string[], before: string[]) {
  const list = rows.map(row => compareRow(row, prices, now, before)).filter(row => row.now || row.before), known = list.filter(row => row.expected !== undefined);
  const plus = (among: Compared[], pick: (row: Compared) => number) => among.reduce((total, row) => total + pick(row), 0);
  const was = plus(list, row => row.before), expected = plus(list, row => row.expected ?? row.before);
  return {
    rows: list, before: was, now: plus(list, row => row.now), known: known.length > 0, expected,
    /** How much more expensive the same became for them, and that of everybody together. */
    own: known.length && was > 0 ? expected / was - 1 : undefined,
    general: now.length ? compareRow({ price: ALL, months: {} } as SpendRow, prices, now, before).rate : undefined,
  };
}

// ---- Years

/** Which years there is something to say about, the newest first. */
export function years(data: Analysis) { return data.first ? range(data.first.slice(0, 7), data.today.slice(0, 7)).map(month => month.slice(0, 4)).filter((year, n, all) => all.indexOf(year) === n).reverse() : []; }
/** The last year with a whole month in it, so January does not begin with an empty page. */
export function startYear(data: Analysis) { const last = wholeMonths(data).pop() || shiftMonth(data.today.slice(0, 7), -1); return (data.first && data.first.slice(0, 7) > last ? data.today : last).slice(0, 4); }
/** The whole months of a year, and the same months a year before. Only months that both years have. */
export function pairOf(data: Analysis, year: string) {
  const whole = wholeMonths(data), now = whole.filter(month => month.startsWith(year) && whole.includes(yearBefore(month))); return { now, before: now.map(yearBefore) };
}
/** Every year per month on average, so a year that is not whole can be compared as well. */
export function yearTable(data: Analysis, rows: SpendRow[]) {
  const whole = wholeMonths(data), last = pricesUntil(data.prices);
  return years(data).map(year => {
    const months = whole.filter(month => month.startsWith(year)), all = totals(data, months), per = (value: number) => Math.round(value / (months.length || 1));
    let real: number | undefined = last ? 0 : undefined;
    if (last) for (const row of rows) for (const month of months) { const then = priceOf(data.prices, row.price, month), current = priceOf(data.prices, row.price, last); real! += (row.months[month] || 0) * (then && current ? current / then : 1); }
    return { year, count: months.length, in: per(all.in), out: per(all.out), left: per(all.left), kept: all.in > 0 ? all.left / all.in : undefined, real: real === undefined ? undefined : per(real) };
  }).filter(row => row.count);
}

// ---- Nibud

export const POSTS = ["housing", "energy", "insurance", "subscriptions", "education", "transport", "other", "clothing", "home", "health", "leisure", "household"];
/** What goes out per month under every heading, over the last whole months, next to a household like this one. */
export function nibudRows(data: Analysis, rows: SpendRow[]) {
  const months = wholeMonths(data).slice(-12), per = (row: SpendRow) => sum(row.months, months) / (months.length || 1);
  const list = POSTS.map(post => { const own = rows.filter(row => row.post === post); return { post, own: Math.round(own.reduce((total, row) => total + per(row), 0)), theirs: data.nibud?.amounts[post], names: own.filter(row => Math.round(per(row))).map(row => row.name) }; });
  const both = list.filter(row => row.theirs !== undefined), rest = rows.filter(row => !row.post && Math.round(per(row)));
  return { months, list, own: both.reduce((total, row) => total + row.own, 0), theirs: both.reduce((total, row) => total + row.theirs!, 0), rest: { names: rest.map(row => row.name), total: Math.round(rest.reduce((total, row) => total + per(row), 0)) } };
}

// ---- The streams: what comes in on the left, the household in the middle, where it goes on the right

export type Node = { id: string; name: string; value: number; column: number; x: number; y: number; height: number; tone: string; parts?: { name: string; value: number }[]; /** Only makes room for a stream that goes further. */ pass?: boolean };
export type Stream = { from: Node; to: Node; path: string; value: number };
export type Streams = { nodes: Node[]; streams: Stream[]; width: number; height: number; in: number; out: number };
const TONES = 8, SMALL = 0.01;
type Raw = { id: string; name: string; value: number; tone: string; parent?: string; parts?: { name: string; value: number }[] };

/** Small ones of the same kind go together when there are more of them. */
function together(list: Raw[], whole: number, id: string, name: string): Raw[] {
  const small = list.filter(row => row.value < whole * SMALL); if (small.length < 2) return list;
  return [...list.filter(row => !small.includes(row)), { ...small[0], id, name, value: small.reduce((total, row) => total + row.value, 0), parts: small.map(({ name, value }) => ({ name, value })) }];
}
/** The streams in some months, drawn in this width. On a small screen the categories are left out; they are behind the group. */
export function streams(data: Analysis, among: string[], width: number, s: Say): Streams | undefined {
  const most = (a: Raw, b: Raw) => b.value - a.value, narrow = width < 640;
  const left: Raw[] = [], groups = new Map<string, Raw & { rows: Raw[] }>(), far: Raw[] = [];
  const back = (name: string) => s(`Back: ${name}`, `Terug: ${name}`);
  for (const row of incomeRows(data, s)) { const value = sum(row.months, among); if (value > 0) left.push({ id: `in:${row.id}`, name: row.name, value, tone: "in" }); else if (value < 0) far.push({ id: `back:${row.id}`, name: back(row.name), value: -value, tone: "rest" }); }
  // The colour belongs to the group, whatever month or year is shown.
  const order = [...new Set(data.spending.map(row => row.group))];
  for (const row of spendRows(data, s)) {
    const value = sum(row.months, among);
    if (value < 0) left.push({ id: `back:${row.id}`, name: back(row.name), value: -value, tone: "rest" });
    if (value <= 0) continue;
    if (row.id === LOOSE || row.id === MOVED) { far.push({ id: row.id, name: row.name, value, tone: "rest" }); continue; }
    const place = order.indexOf(row.group), tone = place < TONES ? String(place + 1) : "rest", group = groups.get(row.group) || { id: `group:${row.group}`, name: row.group_name, value: 0, tone, rows: [] };
    group.value += value; group.rows.push({ id: row.id, name: row.name, value, tone, parent: group.id }); groups.set(row.group, group);
  }
  const plus = (list: { value: number }[]) => list.reduce((total, row) => total + row.value, 0), came = plus(left), went = plus([...groups.values()]) + plus(far), whole = Math.max(came, went);
  if (!whole) return undefined;
  const sources = together([...left].sort(most), whole, "in:small", s("Other income", "Overige inkomsten"));
  if (went > came) sources.push({ id: SHORT, name: s("From what was there", "Uit wat er al stond"), value: went - came, tone: "rest" });
  const right = [...far].sort(most); if (came > went) right.push({ id: LEFT, name: s("Left over", "Over"), value: came - went, tone: "in" });
  const middle: Raw[] = [...groups.values()].sort(most).map(({ rows, ...group }) => ({ ...group, parts: rows.sort(most).map(({ name, value }) => ({ name, value })) }));
  const ends = [...groups.values()].sort(most).flatMap(group => together(group.rows, whole, `small:${group.id}`, s(`Other ${group.name.toLowerCase()}`, `Overig ${group.name.toLowerCase()}`)).sort(most));
  const columns: Raw[][] = narrow ? [sources, [{ id: HOME, name: s("Together", "Samen"), value: whole, tone: "home" }], [...middle, ...right]] : [sources, [{ id: HOME, name: s("Together", "Samen"), value: whole, tone: "home" }], [...middle, ...right.map(row => ({ ...row, id: `pass:${row.id}` }))], [...ends, ...right]];
  // Every one gets room for its name, also when the bar itself is thin.
  const ROOM = narrow ? 32 : 17, GAP = narrow ? 4 : 7, BAR = 14, base = narrow ? 300 : 380, scale = base / whole, tall = (row: Raw) => Math.max(row.value * scale, 2), slot = (row: Raw) => Math.max(tall(row), ROOM);
  const height = Math.ceil(Math.max(...columns.map(list => list.reduce((total, row) => total + slot(row), 0) + (list.length - 1) * GAP))) + 4, room = narrow ? 122 : 190, step = (width - BAR - room) / (columns.length - 1);
  const nodes: Node[] = [];
  columns.forEach((list, column) => {
    const used = list.reduce((total, row) => total + slot(row), 0), gap = list.length > 1 ? Math.min((height - 4 - used) / (list.length - 1), GAP * 3) : 0; let y = (height - used - gap * (list.length - 1)) / 2;
    for (const row of list) { nodes.push({ id: row.id, name: row.name, value: row.value, column, x: Math.round(column * step), y: y + (slot(row) - tall(row)) / 2, height: tall(row), tone: row.tone, parts: row.parts, pass: row.id.startsWith("pass:") }); y += slot(row) + gap; }
  });
  const at = new Map(nodes.map(node => [node.id, node])), home = at.get(HOME)!, drawn: Stream[] = [], start = new Map<Node, number>(), end = new Map<Node, number>();
  const link = (from: Node, to: Node, value: number) => {
    const thick = Math.max(value * scale, 1), y0 = from.y + (start.get(from) || 0), y1 = to.y + (end.get(to) || 0), x0 = from.x + (from.pass ? BAR / 2 : BAR), x1 = to.x + (to.pass ? BAR / 2 : 0), half = (x0 + x1) / 2; start.set(from, (start.get(from) || 0) + value * scale); end.set(to, (end.get(to) || 0) + value * scale);
    const n = (value: number) => value.toFixed(1); drawn.push({ from, to, value, path: `M${n(x0)},${n(y0)}C${n(half)},${n(y0)} ${n(half)},${n(y1)} ${n(x1)},${n(y1)}V${n(y1 + thick)}C${n(half)},${n(y1 + thick)} ${n(half)},${n(y0 + thick)} ${n(x0)},${n(y0 + thick)}Z` });
  };
  for (const row of columns[0]) link(at.get(row.id)!, home, row.value);
  for (const row of columns[2]) link(home, at.get(row.id)!, row.value);
  if (!narrow) for (const row of columns[3]) { const from = at.get(row.parent || `pass:${row.id}`)!; link(from, at.get(row.id)!, row.value); }
  return { nodes, streams: drawn, width, height, in: came, out: went };
}

// ---- Words

export const priceNames = (s: Say): Record<string, string> => ({
  T001112: s("Everything together", "Alles samen"), CPI010000: s("Groceries", "Voeding"), CPI020000: s("Alcohol and tobacco", "Alcohol en tabak"), CPI030000: s("Clothing and shoes", "Kleding en schoenen"), CPI041000: s("Rent", "Huur"),
  CPI043000: s("Maintenance of the house", "Onderhoud van de woning"), CPI044000: s("Water and local charges", "Water en lokale heffingen"), CPI045000: s("Electricity and gas", "Stroom en gas"), CPI050000: s("Furniture and appliances", "Inrichting en apparaten"),
  CPI060000: s("Health", "Gezondheid"), CPI070000: s("Transport", "Vervoer"), CPI072000: s("Fuel and car costs", "Brandstof en autokosten"), CPI073000: s("Public transport", "Openbaar vervoer"), CPI080000: s("Internet and telephone", "Internet en telefoon"),
  CPI090000: s("Recreation and culture", "Recreatie en cultuur"), CPI093000: s("Garden and pets", "Tuin en huisdieren"), CPI094000: s("Sports and subscriptions", "Sport en abonnementen"), CPI098000: s("Package holidays", "Pakketreizen"), CPI100000: s("Education", "Onderwijs"),
  CPI111000: s("Eating out", "Uit eten"), CPI112000: s("Overnight stays", "Overnachten"), CPI121000: s("Insurance", "Verzekeringen"), CPI130000: s("Other goods and services", "Overige goederen en diensten"), CPI131000: s("Personal care", "Persoonlijke verzorging"), CPI133000: s("Child care and support", "Kinderopvang en zorg"),
});
/** The headings like they are in the advice of Nibud. */
export const postNames = (s: Say): Record<string, string> => ({
  housing: s("Housing", "Woning"), energy: s("Energy and local charges", "Energie & lokale lasten"), insurance: s("Insurance", "Verzekeringen"), subscriptions: s("Subscriptions and telecom", "Abonnementen & telecom"), education: s("Education", "Onderwijs"),
  transport: s("Transport", "Vervoer"), other: s("Other fixed costs", "Overige vaste lasten"), clothing: s("Clothing and shoes", "Kleding & schoenen"), home: s("Furniture, house and garden", "Inboedel, huis & tuin"), health: s("Medical costs not paid back", "Niet-vergoede ziektekosten"),
  leisure: s("Leisure", "Vrijetijdsuitgaven"), household: s("Household expenses", "Huishoudelijke uitgaven"),
});
