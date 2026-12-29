// @ts-nocheck
import test from "node:test";
import assert from "node:assert/strict";
import { locateSweetHome, sweetHomeIn, sweetHomeLook } from "../src/sweet-home.ts";

const card = { type: "custom:sweet-home-card", theme: "carbon", appearance: "auto" };

test("Sweet Home is found as a strategy, a card, and inside sections and stacks", () => {
  assert.deepEqual(sweetHomeIn("huis", { strategy: { type: "custom:sweet-home", theme: "winter" } }), { path: "/huis", theme: "winter", appearance: "dark" });
  assert.deepEqual(sweetHomeIn("huis", { views: [{ cards: [] }, { path: "thuis", cards: [card] }] }), { path: "/huis/thuis", theme: "carbon", appearance: "auto" });
  assert.equal(sweetHomeIn("huis", { views: [{ sections: [{ cards: [{ type: "vertical-stack", cards: [{ type: "conditional", card: { type: "custom:sweet-home-card" } }] }] }] }] }).path, "/huis/0");
  assert.equal(sweetHomeIn("huis", { views: [{ cards: [{ type: "custom:sweet-home-3d-card" }] }] }), undefined);
  assert.equal(sweetHomeIn("huis", undefined), undefined);
});

test("every dashboard is searched and one without a configuration does not stop the search", async () => {
  const asked = [];
  const hass = {
    panels: { lovelace: { component_name: "lovelace", url_path: "lovelace" }, energy: { component_name: "energy" }, huis: { component_name: "lovelace", url_path: "huis" } },
    callWS: async message => { asked.push(message.url_path); if (message.url_path === null) throw new Error("config_not_found"); return { views: [{ path: "home", cards: [card] }] }; },
  };
  assert.equal((await locateSweetHome(hass)).path, "/huis/home");
  assert.deepEqual(asked, [null, "huis"]);
  assert.equal(await locateSweetHome({ callWS: async () => ({}) }), undefined);
});

test("the look follows Sweet Home, light or dark", () => {
  const home = (theme, appearance) => ({ path: "/huis", theme, appearance });
  assert.deepEqual(sweetHomeLook(home("classic", "dark"), false), { skin: "classic", look: "dark", followHomeAssistant: false });
  assert.equal(sweetHomeLook(home("classic", "light"), true).look, "light");
  assert.equal(sweetHomeLook(home("carbon", "auto"), false).look, "light");
  assert.equal(sweetHomeLook(home("carbon", "auto"), true).look, "dark");
  assert.equal(sweetHomeLook(home("home-assistant", "dark"), true).followHomeAssistant, true);
});

test("every theme of Sweet Home has its own look and a new one falls back to classic", () => {
  const look = (theme, appearance = "dark") => sweetHomeLook({ path: "/huis", theme, appearance });
  for (const theme of ["classic", "terracotta", "winter", "frieren", "carbon"]) assert.equal(look(theme).skin, theme);
  assert.deepEqual([look("carbon", "light").skin, look("carbon", "light").look], ["carbon", "light"]);
  assert.deepEqual([look("winter", "light").skin, look("winter", "light").look], ["winter-light", "dark"]);
  assert.equal(look("something-new").skin, "classic");
});
