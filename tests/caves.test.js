import { test } from "node:test";
import assert from "node:assert/strict";
import {
  portals,
  chambers,
  caverns,
  hall,
  camps,
  havens,
  underground,
} from "../src/caves/map.js";
import { boost, roadSpeed, blocked, fromWall } from "../src/caves/cavern.js";
import {
  arrival,
  crossing,
  outside,
  surfacePoint,
  toward,
} from "../src/caves/portals.js";
import { clearVillage } from "../src/village/layout.js";
import { makeRoute } from "../src/route.js";
import { makeMotion } from "../src/motion.js";
import { makeCart, drawLength } from "../src/cart.js";
import { onlinePoint, restorePoint } from "../src/checkpoint.js";
import { homes } from "../src/orders.js";

const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clear = (q, r) => {
  const p = { ...q, y: 0 };
  clearVillage(p, r);
  return apart(p, q) < 1e-6;
};
function travel(from, goal, cart, step = 0.12) {
  const p = { x: from.x, y: 0, z: from.z },
    way = makeRoute(goal, cart);
  let length = 0;
  while (apart(p, goal) > 0.5 && length < 400) {
    const aim = way(p),
      d = apart(aim, p) || 1;
    p.x += (step * (aim.x - p.x)) / d;
    p.z += (step * (aim.z - p.z)) / d;
    clearVillage(p, cart ? 1.04 : 0.5);
    length += step;
  }
  return length;
}

test("every territory has a way down that a cart can reach, and arrival is clear", () => {
  assert.deepEqual(portals.map((o) => o.id).sort(), [
    "castle",
    "farm",
    "forest",
    "marsh",
    "peaks",
  ]);
  for (const { id, above, below } of portals) {
    assert.ok(!underground(above) && underground(below));
    for (const cart of [false, true]) {
      assert.ok(travel({ x: 0, z: -4 }, outside(above, 0.2), cart) < 400, id);
      const hub = { x: hall.x, z: hall.z + 6 };
      assert.ok(travel(hub, outside(below, 0.2), cart) < 90, id);
    }
    for (const end of [above, below]) {
      const p = outside(end, arrival);
      assert.ok(clear(p, 0.61), id);
      assert.ok(clear(outside(end, arrival - drawLength), 1.04), id);
      assert.equal(crossing(p), null);
      assert.equal(crossing(outside(end, -0.8)).portal.id, id);
    }
  }
});

test("walking into a mouth on foot or with a cart reaches the crossing at every frame rate", () => {
  for (const fps of [20, 60, 120])
    for (const { id, above, below } of portals)
      for (const end of [above, below])
        for (const hauling of [false, true]) {
          const p = { ...outside(end, 4.6), y: 0 },
            cart = makeCart();
          if (hauling) {
            const back = outside(end, 4.6 + drawLength);
            cart.place(back.x, back.z, end.yaw + Math.PI);
            if (!clear(back, 1.04)) continue;
          }
          const m = makeMotion(p, cart);
          if (hauling) m.action("pickup");
          const x = -Math.sin(end.yaw),
            z = -Math.cos(end.yaw);
          let found = null;
          for (let i = 0; i < fps * 5 && !found; i++) {
            m.advance(1 / fps, x, z, 0);
            found = crossing(p);
          }
          assert.equal(found?.portal.id, id, `${id} ${fps} ${hauling}`);
        }
});

test("the deep roads are quicker than the ground between any two far territories", () => {
  const far = portals.filter((o) => o.id !== "castle");
  for (const a of far)
    for (const b of far) {
      if (a === b) continue;
      const above = travel(outside(a.above, 4), outside(b.above, 1), false);
      const p = { ...outside(a.below, arrival) },
        goal = outside(b.below, 0.2),
        way = makeRoute(goal);
      let time = 0;
      while (apart(p, goal) > 0.6 && time < 90) {
        const aim = way(p),
          d = apart(aim, p) || 1,
          step = 4.6 * boost(p) * 0.03;
        p.x += (step * (aim.x - p.x)) / d;
        p.z += (step * (aim.z - p.z)) / d;
        clearVillage(p, 0.5);
        time += 0.03;
      }
      assert.ok(time < (above / 4.6) * 0.62, `${a.id} ${b.id} ${time}`);
    }
});

test("walls, the crystal and pillars hold walkers and block sight", () => {
  for (const fps of [20, 60])
    for (const room of chambers)
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        const p = {
          x: room.x + 3.4 * Math.sin(a),
          y: 0,
          z: room.z + 3.4 * Math.cos(a),
        };
        const m = makeMotion(p);
        m.pace = roadSpeed;
        for (let i = 0; i < fps * 3; i++) {
          if (i % fps === 0) m.action("roll");
          m.advance(1 / fps, Math.sin(a), Math.cos(a), 0);
          assert.ok(fromWall(p.x, p.z) < -0.39);
        }
      }
  const { northeast, northwest } = caverns;
  assert.ok(blocked(northeast.x, northeast.z, northwest.x, northwest.z));
  assert.ok(blocked(hall.x - 6, hall.z, hall.x + 6, hall.z));
  assert.ok(!blocked(hall.x + 5, hall.z, hall.x + 20, hall.z - 2));
  assert.equal(boost({ x: 0, z: 0 }), 1);
  assert.equal(boost(northeast), 1);
  for (const c of camps)
    for (const h of havens) assert.ok(apart(c, h) > c.r + h.r);
});

test("the guide leads through a mouth to goals on the other side", () => {
  const pearl = homes.get("Pearl"),
    clover = homes.get("Clover");
  const p = { x: hall.x, z: hall.z + 6 };
  assert.equal(toward(p, pearl).portal.id, "castle");
  assert.equal(toward(p, clover).portal.id, "farm");
  assert.ok(underground(toward(p, clover).goal));
  assert.equal(toward({ x: 0, z: 0 }, pearl).portal, null);
  const up = toward({ x: 90, z: -15 }, p);
  assert.equal(up.portal.id, "farm");
  assert.ok(!underground(up.goal));
});

test("device saves resume below, the cloud gets the nearest way out", () => {
  const spot = { x: hall.x + 40, z: hall.z + 1 };
  const p = {};
  restorePoint(p, spot);
  assert.ok(apart(p, spot) < 1e-9);
  const row = onlinePoint(spot);
  assert.ok(Math.hypot(row.x, row.z) <= 18.001);
  const q = {};
  restorePoint(q, row, true);
  const farm = portals.find((o) => o.id === "farm");
  assert.ok(apart(q, outside(farm.above, arrival)) < 1e-6);
  assert.deepEqual(surfacePoint({ x: 3, z: 4 }), { x: 3, z: 4 });
  const nowhere = {};
  restorePoint(nowhere, { x: 900, z: 0 });
  assert.equal(nowhere.x, undefined);
  const cart = makeCart();
  cart.restore({ x: hall.x + 6, z: hall.z + 1, yaw: 0 });
  assert.equal(cart.x, hall.x + 6);
});
