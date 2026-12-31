// @ts-nocheck
import test from "node:test";
import assert from "node:assert/strict";
const { canKiosk, isOurs } = await import("../src/kiosk.ts");

test("kiosk mode only hides the menu on our own pages, and only where Home Assistant can", () => {
  for (const path of ["/family-home", "/family-home/x", "/family-organizer", "/family-organizer/"]) assert.ok(isOurs(path), path);
  for (const path of ["/", "/lovelace/0", "/config/energy", "/family-homes", "/family"]) assert.ok(!isOurs(path), path);
  assert.ok(canKiosk({ kioskMode: false })); assert.ok(!canKiosk({})); assert.ok(!canKiosk(undefined));
});
