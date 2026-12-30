// The look that Family Organizer and Family Home share: light or dark, the color theme and the place of the menu.
// This file is the same in both projects. Both run on the address of Home Assistant, so what is chosen in one of them
// is kept once for the device and is there in the other too. Each of them also works without the other.

export type Menu = "left" | "right" | "top" | "bottom";
export type Look = { theme: string; palette: string; menu: Menu };
/** The defaults of the household, as Family Organizer keeps them. */
export type LookDefaults = { theme?: unknown; palette?: unknown; layout?: unknown; overview_position?: unknown };
export type Palette = { id: string; skin: string; en: string; nl: string; colors: [string, string, string] };

/** The colors are those of the little preview: the page, a card and the accent. */
export const palettes: Palette[] = [
  { id: "standard", skin: "", en: "Standard", nl: "Standaard", colors: ["#f4ede1", "#fffaf2", "#c45013"] },
  { id: "aurora", skin: "classic", en: "Northern lights", nl: "Noorderlicht", colors: ["#17305e", "#0f172a", "#2dd4bf"] },
  { id: "terracotta", skin: "terracotta", en: "Terracotta", nl: "Terracotta", colors: ["#efe4d3", "#c9573e", "#93c19d"] },
  { id: "winter", skin: "winter", en: "Winter", nl: "Winter", colors: ["#08182a", "#3d5a73", "#5fd8ee"] },
  { id: "parchment", skin: "frieren", en: "Parchment", nl: "Perkament", colors: ["#4a6b7c", "#f2e8d3", "#b99a63"] },
  { id: "carbon", skin: "carbon", en: "Carbon", nl: "Carbon", colors: ["#131418", "#33353c", "#45bf6c"] },
  // The theme chosen in Home Assistant, also one you installed yourself. Its preview shows the colors of that theme.
  { id: "homeassistant", skin: "ha", en: "HA theme", nl: "HA-thema", colors: ["var(--primary-background-color,#fafafa)", "var(--card-background-color,#fff)", "var(--primary-color,#03a9f4)"] },
];
export const themeModes: { id: string; icon: string; en: string; nl: string }[] = [
  { id: "auto", icon: "◐", en: "System", nl: "Systeem" }, { id: "light", icon: "☼", en: "Light", nl: "Licht" }, { id: "dark", icon: "☾", en: "Dark", nl: "Donker" },
];
export const menus: { id: Menu; icon: string; en: string; nl: string }[] = [
  { id: "left", icon: "◧", en: "Left", nl: "Links" }, { id: "right", icon: "◨", en: "Right", nl: "Rechts" },
  { id: "top", icon: "⬒", en: "Top", nl: "Boven" }, { id: "bottom", icon: "⬓", en: "Bottom", nl: "Onder" },
];

const KEYS = { theme: "family-organizer-theme", palette: "family-organizer-palette", menu: "family-organizer-layout" };
const HOUSE_BEFORE = "family-organizer-sweet-home", CHANGED = "family-look-changed";

/** Light, dark, or "auto": the same as Home Assistant. An older choice that is gone now follows Home Assistant. */
export const themeMode = (value: unknown) => value === "light" || value === "dark" ? value : "auto";
export const knownPalette = (value: unknown) => palettes.some(palette => palette.id === value) ? String(value) : "standard";

/** The place of the menu. Until 0.15 there was a "classic" layout, with the menu left or at the bottom, and one with tabs at the top. */
export function menuPlace(value: unknown, overview?: unknown): Menu {
  if (menus.some(menu => menu.id === value)) return value as Menu;
  return value === "sweethome" ? "top" : overview === "bottom" ? "bottom" : "left";
}

/** The skin and the light or dark look of the page. Without a skin the page has the standard colors. */
export function paletteLook(palette: string, mode: string, darkMode?: boolean): { skin: string; look: "light" | "dark" | "auto" } {
  const skin = palettes.find(item => item.id === palette)?.skin || "", dark = mode === "dark" || (mode === "auto" && !!darkMode);
  // The theme of Home Assistant brings its own light or dark colors, so then light or dark follows Home Assistant.
  if (skin === "ha") return { skin, look: darkMode ? "dark" : "light" };
  if (!skin) return { skin, look: dark ? "dark" : mode === "light" ? "light" : "auto" };
  // The light version of winter is a blue-grey sky with white text, so it needs the rules for a dark page.
  if (skin === "winter" && !dark) return { skin: "winter-light", look: "dark" };
  return { skin, look: dark ? "dark" : "light" };
}

/** Version 0.14 could follow the theme of a Sweet Home dashboard; a device that did keeps those colors. */
export function paletteBefore(theme: string | null, homeTheme?: string) {
  return theme === "sweethome" ? palettes.find(palette => palette.skin && palette.skin === homeTheme)?.id || "standard" : "";
}
function homeThemeBefore() {
  try { return JSON.parse(localStorage.getItem(HOUSE_BEFORE) || "null")?.theme as string | undefined; } catch { return undefined; }
}

/** The look on this device: what was chosen here, and else the default of the household. */
export function readLook(defaults: LookDefaults = {}): Look {
  const theme = localStorage.getItem(KEYS.theme), palette = localStorage.getItem(KEYS.palette), menu = localStorage.getItem(KEYS.menu);
  return {
    theme: themeMode(theme || defaults.theme),
    palette: knownPalette(palette || paletteBefore(theme, homeThemeBefore()) || defaults.palette),
    menu: menuPlace(menu || defaults.layout, defaults.overview_position),
  };
}

/** Keep a choice for this device, and tell the other program. */
export function saveLook(change: Partial<Look>) {
  // Colors that came along from version 0.14 depend on the old theme, so keep them before that one is replaced.
  const before = paletteBefore(localStorage.getItem(KEYS.theme), homeThemeBefore());
  if (before && !localStorage.getItem(KEYS.palette)) localStorage.setItem(KEYS.palette, before);
  for (const [key, value] of Object.entries(change)) localStorage.setItem(KEYS[key as keyof Look], value);
  window.dispatchEvent(new CustomEvent(CHANGED));
}

/** Hear of a choice made in the other program, in this tab or in another one. Returns how to stop. */
export function watchLook(changed: () => void) {
  const stored = (event: StorageEvent) => { if (!event.key || Object.values(KEYS).includes(event.key)) changed(); };
  window.addEventListener(CHANGED, changed); window.addEventListener("storage", stored);
  return () => { window.removeEventListener(CHANGED, changed); window.removeEventListener("storage", stored); };
}
