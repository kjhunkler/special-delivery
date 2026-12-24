import { test } from "node:test";
import assert from "node:assert/strict";
import { direction, move } from "../src/motion.js";
import { readFileSync } from "node:fs";
test("camera-relative movement with capped diagonal speed", () => {
  assert.deepEqual(direction(0, -1, 0), [0, -1]);
  assert.equal(direction(0, -1, Math.PI / 2)[0], -1);
  assert.ok(Math.hypot(...direction(1, 1, 0)) <= 1);
});
test("roll cannot overshoot the world boundary", () => {
  const p = { x: 41, z: 8 };
  move(p, 4, 8);
  assert.ok(Math.abs(p.x - 41.6) < 1e-6);
  assert.ok(Math.abs(p.z - 16) < 1e-6);
});
test("database audience matches this game", () => {
  const client = (f) =>
    readFileSync(f, "utf8").match(/client_[a-zA-Z0-9]{16,}/)[0];
  assert.equal(client("src/save.js"), client("server/src/index.ts"));
});
