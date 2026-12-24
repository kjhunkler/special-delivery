import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { acts, kinds } from "../src/combat/foes.js";
import { makeTroop } from "../src/combat/troop.js";
import {
  coinGeometry,
  makeAcorn,
  makeBomb,
} from "../src/combat/goblin-models.js";

const player = { x: 0, z: 0 };
const goblin = (kind, extra) => ({
  id: 1,
  kind,
  x: 0,
  z: -4,
  y: 0,
  yaw: 0,
  act: "idle",
  t: 0,
  walk: 0,
  phase: 0,
  flash: 0,
  lean: 0,
  aggro: false,
  look: 0,
  shieldUp: false,
  time: 0,
  ...extra,
});
function stage(goblins) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(57, 1.6, 0.07, 125);
  camera.position.set(0, 3.5, 7.8);
  camera.lookAt(0, 1.5, 0);
  const troop = makeTroop(scene, goblins);
  const heroes = scene.children.filter((o) => o.name.startsWith("Goblin "));
  const bodies = [];
  scene.traverse((o) => o.isSkinnedMesh && bodies.push(o));
  const draw = (dt = 0) => {
    troop.update(dt, camera, player);
    scene.updateMatrixWorld(true);
  };
  const snapshot = () => {
    const out = [];
    scene.traverse((o) => {
      out.push(+o.visible, ...o.matrixWorld.elements);
      if (o.isInstancedMesh)
        out.push(
          o.count,
          ...o.instanceMatrix.array.slice(0, Math.min(6, o.count) * 16),
        );
    });
    return out;
  };
  return { troop, scene, heroes, bodies, draw, snapshot };
}

test("every goblin holds a finite pose through every act, and dt=0 is still", () => {
  for (const kind of Object.keys(kinds)) {
    const g = goblin(kind);
    const s = stage([g]);
    for (const act in acts)
      for (const t of [0, 0.03, 0.3, 0.55, 0.9, 1])
        for (const aggro of [false, true]) {
          Object.assign(g, {
            act,
            t,
            aggro,
            shieldUp: aggro,
            walk: aggro ? 1 : 0,
            phase: t * 9,
            time: t * 20,
            flash: 1 - t,
            lean: t - 0.5,
            y: t * 0.3,
          });
          s.draw(0.016);
          const before = s.snapshot();
          assert.ok(before.every(Number.isFinite), `${kind} ${act} ${t}`);
          s.draw(0);
          assert.deepEqual(s.snapshot(), before, `${kind} ${act} ${t} moved`);
          assert.equal(s.bodies[0].parent.visible, act !== "gone");
        }
  }
});

test("a goblin stays light and shares its shape with its kind", () => {
  for (const kind of Object.keys(kinds)) {
    const { bodies, troop } = stage([goblin(kind), goblin(kind, { id: 2 })]);
    assert.equal(bodies.length, 2);
    assert.equal(bodies[0].geometry, bodies[1].geometry);
    assert.notEqual(bodies[0].material, bodies[1].material);
    const limit = kind === "brute" ? 2800 : 1800;
    assert.ok(bodies[0].geometry.index.count / 3 <= limit, kind);
    const crown = troop.crown(kind);
    assert.ok(kind === "brute" ? crown > 2.6 : crown > 1 && crown < 1.7);
  }
});

test("a windup holds still just before the blow", () => {
  for (const kind of Object.keys(kinds)) {
    const g = goblin(kind, { act: "windup", aggro: true, t: 0.95 });
    const { bodies, draw } = stage([g]);
    const arms = () => {
      draw();
      return bodies[0].skeleton.bones.flatMap((b) => b.quaternion.toArray());
    };
    const held = arms();
    g.t = 0.99;
    arms().forEach((v, i) => assert.ok(Math.abs(v - held[i]) < 1e-6, kind));
    g.t = 0.2;
    assert.ok(arms().some((v, i) => Math.abs(v - held[i]) > 0.1));
  }
});

test("goblins out of sight or against the lens are not drawn", () => {
  const far = goblin("scrapper", { z: -50 }),
    behind = goblin("scrapper", { z: 20 }),
    lens = goblin("brute", { z: 6.5 }),
    fighting = goblin("brute", { z: 1.5 });
  const { bodies, draw } = stage([far, behind, lens, fighting]);
  draw();
  assert.deepEqual(
    bodies.map((b) => b.parent.visible),
    [false, false, false, true],
  );
});

test("a blow lights up only the goblin it hits", () => {
  const { bodies, draw } = stage([
    goblin("guard", { act: "hurt", t: 0.1, flash: 1 }),
    goblin("guard", { x: 2 }),
  ]);
  draw();
  assert.ok(bodies[0].material.emissiveIntensity > 0.5);
  assert.equal(bodies[1].material.emissiveIntensity, 0);
});

test("projectiles share geometry and coins face outward on both sides", () => {
  const scene = new T.Scene();
  for (const make of [makeAcorn, makeBomb])
    assert.equal(
      make(scene).children[0].geometry,
      make(scene).children[0].geometry,
    );
  const { position, normal } = coinGeometry().attributes;
  assert.ok(position.count / 3 <= 120);
  for (let i = 0; i < position.count; i++) {
    const out =
      position.getX(i) * normal.getX(i) +
      position.getY(i) * normal.getY(i) +
      position.getZ(i) * normal.getZ(i);
    assert.ok(out > 0, "coin facet " + i);
  }
});
