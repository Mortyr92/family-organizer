import { css, html, nothing, svg, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import { HOME, POSTS, change, compareAll, nibudRows, pairOf, postNames, priceNames, pricesUntil, range, spendRows, startYear, streams, sum, totals, wholeMonths, yearBefore, yearTable, years, type Analysis, type Compared, type Node, type SpendRow } from "./analysis.ts";
import { FAMILY, financeProblem, shiftMonth, toCents, typed, type View } from "./finance";
import { Part } from "./purchases-page";

const ADVICE = "https://persoonlijkbudgetadvies.nibud.nl/";
/** The amounts of Nibud change with the prices, so after a year it is time for new ones. */
const OLD = 365 * 86_400_000;

/** Comparing: the streams of a year, this year next to the one before, month by month, what prices did, and Nibud. */
export class FamilyOrganizerAnalysis extends Part {
  @property() view: View = FAMILY;
  /** Whether there are accounts of one person too, that are not in the amounts of the household. */
  @property({ type: Boolean }) others = false;
  @state() private data?: Analysis;
  @state() private year = "";
  @state() private period = "";
  @state() private month = "";
  @state() private picked = "";
  @state() private typing = false;
  @state() private kinds = false;
  @state() private width = 0;
  private sizes?: ResizeObserver; private sequence = 0;

  constructor() { super(); this.about = ["finance"]; }
  protected why(error: unknown) { return financeProblem((error as { code?: string })?.code || "", this.s); }
  connectedCallback() { super.connectedCallback(); this.sizes = new ResizeObserver(([entry]) => { const width = Math.floor(entry.contentRect.width); if (Math.abs(width - this.width) > 1) this.width = width; }); }
  disconnectedCallback() { this.sizes?.disconnect(); this.data = undefined; super.disconnectedCallback(); }
  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("view") && changed.get("view") !== undefined) { this.data = undefined; this.year = this.period = this.month = this.picked = ""; this.typing = this.kinds = false; void this.load(); }
    const room = this.renderRoot.querySelector(".streams"); if (room) this.sizes?.observe(room);
  }
  protected async load() {
    const sequence = ++this.sequence;
    try { const data = await this.call<Analysis>("finance_analysis", { view: this.view }); if (sequence === this.sequence) { this.data = data; this.problem = ""; } }
    // A page that was locked in the meantime shows that by itself.
    catch (error) { if (sequence === this.sequence) { this.data = undefined; this.problem = this.why(error); } }
  }
  private async change(type: string, values: Record<string, unknown>) {
    this.busy = true; this.problem = "";
    try { await this.call(type, values); await this.load(); return true; } catch (error) { this.problem = this.why(error); return false; } finally { this.busy = false; }
  }
  private cents = (value: number, whole = true) => new Intl.NumberFormat(this.language, { style: "currency", currency: "EUR", ...(whole ? { maximumFractionDigits: 0 } : {}) }).format(Math.round(value) / 100 + 0);
  private more = (value: number) => { const whole = Math.round(value / 100); return `${whole > 0 ? "+" : whole < 0 ? "−" : ""}${this.cents(Math.abs(value))}`; };
  /** On the page of one person it is about that person. */
  private get together() { return this.view === FAMILY; }
  private percent = (value: number | undefined, sign = true) => value === undefined ? "–" : new Intl.NumberFormat(this.language, { style: "percent", minimumFractionDigits: Math.abs(value) < 0.1 ? 1 : 0, maximumFractionDigits: Math.abs(value) < 0.1 ? 1 : 0, signDisplay: sign ? "exceptZero" : "auto" }).format(value);
  private long = (month: string) => this.day(`${month}-01`, { month: "long", year: "numeric" });
  private name = (month: string) => this.day(`${month}-01`, { month: "long" });
  private brief = (month: string) => this.day(`${month}-01`, { month: "short" }).replace(".", "");
  /** 'januari t/m oktober', or the one month. */
  private span = (months: string[]) => months.length === 1 ? this.name(months[0]) : `${this.name(months[0])} ${this.s("to", "t/m")} ${this.name(months[months.length - 1])}`;

  render() {
    const data = this.data;
    if (!data) return this.problem ? html`<p class="problem" role="alert">${this.problem}</p>` : html`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>`;
    if (!data.ready || !data.first) return html`<section class="card center"><ha-icon icon="mdi:chart-timeline-variant"></ha-icon><h3>${this.s("Nothing to compare yet", "Nog niets te vergelijken")}</h3><p class="muted">${this.s("As soon as there are transactions, this page shows where the money goes.", "Zodra er transacties zijn, laat deze pagina zien waar het geld heen gaat.")}</p></section>`;
    const all = years(data), year = all.includes(this.year) ? this.year : startYear(data), rows = spendRows(data, this.s);
    return html`${this.problem ? html`<p class="problem" role="alert">${this.problem}</p>` : nothing}
      <div class="row"><div class="switch" role="group" aria-label=${this.s("Year", "Jaar")}>${all.slice(0, 6).map(value => html`<button class=${value === year ? "active" : ""} aria-pressed=${value === year} @click=${() => { this.year = value; this.period = this.month = this.picked = ""; }}>${value}</button>`)}</div></div>
      ${this.summary(data, rows, year)}${this.flow(data, year)}${this.byMonth(data, rows, year)}${this.byYear(data, rows, year)}${this.longer(data, rows)}${data.nibud ? this.nibud(data, rows) : nothing}${this.sorting(data, rows)}
      <p class="muted small">${this.source(data)}</p>`;
  }
  private source(data: Analysis) {
    const until = pricesUntil(data.prices), late = data.accounts.filter(account => account.first > shiftMonth(data.first!.slice(0, 7), 1));
    return html`${until ? html`${this.s(`Prices: CBS, consumer price index (2025 = 100), known up to ${this.long(until)}.`, `Prijzen: CBS, consumentenprijsindex (2025 = 100), bekend t/m ${this.long(until)}.`)} `
      : data.prices.failed ? html`${this.s("The prices of CBS could not be read. It is tried again later.", "De prijzen van het CBS konden niet worden opgehaald. Later wordt het opnieuw geprobeerd.")} ` : html`${this.s("The prices of CBS are being read.", "De prijzen van het CBS worden opgehaald.")} `}
      ${late.map(account => this.s(`${account.name} only counts from ${this.day(account.first, { day: "numeric", month: "long", year: "numeric" })}. `, `${account.name} telt pas mee vanaf ${this.day(account.first, { day: "numeric", month: "long", year: "numeric" })}. `))}`;
  }

  // ---- The year in a few numbers
  private summary(data: Analysis, rows: SpendRow[], year: string) {
    const months = range(`${year}-01`, `${year}-12`).filter(month => month <= data.today.slice(0, 7)), all = totals(data, months), { now, before } = pairOf(data, year), old = totals(data, before), same = totals(data, now), found = compareAll(rows, data.prices, now, before);
    const than = (value: number, was: number) => now.length ? html`<small class="muted">${this.percent(change(value, was))} ${this.s("than in", "t.o.v.")} ${Number(year) - 1}</small>` : nothing;
    return html`<section class="card"><h3>${this.s(`The year ${year}`, `Het jaar ${year}`)}</h3>
      <dl class="tiles"><div><dt>${this.s("In", "Erin")}</dt><dd>${this.cents(all.in)}</dd>${than(same.in, old.in)}</div><div><dt>${this.s("Out", "Eruit")}</dt><dd>${this.cents(all.out)}</dd>${than(same.out, old.out)}</div>
        <div><dt>${all.left < 0 ? this.s("Short", "Tekort") : this.s("Left over", "Over")}</dt><dd class=${all.left < 0 ? "minus" : "plus"}>${this.cents(Math.abs(all.left))}</dd><small class="muted">${all.in > 0 ? this.s(`${this.percent(all.left / all.in, false)} of what came in`, `${this.percent(all.left / all.in, false)} van wat erin kwam`) : nothing}</small></div>
        ${found.known && found.own !== undefined ? html`<div><dt>${this.s("Your own inflation", this.together ? "Jullie eigen inflatie" : "Je eigen inflatie")}</dt><dd>${this.percent(found.own, false)}</dd><small class="muted">${this.s(`Netherlands: ${this.percent(found.general, false)}`, `Nederland: ${this.percent(found.general, false)}`)}</small></div>` : nothing}</dl>
      ${now.length ? html`<p>${this.story(found, year, now)}</p>` : wholeMonths(data).some(month => month.startsWith(String(Number(year) - 1))) ? html`<p class="muted small">${this.s(`There is no whole month of ${year} to compare yet.`, `Van ${year} is er nog geen hele maand om te vergelijken.`)}</p>` : html`<p class="muted small">${this.s(`There is nothing of ${Number(year) - 1} to compare with. Transactions from before can be added in Actual, with a file from your bank.`, `Van ${Number(year) - 1} is er niets om mee te vergelijken. Oudere transacties kun je in Actual toevoegen, met een bestand van je bank.`)}</p>`}</section>`;
  }
  /** What the numbers say, in a few sentences. */
  private story(found: ReturnType<typeof compareAll>, year: string, now: string[]) {
    const last = String(Number(year) - 1), diff = found.now - found.before, prices = found.expected - found.before, real = found.now - found.expected, when = this.span(now), amount = (value: number) => this.cents(Math.abs(value));
    const first = Math.abs(diff) < Math.max(found.before * 0.005, 100) ? this.s(`From ${when} as much went out as in ${last}.`, `Van ${when} ging er net zoveel uit als in ${last}.`) : diff > 0 ? this.s(`From ${when} ${amount(diff)} more went out than in ${last}.`, `Van ${when} ging er ${amount(diff)} meer uit dan in ${last}.`) : this.s(`From ${when} ${amount(diff)} less went out than in ${last}.`, `Van ${when} ging er ${amount(diff)} minder uit dan in ${last}.`);
    if (!found.known) return first;
    const second = prices >= 0 ? this.s(`Because of higher prices alone it would have been ${amount(prices)} more.`, `Alleen door hogere prijzen was het ${amount(prices)} meer geweest.`) : this.s(`Because of lower prices alone it would have been ${amount(prices)} less.`, `Alleen door lagere prijzen was het ${amount(prices)} minder geweest.`);
    return `${first} ${second} ${real > 0 ? this.s(`So you really used ${amount(real)} more.`, `${this.together ? "Jullie hebben" : "Je hebt"} dus echt ${amount(real)} meer besteed.`) : this.s(`So you really used ${amount(real)} less.`, `${this.together ? "Jullie hebben" : "Je hebt"} dus echt ${amount(real)} minder besteed.`)}`;
  }

  // ---- The streams
  private flow(data: Analysis, year: string) {
    const months = range(`${year}-01`, `${year}-12`).filter(month => month >= data.first!.slice(0, 7) && month <= data.today.slice(0, 7)), among = this.period ? [this.period] : months, found = this.width > 0 ? streams(data, among, this.width, this.s) : undefined;
    const picked = found?.nodes.find(node => node.id === this.picked && !node.pass), fill = (tone: string) => tone === "in" ? "var(--green)" : tone === "home" ? "color-mix(in srgb,var(--text) 62%,var(--surface))" : tone === "rest" ? "var(--muted)" : `var(--cat-${tone})`;
    const text = (node: Node) => `${node.name}: ${this.cents(node.value)}`, pick = (node: Node) => { this.picked = this.picked === node.id ? "" : node.id; };
    return html`<section class="card"><div class="head"><h3>${this.s("Where the money flows", "Waar het geld stroomt")}</h3><select class="auto" aria-label=${this.s("Period", "Periode")} @change=${(e: Event) => { this.period = (e.target as HTMLSelectElement).value; }}><option value="" .selected=${live(!this.period)}>${this.s(`All of ${year}`, `Heel ${year}`)}</option>${months.map(month => html`<option value=${month} .selected=${live(month === this.period)}>${this.name(month)}</option>`)}</select></div>
      <div class="streams">${found ? svg`<svg viewBox="0 0 ${found.width} ${found.height}" width=${found.width} height=${found.height} role="group" aria-label=${this.s("What came in on the left, where it went on the right", "Links wat erin kwam, rechts waar het heen ging")}>
        <defs>${found.streams.map((stream, n) => svg`<linearGradient id="g${n}" gradientUnits="userSpaceOnUse" x1=${stream.from.x + 14} x2=${stream.to.x}><stop offset="0" style="stop-color:${fill(stream.from.tone)}"></stop><stop offset="1" style="stop-color:${fill(stream.to.tone)}"></stop></linearGradient>`)}</defs>
        ${found.streams.map((stream, n) => svg`<path d=${stream.path} fill="url(#g${n})" class=${picked && stream.from !== picked && stream.to !== picked ? "off" : ""}><title>${stream.from.id === HOME ? text(stream.to) : text(stream.from.column ? stream.to : stream.from)}</title></path>`)}
        ${found.nodes.filter(node => !node.pass).map(node => svg`<g class="node" role="button" tabindex="0" aria-pressed=${node === picked} aria-label=${text(node)} @click=${() => pick(node)} @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(node); } }}><title>${text(node)}</title>
          <rect class="touch" x=${node.x - 4} y=${node.y + node.height / 2 - Math.max(node.height, 22) / 2} width="120" height=${Math.max(node.height, 22)}></rect><rect x=${node.x} y=${node.y} width="14" height=${node.height} rx=${Math.min(3, node.height / 2)} style="fill:${fill(node.tone)}"></rect>
          ${found.width >= 640 ? svg`<text x=${node.x + 20} y=${node.y + node.height / 2} dy="0.35em">${this.short(node.name, 22)}<tspan dx="6">${this.cents(node.value)}</tspan></text>`
            : node.column === 1 ? nothing : svg`<text x=${node.x + 20} y=${node.y + node.height / 2 - 2}>${this.short(node.name, node.column ? 17 : 11)}<tspan x=${node.x + 20} dy="14">${this.cents(node.value)}</tspan></text>`}</g>`)}</svg>`
      : this.width ? html`<p class="muted">${this.s("Nothing came in or went out here.", "Hier kwam niets in en ging niets uit.")}</p>` : nothing}</div>
      ${picked && found ? html`<div class="detail" role="status"><b>${picked.name}: ${this.cents(picked.value, false)}</b><span class="muted">${this.s(`${this.percent(picked.value / Math.max(found.in, found.out), false)} of everything`, `${this.percent(picked.value / Math.max(found.in, found.out), false)} van het geheel`)}${among.length > 1 ? this.s(`, ${this.cents(picked.value / among.length)} per month`, `, ${this.cents(picked.value / among.length)} per maand`) : nothing}</span>${picked.parts && picked.parts.length > 1 ? html`<ul>${picked.parts.map(part => html`<li><span>${part.name}</span><b>${this.cents(part.value)}</b></li>`)}</ul>` : nothing}</div>` : html`<p class="muted small">${this.s("Tap a name for more.", "Tik op een naam voor meer.")}</p>`}</section>`;
  }
  private short = (name: string, most: number) => name.length > most ? `${name.slice(0, most - 1).trimEnd()}…` : name;

  // ---- Month by month
  private byMonth(data: Analysis, rows: SpendRow[], year: string) {
    const now = data.today.slice(0, 7), months = range(`${year}-01`, `${year}-12`), known = months.filter(month => month >= data.first!.slice(0, 7) && month <= now), whole = wholeMonths(data), had = (month: string) => month >= data.first!.slice(0, 7);
    const spent = (month: string) => totals(data, [month]).out, top = Math.max(...months.flatMap(month => [known.includes(month) ? spent(month) : 0, had(yearBefore(month)) ? spent(yearBefore(month)) : 0]), 1), chosen = known.includes(this.month) ? this.month : known.filter(month => whole.includes(month)).pop() || known[known.length - 1];
    const earlier = known.some(month => had(yearBefore(month))), height = (value: number) => `height:${Math.max(value / top * 100, 0)}%`;
    return html`<section class="card"><div class="head"><h3>${this.s("Month by month", "Maand op maand")}</h3>${earlier ? html`<p class="legend small"><i class="was"></i>${Number(year) - 1}<i class="is"></i>${year}</p>` : nothing}</div>
      <div class="bars" role="group" aria-label=${this.s("What went out per month. Choose one.", "Wat er per maand uitging. Kies er een.")}>${months.map(month => { const has = known.includes(month), before = had(yearBefore(month)), text = `${this.long(month)}: ${has ? this.cents(spent(month)) : "–"}${before ? `, ${this.long(yearBefore(month))}: ${this.cents(spent(yearBefore(month)))}` : ""}`; return html`<button class=${month === chosen ? "active" : ""} aria-pressed=${month === chosen} ?disabled=${!has} title=${text} aria-label=${text} @click=${() => { this.month = month; }}><span class="pair">${earlier ? html`<i class="was" style=${before ? height(spent(yearBefore(month))) : "height:0"}></i>` : nothing}<i class="is" style=${has ? height(spent(month)) : "height:0"}></i></span><small>${this.brief(month)}</small></button>`; })}</div>
      ${chosen ? this.oneMonth(data, rows, chosen, whole) : nothing}
      <details><summary>${this.s("All months in a table", "Alle maanden in een tabel")}</summary><div class="scroll"><table><thead><tr><th scope="col">${this.s("Month", "Maand")}</th><th scope="col">${this.s("In", "Erin")}</th><th scope="col">${this.s("Out", "Eruit")}</th><th scope="col">${this.s("Left over", "Over")}</th><th scope="col">${this.s("Month before", "Maand ervoor")}</th><th scope="col">${this.s("Year before", "Jaar ervoor")}</th><th scope="col">${this.s("Without inflation", "Zonder inflatie")}</th></tr></thead>
        <tbody>${known.map(month => { const all = totals(data, [month]), full = whole.includes(month), last = whole.includes(shiftMonth(month, -1)), prior = whole.includes(yearBefore(month)), found = compareAll(rows, data.prices, [month], [yearBefore(month)]); return html`<tr><th scope="row">${this.name(month)}${full ? nothing : html` <small class="muted">${this.s("not whole", "niet heel")}</small>`}</th><td>${this.cents(all.in)}</td><td>${this.cents(all.out)}</td><td class=${all.left < 0 ? "minus" : ""}>${this.cents(all.left)}</td><td>${full && last ? this.percent(change(all.out, spent(shiftMonth(month, -1)))) : "–"}</td><td>${full && prior ? this.percent(change(found.now, found.before)) : "–"}</td><td>${full && prior && found.known ? this.percent(change(found.now, found.expected)) : "–"}</td></tr>`; })}</tbody></table></div></details></section>`;
  }
  /** One month next to the one before and to the same one a year before, with what made the difference. */
  private oneMonth(data: Analysis, rows: SpendRow[], month: string, whole: string[]) {
    const block = (title: string, before: string) => {
      if (!whole.includes(month) || !whole.includes(before)) return nothing;
      const found = compareAll(rows, data.prices, [month], [before]), diff = found.now - found.before, far = before === yearBefore(month), real = found.now - found.expected;
      const most = [...found.rows].sort((a, b) => Math.abs(b.now - b.before) - Math.abs(a.now - a.before)).filter(row => Math.abs(row.now - row.before) >= 100).slice(0, 4);
      return html`<div class="against"><p class="muted small">${title}</p><p><b class="big">${this.more(diff)}</b> ${this.percent(change(found.now, found.before))}</p>${far && found.known ? html`<p class="small">${this.s(`Prices: ${this.more(found.expected - found.before)}. Really ${real >= 0 ? "more" : "less"}: ${this.cents(Math.abs(real))}.`, `Door prijzen: ${this.more(found.expected - found.before)}. Echt ${real >= 0 ? "meer" : "minder"}: ${this.cents(Math.abs(real))}.`)}</p>` : nothing}
        ${most.length ? html`<ul>${most.map(row => html`<li><span>${row.name}</span><b>${this.more(row.now - row.before)}</b></li>`)}</ul>` : html`<p class="small muted">${this.s("Nothing stands out.", "Er springt niets uit.")}</p>`}</div>`;
    };
    const all = totals(data, [month]), blocks = [block(this.s(`Next to ${this.long(shiftMonth(month, -1))}`, `Naast ${this.long(shiftMonth(month, -1))}`), shiftMonth(month, -1)), block(this.s(`Next to ${this.long(yearBefore(month))}`, `Naast ${this.long(yearBefore(month))}`), yearBefore(month))].filter(part => part !== nothing);
    return html`<div class="chosen" aria-live="polite"><h4>${this.long(month)}</h4><p>${this.s(`${this.cents(all.in)} came in and ${this.cents(all.out)} went out.`, `Er kwam ${this.cents(all.in)} in en er ging ${this.cents(all.out)} uit.`)}${whole.includes(month) ? nothing : this.s(" This month is not whole, so it is not compared.", " Deze maand is niet heel, dus die wordt niet vergeleken.")}</p>${blocks.length ? html`<div class="two">${blocks}</div>` : nothing}</div>`;
  }

  // ---- This year next to the one before
  private byYear(data: Analysis, rows: SpendRow[], year: string) {
    const { now, before } = pairOf(data, year); if (!now.length) return nothing;
    const found = compareAll(rows, data.prices, now, before), last = Number(year) - 1, groups = new Map<string, Compared[]>(); for (const row of found.rows) groups.set(row.group, [...(groups.get(row.group) || []), row]);
    const cells = (row: { now: number; before: number; expected?: number; rate?: number }) => html`<td class="wide-only">${this.cents(row.before)}</td><td>${this.cents(row.now)}</td><td><b>${this.more(row.now - row.before)}</b><small class="muted">${this.percent(change(row.now, row.before))}</small></td>${found.known ? html`<td class="wide-only">${this.percent(row.rate)}</td><td>${row.expected === undefined ? "–" : this.more(row.now - row.expected)}</td>` : nothing}`;
    return html`<section class="card"><h3>${this.s(`${year} next to ${last}`, `${year} naast ${last}`)}</h3><p class="muted small">${this.s(`Both from ${this.span(now)}.`, `Allebei van ${this.span(now)}.`)}${found.known ? this.s(" “Really” is the difference without what prices did, per kind of spending.", " “Echt” is het verschil zonder wat de prijzen deden, per soort uitgave.") : nothing}</p>
      <div class="scroll"><table><thead><tr><th scope="col"></th><th scope="col" class="wide-only">${last}</th><th scope="col">${year}</th><th scope="col">${this.s("Difference", "Verschil")}</th>${found.known ? html`<th scope="col" class="wide-only">${this.s("Prices", "Prijzen")}</th><th scope="col">${this.s("Really", "Echt")}</th>` : nothing}</tr></thead>
        ${[...groups].sort(([, a], [, b]) => b.reduce((total, row) => total + row.now, 0) - a.reduce((total, row) => total + row.now, 0)).map(([name, list]) => html`<tbody>${name ? html`<tr class="group"><th scope="rowgroup" colspan=${found.known ? 6 : 4}>${name}</th></tr>` : nothing}${list.sort((a, b) => b.now - a.now).map(row => html`<tr><th scope="row">${row.name}</th>${cells(row)}</tr>`)}</tbody>`)}
        <tfoot><tr><th scope="row">${this.s("Together", "Samen")}</th>${cells({ now: found.now, before: found.before, expected: found.known ? found.expected : undefined, rate: found.before ? found.expected / found.before - 1 : undefined })}</tr></tfoot></table></div>
      ${found.known && found.rows.some(row => row.expected === undefined) ? html`<p class="muted small">${this.s("A – means that CBS has no prices for it, like a mortgage. In the total it counts as if the price stayed the same.", "Een – betekent dat het CBS er geen prijzen van heeft, zoals bij een hypotheek. In het totaal telt die mee alsof de prijs gelijk bleef.")}</p>` : nothing}</section>`;
  }
  private longer(data: Analysis, rows: SpendRow[]) {
    const list = yearTable(data, rows), until = pricesUntil(data.prices); if (list.length < 2) return nothing;
    return html`<section class="card"><h3>${this.s("All years", "Alle jaren")}</h3><p class="muted small">${this.s("Per month on average, so a year that is not whole can be compared too.", "Gemiddeld per maand, zodat ook een jaar dat niet heel is te vergelijken is.")}</p>
      <div class="scroll"><table><thead><tr><th scope="col"></th><th scope="col">${this.s("In", "Erin")}</th><th scope="col">${this.s("Out", "Eruit")}</th><th scope="col">${this.s("Left over", "Over")}</th><th scope="col" class="wide-only">${this.s("Kept", "Bewaard")}</th>${until ? html`<th scope="col">${this.s(`Out, in prices of ${this.brief(until)} ${until.slice(0, 4)}`, `Eruit, in prijzen van ${this.brief(until)} ${until.slice(0, 4)}`)}</th>` : nothing}</tr></thead>
        <tbody>${list.map(row => html`<tr><th scope="row">${row.year}${row.count < 12 ? html` <small class="muted">${row.count} ${row.count === 1 ? this.s("month", "maand") : this.s("months", "maanden")}</small>` : nothing}</th><td>${this.cents(row.in)}</td><td>${this.cents(row.out)}</td><td class=${row.left < 0 ? "minus" : ""}>${this.cents(row.left)}</td><td class="wide-only">${this.percent(row.kept, false)}</td>${until ? html`<td>${row.real === undefined ? "–" : this.cents(row.real)}</td>` : nothing}</tr>`)}</tbody></table></div></section>`;
  }

  // ---- Nibud
  private nibud(data: Analysis, rows: SpendRow[]) {
    const found = nibudRows(data, rows), names = postNames(this.s), filled = found.list.some(row => row.theirs !== undefined), saved = data.nibud!.saved, old = saved && Date.now() - new Date(saved).getTime() > OLD;
    const most = Math.max(...found.list.flatMap(row => row.theirs === undefined ? [] : [row.own, row.theirs]), 1), form = this.typing;
    return html`<section class="card"><div class="head"><h3>${this.s("Next to a household like yours", "Naast een huishouden zoals jullie")}</h3>${data.edit && filled && !form ? html`<button class="text" @click=${() => { this.typing = true; }}>${this.s("Change", "Wijzigen")}</button>` : nothing}</div>
      ${form ? this.nibudForm(data) : !filled ? html`<p>${this.s("Nibud tells what a household like yours spends on average: with your family, house, and income. Its advice is free and needs no account.", "Het Nibud vertelt wat een huishouden zoals jullie gemiddeld uitgeeft: met jullie gezin, woning en inkomen. Het advies is gratis en vraagt geen account.")}</p>${data.edit ? html`<div class="row"><button class="primary" @click=${() => { this.typing = true; }}>${this.s("Fill in the amounts", "Bedragen invullen")}</button></div>` : html`<p class="muted small">${this.s("A parent can fill in the amounts.", "Een ouder kan de bedragen invullen.")}</p>`}`
        : html`<p class="muted small">${found.months.length ? this.s(`Per month, on average over ${found.months.length} whole months up to ${this.long(found.months[found.months.length - 1])}.`, `Per maand, gemiddeld over ${found.months.length} hele ${found.months.length === 1 ? "maand" : "maanden"} t/m ${this.long(found.months[found.months.length - 1])}.`) : this.s("There is no whole month yet.", "Er is nog geen hele maand.")} ${this.s(`Nibud, filled in on ${this.day(saved!, { day: "numeric", month: "long", year: "numeric" })}.`, `Nibud, ingevuld op ${this.day(saved!, { day: "numeric", month: "long", year: "numeric" })}.`)}</p>
          ${old ? html`<p class="note small">${this.s("These amounts are more than a year old. Do the advice again for new ones.", "Deze bedragen zijn meer dan een jaar oud. Doe het advies opnieuw voor nieuwe.")}</p>` : nothing}
          <ul class="posts"><li class="names muted small" aria-hidden="true"><span></span><span class="diff">${this.s("You", "Jullie")}</span><span class="diff">Nibud</span><span class="diff">${this.s("Difference", "Verschil")}</span></li>${found.list.filter(row => row.own || row.theirs !== undefined).map(row => { const over = row.theirs !== undefined && row.own > row.theirs; return html`<li title=${row.names.join(", ")}><span class="name">${names[row.post]}<small class="muted">${row.names.join(", ")}</small></span><b>${this.cents(row.own)}</b><span class="theirs muted">${row.theirs === undefined ? this.s("no amount", "geen bedrag") : this.cents(row.theirs)}</span><span class="diff">${row.theirs === undefined ? "" : this.more(row.own - row.theirs)}</span>${row.theirs === undefined ? nothing : html`<span class="track"><i class=${over ? "over" : ""} style=${`width:${Math.max(row.own, 0) / most * 100}%`}></i><em style=${`left:${row.theirs / most * 100}%`}></em></span>`}</li>`; })}
            <li class="all"><span class="name">${this.s("Together", "Samen")}<small class="muted">${this.s("only what has an amount of Nibud", "alleen waar een bedrag van het Nibud bij staat")}</small></span><b>${this.cents(found.own)}</b><span class="theirs muted">${this.cents(found.theirs)}</span><span class="diff">${this.more(found.own - found.theirs)}</span></li></ul>
          <p class="legend small muted"><em></em>${this.s("The line is the household like yours.", "Het streepje is het huishouden zoals jullie.")}</p>
          ${found.rest.total ? html`<p class="muted small">${this.s(`Not counted: ${found.rest.names.join(", ")} (${this.cents(found.rest.total)} per month).`, `Niet meegeteld: ${found.rest.names.join(", ")} (${this.cents(found.rest.total)} per maand).`)}</p>` : nothing}
          ${this.others ? html`<p class="muted small">${this.s("Nibud looks at the whole household. What you pay from your own accounts is not in your amounts here.", "Het Nibud kijkt naar het hele huishouden. Wat jullie van eigen rekeningen betalen, zit hier niet in jullie bedragen.")}</p>` : nothing}`}</section>`;
  }
  private nibudForm(data: Analysis) {
    const names = postNames(this.s);
    return html`<ol class="steps"><li>${this.s("Open the advice of Nibud and fill in the first steps: your family, house and income.", "Open het advies van het Nibud en vul de eerste stappen in: jullie gezin, woning en inkomen.")} <a href=${ADVICE} target="_blank" rel="noreferrer">${this.s("To the advice", "Naar het advies")}</a></li><li>${this.s("At “Je uitgaven” there is an amount behind every heading, under “Vergelijkbaar huishouden”. Copy those here. You do not have to fill in your own expenses.", "Bij “Je uitgaven” staat achter elke post een bedrag, onder “Vergelijkbaar huishouden”. Neem die hier over. Je eigen uitgaven hoef je daar niet in te vullen.")}</li><li>${this.s("Leave a heading without an amount empty, like Housing.", "Laat een post zonder bedrag leeg, zoals Woning.")}</li></ol>
      <form @submit=${(e: SubmitEvent) => void this.saveNibud(e)}><div class="fields">${POSTS.map(post => html`<label>${names[post]}<input name=${post} inputmode="decimal" maxlength="12" .value=${data.nibud!.amounts[post] === undefined ? "" : typed(data.nibud!.amounts[post], this.language)} placeholder="–"></label>`)}</div>
        <div class="row"><button class="primary" ?disabled=${this.busy}>${this.s("Save", "Opslaan")}</button><button type="button" class="text" @click=${() => { this.typing = false; this.problem = ""; }}>${this.s("Cancel", "Annuleren")}</button></div></form>`;
  }
  private async saveNibud(event: SubmitEvent) {
    event.preventDefault(); const values = new FormData(event.currentTarget as HTMLFormElement), amounts: Record<string, number> = {};
    for (const post of POSTS) { const text = String(values.get(post) || "").trim(); if (!text) continue; const amount = toCents(text); if (amount === undefined || amount < 0) { this.problem = this.s(`${postNames(this.s)[post]}: that is not an amount.`, `${postNames(this.s)[post]}: dat is geen bedrag.`); return; } amounts[post] = amount; }
    if (await this.change("finance_nibud", { amounts })) this.typing = false;
  }

  // ---- What belongs to what
  private sorting(data: Analysis, rows: SpendRow[]) {
    const own = rows.filter(row => data.spending.some(value => value.id === row.id)).sort((a, b) => a.group_name.localeCompare(b.group_name) || a.name.localeCompare(b.name)); if (!data.edit || !own.length) return nothing;
    const prices = Object.entries(priceNames(this.s)), posts = Object.entries(postNames(this.s)), none = this.s("None", "Geen");
    const pick = (row: SpendRow, key: "price" | "post", label: string, list: [string, string][]) => html`<select aria-label=${`${row.name}: ${label}`} ?disabled=${this.busy} @change=${(e: Event) => { const value = (e.target as HTMLSelectElement).value; void this.change("finance_kind", { view: this.view, category_id: row.id, [key]: value || null }); }}><option value="" .selected=${live(!row[key])}>${none}</option>${list.map(([id, name]) => html`<option value=${id} .selected=${live(row[key] === id)}>${name}</option>`)}</select>`;
    return html`<section class="card"><div class="head"><h3>${this.s("What belongs to what", "Wat hoort waarbij")}</h3><button class="text" aria-expanded=${this.kinds} @click=${() => { this.kinds = !this.kinds; }}>${this.kinds ? this.s("Close", "Sluiten") : this.s("Look", "Bekijken")}</button></div>
      <p class="muted small">${data.nibud ? this.s("Every category follows the prices of a kind of spending, and counts under a heading of Nibud. That is guessed from the name; change it when it is not right.", "Elke categorie volgt de prijzen van een soort uitgave en telt mee bij een post van het Nibud. Dat is geraden uit de naam; pas het aan als het niet klopt.") : this.s("Every category follows the prices of a kind of spending. That is guessed from the name; change it when it is not right.", "Elke categorie volgt de prijzen van een soort uitgave. Dat is geraden uit de naam; pas het aan als het niet klopt.")}</p>
      ${this.kinds ? html`<ul class="kinds ${data.nibud ? "" : "one"}"><li class="top muted small"><span></span><span>${this.s("Prices", "Prijzen")}</span>${data.nibud ? html`<span>Nibud</span>` : nothing}</li>${own.map(row => html`<li><span>${row.name}<small class="muted">${row.group_name}</small></span>${pick(row, "price", this.s("prices", "prijzen"), prices)}${data.nibud ? pick(row, "post", "Nibud", posts) : nothing}</li>`)}</ul>` : nothing}</section>`;
  }

  static styles = [Part.shared, css`
    :host { display:grid; grid-template-columns:minmax(0,1fr); gap:16px; } .card { display:grid; grid-template-columns:minmax(0,1fr); align-content:start; gap:14px; min-width:0; padding:20px; border:1px solid var(--line); border-radius:var(--radius,22px); background:var(--surface); box-shadow:var(--shadow); } .center { justify-items:center; text-align:center; padding:44px 20px; } .center>ha-icon { --mdc-icon-size:40px; color:var(--orange); }
    .head { display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:32px; } .auto { width:auto; max-width:60%; } .switch { display:flex; gap:4px; max-width:100%; overflow-x:auto; padding:4px; border:1px solid var(--line); border-radius:999px; background:var(--surface); scrollbar-width:none; } .switch button { flex:none; border:0; background:transparent; color:var(--muted); } .switch .active { background:var(--orange-soft); color:var(--orange); }
    .tiles { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:16px; } .tiles div { display:grid; align-content:start; gap:2px; } .tiles dt { font-size:13px; color:var(--muted); } .tiles dd { font-size:24px; font-weight:700; letter-spacing:-.4px; } small { font-size:12.5px; } .plus { color:var(--green); } .minus { color:var(--error-color,#bb342f); } dd,b,td { font-variant-numeric:tabular-nums; }
    .streams { min-width:0; min-height:60px; overflow:hidden; } svg { display:block; max-width:100%; } path { opacity:.42; transition:opacity .15s; } path:hover { opacity:.65; } path.off { opacity:.12; } .node { cursor:pointer; outline:none; } .node text { fill:var(--text); font:600 12.5px inherit; font-size:12.5px; font-weight:600; } .node tspan { fill:var(--muted); font-weight:500; } .node .touch { fill:transparent; } .node:hover text,.node:focus-visible text { text-decoration:underline; } .node:focus-visible rect:not(.touch) { stroke:var(--text); stroke-width:2px; }
    .detail { display:flex; flex-wrap:wrap; gap:4px 12px; padding:12px 16px; border-radius:16px; background:var(--soft); font-size:14px; } .detail ul { flex:1 1 100%; } ul li { display:flex; justify-content:space-between; gap:14px; padding:4px 0; } li span { min-width:0; overflow-wrap:anywhere; } .detail ul { columns:2 240px; column-gap:32px; } .detail li { break-inside:avoid; }
    .legend { display:flex; align-items:center; gap:7px; } .legend i { width:10px; height:10px; border-radius:3px; } .legend i+i,.legend .is { margin-left:8px; } .legend em { width:2px; height:13px; background:var(--text); } i.is { background:var(--orange); } i.was { background:color-mix(in srgb,var(--muted) 45%,var(--surface)); }
    .bars { display:flex; align-items:stretch; gap:3px; height:170px; } .bars button { flex:1 1 0; min-width:0; flex-direction:column; justify-content:flex-end; gap:5px; padding:4px 0; border:0; border-radius:10px; background:transparent; font-weight:500; } .bars button:disabled { opacity:1; } .pair { flex:1; display:flex; align-items:flex-end; justify-content:center; gap:2px; width:min(78%,40px); min-height:0; } .pair i { flex:1; border-radius:4px 4px 0 0; } .bars .active { background:var(--soft); } .bars small { font-size:11px; color:var(--muted); } .bars .active small { color:var(--text); font-weight:700; } .bars button:hover:not(:disabled) { background:var(--soft); }
    .chosen { display:grid; gap:8px; } h4::first-letter,tbody th::first-letter { text-transform:uppercase; } .two { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr)); gap:12px; } .against { display:grid; align-content:start; gap:4px; padding:14px 16px; border-radius:16px; background:var(--soft); font-size:14px; } .big { font-size:20px; letter-spacing:-.3px; } .against ul { margin-top:4px; border-top:1px solid var(--line); padding-top:4px; }
    details summary { display:flex; align-items:center; min-height:44px; cursor:pointer; font-weight:600; color:var(--muted); border-radius:10px; } .scroll { overflow-x:auto; } table { width:100%; border-collapse:collapse; } th,td { padding:9px 0 9px 14px; text-align:right; white-space:nowrap; font-size:14px; } th:first-child { padding-left:0; text-align:left; white-space:normal; } thead th { font-size:12.5px; font-weight:600; color:var(--muted); white-space:normal; vertical-align:bottom; } tbody tr,tfoot tr { border-top:1px solid var(--line); } tbody th { font-weight:500; } tfoot { font-weight:700; } td small { display:block; font-weight:400; } .group th { padding-top:16px; font-size:12.5px; font-weight:700; color:var(--muted); } .group+tr { border-top:0; }
    .posts li { display:grid; grid-template-columns:minmax(0,1fr) 90px 90px 90px; align-items:center; gap:4px 12px; padding:9px 0; border-top:1px solid var(--line); } .posts b,.theirs,.diff { text-align:right; font-variant-numeric:tabular-nums; } .posts .name { font-weight:600; } .posts .name small { display:block; font-weight:400; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .track { position:relative; grid-column:1 / -1; height:7px; border-radius:4px; background:color-mix(in srgb,var(--line) 60%,transparent); } .track i { display:block; height:100%; max-width:100%; border-radius:4px; background:var(--green); } .track .over { background:var(--orange); } .track em { position:absolute; top:-3px; bottom:-3px; width:2px; margin-left:-1px; background:var(--text); } .all { font-weight:700; } .posts .names { padding:0; border:0; } .posts .names+li { border-top:0; }
    .note { padding:10px 14px; border:1px solid var(--orange); border-radius:12px; } .steps { display:grid; gap:8px; padding-left:20px; } a { color:var(--orange); font-weight:650; } form { display:grid; gap:14px; } .fields { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr)); gap:12px; } label { display:grid; align-content:space-between; gap:5px; font-size:13px; font-weight:600; }
    .kinds li { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr); align-items:center; gap:10px; border-top:1px solid var(--line); padding:7px 0; } .kinds.one li { grid-template-columns:minmax(0,1fr) minmax(0,1fr); } .kinds li.top { border:0; padding:0; } .kinds small { display:block; } select { text-overflow:ellipsis; }
    @media (max-width: 640px) { .card { padding:16px; } .wide-only { display:none; } th,td { padding-left:10px; font-size:13.5px; } .tiles { grid-template-columns:repeat(2,minmax(0,1fr)); } .tiles dd { font-size:20px; } .posts li { grid-template-columns:minmax(0,1fr) 56px 56px 60px; gap:4px 6px; font-size:13px; } .kinds li { grid-template-columns:minmax(0,1fr) minmax(0,1fr); } .kinds li>span:first-child { grid-column:1 / -1; } .kinds li.top { display:none; } .kinds.one li { grid-template-columns:minmax(0,1fr) minmax(0,1fr); } .kinds.one li>span:first-child { grid-column:auto; } }
  `];
}
if (!customElements.get("family-organizer-analysis")) customElements.define("family-organizer-analysis", FamilyOrganizerAnalysis);
