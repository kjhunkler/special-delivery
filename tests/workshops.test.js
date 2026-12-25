import { test } from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Scene } from "three";
import { doors, doorAt, streetStep } from "../src/village/doors.js";
import { clearVillage } from "../src/village/layout.js";
import { makeWorkshop } from "../src/interiors/workshops.js";
import { makeTravellers } from "../src/road/travellers.js";
import { makeCaravan } from "../src/road/caravan.js";
import { makeCombat } from "../src/combat/combat.js";

test("all five thresholds can be walked through and save a clear street return", () => {
  assert.equal(doors.length, 5);
  for (const d of doors) {
    const p = streetStep(d);
    clearVillage(p);
    assert.deepEqual(p, streetStep(d));
    assert.equal(doorAt(p), undefined);
    for (let step = 0; step < 17; step++) {
      p.x -= 0.1 * d.sin;
      p.z -= 0.1 * d.cos;
      clearVillage(p);
      if (step === 8) {
        assert.equal(doorAt(p), d);
        assert.equal(doorAt(p, true), undefined);
      }
    }
    assert.equal(doorAt(p, true), d, d.name);
  }
});

test("each workshop has a clear circuit around its display and an accessible exit", () => {
  for (const d of doors.filter((d) => d.id !== "castle")) {
    const room = makeWorkshop(d.id);
    const camera = new PerspectiveCamera();
    const p = { ...room.spawn };
    let time = 0;
    function walk(x, z) {
      const n = Math.ceil(Math.hypot(x - p.x, z - p.z) / 0.2);
      for (let i = n; i > 0; i--) {
        p.x += (x - p.x) / i;
        p.z += (z - p.z) / i;
        room.clear(p);
        camera.position.set(p.x, 3, p.z + 5);
        room.update(camera, (time += 0.04), p);
        assert.equal(room.leaving(p), false);
      }
      assert.ok(Math.hypot(p.x - x, p.z - z) < 0.001);
    }
    walk(0, 1.24);
    walk(2.4, 1.24);
    walk(2.4, -3.1);
    walk(-2.4, -3.1);
    walk(-2.4, 3);
    walk(0, 3);
    const centre = { x: 0, z: -0.85 };
    room.clear(centre);
    assert.ok(Math.hypot(centre.x, centre.z + 0.85) > 1.8);
    p.z = room.exit.z;
    room.clear(p);
    assert.ok(room.leaving(p));
    room.scene.updateMatrixWorld();
    room.scene.traverse((o) =>
      assert.ok(o.matrixWorld.elements.every(Number.isFinite)),
    );
  }
});

test("travellers and carts are built on approach and hidden back in town", () => {
  const { merchants } = makeCaravan(makeCombat({ clear: clearVillage }));
  const scene = new Scene(),
    camera = new PerspectiveCamera();
  const draw = makeTravellers(scene, merchants);
  draw({ x: 0, z: 0 }, camera, 0);
  assert.equal(scene.children.length, 0);
  for (const m of merchants) {
    const p = { x: m.x + 5, z: m.z };
    camera.position.set(p.x, 4, p.z + 6);
    for (const mood of ["walk", "help", "thanks"]) {
      m.mood = mood;
      draw(p, camera, 1);
      scene.updateMatrixWorld();
      scene.traverseVisible((o) =>
        assert.ok(o.matrixWorld.elements.every(Number.isFinite)),
      );
      assert.equal(scene.children.filter((o) => o.visible).length, 1);
    }
  }
  draw({ x: 0, z: 0 }, camera, 2);
  assert.equal(scene.children.length, merchants.length);
  assert.ok(scene.children.every((o) => !o.visible));
});
