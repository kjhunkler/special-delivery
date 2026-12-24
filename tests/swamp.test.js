import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3, Group, Matrix4 } from "three";
import { makeMotion } from "../src/motion.js";
import { makeCart } from "../src/cart.js";
import { onlinePoint, restorePoint } from "../src/checkpoint.js";
import { clearVillage } from "../src/village/layout.js";
import { makeRoute } from "../src/route.js";
import { makeFrogs } from "../src/swamp/frogs.js";
import { fromBank } from "../src/swamp/marsh.js";
import { islands, paths, stations } from "../src/swamp/trails.js";

test("all boardwalks take the axle and preserve local and mapped checkpoints", () => {
  for (const { x1, x2, z1, z2 } of paths)
    for (let i = 0; i <= 50; i++) {
      const x = x1 + ((x2 - x1) * i) / 50,
        z = z1 + ((z2 - z1) * i) / 50;
      const p = { x, z };
      clearVillage(p, 1.13);
      assert.deepEqual(p, { x, z });
      const cloud = onlinePoint(p);
      assert.ok(Math.hypot(cloud.x, cloud.z) <= 18);
      for (const online of [true, false]) {
        const out = {};
        restorePoint(out, online ? cloud : p, online);
        assert.ok(Math.hypot(out.x - x, out.z - z) < 1e-8);
      }
    }
});

test("the guide can reach each island, each marsh resident and the market again", () => {
  for (const cart of [false, true]) {
    const p = { x: 0, z: 0 };
    const people = Object.values(stations).map(([x, z]) => ({ x, z }));
    for (const goal of [...people, ...islands, { x: 0, z: 0 }]) {
      const route = makeRoute(goal, cart);
      for (
        let i = 0;
        i < 800 && Math.hypot(goal.x - p.x, goal.z - p.z) > 0.45;
        i++
      ) {
        const q = route(p);
        const d = Math.hypot(q.x - p.x, q.z - p.z) || 1;
        const k = Math.min(0.2 / d, 1);
        p.x += (q.x - p.x) * k;
        p.z += (q.z - p.z) * k;
        clearVillage(p, cart ? 1.04 : 0.4);
      }
      assert.ok(
        Math.hypot(goal.x - p.x, goal.z - p.z) < 0.5,
        JSON.stringify({ p, goal, cart }),
      );
    }
  }
});

test("the loaded cart can turn along the island loop and come back through the gate", () => {
  for (const fps of [20, 60]) {
    const cart = makeCart(),
      p = new Vector3(19, 0, -38.8);
    cart.restore({ x: 19, z: -37, yaw: Math.PI });
    cart.load = { good: "wood", count: 6 };
    const motion = makeMotion(p, cart);
    motion.action("pickup");
    assert.ok(cart.held);
    for (const goal of [
      ...islands.slice(0, 6),
      islands[0],
      { x: 19, z: -38 },
    ]) {
      for (let i = 0; i < fps * 16; i++) {
        const dx = goal.x - cart.x,
          dz = goal.z - cart.z,
          d = Math.hypot(dx, dz);
        if (d < 1.2) break;
        motion.advance(1 / fps, dx / d, dz / d, 0);
        if (cart.z < -42) assert.ok(fromBank(cart.x, cart.z) <= -1.039);
      }
      assert.ok(
        Math.hypot(goal.x - cart.x, goal.z - cart.z) < 1.2,
        JSON.stringify({ cart, goal, fps }),
      );
    }
  }
});

test("a jump or roll cannot leave a courier stranded in deep water", () => {
  for (const { x, z } of islands)
    for (const button of ["jump", "roll"]) {
      const p = new Vector3(x, 0, z),
        motion = makeMotion(p);
      motion.advance(0.05, -1, 0, 0);
      motion.action(button);
      for (let i = 0; i < 70; i++) {
        motion.advance(0.05, -1, 0, 0);
        assert.ok(fromBank(p.x, p.z) <= -0.399);
      }
    }
});

test("frogs jump away, make ripples and come back to their bank", () => {
  for (const fps of [20, 60, 120]) {
    const root = new Group(),
      update = makeFrogs(root, -0.26);
    const near = { x: 21, z: -51 },
      away = { x: 12, z: -56 };
    const body = root.children[0],
      wave = root.getObjectByName("Lily ripples");
    const pos = () => {
      const matrix = new Matrix4();
      body.getMatrixAt(0, matrix);
      return new Vector3().setFromMatrixPosition(matrix);
    };
    update(near, 0);
    const start = pos();
    let peak = 0,
      splash = false;
    for (let i = 1; i <= fps * 2; i++) {
      update(near, i / fps);
      peak = Math.max(peak, pos().y);
      if (wave.visible) splash = true;
    }
    assert.ok(peak > 1 && splash && pos().y < 0);
    for (let i = fps * 2 + 1; i <= fps * 4; i++) update(away, i / fps);
    assert.ok(pos().distanceTo(start) < 0.01 && !wave.visible);
  }
});
