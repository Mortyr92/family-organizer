// @ts-nocheck
import test from "node:test";
import assert from "node:assert/strict";
globalThis.HTMLElement ??= class {}; globalThis.customElements ??= { get() {}, define() {} };
const { cameraFor, findBells, newRing, rangAt } = await import("../src/doorbell.ts");

const state = (entity_id, value, attributes = {}, last_changed = "2027-01-01T10:51:53.141Z") => ({ entity_id, state: value, attributes, last_changed });
const list = (...all) => Object.fromEntries(all.map(one => [one.entity_id, one]));
// A Reolink doorbell whose picture comes through Frigate: two devices in the same area.
const states = list(state("binary_sensor.deurbel_visitor", "off"), state("binary_sensor.deurbel_motion", "on"), state("number.deurbel_doorbell_volume", "100"), state("select.reolink_chime_visitor_ringtone", "x"),
  state("camera.keuken_wall_monitor", "idle", { friendly_name: "Wall monitor" }), state("camera.slaapkamer_fluent", "idle", { friendly_name: "slaapkamer" }), state("camera.carport_garage", "recording", { friendly_name: "Garage" }), state("camera.voordeur_deurbel", "streaming", { friendly_name: "Deurbel" }));
const registry = { entities: { "binary_sensor.deurbel_visitor": { device_id: "bell", translation_key: "visitor" }, "camera.voordeur_deurbel": { device_id: "frigate" }, "camera.slaapkamer_fluent": { device_id: "bed" } }, devices: { bell: { area_id: "voordeur" }, frigate: { area_id: "voordeur" }, bed: { area_id: "slaapkamer" } } };

test("the doorbell and its camera are found", () => {
  assert.deepEqual(findBells(states, registry), ["binary_sensor.deurbel_visitor"]);
  assert.equal(cameraFor("binary_sensor.deurbel_visitor", states, registry), "camera.voordeur_deurbel");
  const other = list(state("event.front", "2027-01-01T10:00:00+00:00", { device_class: "doorbell" }), state("event.button", "unknown", { device_class: "button" }), state("camera.a", "idle"), state("camera.b", "idle"), state("camera.doorbell", "unavailable"));
  assert.deepEqual(findBells(other), ["event.front"]);
  assert.equal(cameraFor("event.front", other, { entities: { "event.front": { device_id: "x" }, "camera.b": { device_id: "x" } } }), "camera.b");
  // No guess when nothing says which camera it is.
  assert.equal(cameraFor("event.front", list(state("camera.a", "idle"))), undefined);
});

test("every ring is noticed once", () => {
  const id = "binary_sensor.deurbel_visitor", seen = {}, at = (value, time) => list(state(id, value, {}, time)), day = Date.parse("2027-01-01T12:00:00Z");
  assert.equal(newRing([id], at("off"), seen, day), undefined);
  assert.equal(newRing([id], at("on", "2027-01-01T12:00:00Z"), seen, day), id);
  assert.equal(newRing([id], at("on", "2027-01-01T12:00:00Z"), seen, day + 5000), undefined);
  assert.equal(newRing([id], at("off", "2027-01-01T12:00:15Z"), seen, day + 15000), undefined);
  // The clock of the tablet may be wrong; once the page is open it does not matter.
  assert.equal(newRing([id], at("on", "2027-01-01T12:01:00Z"), seen, day - 9e6), id);
  // A page that opens later does not show a doorbell that rang long ago, or a sensor that hangs.
  assert.equal(newRing([id], at("on", "2027-01-01T09:00:00Z"), {}, day), undefined);
  assert.equal(newRing([id], at("on", "2027-01-01T11:59:50Z"), {}, day), id);
});

test("a doorbell event counts when it changes, not when it comes back after a restart", () => {
  const id = "event.front", at = (value, type = "ring") => list(state(id, value, { device_class: "doorbell", event_type: type })), seen = {}, now = Date.parse("2027-01-01T12:00:00Z");
  assert.equal(newRing([id], at("2027-01-01T08:00:00Z"), seen, now), undefined);
  assert.equal(newRing([id], at("unavailable"), seen, now), undefined);
  assert.equal(newRing([id], at("2027-01-01T08:00:00Z"), seen, now), undefined);
  assert.equal(newRing([id], at("2027-01-01T12:00:00Z"), seen, now), id);
  assert.equal(rangAt(at("2027-01-01T12:00:00Z", "motion")[id]), "");
});
