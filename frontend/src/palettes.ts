// The color themes of Family Organizer. The page is light or dark next to that: a separate choice, that can follow Home Assistant.

export type Palette = { id: string; skin: string; en: string; nl: string; colors: [string, string, string] };

/** The colors are those of the little preview: the page, a card and the accent. */
export const palettes: Palette[] = [
  { id: "standard", skin: "", en: "Standard", nl: "Standaard", colors: ["#f4ede1", "#fffaf2", "#c45013"] },
  { id: "aurora", skin: "classic", en: "Northern lights", nl: "Noorderlicht", colors: ["#17305e", "#0f172a", "#2dd4bf"] },
  { id: "terracotta", skin: "terracotta", en: "Terracotta", nl: "Terracotta", colors: ["#efe4d3", "#c9573e", "#93c19d"] },
  { id: "winter", skin: "winter", en: "Winter", nl: "Winter", colors: ["#08182a", "#3d5a73", "#5fd8ee"] },
  { id: "parchment", skin: "frieren", en: "Parchment", nl: "Perkament", colors: ["#4a6b7c", "#f2e8d3", "#b99a63"] },
  { id: "carbon", skin: "carbon", en: "Carbon", nl: "Carbon", colors: ["#131418", "#33353c", "#45bf6c"] },
];

/** Light, dark, or "auto": the same as Home Assistant. An older choice that is gone now follows Home Assistant. */
export const themeMode = (value: unknown) => value === "light" || value === "dark" ? value : "auto";

export const knownPalette = (value: unknown) => palettes.some(palette => palette.id === value) ? String(value) : "standard";

/** The skin and the light or dark look of the page. Without a skin the page has the standard colors. */
export function paletteLook(palette: string, mode: string, darkMode?: boolean): { skin: string; look: "light" | "dark" | "auto" } {
  const skin = palettes.find(item => item.id === palette)?.skin || "", dark = mode === "dark" || (mode === "auto" && !!darkMode);
  if (!skin) return { skin, look: dark ? "dark" : mode === "light" ? "light" : "auto" };
  // The light version of winter is a blue-grey sky with white text, so it needs the rules for a dark page.
  if (skin === "winter" && !dark) return { skin: "winter-light", look: "dark" };
  return { skin, look: dark ? "dark" : "light" };
}

/** Version 0.14 could follow the theme of a Sweet Home dashboard; a device that did keeps those colors. */
export function paletteBefore(theme: string | null, homeTheme?: string) {
  return theme === "sweethome" ? palettes.find(palette => palette.skin && palette.skin === homeTheme)?.id || "standard" : "";
}
