// Kiosk mode: only Family Home and Family Organizer on the screen, without the menu of Home Assistant.
// This file is the same in both programs. The choice is kept for each device, and what goes on right now is shared
// through the window, so both do the same when you go from one to the other.
const KEY = "family-organizer-kiosk", CHANGED = "family-kiosk-changed", BACK = 60000;
const PANELS = ["/family-home", "/family-organizer"];
/** What people do on a screen. */
const USE = ["pointerdown", "pointermove", "keydown", "wheel", "touchmove"];

export type KioskHass = { kioskMode?: boolean; dockedSidebar?: string; auth?: { external?: { config?: { hasSidebar?: boolean } } } };
/** `free`: the menu of Home Assistant is there for a while. `hid`: we took it away, so we have to bring it back. */
type Now = { free: boolean; hid: boolean; used: number; begun: boolean };
/** As long as the baby cam runs (babycam.ts), the menu of Home Assistant stays away, also without kiosk mode. */
const babycam = () => !!(window as { familyBabycam?: { open: boolean } }).familyBabycam?.open;
const now = () => ((window as { familyKiosk?: Now }).familyKiosk ??= { free: false, hid: false, used: 0, begun: false });

export const readKiosk = () => localStorage.getItem(KEY) === "on";
export function saveKiosk(on: boolean) { localStorage.setItem(KEY, on ? "on" : "off"); now().free = false; window.dispatchEvent(new CustomEvent(CHANGED)); }
/** Whether a path is a page of one of the two programs. */
export const isOurs = (path: string) => PANELS.some(panel => path === panel || path.startsWith(`${panel}/`));
/** Home Assistant can hide its menu since version 2026.1. */
export const canKiosk = (hass?: KioskHass) => !!hass && "kioskMode" in hass;

/** Kiosk mode for one of the two pages. Connect and disconnect it together with the page. */
export class Kiosk {
  private timer = 0; private alive = false;
  private page: HTMLElement & { requestUpdate(): void }; private hass: () => KioskHass | undefined;
  constructor(page: HTMLElement & { requestUpdate(): void }, hass: () => KioskHass | undefined) { this.page = page; this.hass = hass; }
  /** The menu of Home Assistant is on the screen, and goes away again by itself. */
  get open() { return readKiosk() && now().free; }

  connect() {
    if (this.alive) return; this.alive = true;
    const state = now();
    // Straight into kiosk mode when the screen starts here. Who comes from another page of Home Assistant keeps the menu for a minute.
    if (!state.begun) { state.begun = true; const start = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.name; state.free = !(start && isOurs(new URL(start).pathname)) && performance.now() > 15000; }
    state.used = Date.now();
    for (const name of USE) window.addEventListener(name, this.use, { passive: true, capture: true });
    window.addEventListener(CHANGED, this.changed); window.addEventListener("storage", this.stored);
    this.apply();
  }
  disconnect() {
    if (!this.alive) return; this.alive = false; clearTimeout(this.timer);
    for (const name of USE) window.removeEventListener(name, this.use, { capture: true });
    window.removeEventListener(CHANGED, this.changed); window.removeEventListener("storage", this.stored);
    // On any other page of Home Assistant the menu has to be there, or there would be no way back.
    setTimeout(() => { if (isOurs(location.pathname)) return; if (readKiosk()) now().free = true; if (now().hid) this.hide(false); });
  }
  /** Do what was chosen; also call it when the page gets its first connection with Home Assistant. */
  apply() {
    clearTimeout(this.timer); if (!this.alive || !canKiosk(this.hass())) return;
    const state = now(), hide = babycam() || (readKiosk() && !state.free);
    if (hide !== state.hid || (hide && !this.hass()!.kioskMode)) this.hide(hide);
    if (this.open) this.wait(); this.page.requestUpdate();
  }
  /** The button Home Assistant: shows the menu, or takes it away again. Without kiosk mode it does what it always did. */
  press() {
    if (babycam()) { window.dispatchEvent(new CustomEvent("family-babycam-refuse")); return; }
    const state = now(); if (!readKiosk() || !canKiosk(this.hass())) return this.menu();
    // On a phone the menu slides over the page and closes by a tap next to it, so there the button always opens it.
    const over = this.over; state.free = over || !state.free; state.used = Date.now(); this.apply(); if (over) this.menu(true);
  }
  private get over() { const hass = this.hass(); return matchMedia("(max-width: 870px)").matches || hass?.dockedSidebar === "always_hidden" || !!hass?.auth?.external?.config?.hasSidebar; }
  private menu(open?: boolean) { this.page.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true, detail: open === undefined ? {} : { open } })); }
  private hide(enable: boolean) { now().hid = enable; window.dispatchEvent(new CustomEvent("hass-kiosk-mode", { detail: { enable } })); }
  private use = () => { now().used = Date.now(); };
  private changed = () => this.apply();
  private stored = (event: StorageEvent) => { if (!event.key || event.key === KEY) { now().free = false; this.apply(); } };
  /** Back to kiosk mode after a minute in which nobody touched the screen. */
  private wait() {
    const left = now().used + BACK - Date.now();
    this.timer = window.setTimeout(() => { if (now().used + BACK > Date.now()) return this.wait(); now().free = false; if (this.over) this.menu(false); this.apply(); }, Math.max(left, 0));
  }
}
