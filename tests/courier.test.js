import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, PerspectiveCamera, Vector3, Box3, Raycaster } from "three";
import { followCamera, views } from "../src/camera.js";
import { makeMotion, strideRate } from "../src/motion.js";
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
    const flag = new Vector3(0, 20.27, -41.1).project(camera);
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
test("roll is repeatable across frame rates and cannot pass a house", () => {
  for (const rate of [20, 30, 60, 120]) {
    const p = new Vector3(),
      m = makeMotion(p);
    m.action("roll");
    for (let i = 0; i < rate; i++) m.advance(1 / rate, 0, 0, 0);
    close(p.z, -4.15);
    p.set(3, 0, 5.6);
    m.aim(Math.PI / 2);
    m.aim(null);
    m.action("roll");
    for (let i = 0; i < rate; i++) m.advance(1 / rate, 0, 0, 0);
    assert.ok(p.x < 5.32, "house at " + rate + " fps");
  }
});
test("run through the cross street or jump the bench and land", () => {
  for (const z of [0, 13.35]) {
    const p = new Vector3(3.39, 0, z),
      m = makeMotion(p);
    for (let i = 0; i < 60; i++) {
      if (i === 11 && z !== 0) m.action("jump");
      m.advance(1 / 60, 1, 0, 0);
    }
    assert.ok(z === 0 ? p.x > 7 : p.x > 6.07);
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

test("each boot stays planted through mid-stance while the opposite knee lifts", () => {
  const rig = makeCourier(new Group());
  // Build up speed on the level stretch so the ankle height is measured on flat ground.
  rig.hero.position.z = 10;
  const m = makeMotion(rig.hero.position);
  for (let i = 0; i < 90; i++) m.advance(1 / 120, 0, -1, 0);
  for (const [i, limb] of rig.limbs.entries()) {
    const center = (i + 1) * Math.PI;
    for (const offset of [-0.21, 0, 0.21]) {
      m.state.phase = center + offset;
      rig.hero.position.z = -offset / strideRate;
      pose(rig, m.state);
      const planted = limb.ankle.getWorldPosition(new Vector3());
      const rising = rig.limbs[1 - i].ankle.getWorldPosition(new Vector3());
      close(planted.y, 0.128, 0.001);
      close(planted.z, 0, 0.001);
      assert.ok(rising.y > planted.y + 0.15);
    }
  }
});

test("hair tips follow the stride, lag at takeoff and settle after landing", () => {
  const rig = makeCourier(new Group());
  const bend = rig.locks.geometry.morphAttributes.position[0];
  const tips = Array.from({ length: bend.count }, (_, i) => bend.getY(i));
  assert.equal(Math.min(...tips), 0);
  assert.ok(Math.max(...tips) > 0.05 && Math.max(...tips) < 0.08);
  for (const fps of [20, 30, 60, 120]) {
    const m = makeMotion(rig.hero.position.set(0, 0, 0));
    const frame = (y = 0) => {
      m.advance(1 / fps, 0, y, 0);
      pose(rig, m.state);
      return rig.locks.morphTargetInfluences[0];
    };
    const run = Array.from({ length: fps }, () => frame(-1));
    assert.ok(Math.min(...run) < -0.35 && Math.max(...run) > 0.35);
    for (let i = 0; i < fps; i++) frame();
    close(m.state.hair, 0, 0.001);
    m.action("jump");
    assert.ok(frame() < 0);
    const paused = m.state.hair;
    m.advance(0, 0, 0, 0);
    assert.equal(m.state.hair, paused);
    const jump = [],
      landing = [];
    for (let i = 0; i < fps; i++) {
      const flex = frame();
      if (m.state.landing) landing.push(flex);
      else if (rig.hero.position.y > 0) jump.push(flex);
    }
    assert.ok(Math.max(...jump) > 0.3);
    assert.ok(Math.min(...landing) < -0.2);
    close(frame(), 0, 0.025);
  }
});

test("the roll stays near the ground and restores the incoming stride", () => {
  const rig = makeCourier(new Group());
  const bounds = new Box3();
  for (const input of [0, -1]) {
    const m = makeMotion(rig.hero.position.set(0, 0, 10));
    for (let i = 0; i < 90; i++) m.advance(1 / 120, 0, input, 0);
    const phase = m.state.phase;
    m.action("roll");
    do {
      m.advance(1 / 120, 0, input, 0);
      pose(rig, m.state);
      rig.hero.updateMatrixWorld();
      bounds.makeEmpty();
      rig.hero.traverseVisible((part) => {
        if (part.isMesh) bounds.expandByObject(part, true);
      });
      assert.ok(
        bounds.min.y > -0.02 && bounds.min.y < 0.16,
        "clearance " + bounds.min.y + " at roll " + m.state.roll,
      );
    } while (m.state.roll > 0);
    close(rig.root.rotation.x, 0);
    close(m.state.phase, phase);
    close(m.state.speed, Math.abs(input), 0.001);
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
