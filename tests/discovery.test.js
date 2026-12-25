import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, PerspectiveCamera, Raycaster, Vector3 } from "three";
import { makeCollection, pages, items } from "../src/discovery/collection.js";
import { makeDiscoveries } from "../src/discovery/world.js";
import { makeRoyalRoom } from "../src/interiors/castle.js";
import { makeWorkshop } from "../src/interiors/workshops.js";
import { clearVillage } from "../src/village/layout.js";

test("every page has eight different clues and unique keepsakes, with a single completion bonus", () => {
  const collection = makeCollection();
  assert.equal(pages.length, 8);
  for (const key of ["name", "id", "svg"])
    assert.equal(new Set(items.map((x) => x[key])).size, 64);
  for (const page of pages) {
    assert.equal(page.items.length, 8);
    assert.equal(new Set(page.items.map((x) => x.kind)).size, 8);
    assert.match(page.icon, /^<svg/);
    for (const [i, item] of page.items.entries()) {
      assert.match(item.svg, /^<svg/);
      assert.ok(item.name);
      assert.equal(collection.find(item), i === 7 ? 25 : 5);
      assert.equal(collection.find(item), 0);
      assert.equal(collection.count(page), i + 1);
    }
  }
  assert.equal(collection.size, 64);
  assert.equal(collection.pin, items[0]);
  assert.equal(collection.latest, items.at(-1));
});

test("old, partial and corrupt saves restore only known finds and a pin the player earned", () => {
  const album = makeCollection();
  const [a, b, c] = items;
  album.restore();
  assert.equal(album.size, 0);
  assert.equal(album.toggle(a), false);
  album.find(a);
  album.find(b);
  album.toggle(b);
  const copy = makeCollection();
  copy.restore(JSON.parse(JSON.stringify(album.snapshot())));
  assert.equal(copy.pin, b);
  assert.equal(copy.latest, b);
  assert.equal(copy.find(a), 0);
  copy.toggle(b);
  copy.restore(copy.snapshot());
  assert.equal(copy.pin, undefined);
  copy.restore({ found: [null, a.id, "no", a.id, b.id], pin: c.id });
  assert.equal(copy.size, 2);
  assert.equal(copy.pin, undefined);
  assert.equal(copy.find(c), 5);
  assert.equal(copy.pin, undefined);
  copy.restore({ found: "town-0" });
  assert.equal(copy.size, 0);
  assert.equal(album.size, 2);
});

test("all 64 props respond to the hand, respect room boundaries and replay without a second reward", () => {
  const album = makeCollection(),
    scene = new Scene(),
    camera = new PerspectiveCamera(),
    world = makeDiscoveries(scene, album);
  const rooms = new Map();
  world.update(0.016, { x: 0, z: 0 }, camera, null, false);
  assert.ok(scene.children.length > 0 && scene.children.length < 8);
  assert.equal(world.near, undefined);
  assert.equal(world.play(), undefined);
  for (const item of items) {
    const { room, x, z, yaw } = item;
    if (room && !rooms.has(room))
      rooms.set(room, {
        ...(room === "castle" ? makeRoyalRoom() : makeWorkshop(room)),
        door: { id: room },
      });
    const visit = rooms.get(room);
    const p = { x: x + 1.4 * Math.sin(yaw), z: z + 1.4 * Math.cos(yaw), y: 0 };
    const step = (dt) => world.update(dt, p, camera, visit, !!room);
    step(0.016);
    assert.equal(world.near?.id, item.id);
    const result = world.play();
    assert.ok(result.paid > 0);
    assert.equal(world.play(), undefined);
    for (const dt of [0.02, 0.4, 0.5, 0.3]) {
      step(dt);
      const view = visit?.scene ?? scene;
      view.updateMatrixWorld();
      view.traverseVisible((o) =>
        assert.ok(o.matrixWorld.elements.every(Number.isFinite), item.id),
      );
    }
    assert.equal(world.play().paid, 0);
    world.update(0.016, p, camera, null, true);
    assert.equal(world.near, undefined);
    assert.equal(world.play(), undefined);
    assert.ok(scene.children.every((c) => !c.visible));
  }
  assert.equal(album.size, 64);
});

test("taps can point at a distant chest but only collect within reach, and boots slide clear", () => {
  const scene = new Scene(),
    camera = new PerspectiveCamera(),
    album = makeCollection(),
    world = makeDiscoveries(scene, album);
  const item = items[0];
  const p = { x: 0, y: 0, z: 0 };
  world.update(0.016, p, camera, null, false);
  const ray = new Raycaster(new Vector3(item.x, 1, 5), new Vector3(0, 0, -1));
  assert.equal(world.touched(ray, p), item);
  assert.equal(world.play(), undefined);
  p.x = item.x;
  p.z = item.z;
  world.update(0.016, p, camera, null, false);
  world.avoid(p, clearVillage);
  assert.ok(Math.hypot(p.x - item.x, p.z - item.z) > 0.75);
  assert.equal(world.play().item, item);
  assert.equal(album.size, 1);
});
