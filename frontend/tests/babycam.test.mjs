// @ts-nocheck
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({ resolve: (name, context, next) => next(/^\.\.?\//.test(name) && !/\.\w+$/.test(name) ? `${name}.ts` : name, context) });
globalThis.HTMLElement ??= class {}; globalThis.customElements ??= { get() {}, define() {} };
const { babycamOf, Guard, SILENT } = await import("../src/babycam.ts");

test("the button is only there with a camera", () => {
  assert.equal(babycamOf(undefined), undefined); assert.equal(babycamOf({}), undefined);
  assert.equal(babycamOf({ on: true }), undefined); assert.equal(babycamOf({ on: false, camera: "camera.a" }), undefined);
  assert.equal(babycamOf({ on: true, camera: "camera.a" }), "camera.a");
});

test("a stream that stands still is noticed after twenty seconds", () => {
  const guard = new Guard(0); let quiet = 0;
  for (let second = 1; second <= 10; second++) quiet = guard.look(second * 15, second * 1000);
  assert.equal(quiet, 0); assert.equal(guard.ever, true);
  for (let second = 11; second <= 30; second++) quiet = guard.look(150, second * 1000);
  assert.equal(quiet, 20000); assert.ok(quiet <= SILENT);
  assert.ok(guard.look(150, 31000) > SILENT);
  // A new connection that gives nothing does not count as a picture; the first picture does.
  guard.fresh(); assert.ok(guard.look(0, 32000) > SILENT); assert.equal(guard.look(1, 33000), 0);
});

test("a camera that never gives a picture is noticed too", () => {
  const guard = new Guard(0); let quiet = 0;
  for (let second = 1; second <= 21; second++) quiet = guard.look(0, second * 1000);
  assert.ok(quiet > SILENT); assert.equal(guard.ever, false);
});

test("a device that slept gets one chance, and not every time", () => {
  const guard = new Guard(0); guard.look(10, 1000);
  assert.ok(guard.look(10, 600000) < SILENT);
  // A browser that only looks once a minute must still give the alarm.
  assert.ok(guard.look(10, 660000) > SILENT);
  assert.equal(guard.look(20, 661000), 0);
  assert.ok(guard.look(20, 900000) < SILENT);
});
