import { test } from "node:test";
import assert from "node:assert/strict";
import { Group } from "three";
import { cast } from "../src/folk/cast.js";
import { makeMotion } from "../src/motion.js";
import { makeRoute } from "../src/route.js";
import { onlinePoint, restorePoint } from "../src/checkpoint.js";
import { clearVillage } from "../src/village/layout.js";
import { makeForest } from "../src/forest/forest.js";
import {
  bounds,
  camps,
  havens,
  stations,
  trails,
} from "../src/forest/trails.js";
import {
  blocked,
  boulders,
  hut,
  logs,
  obstacles,
  trees,
} from "../src/forest/woods.js";

const rates = [20, 30, 60, 120];
const cartRadius = 1.13;
function free(x, z, radius = 0.4, y = 0) {
  const p = { x, z, y };
  clearVillage(p, radius);
  return Math.hypot(p.x - x, p.z - z) < 1e-9;
}
function* inside(step) {
  for (let x = -103.5; x < -45.8; x += step)
    for (let z = -31.5; z <= 31.5; z += step) yield [x, z];
}

test("the edge of the forest holds walkers, rolls and jumps at every frame rate", () => {
  for (const fps of rates)
    for (const [x, z, dx, dz] of [
      [-53, 25, 0, 1],
      [-53, -25, 0, -1],
      [-94, -17, -1, 0.3],
      [-93, 15, -1, 0.2],
      [-80, 28, -0.2, 1],
    ])
      for (const action of [null, "roll", "jump"]) {
        const p = { x, z, y: 0 },
          m = makeMotion(p);
        for (let i = 0; i < 4 * fps; i++) {
          if (action && i === fps) m.action(action);
          m.advance(1 / fps, dx, dz, 0);
          assert.ok(p.x >= bounds.west + 0.4 - 1e-9);
          assert.ok(Math.abs(p.z) <= bounds.south - 0.4 + 1e-9);
        }
      }
});

test("everyone settles inside the bounds, wherever they start", () => {
  for (const [x, z] of inside(0.47))
    for (const y of [0, 1.2]) {
      const p = { x, z, y };
      for (let i = 0; i < 4; i++) clearVillage(p);
      assert.ok(p.x >= bounds.west + 0.4 - 1e-9 && p.x <= -45.725 + 1e-9);
      assert.ok(Math.abs(p.z) <= bounds.south - 0.4 + 1e-9);
      const q = { ...p };
      clearVillage(q);
      assert.ok(
        Math.hypot(p.x - q.x, p.z - q.z) < 0.01,
        "unsettled at " + JSON.stringify({ x, z, y }),
      );
    }
});

test("trails, camps and havens are free of obstacles", () => {
  for (const { x1, z1, x2, z2 } of trails)
    for (let t = 0; t <= 1; t += 0.005)
      assert.ok(
        free(
          Math.min(x1 + (x2 - x1) * t, -46.5),
          z1 + (z2 - z1) * t,
          cartRadius,
        ),
        JSON.stringify([x1, z1, t]),
      );
  for (const { x, z, r } of [...camps, ...havens])
    for (let a = 0; a < 6.28; a += 0.1)
      for (let d = 0; d <= r - 1; d += 0.5)
        assert.ok(
          free(x + d * Math.sin(a), z + d * Math.cos(a)),
          JSON.stringify([x, z, a, d]),
        );
});

test("trunks and boulders stop walking, rolling and jumping", () => {
  assert.ok(trees.length >= 200 && trees.length <= 300);
  for (const fps of rates)
    for (const { x, z, r } of [
      ...trees.filter((_, i) => i % 4 === 0),
      boulders[0],
    ])
      for (const action of [null, "roll", "jump"]) {
        const p = { x: x + r + 0.45, z, y: 0 },
          m = makeMotion(p);
        if (action) m.action(action);
        for (let i = 0; i < fps * 0.7; i++) {
          m.advance(1 / fps, -1, 0, 0);
          assert.ok(Math.hypot(p.x - x, p.z - z) >= r + 0.4 - 1e-6);
        }
      }
});

test("a fallen log stops walking and rolling but can be jumped", () => {
  const log = logs[0];
  const across = (p) => (p.x - log.x) * log.sin + (p.z - log.z) * log.cos;
  for (const fps of rates) {
    const p = { x: log.x - log.sin * 1.3, z: log.z - log.cos * 1.3, y: 0 },
      m = makeMotion(p);
    const go = (seconds) => {
      for (let i = 0; i < fps * seconds; i++)
        m.advance(1 / fps, log.sin, log.cos, 0);
    };
    go(0.8);
    assert.ok(across(p) < -0.7);
    m.action("roll");
    go(0.8);
    assert.ok(across(p) < -0.7);
    m.action("jump");
    go(0.8);
    assert.ok(across(p) > 0.7, "at " + fps);
    assert.equal(p.y, 0);
  }
});

test("a route leads from town to every resident, on foot and with the cart", () => {
  for (const [name, [x, z]] of Object.entries(stations)) {
    assert.ok(free(x, z, cartRadius), name);
    for (const cart of [false, true]) {
      const next = makeRoute({ x, z }, cart);
      const p = { x: -36, z: 0, y: 0 };
      for (let i = 0; i < 800 && Math.hypot(p.x - x, p.z - z) > 0.5; i++) {
        const q = next(p),
          d = Math.hypot(q.x - p.x, q.z - p.z) || 1;
        const step = Math.min(0.3, d);
        p.x += ((q.x - p.x) / d) * step;
        p.z += ((q.z - p.z) / d) * step;
        clearVillage(p, cart ? 1.04 : 0.4);
      }
      assert.ok(Math.hypot(p.x - x, p.z - z) <= 0.5, name + cart);
    }
  }
});

test("there are no pockets on foot anywhere in the forest", () => {
  const step = 0.5,
    key = (x, z) => x + "," + z;
  const seen = new Set([key(-47, 0)]),
    queue = [[-47, 0]];
  for (let i = 0; i < queue.length; i++) {
    const [x, z] = queue[i];
    for (const [dx, dz] of [
      [step, 0],
      [-step, 0],
      [0, step],
      [0, -step],
      [step, step],
      [-step, step],
      [step, -step],
      [-step, -step],
    ]) {
      const a = x + dx,
        b = z + dz;
      if (a > -46 || seen.has(key(a, b)) || !free(a, b)) continue;
      if (!free(x + dx / 2, z + dz / 2)) continue;
      seen.add(key(a, b));
      queue.push([a, b]);
    }
  }
  // Between tight trunks a spot can fall off the grid, never far from it.
  for (const [x, z] of inside(step))
    if (free(x, z) && !seen.has(key(x, z))) {
      const near = [];
      for (let dx = -1; dx <= 1; dx += 0.5)
        for (let dz = -1; dz <= 1; dz += 0.5)
          near.push(seen.has(key(x + dx, z + dz)));
      assert.ok(near.some(Boolean), key(x, z));
    }
});

test("trunks and buildings block a line of sight, logs and lanterns don't", () => {
  const solid = obstacles().filter((o) => !o.thin && !o.low);
  for (const o of solid)
    for (let a = 0; a < 6.28; a += 0.7) {
      const dx = 9 * Math.sin(a),
        dz = 9 * Math.cos(a);
      assert.ok(blocked(o.x - dx, o.z - dz, o.x + dx, o.z + dz), o.kind);
      assert.ok(blocked(o.x + dx, o.z + dz, o.x, o.z), o.kind);
    }
  assert.ok(blocked(hut.x - 4, hut.z, hut.x + 4, hut.z));
  for (const { x, z, r } of camps)
    for (let a = 0; a < 3.14; a += 0.3)
      assert.ok(
        !blocked(
          x - r * Math.sin(a),
          z - r * Math.cos(a),
          x + r * Math.sin(a),
          z + r * Math.cos(a),
        ),
      );
  assert.ok(!blocked(-46, 0, -88, 0));
  const { x, z, sin, cos } = logs[3];
  assert.ok(!blocked(x - sin, z - cos, x + sin, z + cos));
});

test("the forest residents stay inside their own clearing", () => {
  for (const [name, [x, z, yaw]] of Object.entries(stations)) {
    const person = cast.find((r) => r.name === name);
    assert.deepEqual(person.route[0].slice(0, 3), [x, z, yaw]);
    const home = havens.find((h) => Math.hypot(h.x - x, h.z - z) < h.r);
    person.route.forEach(([ax, az], i) => {
      const [bx, bz] = person.route[(i + 1) % person.route.length];
      assert.ok(Math.hypot(ax - home.x, az - home.z) < home.r, name);
      for (let t = 0; t <= 1; t += 0.02)
        assert.ok(free(ax + (bx - ax) * t, az + (bz - az) * t, 0.59), name);
    });
  }
});

test("positions across the forest round trip through the deployed radius", () => {
  let count = 0;
  for (const [x, z] of inside(1.3)) {
    if (!free(x, z)) continue;
    const row = onlinePoint({ x, z });
    assert.ok(Math.hypot(row.x, row.z) <= 18);
    for (const online of [true, false]) {
      const p = {};
      restorePoint(p, online ? row : { x, z }, online);
      assert.ok(Math.hypot(p.x - x, p.z - z) < 1e-6);
    }
    count++;
  }
  assert.ok(count > 1000);
});

test("the forest hides from the town and trunks sink in front of the camera", () => {
  const scene = new Group(),
    update = makeForest(scene),
    land = scene.getObjectByName("Dark forest");
  let triangles = 0,
    draws = 0;
  land.traverse((o) => {
    if (!o.isMesh && !o.isPoints) return;
    draws++;
    if (o.isPoints) return;
    const { index, attributes } = o.geometry;
    triangles +=
      ((index?.count ?? attributes.position.count) / 3) *
      (o.isInstancedMesh ? o.count : 1);
  });
  assert.ok(triangles < 110000, "triangles: " + triangles);
  assert.ok(draws <= 42, "draws: " + draws);
  const look = (p, position) => update(p, { position });
  look({ x: -19, y: 0, z: 0 }, { x: -11, y: 3.5, z: 0 });
  assert.equal(land.visible, false);

  const tree = trees[0];
  const lift = () => {
    let y;
    land.traverse((o) => {
      if (!o.isInstancedMesh || o.name !== "giant") return;
      for (let i = 0; i < o.count; i++) {
        const m = o.instanceMatrix.array.subarray(i * 16, i * 16 + 16);
        if (Math.hypot(m[12] - tree.x, m[14] - tree.z) < 1e-3) y = m[13];
      }
    });
    return y;
  };
  const p = { x: tree.x, y: 0, z: tree.z - tree.r - 1 };
  look(p, { x: p.x, y: 3.5, z: p.z + 7.6 });
  assert.equal(land.visible, true);
  assert.ok(lift() < -20);
  look(p, { x: p.x, y: 3.5, z: p.z - 7.6 });
  assert.equal(lift(), 0);

  const cabin = scene.getObjectByName("hut");
  const q = { x: hut.x + 3, y: 0, z: hut.z };
  look(q, { x: q.x - 7.6, y: 3.5, z: q.z });
  assert.equal(cabin.visible, false);
  look(q, { x: q.x + 7.6, y: 3.5, z: q.z });
  assert.equal(cabin.visible, true);
});
