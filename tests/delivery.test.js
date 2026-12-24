import { test } from "node:test";
import assert from "node:assert/strict";
import {
  makeDelivery,
  doorstep,
  clearRoom,
  distance,
} from "../src/delivery.js";
import { makeRoute } from "../src/route.js";
import { makeMotion } from "../src/motion.js";
import { makeCart } from "../src/cart.js";
import { makeRoutines } from "../src/folk/routines.js";
import { clearVillage } from "../src/village/layout.js";
import { onlinePoint, restorePoint } from "../src/checkpoint.js";
import { rail } from "../src/village/farm.js";

const yard = { x: 63, z: -2.4 },
  counter = { x: 0, z: -1 };
test("a legacy save can take one pouch and earn one medal across reloads", () => {
  const order = makeDelivery();
  order.restore(undefined);
  order.restore("bad data");
  assert.equal(order.stage, "waiting");
  assert.ok(!order.exchange("give", yard, false, yard));
  assert.ok(!order.exchange("take", counter, false, yard));
  assert.ok(!order.exchange("take", { x: 0, z: 3 }, true, yard));
  assert.ok(order.exchange("take", counter, true, yard));
  assert.ok(!order.exchange("take", counter, true, yard));
  const resumed = makeDelivery();
  resumed.restore(order.stage);
  assert.equal(resumed.stage, "seeds");
  assert.ok(!resumed.exchange("give", counter, false, yard));
  assert.ok(resumed.exchange("give", { x: 61, z: -2 }, false, yard));
  const done = makeDelivery();
  done.restore(resumed.stage);
  assert.equal(done.stage, "delivered");
  assert.ok(!done.exchange("give", yard, false, yard));
  assert.ok(!done.exchange("take", counter, true, yard));
});

test("the guide leads from spawn to the open doors and the counter, then back to the street", () => {
  const q = makeDelivery(),
    cart = makeCart();
  const p = { x: 0, z: 0, y: 0 };
  const outside = makeMotion(p, cart);
  const aim = makeRoute(doorstep(2))(p);
  for (let i = 0; i < 240 && !q.cross(p, false); i++)
    outside.advance(1 / 60, 0, -1, Math.atan2(-aim.x, -aim.z));
  assert.equal(q.interaction(p, false, yard), "enter");
  assert.ok(q.cross(p, false));
  assert.ok(!q.cross(doorstep(-1), false));
  assert.equal(q.interaction(doorstep(2.82), false, yard), null);
  const room = { x: 0, z: 3.08, y: 0 };
  const inside = makeMotion(room, null, clearRoom);
  assert.equal(q.interaction(room, true, yard), null);
  for (let i = 0; i < 80; i++) inside.advance(0.025, 0, -1, 0);
  assert.equal(room.z, -1.35);
  assert.ok(q.exchange("take", room, true, yard));
  for (let i = 0; i < 80; i++) inside.advance(0.025, 0, 1, 0);
  assert.equal(q.interaction(room, true, yard), "exit");
  assert.ok(q.cross(room, true));
  assert.ok(!q.cross({ x: 2, z: 4.2 }, true));
  assert.equal(cart.held, false);
  assert.equal(cart.x, 1.94);
});

test("the wheat gate admits a cart in both directions and blocks both sides of each tower", () => {
  const cart = makeCart();
  cart.restore({ x: 38, z: 0, yaw: Math.PI / 2 });
  const p = { x: 39.85, z: 0, y: 0 };
  const motion = makeMotion(p, cart);
  motion.action("pickup");
  for (let i = 0; i < 230; i++) motion.advance(1 / 60, 1, 0, 0);
  assert.ok(cart.x > 46 && p.x < 52);
  for (let i = 0; i < 320; i++) motion.advance(1 / 60, -1, 0, 0);
  assert.ok(cart.x < 40 && p.x < 42);
  motion.action("drop");
  assert.equal(cart.held, false);
  for (const sign of [-1, 1]) {
    const fromTown = { x: 41, z: sign * 6, y: 0 },
      fromFarm = { x: 47, z: sign * 6, y: 0 };
    const a = makeMotion(fromTown),
      b = makeMotion(fromFarm);
    for (let i = 0; i < 90; i++) {
      a.advance(1 / 30, 1, 0, 0);
      b.advance(1 / 30, -1, 0, 0);
    }
    assert.equal(fromTown.x, 41.6);
    assert.ok(fromFarm.x > 45);
  }
});

test("the lane rail stops walking and rolls but allows a standing jump at tablet frame rates", () => {
  for (const fps of [20, 30, 60, 120]) {
    for (const sign of [-1, 1]) {
      const p = { x: rail.x - 3 * sign, z: 0, y: 0 };
      const motion = makeMotion(p);
      for (let i = 0; i < fps; i++) motion.advance(1 / fps, sign, 0, 0);
      assert.ok((p.x - rail.x) * sign < 0);
      motion.action("roll");
      for (let i = 0; i < fps; i++) motion.advance(1 / fps, sign, 0, 0);
      assert.ok((p.x - rail.x) * sign < 0);
      motion.action("jump");
      for (let i = 0; i < fps; i++) motion.advance(1 / fps, sign, 0, 0);
      assert.ok((p.x - rail.x) * sign > 1);
      assert.equal(p.y, 0);
    }
  }
});

test("the guide routes a loaded cart around the rail and an unladen courier over it", () => {
  const p = { x: 43, z: 0, y: 0 };
  assert.deepEqual(makeRoute(yard)(p), yard);
  const route = makeRoute(yard, true);
  for (let i = 0; i < 350 && distance(p, yard) > 1; i++) {
    const aim = route(p),
      d = distance(aim, p);
    assert.ok(d > 0);
    p.x += (0.12 * (aim.x - p.x)) / d;
    p.z += (0.12 * (aim.z - p.z)) / d;
    const free = { ...p };
    clearVillage(free, 1.04);
    assert.ok(distance(free, p) < 0.0001, JSON.stringify(p));
  }
  assert.ok(distance(p, yard) <= 1);
});

test("farm checkpoints round trip through the original online radius and reload clear of the rail", () => {
  for (const point of [
    { x: 43, z: 0 },
    { x: 49, z: 0 },
    yard,
    { x: 71.5, z: 12.5 },
  ]) {
    const row = onlinePoint(point);
    assert.ok(Math.hypot(row.x, row.z) <= 18);
    const p = {};
    restorePoint(p, row, true);
    assert.ok(distance(p, point) < 1e-8);
  }
  const p = {};
  restorePoint(p, rail);
  assert.ok(distance(p, rail) > 0.5);
});

test("Barley steps into view for the celebration and returns to the yard", () => {
  const r = makeRoutines(),
    cart = makeCart(),
    p = { x: 61, z: -2.4, y: 0 },
    camera = { x: 54, z: -2.4 };
  r.celebrate(p, camera);
  for (let i = 0; i < 60; i++) r.advance(1 / 60, p, {}, cart, null, camera);
  assert.equal(r.farmer.gesture, "cheer");
  assert.ok(Math.abs(r.farmer.z - p.z) > 1.4);
  for (let i = 0; i < 300; i++) r.advance(1 / 60, p, {}, cart, null, camera);
  assert.ok(distance(r.farmer, yard) < 0.05);
});

test("the introductory trail and seed pouch can be cancelled and taken again", () => {
  for (const carrying of [false, true]) {
    const quest = makeDelivery();
    if (carrying) assert.ok(quest.exchange("take", counter, true, yard));
    assert.ok(quest.cancel());
    assert.ok(!quest.cancel());
    const copy = makeDelivery();
    copy.restore(quest.stage);
    assert.equal(copy.stage, "available");
    assert.ok(!copy.exchange("give", yard, false, yard));
    assert.ok(copy.exchange("take", counter, true, yard));
    assert.ok(copy.exchange("give", yard, false, yard));
    assert.ok(!copy.cancel());
    assert.equal(copy.stage, "delivered");
  }
});
