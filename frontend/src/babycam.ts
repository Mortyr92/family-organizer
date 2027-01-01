// The baby cam: the live picture and sound of one camera, in the upper part of the screen, until somebody stops it.
// This file is the same in Family Home and Family Organizer. The picture hangs on the page of Home Assistant itself and
// not on one of the two programs, so it goes on without a gap when you go from one to the other.
//
// What matters most here is that nobody trusts a picture that stands still. So it counts the pictures and the sound that
// come in, and as soon as that stops for too long it beeps and says so in red.
import { LitElement, css, html, nothing } from "lit";
import { Live, type BellHass } from "./doorbell";
import { isOurs } from "./kiosk";

/** The choice of the household, kept by Family Home. */
export type BabycamSetting = { on?: boolean; camera?: string };
/** The camera, when the baby cam is switched on and has one. */
export const babycamOf = (setting?: BabycamSetting) => setting?.on && setting.camera ? setting.camera : undefined;

/** Without pictures for this long the baby cam does not work. */
export const SILENT = 20000;
/** Say that it is connecting again after this long, and start a new connection when one does not work this long. */
const STALL = 4000, RETRY = 10000, SLEPT = 10000;

/** Watches one thing that has to keep coming in, such as the pictures. `count` only goes up, and starts again with each connection. */
export class Guard {
  private good: number; private looked: number; private count = 0; private spared = false;
  /** Whether anything came in at all. */
  ever = false;
  constructor(now: number) { this.good = this.looked = now; }
  /** A new connection counts from zero. */
  fresh() { this.count = 0; }
  /** Not now: something else is already wrong. */
  wait(now: number) { this.good = Math.max(this.good, now); }
  /** Tell it what came in; returns how long nothing did. */
  look(count: number, now: number) {
    // The device slept, so nothing could be counted. That is no fault yet, but it only gets one chance.
    if (now - this.looked > SLEPT && !this.spared) { this.spared = true; this.good = Math.max(this.good, now - SILENT / 2); }
    this.looked = now;
    if (count > this.count) { this.count = count; this.good = now; this.ever = true; this.spared = false; }
    return Math.max(0, now - this.good);
  }
}

// What goes on now, shared by both programs through the window; and kept for this tab, so it comes back after a reload.
type Now = { open: boolean; element?: HTMLElement };
const now = () => ((window as { familyBabycam?: Now }).familyBabycam ??= { open: false });
const KEY = "family-babycam", CHANGED = "family-babycam-changed", REFUSE = "family-babycam-refuse";
export const babycamOpen = () => now().open;
/** Hear when it starts or stops. Returns how to stop listening. */
export function watchBabycam(changed: () => void) { window.addEventListener(CHANGED, changed); return () => window.removeEventListener(CHANGED, changed); }
type Start = { camera: string; language: string };
const remember = (value?: Start) => { try { if (value) sessionStorage.setItem(KEY, JSON.stringify(value)); else sessionStorage.removeItem(KEY); } catch { /* Then it does not come back after a reload. */ } };

/** Open it. Call this from a tap: browsers only allow sound after one. */
export function openBabycam(tag: string, hass: BellHass, start: Start) {
  if (now().open) return;
  const element = document.createElement(tag) as FamilyBabycam;
  element.hass = hass; element.camera = start.camera; element.language = start.language;
  Object.assign(now(), { open: true, element }); remember(start); document.body.append(element); tell();
}
/** After a reload it goes on by itself: a baby cam that stays away without a word is worse than one too many. */
export function resumeBabycam(tag: string, hass: BellHass) {
  if (now().open) return;
  let start: Start | null = null; try { start = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch { /* Nothing was open. */ }
  if (start?.camera) openBabycam(tag, hass, start);
}
/** Both pages change with it, and so does kiosk mode: the menu of Home Assistant goes away. */
function tell() { window.dispatchEvent(new CustomEvent(CHANGED)); window.dispatchEvent(new CustomEvent("family-kiosk-changed")); }

/** Ding-dong when it opens, and the beeps when it does not work. */
class Sound {
  private audio?: AudioContext;
  constructor() { try { this.audio = new AudioContext(); } catch { /* Then `works` stays false, and the page says so. */ } }
  get works() { return this.audio?.state === "running"; }
  async wake() { try { await this.audio?.resume(); } catch { /* It needs a tap first. */ } return this.works; }
  private tone(type: OscillatorType, pitch: number, at: number, length: number, loud: number, fade: boolean) {
    const audio = this.audio!, start = audio.currentTime + at, tone = audio.createOscillator(), volume = audio.createGain();
    tone.type = type; tone.frequency.value = pitch; volume.gain.setValueAtTime(0, start); volume.gain.linearRampToValueAtTime(loud, start + 0.01);
    if (fade) volume.gain.exponentialRampToValueAtTime(0.001, start + length); else { volume.gain.setValueAtTime(loud, start + length - 0.01); volume.gain.linearRampToValueAtTime(0, start + length); }
    tone.connect(volume).connect(audio.destination); tone.start(start); tone.stop(start + length);
  }
  chime() { if (this.works) { this.tone("sine", 659, 0.05, 0.7, 0.5, true); this.tone("sine", 523, 0.45, 1, 0.5, true); } }
  beep() { if (this.works) for (const at of [0, 0.22, 0.44]) this.tone("square", 1150, at, 0.14, 0.35, false); }
  end() { void this.audio?.close().catch(() => {}); }
}

/** Fully Kiosk Browser, when its JavaScript interface is switched on. */
type Fully = { turnScreenOn?(): void; getScreenOn?(): boolean; stopScreensaver?(): void; bind?(event: string, code: string): void };
const fully = () => (window as { fully?: Fully }).fully;
type Trouble = "stream" | "lost" | "mute" | "silent";

export class FamilyBabycam extends LitElement {
  static properties = { language: {}, quiet: { state: true }, trouble: { state: true }, running: { state: true }, note: { state: true }, small: { type: Boolean, reflect: true } };
  hass?: BellHass & { panels?: Record<string, unknown>; areas?: Record<string, { name: string } | undefined>; locale?: { time_format?: string } }; camera = ""; language = "en";
  /** How long no picture came in, in milliseconds. */
  quiet = 0;
  /** stream: no picture. lost: the sound stopped. mute: this device may not make sound yet. silent: the camera never gave sound. */
  trouble?: Trouble;
  running = false; note = "";
  /** Only the warning, over the screen that asks for the code of the alarm. */
  small = false;
  private sound = new Sound(); private live?: Live; private stream?: MediaStream; private pictures = new Guard(Date.now()); private voice = new Guard(Date.now());
  private counts = { video: 0, audio: 0 }; private played = -1; private since = 0; private timer = 0; private noted = 0; private poked = 0; private ticked = 0; private chimed = false; private path = ""; private lock?: { release(): Promise<void> };

  private s(en: string, nl: string) { return this.language.startsWith("nl") ? nl : en; }
  private get video() { return this.renderRoot.querySelector("video"); }

  connectedCallback() {
    super.connectedCallback(); this.setAttribute("popover", "manual"); this.keepPath();
    // Home Assistant opens a page by changing the address first. An address that does not change opens nothing.
    for (const name of ["pushState", "replaceState"] as const) { const change = History.prototype[name]; history[name] = (data, title, url) => { if (url && !isOurs(new URL(url, location.href).pathname)) this.say(this.stopFirst, 5000); else { change.call(history, data, title, url); this.keepPath(); } }; }
    window.addEventListener("popstate", this.back);
    for (const name of ["hass-more-info", "show-dialog", "hass-toggle-menu"]) window.addEventListener(name, this.refuse, true);
    window.addEventListener(REFUSE, this.refuse); window.addEventListener("keydown", this.keys, true); window.addEventListener("click", this.tapped, true); window.addEventListener("resize", this.size); document.addEventListener("visibilitychange", this.awake);
    (window as { familyBabycamAwake?: () => void }).familyBabycamAwake = () => { if (now().open) { fully()?.stopScreensaver?.(); fully()?.turnScreenOn?.(); } };
    // The screen of the alarm asks for the same, so both are called.
    try { fully()?.stopScreensaver?.(); for (const event of ["onScreensaverStart", "screenOff"]) fully()?.bind?.(event, "window.familyHomeAwake&&window.familyHomeAwake();window.familyBabycamAwake&&window.familyBabycamAwake()"); } catch { /* Then the tablet decides for itself. */ }
    this.size(); this.raise(); this.awake(); this.timer = window.setInterval(() => this.tick(), 1000);
  }
  disconnectedCallback() {
    clearInterval(this.timer); this.live?.end(); this.sound.end(); void this.lock?.release().catch(() => {}); this.lock = undefined;
    for (const name of ["pushState", "replaceState"] as const) delete (history as Partial<History>)[name];
    window.removeEventListener("popstate", this.back);
    for (const name of ["hass-more-info", "show-dialog", "hass-toggle-menu"]) window.removeEventListener(name, this.refuse, true);
    window.removeEventListener(REFUSE, this.refuse); window.removeEventListener("keydown", this.keys, true); window.removeEventListener("click", this.tapped, true); window.removeEventListener("resize", this.size); document.removeEventListener("visibilitychange", this.awake);
    document.documentElement.style.removeProperty("--babycam"); document.documentElement.style.removeProperty("--babycam-zoom"); super.disconnectedCallback();
  }
  protected firstUpdated() { void this.unmute(); this.connect(); }
  private stop = () => { remember(); Object.assign(now(), { open: false, element: undefined }); this.remove(); tell(); };

  // ---- The picture and the sound ----
  /** A new connection; the old one is closed first. */
  private connect() {
    this.live?.end(); const live = this.live = new Live(), stream = this.stream = new MediaStream(); this.since = Date.now(); this.counts = { video: 0, audio: 0 }; this.pictures.fresh(); this.voice.fresh();
    // When it is refused at once, the next try follows after a few seconds.
    const lost = () => { if (this.live === live) this.since = Math.min(this.since, Date.now() - RETRY + 3000); };
    const video = this.video; if (video) { video.srcObject = stream; this.play(); }
    if (this.hass) live.start(this.hass, this.camera, stream, lost).catch(lost); else lost();
  }
  /** Always with sound. Where the browser does not allow that yet, the picture at least runs, and the page asks for a tap. */
  private play() {
    const video = this.video; if (!video) return; video.volume = 1;
    video.play().catch((error: Error) => { if (error?.name === "NotAllowedError" && !video.muted) { video.muted = true; video.play().catch(() => {}); } });
  }
  private async unmute() {
    const video = this.video; if (video) { video.muted = false; this.play(); }
    if (await this.sound.wake() && !this.chimed && this.isConnected) { this.chimed = true; this.sound.chime(); } this.judge(Date.now());
  }

  // ---- Every second ----
  private tick() {
    const time = Date.now(), slept = this.ticked && time - this.ticked > SILENT ? time - this.ticked : 0; this.ticked = time;
    const hass = (document.querySelector("home-assistant") as { hass?: FamilyBabycam["hass"] } | null)?.hass; if (hass) this.hass = hass;
    if (slept) this.say(this.s(`This device slept for ${Math.round(slept / 60000) || 1} min. The baby cam did not watch then.`, `Dit apparaat heeft ${Math.round(slept / 60000) || 1} min geslapen. De babycam lette toen niet op.`), 30000);
    if (this.note && time > this.noted) this.note = "";
    this.keepPath();
    const live = this.live; void live?.received().then(counts => { if (live === this.live) this.counts = counts; }, () => {});
    const video = this.video; if (video?.paused) this.play();
    this.judge(time, true); if (["stream", "lost"].includes(this.trouble || "")) this.sound.beep();
    if (this.quiet > STALL && time - this.since > RETRY) this.connect();
    // Nobody has to think that the room is empty: the photo frame and other screensavers wait.
    if (time - this.poked > 10000) { this.poked = time; window.dispatchEvent(new Event("touchmove")); }
    try { if (fully()?.getScreenOn?.() === false) fully()?.turnScreenOn?.(); } catch { /* Then the tablet decides for itself. */ }
    this.keepOnTop(); this.requestUpdate();
  }
  private judge(time: number, counted = false) {
    const video = this.video, moves = !!video && !video.paused && video.currentTime !== this.played;
    if (counted) {
      if (video) this.played = video.currentTime;
      // A picture that came in but is not shown is no picture.
      this.quiet = this.pictures.look(moves ? this.counts.video : 0, time); this.running = this.pictures.ever && this.quiet < STALL;
      // Without a picture that is what is wrong; the sound then gets its own time once the picture is back.
      if (!this.running) this.voice.wait(time); this.still = this.voice.look(this.counts.audio, time);
    }
    this.trouble = this.quiet > SILENT ? "stream" : !this.sound.works || video?.muted ? "mute" : this.still > SILENT && this.running ? this.voice.ever ? "lost" : "silent" : undefined;
  }
  /** How long no sound came in. */
  private still = 0;

  // ---- The screen ----
  private awake = () => {
    if (document.visibilityState !== "visible") return; const wake = (navigator as { wakeLock?: { request(type: "screen"): Promise<{ release(): Promise<void> }> } }).wakeLock;
    wake?.request("screen").then(lock => { if (this.isConnected) this.lock = lock; else void lock.release(); }, () => {});
  };
  private size = () => {
    const root = document.documentElement.style, wide = innerWidth >= 900; root.setProperty("--babycam", "min(60vh, 56.25vw + 52px)"); root.setProperty("--babycam-zoom", wide ? "0.8" : "1");
  };
  private raise() { const popover = this as unknown as { showPopover?(): void; hidePopover?(): void }; try { if (this.matches(":popover-open")) popover.hidePopover?.(); popover.showPopover?.(); } catch { /* An older browser; then it is above the page, but below a window on it. */ } }
  /** A window of one of the programs must not cover the picture. On a screen that is locked with the alarm only the warning comes through. */
  private keepOnTop() {
    const locked = localStorage.getItem("family-home-locked") === "1", warn = this.trouble === "stream" || this.trouble === "lost";
    this.small = locked && warn; if (locked && !warn) return;
    const box = this.getBoundingClientRect(); if (locked || document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2) !== this) this.raise();
  }
  /** Also works while a window is open on the page below, because then the browser gives every tap to that window. */
  private tapped = (event: MouseEvent) => {
    if (!this.sound.works || this.video?.muted) void this.unmute();
    const box = this.renderRoot.querySelector(".stop")?.getBoundingClientRect(); if (this.small || !box || event.composedPath().includes(this)) return;
    if (event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom) { event.preventDefault(); event.stopImmediatePropagation(); this.stop(); }
  };

  // ---- Only these two programs while it runs ----
  private keepPath() { if (isOurs(location.pathname)) this.path = location.pathname + location.search + location.hash; }
  /** The button Back of the browser can still leave the two programs; then straight back again. */
  private back = () => { if (isOurs(location.pathname)) this.keepPath(); else if (this.path) { this.say(this.stopFirst, 5000); this.go(this.path); } };
  private get stopFirst() { return this.s("Stop the baby cam first to open Home Assistant.", "Stop eerst de babycam om Home Assistant te openen."); }
  private refuse = (event: Event) => { if (event.type !== REFUSE) event.stopImmediatePropagation(); this.say(this.stopFirst, 5000); };
  /** The letters that open the search of Home Assistant. Typing in a field stays as it is. */
  private keys = (event: KeyboardEvent) => {
    const at = event.composedPath()[0] as HTMLElement; if (at?.matches?.("input,textarea,select,[contenteditable]")) return;
    if (event.key.length === 1 && event.key !== " ") event.stopImmediatePropagation();
  };
  private say(note: string, long: number) { this.note = note; this.noted = Date.now() + long; }
  private go(path: string) { if (location.pathname.startsWith(path)) return; history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }

  private warning() {
    const seconds = Math.round(this.quiet / 1000), long = seconds < 120 ? this.s(`${seconds} seconds`, `${seconds} seconden`) : this.s(`${Math.floor(seconds / 60)} minutes`, `${Math.floor(seconds / 60)} minuten`);
    const tap = this.sound.works ? "" : this.s(" Tap the screen for the sound of the alarm.", " Tik op het scherm voor het alarmgeluid.");
    const [icon, title, text] = ({
      stream: ["mdi:video-off", this.s("The baby cam does not work", "De babycam werkt niet"), this.s(`The stream is not running: no picture for ${long}. It keeps trying to connect.${tap}`, `De stream loopt niet: al ${long} geen beeld. Er wordt steeds opnieuw verbinding gemaakt.${tap}`)],
      lost: ["mdi:volume-off", this.s("The sound stopped", "Het geluid is weggevallen"), this.s("There is a picture, but you cannot hear your baby.", "Er is beeld, maar je hoort je baby niet.")],
      silent: ["mdi:volume-off", this.s("This camera gives no sound", "Deze camera geeft geen geluid"), this.s("There is a picture, but you cannot hear your baby. Check whether sound is switched on in the camera.", "Er is beeld, maar je hoort je baby niet. Controleer of het geluid in de camera aan staat.")],
      mute: ["mdi:volume-off", this.s("The sound is off", "Het geluid staat uit"), this.s("Tap the screen to switch it on. This device does not allow sound, or the alarm, before that.", "Tik op het scherm om het aan te zetten. Tot dan staat dit apparaat geen geluid en geen alarm toe.")],
    } as Record<Trouble, [string, string, string]>)[this.trouble!];
    return html`<div class="warning" role="alert"><ha-icon icon=${icon}></ha-icon><div><b>${title}</b><span>${text}</span></div></div>`;
  }
  render() {
    const state = this.hass?.states?.[this.camera], entity = this.hass?.entities?.[this.camera], area = this.hass?.areas?.[entity?.area_id || this.hass?.devices?.[entity?.device_id || ""]?.area_id || ""]?.name, twelve = this.hass?.locale?.time_format === "12";
    const programs = [["/family-home", "mdi:home-city", this.s("House", "Huis")], ["/family-organizer", "mdi:account-group", this.s("Family", "Gezin")]].filter(([path]) => this.hass?.panels?.[path.slice(1)]);
    const lagging = !this.running && this.trouble !== "stream";
    return html`<div class="view"><video class=${this.running ? "" : "old"} autoplay playsinline></video>
        <header><i class=${this.running ? "on" : ""}></i><b>BABYcam</b><span>${area || state?.attributes.friendly_name || ""}</span><time>${new Date().toLocaleTimeString(this.language, { hour: twelve ? "numeric" : "2-digit", minute: "2-digit", ...(twelve ? { hour12: true } : { hourCycle: "h23" }) })}</time></header>
        <button type="button" class="stop" @click=${this.stop}><ha-icon icon="mdi:stop"></ha-icon>Stop</button>
        ${this.trouble ? this.warning() : lagging ? html`<p class="wait" role="status"><i class="turn"></i>${this.pictures.ever ? this.s("No picture, connecting again…", "Geen beeld, opnieuw verbinden…") : this.s("Connecting…", "Verbinden…")}</p>` : nothing}
        ${this.note ? html`<p class="note" role="status">${this.note}</p>` : nothing}</div>
      ${programs.length ? html`<nav aria-label=${this.s("Programs", "Programma’s")}>${programs.map(([path, icon, name]) => { const active = location.pathname.startsWith(path); return html`<button type="button" class=${active ? "active" : ""} aria-current=${active ? "page" : nothing} @click=${() => this.go(path)}><ha-icon icon=${icon}></ha-icon>${name}</button>`; })}</nav>` : nothing}`;
  }
  static styles = css`
    :host { position:fixed; inset:0 0 auto 0; z-index:2147483000; display:flex; flex-direction:column; box-sizing:border-box; width:100vw; max-width:none; height:var(--babycam); max-height:none; margin:0; padding:0; border:0; overflow:hidden; background:#000; color:#fff; font:16px/1.4 Inter,"Segoe UI",system-ui,sans-serif; }
    .view { position:relative; flex:1; min-height:0; } video { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; } video.old { opacity:.25; filter:grayscale(1); }
    header { position:absolute; top:0; left:0; right:0; display:flex; align-items:center; gap:10px; min-height:60px; padding:max(8px,env(safe-area-inset-top)) 130px 20px max(16px,env(safe-area-inset-left)); background:linear-gradient(#000a,transparent); text-shadow:0 1px 4px #000; pointer-events:none; } header b { font-size:18px; } header span { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } header time { font-variant-numeric:tabular-nums; opacity:.85; }
    header i { flex:none; width:11px; height:11px; border-radius:50%; background:#e5484d; } header i.on { background:#3ddc84; }
    ha-icon { --mdc-icon-size:24px; display:inline-grid; place-items:center; flex:none; }
    button { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:44px; padding:0 18px; border:0; border-radius:14px; background:transparent; color:#fff; font:inherit; font-weight:700; cursor:pointer; touch-action:manipulation; } button:focus-visible { outline:3px solid #ffe600; outline-offset:-3px; }
    .stop { position:absolute; z-index:3; top:max(10px,env(safe-area-inset-top)); right:max(10px,env(safe-area-inset-right)); min-height:52px; background:#d3121a; box-shadow:0 2px 12px #000a; }
    .warning { position:absolute; z-index:2; left:50%; top:50%; transform:translate(-50%,-50%); display:flex; align-items:center; gap:16px; box-sizing:border-box; width:min(620px,calc(100% - 24px)); padding:16px 20px; border:3px solid #fff; border-radius:18px; background:#d3121a; box-shadow:0 10px 50px #000; } .warning ha-icon { --mdc-icon-size:44px; } .warning b { display:block; font-size:clamp(19px,3vw,26px); line-height:1.2; } .warning span { display:block; margin-top:4px; }
    .wait,.note { position:absolute; left:50%; bottom:14px; transform:translateX(-50%); display:flex; align-items:center; gap:10px; box-sizing:border-box; width:max-content; max-width:calc(100% - 24px); margin:0; padding:9px 16px; border-radius:14px; background:#000c; } .note { z-index:3; background:#ffe600; color:#111; font-weight:600; }
    .turn { width:16px; height:16px; border:3px solid #fff5; border-top-color:#fff; border-radius:50%; animation:turn 1s linear infinite; } @keyframes turn { to { transform:rotate(1turn); } }
    nav { flex:none; display:flex; justify-content:center; gap:8px; height:52px; box-sizing:border-box; padding:4px 10px; background:#15171b; } nav button { min-width:120px; color:#c9ced8; } nav button.active { background:#31353e; color:#fff; }
    :host([small]) { height:auto; background:transparent; padding:10px; } :host([small]) .view { min-height:130px; } :host([small]) :is(video,header,.stop,.note,nav) { display:none; }
    @media(max-height:480px) { :host(:not([small])) { height:100vh; height:100dvh; } nav { height:46px; } nav button { min-height:38px; } }
    @media(max-width:480px) { :host(:not([small])) .warning { top:auto; bottom:8px; transform:translateX(-50%); } .warning { gap:12px; padding:10px 14px; } .warning ha-icon { --mdc-icon-size:32px; } .warning span { font-size:14px; } }
  `;
}
export function defineBabycam(tag: string) { if (!customElements.get(tag)) customElements.define(tag, class extends FamilyBabycam {}); }

/** For the page of a program: as long as the baby cam runs, it is small, below the picture. Put the attribute `babycam` on the page. */
export const babycamPage = css`
  :host([babycam]) { --full:calc((100vh - var(--babycam)) / var(--babycam-zoom)); display:block; zoom:var(--babycam-zoom); box-sizing:border-box; height:var(--full); min-height:0; margin-top:calc(var(--babycam) / var(--babycam-zoom)); overflow:auto; }
  @supports(height:1dvh) { :host([babycam]) { --full:calc((100dvh - var(--babycam)) / var(--babycam-zoom)); } }
  :host([babycam]) .top-bar { display:none; }
  :host([babycam]) dialog { max-height:calc(var(--full) - 12px); margin-top:auto; margin-bottom:6px; }
`;
