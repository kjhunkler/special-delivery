import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, Vector3 } from "three";
import { portals } from "../src/caves/map.js";
import { cheeks, outside } from "../src/caves/portals.js";
import { clearOfMouths } from "../src/caves/sites.js";
import { makeMouths } from "../src/caves/mouths.js";
import { obstacles as woods } from "../src/forest/woods.js";
import { obstacles as crags } from "../src/peaks/crags.js";
import { lots } from "../src/village/acreage.js";
import { clearVillage } from "../src/village/layout.js";
import { ground } from "../src/terrain.js";

const scene = new Group(),
  update = makeMouths(scene);
scene.updateMatrixWorld();
const named = (name) => scene.getObjectByName(name);
const triangles = (o) =>
  ((o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3) *
  (o.isInstancedMesh ? o.instanceMatrix.count : 1);
// The courier stands so far in front of an opening, the camera so far out.
function look(end, stand, eye, height = 3.5) {
  const p = { ...outside(end, stand), y: 0 },
    c = outside(end, eye);
  update(p, { position: new Vector3(c.x, ground(p.x, p.z) + height, c.z) }, 1);
}

test("no scenery stands on the ground around a way down", () => {
  for (const o of [...woods(), ...crags(), ...lots])
    if (o.kind !== "mouth")
      assert.ok(
        clearOfMouths(o.x, o.z, o.r ?? Math.min(o.w, o.d)),
        `${o.kind ?? o.picture} ${o.x} ${o.z}`,
      );
});

test("a cart can come straight up to every mouth", () => {
  for (const { id, above } of portals)
    for (let v = 1.2; v <= 5; v += 0.1) {
      const q = outside(above, v),
        p = { ...q, y: 0 };
      clearVillage(p, 1.13);
      assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < 1e-9, `${id} ${v}`);
    }
});

test("the rock of each mouth matches its collisions and leaves the way open", () => {
  const side = cheeks[1][0] + cheeks[1][2],
    back = cheeks[2][1] - cheeks[2][3],
    front = cheeks[1][1] + cheeks[1][3];
  const corners = [new Vector3(), new Vector3(), new Vector3()],
    q = new Vector3();
  for (const { id, above } of portals) {
    const body = named(`Mouth ${id}`).children.find((o) => !o.name);
    const { index, attributes } = body.geometry;
    const base = ground(above.x, above.z);
    for (let i = 0; i < index.count; i += 3) {
      corners.forEach((c, k) =>
        c.fromBufferAttribute(attributes.position, index.getX(i + k)),
      );
      // Sample the triangle, since a long one can span the opening.
      for (let a = 0; a <= 6; a++)
        for (let b = 0; a + b <= 6; b++) {
          q.set(0, 0, 0)
            .addScaledVector(corners[0], a / 6)
            .addScaledVector(corners[1], b / 6)
            .addScaledVector(corners[2], 1 - (a + b) / 6);
          const w = q.clone().applyMatrix4(body.matrixWorld);
          const rise = Math.min(q.y, base + q.y - ground(w.x, w.z));
          // Rails and sleepers lie flat on the ground.
          if (rise < 0.2) continue;
          const at = `${id} ${q.toArray().map((n) => n.toFixed(2))}`;
          if (q.y < 2.2)
            assert.ok(
              Math.abs(q.x) < side + 0.2 &&
                q.z > back - 0.2 &&
                q.z < front + 0.2,
              at,
            );
          if (q.y < 2.6) assert.ok(Math.abs(q.x) > 1.3 || q.z < -2.35, at);
        }
    }
  }
});

test("all mouths and gateways stay within their budget", () => {
  let total = 0;
  scene.traverse((o) => {
    if (o.isMesh) total += triangles(o);
    assert.ok(!o.isLight);
  });
  assert.ok(total < 25000, "triangles: " + total);
  for (const { above, below } of portals)
    for (const end of [above, below]) {
      look(end, 3, 10);
      let draws = 0;
      scene.traverseVisible((o) => (draws += o.isMesh ? 1 : 0));
      assert.ok(draws >= 3 && draws <= 4, "draws: " + draws);
    }
});

test("mouths show only near by, on their own side of the ground, and never block the view", () => {
  for (const { id, above, below } of portals) {
    const mouth = named(`Mouth ${id}`),
      gate = named(`Gateway ${id}`);
    look(above, 4, 12);
    assert.deepEqual([mouth.visible, gate.visible], [true, false], id);
    // In the opening, just before the stairs take over.
    look(above, -0.4, 7.2);
    assert.equal(mouth.visible, true, id);
    // Just arrived, with the camera behind the mouth.
    look(above, 3.9, -3.7);
    assert.equal(mouth.visible, false, id);
    look(above, 60, 68);
    assert.equal(mouth.visible, false, id);

    look(below, 3, 10);
    assert.deepEqual([mouth.visible, gate.visible], [false, true], id);
    look(below, 3, -4.6);
    assert.equal(gate.visible, false, id);
    look(below, 50, 57);
    assert.equal(gate.visible, false, id);
  }
});
