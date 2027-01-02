import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import { howMuch, kindName, kindNames, lastMonths, problemText, type AhState, type Line, type Month, type Purchase, type Receipt } from "./purchases";

type Hass = { callWS<T>(message: Record<string, unknown>): Promise<T>; connection: { subscribeMessage(cb: (event: any) => void, message: Record<string, unknown>): Promise<() => void> } };
type ListItem = { id: string; name: string; quantity: number; size: string; price: number | null; bonus: string; checked: boolean };
type Bonus = { name: string; discount: string; price: number | null; was: number | null; end: string | null; active: boolean | null };

/** What the parts about money share: the words, the state of the connection, and how things look. */
export class Part extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property() language = "en";
  @state() protected ah?: AhState;
  @state() protected problem = "";
  @state() protected busy = false;
  private stop?: () => void; private started = false;
  /** Read again when one of these changed. */
  protected about = ["purchases"];

  protected s = (en: string, nl: string) => this.language.startsWith("nl") ? nl : en;
  protected money = (value: number) => new Intl.NumberFormat(this.language, { style: "currency", currency: "EUR" }).format(value);
  protected number = (value: number) => new Intl.NumberFormat(this.language, { maximumFractionDigits: 3 }).format(value);
  protected day(value: string, options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "long" }) { const [y, m, d] = value.split("-").map(Number); return new Date(y, m - 1, d || 1).toLocaleDateString(this.language, options); }
  protected call<T>(type: string, values: Record<string, unknown> = {}) { return this.hass!.callWS<T>({ type: `family_organizer/${type}`, ...values }); }
  protected why(error: unknown) { return problemText((error as { code?: string })?.code || "", this.s); }
  protected willUpdate(_changed: PropertyValues) { if (this.hass && !this.started && this.isConnected) { this.started = true; void this.begin(); } }
  private async begin() {
    void this.load();
    try { const stop = await this.hass!.connection.subscribeMessage(event => { if (!event?.resource || this.about.includes(event.resource)) void this.load(); }, { type: "family_organizer/subscribe" }); if (this.isConnected) this.stop = stop; else stop(); } catch { /* It is read again when the page opens. */ }
  }
  disconnectedCallback() { this.stop?.(); this.stop = undefined; this.started = false; super.disconnectedCallback(); }
  protected async load(): Promise<void> { /* Every part has its own. */ }
  // ---- For whom a line of a receipt was
  /** The line that just got a name, to offer to remember it. */
  @state() protected lineAsk?: { purchase: string; index: number; name: string; person: string };
  /** Show the receipt again after a change. */
  protected async lineChanged(_purchase: string): Promise<void> { /* Every part has its own. */ }
  protected async nameLine(purchase: string, index: number, line: Line, person: string, remember = false) {
    this.busy = true; this.problem = "";
    try { await this.call("finance_line_for", { purchase_id: purchase, index, person: person || null, remember }); this.lineAsk = person && !remember ? { purchase, index, name: line.name, person } : undefined; await this.lineChanged(purchase); } catch (error) { this.problem = this.why(error); } finally { this.busy = false; }
  }
  protected lineFor(purchase: string, index: number, line: Line, people: { id: string; name: string }[]) {
    if (!people.length || !((line.amount || 0) > 0)) return nothing;
    const ask = this.lineAsk?.purchase === purchase && this.lineAsk.index === index ? this.lineAsk : undefined, who = people.find(person => person.id === ask?.person)?.name;
    return html`<select class=${`for ${line.for?.person ? "named" : ""}`} ?disabled=${this.busy} aria-label=${this.s(`For whom was ${line.name}`, `Voor wie was ${line.name}`)} @change=${(e: Event) => void this.nameLine(purchase, index, line, (e.target as HTMLSelectElement).value)}><option value="" .selected=${live(!line.for?.person)}>${this.s("For whom?", "Voor wie?")}</option>${people.map(person => html`<option value=${person.id} .selected=${live(person.id === line.for?.person)}>${person.name}</option>`)}</select>
      ${ask ? html`<span class="always" role="status">${this.s(`Always for ${who}?`, `Voortaan altijd voor ${who}?`)} <button ?disabled=${this.busy} @click=${() => void this.nameLine(purchase, index, line, ask.person, true)}>${this.s("Yes", "Ja")}</button><button class="text" @click=${() => { this.lineAsk = undefined; }}>${this.s("No", "Nee")}</button></span>` : nothing}`;
  }
  protected status() {
    const ah = this.ah; if (!ah?.connected) return nothing;
    if (ah.syncing) return html`<p class="status" role="status"><span class="spin"></span>${ah.total ? this.s(`Reading receipts: ${ah.done} of ${ah.total}`, `Bonnen lezen: ${ah.done} van ${ah.total}`) : this.s("Looking for receipts…", "Bonnen zoeken…")}</p>`;
    const last = ah.last ? new Date(ah.last).toLocaleString(this.language, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "";
    const words = { login: this.s("Albert Heijn ended the login. Sign in again in Settings.", "Albert Heijn heeft de login beëindigd. Log opnieuw in bij Instellingen."), blocked: this.s("Albert Heijn refused to answer. It is tried again after a day.", "Albert Heijn weigerde te antwoorden. Over een dag wordt het opnieuw geprobeerd."), error: this.s("The last time did not work completely. It is tried again by itself.", "De laatste keer lukte niet helemaal. Het wordt vanzelf opnieuw geprobeerd.") };
    return html`${ah.problem ? html`<p class="problem" role="alert">${words[ah.problem]}</p>` : nothing}${last ? html`<p class="muted small">${this.s(`Last read on ${last}`, `Laatst gelezen op ${last}`)}</p>` : nothing}`;
  }
  static shared = css`
    :host { display:block; } * { box-sizing:border-box; } h2,h3,h4,p,ul,ol,dl,dd { margin:0; } ul { list-style:none; padding:0; } h3 { font-size:17px; } h4 { font-size:14px; } .muted { color:var(--muted); } .small { font-size:12.5px; } .problem { color:var(--error-color,#bb342f); font-weight:600; }
    button,input,select { font:inherit; color:inherit; } button { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:44px; padding:8px 16px; border:1px solid var(--line); border-radius:999px; background:var(--surface); font-weight:650; cursor:pointer; } button:disabled { opacity:.5; cursor:not-allowed; } button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible { outline:3px solid var(--orange); outline-offset:2px; } .primary { background:var(--orange-fill,#a33b18); border-color:transparent; color:#fff; } .text { border-color:transparent; background:transparent; color:var(--muted); padding:8px 10px; }
    input,select { width:100%; min-height:44px; padding:9px 13px; border:1px solid var(--line); border-radius:14px; background:var(--surface); } ha-icon { --mdc-icon-size:20px; flex:none; }
    .status { display:flex; align-items:center; gap:9px; font-weight:600; } .spin { width:16px; height:16px; flex:none; border:2px solid var(--line); border-top-color:var(--orange); border-radius:50%; animation:spin 1s linear infinite; } @keyframes spin { to { transform:rotate(1turn); } } @media (prefers-reduced-motion: reduce) { .spin { animation:none; } }
    .row { display:flex; flex-wrap:wrap; align-items:center; gap:10px; }
    select.for { width:auto; max-width:150px; min-height:36px; padding:5px 10px; font-size:13px; color:var(--muted); } select.for.named { color:var(--text); font-weight:600; border-color:var(--green); } .lines li { flex-wrap:wrap; align-items:center; } .lines li>span:first-child { flex:1 1 80px; } .lines li>select.for~b { min-width:62px; text-align:right; } .always { order:1; flex:1 1 100%; display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:4px 0 6px; font-weight:600; } .always button { min-height:36px; padding:5px 14px; }
  `;
}

/** Receipts per month, the list in the app of Albert Heijn, and the bonus. */
export class FamilyOrganizerPurchases extends Part {
  @property({ attribute: false }) lists: { id: string; name: string }[] = [];
  @property({ type: Boolean }) canAdd = false;
  /** With these a line can get a name: for whom it was bought. */
  @property({ attribute: false }) people: { id: string; name: string }[] = [];
  protected async lineChanged(id: string) { const found = await this.call<Receipt>("purchase", { purchase_id: id }); if (id in this.open) this.open = { ...this.open, [id]: found }; }
  @state() private tab: "receipts" | "list" | "bonus" = "receipts";
  @state() private months: Month[] = [];
  @state() private month = "";
  @state() private items?: Purchase[];
  @state() private count = 0;
  @state() private search = "";
  @state() private open: Record<string, Receipt | null> = {};
  @state() private shopping?: ListItem[];
  @state() private picked = new Set<string>();
  @state() private target = "";
  @state() private bonus?: { personal: Bonus[]; bought: Bonus[] };
  @state() private told = "";
  private wait = 0; private sequence = 0;

  private get today() { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; }
  protected async load() {
    const sequence = ++this.sequence, month = this.month || this.today.slice(0, 7), search = this.search.trim();
    try {
      const [ah, all] = await Promise.all([this.call<AhState>("ah_state"), this.call<{ months: Month[] }>("purchases", { limit: 1 })]);
      // In the first days of a month there may be nothing yet; then the month before says more.
      const shown = this.month || (all.months.some(value => value.month === month) ? month : all.months[0]?.month || month);
      const found = await this.call<{ items: Purchase[]; count: number }>("purchases", search ? { search, limit: 200 } : { since: `${shown}-01`, until: `${shown}-31`, limit: 200 });
      if (sequence !== this.sequence) return;
      this.ah = ah; this.months = all.months; this.month = shown; this.items = found.items; this.count = found.count; this.problem = "";
    } catch (error) { if (sequence === this.sequence) this.problem = this.why(error); }
  }
  private find(value: string) { this.search = value; clearTimeout(this.wait); this.wait = window.setTimeout(() => void this.load(), 250); }
  private async toggle(id: string) {
    if (id in this.open) { const { [id]: _gone, ...rest } = this.open; this.open = rest; return; }
    this.open = { ...this.open, [id]: null };
    try { const found = await this.call<Receipt>("purchase", { purchase_id: id }); if (id in this.open) this.open = { ...this.open, [id]: found }; }
    catch (error) { const { [id]: _gone, ...rest } = this.open; this.open = rest; this.problem = this.why(error); }
  }
  private async choose(tab: typeof this.tab) {
    this.tab = tab; this.problem = ""; this.told = "";
    if (tab === "receipts" || !this.ah?.connected) return;
    this.busy = true;
    try { if (tab === "list") { this.shopping = await this.call<ListItem[]>("ah_list"); this.picked = new Set(this.shopping.filter(item => !item.checked).map(item => item.id)); this.target ||= this.lists[0]?.id || ""; } else this.bonus = await this.call("ah_bonus"); }
    catch (error) { this.problem = this.why(error); } finally { this.busy = false; }
  }
  private async copy() {
    this.busy = true; this.problem = "";
    try { const { added } = await this.call<{ added: number }>("ah_list_copy", { list_id: this.target, items: [...this.picked] }); this.told = this.s(`${added} on ${this.lists.find(list => list.id === this.target)?.name}.`, `${added} op ${this.lists.find(list => list.id === this.target)?.name} gezet.`); this.picked = new Set(); }
    catch (error) { this.problem = this.why(error); } finally { this.busy = false; }
  }
  private async renew() { this.busy = true; try { const ah = await this.call<AhState>("ah_sync"); this.ah = ah; if (!ah.started) this.told = this.s("Just read; there is nothing new yet.", "Net nog gelezen; er is nog niets nieuws."); } catch (error) { this.problem = this.why(error); } finally { this.busy = false; } }

  render() {
    if (!this.ah) return html`<p class=${this.problem ? "problem" : "muted"} role="status">${this.problem || this.s("Loading…", "Laden…")}</p>`;
    if (!this.ah.connected && !this.ah.count) return html`<section class="card center"><ha-icon icon="mdi:receipt-text-outline"></ha-icon><h3>${this.s("No receipts yet", "Nog geen bonnen")}</h3><p class="muted">${this.s("Connect Albert Heijn in Settings; then your receipts show up here by themselves.", "Koppel Albert Heijn bij Instellingen; dan komen je bonnen hier vanzelf.")}</p><button class="primary" @click=${() => this.dispatchEvent(new CustomEvent("settings"))}>${this.s("To Settings", "Naar Instellingen")}</button></section>`;
    const tabs: [typeof this.tab, string, string][] = [["receipts", "mdi:receipt-text-outline", this.s("Receipts", "Bonnen")], ["list", "mdi:format-list-checks", this.s("AH list", "AH-lijst")], ["bonus", "mdi:tag-outline", "Bonus"]];
    return html`<nav class="tabs" role="tablist" aria-label="Albert Heijn">${tabs.map(([id, icon, name]) => html`<button role="tab" aria-selected=${this.tab === id} class=${this.tab === id ? "active" : ""} @click=${() => void this.choose(id)}><ha-icon icon=${icon}></ha-icon>${name}</button>`)}</nav>
      ${this.problem ? html`<p class="problem" role="alert">${this.problem}</p>` : nothing}${this.told ? html`<p class="told" role="status">${this.told}</p>` : nothing}
      ${this.tab === "receipts" ? this.receipts() : this.tab === "list" ? this.shoppingList() : this.offers()}`;
  }

  private receipts() {
    const row = lastMonths(this.months, this.today), top = Math.max(...row.map(value => value.total), 1), chosen = this.months.find(value => value.month === this.month), long = (value: string) => this.day(`${value}-01`, { month: "long", year: "numeric" });
    const kinds = Object.entries(chosen?.kinds || {}), most = Math.max(...kinds.map(([, value]) => value), 1), before = this.months.filter(value => value.month < this.month && value.month >= row[0].month).slice(0, 6), mean = before.length ? before.reduce((sum, value) => sum + value.total, 0) / before.length : 0;
    return html`<div class="split"><section class="card"><div class="head"><h3>${long(this.month)}</h3><b class="total">${this.money(chosen?.total || 0)}</b></div>
        <p class="muted small">${[this.s(`${chosen?.count || 0} ${chosen?.count === 1 ? "receipt" : "receipts"}`, `${chosen?.count || 0} ${chosen?.count === 1 ? "bon" : "bonnen"}`), chosen?.saved ? this.s(`${this.money(chosen.saved)} bonus`, `${this.money(chosen.saved)} bonus`) : "", mean ? this.s(`usually ${this.money(mean)}`, `gemiddeld ${this.money(mean)}`) : ""].filter(Boolean).join(" · ")}</p>
        <div class="bars" role="group" aria-label=${this.s("Choose a month", "Kies een maand")}>${row.map(value => html`<button class=${value.month === this.month ? "active" : ""} aria-pressed=${value.month === this.month} aria-label=${`${long(value.month)}: ${this.money(value.total)}`} @click=${() => { this.month = value.month; this.search = ""; void this.load(); }}><span style=${`height:${Math.round(value.total / top * 100)}%`}></span><small>${this.day(`${value.month}-01`, { month: "short" }).replace(".", "")}</small></button>`)}</div>
        ${kinds.length ? html`<ul class="kinds">${kinds.map(([kind, value]) => html`<li><ha-icon icon=${(kindNames[kind] || kindNames.other)[0]} style=${`color:${(kindNames[kind] || kindNames.other)[3]}`}></ha-icon><div><span>${kindName(kind, this.s)}</span><i style=${`width:${Math.max(value / most * 100, 1.5)}%;background:${(kindNames[kind] || kindNames.other)[3]}`}></i></div><b>${this.money(value)}</b></li>`)}</ul>` : nothing}</section>
      <section class="card"><div class="head"><h3>${this.search.trim() ? this.s("Found", "Gevonden") : this.s("Receipts", "Bonnen")}</h3>${this.ah!.connected ? html`<button class="text" ?disabled=${this.busy || this.ah!.syncing} @click=${() => void this.renew()}><ha-icon icon="mdi:refresh"></ha-icon>${this.s("Read now", "Nu ophalen")}</button>` : nothing}</div>
        ${this.status()}
        <input type="search" .value=${this.search} placeholder=${this.s("Search in all receipts, such as coffee", "Zoek in alle bonnen, bijvoorbeeld koffie")} aria-label=${this.s("Search in all receipts", "Zoek in alle bonnen")} @input=${(e: Event) => this.find((e.target as HTMLInputElement).value)}>
        ${this.items?.length ? html`<ul class="list">${this.items.map(item => this.purchase(item))}</ul>${this.count > this.items.length ? html`<p class="muted small">${this.s(`The newest ${this.items.length} of ${this.count}.`, `De nieuwste ${this.items.length} van ${this.count}.`)}</p>` : nothing}` : html`<p class="muted">${this.search.trim() ? this.s("Nothing found.", "Niets gevonden.") : this.s("Nothing in this month.", "Niets in deze maand.")}</p>`}</section></div>`;
  }
  private purchase(item: Purchase) {
    const opened = item.id in this.open, receipt = this.open[item.id];
    return html`<li><button class="purchase" aria-expanded=${opened} @click=${() => void this.toggle(item.id)}><ha-icon icon=${item.kind === "online" ? "mdi:truck-outline" : "mdi:store-outline"}></ha-icon><span><b>${this.day(item.date, this.search.trim() ? { day: "numeric", month: "long", year: "numeric" } : undefined)}${item.kind === "store" && item.time ? ` · ${item.time}` : ""}</b><small class="muted">${[item.kind === "online" ? this.s("Online order", "Online bestelling") : item.place || item.shop, item.count ? item.count === 1 ? this.s("1 product", "1 product") : this.s(`${item.count} products`, `${item.count} producten`) : ""].filter(Boolean).join(" · ")}</small></span><b>${item.total === null ? "?" : this.money(item.total)}</b><ha-icon icon=${opened ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon></button>
      ${item.found && !opened ? html`<ul class="lines">${item.found.map(line => this.line(line))}</ul>` : nothing}
      ${opened ? receipt ? html`<div class="receipt"><ul class="lines">${receipt.lines.map((line, index) => this.line(line, item.id, index))}${receipt.discounts.map(value => html`<li class="minus"><span>${value.name}</span><b>−${this.money(value.amount)}</b></li>`)}</ul>
        ${!receipt.lines.length ? html`<p class="muted small">${this.s("Albert Heijn does not tell what was on it.", "Albert Heijn vertelt niet wat erop stond.")}</p>` : nothing}
        ${receipt.estimated ? html`<p class="muted small">${this.s("Of an online order only the total is exact; these are the prices in the shop, without bonus.", "Van een online bestelling klopt alleen het totaal precies; dit zijn de winkelprijzen, zonder bonus.")}</p>` : nothing}
        ${receipt.payments.length > 1 ? html`<p class="muted small">${receipt.payments.map(value => `${value.method.toLowerCase()} ${this.money(value.amount)}`).join(" · ")}</p>` : nothing}</div>` : html`<p class="status"><span class="spin"></span>${this.s("Loading…", "Laden…")}</p>` : nothing}</li>`;
  }
  private line(line: Line, purchase = "", index = 0) {
    const much = howMuch(line, this.money, this.number);
    return html`<li><span title=${line.receipt_name || ""}>${line.name}${line.size || much ? html`<small class="muted">${[much, line.size].filter(Boolean).join(" · ")}</small>` : nothing}${line.deposit ? html`<small class="muted">${this.s("deposit", "statiegeld")} ${this.money(line.deposit)}</small>` : nothing}</span>${purchase ? this.lineFor(purchase, index, line, this.people) : nothing}<b>${line.amount === undefined ? "" : this.money(line.amount)}</b></li>`;
  }

  private off() { return html`<p class="muted">${this.s("For this you have to be signed in at Albert Heijn, in Settings.", "Hiervoor moet je ingelogd zijn bij Albert Heijn, in Instellingen.")}</p>`; }
  private shoppingList() {
    if (!this.ah!.connected) return this.off(); if (!this.shopping) return this.busy ? html`<p class="status"><span class="spin"></span>${this.s("Loading…", "Laden…")}</p>` : nothing;
    const pick = (id: string, on: boolean) => { const next = new Set(this.picked); if (on) next.add(id); else next.delete(id); this.picked = next; };
    return html`<section class="card narrow"><h3>${this.s("Your list in the app of Albert Heijn", "Je lijst in de app van Albert Heijn")}</h3><p class="muted small">${this.s("Put them on a list of the family. The list at Albert Heijn stays as it is.", "Zet ze op een lijstje van het gezin. De lijst bij Albert Heijn blijft zoals hij is.")}</p>
      ${this.shopping.length ? html`<ul class="pick">${this.shopping.map(item => html`<li><label><input type="checkbox" .checked=${this.picked.has(item.id)} @change=${(e: Event) => pick(item.id, (e.target as HTMLInputElement).checked)}><span>${item.quantity > 1 ? `${item.quantity}× ` : ""}${item.name}<small class="muted">${[item.size, item.bonus, item.checked ? this.s("checked off", "afgevinkt") : ""].filter(Boolean).join(" · ")}</small></span>${item.price === null ? nothing : html`<b>${this.money(item.price)}</b>`}</label></li>`)}</ul>
        ${this.canAdd && this.lists.length ? html`<div class="row"><select aria-label=${this.s("List", "Lijstje")} @change=${(e: Event) => { this.target = (e.target as HTMLSelectElement).value; }}>${this.lists.map(list => html`<option value=${list.id} .selected=${live(list.id === this.target)}>${list.name}</option>`)}</select><button class="primary" ?disabled=${this.busy || !this.picked.size} @click=${() => void this.copy()}>${this.s(`Put ${this.picked.size} on this list`, `Zet ${this.picked.size} op dit lijstje`)}</button></div>` : nothing}` : html`<p class="muted">${this.s("The list is empty.", "De lijst is leeg.")}</p>`}</section>`;
  }
  private offers() {
    if (!this.ah!.connected) return this.off(); if (!this.bonus) return this.busy ? html`<p class="status"><span class="spin"></span>${this.s("Loading…", "Laden…")}</p>` : nothing;
    const part = (title: string, items: Bonus[], note: string) => html`<section class="card"><h3>${title}</h3><p class="muted small">${note}</p>${items.length ? html`<ul class="lines">${items.map(item => html`<li><span>${item.name}<small class="muted">${[item.discount, item.end ? this.s(`until ${this.day(item.end, { day: "numeric", month: "long" })}`, `t/m ${this.day(item.end, { day: "numeric", month: "long" })}`) : ""].filter(Boolean).join(" · ")}</small>${item.active === false ? html`<small class="todo">${this.s("Still to activate in the AH app", "Nog activeren in de AH-app")}</small>` : nothing}</span><b>${item.price === null ? "" : this.money(item.price)}${item.was !== null && item.was !== item.price ? html`<s>${this.money(item.was)}</s>` : nothing}</b></li>`)}</ul>` : html`<p class="muted">${this.s("Nothing this week.", "Niets deze week.")}</p>`}</section>`;
    return html`<div class="split">${part(this.s("Personal bonus", "Persoonlijke bonus"), this.bonus.personal, this.s("Only for your own bonus card.", "Alleen voor je eigen bonuskaart."))}${part(this.s("Bonus on what you buy", "Bonus op wat jullie kopen"), this.bonus.bought, this.s("Offers on products that you bought before.", "Aanbiedingen op producten die je eerder kocht."))}</div>`;
  }

  static styles = [Part.shared, css`
    :host { display:grid; gap:16px; } .card { display:grid; align-content:start; gap:12px; min-width:0; padding:20px; border:1px solid var(--line); border-radius:var(--radius,22px); background:var(--surface); box-shadow:var(--shadow); } .center { justify-items:center; text-align:center; padding:44px 20px; } .center ha-icon { --mdc-icon-size:40px; color:var(--orange); } .narrow { max-width:640px; }
    .tabs { display:flex; gap:4px; width:fit-content; max-width:100%; overflow-x:auto; padding:4px; border:1px solid var(--line); border-radius:999px; background:var(--surface); } .tabs button { border:0; background:transparent; color:var(--muted); white-space:nowrap; } .tabs .active { background:var(--orange-soft); color:var(--orange); }
    .split { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; align-items:start; } .head { display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:32px; } .head h3::first-letter { text-transform:uppercase; } .total { font-size:26px; letter-spacing:-.5px; } .told { font-weight:600; color:var(--green); }
    .bars { display:flex; align-items:stretch; gap:4px; height:132px; } .bars button { flex:1 1 0; min-width:0; max-width:64px; flex-direction:column; justify-content:flex-end; gap:5px; padding:4px 0; border:0; border-radius:10px; background:transparent; font-weight:500; } .bars span { width:min(70%,30px); min-height:3px; border-radius:6px 6px 2px 2px; background:color-mix(in srgb,var(--orange) 38%,var(--line)); } .bars small { font-size:11px; color:var(--muted); } .bars .active span { background:var(--orange); } .bars .active small { color:var(--text); font-weight:700; } .bars button:hover { background:var(--soft); }
    .kinds { display:grid; gap:10px; } .kinds li { display:flex; align-items:center; gap:11px; font-size:13.5px; } .kinds div { flex:1; min-width:0; display:grid; gap:4px; } .kinds i { height:6px; border-radius:3px; } .kinds b,.lines b,.purchase>b { font-variant-numeric:tabular-nums; white-space:nowrap; }
    .list>li { border-top:1px solid var(--line); } .list>li:first-child { border-top:0; } .purchase { width:100%; justify-content:flex-start; gap:12px; padding:10px 4px; border:0; border-radius:12px; background:transparent; text-align:left; } .purchase:hover { background:var(--soft); } .purchase>span { flex:1; min-width:0; display:grid; } .purchase small { font-weight:400; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .purchase ha-icon { color:var(--muted); }
    .receipt { display:grid; gap:8px; padding:2px 4px 14px 36px; } .lines { display:grid; gap:9px; font-size:13.5px; } .list>li>.lines { padding:0 4px 14px 36px; } .lines li { display:flex; justify-content:space-between; gap:14px; } .lines span { min-width:0; overflow-wrap:anywhere; } .lines small { display:block; font-size:12px; } .lines b { font-weight:600; text-align:right; } .lines s { display:block; font-weight:400; font-size:12px; color:var(--muted); } .minus { color:var(--green); } .todo { color:var(--orange); font-weight:600; }
    .pick label { display:flex; align-items:center; gap:12px; min-height:48px; padding:6px 0; border-top:1px solid var(--line); cursor:pointer; } .pick li:first-child label { border-top:0; } .pick input { width:20px; min-height:20px; height:20px; flex:none; accent-color:var(--orange); } .pick span { flex:1; min-width:0; } .pick small { display:block; } .row select { flex:1 1 160px; width:auto; }
    @media (max-width: 900px) { .split { grid-template-columns:minmax(0,1fr); } } @media (max-width: 480px) { .card { padding:16px; } .tabs { width:100%; } .tabs button { flex:1; padding:8px; } .receipt,.list>li>.lines { padding-left:4px; } }
  `];
}

/** Signing in at Albert Heijn, in the settings. */
export class FamilyOrganizerAhSetup extends Part {
  @state() private asking = false;
  @state() private leaving = false;

  protected async load() { try { this.ah = await this.call<AhState>("ah_state"); if (this.ah.connected && this.ah.problem !== "login" && !this.busy) this.asking = false; } catch (error) { this.problem = this.why(error); } }
  private async connect(event: SubmitEvent) {
    event.preventDefault(); const form = event.currentTarget as HTMLFormElement, code = String(new FormData(form).get("code") || "").trim(); if (!code) return;
    this.busy = true; this.problem = "";
    try { this.ah = await this.call<AhState>("ah_connect", { code }); this.asking = false; } catch (error) { this.problem = this.why(error); } finally { this.busy = false; form.reset(); }
  }
  private async disconnect(forget: boolean) { this.busy = true; this.problem = ""; try { this.ah = await this.call<AhState>("ah_disconnect", { forget }); this.leaving = false; } catch (error) { this.problem = this.why(error); } finally { this.busy = false; } }

  render() {
    const ah = this.ah, manage = !!ah?.login_url, count = ah?.count || 0;
    return html`<div class="stack"><p class="muted">${this.s("Reads your receipts, online orders, list and bonus. It only looks: it never orders or changes anything at Albert Heijn.", "Leest je kassabonnen, online bestellingen, lijst en bonus. Het kijkt alleen: het bestelt of verandert nooit iets bij Albert Heijn.")}</p>
      ${this.problem ? html`<p class="problem" role="alert">${this.problem}</p>` : nothing}
      ${ah ? html`${ah.connected ? html`<p class="ok"><ha-icon icon="mdi:check-circle"></ha-icon>${this.s("Connected", "Gekoppeld")}</p>` : nothing}${this.status()}
        ${count ? html`<p class="muted small">${this.s(`${count} receipts and orders since ${this.day(ah.since!, { day: "numeric", month: "long", year: "numeric" })}.`, `${count} bonnen en bestellingen sinds ${this.day(ah.since!, { day: "numeric", month: "long", year: "numeric" })}.`)}</p>` : nothing}
        <div class="row">${count || ah.connected ? html`<button @click=${() => this.dispatchEvent(new CustomEvent("purchases"))}>${this.s("See the receipts", "Bonnen bekijken")}</button>` : nothing}
          ${manage && !this.asking && (!ah.connected || ah.problem === "login") ? html`<button class="primary" @click=${() => { this.asking = true; this.problem = ""; }}>${ah.connected ? this.s("Sign in again", "Opnieuw inloggen") : this.s("Connect", "Koppelen")}</button>` : nothing}
          ${manage && ah.connected && !this.leaving ? html`<button class="text" @click=${() => { this.leaving = true; }}>${this.s("Disconnect", "Ontkoppelen")}</button>` : nothing}</div>
        ${this.leaving ? html`<div class="ask"><p>${this.s("The login is removed from Home Assistant. Do you want to keep the receipts?", "De login verdwijnt uit Home Assistant. Wil je de bonnen bewaren?")}</p><div class="row"><button ?disabled=${this.busy} @click=${() => void this.disconnect(false)}>${this.s("Keep the receipts", "Bonnen bewaren")}</button><button ?disabled=${this.busy} @click=${() => void this.disconnect(true)}>${this.s("Remove them too", "Ook verwijderen")}</button><button class="text" @click=${() => { this.leaving = false; }}>${this.s("Cancel", "Annuleren")}</button></div></div>` : nothing}
        ${this.asking && manage ? this.steps(ah.login_url!) : nothing}` : this.problem ? nothing : html`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>`}</div>`;
  }
  private steps(url: string) {
    return html`<form class="ask" @submit=${(e: SubmitEvent) => void this.connect(e)}><h4>${this.s("Sign in once, on a computer", "Eén keer inloggen, op een computer")}</h4><p class="muted small">${this.s("Your password only goes to Albert Heijn. This program gets a code.", "Je wachtwoord gaat alleen naar Albert Heijn. Dit programma krijgt een code.")}</p>
      <ol><li><a href=${url} target="_blank" rel="noopener noreferrer">${this.s("Open the login page of Albert Heijn", "Open de inlogpagina van Albert Heijn")}</a> ${this.s("and do not sign in yet.", "en log nog niet in.")}</li>
        <li>${this.s("Press F12 there, choose the tab Network and switch on Preserve log.", "Druk daar op F12, kies het tabblad Netwerk en zet Logboek behouden aan.")}</li>
        <li>${this.s("Sign in. The page then seems to hang; that is how it should be. With two-step sign-in the page sometimes crashes; then there is no code.", "Log in. Daarna lijkt de pagina te blijven hangen; dat hoort zo. Met inloggen in twee stappen crasht de pagina soms; dan komt er geen code.")}</li>
        <li>${this.s("Type code= in the filter of Network. Right-click the line login-exit?code=… and copy the URL.", "Typ code= in het filter van Netwerk. Klik met rechts op de regel login-exit?code=… en kopieer de URL.")}</li>
        <li>${this.s("Paste it here right away: the code only works for a short time.", "Plak hem hier meteen: de code werkt maar kort.")}</li></ol>
      <label>${this.s("Copied address or code", "Gekopieerd adres of code")}<input name="code" autocomplete="off" spellcheck="false" placeholder="appie://login-exit?code=…" required></label>
      <div class="row"><button class="primary" ?disabled=${this.busy}>${this.busy ? this.s("Connecting…", "Koppelen…") : this.s("Connect", "Koppelen")}</button><button type="button" class="text" @click=${() => { this.asking = false; this.problem = ""; }}>${this.s("Cancel", "Annuleren")}</button></div>
      <p class="muted small">${this.s("This is not an official connection. Albert Heijn can change or close it, and may not like it. The login is kept in Home Assistant, and so in its backups too.", "Dit is geen officiële koppeling. Albert Heijn kan hem veranderen of afsluiten, en kan er bezwaar tegen hebben. De login staat in Home Assistant, en dus ook in de back-ups daarvan.")}</p></form>`;
  }
  static styles = [Part.shared, css`
    .stack { display:grid; gap:12px; } .ok { display:flex; align-items:center; gap:8px; font-weight:650; color:var(--green); } .ask { display:grid; gap:12px; padding:16px; border:1px solid var(--line); border-radius:18px; background:var(--soft); } ol { display:grid; gap:8px; padding-left:20px; font-size:13.5px; } a { color:var(--orange); font-weight:650; } label { display:grid; gap:6px; font-size:13px; font-weight:600; }
  `];
}
customElements.get("family-organizer-purchases") || customElements.define("family-organizer-purchases", FamilyOrganizerPurchases);
customElements.get("family-organizer-ah-setup") || customElements.define("family-organizer-ah-setup", FamilyOrganizerAhSetup);
