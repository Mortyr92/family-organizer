// Works together with Sweet Home (https://github.com/mousawm/sweet-home), the 3D house dashboard card.
// Nothing of Sweet Home is changed, so it keeps its own updates. When its dashboard ever changes so much that something
// here no longer fits, the button or the theme is left out and both keep working on their own.

type Item = Record<string, any>;
type HassLike = {
  callWS: <T>(message: Item) => Promise<T>;
  panels?: Record<string, { component_name?: string; url_path?: string } | undefined>;
  themes?: { darkMode?: boolean };
  locale?: { language?: string };
  language?: string;
};

export type SweetHome = { path: string; theme: string; appearance: string };
export type SweetHomeLook = { skin: string; look: "dark" | "light"; followHomeAssistant: boolean };

const PANEL = "family-organizer";
const CARD = "custom:sweet-home-card";
const STRATEGY = "custom:sweet-home";
const SKINS = ["classic", "terracotta", "winter", "frieren", "carbon"];
const STORED = "family-organizer-sweet-home";

const describe = (path: string, config: Item): SweetHome => ({
  path,
  theme: typeof config.theme === "string" ? config.theme : "classic",
  appearance: typeof config.appearance === "string" ? config.appearance : "dark",
});

function findCard(node: unknown): Item | undefined {
  if (Array.isArray(node)) {
    for (const child of node) { const found = findCard(child); if (found) return found; }
    return undefined;
  }
  if (!node || typeof node !== "object") return undefined;
  const item = node as Item;
  if (item.type === CARD) return item;
  // Cards can sit in sections, in stacks (cards) or in a conditional card (card).
  return findCard(item.cards) || findCard(item.sections) || findCard(item.card);
}

/** Find Sweet Home in the configuration of one dashboard, with the address of the view it is on. */
export function sweetHomeIn(dashboard: string, config: Item | undefined): SweetHome | undefined {
  if (!config) return undefined;
  if (config.strategy?.type === STRATEGY) return describe(`/${dashboard}`, config.strategy);
  const views: Item[] = Array.isArray(config.views) ? config.views : [];
  for (let index = 0; index < views.length; index++) {
    const card = findCard(views[index]);
    if (card) return describe(`/${dashboard}/${views[index].path || index}`, card);
  }
  return undefined;
}

/** Look through the dashboards this user can open. */
export async function locateSweetHome(hass: HassLike): Promise<SweetHome | undefined> {
  const dashboards = Object.entries(hass.panels || {}).filter(([, panel]) => panel?.component_name === "lovelace").map(([key, panel]) => panel?.url_path || key);
  const found = await Promise.all(dashboards.map(async dashboard => {
    try {
      const config = await hass.callWS<Item>({ type: "lovelace/config", url_path: dashboard === "lovelace" ? null : dashboard, force: false });
      return sweetHomeIn(dashboard, config);
    } catch { return undefined; } // A dashboard without its own configuration.
  }));
  return found.find(Boolean);
}

/** The look of Sweet Home. A theme that is not known here (yet) gets the look of the classic one. */
export function sweetHomeLook(home: SweetHome, darkMode?: boolean): SweetHomeLook {
  const light = home.appearance === "light" || (home.appearance === "auto" && darkMode === false);
  const skin = SKINS.includes(home.theme) ? home.theme : "classic", followHomeAssistant = home.theme === "home-assistant";
  // The light version of winter is a blue-grey sky with white text, so it needs the rules for a dark page.
  if (skin === "winter" && light) return { skin: "winter-light", look: "dark", followHomeAssistant };
  return { skin, look: light ? "light" : "dark", followHomeAssistant };
}

/** The last known place and theme, so the page does not first show in another look. */
export function storedSweetHome(): SweetHome | undefined {
  try {
    const value = JSON.parse(localStorage.getItem(STORED) || "null");
    return value && typeof value.path === "string" ? describe(value.path, value) : undefined;
  } catch { return undefined; }
}
export function storeSweetHome(home: SweetHome | undefined) {
  if (home) localStorage.setItem(STORED, JSON.stringify(home)); else localStorage.removeItem(STORED);
}

/** Open another page of Home Assistant without loading everything again. */
export function openPath(path: string) {
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
}

type SweetHomeCard = HTMLElement & { hass?: HassLike };

function familyButton(name: string) {
  const button = document.createElement("button"), iconBox = document.createElement("span"), icon = document.createElement("ha-icon"), label = document.createElement("span");
  button.type = "button"; button.className = "tb"; button.dataset.gezin = ""; button.title = name; button.setAttribute("aria-label", name);
  iconBox.className = "ti"; icon.setAttribute("icon", "mdi:account-group"); iconBox.append(icon);
  label.className = "tl"; label.textContent = name;
  button.append(iconBox, label);
  button.addEventListener("click", event => { event.stopPropagation(); openPath(`/${PANEL}`); });
  return button;
}

function placeFamilyButton(card: SweetHomeCard) {
  const tabs = card.shadowRoot?.getElementById("tabs");
  if (!tabs) return;
  const own = tabs.querySelector("[data-gezin]");
  if (!card.hass?.panels?.[PANEL]) { own?.remove(); return; }
  // The calendar lives in Family Organizer: its button takes the place of the Calendar tab, if there is one.
  const calendar = tabs.querySelector<HTMLElement>('[data-tab="calendar"]');
  if (calendar && calendar.style.display !== "none") calendar.style.display = "none";
  if (own) return;
  const button = familyButton((card.hass.locale?.language || card.hass.language || "").startsWith("nl") ? "Gezin" : "Family");
  const home = tabs.querySelector('[data-tab="home"]');
  if (home) home.after(button); else tabs.prepend(button);
}

/** Put a Family button in the tab bar of Sweet Home. Does nothing when Sweet Home is not installed. */
export function connectSweetHome() {
  const watched = new WeakMap<Element, Element>();
  const follow = (card: SweetHomeCard) => {
    try {
      const tabs = card.shadowRoot?.getElementById("tabs");
      if (tabs && watched.get(card) !== tabs) {
        watched.set(card, tabs);
        new MutationObserver(() => placeFamilyButton(card)).observe(tabs, { childList: true }); // Sweet Home redraws its tabs.
      }
      placeFamilyButton(card);
    } catch (error) { console.warn("Family Organizer could not add its button to Sweet Home", error); }
  };
  void customElements.whenDefined("sweet-home-card").then(() => {
    // Home Assistant gives every dashboard card its state through `hass`: the most stable place to join in.
    const prototype = customElements.get("sweet-home-card")!.prototype, property = Object.getOwnPropertyDescriptor(prototype, "hass");
    if (!property?.set) return;
    const set = property.set;
    Object.defineProperty(prototype, "hass", { ...property, set(this: SweetHomeCard, value: HassLike) { set.call(this, value); requestAnimationFrame(() => follow(this)); } });
  });
}
