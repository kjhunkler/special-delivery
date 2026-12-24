import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BoxGeometry,
  Group,
  Mesh,
  PerspectiveCamera,
  Raycaster,
  Vector3,
} from "three";
import { makeHerd } from "../src/folk/herd.js";
import { makeAnimals } from "../src/folk/animals.js";
import { animalModel, modelKinds } from "../src/folk/animal-models.js";
import { clearVillage } from "../src/village/layout.js";
import { pens, pond } from "../src/village/acres.js";

const farAway = { x: -40, z: -20, yaw: 0, held: false };
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function assertHome(a) {
  const pen = pens.find((p) => p.kind === a.kind);
  const where = `${a.kind} ${a.index} at ${a.x}, ${a.z}`;
  assert.ok(Number.isFinite(a.x + a.y + a.z + a.yaw + a.phase), where);
  if (pen) {
    assert.ok(a.x > pen.x1 + 0.3 && a.x < pen.x2 - 0.3, where);
    assert.ok(a.z > pen.z1 + 0.3 && a.z < pen.z2 - 0.3, where);
  } else if (a.kind === "duck") assert.ok(gap(a, pond) < pond.r - 0.3, where);
  else {
    const spot = { x: a.x, y: 0, z: a.z };
    clearVillage(spot, 0.18);
    assert.ok(gap(spot, a) < 0.001, where);
  }
}

test("each pen, the pond and the town have their animals and young", () => {
  const { animals } = makeHerd();
  for (const { kind, count } of [...pens, pond])
    assert.equal(animals.filter((a) => a.kind === kind).length, count);
  for (const kind of ["cow", "sheep", "chicken"])
    assert.ok(animals.some((a) => a.kind === kind && a.baby && a.scale < 0.7));
  assert.equal(animals.filter((a) => a.kind === "pigeon").length, 3);
  for (const kind of ["dog", "cat"])
    assert.equal(animals.filter((a) => a.kind === kind).length, 1);
  assert.deepEqual(
    makeHerd().animals.map((a) => [a.x, a.z]),
    animals.map((a) => [a.x, a.z]),
  );
});

for (const fps of [20, 60])
  test(`animals stay home and give way to a sprinting courier at ${fps} fps`, () => {
    const { animals, advance, greet } = makeHerd();
    const player = new Vector3(66, 0, 15);
    const cart = { ...farAway };
    // Chase one animal after another, so corners and naps are exercised.
    let flew = false,
      walked = new Set();
    for (let i = 0; i < 240 * fps; i++) {
      const time = i / fps;
      const prey = animals[Math.floor(time / 3.1) % animals.length];
      if (i % Math.round(3.1 * fps) === 0) {
        player.set(prey.x + 3.2, 0, prey.z + 1);
        cart.held = time > 120;
        greet(animals[(prey.index * 7) % animals.length]);
      }
      const d = gap(prey, player) || 1;
      const step = Math.min(d, 4.6 / fps);
      player.x += ((prey.x - player.x) / d) * step;
      player.z += ((prey.z - player.z) / d) * step;
      if (cart.held) {
        cart.yaw = Math.atan2(prey.x - player.x, prey.z - player.z);
        cart.x = player.x - Math.sin(cart.yaw) * 1.7;
        cart.z = player.z - Math.cos(cart.yaw) * 1.7;
      }
      advance(1 / fps, player, {}, cart);
      for (const a of animals) {
        assertHome(a);
        assert.ok(
          gap(a, player) >= 0.4 + a.radius,
          `${a.kind} touches the courier at ${time}`,
        );
        if (a.y > 1) flew = true;
        if (a.walk > 0.5) walked.add(a.kind);
      }
    }
    assert.ok(flew);
    assert.equal(walked.size, 9);
  });

test("left alone, animals wander, keep apart and try their pastimes", () => {
  const { animals, advance } = makeHerd();
  const player = new Vector3(66, 0, 0);
  const start = animals.map(({ x, z }) => ({ x, z }));
  const acts = new Map(),
    roamed = animals.map(() => 0);
  let crowded = 0;
  for (let i = 0; i < 4000; i++) {
    advance(0.05, player, {}, farAway);
    animals.forEach((a, j) => {
      assertHome(a);
      roamed[j] = Math.max(roamed[j], gap(a, start[j]));
      if (!acts.has(a.kind)) acts.set(a.kind, new Set());
      acts.get(a.kind).add(a.act);
      for (const b of a.flock)
        if (a !== b && gap(a, b) < 0.7 * (a.radius + b.radius)) crowded++;
    });
  }
  assert.ok(crowded < 200, `overlapping for ${crowded} samples`);
  animals.forEach((a, j) => assert.ok(roamed[j] > 1, `${a.kind} never moved`));
  assert.ok(acts.get("pig").has("roll"));
  assert.ok(acts.get("cow").has("graze"));
  assert.ok(acts.get("duck").has("dabble"));
});

test("a greeted dog follows the courier, then goes home", () => {
  const { animals, advance, greet } = makeHerd();
  const dog = animals.find((a) => a.kind === "dog");
  const player = new Vector3(dog.x + 1.6, 0, dog.z);
  advance(0.05, player, {}, farAway);
  greet(dog);
  for (let i = 0; i < 140; i++) {
    if (player.z < 11) player.z += 0.12;
    if (player.x < 65.5) player.x += 0.12;
    advance(0.05, player, {}, farAway);
  }
  assert.ok(gap(dog, player) < 2.6);
  for (let i = 0; i < 800; i++) advance(0.05, player, {}, farAway);
  assert.equal(dog.follow, 0);
});

test("a paused frame changes nothing", () => {
  const { animals, advance } = makeHerd();
  const player = new Vector3(66, 0, 10);
  const copy = () =>
    animals.map(({ flock, parent, region, spec, ...rest }) =>
      structuredClone(rest),
    );
  for (let i = 0; i < 90; i++) advance(0.05, player, {}, farAway);
  const before = copy();
  player.x += 3;
  advance(0, player, {}, farAway);
  assert.deepEqual(copy(), before);
});

test("tapping greets a visible animal, but not one behind a wall", () => {
  const scene = new Group(),
    camera = new PerspectiveCamera(57, 1.5, 0.07, 125),
    player = new Vector3(56, 0, -17),
    greetings = [],
    voices = [];
  const motion = { state: {}, greet: (yaw) => greetings.push(yaw) };
  const animals = makeAnimals(
    scene,
    camera,
    player,
    motion,
    farAway,
    (...voice) => voices.push(voice),
  );
  camera.position.set(56, 5, -11);
  camera.lookAt(56, 0, -22);
  animals.update(1 / 60);
  assert.ok(scene.children.some((m) => m.name === "chicken body" && m.visible));
  assert.ok(scene.children.every((m) => m.name !== "cat body" || !m.visible));
  const bird = animals.animals.find((a) => a.kind === "chicken" && a.visible);
  const aim = new Vector3(bird.x, 0.35, bird.z).sub(camera.position);
  const picker = new Raycaster(camera.position.clone(), aim.normalize());
  const wall = new Mesh(new BoxGeometry(20, 12, 0.2));
  wall.position.set(56, 0, -14);
  scene.add(wall);
  scene.updateMatrixWorld(true);
  assert.equal(animals.tap(picker), false);
  assert.equal(voices.length, 0);
  scene.remove(wall);
  assert.equal(animals.tap(picker), true);
  assert.equal(voices[0][0], "chicken");
  assert.ok(voices[0][1] < 16);
  assert.equal(greetings.length, 1);
  assert.equal(animals.animals.filter((a) => a.act === "greet").length, 1);
  picker.ray.direction.set(0, 1, 0);
  assert.equal(animals.tap(picker), false);
  for (let i = 0; i < 60 * 60; i++) animals.update(1 / 60);
  assert.ok(voices.length > 3 && voices.length < 11);
});

test("models fit the triangle budget", () => {
  const triangles = (g) =>
    g ? (g.index?.count ?? g.attributes.position.count) / 3 : 0;
  for (const kind of modelKinds) {
    const m = animalModel(kind);
    const total =
      triangles(m.body) +
      triangles(m.head) +
      triangles(m.lids) +
      triangles(m.tailPart) +
      triangles(m.leg) * (m.wing ? 2 : 4) +
      triangles(m.wingPart) * 2;
    const large = ["cow", "sheep", "pig", "horse"].includes(kind);
    assert.ok(total <= (large ? 1200 : 500), `${kind} has ${total}`);
  }
});
