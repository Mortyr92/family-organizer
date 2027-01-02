import { css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";
import { FAMILY, bankProblem, fill, financeProblem, splitNames, shiftMonth, spending, sums, toCents, typed, usual, type Access, type ActualState, type OwnView, type PersonYear, type BudgetGroup, type BudgetRow, type Finance, type Owners, type Transaction, type View } from "./finance";
import { Part } from "./purchases-page";
import { howMuch, type Receipt } from "./purchases";
import "./analysis-page";

type Tab = "overview" | "items" | "budget" | "people" | "receipts";
type Filters = { month: string; search: string; account: string; category: string };
const LIMIT = 100;
/** Nobody touched the page for this long: then the codes are asked again. */
const IDLE = 5 * 60_000;

/** What the page and the settings share about codes. */
class Coded extends Part {
  /** The code that is being set now. */
  @state() protected setting?: "page" | "own";
  protected why(error: unknown) { const { code, message } = (error || {}) as { code?: string; message?: string }; return financeProblem(code || "", this.s, code === "finance_wait" ? message : ""); }
  protected async setCode(which: "page" | "own", code: string | null) {
    this.busy = true; this.problem = "";
    try { await this.call("finance_code", { which, code }); this.setting = undefined; return true; } catch (error) { this.problem = this.why(error); return false; } finally { await this.load(); this.busy = false; }
  }
  private async submitCode(event: SubmitEvent, which: "page" | "own") {
    event.preventDefault(); const form = event.currentTarget as HTMLFormElement, values = new FormData(form), code = String(values.get("code") || "");
    if (code.length < 4) { this.problem = this.s("Use at least four characters.", "Gebruik minstens vier tekens."); return; }
    if (code !== values.get("again")) { this.problem = this.s("The two codes are not the same.", "De twee codes zijn niet hetzelfde."); return; }
    if (await this.setCode(which, code)) form.reset();
  }
  protected codeForm(which: "page" | "own") {
    return html`<form class="ask" @submit=${(e: SubmitEvent) => void this.submitCode(e, which)}>
      <label>${this.s("New PIN or password", "Nieuwe pincode of wachtwoord")}<input name="code" type="password" autocomplete="new-password" minlength="4" maxlength="64" required></label>
      <label>${this.s("Once more", "Nog een keer")}<input name="again" type="password" autocomplete="new-password" maxlength="64" required></label>
      <div class="row"><button class="primary" ?disabled=${this.busy}>${this.s("Save", "Opslaan")}</button><button type="button" class="text" @click=${() => { this.setting = undefined; this.problem = ""; }}>${this.s("Cancel", "Annuleren")}</button></div></form>`;
  }
}

/** Money of the household: what comes in and goes out, the transactions, the budget and the receipts. */
export class FamilyOrganizerFinance extends Coded {
  @property({ attribute: false }) lists: { id: string; name: string }[] = [];
  @property({ type: Boolean }) canAdd = false;
  /** The page with receipts opens here too, so it is behind the same lock. */
  @property() start: Tab = "overview";
  /** The page that compares months and years is behind the same locks, and has the same names on top. */
  @property({ type: Boolean }) analysis = false;
  @state() private tab: Tab = "overview";
  @state() private view: View = FAMILY;
  @state() private data?: Finance;
  @state() private month = "";
  @state() private filters: Filters = { month: "", search: "", account: "", category: "" };
  @state() private items?: Transaction[];
  @state() private loose: Transaction[] = [];
  @state() private count = 0;
  @state() private total = 0;
  @state() private shown = LIMIT;
  @state() private receipts: Record<string, Receipt | null> = {};
  /** The last one that was put in a category, to offer to remember it. */
  @state() private sorted?: { item: Transaction; category: string };
  /** The same for the last one that got a name, and the one that is being divided. */
  @state() private named?: { item: Transaction; person: string };
  @state() private dividing = "";
  @state() private byPerson?: PersonYear;
  @state() private year = "";
  @state() private managing = false;
  @state() private told = "";
  private wait = 0; private sequence = 0;

  constructor() { super(); this.about = ["finance", "purchases"]; }
  private touched = Date.now(); private idle = 0;
  private touch = () => { this.touched = Date.now(); };
  /** Also when a phone slept: then the time went on and the clock here did not. */
  private look = () => { if (this.coded && !this.data?.locked && Date.now() - this.touched > IDLE) void this.lock(); };
  private get coded() { const access = this.data?.access; return !!access && ((access.page_code && !access.admin) || access.views.some(view => view.mode === "code")); }
  /** Whether something is open now that a code can close. */
  private get closable() { const access = this.data?.access; return !!access && ((access.page_code && access.page_open && !access.admin) || access.views.some(view => view.mode === "code" && !view.refusal)); }
  private get person(): OwnView | undefined { return this.data?.access.views.find(view => view.id === this.view); }
  connectedCallback() {
    super.connectedCallback(); this.tab = this.start; this.touched = Date.now(); this.idle = window.setInterval(this.look, 15_000);
    for (const name of ["pointerdown", "keydown", "wheel", "touchmove"]) window.addEventListener(name, this.touch, { passive: true }); document.addEventListener("visibilitychange", this.look);
  }
  disconnectedCallback() {
    clearInterval(this.idle); for (const name of ["pointerdown", "keydown", "wheel", "touchmove"]) window.removeEventListener(name, this.touch); document.removeEventListener("visibilitychange", this.look);
    // Who leaves the page closes the door.
    if (this.coded) void this.call("finance_lock").catch(() => undefined);
    this.data = undefined; this.items = undefined; this.loose = []; this.receipts = {}; this.byPerson = undefined; this.view = FAMILY; super.disconnectedCallback();
  }
  private async lock() { this.items = undefined; this.loose = []; this.receipts = {}; this.sorted = undefined; this.setting = undefined; this.byPerson = undefined; this.named = undefined; this.data = undefined; try { await this.call("finance_lock"); } catch { /* The server closes it by itself as well. */ } await this.load(); }
  private async unlock(event: SubmitEvent) {
    event.preventDefault(); const form = event.currentTarget as HTMLFormElement, code = String(new FormData(form).get("code") || ""); if (!code) return;
    this.busy = true; this.problem = ""; form.reset();
    try { await this.call("finance_unlock", { code, view: this.view }); this.touch(); await this.load(); } catch (error) { this.problem = this.why(error); } finally { this.busy = false; }
    await this.updateComplete; (this.renderRoot.querySelector("form.lock input") as HTMLElement | null)?.focus();
  }
  private show(view: View) { if (view === this.view) return; this.view = view; this.choose("overview"); this.setting = undefined; this.managing = false; this.data = this.data && { ...this.data, month: undefined, locked: undefined }; this.items = undefined; this.receipts = {}; this.filters = { month: "", search: "", account: "", category: "" }; void this.load(); }
  private get edits() { return !!this.data?.edit; }
  private cents = (value: number, whole = false) => new Intl.NumberFormat(this.language, { style: "currency", currency: "EUR", ...(whole ? { maximumFractionDigits: 0 } : {}) }).format(value / 100);
  private get today() { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`; }
  private long = (month: string) => this.day(`${month}-01`, { month: "long", year: "numeric" });
  protected updated(changed: PropertyValues) { super.updated(changed); if (changed.has("analysis") && changed.get("analysis") !== undefined) { this.choose("overview"); void this.load(); } if (changed.has("tab") && changed.get("tab") !== undefined) (this.renderRoot.querySelector(".tabs .active") as HTMLElement | null)?.scrollIntoView({ block: "nearest", inline: "nearest" }); }

  protected async load() {
    const sequence = ++this.sequence;
    try {
      const data = await this.call<Finance>("finance", { view: this.view, ...(this.month ? { month: this.month } : {}) });
      const [found, loose, byPerson] = data.state.ready && !data.locked && !this.analysis ? await Promise.all([
        this.call<{ items: Transaction[]; count: number; total: number }>("finance_items", { ...this.filters, view: this.view, search: this.filters.search.trim(), limit: this.shown }),
        this.call<{ items: Transaction[] }>("finance_items", { view: this.view, category: "none", limit: 5 }),
        this.tab === "people" ? this.call<PersonYear>("finance_people", this.year ? { year: this.year } : {}) : undefined,
      ]) : [undefined, undefined, undefined];
      if (sequence !== this.sequence) return;
      // The last account of this person went to somebody else: then there is only the page of the household.
      if (this.view !== FAMILY && !data.access.views.some(view => view.id === this.view)) { this.view = FAMILY; void this.load(); return; }
      if (byPerson) this.byPerson = byPerson;
      this.data = data; this.month = data.month?.month || this.month; this.items = found?.items; this.count = found?.count || 0; this.total = found?.total || 0; this.loose = loose?.items || [];
    } catch (error) { if (sequence === this.sequence) this.problem = this.why(error); }
  }
  /** Do something in Actual, say it when it does not work, and show how it is now. */
  private async change(type: string, values: Record<string, unknown>) {
    this.busy = true; this.problem = ""; this.told = "";
    try { return await this.call<{ changed?: number } | undefined>(type, values) || {}; }
    catch (error) { this.problem = this.why(error); return undefined; }
    finally { await this.load(); this.busy = false; }
  }
  private choose(tab: Tab) { this.tab = tab; this.problem = ""; this.told = ""; this.sorted = undefined; this.named = undefined; this.dividing = ""; if (tab === "people") void this.load(); }
  private go(month: string) { this.month = month; this.told = ""; void this.load(); }
  private filter(values: Partial<Filters>, later = false) {
    this.filters = { ...this.filters, ...values }; this.shown = LIMIT; this.sorted = undefined; this.named = undefined; this.dividing = ""; clearTimeout(this.wait);
    if (later) this.wait = window.setTimeout(() => void this.load(), 250); else void this.load();
  }
  private open(filters: Partial<Filters>) { this.choose("items"); this.filter({ month: "", search: "", account: "", category: "", ...filters }); }
  private async renew() { this.busy = true; this.problem = ""; try { await this.call("actual_sync"); } catch (error) { this.problem = this.why(error); } finally { await this.load(); this.busy = false; } }
  private async askBank() {
    this.problem = ""; this.told = "";
    try { const found = await this.call<ActualState>("actual_bank"); if (this.data) this.data = { ...this.data, state: found }; if (!found.started) this.told = this.s("The bank was asked just now. Wait a few minutes.", "De bank is net nog gevraagd. Wacht een paar minuten."); } catch (error) { this.problem = this.why(error); }
  }

  render() {
    const tabs: [Tab, string, string][] = [["overview", "mdi:chart-bar", this.s("Overview", "Overzicht")], ["items", "mdi:format-list-bulleted", this.s("Transactions", "Transacties")], ["budget", "mdi:wallet-outline", "Budget"], ["people", "mdi:account-multiple-outline", this.s("Per person", "Per persoon")], ["receipts", "mdi:receipt-text-outline", this.s("Receipts", "Bonnen")]];
    const data = this.data, access = data?.access, person = this.person, family = this.view === FAMILY;
    if (data?.locked === "finance_locked") return this.door(access!.page_digits, this.s("This page is locked", "Deze pagina is beveiligd"), access!.views.some(view => view.mine && view.mode === "code") ? this.s("Give the code of the page, or your own.", "Geef de code van de pagina, of die van jezelf.") : this.s("Give the code to see it.", "Geef de code om hem te bekijken."));
    const icon = (view: OwnView) => view.refusal === "finance_private" ? "mdi:account-lock-outline" : view.mode === "code" ? view.refusal ? "mdi:lock-outline" : "mdi:lock-open-variant-outline" : "mdi:account";
    const button = (id: string, symbol: string, name: string) => html`<button class=${this.view === id ? "active" : ""} aria-pressed=${this.view === id} @click=${() => this.show(id)}><ha-icon icon=${symbol}></ha-icon>${name}</button>`;
    return html`${access?.views.length || this.closable ? html`<div class="row top">${access!.views.length ? html`<div class="views" role="group" aria-label=${this.s("Whose accounts", "Van wie")}>${button(FAMILY, "mdi:account-group", this.s("Together", "Gezamenlijk"))}${access!.views.map(view => button(view.id, icon(view), view.name))}</div>` : nothing}${this.closable ? html`<button class="text lock-now" @click=${() => void this.lock()}><ha-icon icon="mdi:lock-outline"></ha-icon>${this.s("Lock", "Vergrendelen")}</button>` : nothing}</div>` : nothing}
      ${data?.locked === "finance_own_locked" && person ? this.door(person.digits, person.mine ? this.s("Your own accounts", "Je eigen rekeningen") : this.s(`Accounts of ${person.name}`, `Rekeningen van ${person.name}`), this.s("Give the code to open them.", "Geef de code om ze te openen."))
        : data?.locked && person ? html`<section class="card center"><ha-icon icon="mdi:account-lock-outline"></ha-icon><h3>${this.s(`Accounts of ${person.name}`, `Rekeningen van ${person.name}`)}</h3><p class="muted">${this.s(`Only ${person.name} can open these, with the own Home Assistant account.`, `Alleen ${person.name} kan deze openen, met het eigen Home Assistant-account.`)}</p></section>`
        : this.analysis ? this.money_() : html`<nav class="tabs" role="tablist" aria-label=${this.s("Finance", "Financiën")}>${tabs.filter(([id]) => family || (id !== "people" && id !== "receipts")).map(([id, symbol, name]) => html`<button role="tab" aria-selected=${this.tab === id} class=${this.tab === id ? "active" : ""} @click=${() => this.choose(id)}><ha-icon icon=${symbol}></ha-icon><span>${name}</span></button>`)}</nav>
      ${this.problem ? html`<p class="problem" role="alert">${this.problem}</p>` : nothing}${this.told ? html`<p class="told" role="status">${this.told}</p>` : nothing}
      ${this.tab === "receipts" ? !data ? html`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>` : html`<family-organizer-purchases .hass=${this.hass} .language=${this.language} .lists=${this.lists} .canAdd=${this.canAdd} .people=${this.edits ? data.people || [] : []} @settings=${this.settings}></family-organizer-purchases>` : this.money_()}`}`;
  }
  private door(digits: boolean, title: string, text: string) {
    return html`<section class="card center"><ha-icon icon="mdi:lock-outline"></ha-icon><h3>${title}</h3><p class="muted">${text}</p>${this.problem ? html`<p class="problem" role="alert">${this.problem}</p>` : nothing}<form class="lock" @submit=${(e: SubmitEvent) => void this.unlock(e)}><input name="code" type="password" inputmode=${digits ? "numeric" : "text"} autocomplete="off" maxlength="64" aria-label=${this.s("PIN or password", "Pincode of wachtwoord")} autofocus required><button class="primary" ?disabled=${this.busy}>${this.s("Open", "Openen")}</button></form></section>`;
  }
  private settings = () => this.dispatchEvent(new CustomEvent("settings"));
  private money_() {
    const data = this.data, state = data?.state;
    if (!data || !state) return this.problem ? nothing : html`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>`;
    if (!state.connected) return html`<section class="card center"><ha-icon icon="mdi:wallet-outline"></ha-icon><h3>${this.s("Your money in one place", "Jullie geld op één plek")}</h3><p class="muted">${state.edit ? this.s("Connect Actual Budget in Settings. Then you see here what comes in, what goes out and what is left.", "Koppel Actual Budget bij Instellingen. Dan zie je hier wat er binnenkomt, wat eruit gaat en wat er over is.") : this.s("A parent can connect Actual Budget in Settings.", "Een ouder kan Actual Budget koppelen bij Instellingen.")}</p>${state.edit ? html`<button class="primary" @click=${this.settings}>${this.s("To Settings", "Naar Instellingen")}</button>` : nothing}</section>`;
    const warning = state.problem ? html`<div class="warning" role="alert"><ha-icon icon="mdi:alert-outline"></ha-icon><p>${state.problem === "actual_login" ? this.s("Actual asks to sign in again.", "Actual vraagt om opnieuw in te loggen.") : financeProblem(state.problem, this.s)}${state.ready ? ` ${this.s("What you see is from the last time that it worked.", "Je ziet de stand van de laatste keer dat het lukte.")}` : ""}</p>${state.edit ? html`<button @click=${this.settings}>${this.s("To Settings", "Naar Instellingen")}</button>` : nothing}</div>` : nothing;
    if (!data.month) return html`${warning}${state.problem ? nothing : html`<p class="status" role="status"><span class="spin"></span>${this.s("Reading the budget in Actual…", "Budget uit Actual lezen…")}</p>`}`;
    if (this.analysis) return html`${warning}<family-organizer-analysis .hass=${this.hass} .language=${this.language} .view=${this.view} .others=${this.view === FAMILY && data.access.views.length > 0}></family-organizer-analysis>`;
    return html`${warning}${this.tab === "overview" ? this.overview(data) : this.tab === "items" ? this.transactions(data) : this.tab === "people" ? this.perPerson(data) : this.budget(data)}`;
  }

  // ---- Overview
  private monthSwitch(data: Finance) {
    const first = data.months![0].month, month = data.month!.month, last = this.tab === "budget" ? shiftMonth(this.today, 12) : this.today;
    return html`<div class="head month"><button class="round" aria-label=${this.s("Previous month", "Vorige maand")} ?disabled=${month <= first} @click=${() => this.go(shiftMonth(month, -1))}><ha-icon icon="mdi:chevron-left"></ha-icon></button><h3 aria-live="polite">${this.long(month)}</h3><button class="round" aria-label=${this.s("Next month", "Volgende maand")} ?disabled=${month >= last} @click=${() => this.go(shiftMonth(month, 1))}><ha-icon icon="mdi:chevron-right"></ha-icon></button></div>`;
  }
  private overview(data: Finance) {
    const months = data.months!, sheet = data.month!, row = months.slice(-12), flow = months.find(value => value.month === sheet.month) || { month: sheet.month, in: 0, out: 0 };
    const top = Math.max(...row.flatMap(value => [value.in, value.out]), 1), net = flow.in - flow.out, mean = usual(months, sheet.month), went = spending(sheet), most = Math.max(...went.map(value => Math.max(value.total, value.budget)), 1);
    const on = data.accounts!.filter(item => !item.off_budget), off = data.accounts!.filter(item => item.off_budget), sum = (items: typeof on) => items.reduce((all, item) => all + item.balance, 0);
    const height = (value: number) => `height:${Math.max(value / top * 100, 0)}%`;
    return html`${data.access.nobody ? html`<div class="warning note" role="status"><ha-icon icon="mdi:account-question-outline"></ha-icon><p>${data.access.nobody === 1 ? this.s("One account is not shown yet, because nobody said whose it is.", "Eén rekening wordt nog niet getoond, omdat nog niet gekozen is van wie die is.") : this.s(`${data.access.nobody} accounts are not shown yet, because nobody said whose they are.`, `${data.access.nobody} rekeningen worden nog niet getoond, omdat nog niet gekozen is van wie ze zijn.`)}</p><button @click=${this.settings}>${this.s("Choose", "Kiezen")}</button></div>` : nothing}
      <div class="split"><section class="card">${this.monthSwitch(data)}
        <dl class="flow"><div><dt><i class="in"></i>${this.s("In", "Erin")}</dt><dd>${this.cents(flow.in)}</dd></div><div><dt><i class="out"></i>${this.s("Out", "Eruit")}</dt><dd>${this.cents(flow.out)}</dd></div><div class="net"><dt>${net < 0 ? this.s("Short", "Tekort") : this.s("Left over", "Over")}</dt><dd class=${net < 0 ? "minus" : "plus"}>${this.cents(Math.abs(net))}</dd></div></dl>
        ${mean === undefined ? nothing : html`<p class="muted small">${this.s(`Usually ${this.cents(mean, true)} goes out in a month.`, `Gemiddeld gaat er ${this.cents(mean, true)} per maand uit.`)}</p>`}
        ${row.length > 1 ? html`<div class="bars" role="group" aria-label=${this.s("Choose a month", "Kies een maand")}>${row.map(value => html`<button class=${value.month === sheet.month ? "active" : ""} aria-pressed=${value.month === sheet.month} title=${`${this.long(value.month)}: ${this.s("in", "erin")} ${this.cents(value.in)}, ${this.s("out", "eruit")} ${this.cents(value.out)}`} aria-label=${`${this.long(value.month)}: ${this.s("in", "erin")} ${this.cents(value.in)}, ${this.s("out", "eruit")} ${this.cents(value.out)}`} @click=${() => this.go(value.month)}><span class="pair"><i class="in" style=${height(value.in)}></i><i class="out" style=${height(value.out)}></i></span><small>${this.day(`${value.month}-01`, { month: "short" }).replace(".", "")}</small></button>`)}</div>` : nothing}</section>
      <section class="card"><div class="head"><h3>${this.view !== FAMILY ? this.s(`Accounts of ${this.person?.name}`, `Rekeningen van ${this.person?.name}`) : data.access.views.length ? this.s("Joint accounts", "Gezamenlijke rekeningen") : this.s("Accounts", "Rekeningen")}</h3><b class="total">${this.cents(sum(on))}</b></div>
        <ul class="accounts">${on.map(item => html`<li><button @click=${() => this.open({ account: item.id })}><ha-icon icon=${item.bank ? "mdi:bank-outline" : "mdi:wallet-outline"}></ha-icon><span>${item.name}</span><b class=${item.balance < 0 ? "minus" : ""}>${this.cents(item.balance)}</b></button></li>`)}</ul>
        ${off.length ? html`<h4>${this.s("Outside the budget", "Buiten het budget")}</h4><ul class="accounts">${off.map(item => html`<li><button @click=${() => this.open({ account: item.id })}><ha-icon icon="mdi:chart-line"></ha-icon><span>${item.name}</span><b class=${item.balance < 0 ? "minus" : ""}>${this.cents(item.balance)}</b></button></li>`)}</ul>` : nothing}
        ${this.bank(data.state)}</section>
      ${data.unsorted ? html`<section class="card wide"><div class="head"><h3>${this.s("Still to sort", "Nog indelen")}<span class="badge">${data.unsorted}</span></h3>${data.unsorted > this.loose.length ? html`<button class="text" @click=${() => this.open({ category: "none" })}>${this.s("See all", "Alles bekijken")}</button>` : nothing}</div><p class="muted small">${this.edits ? this.s("Choose where it belongs. Then the overview and the budget are right.", "Kies waar het bij hoort. Dan kloppen het overzicht en het budget.") : this.s("These have no category yet.", "Deze hebben nog geen categorie.")}</p>${this.remember()}<ul class="items">${repeat(this.loose, item => item.id, item => this.item(item, data))}</ul></section>` : this.sorted || this.named ? html`<section class="card wide">${this.remember()}</section>` : nothing}
      <section class="card wide"><div class="head"><h3>${this.s("Where it went", "Waar het heen ging")}</h3><button class="text" @click=${() => this.choose("budget")}>${this.s("To the budget", "Naar het budget")}</button></div>
        ${went.length || sheet.unsorted.out || sheet.moved.out ? html`<ul class="kinds">${went.map(value => html`<li><button @click=${() => this.open({ month: sheet.month, category: value.id })}><span class="name">${value.name}<small class="muted">${value.group}</small></span><b>${this.cents(value.total)}</b><span class="track"><i class=${value.budget && value.left < 0 ? "over" : ""} style=${`width:${Math.max(value.total / most * 100, 1)}%`}></i>${value.budget > 0 ? html`<em style=${`left:${value.budget / most * 100}%`} title=${this.s(`Planned: ${this.cents(value.budget)}`, `Gepland: ${this.cents(value.budget)}`)}></em>` : nothing}</span></button></li>`)}
          ${sheet.unsorted.out ? html`<li><button @click=${() => this.open({ month: sheet.month, category: "none" })}><span class="name">${this.s("Not sorted yet", "Nog niet ingedeeld")}</span><b>${this.cents(sheet.unsorted.out)}</b><span class="track"><i class="none" style=${`width:${Math.min(Math.max(sheet.unsorted.out / most * 100, 1), 100)}%`}></i></span></button></li>` : nothing}
          ${sheet.moved.out ? html`<li><button @click=${() => this.open({ month: sheet.month })}><span class="name">${this.view !== FAMILY ? this.s("To other accounts at home", "Naar andere rekeningen thuis") : this.s("To accounts of one person", "Naar rekeningen van één persoon")}</span><b>${this.cents(sheet.moved.out)}</b><span class="track"><i class="none" style=${`width:${Math.min(Math.max(sheet.moved.out / most * 100, 1), 100)}%`}></i></span></button></li>` : nothing}</ul>${went.some(value => value.budget > 0) ? html`<p class="muted small legend"><em></em>${this.s("The line is what was planned.", "Het streepje is wat er gepland was.")}</p>` : nothing}` : html`<p class="muted">${this.s("Nothing went out in this month yet.", "In deze maand is er nog niets uitgegaan.")}</p>`}</section>${this.person?.mine ? this.security(this.person) : nothing}</div>`;
  }
  /** Who can open the own accounts: that is up to the owner. */
  private security(own: OwnView) {
    const choice = (mode: OwnView["mode"], icon: string, name: string, text: string, pick: () => void) => html`<button role="radio" aria-checked=${own.mode === mode} class=${own.mode === mode ? "active" : ""} ?disabled=${this.busy} @click=${pick}><ha-icon icon=${icon}></ha-icon><span><b>${name}</b><small class="muted">${text}</small></span></button>`;
    const share = async (on: boolean) => { if (own.mode === "code" && !await this.setCode("own", null)) return; await this.change("finance_share", { on }); };
    return html`<section class="card wide"><h3>${this.s("Who can open this?", "Wie kan dit openen?")}</h3><div class="choices" role="radiogroup" aria-label=${this.s("Who can open this?", "Wie kan dit openen?")}>
        ${choice("me", "mdi:account-lock-outline", this.s("Only me", "Alleen ik"), this.s("Without a code, on your own Home Assistant account.", "Zonder code, op je eigen Home Assistant-account."), () => { this.setting = undefined; if (own.mode !== "me") void share(false); })}
        ${choice("code", "mdi:lock-outline", this.s("With a code", "Met een code"), this.s("You too. It is asked again when you leave the page, or do nothing for five minutes.", "Ook jij. Hij wordt opnieuw gevraagd als je de pagina verlaat of vijf minuten niets doet."), () => { this.setting = "own"; this.problem = ""; })}
        ${choice("open", "mdi:account-group-outline", this.s("Everybody", "Iedereen"), this.s("Everybody who may see Finance can look, but not change anything.", "Iedereen die Financiën mag zien kan kijken, maar niets wijzigen."), () => { this.setting = undefined; if (own.mode !== "open") void share(true); })}</div>
      ${this.setting === "own" ? this.codeForm("own") : nothing}</section>`;
  }
  private bank(state: ActualState) {
    const moment = (value: string) => new Date(value).toLocaleString(this.language, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }), bank = state.bank;
    return html`${bank.problems.map(item => html`<p class="problem small">${bankProblem(item, this.s)}</p>`)}
      <div class="row foot"><p class="muted small">${bank.busy ? html`<span class="status"><span class="spin"></span>${this.s("Asking the bank…", "Bij de bank ophalen…")}</span>` : [state.last ? this.s(`Read from Actual on ${moment(state.last)}`, `Uit Actual gelezen op ${moment(state.last)}`) : "", bank.last ? this.s(`asked the bank on ${moment(bank.last)}`, `bij de bank opgehaald op ${moment(bank.last)}`) : ""].filter(Boolean).join(", ")}</p>
        ${bank.possible && state.edit ? html`<button ?disabled=${bank.busy} @click=${() => void this.askBank()}><ha-icon icon="mdi:bank-transfer-in"></ha-icon>${this.s("Ask the bank", "Ophalen bij de bank")}</button>` : nothing}
        <button class="text" ?disabled=${this.busy} @click=${() => void this.renew()}><ha-icon icon="mdi:refresh"></ha-icon>${this.s("Renew", "Vernieuwen")}</button>
        ${state.address ? html`<a class="text" href=${state.address} target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:open-in-new"></ha-icon>${this.s("Open Actual", "Actual openen")}</a>` : nothing}</div>`;
  }

  // ---- Transactions
  private options(data: Finance, chosen: string | null, known?: string | null) {
    // One of somebody else, from before the categories were divided.
    const other = chosen && known && !data.categories!.some(group => group.categories.some(item => item.id === chosen));
    return html`${other ? html`<option value=${chosen} selected>${known}</option>` : nothing}${this.choices(data, chosen)}`;
  }
  private choices(data: Finance, chosen: string | null) {
    return data.categories!.map(group => html`<optgroup label=${group.name}>${group.categories.map(item => html`<option value=${item.id} .selected=${live(item.id === chosen)}>${item.name}</option>`)}</optgroup>`);
  }
  private name(data: Finance, id: string | null) {
    return id ? data.categories!.flatMap(group => group.categories).find(item => item.id === id)?.name || data.month!.groups.flatMap(group => group.categories).find(item => item.id === id)?.name || "" : "";
  }
  private transactions(data: Finance) {
    const months = [...data.months!].reverse(), { month, search, account, category } = this.filters, chosen = (e: Event) => (e.target as HTMLSelectElement).value, filtered = month || search.trim() || account || category;
    return html`<section class="card"><div class="filters"><input type="search" .value=${search} placeholder=${this.s("Search, such as Shell or 12,50", "Zoek, bijvoorbeeld Shell of 12,50")} aria-label=${this.s("Search in all transactions", "Zoek in alle transacties")} @input=${(e: Event) => this.filter({ search: (e.target as HTMLInputElement).value }, true)}>
        <select aria-label=${this.s("Month", "Maand")} .value=${month} @change=${(e: Event) => this.filter({ month: chosen(e) })}><option value="" .selected=${live(!month)}>${this.s("All months", "Alle maanden")}</option>${months.map(value => html`<option value=${value.month} .selected=${live(value.month === month)}>${this.long(value.month)}</option>`)}</select>
        <select aria-label=${this.s("Account", "Rekening")} .value=${account} @change=${(e: Event) => this.filter({ account: chosen(e) })}><option value="" .selected=${live(!account)}>${this.s("All accounts", "Alle rekeningen")}</option>${data.accounts!.map(item => html`<option value=${item.id} .selected=${live(item.id === account)}>${item.name}</option>`)}</select>
        <select aria-label=${this.s("Category", "Categorie")} .value=${category} @change=${(e: Event) => this.filter({ category: chosen(e) })}><option value="" .selected=${live(!category)}>${this.s("All categories", "Alle categorieën")}</option><option value="none" .selected=${live(category === "none")}>${this.s("Still to sort", "Nog indelen")}</option>${this.options(data, category)}</select></div>
      <div class="head"><p class="muted small" role="status">${this.s(`${this.count} ${this.count === 1 ? "transaction" : "transactions"}`, `${this.count} ${this.count === 1 ? "transactie" : "transacties"}`)}${filtered && this.count ? html` · ${this.s("together", "samen")} <b>${this.cents(this.total)}</b>` : nothing}</p>${filtered ? html`<button class="text" @click=${() => this.filter({ month: "", search: "", account: "", category: "" })}>${this.s("Show everything", "Alles tonen")}</button>` : nothing}</div>
      ${this.remember()}
      ${this.items?.length ? html`<ul class="items">${repeat(this.items, item => item.id, (item, index) => html`${item.date !== this.items![index - 1]?.date ? html`<li class="date">${this.day(item.date, { weekday: "long", day: "numeric", month: "long", ...(item.date.slice(0, 4) === this.today.slice(0, 4) ? {} : { year: "numeric" }) })}</li>` : nothing}${this.item(item, data, true)}`)}</ul>${this.count > this.items.length ? html`<button @click=${() => { this.shown += LIMIT; void this.load(); }} ?disabled=${this.shown >= 500}>${this.shown >= 500 ? this.s("Search to see older ones", "Zoek om oudere te zien") : this.s("Show more", "Meer tonen")}</button>` : nothing}` : html`<p class="muted">${this.s("Nothing found.", "Niets gevonden.")}</p>`}</section>`;
  }
  private item(item: Transaction, data: Finance, dated = false) {
    const account = data.accounts!.find(value => value.id === item.account)?.name, opened = item.id in this.receipts, receipt = this.receipts[item.id];
    const about = [dated ? "" : this.day(item.date, { day: "numeric", month: "short" }), account, item.transfer ? this.s("between accounts", "tussen rekeningen") : item.start ? this.s("balance at the start", "beginsaldo") : item.notes, item.cleared ? "" : this.s("not final yet", "nog niet definitief")].filter(Boolean).join(" · ");
    return html`<li class="item"><span class="who"><b>${item.payee || this.s("Unknown", "Onbekend")}</b><small class="muted" title=${about}>${about}</small></span><b class=${`amount ${item.amount > 0 ? "plus" : ""}`}>${item.amount > 0 ? "+" : ""}${this.cents(item.amount)}</b>
      <span class="sort">${item.receipt ? html`<button class="text receipt-button" aria-expanded=${opened} @click=${() => void this.receipt(item)}><ha-icon icon="mdi:receipt-text-outline"></ha-icon>${this.s("Receipt", "Bon")}</button>` : nothing}
        ${item.sortable && this.edits ? html`<select class=${item.category ? "" : "empty"} aria-label=${this.s(`Category of ${item.payee}`, `Categorie van ${item.payee}`)} ?disabled=${this.busy} @change=${(e: Event) => void this.sort(item, (e.target as HTMLSelectElement).value)}><option value="" .selected=${live(!item.category)}>${this.s("Choose a category", "Kies een categorie")}</option>${this.options(data, item.category, item.category_name)}</select>` : item.category ? html`<span class="chip">${item.category_name}</span>` : nothing}${this.forWhom(item, data)}</span>
      ${this.dividing === item.id ? this.divide(item, data) : nothing}
      ${opened ? receipt ? html`<ul class="lines">${receipt.lines.map((line, index) => html`<li><span>${line.name}${howMuch(line, this.money, this.number) ? html`<small class="muted">${howMuch(line, this.money, this.number)}</small>` : nothing}</span>${this.lineFor(receipt.id, index, line, this.edits ? data.people || [] : [])}<b>${line.amount === undefined ? "" : this.money(line.amount)}</b></li>`)}${receipt.discounts.map(value => html`<li class="plus"><span>${value.name}</span><b>−${this.money(value.amount)}</b></li>`)}</ul>` : html`<p class="status lines"><span class="spin"></span>${this.s("Loading…", "Laden…")}</p>` : nothing}</li>`;
  }
  private async receipt(item: Transaction) {
    if (item.id in this.receipts) { const { [item.id]: _gone, ...rest } = this.receipts; this.receipts = rest; return; }
    this.receipts = { ...this.receipts, [item.id]: null };
    try { const found = await this.call<Receipt>("purchase", { purchase_id: item.receipt }); this.receipts = { ...this.receipts, [item.id]: found }; }
    catch (error) { const { [item.id]: _gone, ...rest } = this.receipts; this.receipts = rest; this.problem = this.why(error); }
  }
  protected async lineChanged(purchase: string) { const found = await this.call<Receipt>("purchase", { purchase_id: purchase }); this.receipts = Object.fromEntries(Object.entries(this.receipts).map(([id, receipt]) => [id, receipt?.id === purchase ? found : receipt])); }
  /** For whom the household paid this. */
  private forWhom(item: Transaction, data: Finance) {
    const people = data.people || [], mark = item.for; if (!mark || !people.length) return nothing;
    const who = (id: string) => people.find(person => person.id === id)?.name || "", divided = mark.parts.length ? mark.parts.map(part => `${who(part.person)} ${this.cents(part.amount)}`).join(", ") : "";
    if (!this.edits) return mark.person || divided ? html`<span class="chip">${divided || who(mark.person!)}</span>` : nothing;
    return html`<select class=${`for ${mark.person || divided ? "named" : ""}`} title=${divided} aria-label=${this.s(`For whom was ${item.payee}`, `Voor wie was ${item.payee}`)} ?disabled=${this.busy} @change=${(e: Event) => { const field = e.target as HTMLSelectElement; if (field.value === "divide") { this.dividing = item.id; this.named = undefined; field.value = mark.person || (divided ? "divided" : ""); } else void this.setPerson(item, field.value); }}><option value="" .selected=${live(!mark.person && !divided)}>${this.s("For whom?", "Voor wie?")}</option>${divided ? html`<option value="divided" selected disabled>${this.s("Divided", "Verdeeld")}</option>` : nothing}${people.map(person => html`<option value=${person.id} .selected=${live(person.id === mark.person)}>${person.name}</option>`)}<option value="divide">${this.s("Divide…", "Verdelen…")}</option></select>`;
  }
  private async setPerson(item: Transaction, person: string) {
    this.named = undefined; this.sorted = undefined; this.dividing = "";
    if (await this.change("finance_for", { transaction_id: item.id, person: person || null }) && person && item.learns) this.named = { item, person };
  }
  private divide(item: Transaction, data: Finance) {
    const before = new Map((item.for?.parts || []).map(part => [part.person, part.amount]));
    return html`<form class="divide" @submit=${(e: SubmitEvent) => void this.saveParts(e, item, data)}><p class="muted small">${this.s(`How much of ${this.cents(-item.amount)} was for whom? What is left is for the whole family.`, `Hoeveel van ${this.cents(-item.amount)} was voor wie? Wat overblijft is voor het hele gezin.`)}</p>
      <div class="parts">${data.people!.map(person => html`<label>${person.name}<input name=${person.id} inputmode="decimal" autocomplete="off" .defaultValue=${before.has(person.id) ? typed(before.get(person.id)!, this.language) : ""} placeholder="0"></label>`)}</div>
      <div class="row"><button class="primary" ?disabled=${this.busy}>${this.s("Save", "Opslaan")}</button><button type="button" class="text" @click=${() => { this.dividing = ""; }}>${this.s("Cancel", "Annuleren")}</button></div></form>`;
  }
  private async saveParts(event: SubmitEvent, item: Transaction, data: Finance) {
    event.preventDefault(); const values = new FormData(event.currentTarget as HTMLFormElement), parts: { person: string; amount: number }[] = [];
    for (const person of data.people!) { const text = String(values.get(person.id) || "").trim(), amount = text ? toCents(text) : 0; if (amount === undefined || amount < 0) { this.problem = this.s("That is not an amount.", "Dat is geen bedrag."); return; } if (amount) parts.push({ person: person.id, amount }); }
    if (await this.change("finance_for", { transaction_id: item.id, parts })) this.dividing = "";
  }
  private async sort(item: Transaction, category: string) {
    this.sorted = undefined; this.named = undefined;
    if (await this.change("finance_category", { view: this.view, ids: [item.id], category_id: category || null }) && category && item.learns) this.sorted = { item, category };
  }
  private remember() {
    const named = this.named;
    if (named && this.data) { const person = this.data.people?.find(value => value.id === named.person)?.name || "", payee = named.item.payee; return html`<div class="ask row" role="status"><p>${this.s(`Is ${payee} always for ${person}?`, `Is ${payee} voortaan altijd voor ${person}?`)}<small class="muted">${this.s("Also what was paid there before.", "Ook wat daar eerder betaald is.")}</small></p><button class="primary" ?disabled=${this.busy} @click=${async () => { this.named = undefined; if (await this.change("finance_for", { transaction_id: named.item.id, person: named.person, remember: true })) this.told = this.s("Remembered.", "Onthouden."); }}>${this.s("Yes, always", "Ja, altijd")}</button><button class="text" @click=${() => { this.named = undefined; }}>${this.s("Only this one", "Alleen deze")}</button></div>`; }
    const sorted = this.sorted; if (!sorted || !this.data) return nothing;
    const where = this.name(this.data, sorted.category), who = sorted.item.payee;
    return html`<div class="ask row" role="status"><p>${this.s(`Always put ${who} in ${where}?`, `${who} voortaan altijd bij ${where}?`)}<small class="muted">${this.s("Also those that are not sorted yet. Actual remembers it as a rule.", "Ook wat nog niet is ingedeeld. Actual onthoudt het als regel.")}</small></p><button class="primary" ?disabled=${this.busy} @click=${async () => { this.sorted = undefined; const done = await this.change("finance_category", { view: this.view, ids: [sorted.item.id], category_id: sorted.category, remember: true }); if (done) this.told = (done.changed || 1) > 1 ? this.s(`Remembered, and ${done.changed! - 1} more sorted.`, `Onthouden, en nog ${done.changed! - 1} ingedeeld.`) : this.s("Remembered.", "Onthouden."); }}>${this.s("Yes, always", "Ja, altijd")}</button><button class="text" @click=${() => { this.sorted = undefined; }}>${this.s("Only this one", "Alleen deze")}</button></div>`;
  }

  // ---- Budget
  private budget(data: Finance) {
    if (!data.planned) return html`<section class="card"><h3>${this.view === FAMILY ? this.s("No categories yet", "Nog geen categorieën") : this.s(`Own categories for ${this.person?.name}`, `Eigen categorieën voor ${this.person?.name}`)}</h3><p class="muted">${this.s("With own categories this page has a budget of its own. Nobody else sees them. Until then you can choose those of the household.", "Met eigen categorieën heeft deze pagina een eigen budget. Niemand anders ziet ze. Tot die tijd kun je die van het gezin kiezen.")}</p>${this.edits ? this.newGroup(this.person?.name || "", this.s("Clothes, Hobby, Going out, Subscriptions, Presents", "Kleding, Hobby, Uitjes, Abonnementen, Cadeaus")) : nothing}</section>`;
    const sheet = data.month!, spent = sheet.groups.filter(group => !group.income), earned = sheet.groups.filter(group => group.income), all = sums(spent.flatMap(group => group.categories)), free = sheet.to_budget;
    const empty = all.budget === 0;
    return html`<section class="card">${this.monthSwitch(data)}
      ${sheet.partial ? html`<p class="muted small">${this.s("Only the accounts and categories of this page count here. Actual counts everything together.", "Hier tellen alleen de rekeningen en categorieën van deze pagina mee. Actual telt alles bij elkaar.")}</p>` : nothing}
      <dl class="flow">${free === null ? nothing : html`<div class="net"><dt>${free < 0 ? this.s("Planned too much", "Te veel verdeeld") : this.s("Still to divide", "Nog te verdelen")}</dt><dd class=${free < 0 ? "minus" : free > 0 ? "plus" : ""}>${this.cents(Math.abs(free))}</dd></div>`}<div><dt>${this.s("Planned", "Gepland")}</dt><dd>${this.cents(all.budget)}</dd></div><div><dt>${this.s("Spent", "Uitgegeven")}</dt><dd>${this.cents(all.total)}</dd></div><div><dt>${this.s("Left", "Over")}</dt><dd class=${all.left < 0 ? "minus" : ""}>${this.cents(all.left)}</dd></div></dl>
      ${this.edits ? html`<div class="row">${empty ? html`<p class="muted small grow">${this.s("Nothing is planned for this month yet.", "Voor deze maand is nog niets gepland.")}</p>` : html`<p class="muted small grow">${this.s("Tap an amount below Planned to change it.", "Tik op een bedrag onder Gepland om het te veranderen.")}</p>`}<button class=${empty ? "primary" : ""} ?disabled=${this.busy} @click=${() => void this.copy(sheet.month)}><ha-icon icon="mdi:content-copy"></ha-icon>${this.s("Take over from last month", "Overnemen van vorige maand")}</button></div>` : nothing}</section>
      ${spent.map(group => this.group(group, data, true))}${earned.map(group => this.group(group, data, sheet.tracking))}${this.edits ? this.manage(data) : nothing}`;
  }
  /** Categories of this page: new ones, and for whom they are. */
  private manage(data: Finance) {
    const views = data.access.views, here = this.view, owner = (ids: string[], name: string) => views.length ? html`<select aria-label=${this.s(`For whom is ${name}`, `Van wie is ${name}`)} ?disabled=${this.busy} @change=${(e: Event) => void this.change("finance_categories_give", { ids, owner: (e.target as HTMLSelectElement).value, view: here })}><option value=${FAMILY} .selected=${live(here === FAMILY)}>${this.s("Together", "Gezamenlijk")}</option>${views.map(view => html`<option value=${view.id} .selected=${live(here === view.id)}>${view.name}</option>`)}</select>` : nothing;
    return html`<section class="card"><div class="head"><h3>${this.s("Categories", "Categorieën")}</h3><button class="text" aria-expanded=${this.managing} @click=${() => { this.managing = !this.managing; }}>${this.managing ? this.s("Close", "Sluiten") : this.s("Manage", "Beheren")}</button></div>
      ${this.managing ? html`<p class="muted small">${views.length ? this.s("Everybody has categories of their own, and so has the household. Choose for whom a group is, or add something. Renaming and removing is done in Actual.", "Iedereen heeft eigen categorieën, en het gezin ook. Kies van wie een groep is, of voeg iets toe. Hernoemen en verwijderen doe je in Actual.") : this.s("Renaming and removing is done in Actual.", "Hernoemen en verwijderen doe je in Actual.")}</p>
        <ul class="manage">${data.categories!.map(group => html`<li><div class="head"><b>${group.name}</b>${group.income ? nothing : owner(group.categories.map(item => item.id), group.name)}</div>
          ${group.income ? html`<ul>${group.categories.map(item => html`<li class="head"><span>${item.name}</span>${owner([item.id], item.name)}</li>`)}</ul>` : html`<p class="muted small">${group.categories.map(item => item.name).join(", ")}</p>`}
          <form class="row add" @submit=${(e: SubmitEvent) => void this.add(e, { group_id: group.id })}><input name="names" maxlength="300" autocomplete="off" placeholder=${this.s("New category", "Nieuwe categorie")} aria-label=${this.s(`New category in ${group.name}`, `Nieuwe categorie in ${group.name}`)} required><button ?disabled=${this.busy}>${this.s("Add", "Toevoegen")}</button></form></li>`)}</ul>
        <h4>${this.s("New group", "Nieuwe groep")}</h4>${this.newGroup("", "")}` : nothing}</section>`;
  }
  private newGroup(name: string, names: string) {
    return html`<form class="ask" @submit=${(e: SubmitEvent) => void this.add(e)}><label>${this.s("Name of the group", "Naam van de groep")}<input name="group" maxlength="60" autocomplete="off" .defaultValue=${name} required></label><label>${this.s("Categories, with commas in between", "Categorieën, met komma's ertussen")}<input name="names" maxlength="600" autocomplete="off" .defaultValue=${names} required></label><div class="row"><button class="primary" ?disabled=${this.busy}>${this.s("Make them", "Aanmaken")}</button></div></form>`;
  }
  private async add(event: SubmitEvent, group?: { group_id: string }) {
    event.preventDefault(); const form = event.currentTarget as HTMLFormElement, values = new FormData(form), names = splitNames(String(values.get("names") || "")); if (!names.length) return;
    if (await this.change("finance_categories_add", { ...(group || { group_name: String(values.get("group") || "").trim() }), names, view: this.view })) { form.reset(); this.told = this.s("Added, in Actual too.", "Toegevoegd, ook in Actual."); }
  }

  // ---- Per person
  private perPerson(data: Finance) {
    const found = this.byPerson; if (!found) return html`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>`;
    const people = found.people.filter(person => person.categories.length).sort((a, b) => b.total - a.total), none = found.people.filter(person => !person.categories.length), most = Math.max(...people.map(person => person.total), 1);
    return html`<section class="card"><div class="head"><h3>${this.s("For whom we paid", "Voor wie we betaald hebben")}</h3><select class="year" aria-label=${this.s("Year", "Jaar")} @change=${(e: Event) => { this.year = (e.target as HTMLSelectElement).value; void this.load(); }}>${found.years.map(year => html`<option value=${year} .selected=${live(year === found.year)}>${year}</option>`)}</select></div>
      <p class="muted small">${this.s("Joint payments that have a name. Give one at Transactions or Receipts, with “For whom?”.", "Gezamenlijke uitgaven met een naam. Die geef je bij Transacties of Bonnen, met “Voor wie?”.")}</p>
      ${people.length ? html`<div class="persons">${people.map(person => html`<details><summary><span class="name">${person.name}</span><b>${this.cents(person.total)}</b><span class="track"><i style=${`width:${Math.max(person.total / most * 100, 1)}%`}></i></span></summary>
        ${person.categories.map(group => html`<details class="inner"><summary><span class="name">${group.name || this.s("Not sorted yet", "Nog niet ingedeeld")}</span><b>${this.cents(group.total)}</b></summary><ul class="lines">${group.items.map(item => html`<li><span>${item.text || this.s("Unknown", "Onbekend")}<small class="muted">${this.day(item.date, { day: "numeric", month: "long" })}</small></span><b>${this.cents(item.amount)}</b></li>`)}</ul></details>`)}</details>`)}</div>` : html`<p>${this.s("Nothing has a name in this year yet.", "In dit jaar heeft nog niets een naam.")}</p>`}
      <p class="muted small">${[people.length && none.length ? this.s(`Nothing for ${none.map(person => person.name).join(", ")} yet.`, `Nog niets voor ${none.map(person => person.name).join(", ")}.`) : "", this.s(`Without a name: ${this.cents(found.rest)}.`, `Zonder naam: ${this.cents(found.rest)}.`)].filter(Boolean).join(" ")}</p>
      ${found.waiting ? html`<p class="small">${found.waiting === 1 ? this.s("One receipt with a name does not count yet: there is no payment from a joint account that belongs to it.", "Eén bon met een naam telt nog niet mee: er is geen betaling van een gezamenlijke rekening bij gevonden.") : this.s(`${found.waiting} receipts with a name do not count yet: there is no payment from a joint account that belongs to them.`, `${found.waiting} bonnen met een naam tellen nog niet mee: er is geen betaling van een gezamenlijke rekening bij gevonden.`)}</p>` : nothing}</section>`;
  }
  private async copy(month: string) {
    const done = await this.change("finance_budget_copy", { view: this.view, month });
    if (done) this.told = done.changed ? this.s(`${done.changed} categories filled in. What was planned already stays.`, `${done.changed} categorieën ingevuld. Wat al gepland was, blijft staan.`) : this.s("There was nothing to take over.", "Er viel niets over te nemen.");
  }
  private group(group: BudgetGroup, data: Finance, planned: boolean) {
    const all = sums(group.categories), edit = this.edits && planned;
    return html`<section class="card budget"><table><thead><tr><th scope="col">${group.name}</th>${planned ? html`<th scope="col">${this.s("Planned", "Gepland")}</th>` : nothing}<th scope="col" class=${planned ? "spent" : ""}>${group.income ? this.s("Received", "Ontvangen") : this.s("Spent", "Uitgegeven")}</th>${planned && !group.income ? html`<th scope="col">${this.s("Left", "Over")}</th>` : nothing}</tr></thead>
      <tbody>${group.categories.map(row => this.line_(row, group, data, planned, edit))}</tbody>
      ${group.categories.length > 1 ? html`<tfoot><tr><th scope="row">${this.s("Together", "Samen")}</th>${planned ? html`<td>${this.cents(all.budget)}</td>` : nothing}<td class=${planned ? "spent" : ""}>${this.cents(all.total)}</td>${planned && !group.income ? html`<td class=${all.left < 0 ? "minus" : ""}>${this.cents(all.left)}</td>` : nothing}</tr></tfoot>` : nothing}</table></section>`;
  }
  private line_(row: BudgetRow, group: BudgetGroup, data: Finance, planned: boolean, edit: boolean) {
    const { part, over } = fill(row), month = data.month!.month;
    return html`<tr><th scope="row"><button class="link" @click=${() => this.open({ month, category: row.id })}>${row.name}</button>${group.income || !planned ? nothing : html`<span class="track" aria-hidden="true"><i class=${over ? "over" : ""} style=${`width:${part * 100}%`}></i></span><small class="muted phone">${this.s("Spent", "Uitgegeven")} ${this.cents(row.total)}</small>`}</th>
      ${planned ? html`<td>${row.own === false ? "–" : edit ? html`<input inputmode="decimal" .value=${typed(row.budget, this.language)} aria-label=${this.s(`Planned for ${row.name}`, `Gepland voor ${row.name}`)} @focus=${(e: Event) => (e.target as HTMLInputElement).select()} @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} @change=${(e: Event) => void this.plan(row, e.target as HTMLInputElement, month)}>` : this.cents(row.budget)}</td>` : nothing}
      <td class=${planned ? "spent" : ""}>${this.cents(row.total)}</td>${planned && !group.income ? html`<td class=${row.left < 0 ? "minus" : ""}><b>${this.cents(row.left)}</b></td>` : nothing}</tr>`;
  }
  private async plan(row: BudgetRow, field: HTMLInputElement, month: string) {
    const amount = field.value.trim() ? toCents(field.value) : 0;
    if (amount === undefined) { this.problem = this.s("That is not an amount.", "Dat is geen bedrag."); field.value = typed(row.budget, this.language); return; }
    field.value = typed(amount, this.language);
    if (amount !== row.budget && !await this.change("finance_budget", { view: this.view, month, category_id: row.id, amount })) field.value = typed(row.budget, this.language);
  }

  static styles = [Part.shared, css`
    :host { display:grid; gap:16px; } .card { display:grid; align-content:start; gap:14px; min-width:0; padding:20px; border:1px solid var(--line); border-radius:var(--radius,22px); background:var(--surface); box-shadow:var(--shadow); } .center { justify-items:center; text-align:center; padding:44px 20px; } .center>ha-icon { --mdc-icon-size:40px; color:var(--orange); }
    .tabs { display:flex; gap:4px; width:fit-content; max-width:100%; overflow-x:auto; padding:4px; border:1px solid var(--line); border-radius:999px; background:var(--surface); scrollbar-width:none; } .tabs button { flex:none; border:0; background:transparent; color:var(--muted); white-space:nowrap; } .tabs .active { background:var(--orange-soft); color:var(--orange); }
    .split { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; align-items:start; } .wide { grid-column:1 / -1; } .head { display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:32px; } .month h3 { font-size:19px; } h3::first-letter { text-transform:uppercase; } .total { font-size:22px; letter-spacing:-.4px; } .round { width:44px; padding:0; } .badge { display:inline-block; min-width:24px; margin-left:8px; padding:2px 8px; border-radius:999px; background:var(--orange-soft); color:var(--orange); font-size:13px; text-align:center; } .told { font-weight:600; color:var(--green); } .grow { flex:1 1 200px; }
    b,dd,td,.amount { font-variant-numeric:tabular-nums; } .plus { color:var(--green); } .minus { color:var(--error-color,#bb342f); }
    .warning { display:flex; flex-wrap:wrap; align-items:center; gap:12px; padding:14px 18px; border:1px solid var(--error-color,#bb342f); border-radius:18px; background:var(--surface); } .warning p { flex:1 1 220px; } .warning ha-icon { color:var(--error-color,#bb342f); }
    .flow { display:flex; flex-wrap:wrap; gap:10px 28px; } .flow dt { display:flex; align-items:center; gap:7px; font-size:13px; color:var(--muted); } .flow dt i { width:10px; height:10px; border-radius:3px; } .flow dd { font-size:20px; font-weight:700; letter-spacing:-.3px; } i.in { background:var(--green); } i.out { background:var(--orange); }
    .bars { display:flex; align-items:stretch; gap:3px; height:150px; } .bars button { flex:1 1 0; min-width:0; max-width:70px; flex-direction:column; justify-content:flex-end; gap:5px; padding:4px 0; border:0; border-radius:10px; background:transparent; font-weight:500; } .pair { flex:1; display:flex; align-items:flex-end; justify-content:center; gap:2px; width:min(78%,34px); min-height:0; } .pair i { flex:1; min-height:2px; border-radius:4px 4px 1px 1px; opacity:.5; } .bars .active i { opacity:1; } .bars small { font-size:11px; color:var(--muted); } .bars .active small { color:var(--text); font-weight:700; } .bars button:hover { background:var(--soft); }
    .top { justify-content:space-between; } .views { display:flex; gap:4px; padding:4px; border-radius:16px; background:var(--soft); } .views button { border:0; border-radius:12px; background:transparent; color:var(--muted); } .views .active { background:var(--surface); color:var(--text); box-shadow:0 1px 4px rgba(0,0,0,.14); } .lock-now { margin-left:auto; } form.lock { display:flex; gap:10px; width:min(100%,360px); } form.lock input { text-align:center; letter-spacing:3px; } form.ask { display:grid; gap:12px; max-width:420px; } form.ask label { display:grid; gap:6px; font-weight:600; } .note { border-color:var(--orange); } .note ha-icon { color:var(--orange) !important; }
    .views { flex-wrap:wrap; } .choices { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr)); gap:10px; } .choices button { justify-content:flex-start; align-items:flex-start; gap:12px; padding:14px; border-radius:16px; text-align:left; } .choices small { display:block; margin-top:3px; font-weight:400; font-size:12.5px; } .choices .active { border-color:var(--orange); background:var(--orange-soft); } .choices .active ha-icon { color:var(--orange); }
    .divide { grid-column:1 / -1; display:grid; gap:10px; margin:4px 0 10px; padding:14px 16px; border-radius:16px; background:var(--soft); } .parts { display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:10px; } .parts label { display:grid; gap:4px; font-weight:600; font-size:13px; }
    .manage { display:grid; gap:16px; } .manage>li { display:grid; gap:6px; padding-top:14px; border-top:1px solid var(--line); } .manage select { width:auto; } .manage ul { display:grid; gap:6px; } .add input { flex:1 1 180px; width:auto; }
    .year { width:auto; } .persons { display:grid; } details { border-top:1px solid var(--line); } summary { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:6px 12px; align-items:center; min-height:52px; padding:10px 4px; cursor:pointer; list-style:none; border-radius:10px; } summary::-webkit-details-marker { display:none; } summary:hover { background:var(--soft); } .persons>details>summary .name { font-size:16px; font-weight:700; } .persons>details>summary .name::before,.inner>summary .name::before { content:"›"; display:inline-block; width:14px; margin-right:4px; text-align:center; line-height:1; color:var(--muted); } details[open]>summary>.name::before { transform:rotate(90deg); } .inner { margin-left:18px; } .inner>summary { min-height:44px; } .inner .lines { margin:0 0 12px 18px; }
    .accounts,.items { display:grid; grid-template-columns:minmax(0,1fr); } .accounts li+li { border-top:1px solid var(--line); } .accounts button { width:100%; justify-content:flex-start; gap:12px; padding:8px 4px; border:0; border-radius:12px; background:transparent; font-weight:500; text-align:left; } .accounts button:hover,.kinds button:hover { background:var(--soft); } .accounts span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .accounts ha-icon { color:var(--muted); } .foot p { flex:1 1 220px; } a.text { display:inline-flex; align-items:center; gap:7px; min-height:44px; padding:8px 10px; color:var(--muted); font-weight:650; text-decoration:none; border-radius:999px; } a.text:focus-visible { outline:3px solid var(--orange); outline-offset:2px; }
    .kinds { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr)); gap:4px 28px; } .kinds button { width:100%; display:grid; grid-template-columns:minmax(0,1fr) auto; gap:5px 12px; padding:8px 6px; border:0; border-radius:12px; background:transparent; font-weight:500; text-align:left; } .kinds .name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .kinds small { margin-left:8px; font-weight:400; font-size:12px; }
    .track { position:relative; display:block; grid-column:1 / -1; height:7px; border-radius:4px; background:color-mix(in srgb,var(--line) 60%,transparent); } .track i { display:block; height:100%; border-radius:4px; background:var(--orange); } .track .over { background:var(--error-color,#bb342f); } .track .none { background:var(--muted); } .track em { position:absolute; top:-3px; bottom:-3px; width:2px; margin-left:-1px; background:var(--text); } .legend { display:flex; align-items:center; gap:8px; } .legend em { width:2px; height:13px; background:var(--text); }
    .filters { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; } .filters input { grid-column:1 / -1; } select { text-overflow:ellipsis; }
    .date { padding:16px 0 4px; font-size:13px; font-weight:700; color:var(--muted); } .date::first-letter { text-transform:uppercase; } .item { display:grid; grid-template-columns:minmax(0,1fr) auto minmax(200px,360px); align-items:center; gap:4px 16px; min-height:56px; padding:7px 0; border-top:1px solid var(--line); } .date+.item,.item:first-child { border-top:0; } .who { display:grid; min-width:0; } .who b,.who small { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .who small { font-size:12.5px; } .sort { display:flex; align-items:center; justify-content:flex-end; gap:6px; min-width:0; } .sort select { flex:1; min-width:0; } .sort select.for { flex:0 1 128px; min-height:44px; } .sort .empty { border-color:var(--orange); } .receipt-button { flex:none; } .chip { padding:5px 12px; border-radius:999px; background:var(--soft); font-size:13px; }
    .lines { grid-column:1 / -1; display:grid; gap:8px; padding:6px 0 12px 16px; border-left:3px solid var(--line); font-size:13.5px; } .lines li { display:flex; justify-content:space-between; gap:14px; max-width:560px; } .lines small { display:block; font-size:12px; }
    .ask { padding:12px 16px; border-radius:16px; background:var(--orange-soft); } .ask p { flex:1 1 220px; font-weight:600; } .ask small { display:block; font-weight:400; }
    table { width:100%; border-collapse:collapse; table-layout:fixed; } th,td { padding:8px 0 8px 12px; text-align:right; } th:first-child { padding-left:0; text-align:left; width:38%; } thead th { font-size:12.5px; color:var(--muted); font-weight:600; } thead th:first-child { font-size:17px; color:var(--text); font-weight:700; } tbody tr,tfoot tr { border-top:1px solid var(--line); } tbody th { font-weight:500; } tfoot { font-weight:700; } .link { min-height:32px; max-width:100%; padding:0; border:0; border-radius:6px; background:transparent; font-weight:600; text-align:left; } .link:hover { text-decoration:underline; } .budget .track { margin:4px 0 2px; max-width:320px; } .budget .track i { background:var(--green); } .budget .track .over { background:var(--error-color,#bb342f); } td input { max-width:130px; text-align:right; } .phone { display:none; }
    @media (max-width: 900px) { .split { grid-template-columns:minmax(0,1fr); } }
    @media (max-width: 640px) { .card { padding:16px; } .filters { grid-template-columns:repeat(2,minmax(0,1fr)); } .filters select:last-child { grid-column:1 / -1; } .tabs { width:100%; } .tabs button { flex:1 0 auto; padding:8px 11px; } .tabs ha-icon { display:none; } .item { grid-template-columns:minmax(0,1fr) auto; padding:10px 0; } .sort { grid-column:1 / -1; justify-content:flex-start; } .spent { display:none; } .phone { display:block; font-weight:400; font-size:12px; } th:first-child { width:44%; } td input { padding:9px 10px; } .flow dd { font-size:18px; } }
  `];
}

/** Connecting Actual, in the settings. */
export class FamilyOrganizerActualSetup extends Coded {
  @state() private actual?: ActualState;
  @state() private owners?: Owners;
  @state() private asking = false;
  @state() private leaving = false;
  /** What was filled in, while the certificate or the budget still has to be chosen. */
  @state() private certificate = "";
  @state() private budgets: { id: string; name: string; locked: boolean }[] = [];

  constructor() { super(); this.about = ["finance"]; }
  protected async load() { try { [this.actual, this.owners] = await Promise.all([this.call<ActualState>("actual_state"), this.call<Owners>("finance_access")]); } catch (error) { this.problem = this.why(error); } }
  private async give(account: string, owner: string, field: HTMLSelectElement, before: string) {
    this.busy = true; this.problem = "";
    try { await this.call("finance_owner", { account_id: account, owner }); } catch (error) { this.problem = this.why(error); field.value = before; } finally { await this.load(); this.busy = false; }
  }
  private async reset(person: string) { this.busy = true; this.problem = ""; try { await this.call("finance_code_reset", { person_id: person }); } catch (error) { this.problem = this.why(error); } finally { await this.load(); this.busy = false; } }
  private whose(owners: Owners) {
    const own = owners.me, name = (id: string) => owners.people.find(person => person.id === id)?.name || this.s("somebody else", "iemand anders");
    return html`<h4>${this.s("Whose account is it?", "Van wie is welke rekening?")}</h4><p class="muted small">${this.s("Joint accounts are for everybody who may see Finance. An account of one person gets a button with that name, and that person decides who can open it.", "Gezamenlijke rekeningen ziet iedereen die Financiën mag zien. Een rekening van één persoon krijgt een knop met die naam, en die persoon bepaalt zelf wie hem kan openen.")}</p>
      <ul class="owners">${owners.accounts.map(item => { const theirs = !!item.owner && item.owner !== "family" && item.owner !== own; return html`<li><span>${item.name}${item.closed ? html` <small class="muted">${this.s("closed", "gesloten")}</small>` : nothing}</span>${theirs ? html`<span class="muted">${this.s(`Of ${name(item.owner!)}`, `Van ${name(item.owner!)}`)}</span>` : html`<select class=${item.owner ? "" : "empty"} aria-label=${this.s(`Owner of ${item.name}`, `Van wie is ${item.name}`)} ?disabled=${this.busy} @change=${(e: Event) => void this.give(item.id, (e.target as HTMLSelectElement).value, e.target as HTMLSelectElement, item.owner || "")}>${item.owner ? nothing : html`<option value="" selected disabled>${this.s("Choose", "Kies")}</option>`}<option value="family" .selected=${live(item.owner === "family")}>${this.s("Together", "Gezamenlijk")}</option>${owners.people.map(person => html`<option value=${person.id} .selected=${live(item.owner === person.id)}>${person.name}</option>`)}</select>`}</li>`; })}</ul>
      ${owners.people.length ? nothing : html`<p class="muted small">${this.s("To choose a person, link that family member to a Home Assistant user first, above.", "Om een persoon te kunnen kiezen, koppel je dat gezinslid eerst aan een Home Assistant-gebruiker, hierboven.")}</p>`}
      ${owners.admin ? owners.people.filter(person => person.code && person.id !== own).map(person => html`<div class="row"><p class="muted small grow">${this.s(`${person.name} has a code. Forgotten? Then remove it; the accounts stay only for ${person.name}.`, `${person.name} heeft een code. Vergeten? Dan kun je hem wissen; de rekeningen blijven alleen voor ${person.name}.`)}</p><button class="text" ?disabled=${this.busy} @click=${() => void this.reset(person.id)}>${this.s("Remove code", "Code wissen")}</button></div>`) : nothing}`;
  }
  private pageCode(owners: Owners) {
    const open = owners.page_open;
    return html`<h4>${this.s("Code for the page", "Code voor de pagina")}</h4><p class="muted small">${owners.page_code ? this.s("Finance and the receipts open only with the code. Who is signed in as an administrator of Home Assistant does not need it.", "Financiën en de bonnen gaan alleen open met de code. Wie als beheerder van Home Assistant is ingelogd, heeft hem niet nodig.") : this.s("Optional: ask a PIN or password before Finance and the receipts open. It is the same for everybody, and administrators of Home Assistant do not need it.", "Naar keuze: vraag een pincode of wachtwoord voordat Financiën en de bonnen opengaan. Die is voor iedereen hetzelfde, en beheerders van Home Assistant hebben hem niet nodig.")}</p>
      ${this.setting === "page" ? this.codeForm("page") : open ? html`<div class="row"><button @click=${() => { this.setting = "page"; this.problem = ""; }}><ha-icon icon="mdi:lock-outline"></ha-icon>${owners.page_code ? this.s("Change", "Wijzigen") : this.s("Set a code", "Code instellen")}</button>${owners.page_code ? html`<button class="text" ?disabled=${this.busy} @click=${() => void this.setCode("page", null)}>${this.s("Remove", "Verwijderen")}</button>` : nothing}</div>` : html`<p class="muted small">${this.s("Only an administrator of Home Assistant can change it here.", "Alleen een beheerder van Home Assistant kan hem hier wijzigen.")}</p>`}`;
  }
  private async run(type: string, values: Record<string, unknown> = {}) {
    this.busy = true; this.problem = "";
    try { const found = await this.call<ActualState>(type, values); if (!found.certificate) this.actual = found; return found; } catch (error) { this.problem = this.why(error); await this.load(); return undefined; } finally { this.busy = false; }
  }
  private async connect(event: SubmitEvent) {
    event.preventDefault(); const form = event.currentTarget as HTMLFormElement, values = new FormData(form), address = String(values.get("address") || "").trim(), password = String(values.get("password") || "");
    if (!address || !password) return;
    const found = await this.run("actual_connect", { address, password, ...(this.certificate ? { trust: this.certificate } : {}) });
    if (found?.certificate) { this.certificate = found.certificate; return; }
    // After a wrong password the certificate does not have to be looked at again.
    if (!found) return; this.certificate = "";
    this.budgets = found.budgets || []; if (!this.budgets.length) this.asking = false;
  }

  render() {
    const actual = this.actual; if (!actual) return this.problem ? html`<p class="problem" role="alert">${this.problem}</p>` : html`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>`;
    const again = actual.connected && ["actual_login", "actual_certificate", "actual_budget", "actual_address"].includes(actual.problem || "");
    return html`<div class="stack"><p class="muted">${this.s("Shows your budget, accounts and transactions from Actual on the page Finance. Everything stays in Actual; this is a second door to it.", "Toont je budget, rekeningen en transacties uit Actual op de pagina Financiën. Alles blijft in Actual staan; dit is een tweede deur ernaartoe.")}</p>
      ${this.problem ? html`<p class="problem" role="alert">${this.problem}</p>` : nothing}
      ${actual.connected ? html`<p class="ok"><ha-icon icon=${actual.problem ? "mdi:alert-circle-outline" : "mdi:check-circle"}></ha-icon>${actual.problem ? actual.problem === "actual_login" ? this.s("Actual asks to sign in again.", "Actual vraagt om opnieuw in te loggen.") : financeProblem(actual.problem, this.s) : this.s(`Connected with ${actual.budget}`, `Gekoppeld met ${actual.budget}`)}</p>` : nothing}
      ${actual.connected && actual.bank.possible && actual.edit ? html`<label class="switch"><input type="checkbox" .checked=${actual.bank.auto} ?disabled=${this.busy} @change=${(e: Event) => void this.run("actual_bank", { auto: (e.target as HTMLInputElement).checked })}><span>${this.s("Ask the bank for new transactions by itself, three times a day", "Nieuwe transacties vanzelf bij de bank ophalen, drie keer per dag")}<small class="muted">${this.s("Otherwise you do it with the button on the page, or in Actual.", "Anders doe je het met de knop op de pagina, of in Actual.")}</small></span></label>` : nothing}
      ${actual.edit ? html`<div class="row">${actual.connected ? html`<button @click=${() => this.dispatchEvent(new CustomEvent("finance"))}>${this.s("To Finance", "Naar Financiën")}</button>` : nothing}
        ${!this.asking && (!actual.connected || again) ? html`<button class="primary" @click=${() => { this.asking = true; this.problem = ""; }}>${actual.connected ? this.s("Connect again", "Opnieuw koppelen") : this.s("Connect", "Koppelen")}</button>` : nothing}
        ${actual.connected && !this.leaving ? html`<button class="text" @click=${() => { this.leaving = true; }}>${this.s("Disconnect", "Ontkoppelen")}</button>` : nothing}</div>` : html`<p class="muted small">${this.s("A parent can connect this.", "Een ouder kan dit koppelen.")}</p>`}
      ${this.leaving ? html`<div class="ask"><p>${this.s("The page Finance becomes empty. In Actual nothing changes.", "De pagina Financiën wordt leeg. In Actual verandert er niets.")}</p><div class="row"><button ?disabled=${this.busy} @click=${async () => { await this.run("actual_disconnect"); this.leaving = false; }}>${this.s("Disconnect", "Ontkoppelen")}</button><button class="text" @click=${() => { this.leaving = false; }}>${this.s("Cancel", "Annuleren")}</button></div></div>` : nothing}
      ${this.asking && actual.edit ? this.budgets.length ? this.choice() : this.form(actual) : nothing}
      ${this.owners && actual.edit && actual.connected && this.owners.accounts.length ? this.whose(this.owners) : nothing}
      ${this.owners && actual.edit ? this.pageCode(this.owners) : nothing}</div>`;
  }
  private choice() {
    return html`<div class="ask"><h4>${this.s("Which budget is it?", "Welk budget is het?")}</h4><div class="row">${this.budgets.map(item => html`<button ?disabled=${this.busy || item.locked} @click=${async () => { if (await this.run("actual_choose", { budget_id: item.id })) { this.budgets = []; this.asking = false; } }}>${item.name}${item.locked ? ` (${this.s("encrypted", "versleuteld")})` : ""}</button>`)}</div></div>`;
  }
  private form(actual: ActualState) {
    return html`<form class="ask" @submit=${(e: SubmitEvent) => void this.connect(e)}>
      <label>${this.s("Address of Actual", "Adres van Actual")}<input name="address" autocomplete="off" spellcheck="false" inputmode="url" .defaultValue=${actual.address || actual.suggestion || ""} @input=${() => { this.certificate = ""; }} required></label>
      <p class="muted small">${this.s("The address where you open Actual in a browser. The page in the sidebar of Home Assistant does not count.", "Het adres waarmee je Actual in een browser opent. De pagina in de zijbalk van Home Assistant telt niet.")}</p>
      <label>${this.s("Password of Actual", "Wachtwoord van Actual")}<input name="password" type="password" autocomplete="off" required></label>
      <p class="muted small">${this.s("The password is used once to sign in and is not kept. What is kept is a key that Actual gives.", "Het wachtwoord wordt één keer gebruikt om in te loggen en niet bewaard. Wel bewaard wordt een sleutel die Actual geeft.")}</p>
      ${this.certificate ? html`<div class="trust" role="alert"><b>${this.s("This server has a certificate that was made at home.", "Deze server heeft een zelfgemaakt certificaat.")}</b><p class="small">${this.s("That is normal when you made it yourself. From now on only this certificate is accepted. Its fingerprint begins with", "Dat is normaal als je het zelf hebt gemaakt. Vanaf nu wordt alleen dit certificaat geaccepteerd. De vingerafdruk begint met")} <code>${this.certificate.slice(0, 16).toUpperCase().replace(/(..)(?=.)/g, "$1:")}</code></p></div>` : nothing}
      <div class="row"><button class="primary" ?disabled=${this.busy}>${this.busy ? this.s("Connecting…", "Koppelen…") : this.certificate ? this.s("Trust it and connect", "Vertrouwen en koppelen") : this.s("Connect", "Koppelen")}</button><button type="button" class="text" @click=${() => { this.asking = false; this.certificate = ""; this.problem = ""; }}>${this.s("Cancel", "Annuleren")}</button></div>
      ${this.busy ? html`<p class="status" role="status"><span class="spin"></span>${this.s("The first time takes a minute, because something is installed.", "De eerste keer duurt een minuutje, omdat er iets wordt geïnstalleerd.")}</p>` : nothing}</form>`;
  }

  static styles = [Part.shared, css`
    .stack { display:grid; gap:12px; } h4 { padding-top:12px; border-top:1px solid var(--line); font-size:15px; } .ask h4 { padding:0; border:0; } .owners { display:grid; gap:8px; } .owners li { display:grid; grid-template-columns:minmax(0,1fr) minmax(130px,auto); align-items:center; gap:10px; min-height:44px; font-weight:600; } .owners li>.muted { font-weight:400; } .owners .empty { border-color:var(--orange); } .grow { flex:1 1 200px; } .ok { display:flex; align-items:center; gap:8px; font-weight:600; } .ok ha-icon { color:var(--green); } .ask { display:grid; gap:12px; padding:16px; border:1px solid var(--line); border-radius:16px; background:var(--soft); } label { display:grid; gap:6px; font-weight:600; } .switch { grid-template-columns:auto 1fr; align-items:center; gap:12px; font-weight:500; cursor:pointer; } .switch input { width:22px; min-height:22px; height:22px; accent-color:var(--orange); } .switch small { display:block; } .trust { padding:12px 14px; border:1px solid var(--orange); border-radius:12px; background:var(--surface); } code { overflow-wrap:anywhere; }
  `];
}

if (!customElements.get("family-organizer-finance")) customElements.define("family-organizer-finance", FamilyOrganizerFinance);
if (!customElements.get("family-organizer-actual-setup")) customElements.define("family-organizer-actual-setup", FamilyOrganizerActualSetup);
