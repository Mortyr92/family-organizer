import { LitElement, css, html, nothing, type CSSResultGroup, type TemplateResult } from "lit";
import { activeAssignee, assigneeIds, choreCompletion, choreDue, choreForPerson, eventCategories, eventsOnDay, iso, dayDate, LIST_DAYS, localeName, occurrences, shift, type Item } from "./helpers";

type Hass = {
  language?: string;
  locale?: { language?: string };
  callWS<T>(message: Item): Promise<T>;
  connection: { subscribeMessage(callback: (event: Item) => void, message: Item): Promise<() => void> };
};
const RESOURCES = ["people", "settings", "calendar", "groceries", "chores"];

/** One copy of the family data for all cards on a dashboard. */
class SharedData {
  static all = new WeakMap<object, SharedData>();
  static for(hass: Hass) {
    let shared = SharedData.all.get(hass.connection);
    if (!shared) SharedData.all.set(hass.connection, shared = new SharedData());
    shared.hass = hass;
    return shared;
  }
  hass!: Hass;
  data: Record<string, Item> = {};
  error = "";
  private cards = new Map<() => void, Set<string>>();
  private unsubscribe?: Promise<() => void>;
  private loading = new Map<string, Promise<void>>();

  add(card: () => void, resources: string[]) {
    this.cards.set(card, new Set(resources));
    this.unsubscribe ??= this.hass.connection.subscribeMessage(event => {
      // An unknown resource means that everything may have changed.
      const changed = RESOURCES.includes(event?.resource) ? [event.resource] : RESOURCES;
      for (const resource of changed) if (this.wanted(resource)) void this.load(resource);
    }, { type: "family_organizer/subscribe" }).catch(error => { this.fail(error); this.unsubscribe = undefined; return () => {}; });
    for (const resource of resources) if (!this.data[resource]) void this.load(resource);
  }
  remove(card: () => void) {
    this.cards.delete(card);
    if (this.cards.size) return;
    void this.unsubscribe?.then(stop => stop());
    this.unsubscribe = undefined;
    // Changes are not followed any more, so load again next time.
    this.data = {};
  }
  private wanted(resource: string) { return [...this.cards.values()].some(resources => resources.has(resource)); }
  private fail(error: unknown) { this.error = String((error as Item)?.message || error); this.cards.forEach((_, card) => card()); }
  load(resource: string): Promise<void> {
    const work = this.hass.callWS<Item>({ type: "family_organizer/list", resource })
      .then(value => {
        // Ignore an answer that was overtaken by a newer one.
        if (this.loading.get(resource) !== work) return;
        this.data = { ...this.data, [resource]: value }; this.error = "";
        this.cards.forEach((_, card) => card());
      })
      .catch(error => this.fail(error));
    this.loading.set(resource, work);
    return work;
  }
}

abstract class FamilyCard extends LitElement {
  static resources: string[] = [];
  protected config: Item = {};
  private shared?: SharedData;
  private refresh = () => this.requestUpdate();
  private clock?: number;

  setConfig(config: Item) { this.config = { ...config }; this.requestUpdate(); }
  set hass(value: Hass) {
    const first = !this.shared;
    this.shared = SharedData.for(value);
    if (first && this.isConnected) this.shared.add(this.refresh, this.resources);
  }
  private get resources() { return ["people", "settings", ...(this.constructor as typeof FamilyCard).resources]; }
  connectedCallback() {
    super.connectedCallback();
    this.shared?.add(this.refresh, this.resources);
    // The day and the times change without new data.
    this.clock = window.setInterval(this.refresh, 60000);
  }
  disconnectedCallback() {
    this.shared?.remove(this.refresh);
    window.clearInterval(this.clock);
    super.disconnectedCallback();
  }
  getCardSize() { return 3; }
  static getConfigElement() { return document.createElement("family-organizer-card-editor"); }

  protected get data() { return this.shared?.data || {}; }
  protected get settings(): Item { return this.data.settings || {}; }
  protected get people(): Item[] { return this.data.people?.items || []; }
  protected get dutch() { return this.settings.language === "nl"; }
  protected s(en: string, nl: string) { return this.dutch ? nl : en; }
  protected get locale() { return localeName(this.settings.language || this.shared?.hass.locale?.language); }
  protected person(id?: string) { return this.people.find(person => person.id === id); }
  protected color(value?: string) { return /^#[0-9a-f]{3,8}$/i.test(value || "") ? value! : "#64748b"; }
  protected dayName(day: string) {
    const today = iso(new Date());
    return day === today ? this.s("Today", "Vandaag") : day === shift(today, 1) ? this.s("Tomorrow", "Morgen") : dayDate(day).toLocaleDateString(this.locale, { weekday: "long", day: "numeric", month: "short" });
  }
  protected time(value: string) { return new Date(value).toLocaleTimeString(this.locale, { hour: "numeric", minute: "2-digit", hour12: this.settings.time_format === "12" }); }
  protected days(fallback: number) { return Array.from({ length: Math.min(14, Math.max(1, Number(this.config.days) || fallback)) }, (_, i) => shift(iso(new Date()), i)); }
  protected dots(ids: string[] = []) {
    return ids.map(id => this.person(id)).filter(Boolean).map(person => html`<span class="dot" style=${`background:${this.color(person!.color)}`} title=${person!.name}>${person!.initials || person!.name?.[0] || ""}</span>`);
  }
  protected async call(message: Item) {
    try { await this.shared!.hass.callWS(message); this.shared!.error = ""; await this.shared!.load("chores"); }
    catch (error) { this.shared!.error = String((error as Item)?.message || error); this.requestUpdate(); }
  }
  protected open(page: string) {
    history.pushState(null, "", `/family-organizer#fo/${page}`);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }
  protected card(title: string, page: string, content: () => TemplateResult) {
    const ready = this.resources.every(resource => this.data[resource]);
    return html`<ha-card><button class="title" @click=${() => this.open(page)}>${this.config.title || title}</button>
      ${this.shared?.error ? html`<p class="error" role="alert">${this.shared.error}</p>` : nothing}
      ${ready ? content() : this.shared?.error ? nothing : html`<p class="muted">…</p>`}</ha-card>`;
  }
  static styles: CSSResultGroup = css`
    ha-card { padding:16px; display:block; }
    .title { all:unset; cursor:pointer; display:block; width:100%; font-size:1.2em; font-weight:500; margin-bottom:10px; color:var(--primary-text-color); }
    .title:focus-visible { outline:2px solid var(--primary-color, #03a9f4); }
    h4 { margin:12px 0 4px; font-size:.8em; font-weight:600; color:var(--secondary-text-color); text-transform:uppercase; letter-spacing:.04em; }
    h4:first-of-type { margin-top:0; }
    .row { display:flex; align-items:center; gap:10px; min-height:36px; padding:4px 0; }
    .row .main { flex:1; min-width:0; overflow-wrap:anywhere; }
    .row small, .muted { color:var(--secondary-text-color); }
    .when { flex:0 0 84px; color:var(--secondary-text-color); font-variant-numeric:tabular-nums; }
    .bar { align-self:stretch; width:4px; border-radius:2px; }
    .dot { display:inline-grid; place-items:center; width:24px; height:24px; border-radius:50%; color:#fff; font-size:10px; font-weight:600; margin-left:2px; }
    .check { min-width:44px; min-height:44px; border-radius:50%; border:2px solid var(--primary-color, #03a9f4); background:none; color:var(--primary-color, #03a9f4); font-size:20px; cursor:pointer; }
    .check.done { background:var(--primary-color, #03a9f4); color:var(--text-primary-color, #fff); }
    .check:disabled { opacity:.5; cursor:default; }
    .done-text { text-decoration:line-through; color:var(--secondary-text-color); }
    .error { color:var(--error-color, #b91c1c); }
    p { margin:4px 0; }`;
}

export class FamilyTodayCard extends FamilyCard {
  static resources = ["calendar"];
  protected render() {
    return this.card(this.s("Family calendar", "Gezinsagenda"), "calendar", () => {
      const days = this.days(1), all = occurrences(this.data.calendar.items || [], days[0], days.at(-1)!)
        .filter(event => !this.config.person || !(event.person_ids || []).length || event.person_ids.includes(this.config.person));
      return html`${days.map(day => {
        const events = eventsOnDay(all, day);
        // With several days, skip the empty ones after today.
        if (!events.length && day !== days[0]) return nothing;
        return html`${days.length > 1 ? html`<h4>${this.dayName(day)}</h4>` : nothing}${events.length ? events.map(event => {
          const category = (this.data.calendar.categories || []).find((value: Item) => value.id === event.category && value.id !== "other");
          const color = category?.color || this.person(event.person_ids?.[0])?.color || (this.data.calendar.sources || []).find((source: Item) => source.id === event.source_id)?.color;
          const past = !event.all_day && new Date(event.occurrence_end) < new Date();
          return html`<div class="row"><span class="bar" style=${`background:${this.color(color)}`}></span><span class="when">${event.all_day ? this.s("All day", "Hele dag") : this.time(event.occurrence_start)}</span><span class=${`main ${past ? "muted" : ""}`}>${event.title}${event.location ? html`<br><small>${event.location}</small>` : nothing}</span><span>${this.dots(event.person_ids)}</span></div>`;
        }) : html`<p class="muted">${this.s("Nothing planned.", "Niets gepland.")}</p>`}`;
      })}`;
    });
  }
}

/** The list view of the calendar page as a card. */
export class FamilyListCard extends FamilyCard {
  static resources = ["calendar"];
  getCardSize() { return 8; }
  // In a sections dashboard the card can be made any size; the list then scrolls.
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6, min_rows: 3 }; }
  private avatar(id: string) {
    const person = this.person(id), picture = person?.profile_picture || person?.avatar_url;
    if (!person) return nothing;
    return picture ? html`<img class="avatar" src=${picture} alt=${person.name} title=${person.name} style=${`--person-color:${this.color(person.color)}`} loading="lazy" referrerpolicy="no-referrer">`
      : html`<span class="avatar" title=${person.name} style=${`--person-color:${this.color(person.color)}`}>${person.initials || person.name?.[0] || "?"}</span>`;
  }
  protected render() {
    return this.card(this.s("Family calendar", "Gezinsagenda"), "calendar", () => {
      const days = this.days(LIST_DAYS), now = new Date(), calendar = this.data.calendar;
      const categories = eventCategories(calendar.categories, (en, nl) => this.s(en, nl));
      const all = occurrences(calendar.items || [], days[0], days.at(-1)!)
        .filter(event => !this.config.person || !(event.person_ids || []).length || event.person_ids.includes(this.config.person));
      // Same choice as on the calendar page: every day, or only days with events.
      const showAll = this.settings.calendar_list_mode === "all";
      return html`<div class="list" tabindex="0" role="region" aria-label=${this.s("Events", "Afspraken")}>${days.map((day, i) => {
        const events = eventsOnDay(all, day), date = dayDate(day);
        if (!events.length && i && !showAll) return nothing;
        return html`<section><h3 class=${i ? "" : "today"}><span>${i < 2 ? this.dayName(day) : date.toLocaleDateString(this.locale, { weekday: "long" })}</span><small>${date.toLocaleDateString(this.locale, { day: "numeric", month: "long" })}</small></h3>
          ${events.length ? events.map(event => {
            const category = categories.find(value => value.id === (event.category || "other")) || categories.at(-1)!;
            const own = this.person(event.person_ids?.[0])?.color || (calendar.sources || []).find((source: Item) => source.id === event.source_id)?.color;
            const color = category.id !== "other" ? category.color : own || category.color;
            const past = !event.all_day && new Date(event.occurrence_end) < now;
            return html`<button class=${`event ${past ? "past" : ""}`} style=${`--event-color:${this.color(color)}`} @click=${() => this.open("calendar")}>
              <span class="time">${event.all_day ? this.s("All day", "Hele dag") : html`${this.time(event.occurrence_start)}<small>${this.time(event.occurrence_end)}</small>`}</span>
              <span class="icon" aria-hidden="true">${category.icon}</span>
              <span class="copy"><strong>${event.title}</strong>${event.location ? html`<small>${event.location}</small>` : nothing}</span>
              <span class="people">${(event.person_ids || []).map((id: string) => this.avatar(id))}</span></button>`;
          }) : html`<p class="muted">${this.s("Nothing planned.", "Niets gepland.")}</p>`}</section>`;
      })}</div>`;
    });
  }
  static styles: CSSResultGroup = [FamilyCard.styles, css`
    :host { display:block; height:100%; }
    ha-card { display:flex; flex-direction:column; height:100%; box-sizing:border-box; padding:0; overflow:hidden; }
    .title { box-sizing:border-box; padding:16px 16px 12px; margin:0; }
    ha-card>p { padding:0 16px 12px; }
    .list { flex:1 1 auto; min-height:0; overflow-y:auto; container-type:inline-size; }
    h3 { position:sticky; top:0; z-index:1; display:flex; justify-content:space-between; align-items:baseline; gap:12px; margin:0; padding:8px 16px; font-size:1.05em; font-weight:600; background:var(--secondary-background-color, #f1f1f1); color:var(--primary-text-color); }
    h3 span::first-letter { text-transform:uppercase; }
    h3.today span { color:var(--primary-color, #03a9f4); }
    h3 small { font-weight:400; color:var(--secondary-text-color); }
    section p { padding:8px 16px; }
    .event { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:12px; width:100%; min-height:52px; padding:8px 16px; color:var(--primary-text-color); border-top:1px solid var(--divider-color, #e0e0e0); }
    h3 + .event { border-top:0; }
    .event:hover { background:var(--secondary-background-color, #f1f1f1); }
    .event:focus-visible, .list:focus-visible { outline:2px solid var(--primary-color, #03a9f4); outline-offset:-2px; }
    .past { opacity:.55; }
    .time { flex:0 0 58px; font-variant-numeric:tabular-nums; }
    .event small { display:block; color:var(--secondary-text-color); }
    .icon { flex:0 0 32px; height:32px; display:grid; place-items:center; border-radius:10px; background:var(--event-color); font-size:17px; }
    .copy { flex:1; min-width:0; overflow-wrap:anywhere; }
    .copy strong { font-weight:600; }
    .people { display:flex; gap:6px; }
    .avatar { width:26px; height:26px; box-sizing:border-box; display:grid; place-items:center; border-radius:50%; object-fit:cover; border:2px solid var(--person-color); background:var(--person-color); color:#fff; font-size:10px; font-weight:600; }
    @container (max-width:380px) {
      .event { gap:8px; padding:8px 12px; }
      .time { flex-basis:46px; }
      .people { gap:0; }
      .avatar + .avatar { margin-left:-10px; }
    }`];
}

export class FamilyMealsCard extends FamilyCard {
  static resources = ["groceries"];
  protected render() {
    const names: Record<string, [string, string]> = { breakfast: ["Breakfast", "Ontbijt"], lunch: ["Lunch", "Lunch"], dinner: ["Dinner", "Avondeten"] };
    return this.card(this.s("What’s for dinner?", "Wat eten we?"), "recipes", () => {
      const days = this.days(3), meals: Item[] = this.data.groceries.meal_slots || [], slots: string[] = this.settings.meal_slots || ["dinner"];
      return html`${days.map(day => {
        const planned = slots.flatMap(slot => meals.filter(meal => meal.day === day && (meal.slot || meal.meal) === slot).map(meal => ({ slot, meal })));
        return html`${days.length > 1 ? html`<h4>${this.dayName(day)}</h4>` : nothing}${planned.length ? planned.map(({ slot, meal }) => html`<div class="row"><span class="when">${this.s(...(names[slot] || [slot, slot]))}</span><span class="main">${meal.title}</span></div>`) : html`<p class="muted">${this.s("Not planned yet.", "Nog niets gepland.")}</p>`}`;
      })}`;
    });
  }
}

export class FamilyChoresCard extends FamilyCard {
  static resources = ["chores"];
  private busy = "";
  private async toggle(chore: Item, done: boolean, day: string) {
    if (this.busy) return;
    this.busy = chore.id; this.requestUpdate();
    const person = this.config.person || activeAssignee(chore) || undefined;
    await this.call(done ? { type: "family_organizer/uncomplete_chore", chore_id: chore.id, day }
      : { type: "family_organizer/complete_chore", chore_id: chore.id, ...(person ? { person_id: person } : {}) });
    this.busy = ""; this.requestUpdate();
  }
  protected render() {
    const person = this.person(this.config.person);
    return this.card(person ? `${this.s("Chores for", "Taakjes van")} ${person.name}` : this.s("Chores", "Taakjes"), "chores", () => {
      const day = iso(new Date()), completions: Item[] = this.data.chores.completions || [];
      const rows = (this.data.chores.items || []).filter((chore: Item) => choreDue(chore, day, !!this.settings.chores_paused))
        .map((chore: Item) => ({ chore, completion: choreCompletion(chore, day, completions) as Item | undefined }))
        // A finished chore stays with who did it, also when the turn has moved on.
        .filter(({ chore, completion }: Item) => !person || (completion ? completion.person_id === person.id : chore.is_free || choreForPerson(chore, person.id)))
        .sort((a: Item, b: Item) => Number(!!a.completion) - Number(!!b.completion));
      const points = person ? completions.filter(value => value.person_id === person.id).reduce((sum, value) => sum + Number(value.points || 0), 0) : 0;
      return html`${person ? html`<p class="muted">🪙 ${Math.floor(Math.max(0, points) / 5)} · 🏆 ${Math.max(0, points) % 5}</p>` : nothing}
        ${rows.length ? rows.map(({ chore, completion }: Item) => {
          const choose = !person && !completion && !activeAssignee(chore);
          return html`<div class="row"><span class=${`main ${completion ? "done-text" : ""}`}>${chore.title}<br><small>${chore.points || 0} ${this.s("pts", "ptn")}${chore.due_time ? ` · ${this.s("before", "vóór")} ${chore.due_time}` : ""}${chore.is_free && !completion ? ` · ${this.s("for anyone", "voor iedereen")}` : ""}</small></span>
            ${person ? nothing : this.dots(completion ? [completion.person_id] : chore.rotate ? [activeAssignee(chore)!] : assigneeIds(chore))}
            <button class=${`check ${completion ? "done" : ""}`} ?disabled=${!!this.busy || choose} title=${choose ? this.s("Open the organizer to choose who did it", "Open de organizer om te kiezen wie het deed") : ""} aria-pressed=${!!completion} aria-label=${`${completion ? this.s("Undo", "Ongedaan maken") : this.s("Check off", "Afvinken")}: ${chore.title}`} @click=${() => void this.toggle(chore, !!completion, day)}>✓</button></div>`;
        }) : html`<p class="muted">${this.s("Nothing to do today.", "Niets te doen vandaag.")}</p>`}`;
    });
  }
}

/** Settings of a card in the dashboard editor. */
export class FamilyCardEditor extends LitElement {
  private config: Item = {};
  private people: Item[] = [];
  private dutch = false;
  private loaded = false;
  setConfig(config: Item) { this.config = { ...config }; this.requestUpdate(); }
  set hass(hass: Hass) {
    this.dutch = String(hass.locale?.language || hass.language || "").startsWith("nl");
    if (this.loaded) return;
    this.loaded = true;
    void hass.callWS<Item>({ type: "family_organizer/list", resource: "people" }).then(value => { this.people = value.items || []; this.requestUpdate(); }).catch(() => { this.loaded = false; });
  }
  private change(key: string, value: string | number) {
    const config = { ...this.config, [key]: value };
    if (value === "" || value === 0) delete config[key];
    this.config = config; this.requestUpdate();
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
  protected render() {
    const type = String(this.config.type || ""), s = (en: string, nl: string) => this.dutch ? nl : en;
    return html`<label>${s("Title (optional)", "Titel (optioneel)")}<input .value=${this.config.title || ""} @change=${(e: Event) => this.change("title", (e.target as HTMLInputElement).value.trim())}></label>
      ${type.endsWith("meals") ? nothing : html`<label>${s("Family member", "Familielid")}<select @change=${(e: Event) => this.change("person", (e.target as HTMLSelectElement).value)}><option value="">${s("Everyone", "Iedereen")}</option>${this.people.map(person => html`<option value=${person.id} ?selected=${person.id === this.config.person}>${person.name}</option>`)}</select></label>`}
      ${type.endsWith("chores") ? nothing : html`<label>${s("Number of days", "Aantal dagen")}<input type="number" min="1" max="14" .value=${String(this.config.days || (type.endsWith("list") ? LIST_DAYS : type.endsWith("meals") ? 3 : 1))} @change=${(e: Event) => this.change("days", Number((e.target as HTMLInputElement).value))}></label>`}`;
  }
  static styles = css`:host { display:grid; gap:14px; } label { display:grid; gap:5px; } input, select { font:inherit; padding:10px; border-radius:6px; border:1px solid var(--divider-color, #ccc); background:var(--card-background-color, #fff); color:var(--primary-text-color, #111); }`;
}

const definitions: [string, CustomElementConstructor, string, string][] = [
  ["family-organizer-today", FamilyTodayCard, "Family Organizer: calendar", "Events of today or the coming days, for everyone or one person."],
  ["family-organizer-list", FamilyListCard, "Family Organizer: calendar list", "The list view of the calendar, for everyone or one person."],
  ["family-organizer-meals", FamilyMealsCard, "Family Organizer: meals", "What is planned to eat in the coming days."],
  ["family-organizer-chores", FamilyChoresCard, "Family Organizer: chores", "Today’s chores to check off, for everyone or one child."],
];
export function registerCards() {
  if (!customElements.get("family-organizer-card-editor")) customElements.define("family-organizer-card-editor", FamilyCardEditor);
  const list = ((window as unknown as { customCards?: Item[] }).customCards ??= []);
  for (const [type, element, name, description] of definitions) {
    if (!customElements.get(type)) customElements.define(type, element);
    if (!list.some(card => card.type === type)) list.push({ type, name, description, preview: true });
  }
}
