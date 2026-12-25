import { test } from "node:test";
import assert from "node:assert/strict";
import { onRoad, radius, length, links, half } from "../src/road/map.js";
import { clearVillage } from "../src/village/layout.js";
import { makeCart } from "../src/cart.js";
import { makeMotion } from "../src/motion.js";
import { makeRoute } from "../src/route.js";
import { ground } from "../src/terrain.js";
import { restorePoint, onlinePoint } from "../src/checkpoint.js";
import { crossing } from "../src/caves/portals.js";

test("the whole road stays open, graded and safe to save with a cart", () => {
  for (const offset of [-2.5, 0, 2.5]) {
    let h = ground(0, -radius - offset);
    for (let s = 0; s <= length; s += 0.25) {
      const { x, z } = onRoad(s, offset);
      const p = { x, z };
      clearVillage(p, 1.13);
      assert.deepEqual(p, { x, z });
      assert.equal(crossing(p), null);
      const y = ground(x, z);
      assert.ok(Math.abs(y - h) < 0.06);
      h = y;
      const cloud = onlinePoint(p);
      assert.ok(Math.hypot(cloud.x, cloud.z) < 18);
      for (const online of [true, false]) {
        const saved = {};
        restorePoint(saved, online ? cloud : p, online);
        assert.ok(Math.hypot(saved.x - x, saved.z - z) < 1e-7);
      }
    }
  }
});

test("all four exits take a real handcart both ways", () => {
  for (const o of links)
    for (const direction of [-1, 1])
      for (const fps of [20, 60]) {
        const dx = o.dx * direction,
          dz = o.dz * direction;
        const x = o.x + (direction === 1 ? 0 : o.d * o.dx),
          z = o.z + (direction === 1 ? 0 : o.d * o.dz);
        const p = { x: x + dx * 1.8, z: z + dz * 1.8, y: 0 };
        const cart = makeCart();
        cart.restore({ x, z, yaw: Math.atan2(dx, dz) });
        const m = makeMotion(p, cart);
        m.action("pickup");
        assert.ok(cart.held, o.name);
        const goal = { x: x + dx * o.d, z: z + dz * o.d };
        for (
          let i = 0;
          i < fps * 18 && Math.hypot(goal.x - cart.x, goal.z - cart.z) > 0.8;
          i++
        )
          m.advance(1 / fps, dx, dz, 0);
        assert.ok(
          Math.hypot(goal.x - cart.x, goal.z - cart.z) < 0.8,
          JSON.stringify({ o, direction, fps, cart }),
        );
      }
});
test("the guide can navigate from an ambush back to the market with the cart", () => {
  for (let i = 0; i < 4; i++) {
    const next = makeRoute({ x: 0, z: 0 }, true);
    const p = onRoad((length * (2 * i + 1)) / 8);
    for (let j = 0; j < 1300 && Math.hypot(p.x, p.z) > 0.5; j++) {
      const q = next(p),
        dx = q.x - p.x,
        dz = q.z - p.z;
      const step = Math.min(1, 0.23 / (Math.hypot(dx, dz) || 1));
      p.x += step * dx;
      p.z += step * dz;
      clearVillage(p, 1.04);
    }
    assert.ok(Math.hypot(p.x, p.z) < 0.5, JSON.stringify(p));
  }
});
test("the far verge stops rolls and jumps", () => {
  for (let s = 0; s < length; s += 12)
    for (const action of ["roll", "jump"]) {
      const p = { ...onRoad(s), y: 0 },
        m = makeMotion(p);
      const dx = p.x / radius,
        dz = p.z / radius;
      m.advance(0.05, dx, dz, 0);
      m.action(action);
      for (let i = 0; i < 30; i++) m.advance(0.05, dx, dz, 0);
      assert.ok(Math.abs(Math.hypot(p.x, p.z) - radius - half + 0.4) < 0.001);
    }
});
