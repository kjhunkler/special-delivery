import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { makeMotion } from "../src/motion.js";
import { makeCart } from "../src/cart.js";
import { onlinePoint, restorePoint } from "../src/checkpoint.js";
import { constrainWalls } from "../src/terrain.js";
import {
  clearVillage,
  blocksView,
  sites,
  keep,
} from "../src/village/layout.js";
import { makeRamparts } from "../src/village/ramparts.js";

test("the enclosing walls have a passage at all three gates and cut away for the camera", () => {
  const scene = new Group(),
    update = makeRamparts(scene);
  scene.updateMatrixWorld();
  const center = new Vector3(0, 1.6, 0);
  for (let i = 0; i < 360; i++) {
    const a = (i * Math.PI) / 180,
      normal = new Vector3(Math.sin(a), 0, Math.cos(a));
    const ray = new Raycaster(center, normal);
    const hit = ray.intersectObject(scene)[0];
    if ([0, 90, 270, 360].some((gate) => Math.abs(i - gate) <= 3)) {
      assert.equal(hit, undefined, "gate obstructed at " + i);
      continue;
    }
    assert.ok(hit, "gap at " + i);
    const p = hit.point.clone();
    constrainWalls(p);
    assert.ok(p.distanceTo(hit.point) < 0.75);
    const camera = { position: hit.point.clone().addScaledVector(normal, 6) };
    update(p, camera);
    const active = [];
    scene.traverseVisible((o) => {
      if (o.isMesh) active.push(o);
    });
    const visible = new Raycaster(
      camera.position,
      normal.clone().negate(),
      0,
      6.8,
    );
    assert.equal(visible.intersectObjects(active, false).length, 0);
  }
});

test("the cart can take the straight route from the market to the castle door", () => {
  for (const fps of [20, 60, 120]) {
    const p = new Vector3(),
      cart = makeCart(),
      m = makeMotion(p, cart);
    for (let i = 0; i < fps * 0.54; i++) m.advance(1 / fps, 0, -1, 0);
    assert.equal(m.primary, "pickup");
    m.action(m.primary);
    let effort = 0;
    for (let i = 0; i < fps * 13; i++) {
      m.advance(1 / fps, 0, -1, 0);
      effort = Math.max(effort, m.state.effort);
    }
    assert.ok(effort > 0.6);
    assert.ok(p.z < -33 && p.z > -34);
    assert.ok(m.state.speed < 0.01);
    m.action("drop");
    const copy = makeCart();
    copy.restore(cart);
    assert.equal(copy.z, cart.z);
  }
});

test("the walls stay solid beside the gates and behind the castle", () => {
  for (const [x, z, dx, dz] of [
    [0, -41, 0, -1],
    [9, 38, 0, 1],
    [-17, 38, 0, 1],
    [38, 9, 1, 0],
    [-38, -9, -1, 0],
    [30, 30, 1, 1],
    [-30, 30, -1, 1],
  ])
    for (const action of [null, "roll", "jump"]) {
      const p = new Vector3(x, 0, z),
        m = makeMotion(p);
      if (action) m.action(action);
      for (let i = 0; i < 80; i++) {
        m.advance(0.05, dx, dz, 0);
        assert.ok(Math.abs(p.x) <= 41.601 && Math.abs(p.z) <= 41.601);
        assert.ok(Math.abs(p.x) + Math.abs(p.z) < 65.5);
      }
    }
});

// The three gates, as directions out of town.
const gates = [
  [1, 0],
  [-1, 0],
  [0, 1],
];
test("the courier and the cart pass through all three gates and back", () => {
  for (const fps of [20, 30, 60, 120])
    for (const [gx, gz] of gates)
      for (const out of [1, -1])
        for (const hauling of [false, true]) {
          const from = out > 0 ? 38 : 49,
            dx = gx * out,
            dz = gz * out;
          const p = new Vector3(
              gx * from + 0.1 * gz,
              0,
              gz * from + 0.1 * Math.abs(gx),
            ),
            cart = makeCart();
          if (hauling)
            cart.restore({ x: p.x, z: p.z, yaw: Math.atan2(dx, dz) });
          const m = makeMotion(p, cart);
          if (hauling) {
            p.x += dx * 1.7;
            p.z += dz * 1.7;
            m.action("pickup");
          }
          for (let i = 0; i < fps * 4; i++) m.advance(1 / fps, dx, dz, 0);
          assert.equal(cart.held, hauling);
          const reached = p.x * gx + p.z * gz;
          assert.ok(
            out > 0 ? reached > 47 : reached < 40,
            JSON.stringify({ fps, gx, gz, out, hauling, reached }),
          );
        }
});

test("the walls slide a traveller along either side of an open gate", () => {
  for (const [gx, gz] of gates)
    for (const radius of [0.4, 1.13]) {
      // Distances out of town and along the wall.
      const at = (out, along) => {
        const p = gz ? { x: along, z: out } : { x: gx * out, z: along };
        constrainWalls(p, radius);
        return gz ? [p.z, p.x] : [p.x * gx, p.z];
      };
      assert.deepEqual(at(43.5, 0), [43.5, 0]);
      assert.deepEqual(at(41.9, 9), [42 - radius, 9]);
      assert.deepEqual(at(45.2, -9), [45.325 + radius, -9]);
      assert.deepEqual(at(43.6, 2.5), [43.6, 2.45 - radius]);
    }
});
test("local and online saves round trip across town within the deployed reducer's range", () => {
  let count = 0;
  for (let x = -42; x <= 42; x += 2)
    for (let z = -42; z <= 42; z += 2) {
      const p = new Vector3(x, 0, z);
      clearVillage(p);
      if (p.x !== x || p.z !== z) continue;
      const row = onlinePoint(p);
      assert.ok(Math.hypot(row.x, row.z) <= 18.001);
      for (const online of [true, false]) {
        const q = new Vector3();
        restorePoint(q, online ? row : p, online);
        assert.ok(p.distanceTo(q) < 1e-6);
      }
      count++;
    }
  assert.ok(count > 900);
  const old = new Vector3();
  restorePoint(old, { x: 0, z: 13.35 });
  assert.ok(old.z > 15.9, "old saves clear the new fountain");
  restorePoint(old, { x: 0, z: -7 }, true);
  assert.equal(old.z, -7);
});

test("the camera can see the courier in front of shops, under the awning and beside the gate towers", () => {
  const bakery = sites.find((s) => s.kind === "bakery");
  const p = new Vector3(0, 0, -10);
  assert.equal(blocksView(bakery, p, { x: 0, y: 4, z: -2 }), false);
  assert.equal(blocksView(bakery, p, { x: 9, y: 4, z: -19 }), true);
  assert.equal(blocksView(keep, { x: 0, z: -33 }, { x: -7.6, z: -33.7 }), true);
  const from = (u, v, y) => ({
    x: bakery.x + bakery.cos * u + bakery.sin * v,
    z: bakery.z - bakery.sin * u + bakery.cos * v,
    y,
  });
  assert.equal(blocksView(bakery, from(-2, 1.14, 0), from(2, 1.18, 3.7)), true);
  assert.equal(blocksView(bakery, from(-2, 1.14, 0), from(-2, 8, 3.7)), false);
});
