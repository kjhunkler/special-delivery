import { test } from "node:test";
import assert from "node:assert/strict";
import { Group } from "three";
import { cast } from "../src/folk/cast.js";
import { makeMotion } from "../src/motion.js";
import { onlinePoint, restorePoint } from "../src/checkpoint.js";
import { clearVillage } from "../src/village/layout.js";
import { makeFarm } from "../src/village/farm.js";
import { bounds, lanes, pens, pond, stations } from "../src/village/acres.js";
import { buildings, orchard } from "../src/village/acreage.js";

const rates = [20, 30, 60, 120];
const cartRadius = 1.13;
function free(x, z, radius = 0.4) {
  const p = { x, z, y: 0 };
  clearVillage(p, radius);
  return Math.hypot(p.x - x, p.z - z) < 1e-9;
}
function walk(p, dx, dz, seconds, fps, action) {
  const m = makeMotion(p);
  if (action) m.action(action);
  for (let i = 0; i < seconds * fps; i++) m.advance(1 / fps, dx, dz, 0);
  return m;
}
// Every grid point a traveller of this size can walk to from the yard.
function flood(radius) {
  const step = 0.5,
    key = (x, z) => x + "," + z;
  const seen = new Set([key(63, -3)]),
    queue = [[63, -3]];
  for (let i = 0; i < queue.length; i++) {
    const [x, z] = queue[i];
    for (const [dx, dz] of [
      [step, 0],
      [-step, 0],
      [0, step],
      [0, -step],
    ]) {
      const a = x + dx,
        b = z + dz,
        id = key(a, b);
      if (a < 46 || seen.has(id) || !free(a, b, radius)) continue;
      // A thin rail can hide between two free points.
      if (!free(x + dx / 2, z + dz / 2, radius)) continue;
      seen.add(id);
      queue.push([a, b]);
    }
  }
  return (x, z) =>
    [0, step].some((dx) =>
      [0, step].some((dz) =>
        seen.has(
          key(
            Math.floor(x / step) * step + dx,
            Math.floor(z / step) * step + dz,
          ),
        ),
      ),
    );
}

test("the outer fence holds walkers, rolls and jumps at every frame rate", () => {
  for (const fps of rates)
    for (const [x, z, dx, dz] of [
      [66, 20, 0, 1],
      [66, -20, 0, -1],
      [96, 17.8, 1, 0],
      [91, 29, 0.4, 1],
      [99, -14, 1, -0.2],
    ])
      for (const action of [null, "roll", "jump"]) {
        const p = { x, z, y: 0 };
        const m = walk(p, dx, dz, 5, fps);
        if (action) m.action(action);
        for (let i = 0; i < 2 * fps; i++) {
          m.advance(1 / fps, dx, dz, 0);
          assert.ok(p.x <= bounds.east - 0.4 + 1e-9);
          assert.ok(Math.abs(p.z) <= bounds.south - 0.4 + 1e-9);
        }
        assert.ok(
          dx === 1 ? p.x > 103.5 : Math.abs(p.z) > 31.5,
          JSON.stringify({ p, x, z }),
        );
      }
});

test("nothing, even a landing on a rail, is pushed over the outer fence", () => {
  for (let x = 45.8; x < 104; x += 0.53)
    for (let z = -31.9; z < 32; z += 0.47)
      for (const y of [0, 0.5, 1.2]) {
        const p = { x, z, y };
        for (let i = 0; i < 12; i++) clearVillage(p);
        assert.ok(
          p.x >= 45.7 &&
            (p.x <= bounds.east - 0.4 + 1e-9 ||
              (Math.abs(p.z - 15) <= 2.15 + 1e-9 && p.x <= 104)),
        );
        assert.ok(Math.abs(p.z) <= bounds.south - 0.4 + 1e-9);
        const q = { ...p };
        clearVillage(q);
        assert.ok(
          Math.hypot(p.x - q.x, p.z - q.z) < 0.01,
          "unsettled at " + JSON.stringify({ x, z, y }),
        );
      }
});

test("pen rails stop walking and rolling, can be jumped, and open at the gate", () => {
  for (const pen of pens) {
    const { gate, kind } = pen;
    const into = gate.z === pen.z1 ? 1 : -1;
    // Pick a stretch of the gate side away from the opening and its sign.
    const x = pen.x2 - 1.2;
    const depth = (p) => (p.z - gate.z) * into;
    for (const fps of rates) {
      const p = { x, z: gate.z - into * 1.5, y: 0 };
      const m = walk(p, 0, into, 1, fps);
      assert.ok(depth(p) < -0.45, kind);
      m.action("roll");
      for (let i = 0; i < fps; i++) m.advance(1 / fps, 0, into, 0);
      assert.ok(depth(p) < -0.45, kind + " roll");
      m.action("jump");
      for (let i = 0; i < fps * 0.8; i++) m.advance(1 / fps, 0, into, 0);
      assert.ok(depth(p) > 0.45, kind + " jump at " + fps);
      assert.equal(p.y, 0);
      const q = { x: gate.x, z: gate.z - into * 1.5, y: 0 };
      walk(q, 0, into, 1.2, fps);
      assert.ok(depth(q) > 3, kind + " gate");
      assert.ok(Math.abs(q.x - gate.x) < 1e-9);
    }
  }
});

test("nobody can wade, roll or jump into the duck pond", () => {
  for (const fps of rates)
    for (let i = 0; i < 8; i++)
      for (const action of [null, "roll", "jump"]) {
        const a = (i * Math.PI) / 4,
          p = {
            x: pond.x + 5.4 * Math.sin(a),
            z: pond.z + 5.4 * Math.cos(a),
            y: 0,
          };
        const m = makeMotion(p);
        if (action) m.action(action);
        for (let j = 0; j < 2 * fps; j++) {
          m.advance(1 / fps, -Math.sin(a), -Math.cos(a), 0);
          assert.ok(
            Math.hypot(p.x - pond.x, p.z - pond.z) >= pond.r + 0.4 - 1e-9,
          );
        }
      }
});

test("the lanes stay clear and the cart reaches every farmer and pen", () => {
  for (const { x1, z1, x2, z2 } of lanes)
    for (let t = 0; t <= 1; t += 0.005) {
      const limit = bounds.south - cartRadius - 0.01;
      const x = Math.min(x1 + (x2 - x1) * t, bounds.east - cartRadius - 0.01),
        z = Math.max(-limit, Math.min(limit, z1 + (z2 - z1) * t));
      assert.ok(free(x, z, cartRadius), JSON.stringify([x, z]));
    }
  const reached = flood(cartRadius);
  for (const [name, [x, z]] of Object.entries(stations)) {
    assert.ok(free(x, z, cartRadius), name);
    assert.ok(reached(x, z), name);
  }
  for (const pen of pens) {
    const into = pen.gate.z === pen.z1 ? 3 : -3;
    assert.ok(reached(pen.gate.x, pen.gate.z + into), pen.kind);
  }
});

test("there are no pockets on foot anywhere in the farmland", () => {
  const reached = flood(0.4);
  for (let x = 46; x <= 103.5; x += 0.5)
    for (let z = -31.5; z <= 31.5; z += 0.5)
      if (free(x, z)) assert.ok(reached(x, z), JSON.stringify([x, z]));
});

test("farmers begin at their stations and stroll along clear, straight lines", () => {
  for (const [name, [x, z, yaw]] of Object.entries(stations)) {
    const farmer = cast.find((r) => r.name === name);
    assert.equal(farmer.role, "farmer");
    assert.deepEqual(farmer.route[0].slice(0, 3), [x, z, yaw]);
    farmer.route.forEach(([ax, az], i) => {
      const [bx, bz] = farmer.route[(i + 1) % farmer.route.length];
      for (let t = 0; t <= 1; t += 0.01)
        assert.ok(free(ax + (bx - ax) * t, az + (bz - az) * t, 0.59), name);
    });
  }
  assert.deepEqual(
    cast.find((r) => r.name === "Barley").route.map((s) => s.slice(0, 2)),
    [[63, -2.4]],
  );
});

test("positions across the farmland round trip through the deployed radius", () => {
  let count = 0;
  for (let x = 46; x <= 103.6; x += 1.2)
    for (let z = -31.6; z <= 31.6; z += 1.58) {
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
  // A corner of the original farm, as that version encoded it.
  const r = Math.hypot(71.5, 12.5),
    k = (16 + 33 / 18 + (r - 49) / 156) / r,
    p = {};
  restorePoint(p, { x: 71.5 * k, z: 12.5 * k }, true);
  assert.ok(p.x > 71.5 && free(p.x, p.z));
});

test("scenery hides far from the farm and cuts away in front of the camera", () => {
  const scene = new Group(),
    update = makeFarm(scene);
  let triangles = 0,
    draws = 0;
  const land = scene.getObjectByName("Farmland");
  land.traverse((o) => {
    if (!o.isMesh) return;
    const { index, attributes } = o.geometry;
    triangles +=
      ((index?.count ?? attributes.position.count) / 3) * (o.count ?? 1);
    draws++;
    if (o.isInstancedMesh) assert.ok(o.boundingSphere.radius < 24);
  });
  assert.ok(triangles < 90000, "triangles: " + triangles);
  assert.ok(draws < 45, "draws: " + draws);
  const look = (p, position) => update(p, { position });
  look({ x: 0, y: 0, z: 0 }, { x: 0, y: 3.5, z: 7.6 });
  assert.equal(land.visible, false);
  const stable = buildings.find((b) => b.kind === "stable");
  const model = scene.getObjectByName("stable");
  const p = { x: stable.x, y: 0, z: stable.z - 3 };
  look(p, { x: p.x, y: 3.5, z: p.z + 7.6 });
  assert.equal(land.visible, true);
  assert.equal(model.visible, false);
  look(p, { x: p.x, y: 3.5, z: p.z - 7.6 });
  assert.equal(model.visible, true);
  const trees = scene.getObjectByName("Orchard");
  const lift = () => trees.instanceMatrix.array[13];
  const q = { x: orchard[0].x, y: 0, z: orchard[0].z - 1.6 };
  look(q, { x: q.x, y: 3.5, z: q.z + 7.6 });
  assert.ok(lift() < -10);
  look(q, { x: q.x, y: 3.5, z: q.z - 7.6 });
  assert.equal(lift(), 0);
});
