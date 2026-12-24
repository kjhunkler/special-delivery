import * as T from "three";
import { group, bake, piece, cone, rock } from "../model.js";
import { ground } from "../terrain.js";
import { makePostOffice } from "./post-office.js";
import { makeBakery, chimney } from "./bakery.js";
import { makeLamp, makeStall } from "./market.js";
import { blocksView, sites } from "./layout.js";

import { makeFountain, makeTree, makeBench } from "./park.js";
import { makeHome } from "./homes.js";

const buildings = {
  home: makeHome,
  tree: makeTree,
  bench: makeBench,
  fountain: makeFountain,
  post: makePostOffice,
  bakery: makeBakery,
  flowers: (o) => makeStall(o, true),
  produce: makeStall,
  lamp: gardenLamp,
};

function gardenLamp(o) {
  makeLamp(o);
  // Hoop-bound tubs under the lamps along the castle approach.
  cone(o, 0x955127, 0, 0.01, 0.63, 0.342, 0.701, 1.23, 10);
  for (const y of [-0.176, 0.251, 0.342])
    cone(
      o,
      y > 0.3 ? 0xdc9146 : 0x3f3943,
      0,
      y,
      0.63,
      0.367 + 0.113 * (y + 0.25),
      0.069,
      1,
      10,
    );
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4,
      h = 0.506 + 0.064 * Math.sin(a * 3);
    const x = 0.282 * Math.cos(a),
      z = 0.63 + 0.282 * Math.sin(a);
    rock(o, i % 2 ? 0x699c2b : 0x328341, x, h, z, 0.183, 0.247, 0.168);
    rock(
      o,
      [0xee2833, 0xff692c, 0xffd62f, 0xfff3ca][i % 4],
      x,
      h + 0.214,
      z,
      0.116,
      0.131,
      0.119,
    );
  }
  cone(o, 0x387139, 0, 0.681, 0.63, 0.291, 0.8, 0.1, 7);
}

function chimneySmoke(parent) {
  // Three puffs share one draw and cast no extra shadows.
  const puffs = new T.InstancedMesh(
    new T.DodecahedronGeometry(1),
    new T.MeshLambertMaterial({ color: 0xfff0df }),
    3,
  );
  const transform = new T.Matrix4();
  puffs.position.copy(chimney);
  parent.add(puffs);
  puffs.instanceMatrix.setUsage(T.DynamicDrawUsage);
  puffs.boundingSphere = new T.Sphere(new T.Vector3(0.75, 1.45, 0), 2.45);
  return (seconds) => {
    for (let i = 0; i < 3; i++) {
      const t = (seconds * 0.252 + i / 3) % 1;
      const radius = 0.01 + Math.pow(Math.sin(t * Math.PI), 0.68) * 0.426;
      transform.makeScale(radius * 1.28, radius * 0.894, radius);
      transform.setPosition(
        t * t * 1.97 + 0.114 * Math.sin(9 * t),
        t * 2.889,
        0.17 * Math.sin(t * 4),
      );
      puffs.setMatrixAt(i, transform);
    }
    puffs.instanceMatrix.needsUpdate = true;
  };
}

// Bake each design once. Repeated homes, trees and furniture share
// geometry, materials and a draw per variant, even across districts.
export function makeStreet(scene) {
  const district = group(scene);
  district.name = "Town";
  const lots = new Map(),
    batches = [];
  for (const site of sites) {
    const key = site.kind + site.variant;
    if (!lots.has(key)) lots.set(key, []);
    const matrix = new T.Matrix4().makeRotationY(site.yaw);
    matrix.setPosition(site.x, ground(site.x, site.z), site.z);
    lots.get(key).push({ site, matrix });
  }
  let smoke, doors;
  for (const entries of lots.values()) {
    const { kind, variant } = entries[0].site;
    const template = new T.Group();
    const animate = buildings[kind](template, variant);
    if (kind === "post")
      doors = (p, hauling) => animate(p, entries[0].site, hauling);
    const model = bake(template);
    if (entries.length === 1) {
      template.applyMatrix4(entries[0].matrix);
      template.name = kind;
      district.add(template);
      if (kind === "bakery") smoke = chimneySmoke(template);
      batches.push({ entries, mesh: template });
    } else {
      const mesh = new T.InstancedMesh(
        model.geometry,
        model.material,
        entries.length,
      );
      mesh.name = kind + variant;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.frustumCulled = false; // Cull each instance below, before uploading its matrix.
      mesh.castShadow = mesh.receiveShadow = true;
      model.geometry.computeBoundingSphere();
      for (const entry of entries)
        entry.bounds = model.geometry.boundingSphere
          .clone()
          .applyMatrix4(entry.matrix);
      district.add(mesh);
      batches.push({ entries, mesh });
    }
  }

  const frustum = new T.Frustum(),
    vp = new T.Matrix4();
  return (p, camera, time = 0, hauling = false) => {
    smoke(time);
    doors(p, hauling);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    for (const { entries, mesh } of batches) {
      if (!mesh.isInstancedMesh) {
        mesh.visible = !blocksView(entries[0].site, p, camera.position);
        continue;
      }
      let count = 0;
      for (const { site, matrix, bounds } of entries) {
        // Retain nearby offscreen objects that cast shadows onto the street.
        const near = (site.x - p.x) ** 2 + (site.z - p.z) ** 2 < 17 ** 2;
        if (!near && !frustum.intersectsSphere(bounds)) continue;
        if (near && blocksView(site, p, camera.position)) continue;
        mesh.setMatrixAt(count++, matrix);
      }
      mesh.count = count;
      mesh.visible = count > 0;
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
