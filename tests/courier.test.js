import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, PerspectiveCamera, Vector3, Box3 } from "three";
import { followCamera, views } from "../src/camera.js";
import { makeMotion } from "../src/motion.js";
import { makeCourier } from "../src/courier.js";
import { pose } from "../src/pose.js";

const close = (actual, expected, epsilon = 1e-6) =>
  assert.ok(
    Math.abs(actual - expected) < epsilon,
    actual + " should be near " + expected,
  );

test("outdoors leaves room for the whole courier and castle in both orientations", () => {
  for (const aspect of [4 / 3, 3 / 4, 16 / 9]) {
    const camera = new PerspectiveCamera(57, aspect, 0.07, 125);
    const orbit = followCamera(camera);
    orbit.update(new Vector3(), 1 / 60);
    camera.updateMatrixWorld();
    const foot = new Vector3().project(camera);
    const crown = new Vector3(0, 2.29, 0).project(camera);
    const flag = new Vector3(0, 17.92, -35.5).project(camera);
    const portion = (crown.y - foot.y) / 2;
    assert.ok(portion > 0.21 && portion < 0.29);
    assert.ok(foot.y > -0.63 && foot.y < -0.38);
    assert.ok(flag.y < 0.98);
    const wideHeight = camera.position.y;
    followCamera(camera, views.indoor).update(new Vector3(), 1 / 60);
    close(camera.position.z, (aspect < 1 ? 5.5 : 5.05) * Math.cos(0.15));
    assert.ok(camera.position.y < wideHeight);
  }
});
test("camera filters jump height, handles restore and stops while paused", () => {
  const camera = new PerspectiveCamera();
  const orbit = followCamera(camera);
  const p = new Vector3();
  orbit.update(p, 0.016);
  const start = camera.position.clone();
  p.y = 1;
  orbit.update(p, 0.016);
  assert.ok(camera.position.y > start.y && camera.position.y < start.y + 0.1);
  orbit.orbit(240, 410);
  const before = camera.position.clone();
  orbit.update(p, 0);
  assert.ok(before.equals(camera.position));
  p.x = 15;
  orbit.update(p, 0);
  close(camera.position.x, 15);
});
test("turn and simultaneous movement, aim and swing remain camera-relative", () => {
  const p = new Vector3();
  const m = makeMotion(p);
  m.advance(1 / 60, 1, 0, 0);
  assert.ok(m.state.facing > Math.PI / 2 && m.state.facing < Math.PI);
  m.aim(-Math.PI / 2);
  for (let i = 0; i < 12; i++) m.advance(1 / 60, 1, 0, 0);
  assert.ok(p.x > 0);
  close(m.state.facing, -Math.PI / 2);
  m.aim(null);
  m.action("attack");
  m.advance(0.02, 1, 0, 0);
  close(m.state.facing, -Math.PI / 2);
  assert.ok(m.state.hit > 0);
  const frozen = p.clone();
  m.advance(0, 0, 1, 0);
  assert.ok(frozen.equals(p));
});
test("roll is repeatable across frame rates and cannot pass a rail", () => {
  for (const rate of [20, 30, 60, 120]) {
    const p = new Vector3(),
      m = makeMotion(p);
    m.action("roll");
    for (let i = 0; i < rate; i++) m.advance(1 / rate, 0, 0, 0);
    close(p.z, -4.15);
    p.set(3, 0, 6);
    m.aim(Math.PI / 2);
    m.aim(null);
    m.action("roll");
    for (let i = 0; i < rate; i++) m.advance(1 / rate, 0, 0, 0);
    assert.ok(p.x < 5.3, "rail at " + rate + " fps");
  }
});
test("walk through an opening or jump the fence and land", () => {
  for (const z of [0, 6]) {
    const p = new Vector3(3, 0, z),
      m = makeMotion(p);
    for (let i = 0; i < 60; i++) {
      if (i === 11 && z === 6) m.action("jump");
      m.advance(1 / 60, 1, 0, 0);
    }
    assert.ok(p.x > 7);
    close(p.y, 0);
  }
});
test("tucked head clears the ground throughout the roll", () => {
  const rig = makeCourier(new Group());
  const m = makeMotion(rig.hero.position);
  m.action("roll");
  const bounds = new Box3();
  for (let i = 0; i < 60; i++) {
    m.advance(1 / 120, 0, 0, 0);
    pose(rig, m.state);
    rig.hero.updateMatrixWorld();
    bounds.setFromObject(rig.head, true);
    assert.ok(
      bounds.min.y > -0.02,
      "hair at " + bounds.min.y + " on frame " + i,
    );
  }
});
