import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { makeCart } from "../src/cart.js";
import { onlinePoint, restorePoint } from "../src/checkpoint.js";
import { cast } from "../src/folk/cast.js";
import { makeForest } from "../src/forest/forest.js";
import { makeMotion } from "../src/motion.js";
import { makeRoute } from "../src/route.js";
import { ground } from "../src/terrain.js";
import { makeFarm } from "../src/village/farm.js";
import { clearVillage } from "../src/village/layout.js";
import { makePeaks } from "../src/peaks/peaks.js";
import { bounds, camps, havens, paths, stations } from "../src/peaks/trails.js";
import {
  blocked,
  ledges,
  obstacles,
  pillars,
  sleepers,
  stones,
} from "../src/peaks/crags.js";

const rates = [20, 30, 60, 120];
const cartRadius = 1.13;
function free(x, z, radius = 0.4, y = 0) {
  const p = { x, z, y };
  clearVillage(p, radius);
  return Math.hypot(p.x - x, p.z - z) < 1e-9;
}
function* inside(step) {
  for (let x = -31.5; x <= 31.5; x += step)
    for (let z = 46; z <= 103.5; z += step) yield [x, z];
}
function* along({ x1, z1, x2, z2 }, step) {
  const length = Math.hypot(x2 - x1, z2 - z1);
  for (let s = 0; s <= length; s += step)
    yield [x1 + ((x2 - x1) * s) / length, z1 + ((z2 - z1) * s) / length];
}
const within = (p) =>
  Math.abs(p.x) <= bounds.east - 0.4 + 1e-9 &&
  (p.z <= bounds.south - 0.4 + 1e-9 ||
    (Math.abs(p.x + 15) <= 2.15 + 1e-9 && p.z <= 105)) &&
  p.z >= 45.725 - 1e-9;

test("the land climbs smoothly, with level camps and gentle paths", () => {
  for (const [x, z] of [
    [0, 13],
    [20, 41],
    [70, 20],
    [-70, 31],
    [0, 42],
    [0, 45],
    [-30, 44],
  ])
    assert.ok(Math.abs(ground(x, z)) < 0.01, x + "," + z);
  for (const { x, z, r } of [...camps, ...havens]) {
    const middle = ground(x, z);
    for (let a = 0; a < 6.28; a += 0.13)
      for (let d = 0.5; d <= r; d += 0.5)
        assert.ok(
          Math.abs(ground(x + d * Math.sin(a), z + d * Math.cos(a)) - middle) <
            0.035,
        );
  }
  for (const path of paths) {
    let last;
    for (const [x, z] of along(path, 0.2)) {
      const h = ground(x, z);
      if (last !== undefined) assert.ok(Math.abs(h - last) / 0.2 < 0.33);
      last = h;
    }
  }
  // No steps or creases: neither height nor slope ever jumps.
  for (let x = -32; x <= 32; x += 1.7)
    for (let z = 41.5; z <= 104; z += 0.05) {
      const [a, b, c] = [z - 0.05, z, z + 0.05].map((v) => ground(x, v));
      assert.ok(Math.abs(b - a) < 0.035);
      assert.ok(Math.abs(a + c - 2 * b) < 0.003);
    }
  assert.ok(ground(-31, 103) > 7.5 && ground(31, 103) > 7.5);
});

test("the edge of the mountains holds walkers, rolls and jumps", () => {
  for (const fps of rates)
    for (const [x, z, dx, dz] of [
      [-29, 60, -1, 0.2],
      [29, 62, 1, 0],
      [14, 99, 0.2, 1],
      [29, 80, 1, 0.4],
      [8, 47.5, 0.2, -1],
    ])
      for (const action of [null, "roll", "jump"]) {
        const p = { x, z, y: 0 },
          m = makeMotion(p);
        for (let i = 0; i < 3 * fps; i++) {
          if (action && i === fps) m.action(action);
          m.advance(1 / fps, dx, dz, 0);
          assert.ok(within(p), JSON.stringify({ x, z, action, p }));
        }
      }
});

test("everyone settles inside the bounds, wherever they start", () => {
  for (let x = -33; x <= 33; x += 0.47)
    for (let z = 45.8; z <= 105; z += 0.47)
      for (const y of [0, 1.2])
        for (const radius of [0.4, 1.35]) {
          const p = { x, z, y };
          for (let i = 0; i < 6; i++) clearVillage(p, radius);
          assert.ok(within(p));
          if (radius > 0.4) continue;
          const q = { ...p };
          clearVillage(q);
          assert.ok(
            Math.hypot(p.x - q.x, p.z - q.z) < 0.01,
            "unsettled at " + JSON.stringify({ x, z, y }),
          );
        }
});

test("paths, camps and havens are free of obstacles", () => {
  for (const path of paths)
    for (const [x, z] of along(path, 0.1))
      assert.ok(free(x, Math.max(z, 46.5), cartRadius), JSON.stringify([x, z]));
  for (const { x, z, r } of [...camps, ...havens])
    for (let a = 0; a < 6.28; a += 0.1)
      for (let d = 0; d <= r - 1; d += 0.5)
        assert.ok(
          free(x + d * Math.sin(a), z + d * Math.cos(a)),
          JSON.stringify([x, z, a, d]),
        );
});

test("rocks and trunks stop walking, rolling and jumping", () => {
  const solid = obstacles().filter((o) => o.r && !o.low);
  assert.ok(solid.length > 150);
  for (const fps of rates)
    for (const { x, z, r, kind } of [
      ...solid.filter((_, i) => i % 4 === 0),
      ...pillars.slice(0, 3),
      ...sleepers,
    ])
      for (const action of [null, "roll", "jump"]) {
        const p = { x: x - Math.sign(x || 1) * (r + 0.45), z, y: 0 },
          m = makeMotion(p);
        if (action) m.action(action);
        for (let i = 0; i < fps * 0.7; i++) {
          m.advance(1 / fps, Math.sign(x || 1), 0, 0);
          assert.ok(Math.hypot(p.x - x, p.z - z) >= r + 0.4 - 1e-6, kind);
        }
      }
});

test("low rocks stop walking and rolling but can be jumped", () => {
  assert.ok(stones.length > 10);
  const [ledge] = ledges;
  for (const o of [ledge, stones[0], stones[7]])
    for (const fps of rates) {
      const sin = o.sin ?? 0,
        cos = o.cos ?? 1,
        half = (o.d ?? o.r) + 0.4;
      const across = (p) => (p.x - o.x) * sin + (p.z - o.z) * cos;
      const p = {
          x: o.x - sin * (half + 0.55),
          z: o.z - cos * (half + 0.55),
          y: 0,
        },
        m = makeMotion(p);
      const go = (seconds) => {
        for (let i = 0; i < fps * seconds; i++) m.advance(1 / fps, sin, cos, 0);
      };
      go(0.5);
      assert.ok(across(p) <= 1e-6 - half);
      m.action("roll");
      go(0.55);
      assert.ok(across(p) <= 1e-6 - half);
      m.action("jump");
      go(0.72);
      assert.ok(across(p) > half - 0.01, o.kind + " at " + fps);
    }
});

test("a route leads from town to every resident, on foot and with the cart", () => {
  for (const [name, [x, z]] of Object.entries(stations)) {
    assert.ok(free(x, z, cartRadius), name);
    for (const cart of [false, true]) {
      const next = makeRoute({ x, z }, cart);
      const p = { x: 0, z: 36, y: 0 };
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

test("the cart can be pulled up the steepest path into the highest camp", () => {
  for (const fps of [20, 60]) {
    const p = new Vector3(0, 0, 51.8),
      cart = makeCart();
    cart.restore({ x: 0, z: 50, yaw: 0 });
    const m = makeMotion(p, cart);
    m.action("pickup");
    let slowest = Infinity;
    for (const goal of [paths[0], paths[9]])
      for (
        let i = 0;
        i < fps * 25 && Math.hypot(goal.x2 - cart.x, goal.z2 - cart.z) > 1.2;
        i++
      ) {
        const dx = goal.x2 - cart.x,
          dz = goal.z2 - cart.z,
          d = Math.hypot(dx, dz),
          before = cart.z;
        m.advance(1 / fps, dx / d, dz / d, 0);
        if (goal === paths[0] && cart.z > 60 && cart.z < 70)
          slowest = Math.min(slowest, (cart.z - before) * fps);
      }
    assert.ok(Math.hypot(paths[9].x2 - cart.x, paths[9].z2 - cart.z) <= 1.2);
    assert.ok(slowest > 1.8 && slowest < 3.4, "slowest " + slowest);
  }
});

test("there are no pockets on foot anywhere in the mountains", () => {
  const step = 0.5,
    key = (x, z) => x + "," + z;
  const seen = new Set([key(0, 50)]),
    queue = [[0, 50]];
  for (let i = 0; i < queue.length; i++) {
    const [x, z] = queue[i];
    for (const dx of [-step, 0, step])
      for (const dz of [-step, 0, step]) {
        const a = x + dx,
          b = z + dz;
        if (b < 46 || seen.has(key(a, b)) || !free(a, b)) continue;
        if (!free(x + dx / 2, z + dz / 2)) continue;
        seen.add(key(a, b));
        queue.push([a, b]);
      }
  }
  for (const [x, z] of inside(step))
    if (free(x, z) && !seen.has(key(x, z))) {
      let near = false;
      for (let dx = -1; dx <= 1; dx += 0.5)
        for (let dz = -1; dz <= 1; dz += 0.5)
          near ||= seen.has(key(x + dx, z + dz));
      assert.ok(near, key(x, z));
    }
});

test("rocks and buildings block a line of sight, ledges and lanterns don't", () => {
  for (const o of obstacles().filter((o) => !o.thin && !o.low))
    for (let a = 0; a < 6.28; a += 0.7) {
      const dx = 9 * Math.sin(a),
        dz = 9 * Math.cos(a);
      assert.ok(blocked(o.x - dx, o.z - dz, o.x + dx, o.z + dz), o.kind);
      assert.ok(blocked(o.x + dx, o.z + dz, o.x, o.z), o.kind);
    }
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
  for (const { x1, z1, x2, z2 } of paths) assert.ok(!blocked(x1, z1, x2, z2));
  const { x, z, sin, cos } = ledges[0];
  assert.ok(!blocked(x - sin, z - cos, x + sin, z + cos));
});

test("the mountain residents stay inside their own haven", () => {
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

test("positions across the mountains round trip through the deployed radius", () => {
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

test("the scenery fits its budget, the ground and the camera", () => {
  const scene = new Group(),
    update = makePeaks(scene),
    land = scene.getObjectByName("Mountains");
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
  assert.ok(draws <= 40, "draws: " + draws);

  scene.updateMatrixWorld();
  const surface = scene.getObjectByName("Mountain ground"),
    ray = new Raycaster(),
    down = new Vector3(0, -1, 0);
  for (let i = 0; i < 500; i++) {
    const x = -31.9 + ((i * 0.7548777) % 1) * 63.8,
      z = 42.5 + ((i * 0.5698403) % 1) * 61.4;
    ray.set(new Vector3(x, 30, z), down);
    const [hit] = ray.intersectObject(surface);
    assert.ok(Math.abs(hit.point.y - ground(x, z)) < 0.045, x + "," + z);
  }

  const look = (p, position) => update(p, { position });
  look({ x: 0, y: 0, z: 19 }, { x: 0, y: 3.5, z: 27 });
  assert.equal(land.visible, false);
  look({ x: 60, y: 0, z: 30 }, { x: 60, y: 3.5, z: 37 });
  assert.equal(land.visible, false);

  const giant = sleepers[0];
  const lift = () => {
    const m = scene.getObjectByName("Sleeping giants").instanceMatrix.array;
    return m[13] - ground(giant.x, giant.z);
  };
  const p = { x: giant.x, y: 0, z: giant.z - giant.r - 1 },
    y = ground(p.x, p.z) + 3.5;
  look(p, { x: p.x, y, z: p.z + 7.6 });
  assert.equal(land.visible, true);
  assert.ok(lift() < -20);
  look(p, { x: p.x, y, z: p.z - 7.6 });
  assert.ok(Math.abs(lift()) < 1e-4);
});

test("farm and forest stay hidden from the mountains", () => {
  const scene = new Group();
  const views = [makeFarm(scene), makeForest(scene)];
  const show = (x, z) => {
    for (const view of views)
      view({ x, y: 0, z }, { position: { x, y: 4, z: z + 7 } });
    return ["Wheatfields", "Dark forest"].map(
      (name) => scene.getObjectByName(name).visible,
    );
  };
  assert.deepEqual(show(28, 60), [false, false]);
  assert.deepEqual(show(-28, 60), [false, false]);
  assert.deepEqual(show(-50, 0), [true, true]);
});
