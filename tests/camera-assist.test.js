import test from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { followCamera } from "../src/camera.js";
import { makeMotion } from "../src/motion.js";
import { makeCombat, camps } from "../src/combat/combat.js";

function setup(fps = 60, heading = 0) {
  const dt = 1 / fps,
    p = new Vector3(),
    camera = new PerspectiveCamera();
  const orbit = followCamera(camera, undefined, heading);
  const motion = makeMotion(p, null, () => {});
  function tick(x, z, contact = null, travel = true) {
    motion.advance(dt, x, z, orbit.movementYaw(x, z));
    orbit.assist(p, contact, dt, motion.state, travel);
    orbit.update(p, dt);
  }
  return { p, camera, orbit, motion, tick };
}

test("Sustained diagonals lead the camera without bending a held course at tablet frame rates", () => {
  for (const fps of [20, 60, 120])
    for (const heading of [0, 1.5, Math.PI - 0.02]) {
      const { p, orbit, tick } = setup(fps, heading);
      for (let i = 0; i < fps * 0.25; i++) tick(1, -1);
      assert.ok(Math.abs(orbit.yaw - heading) < 1e-9);
      for (let i = 0; i < fps * 5; i++) tick(1, -1);
      const diff = heading - orbit.yaw;
      assert.ok(diff > 0.23 && diff <= 0.241);
      const expected = Math.PI / 4 - heading;
      assert.ok(
        Math.abs(p.x * Math.cos(expected) + p.z * Math.sin(expected)) < 1e-6,
      );
      tick(0, 0);
      assert.ok(Math.abs(orbit.movementYaw(0, -1) - orbit.yaw) < 0.001);
    }
});
test("Straight running looks ahead. Backpedalling, strafing and fine corrections don't swivel the view", () => {
  for (const [x, z] of [
    [0, -1],
    [0, 1],
    [1, 0],
    [0.14, -1],
  ]) {
    const { orbit, camera, p, tick } = setup();
    for (let i = 0; i < 120; i++) tick(x, z);
    assert.equal(orbit.yaw, 0);
    if (!x && z < 0) {
      const reference = setup();
      for (let i = 0; i < 120; i++) reference.tick(x, z, null, false);
      assert.ok(reference.camera.position.z - camera.position.z > 0.9);
      assert.equal(p.z, reference.p.z);
    }
  }
  const { orbit, tick } = setup();
  for (let i = 0; i < 120; i++) tick(-1, -1, null, false);
  assert.equal(orbit.yaw, 0);
});

test("Aggro alone leaves the camera free. A real sword strike focuses the enemy and running away releases it", () => {
  const { p, orbit, motion } = setup();
  const combat = makeCombat({
    clear() {},
    blocked: () => false,
    random: () => 0.5,
  });
  const g = combat.goblins.find((o) => o.kind === "scrapper");
  for (const o of combat.goblins) if (o !== g) o.act = "gone";
  const site = camps[g.camp];
  p.set(site.x, 0, site.z);
  Object.assign(g, { x: p.x + 1.8, z: p.z, yaw: -Math.PI / 2 });
  const step = (x = 0, z = 0) => {
    motion.target = combat.target;
    motion.advance(1 / 60, x, z, orbit.movementYaw(x, z));
    combat.advance(1 / 60, p, motion.state, { x: 0, z: 0 });
    orbit.assist(p, combat.contact, 1 / 60, motion.state, true);
    orbit.update(p, 1 / 60);
  };
  for (let i = 0; i < 24; i++) step();
  assert.equal(combat.target.foe, g);
  assert.equal(orbit.yaw, 0);
  motion.action("attack");
  for (let i = 0; i < 21; i++) step();
  assert.ok(g.health < 6);
  assert.ok(orbit.yaw < -0.3);
  const before = orbit.yaw;
  for (let i = 0; i < 30; i++) step(0, 1);
  assert.equal(orbit.yaw, before);
  for (let i = 0; i < 60; i++) step();
  assert.equal(orbit.yaw, before);
});

test("Passing the focused foe, rolling or losing the foe drops the lock without picking another", () => {
  for (const end of ["past", "roll", "dead", "range", "lost"]) {
    const { orbit, motion, tick, p } = setup();
    const g = { x: 2, z: -1, health: 4, aggro: true };
    tick(0, 0, g);
    for (let i = 0; i < 12; i++) tick(0, 0);
    const before = orbit.yaw;
    assert.ok(before < -0.15);
    if (end === "past") p.z = -5;
    if (end === "roll") motion.action("roll");
    if (end === "dead") g.health = 0;
    if (end === "lost") g.aggro = false;
    if (end === "range") g.x = 10;
    for (let i = 0; i < 30; i++) tick(0, end === "past" ? -1 : 0);
    assert.ok(Math.abs(orbit.yaw - before) < 1e-9, end);
  }
});
test("Combat focus times out and manual orbit wins over both assists", () => {
  const { orbit, tick, p } = setup();
  const foe = { x: 4, z: 0 };
  tick(0, 0, foe);
  for (let i = 0; i < 160; i++) tick(0, 0);
  const before = orbit.yaw;
  foe.x = -4;
  for (let i = 0; i < 20; i++) tick(0, 0);
  assert.equal(orbit.yaw, before);
  orbit.face(p, { x: p.x, z: p.z - 3 });
  for (let i = 0; i < 60; i++) tick(-1, -1);
  assert.ok(Math.abs(orbit.yaw) < 0.001);
  orbit.orbit(-50, 0);
  for (let i = 0; i < 60; i++) tick(1, -1, foe);
  assert.ok(Math.abs(orbit.yaw - 0.4) < 0.001);
});
