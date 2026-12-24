import { test } from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3, Frustum, Matrix4 } from "three";
import { scene, updateStreet } from "../src/world.js";
import { followCamera, views } from "../src/camera.js";
import { ground } from "../src/terrain.js";

// Count geometry submitted by the outdoor scenery alone. The player,
// residents, enemies and secondary passes have separate costs.
function view(x, z, yaw = 0, aspect = 4 / 3) {
  const camera = new PerspectiveCamera(57, aspect, 0.07, 125);
  const p = new Vector3(x, 0, z);
  followCamera(camera, views.outdoor, yaw).update(p, 0.05, ground(x, z));
  camera.updateMatrixWorld();
  updateStreet(p, camera);
  scene.updateMatrixWorld();
  const frame = new Frustum().setFromProjectionMatrix(
    new Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    ),
  );
  let triangles = 0;
  const visible = new Set();
  scene.traverseVisible((o) => {
    if (o.name) visible.add(o.name);
    if (!o.isMesh || (o.frustumCulled && !frame.intersectsObject(o))) return;
    const g = o.geometry;
    triangles +=
      ((g.index?.count ?? g.attributes.position.count) / 3) *
      (o.isInstancedMesh ? o.count : 1);
  });
  return { visible, triangles, density: scene.fog.density };
}

test("the marsh fades in beyond the lotus gate and dormant regions stay hidden", () => {
  for (const aspect of [4 / 3, 3 / 4]) {
    const town = view(0, 0, 0, aspect);
    assert.ok(!town.visible.has("Lantern marsh"));
    const pier = view(19, -51, 0, aspect);
    const lotus = view(8, -91, 0, aspect);
    assert.ok(
      pier.visible.has("Lantern marsh") && lotus.visible.has("First lotus"),
    );
    assert.ok(town.density < pier.density && pier.density < lotus.density);
    for (const name of [
      "Town",
      "Wheatfields",
      "Dark forest",
      "Mountain ground",
    ])
      assert.ok(!lotus.visible.has(name), name);
    assert.equal(view(0, 0).density, town.density);
  }
});

test("world scenery stays within budget looking back toward the castle", () => {
  // Before distance filtering, the mountain and pine views exceeded
  // 340k and 290k triangles respectively at this camera setting.
  for (const [x, z, yaw, limit] of [
    [0, 80, 0, 260000],
    [-43, 0, -Math.PI / 2, 235000],
    [70, 6, Math.PI / 2, 230000],
    [19, -55, Math.PI, 200000],
  ]) {
    const { visible, triangles } = view(x, z, yaw);
    assert.ok(visible.has("Royal keep") && visible.has("Town"));
    assert.ok(triangles < limit, JSON.stringify({ x, z, triangles, limit }));
  }
});

test("stationary street views reuse instance buffers and nearby trees regain their detail", () => {
  const town = scene.getObjectByName("Town");
  const versions = () =>
    town.children
      .filter((o) => o.isInstancedMesh)
      .map((o) => o.instanceMatrix.version);
  const distant = view(0, 80).visible;
  assert.ok(distant.has("tree0 distant") && !distant.has("tree0"));
  const once = versions();
  view(0, 80);
  assert.deepEqual(versions(), once);
  assert.ok(view(0, 0).visible.has("tree0"));
  assert.notDeepEqual(versions(), once);
});

test("the deep roads replace the world above, and coming back restores it", () => {
  const read = () => {
    const lights = [];
    scene.traverse((o) => {
      if (o.isLight)
        lights.push([
          o.color.toArray(),
          o.groundColor?.toArray(),
          o.intensity,
          o.shadow?.intensity,
          o.position.toArray(),
          o.target?.position.toArray(),
        ]);
    });
    return structuredClone([
      scene.background.toArray(),
      scene.fog.color.toArray(),
      scene.fog.density,
      lights,
    ]);
  };
  const above = ["Surface", "Town walls", "Royal keep"];
  for (const [x, z] of [
    [0, 0],
    [70, 6],
    [-74, 2],
    [2, 80],
    [8, -91],
  ]) {
    const seen = view(x, z).visible,
      before = read();
    assert.ok(seen.has("Surface") && !seen.has("Deep roads"));
    const { visible, density } = view(354, 3);
    assert.ok(visible.has("Deep roads") && density > 0.03);
    for (const name of [...above, "Town", "Wheatfields", "Dark forest"])
      assert.ok(!visible.has(name), name);
    assert.notDeepEqual(read(), before);
    view(x, z);
    assert.deepEqual(read(), before);
  }
});
