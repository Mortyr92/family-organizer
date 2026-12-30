// @ts-nocheck
import test from "node:test";
import assert from "node:assert/strict";
import { knownPalette, menuPlace, paletteBefore, paletteLook, palettes, readLook, saveLook, themeMode, watchLook } from "../src/look.ts";

function device(values = {}) {
  const kept = new Map(Object.entries(values));
  globalThis.localStorage = { getItem: key => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, String(value)) };
  globalThis.window = new EventTarget();
  return kept;
}

test("a color theme is light or dark by choice, or like Home Assistant", () => {
  assert.deepEqual(paletteLook("carbon", "light", true), { skin: "carbon", look: "light" });
  assert.deepEqual(paletteLook("carbon", "dark", false), { skin: "carbon", look: "dark" });
  assert.equal(paletteLook("carbon", "auto", true).look, "dark");
  assert.equal(paletteLook("carbon", "auto", false).look, "light");
  assert.deepEqual(paletteLook("homeassistant", "light", true), { skin: "ha", look: "dark" });
  assert.deepEqual(paletteLook("homeassistant", "dark", false), { skin: "ha", look: "light" });
  assert.deepEqual(paletteLook("winter", "light"), { skin: "winter-light", look: "dark" });
  assert.deepEqual(["auto", "light", "dark"].map(mode => paletteLook("standard", mode, false).look), ["auto", "light", "dark"]);
  assert.equal(paletteLook("standard", "auto", true).look, "dark");
});

test("choices of version 0.14 still work", () => {
  assert.deepEqual(["sweethome", null, "light", "dark"].map(themeMode), ["auto", "auto", "light", "dark"]);
  assert.equal(paletteBefore("sweethome", "classic"), "aurora");
  assert.equal(paletteBefore("sweethome", "home-assistant"), "standard");
  assert.equal(paletteBefore("sweethome", undefined), "standard");
  assert.equal(paletteBefore("dark", "classic"), "");
  assert.equal(knownPalette("something-old"), "standard");
  assert.equal(new Set(palettes.map(palette => palette.id)).size, palettes.length);
});

test("the menu has four places and older layouts keep theirs", () => {
  assert.deepEqual(["left", "right", "top", "bottom"].map(place => menuPlace(place, "bottom")), ["left", "right", "top", "bottom"]);
  assert.equal(menuPlace("sweethome", "bottom"), "top");
  assert.equal(menuPlace("classic", "right"), "left");
  assert.equal(menuPlace("classic", "bottom"), "bottom");
  assert.equal(menuPlace(undefined), "left");
});

test("the device goes before the household, and without both there is a standard look", () => {
  device();
  assert.deepEqual(readLook(), { theme: "auto", palette: "standard", menu: "left" });
  assert.deepEqual(readLook({ theme: "dark", palette: "winter", layout: "right" }), { theme: "dark", palette: "winter", menu: "right" });
  saveLook({ theme: "light" }); saveLook({ palette: "carbon", menu: "bottom" });
  assert.deepEqual(readLook({ theme: "dark", palette: "winter", layout: "right" }), { theme: "light", palette: "carbon", menu: "bottom" });
});

test("a choice in one program is heard in the other", () => {
  device();
  const heard = [], stop = watchLook(() => heard.push(readLook().menu));
  saveLook({ menu: "top" });
  const other = new Event("storage"); other.key = "family-organizer-layout"; window.dispatchEvent(other);
  const unrelated = new Event("storage"); unrelated.key = "something-else"; window.dispatchEvent(unrelated);
  assert.deepEqual(heard, ["top", "top"]);
  stop(); saveLook({ menu: "left" });
  assert.equal(heard.length, 2);
});

test("colors that came along from version 0.14 stay when another choice is made", () => {
  device({ "family-organizer-theme": "sweethome", "family-organizer-sweet-home": JSON.stringify({ path: "/huis", theme: "carbon" }) });
  assert.equal(readLook().palette, "carbon");
  saveLook({ theme: "dark" });
  assert.deepEqual(readLook(), { theme: "dark", palette: "carbon", menu: "left" });
});
