import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, PerspectiveCamera, Vector3 } from "three";
import { makeCart, drawLength } from "../src/cart.js";
import { makeHandcart } from "../src/handcart.js";
import { makeMotion } from "../src/motion.js";
import { makeCourier } from "../src/courier.js";
import { pose } from "../src/pose.js";
import { ground } from "../src/terrain.js";
import { clearVillage } from "../src/village/layout.js";

function hitch(z, yaw = Math.PI, x = 0) {
  const p = new Vector3(
    x + drawLength * Math.sin(yaw),
    0,
    z + drawLength * Math.cos(yaw),
  );
  const cart = makeCart();
  cart.restore({ x, z, yaw });
  const m = makeMotion(p, cart);
  assert.equal(m.primary, "pickup");
  m.action(m.primary);
  for (let i = 0; i < 24; i++) m.advance(1 / 60, 0, 0, 0);
  assert.equal(cart.lift, 1);
  return { cart, p, m };
}

test("a trip from the spawn offers the handles, blocks combat, and leaves a parked cart", () => {
  const p = new Vector3(),
    cart = makeCart(),
    m = makeMotion(p, cart);
  assert.equal(m.primary, "attack");
  for (let i = 0; i < 32; i++) m.advance(1 / 60, 0, -1, 0);
  assert.equal(m.primary, "pickup");
  m.action(m.primary);
  assert.equal(m.primary, "drop");
  m.aim(1);
  for (const action of ["jump", "attack", "roll"]) m.action(action);
  for (let i = 0; i < 145; i++) m.advance(1 / 60, 0, -1, 0);
  assert.equal(m.state.aiming, false);
  assert.equal(m.state.air + m.state.roll + m.state.hit, 0);
  assert.ok(p.z < cart.z && cart.z < -4);
  assert.ok(Math.abs(m.state.effort) < 0.001, "market is level");
  const parked = { x: cart.x, z: cart.z, yaw: cart.yaw };
  const point = p.clone();
  m.advance(0, 1, 0, 0);
  assert.ok(point.equals(p));
  m.action(m.primary);
  assert.equal(m.primary, "pickup");
  for (let i = 0; i < 60; i++) m.advance(1 / 60, 0, -1, 0);
  assert.equal(m.primary, "attack");
  assert.equal(cart.lift, 0);
  const restored = makeCart();
  restored.restore(parked);
  for (const key of Object.keys(parked)) {
    assert.equal(cart[key], parked[key]);
    assert.equal(restored[key], parked[key]);
  }
  assert.equal(restored.held, false);
  m.action(m.primary);
  m.advance(1 / 60, 0, 0, 0);
  assert.ok(m.state.hit > 0);
});

test("the load starts slowly, resists a climb, coasts to a stop and can be pushed back", () => {
  const speeds = [];
  for (const [z, sign] of [
    [-23, -1],
    [7, -1],
    [-29, 1],
  ]) {
    const { p, m, cart } = hitch(z, sign === 1 ? 0 : Math.PI);
    m.advance(1 / 60, 0, sign, 0);
    assert.ok(m.state.speed < 0.1);
    for (let i = 0; i < 30; i++) m.advance(1 / 60, 0, sign, 0);
    speeds.push(m.state.speed);
    const release = p.z;
    for (let i = 0; i < 75; i++) m.advance(1 / 60, 0, 0, 0);
    const coast = (p.z - release) * sign;
    assert.ok(coast > 0.08 && coast < 0.65);
    assert.ok(m.state.speed < 0.001);
    const wheel = cart.wheels[0];
    for (let i = 0; i < 55; i++) m.advance(1 / 60, 0, -sign, 0);
    assert.ok((p.z - release) * sign < 0 && cart.wheels[0] < wheel);
    assert.ok(m.state.reverse);
  }
  const [uphill, flat, downhill] = speeds;
  assert.ok(uphill < flat && flat < downhill && downhill < 1);
});

test("both hands track the grips over the crest and on a side slope", () => {
  const scene = new Group(),
    rig = makeCourier(scene),
    draw = makeHandcart(scene),
    camera = new PerspectiveCamera();
  for (const [z, yaw, x] of [
    [-19, Math.PI, 0],
    [-26.3, Math.PI / 2, 13.5],
  ]) {
    const { cart, p, m } = hitch(z, yaw, x);
    for (let i = 0; i < 260; i++) {
      m.advance(1 / 60, Math.sin(yaw), Math.cos(yaw), 0);
      if (i % 5) continue;
      rig.hero.position.set(p.x, ground(p.x, p.z), p.z);
      const grips = draw(cart, p, m.state.time, camera, false);
      pose(rig, m.state, grips);
      for (const [index, limb] of rig.limbs.entries()) {
        const hand = limb.hand.getWorldPosition(new Vector3());
        assert.ok(hand.distanceTo(grips[index]) < 0.025);
      }
    }
  }
});

test("steering rolls the two wheels independently and stops the axle at a house", () => {
  for (const fps of [20, 60, 120]) {
    const { cart, p, m } = hitch(5.9);
    for (let i = 0; i < fps * 3; i++) {
      m.advance(1 / fps, 1, 0, 0);
      const axle = { x: cart.x, z: cart.z, y: 0 };
      clearVillage(axle, 1.04);
      assert.equal(axle.x, cart.x);
      assert.ok(p.x < 5.5);
    }
    assert.ok(Math.abs(cart.wheels[0] - cart.wheels[1]) > 1);
    assert.ok(cart.x > 1 && m.state.speed < 0.01);
  }
});
