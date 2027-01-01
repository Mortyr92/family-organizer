// Shared by Family Home and Family Organizer: this file is the same in both. The bar at the top of both pages: the time and
// the date, what the other one has to tell (the agenda in the house, the washing machine in the agenda), and the weather,
// doors and climate. Each page gives it its own name with defineBar().
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import type { Chip, News, Tone } from "./family-news";

// A greeting without a name: a panel on the wall belongs to nobody in particular.
type Hass = { callService?: unknown };
const tones: Record<Tone, string> = { info: "var(--blue,#60a5fa)", run: "var(--orange,#f0a15e)", done: "var(--green,#4ade80)", warn: "#e0932f", bad: "#e5484d" };

export class FamilyBar extends LitElement {
  static properties = { hass: { attribute: false }, news: { attribute: false }, chips: { attribute: false }, language: {}, twelve: { type: Boolean }, newsTitle: { attribute: "news-title" }, babycam: { type: Boolean }, dark: { type: Boolean }, now: { state: true }, open: { state: true } };
  hass?: Hass;
  news: News[] = [];
  chips: Chip[] = [];
  language = "en";
  twelve = false;
  /** What the middle part is about, for screen readers: "Family Organizer" or "Family Home". */
  newsTitle = "";
  /** Show the button of the baby cam. It sends `babycam`. */
  babycam = false;
  dark = false;
  now = new Date();
  /** The button whose list is open. */
  open?: string;
  private timer = 0;

  private s(en: string, nl: string) { return this.language.startsWith("nl") ? nl : en; }
  connectedCallback() { super.connectedCallback(); this.timer = window.setInterval(() => { const now = new Date(); if (now.getMinutes() !== this.now.getMinutes()) this.now = now; }, 5000); window.addEventListener("click", this.away); }
  disconnectedCallback() { clearInterval(this.timer); window.removeEventListener("click", this.away); super.disconnectedCallback(); }
  private away = (event: Event) => { if (this.open && !event.composedPath().includes(this)) this.open = undefined; };
  protected willUpdate(changed: PropertyValues) { if (changed.has("chips") && this.open && !this.chips.some(chip => chip.key === this.open && chip.list?.length)) this.open = undefined; }

  private go(path: string) { history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
  private more(entity: string) { this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: entity } })); }
  private pick(thing: News | Chip) {
    if ("list" in thing && thing.list?.length) { this.open = this.open === thing.key ? undefined : thing.key; return; }
    if ("path" in thing && thing.path) this.go(thing.path); else if (thing.entity) this.more(thing.entity);
  }

  render() {
    const hour = this.now.getHours();
    const greeting = hour < 6 ? this.s("Good night", "Goedenacht") : hour < 12 ? this.s("Good morning", "Goedemorgen") : hour < 18 ? this.s("Good afternoon", "Goedemiddag") : this.s("Good evening", "Goedenavond");
    const time = this.now.toLocaleTimeString(this.language, { hour: this.twelve ? "numeric" : "2-digit", minute: "2-digit", ...(this.twelve ? { hour12: true } : { hourCycle: "h23" }) });
    const news = this.news.slice(0, 3), more = this.news.length - news.length;
    return html`<header class=${`bar ${this.babycam ? "with-baby" : ""}`}>
      <div class="when"><div class="hello">${greeting}</div><div class="clock"><time datetime=${this.now.toISOString()}>${time}</time><span>${this.now.toLocaleDateString(this.language, { weekday: "long", day: "numeric", month: "long" })}</span></div></div>
      <div class="news" role="list" aria-label=${this.newsTitle}>${news.map(item => html`<button role="listitem" class="item" style=${`--tone:${tones[item.tone]}`} ?disabled=${!item.path && !item.entity} @click=${() => this.pick(item)}><span class="dot"><ha-icon icon=${item.icon}></ha-icon></span><span class="words"><b>${item.text}</b>${item.detail ? html`<small>${item.detail}</small>` : nothing}</span></button>`)}${more > 0 ? html`<span class="more">+${more}</span>` : nothing}</div>
      <div class="chips">${this.chips.map(chip => html`<div class="holder"><button class=${`chip ${chip.tone}`} style=${`--tone:${tones[chip.tone]}`} aria-expanded=${chip.list?.length ? this.open === chip.key : nothing} ?disabled=${!chip.entity && !chip.list?.length} @click=${() => this.pick(chip)}><span class="dot"><ha-icon icon=${chip.icon}></ha-icon></span><span class="words"><b>${chip.text}</b>${chip.detail ? html`<small>${chip.detail}</small>` : nothing}</span></button>
        ${this.open === chip.key && chip.list?.length ? html`<div class="list" role="menu">${chip.list.map(row => html`<button role="menuitem" @click=${() => { this.open = undefined; this.more(row.entity); }}><span>${row.name}</span>${row.value ? html`<small>${row.value}</small>` : nothing}</button>`)}</div>` : nothing}</div>`)}</div>
      ${this.babycam ? html`<button class=${`baby ${this.dark ? "dark" : "light"}`} @click=${() => this.dispatchEvent(new CustomEvent("babycam"))}><ha-icon icon="mdi:baby-face-outline"></ha-icon><b>BABYcam</b></button>` : nothing}
    </header>`;
  }

  static styles = css`
    :host { display:block; container-type:inline-size; color:var(--text); font:14px/1.4 Inter,"Segoe UI",system-ui,-apple-system,sans-serif; }
    .bar { display:grid; grid-template-columns:auto minmax(0,1fr) auto; grid-template-areas:"when news chips"; align-items:center; gap:16px 22px; padding:14px 20px; border:1px solid var(--line); border-radius:22px; background:var(--panel, var(--surface)); box-shadow:var(--shadow, none); }
    .hello { color:var(--muted); font-size:14px; font-weight:500; white-space:nowrap; }
    .clock { display:flex; align-items:baseline; gap:0 12px; flex-wrap:wrap; }
    time { font-size:44px; line-height:1.05; font-weight:700; letter-spacing:-1.5px; font-variant-numeric:tabular-nums; color:transparent; background:var(--clock, linear-gradient(var(--text), var(--text))); -webkit-background-clip:text; background-clip:text; }
    .clock span { color:var(--muted); font-size:15px; font-weight:500; white-space:nowrap; }
    button { display:flex; align-items:center; gap:10px; min-height:52px; padding:7px 14px 7px 7px; border:1px solid var(--line); border-radius:16px; background:var(--row, var(--soft)); color:inherit; font:inherit; text-align:left; cursor:pointer; }
    button:disabled { cursor:default; opacity:1; } button:not(:disabled):hover { border-color:var(--tone); } button:focus-visible { outline:2px solid var(--tone); outline-offset:2px; }
    .dot { display:grid; place-items:center; flex:none; width:36px; height:36px; border-radius:11px; background:color-mix(in srgb, var(--tone) 20%, transparent); color:var(--tone); } .dot ha-icon { --mdc-icon-size:20px; }
    .words { display:grid; min-width:0; } .words b { font-weight:700; font-size:14px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .words small { color:var(--muted); font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .when { grid-area:when; } .news { grid-area:news; display:flex; gap:8px; min-width:0; overflow-x:auto; scrollbar-width:none; } .news::-webkit-scrollbar { display:none; } .item { flex:1 1 0; min-width:190px; max-width:290px; } .more { align-self:center; color:var(--muted); font-weight:700; }
    .chips { grid-area:chips; display:flex; flex-wrap:wrap; justify-content:flex-end; gap:8px; } .holder { position:relative; } .chip { min-width:0; max-width:230px; } .holder { flex:none; min-width:0; }
    .chip.warn,.chip.bad { border-color:var(--tone); background:color-mix(in srgb, var(--tone) 14%, var(--row, var(--soft))); }
    .baby { grid-area:baby; align-self:stretch; flex-direction:column; justify-content:center; gap:6px; min-width:132px; min-height:64px; padding:10px 16px; border:0; border-radius:18px; font-size:17px; letter-spacing:.2px; } .baby b { font-weight:800; } .baby ha-icon { --mdc-icon-size:34px; display:inline-grid; place-items:center; } .baby.dark { background:#ffe600; color:#111; } .baby.light { background:#0057ff; color:#fff; } .baby:focus-visible { outline:3px solid var(--text); }
    .with-baby { grid-template-columns:auto minmax(0,1fr) auto auto; grid-template-areas:"when news chips baby"; }
    .list { position:absolute; right:0; top:calc(100% + 6px); z-index:20; display:grid; gap:4px; min-width:230px; max-height:320px; overflow:auto; padding:6px; border:1px solid var(--line); border-radius:14px; background:var(--surface); box-shadow:0 18px 40px rgba(0,0,0,.3); }
    .list button { justify-content:space-between; min-height:42px; padding:6px 12px; border:0; } .list small { color:var(--muted); }
    @container (max-width: 1750px) { .bar { grid-template-columns:auto minmax(0,1fr); grid-template-areas:"when chips" "news news"; } .with-baby { grid-template-columns:auto minmax(0,1fr) auto; grid-template-areas:"when chips baby" "news news baby"; } }
    @container (max-width: 700px) { .bar { grid-template-columns:1fr; grid-template-areas:"when" "news" "chips"; gap:12px; padding:12px 14px; } .with-baby { grid-template-columns:minmax(0,1fr) auto; grid-template-areas:"when baby" "news news" "chips chips"; } .baby { min-width:112px; padding:8px 12px; font-size:16px; } .baby ha-icon { --mdc-icon-size:28px; } .news { flex-direction:column; overflow:visible; } .item { max-width:none; min-width:0; } .item:nth-child(n+3) { display:none; } time { font-size:36px; } .item { flex:1 1 100%; } .chips { flex-wrap:nowrap; justify-content:flex-start; overflow-x:auto; scrollbar-width:none; margin:0 -14px; padding:0 14px 2px; } .holder,.chip { flex:none; } .list { position:fixed; left:14px; right:14px; top:auto; } }
    @media (prefers-reduced-motion: no-preference) { button { transition:border-color .15s; } }
  `;
}
/** Give the bar a name of its own on each page, so two versions never meet. */
export function defineBar(tag: string) { if (!customElements.get(tag)) customElements.define(tag, class extends FamilyBar {}); }
