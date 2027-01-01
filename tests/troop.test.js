import { skeletonModel } from "../src/combat/skeletons.js";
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
import { makeRock } from "../src/combat/golem-models.js";

const heights = { roller: 0.95, hurler: 1.6, crystal: 1.75, colossus: 3.8 };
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
  const bodies = [];
  const draw = (dt = 0) => {
    troop.update(dt, camera, player);
    scene.updateMatrixWorld(true);
    bodies.length = 0;
    scene.traverse((o) => o.isSkinnedMesh && bodies.push(o));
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
  return { troop, scene, bodies, draw, snapshot };
}

test("every foe holds a finite pose through every act, and dt=0 is still", () => {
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

test("a foe stays light and shares its shape with its kind", () => {
  for (const kind of Object.keys(kinds)) {
    const { bodies, troop, draw } = stage([
      goblin(kind),
      goblin(kind, { id: 2 }),
    ]);
    assert.equal(bodies.length, 0);
    draw();
    assert.equal(bodies.length, 2);
    assert.equal(bodies[0].geometry, bodies[1].geometry);
    assert.notEqual(bodies[0].material, bodies[1].material);
    const large = kind === "brute" || kind === "colossus";
    const limit = large ? 2800 : 1800;
    assert.ok(bodies[0].geometry.index.count / 3 <= limit, kind);
    const crown = troop.crown(kind);
    if (kind in heights)
      assert.ok(Math.abs(crown - heights[kind]) < 0.12, `${kind} ${crown}`);
    else assert.ok(large ? crown > 2.6 : crown > 1 && crown < 1.7);
  }
});

test("a windup holds still just before the blow", () => {
  for (const kind of Object.keys(kinds)) {
    const g = goblin(kind, { act: "windup", aggro: true, t: 0.95 });
    const { bodies, draw } = stage([g]);
    draw();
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
  draw();
  // The far one has no body yet.
  assert.deepEqual(
    bodies.map((b) => b.parent.visible),
    [false, false, true],
  );
  far.z = -4;
  draw();
  assert.equal(bodies.length, 4);
  assert.equal(bodies[3].parent.visible, true);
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
  for (const make of [makeAcorn, makeBomb, makeRock])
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

// The outline a foe has after its joints have moved.
function outline({ bodies, draw }) {
  draw();
  bodies[0].computeBoundingBox();
  return bodies[0].boundingBox.clone();
}
test("a crystal golem is visibly larger behind its crystals", () => {
  const g = goblin("crystal", { act: "chase", aggro: true, shieldUp: true });
  const s = stage([g]);
  s.draw();
  const { bones } = s.bodies[0].skeleton;
  const core = bones.find((b) => b.name === "core");
  const covered = outline(s);
  assert.ok(core.scale.x < 0.01);
  g.shieldUp = false;
  const bare = outline(s);
  assert.ok(core.scale.x > 0.9);
  assert.ok(covered.max.y > bare.max.y + 0.1);
  assert.ok(covered.min.z < bare.min.z - 0.2);
});

test("golems stand on the ground and end as rubble on it", () => {
  for (const kind in heights) {
    const g = goblin(kind, { id: 1, act: "chase", aggro: true });
    const s = stage([g]);
    for (const [act, t] of [
      ["chase", 0],
      ["windup", 0.95],
      ["strike", 0.99],
      ["fall", 0.6],
    ]) {
      Object.assign(g, { act, t });
      const { min, max } = outline(s);
      if (kind !== "roller" || act !== "strike")
        assert.ok(min.y > -0.16 * heights[kind], `${kind} ${act} ${min.y}`);
      assert.ok(min.y < 0.08, `${kind} ${act} floats ${min.y}`);
      if (act === "fall" && kind !== "roller")
        assert.ok(max.y < heights[kind] * 0.7, `${kind} ${max.y}`);
    }
  }
});

test("fierce foes differ only in colour and cost no more to draw", () => {
  const draws = (scene) => {
    let n = 0;
    scene.traverseVisible((o) => (n += o.isMesh ? 1 : 0));
    return n;
  };
  for (const kind of Object.keys(kinds)) {
    const tame = goblin(kind, {
      act: "chase",
      aggro: true,
      walk: 1,
      time: 0.4,
    });
    const wild = { ...tame, id: 2, x: 2, fierce: true };
    const s = stage([tame, wild]);
    s.draw();
    const [a, b] = s.bodies.map((o) => o.geometry.attributes);
    assert.equal(a.position, b.position);
    assert.notDeepEqual(a.color.array, b.color.array);
    assert.ok(b.color.array.every(Number.isFinite));
    const both = draws(s.scene);
    const smoke = (foes) => {
      const { scene, draw } = stage(foes);
      draw();
      return scene.getObjectByName("Goblin smoke");
    };
    const mild = smoke([tame, { ...tame, id: 2, x: 2 }]);
    assert.ok(both <= draws(mild.parent) + 1, kind);
    const violet = (mesh) =>
      Array.from({ length: mesh.count }, (_, i) =>
        mesh.getColorAt(i, new T.Color()),
      ).filter((c) => c.b > 1).length;
    assert.equal(violet(mild), 0);
    assert.ok(violet(smoke([wild])) > 0);
    // Smoke that follows in the same place is white again.
    wild.act = "fall";
    wild.t = 0.7;
    s.draw();
    assert.equal(violet(s.scene.getObjectByName("Goblin smoke")), 0);
  }
});

test("The four skeleton outfits share one skinned draw per foe and track their own crown height", () => {
  for (const kind of ["guard", "brute", "slinger", "scrapper"]) {
    const g = goblin(kind, { breed: "bone", aggro: true });
    const s = stage([g, { ...g, x: 2, id: 2 }]);
    for (const act of [
      "idle",
      "chase",
      "windup",
      "strike",
      "stunned",
      "fall",
    ]) {
      Object.assign(g, { act, t: 0.46, walk: 1, phase: 1 });
      s.draw(0.06);
      assert.ok(s.snapshot().every(Number.isFinite));
      assert.equal(s.bodies.length, 2);
      const [first, second] = s.bodies;
      assert.equal(first.geometry, second.geometry);
      assert.ok(
        first.geometry.index.count / 3 <= (kind === "brute" ? 2800 : 1800),
      );
      assert.ok(
        Math.abs(
          (first.boundingSphere.radius / 1.15) *
            skeletonModel(kind).build.size -
            s.troop.crown(kind, "bone"),
        ) < 0.00001,
      );
    }
  }
});
