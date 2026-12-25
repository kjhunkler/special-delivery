import {
  makeWell,
  makeHarvest,
  specialSite,
  makeGuild,
  makeFestival,
} from "./quarter.js";
import * as T from "three";
import { group, bake, piece, cone, rock } from "../model.js";
import { ground } from "../terrain.js";
import { makePostOffice } from "./post-office.js";
import { makeBakery, chimney } from "./bakery.js";
import { makeLamp, makeStall } from "./market.js";
import { lotusSign } from "./ramparts.js";
import { blocksView, sites } from "./layout.js";

import { makeFountain, makeTree, makeBench } from "./park.js";
import { makeHome } from "./homes.js";

const buildings = {
  home: makeHome,
  well: makeWell,
  harvest: makeHarvest,
  tree: makeTree,
  bench: makeBench,
  fountain: makeFountain,
  post: makePostOffice,
  bakery: makeBakery,
  flowers: (o) => makeStall(o, true),
  produce: makeStall,
  lamp: gardenLamp,
};

function gardenLamp(o, sign) {
  makeLamp(o);
  if (sign) lotusSign(o, sign);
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

// Distant buildings keep their exact roofline, door, glazing and large
// timbers. Skip individual blossoms, rails and hardware. Reuse the same
// transforms for the trees, with fewer facets on the leaf clusters.
const leaves = new T.IcosahedronGeometry();
function skyline(template, kind) {
  const far = new T.Group();
  if (kind === "lamp") {
    cone(far, 0x663b28, 0, 1.3, 0, 0.18, 2.6, 0.8, 5);
    cone(far, 0xffdf72, 0, 2.85, 0, 0.31, 0.64, 1.2, 5);
    cone(far, 0x1c505b, 0, 3.36, 0, 0.46, 0.42, 0.1, 5);
  } else if (kind === "tree" || kind === "home") {
    if (kind === "tree") {
      cone(far, 0x9b7669, 0, 0, 0, 1.08, 0.78, 1, 7);
      cone(far, 0x753e27, 0, 1.97, 0, 0.35, 3.5, 0.64, 6);
    }
    for (const part of template.children) {
      if (!part.isMesh) continue;
      const { x, y, z } = part.scale;
      const shape = part.geometry.type;
      if (kind === "tree") {
        if (shape !== "DodecahedronGeometry") continue;
      } else if (
        (shape === "BoxGeometry" && Math.max(x, y, z) < 1.4) ||
        shape === "OctahedronGeometry"
      )
        continue;
      const copy = part.clone();
      if (kind === "tree") copy.geometry = leaves;
      far.add(copy);
    }
  } else return;
  return bake(far, { cast: false, receive: false }).geometry;
}

function instances(geometry, material, count, name, shadows) {
  const mesh = new T.InstancedMesh(geometry, material, count);
  mesh.name = name;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = shadows;
  return mesh;
}

// Bake each design once. Repeated homes, trees and furniture share
// geometry, materials and a draw per variant, even across districts.
export function makeStreet(scene) {
  const district = group(scene);
  district.name = "Town";
  const festival = makeFestival(district);
  const lots = new Map(),
    batches = [];
  for (const site of sites) {
    const key = specialSite(site) ?? site.kind + site.variant;
    if (!lots.has(key)) lots.set(key, []);
    const matrix = new T.Matrix4().makeRotationY(site.yaw);
    matrix.setPosition(site.x, ground(site.x, site.z), site.z);
    lots.get(key).push({ site, matrix });
  }
  let smoke, doors, bakery;
  for (const entries of lots.values()) {
    const { kind, variant } = entries[0].site;
    const template = new T.Group();
    const shop = specialSite(entries[0].site);
    const animate = shop
      ? makeGuild(template, shop)
      : buildings[kind](template, variant);
    if (kind === "post")
      doors = (p, hauling) => animate(p, entries[0].site, hauling);
    const distant = entries.length > 1 && skyline(template, kind);
    const model = bake(template);
    if (entries.length === 1) {
      template.applyMatrix4(entries[0].matrix);
      template.name = shop ?? kind;
      district.add(template);
      if (kind === "bakery") {
        bakery = template;
        smoke = chimneySmoke(template);
      }
      batches.push({ entries, mesh: template });
    } else {
      const mesh = instances(
        model.geometry,
        model.material,
        entries.length,
        kind + variant,
        true,
      );
      const far =
        distant &&
        instances(
          distant,
          model.material,
          entries.length,
          mesh.name + " distant",
          false,
        );
      if (far) district.add(far);
      model.geometry.computeBoundingSphere();
      for (const entry of entries)
        entry.bounds = model.geometry.boundingSphere
          .clone()
          .applyMatrix4(entry.matrix);
      district.add(mesh);
      batches.push({ entries, mesh, far });
    }
  }

  const frustum = new T.Frustum(),
    vp = new T.Matrix4();
  return (p, camera, time = 0, hauling = false) => {
    festival(p, camera);
    doors(p, hauling);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    for (const { entries, mesh, far } of batches) {
      if (!mesh.isInstancedMesh) {
        const site = entries[0].site;
        // Low market details disappear behind the ring of houses before
        // the tall roofs and chimneys do.
        const reach = site.kind === "post" || site.kind === "bakery" ? 80 : 51;
        mesh.visible =
          (site.x - p.x) ** 2 + (site.z - p.z) ** 2 < reach ** 2 &&
          !blocksView(site, p, camera.position);
        if (mesh === bakery && mesh.visible) smoke(time);
        continue;
      }
      let changed = false;
      for (const entry of entries) {
        const { site, bounds } = entry;
        const d2 = (site.x - p.x) ** 2 + (site.z - p.z) ** 2;
        // Keep nearby shadow casters even just outside the frame.
        let level = 0;
        if (d2 < 17 ** 2) level = blocksView(site, p, camera.position) ? 0 : 1;
        else if (frustum.intersectsSphere(bounds)) {
          // Separate switch distances prevent flicker on the boundary.
          level = far && d2 > (entry.level === 2 ? 30 : 34) ** 2 ? 2 : 1;
        }
        if (entry.level !== level) changed = true;
        entry.level = level;
      }
      // These objects never move. Upload only on a change of visibility.
      if (!changed) continue;
      mesh.count = 0;
      if (far) far.count = 0;
      for (const { level, matrix } of entries) {
        if (!level) continue;
        const batch = level === 2 ? far : mesh;
        batch.setMatrixAt(batch.count++, matrix);
      }
      for (const batch of [mesh, far])
        if (batch) {
          batch.visible = batch.count > 0;
          if (batch.visible) batch.instanceMatrix.needsUpdate = true;
        }
    }
  };
}
