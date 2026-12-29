// @ts-nocheck
import test from "node:test";
import assert from "node:assert/strict";
import { locateSweetHome, sweetHomeIn } from "../src/sweet-home.ts";

const card = { type: "custom:sweet-home-card", theme: "carbon", appearance: "auto" };

test("Sweet Home is found as a strategy, a card, and inside sections and stacks", () => {
  assert.deepEqual(sweetHomeIn("huis", { strategy: { type: "custom:sweet-home", theme: "winter" } }), { path: "/huis", theme: "winter" });
  assert.deepEqual(sweetHomeIn("huis", { views: [{ cards: [] }, { path: "thuis", cards: [card] }] }), { path: "/huis/thuis", theme: "carbon" });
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
