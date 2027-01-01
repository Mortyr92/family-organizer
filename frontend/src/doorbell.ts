// The doorbell: when somebody rings, its camera fills the screen.
// This file is the same in Family Home and Family Organizer. Each page gives it its own name with defineDoorbell(). The
// choice is kept for each device, and what goes on right now is shared through the window, so the picture stays when you
// go from one program to the other.
import { LitElement, css, html, nothing, type PropertyValues } from "lit";

type State = { entity_id: string; state: string; last_changed?: string; attributes: Record<string, any> };
type States = Record<string, State | undefined>;
type Entry = { device_id?: string | null; area_id?: string | null; translation_key?: string | null };
type Registry = { entities?: Record<string, Entry | undefined>; devices?: Record<string, { area_id?: string | null } | undefined> };
export type BellHass = Registry & {
  states?: States;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
  connection?: { subscribeMessage(callback: (message: any) => void, message: Record<string, unknown>): Promise<() => void> };
};

// What this device does.
const KEY = "family-doorbell", SHOW = "family-doorbell-show";
/** Without a camera the one that belongs to the doorbell is looked up. */
export type BellChoice = { on: boolean; camera: string; seconds: number };
export const bellSeconds = [30, 60, 120, 300];
export function readBell(): BellChoice {
  let value: Partial<BellChoice> | null = null; try { value = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { /* Then it is as if nothing was chosen. */ }
  return { on: value?.on !== false, camera: typeof value?.camera === "string" ? value.camera : "", seconds: bellSeconds.includes(value?.seconds as number) ? value!.seconds! : 60 };
}
export const saveBell = (change: Partial<BellChoice>) => localStorage.setItem(KEY, JSON.stringify({ ...readBell(), ...change }));
/** Show it now, as if somebody rings. */
export const showBell = () => window.dispatchEvent(new CustomEvent(SHOW));

const RINGS = ["visitor", "doorbell", "ding"];
/** Everything that says that somebody rings: a doorbell event, or the sensor of a doorbell such as the one of Reolink. */
export function findBells(states: States = {}, registry: Registry = {}) {
  return Object.values(states).filter((state): state is State => {
    if (!state) return false; const [domain, name] = state.entity_id.split(".");
    if (domain === "event") return state.attributes.device_class === "doorbell";
    return domain === "binary_sensor" && (RINGS.includes(registry.entities?.[state.entity_id]?.translation_key || "") || RINGS.some(ring => name.endsWith(`_${ring}`)));
  }).map(state => state.entity_id);
}
/** When it rang, as Home Assistant writes it down; empty as long as nobody rings. */
export function rangAt(state?: State) {
  if (!state) return "";
  if (state.entity_id.startsWith("event.")) return Number.isNaN(Date.parse(state.state)) || state.attributes.event_type === "motion" ? "" : state.state;
  return state.state === "on" ? state.last_changed || "on" : "";
}
/** The camera of a doorbell: of the same device, in the same area, or with a name that says so. */
export function cameraFor(bell: string | undefined, states: States = {}, registry: Registry = {}) {
  const entry = (id: string) => registry.entities?.[id], area = (id: string) => entry(id)?.area_id || registry.devices?.[entry(id)?.device_id || ""]?.area_id;
  const scored = Object.values(states).filter((state): state is State => !!state && state.entity_id.startsWith("camera.") && state.state !== "unavailable").map(({ entity_id: id, attributes }) => ({
    id, score: (bell && entry(bell)?.device_id && entry(bell)!.device_id === entry(id)?.device_id ? 4 : 0) + (/deurbel|door ?bell/i.test(`${id} ${attributes.friendly_name || ""}`) ? 3 : 0) + (bell && area(bell) && area(bell) === area(id) ? 2 : 0),
  }));
  return scored.filter(({ score }) => score).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))[0]?.id;
}

/** `seen`: the last time each doorbell rang that was noticed. `until`: how long the picture stays. */
type Now = { seen: Record<string, string>; until: number; bell?: string; at: number };
const now = () => ((window as { familyDoorbell?: Now }).familyDoorbell ??= { seen: {}, until: 0, at: 0 });
/** Which doorbell rings now and was not noticed before. Right after the page opens only if it was less than half a minute ago. */
export function newRing(bells: string[], states: States, seen: Record<string, string>, time = Date.now()) {
  let found: string | undefined;
  for (const id of bells) {
    const at = rangAt(states[id]), first = !(id in seen); if (at ? seen[id] === at : !first) continue;
    seen[id] = at; if (at && (!first || Math.abs(time - Date.parse(at)) < 30000)) found = id;
  }
  return found;
}

/** Live video of Home Assistant over WebRTC. */
export class Live {
  private pc?: RTCPeerConnection; private stop?: () => void; private ended = false;
  async start(hass: BellHass, camera: string, stream: MediaStream, lost: () => void) {
    const config = await hass.callWS<{ configuration?: RTCConfiguration; dataChannel?: string; getCandidatesUpfront?: boolean }>({ type: "camera/webrtc/get_client_config", entity_id: camera });
    if (this.ended) return; const pc = this.pc = new RTCPeerConnection(config.configuration); let session = "", waiting: RTCIceCandidate[] = [], remote: Promise<unknown> = Promise.resolve();
    const send = (candidate: RTCIceCandidate) => void hass.callWS({ type: "camera/webrtc/candidate", entity_id: camera, session_id: session, candidate: candidate.toJSON() }).catch(() => {});
    if (config.dataChannel) pc.createDataChannel(config.dataChannel);
    for (const kind of ["audio", "video"]) pc.addTransceiver(kind, { direction: "recvonly" });
    pc.ontrack = event => stream.addTrack(event.track);
    pc.onicecandidate = ({ candidate }) => { if (!candidate?.candidate || config.getCandidatesUpfront) return; if (session) send(candidate); else waiting.push(candidate); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === "failed") lost(); };
    await pc.setLocalDescription(await pc.createOffer());
    if (config.getCandidatesUpfront) await new Promise<void>(done => { const ready = () => { if (pc.iceGatheringState === "complete") done(); }; pc.onicegatheringstatechange = ready; ready(); setTimeout(done, 2000); });
    if (this.ended) return;
    const stop = await hass.connection!.subscribeMessage(message => {
      if (this.ended) return;
      if (message.type === "session") { session = message.session_id; waiting.forEach(send); waiting = []; }
      else if (message.type === "answer") remote = pc.setRemoteDescription({ type: "answer", sdp: message.answer }).catch(lost);
      else if (message.type === "candidate") void remote.then(() => pc.addIceCandidate(message.candidate)).catch(() => {});
      else if (message.type === "error") lost();
    }, { type: "camera/webrtc/offer", entity_id: camera, offer: pc.localDescription!.sdp });
    if (this.ended) stop(); else this.stop = stop;
  }
  /** How many pictures and how much sound came in so far. */
  async received() {
    const counts = { video: 0, audio: 0 };
    // A picture that cannot be shown does not count. A page in the background shows none, so there what comes in counts.
    (await this.pc?.getStats())?.forEach(part => { if (part.type !== "inbound-rtp") return; if (part.kind === "video") counts.video += (document.hidden ? undefined : part.framesDecoded) ?? part.framesReceived ?? part.packetsReceived ?? 0; else counts.audio += part.packetsReceived ?? 0; });
    return counts;
  }
  end() { this.ended = true; this.stop?.(); this.pc?.close(); }
}

/** Fully Kiosk Browser, when its JavaScript interface is switched on. */
type Fully = { turnScreenOn?(): void; stopScreensaver?(): void };

export class FamilyDoorbell extends LitElement {
  static properties = { hass: { attribute: false }, language: {}, twelve: { type: Boolean }, open: { state: true }, camera: { state: true }, mode: { state: true }, muted: { state: true } };
  hass?: BellHass; language = "en"; twelve = false; open = false;
  camera?: string;
  /** "still": a photo, until the video runs. "pictures": photos after each other, where live video does not get through. */
  mode: "still" | "live" | "pictures" = "still";
  muted = true;
  private live?: Live; private stream?: MediaStream; private timer = 0; private late = 0; private still = "";
  /** The address of the pictures must not change while they run, or they would start again. */
  private pictures = "";

  private s(en: string, nl: string) { return this.language.startsWith("nl") ? nl : en; }
  connectedCallback() { super.connectedCallback(); window.addEventListener(SHOW, this.test); this.requestUpdate("hass"); }
  disconnectedCallback() { window.removeEventListener(SHOW, this.test); this.hide(); super.disconnectedCallback(); }
  private test = () => { const states = this.hass?.states || {}; this.ring(findBells(states, this.hass)[0]); };

  protected willUpdate(changed: PropertyValues) {
    if (!changed.has("hass") || !this.hass?.states || !this.isConnected) return;
    const bell = newRing(findBells(this.hass.states, this.hass), this.hass.states, now().seen);
    // As long as the screen only shows the code of the alarm, nothing comes over it.
    if (!readBell().on || localStorage.getItem("family-home-locked") === "1") return;
    if (bell) this.ring(bell); else if (!this.open && now().until > Date.now()) this.show();
  }
  private ring(bell?: string) { Object.assign(now(), { bell, at: Date.now(), until: Date.now() + readBell().seconds * 1000 }); this.show(); }
  private show() {
    const fully = (window as { fully?: Fully }).fully; try { fully?.turnScreenOn?.(); fully?.stopScreensaver?.(); } catch { /* Then the tablet decides for itself. */ }
    if (this.open) return;
    const states = this.hass?.states || {}, chosen = readBell().camera;
    this.camera = chosen && states[chosen] ? chosen : cameraFor(now().bell, states, this.hass); this.mode = "still"; this.pictures = ""; this.muted = true; this.open = true;
    const picture = this.camera && states[this.camera]?.attributes.entity_picture; this.still = picture ? `${picture}${picture.includes("?") ? "&" : "?"}time=${Date.now()}` : "";
    this.timer = window.setInterval(this.tick, 1000); this.tick(); this.tell(); if (this.camera) this.watch(this.camera);
  }
  /** Live video; if that does not run within a few seconds, pictures after each other. */
  private watch(camera: string) {
    const lost = () => { if (this.live !== live) return; this.end(); if (this.open) this.mode = "pictures"; }, live = this.live = new Live(); this.stream = new MediaStream();
    this.late = window.setTimeout(lost, 8000); live.start(this.hass!, camera, this.stream, lost).catch(lost);
  }
  private end() { clearTimeout(this.late); this.live?.end(); this.live = undefined; this.stream = undefined; }
  private hide() { if (!this.open) return; clearInterval(this.timer); this.end(); this.open = false; this.tell(); }
  private close = () => { now().until = 0; this.hide(); };
  /** Lets the page know, so it can rest in the meantime. */
  private tell() { this.dispatchEvent(new CustomEvent("doorbell", { detail: this.open })); }
  private tick = () => {
    if (Date.now() > now().until || localStorage.getItem("family-home-locked") === "1") return this.close();
    // Somebody is at the door, so the photo frame has to wait.
    window.dispatchEvent(new Event("touchmove"));
  };
  /** Who touches the screen is still watching. */
  private touch = () => { now().until = Math.max(now().until, Date.now() + readBell().seconds * 1000); };
  private playing = () => { if (this.live) { clearTimeout(this.late); this.mode = "live"; } };
  protected updated() {
    const dialog = this.renderRoot.querySelector("dialog"), video = this.renderRoot.querySelector("video"); if (dialog && !dialog.open) dialog.showModal();
    if (video) { video.muted = this.muted; if (this.stream && video.srcObject !== this.stream) { video.srcObject = this.stream; void video.play().catch(() => {}); } }
  }

  render() {
    if (!this.open) return nothing;
    const state = this.camera ? this.hass?.states?.[this.camera] : undefined, title = this.s("Somebody is at the door", "Er wordt aangebeld");
    const time = new Date(now().at).toLocaleTimeString(this.language, { hour: this.twelve ? "numeric" : "2-digit", minute: "2-digit", ...(this.twelve ? { hour12: true } : { hourCycle: "h23" }) });
    return html`<dialog aria-label=${title} @cancel=${(e: Event) => { e.preventDefault(); this.close(); }} @pointerdown=${this.touch}>
      ${!this.camera ? html`<p class="none"><ha-icon icon="mdi:doorbell"></ha-icon>${this.s("No camera was found for the doorbell. Choose one in Settings.", "Er is geen camera bij de deurbel gevonden. Kies er een bij Instellingen.")}</p>`
        : this.mode === "pictures" ? html`<img class="picture" src=${this.pictures ||= `/api/camera_proxy_stream/${this.camera}?token=${state?.attributes.access_token}`} alt="">`
        : html`${this.still && this.mode === "still" ? html`<img class="picture" src=${this.still} alt="" @error=${(e: Event) => (e.target as HTMLElement).remove()}>` : nothing}<video class=${this.mode} autoplay playsinline muted @playing=${this.playing}></video>`}
      <header role="alert"><ha-icon icon="mdi:bell-ring"></ha-icon><b>${title}</b><span>${time}</span>${this.camera && this.mode === "still" ? html`<i role="status" aria-label=${this.s("Loading", "Laden")}></i>` : nothing}</header>
      <footer>${this.mode === "live" && this.stream?.getAudioTracks().length ? html`<button type="button" aria-pressed=${!this.muted} @click=${() => this.muted = !this.muted}><ha-icon icon=${this.muted ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>${this.muted ? this.s("Sound on", "Geluid aan") : this.s("Sound off", "Geluid uit")}</button>` : nothing}
        <button type="button" class="close" @click=${this.close}><ha-icon icon="mdi:close"></ha-icon>${this.s("Close", "Sluiten")}</button></footer></dialog>`;
  }
  static styles = css`
    dialog { position:fixed; inset:auto 0 0 0; box-sizing:border-box; width:calc(100vw / var(--babycam-zoom,1)); height:var(--full,100vh); height:var(--full,100dvh); max-width:none; max-height:none; margin:0; padding:0; border:0; overflow:hidden; background:#000; color:#fff; font:18px/1.4 Inter,"Segoe UI",system-ui,sans-serif; } dialog:focus { outline:0; }
    video,.picture { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; } video.still { opacity:0; }
    header,footer { position:absolute; left:0; right:0; display:flex; align-items:center; gap:12px; padding:18px max(20px,env(safe-area-inset-right)) 18px max(20px,env(safe-area-inset-left)); text-shadow:0 1px 4px #000; }
    header { top:0; padding-top:max(18px,env(safe-area-inset-top)); padding-bottom:44px; background:linear-gradient(#000b,transparent); pointer-events:none; } header b { font-size:clamp(20px,3.4vw,30px); } header span { font-variant-numeric:tabular-nums; opacity:.85; }
    footer { bottom:0; justify-content:center; flex-wrap:wrap; padding-top:44px; padding-bottom:max(20px,env(safe-area-inset-bottom)); background:linear-gradient(transparent,#000b); }
    ha-icon { --mdc-icon-size:28px; display:inline-grid; place-items:center; } header ha-icon { color:#f6c453; }
    button { display:inline-flex; align-items:center; gap:10px; min-height:60px; padding:0 26px; border:1px solid #fff5; border-radius:18px; background:#1d1f24d9; color:#fff; font:inherit; font-weight:600; cursor:pointer; touch-action:manipulation; } button.close { background:#fff; color:#111; } button:focus-visible { outline:3px solid #f6c453; outline-offset:3px; }
    .none { position:absolute; inset:0; display:grid; place-content:center; justify-items:center; gap:16px; margin:0; padding:30px; text-align:center; } .none ha-icon { --mdc-icon-size:72px; }
    i { width:20px; height:20px; border:3px solid #fff5; border-top-color:#fff; border-radius:50%; animation:turn 1s linear infinite; } @keyframes turn { to { transform:rotate(1turn); } } @media(prefers-reduced-motion:reduce) { i { animation-duration:3s; } }
  `;
}
export function defineDoorbell(tag: string) { if (!customElements.get(tag)) customElements.define(tag, class extends FamilyDoorbell {}); }
