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

test("the enclosing walls have a passage at the wheat and pine gates and cut away for the camera", () => {
  const scene = new Group(),
    update = makeRamparts(scene);
  scene.updateMatrixWorld();
  const center = new Vector3(0, 1.6, 0);
  for (let i = 0; i < 360; i++) {
    const a = (i * Math.PI) / 180,
      normal = new Vector3(Math.sin(a), 0, Math.cos(a));
    const ray = new Raycaster(center, normal);
    const hit = ray.intersectObject(scene)[0];
    if (Math.abs(i - 90) <= 3 || Math.abs(i - 270) <= 3) {
      assert.equal(hit, undefined, "side gate obstructed at " + i);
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

test("only the south gate stays closed", () => {
  const p = new Vector3(0, 0, 27),
    m = makeMotion(p);
  for (let i = 0; i < 240; i++) m.advance(0.05, 0, 1, 0);
  assert.ok(Math.abs(p.z - 41.6) < 0.001);
});

test("the courier and the cart pass through both side gates and back", () => {
  for (const fps of [20, 30, 60, 120])
    for (const side of [-1, 1])
      for (const out of [1, -1])
        for (const hauling of [false, true]) {
          const dir = side * out;
          const p = new Vector3(side * (out > 0 ? 38 : 49), 0, 0.1),
            cart = makeCart();
          if (hauling)
            cart.restore({ x: p.x, z: p.z, yaw: (dir * Math.PI) / 2 });
          const m = makeMotion(p, cart);
          if (hauling) {
            p.x += dir * 1.7;
            m.action("pickup");
          }
          for (let i = 0; i < fps * 4; i++) m.advance(1 / fps, dir, 0, 0);
          assert.equal(cart.held, hauling);
          assert.ok(
            out > 0 ? p.x * side > 47 : p.x * side < 40,
            JSON.stringify({ fps, side, out, hauling, x: p.x }),
          );
        }
});

test("the walls slide a traveller along either side of an open gate", () => {
  for (const side of [-1, 1])
    for (const radius of [0.4, 1.13]) {
      const at = (x, z) => {
        const p = { x: side * x, z };
        constrainWalls(p, radius);
        return [p.x * side, p.z];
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
