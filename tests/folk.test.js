import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Group,
  PerspectiveCamera,
  Vector3,
  Raycaster,
  Mesh,
  BoxGeometry,
} from "three";
import { followCamera } from "../src/camera.js";
import { makeMotion } from "../src/motion.js";
import { makeCart } from "../src/cart.js";
import { clearVillage } from "../src/village/layout.js";
import { makeRoutines } from "../src/folk/routines.js";
import { makeResident } from "../src/folk/resident.js";
import { makeTownsfolk } from "../src/folk/townsfolk.js";
import { durations, poseResident } from "../src/folk/gestures.js";

test("every resident has a distinct silhouette, four replies and a two-mesh animated rig", () => {
  const scene = new Group();
  const { residents } = makeRoutines();
  assert.equal(residents.length, 16);
  assert.equal(
    new Set(residents.map((r) => r.person.style)).size,
    residents.length,
  );
  for (const r of residents) {
    const rig = makeResident(scene, r.person);
    const { hero, body, face } = rig;
    let draws = 0;
    hero.traverseVisible((m) => {
      if (m.isMesh) draws++;
    });
    assert.equal(draws, 2);
    assert.ok(
      (body.geometry.index.count + face.surface.geometry.index.count) / 3 <
        3400,
    );
    assert.ok(new Set(r.person.greetings).size >= 4);
    for (const action of [...r.person.greetings, ...r.person.pastimes])
      assert.ok(durations[action]);
    const expressions = new Set();
    for (const gesture of Object.keys(durations)) {
      for (const progress of [0, 0.17, 0.35, 0.53, 0.75, 0.95, 1]) {
        poseResident(rig, { ...r, gesture, progress, time: progress * 3 });
        expressions.add(face.surface.userData.mood);
        hero.updateMatrixWorld(true);
        for (const joint of body.skeleton.bones)
          assert.ok(joint.matrixWorld.elements.every(Number.isFinite));
      }
    }
    assert.equal(expressions.size, 11);
  }
});

test("walking loops clear town lots and neighbors stop to respond to each other", () => {
  const { advance, residents } = makeRoutines();
  const player = new Vector3(0, 0, 41);
  const cart = makeCart();
  const visited = residents.map(() => new Set()),
    replies = new Set();
  for (let i = 0; i < 3600; i++) {
    advance(0.05, player, {}, cart);
    for (const [j, r] of residents.entries()) {
      visited[j].add(r.stop);
      const sample = { ...r.path };
      clearVillage(sample, 0.59);
      assert.ok(
        Math.hypot(sample.x - r.path.x, sample.z - r.path.z) < 0.00001,
        r.person.name,
      );
      if (r.partner && r.gesture !== "idle") replies.add(r.person.name);
    }
  }
  for (const [j, r] of residents.entries())
    assert.equal(visited[j].size, r.person.route.length, r.person.name);
  assert.ok(replies.has("Pip") && replies.has("Flint"));
});

test("residents notice a cart, a roll and a practice swing, then resume their routines", () => {
  const { residents, advance, greet } = makeRoutines();
  const child = residents.find((r) => r.person.name === "Pip");
  const p = new Vector3(child.x, 0, child.z + 2);
  const cart = makeCart();
  cart.held = true;
  advance(0.05, p, {}, cart);
  assert.equal(child.gesture, "cheer");
  cart.held = false;
  for (const [key, expected] of [
    ["hit", "startle"],
    ["roll", "cheer"],
    ["wave", "wave"],
  ]) {
    while (child.attention > 0) advance(0.05, p, {}, cart);
    advance(0.05, p, { [key]: 0.01 }, cart);
    assert.equal(child.gesture, expected);
  }
  assert.notEqual(greet(child), greet(child));
  const before = structuredClone(child);
  advance(0, p, {}, cart);
  assert.deepEqual(child, before);
  for (let i = 0; i < 350; i++) advance(0.05, p, {}, cart);
  assert.equal(child.attention, 0);
  assert.ok(child.phase > 0);
});

test("the player can run through an occupied lane or haul to the castle without pushing a resident along", () => {
  for (const fps of [20, 60, 120])
    for (const hauling of [false, true]) {
      const { residents, advance } = makeRoutines();
      const p = new Vector3(hauling ? 0 : -2.55, 0, 0),
        cart = makeCart(),
        m = makeMotion(p, cart);
      for (let i = 0; i < fps * 14; i++) {
        if (hauling && i === Math.floor(0.54 * fps)) m.action("pickup");
        m.advance(1 / fps, 0, -1, 0);
        advance(1 / fps, p, m.state, cart);
        for (const r of residents) {
          assert.ok(
            Math.hypot(r.x - r.path.x, r.z - r.path.z) < 2.1,
            r.person.name,
          );
          assert.ok(Math.hypot(r.x - p.x, r.z - p.z) > 0.92, r.person.name);
          assert.ok(
            Math.hypot(r.x - cart.x, r.z - cart.z) > 1.36,
            r.person.name,
          );
        }
      }
      assert.equal(cart.held, hauling);
      assert.ok(p.z < -32);
    }
});

test("tapping a visible resident focuses the greeting, keeps the camera still while paused and releases on movement", () => {
  const scene = new Group(),
    camera = new PerspectiveCamera(57, 3 / 4, 0.07, 125),
    orbit = followCamera(camera);
  const p = new Vector3(),
    cart = makeCart(),
    m = makeMotion(p, cart);
  const town = makeTownsfolk(scene, camera, p, m, cart);
  const frame = (dt, forward = 0) => {
    m.advance(dt, 0, forward, 0);
    orbit.update(p, dt);
    town.update(dt);
    camera.updateMatrixWorld();
    scene.updateMatrixWorld();
  };
  frame(0.02);
  const point = scene.getObjectByName("Pip").position.clone();
  point.y += 1.2;
  const picker = new Raycaster();
  picker.setFromCamera(point.clone().project(camera), camera);
  const wall = new Mesh(new BoxGeometry(2, 3, 0.3));
  wall.position.lerpVectors(camera.position, point, 0.65);
  scene.add(wall);
  frame(0.02);
  assert.equal(town.tap(picker), false);
  scene.remove(wall);
  assert.equal(town.tap(picker), true);
  for (let i = 0; i < 6; i++) frame(0.05);
  const zoom = camera.zoom;
  assert.ok(zoom > 1.4 && m.state.wave > 0.5);
  frame(0);
  assert.equal(camera.zoom, zoom);
  for (let i = 0; i < 12; i++) frame(0.05, -1);
  assert.equal(camera.zoom, 1);
  assert.equal(orbit.yaw, 0);
  assert.equal(m.state.wave, 0);
});
