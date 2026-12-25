import { test } from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Raycaster, Vector3 } from "three";
import { followCamera, views } from "../src/camera.js";
import { makeRoyalRoom } from "../src/interiors/castle.js";

test("a courier can tour all four castle chambers, light the crown and leave", () => {
  const room = makeRoyalRoom(),
    camera = new PerspectiveCamera();
  const p = { ...room.spawn, y: 0 };
  let time = 0;
  const halo = room.scene.getObjectByName("Crown rays");
  function walk(x, z) {
    const dx = x - p.x,
      dz = z - p.z;
    const n = Math.ceil(Math.hypot(dx, dz) / 0.2);
    for (let i = 0; i < n; i++) {
      p.x += dx / n;
      p.z += dz / n;
      room.clear(p);
      room.update(camera, (time += 0.033), p);
    }
    assert.ok(
      Math.hypot(p.x - x, p.z - z) < 0.0001,
      JSON.stringify({ x, z, p }),
    );
  }
  assert.ok(!room.leaving(p));
  walk(0, 5);
  walk(-13.7, 5);
  walk(-12.5, 5);
  walk(-12.5, -5);
  walk(-13.7, -5);
  walk(13.7, -5);
  assert.ok(!halo.visible);
  walk(12.5, -5);
  walk(12.5, 5);
  walk(13.7, 5);
  assert.ok(halo.visible);
  walk(0, 5);
  walk(0, room.exit.z);
  assert.ok(room.leaving(p));
  room.reset();
  assert.ok(!halo.visible);
});

test("walls, furniture and the throne stop the courier even during jumps", () => {
  const room = makeRoyalRoom();
  for (const [x, z, dx, dz] of [
    [0, -5, 0, -1],
    [6, 0, 1, 0],
    [12.5, -5, 0, -1],
    [-12.5, 2, 1, 0],
    [-12.5, 7, 0, 1],
    [12.5, 7, 0, 1],
  ]) {
    const p = { x, z, y: 1.43 };
    for (let i = 0; i < 80; i++) {
      p.x += dx * 0.22;
      p.z += dz * 0.22;
      room.clear(p);
    }
    assert.ok(Math.hypot(x - p.x, z - p.z) < 5, JSON.stringify(p));
    assert.ok(!room.leaving(p));
  }
});

test("castle camera clears the courier by the throne, through arches and in each wing", () => {
  const room = makeRoyalRoom();
  const camera = new PerspectiveCamera(57, 3 / 4, 0.07, 125);
  for (const [x, z] of [
    [0, 7.9],
    [0, -5.75],
    [7, 5],
    [12.5, 0],
    [11, -5],
    [-14, 4],
    [16, 8],
    [-14, -5],
    [5.9, -1],
  ]) {
    const p = new Vector3(x, 0, z);
    room.clear(p);
    for (let j = 0; j < 16; j++) {
      followCamera(camera, views.indoor, (j * Math.PI) / 8).update(p, 0.05);
      room.update(camera, j, p);
      room.scene.updateMatrixWorld();
      const visible = [];
      room.scene.traverseVisible((o) => {
        if (o.isMesh) visible.push(o);
      });
      const v = new Vector3(p.x, 1.54, p.z).sub(camera.position);
      const ray = new Raycaster(
        camera.position,
        v.clone().normalize(),
        0,
        v.length(),
      );
      const hit = ray.intersectObjects(visible, false)[0];
      assert.ok(!hit, JSON.stringify({ p, j, name: hit?.object.parent.name }));
    }
  }
});
