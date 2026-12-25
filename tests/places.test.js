import { test } from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { followCamera, views } from "../src/camera.js";
import { underground } from "../src/caves/map.js";
import { places } from "../src/discovery/places.js";
import { makeRoyalRoom } from "../src/interiors/castle.js";
import { makeWorkshop } from "../src/interiors/workshops.js";
import { clearVillage } from "../src/village/layout.js";
import { doorAt } from "../src/village/doors.js";

test("the first discovery appears beside the player in either iPad orientation", () => {
  const { x, z } = places[0];
  assert.ok(Math.hypot(x, z) > 2.55);
  for (const aspect of [4 / 3, 3 / 4]) {
    const camera = new PerspectiveCamera(57, aspect, 0.07, 125);
    followCamera(camera, views.outdoor).update(new Vector3(), 0.016);
    camera.updateMatrixWorld();
    for (const height of [0, 1.9]) {
      const point = new Vector3(x, height, z).project(camera);
      assert.ok(point.x < -0.16 && point.x > -0.89 && Math.abs(point.y) < 0.75);
    }
  }
});

// Flood once per playable space from an actual entry. A locally open
// pocket between two trees may still be unreachable from the path.
function reachableFrom(start, clear) {
  const key = (x, z) => x + 1000 * z;
  const queue = [start],
    seen = new Set(),
    open = new Set();
  for (const { x, z } of queue) {
    open.add(key(x, z));
    for (const [u, v] of [
      [x + 1, z],
      [x - 1, z],
      [x, z + 1],
      [x, z - 1],
    ]) {
      const id = key(u, v);
      if (seen.has(id)) continue;
      seen.add(id);
      const p = { x: u, z: v, y: 0 };
      clear(p, 0.54);
      if (p.x === u && p.z === v) queue.push(p);
    }
  }
  return ({ x, z }) => open.has(key(Math.round(x), Math.round(z)));
}

test("every discovery has a clear footprint and a reachable approach on foot", () => {
  const spaces = new Map();
  for (const item of places) {
    const { x, z, yaw, room } = item;
    const below = underground(item);
    const space = room ?? (below ? "deep" : "land");
    if (!spaces.has(space)) {
      const interior =
        room === "castle" ? makeRoyalRoom() : room ? makeWorkshop(room) : null;
      const clear = interior?.clear ?? clearVillage;
      const entry =
        interior?.spawn ?? (below ? { x: 300, z: 4 } : { x: 0, z: 0 });
      const canWalk = reachableFrom(
        { x: Math.round(entry.x), z: Math.round(entry.z) },
        clear,
      );
      spaces.set(space, { clear, canWalk });
    }
    const { clear, canWalk } = spaces.get(space);
    const label = JSON.stringify(item);
    for (const d of [0, 0.7, 1.4]) {
      const target = {
        x: x + d * Math.sin(yaw),
        z: z + d * Math.cos(yaw),
        y: 0,
      };
      const p = { ...target };
      clear(p, d ? 0.4 : 0.65);
      assert.deepEqual(p, target, label);
      if (!room) assert.equal(doorAt(p), undefined, label);
      if (d === 1.4) assert.ok(canWalk(p), label);
    }
  }
});
