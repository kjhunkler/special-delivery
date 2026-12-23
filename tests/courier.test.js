import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, PerspectiveCamera, Vector3, Box3, Raycaster } from "three";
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
test("each ear faces sideways with the center recessed behind the rim", () => {
  const { head } = makeCourier(new Group());
  head.updateWorldMatrix(true, true);
  for (const side of [-1, 1]) {
    // Probe the finished head in profile so a new lock covering the ear fails too.
    const sample = (z) => {
      const from = head.localToWorld(new Vector3(side, -0.057, z));
      const ray = new Raycaster(from, new Vector3(-side, 0, 0));
      return ray.intersectObject(head)[0];
    };
    const center = sample(-0.03);
    const rim = sample(-0.083);
    assert.ok(center.normal.x * side > 0.95, "ear opening faces outward");
    assert.ok(center.distance > rim.distance + 0.015, "inner ear is concave");
    assert.ok(rim.distance > 0.54, "ear stays close to the cheek");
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

test("the courier greets the camera with a grin, then resumes his original pose", () => {
  const rig = makeCourier(new Group());
  const p = rig.hero.position;
  const m = makeMotion(p);
  const heading = m.state.facing;
  const { surface } = rig.face;
  const mood = () => surface.userData.mood;
  assert.equal(mood(), "smile");
  const geometry = surface.geometry;
  m.greet(0.28);
  for (let i = 0; i < 30; i++) m.advance(1 / 60, 0, 0, 0.28);
  pose(rig, m.state);
  assert.equal(mood(), "joy");
  close(rig.hero.rotation.y, 0.28);
  assert.equal(m.state.facing, heading);
  assert.equal(p.length(), 0);
  m.advance(0, 1, 0, 0.28);
  assert.equal(m.state.wave, 1);
  for (let i = 0; i < 130; i++) m.advance(1 / 60, 0, 0, 0.28);
  pose(rig, m.state);
  close(rig.hero.rotation.y, heading);
  assert.equal(mood(), "smile");
  assert.equal(surface.geometry, geometry);
  assert.equal(
    geometry.attributes.position.count,
    geometry.attributes.uv.count,
  );
});

test("actions take precedence over a greeting and blinking", () => {
  const rig = makeCourier(new Group());
  const m = makeMotion(rig.hero.position);
  const frame = (x = 0) => {
    m.advance(1 / 60, x, 0, 0);
    pose(rig, m.state);
    return rig.face.surface.userData.mood;
  };
  m.greet(0);
  for (let i = 0; i < 25; i++) frame();
  assert.equal(frame(1), "smile");
  assert.equal(m.state.wave, 0);
  for (let i = 0; i < 30; i++) frame();
  m.greet(0);
  for (let i = 0; i < 25; i++) frame();
  m.action("attack");
  assert.equal(frame(), "focus");
  assert.equal(m.state.wave, 0);
  for (let i = 0; i < 30; i++) frame();
  m.state.time = 3.72;
  assert.equal(frame(), "blink");
  m.aim(1);
  assert.equal(frame(), "focus");
  m.aim(null);
  m.action("jump");
  assert.equal(frame(), "joy");
  for (let i = 0; i < 44; i++) frame();
  assert.equal(frame(), "tuck");
  for (let i = 0; i < 20; i++) frame();
  assert.equal(frame(), "smile");
  m.action("roll");
  m.greet(0.2);
  assert.equal(frame(), "tuck");
  assert.equal(m.state.wave, 0);
});
