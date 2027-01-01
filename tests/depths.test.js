import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Color,
  Frustum,
  Matrix4,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector3,
} from "three";
import { followCamera } from "../src/camera.js";
import { makeDepths } from "../src/caves/depths.js";
import { fromWall } from "../src/caves/cavern.js";
import { blend, lines, shade } from "../src/caves/zones.js";
import {
  bends,
  camps,
  caverns,
  crystal,
  gates,
  hall,
  passages,
  pillars,
  tunnels,
} from "../src/caves/map.js";

const scene = new Scene();
const update = makeDepths(scene);
const root = scene.getObjectByName("Deep roads");

function look({ x, z }, yaw = 0, aspect = 844 / 390, time = 0) {
  const p = new Vector3(x, 0, z);
  const camera = new PerspectiveCamera(57, aspect, 0.07, 125);
  followCamera(camera, undefined, yaw).update(p, 0.05);
  camera.updateMatrixWorld();
  update(p, camera, time);
  scene.updateMatrixWorld();
  return { p, camera };
}
const size = (o) =>
  ((o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3) *
  (o.isInstancedMesh ? o.count : 1);

test("the deep roads stay within their budget", () => {
  look({ x: hall.x, z: hall.z + 7 });
  let total = 0;
  root.traverse((o) => {
    if (o.isMesh) total += size(o);
  });
  assert.ok(total < 90000, `${total} triangles`);
  for (const spot of [
    hall,
    ...Object.values({ ...bends, ...gates, ...caverns }),
  ])
    for (let yaw = 0; yaw < 6; yaw += 1.57) {
      const { camera } = look({ x: spot.x, z: spot.z + 4 }, yaw);
      let resident = 0;
      root.traverse((o) => {
        if (o.isMesh) resident += size(o);
      });
      assert.ok(resident < 90000, JSON.stringify({ spot, resident }));
      const frame = new Frustum().setFromProjectionMatrix(
        new Matrix4().multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      );
      let draws = 0;
      root.traverseVisible((o) => {
        if (
          (o.isMesh || o.isPoints) &&
          (!o.frustumCulled || frame.intersectsObject(o))
        )
          draws++;
      });
      assert.ok(draws < 40, `${draws} draws`);
    }
});

test("far parts rest, and everything does while the courier is above", () => {
  look(gates.farm);
  assert.ok(root.visible && scene.getObjectByName("Deep farm").visible);
  assert.ok(!scene.getObjectByName("Deep forest").visible);
  look({ x: 0, z: 0 });
  assert.ok(!root.visible);
});

test("solid scenery stays by the walls, off the roads and out of the camps", () => {
  const v = new Vector3();
  // Rooms stream in on approach. Check each zone's geometry while resident.
  for (const [id, room] of Object.entries({ hall, ...gates, ...caverns })) {
    look(room);
    const section = scene.getObjectByName("Deep " + id);
    for (const name of ["Ruins", "Glow", "Rock"])
      section.traverse((o) => {
        if (o.name !== name) return;
        const { position } = o.geometry.attributes;
        for (let i = 0; i < position.count; i++) {
          v.fromBufferAttribute(position, i);
          // Flat on the floor, or well overhead.
          if (v.y <= 0.036 || v.y > 2.9) continue;
          if (pillars.some((q) => Math.hypot(q.x - v.x, q.z - v.z) < q.r + 0.4))
            continue;
          const gap = fromWall(v.x, v.z);
          assert.ok(gap > -1.2, JSON.stringify({ name, v, gap }));
          for (const c of camps)
            assert.ok(
              Math.hypot(c.x - v.x, c.z - v.z) > c.r - 0.05 || gap > -0.6,
            );
        }
      });
  }
});

test("no wall or prop comes between the courier and the camera", () => {
  const ray = new Raycaster();
  let outside = 0;
  const spots = tunnels.flatMap(({ x1, z1, x2, z2 }) =>
    [0.2, 0.4, 0.6, 0.8].map((t) => ({
      x: x1 + (x2 - x1) * t,
      z: z1 + (z2 - z1) * t,
    })),
  );
  for (const spot of [...spots, ...Object.values({ ...bends, ...caverns })]) {
    if (Math.hypot(spot.x - crystal.x, spot.z - crystal.z) < crystal.r + 0.5)
      continue;
    for (let yaw = 0; yaw < 6.2; yaw += 0.7) {
      const { p, camera } = look(spot, yaw);
      if (fromWall(camera.position.x, camera.position.z) > 0) outside++;
      const goal = p.clone().setY(1.2);
      ray.camera = camera;
      ray.set(camera.position, goal.clone().sub(camera.position).normalize());
      ray.far = goal.distanceTo(camera.position);
      const solids = [];
      root.traverseVisible((o) => {
        if (["Ruins", "Glow", "Rock"].includes(o.name)) solids.push(o);
      });
      const [hit] = ray.intersectObjects(solids, false);
      assert.ok(
        !hit,
        JSON.stringify({ spot, yaw, name: hit?.object.name, at: hit?.point }),
      );
    }
  }
  assert.ok(outside > 100);
});

test("walls have only an inner side", () => {
  const ray = new Raycaster();
  const { x1, z1, x2, z2, half } = passages[2];
  const x = (x1 + x2) / 2,
    z = (z1 + z2) / 2,
    d = Math.hypot(x2 - x1, z2 - z1);
  const nx = (z2 - z1) / d,
    nz = (x1 - x2) / d;
  look({ x, z }, Math.atan2(nx, nz));
  const rocks = [];
  root.traverseVisible((o) => o.name === "Rock" && rocks.push(o));
  const away = new Vector3(-nx, 0, -nz);
  // Looking out from the middle there is a wall. From outside there is
  // only the one on the far side.
  ray.set(new Vector3(x, 1.5, z), away);
  assert.ok(ray.intersectObjects(rocks)[0].distance < half + 1.4);
  ray.set(new Vector3(x + nx * 6, 1.5, z + nz * 6), away);
  assert.ok(ray.intersectObjects(rocks)[0].distance > 6 + half - 0.1);
});

test("each arm has its own light, which changes smoothly along the way", () => {
  const at = ({ x, z }) => {
    const c = new Color();
    blend(x, z, [[c, shade.sky]]);
    return c;
  };
  const farm = at(gates.farm),
    marsh = at(gates.marsh);
  assert.ok(farm.r > farm.b && marsh.b > marsh.r);
  for (const road of Object.values(lines))
    for (let i = 1; i < road.length; i++) {
      const a = at(road[i - 1]),
        b = at(road[i]);
      assert.ok(Math.abs(a.r - b.r) + Math.abs(a.b - b.b) < 0.2);
    }
});
