import * as T from "three";
import { bake, group, rock, cone, box, piece } from "../model.js";
import { makeDescent } from "./descent.js";
import { mineX, floorAt } from "./prism-map.js";
import { hollowGate, cutaway } from "./prism-art.js";
export { mineX };
const colors = [0x71ffff, 0xff69b9, 0xb48aff, 0x5affe0, 0xffc75e];
const gemstone = new T.OctahedronGeometry();
export const veins = [
  [-6, 11],
  [11, 7],
  [-13, -3],
  [13, -8],
  [0, -15],
];
export function cavern(scene) {
  const root = group(scene, mineX),
    rockwork = group(root),
    facets = group(root);
  root.visible = false;
  cone(rockwork, 0x2e375c, 0, -0.35, 0, 23.15, 0.64, 1, 48);
  for (let j = 0; j < 64; j++) {
    const a = j * 2.4,
      x = Math.sin(a) * 25,
      z = Math.cos(a) * 25,
      h = 5 + (j % 7);
    if (z < 0 && Math.abs(x) < 7) continue;
    rock(rockwork, j % 2 ? 0x263158 : 0x3d3768, x, h * 0.48, z, 3, h, 3);
    for (let i = 0; i < 3; i++) {
      const gem = piece(
        facets,
        gemstone,
        colors[(i + j) % 5],
        x * 0.91 + i * 0.38,
        1,
        z * 0.91,
        0.51,
        1 + ((i + j) % 5),
        0.54,
      );
      gem.rotation.z = (i - 1) * 0.45;
    }
    const r = 2 + (j % 16);
    rock(
      rockwork,
      0x475477,
      r * Math.sin(a),
      -0.01,
      r * Math.cos(a),
      0.5,
      0.16,
      0.63,
    );
    piece(
      facets,
      gemstone,
      colors[j % 5],
      r * Math.sin(a),
      0.16,
      r * Math.cos(a),
      0.11,
      0.14,
      0.12,
    );
  }
  for (let i = 0; i < 17; i++) {
    const a = (i - 8) * 0.19;
    rock(
      rockwork,
      0x596691,
      3.1 * Math.sin(a),
      4.6 * Math.cos(a),
      21,
      0.64,
      0.7,
      0.76,
    );
  }
  for (let j = -2; j <= 2; j++)
    box(facets, j % 2 ? 0x45baf7 : 0x96ffff, j, 1.9, 21, 0.99, 3.8, 0.24);
  hollowGate(root);
  const lift = group(root, -8, 1.4, -12);
  for (const s of [-1, 1])
    piece(
      lift,
      new T.TorusGeometry(1.6, 0.12, 6, 30),
      0x6cffff,
      0,
      0,
      0,
    ).rotation.y = s * 0.54;
  bake(lift).material = new T.MeshBasicMaterial({ vertexColors: true });
  bake(rockwork);
  bake(facets).material = new T.MeshStandardMaterial({
    vertexColors: true,
    emissive: 0x234376,
    roughness: 0.22,
  });
  const nodes = veins.map(([x, z], i) => {
    const vein = group(root, x, 0, z);
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4;
      rock(
        vein,
        0x43517d,
        Math.cos(a) * 0.79,
        0.34,
        Math.sin(a) * 0.79,
        0.71,
        0.65,
        0.66,
      );
    }
    bake(vein);
    const cluster = group(vein);
    for (let k = -2; k <= 2; k++) {
      const crystal = piece(
        cluster,
        gemstone,
        colors[i],
        0.36 * k,
        1.42 - 0.24 * Math.abs(k),
        0.34 * (k % 2),
        0.48,
        1.64 - 0.32 * Math.abs(k),
        0.54,
      );
      crystal.rotation.z = -k * 0.36;
    }
    const mesh = bake(cluster);
    mesh.material = new T.MeshStandardMaterial({
      vertexColors: true,
      emissive: colors[i],
      emissiveIntensity: 0.4,
      flatShading: true,
    });
    return mesh;
  });
  const pick = group(root),
    shards = group(root);
  box(pick, 0x995632, 0, 0.62, 0, 0.105, 1.45, 0.105);
  for (const side of [-1, 1]) {
    cone(pick, 0xbce4ff, side * 0.34, 1.2, 0, 0.148, 0.79, 0.09).rotation.z =
      -side * 1.86;
  }
  box(pick, 0xffc455, 0, 1.3, 0, 0.23, 0.27, 0.23);
  bake(pick);
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4;
    piece(
      shards,
      gemstone,
      i % 2 ? 0xe9ffff : 0x9b7dff,
      Math.sin(a),
      (i % 4) * 0.42,
      Math.cos(a),
      0.065,
      0.125,
      0.065,
    ).rotation.z = i;
  }
  bake(shards);
  cutaway(root, { value: 0 });
  const glints = new T.InstancedMesh(
    gemstone,
    new T.MeshBasicMaterial({ color: 0xfffbbb }),
    90,
  );
  const spark = new T.Object3D();
  glints.frustumCulled = false;
  root.add(glints);
  function update(time, hits, last, rest) {
    pick.visible = shards.visible = rest > 0;
    if (rest > 0) {
      const [x, z] = veins[last],
        t = 1 - rest / 0.34;
      pick.position.set(x - 1.27, 0.51, z + 0.5);
      pick.rotation.z = 0.23 - 1.69 * Math.sin(t * Math.PI);
      shards.position.set(x, 0.9 + Math.sin(t * Math.PI) * 0.56, z);
      shards.scale.setScalar(1.56 * t);
      shards.rotation.y = t;
    }
    nodes.forEach((mesh, i) => {
      mesh.scale.setScalar(Math.max(0, 1 - hits[i] / 4.3));
      mesh.visible = hits[i] < 4;
      mesh.material.emissiveIntensity = 0.35 + 0.24 * Math.sin(time * 4 + i);
    });
    for (let i = 0; i < 90; i++) {
      const r = 6 + (i % 16);
      spark.position.set(
        r * Math.sin(i * 35),
        0.7 + ((time * 0.6 + i * 7.2) % 8),
        r * Math.cos(i * 35),
      );
      spark.scale.setScalar(0.055 + 0.03 * Math.sin(i + time * 4));
      spark.updateMatrix();
      glints.setMatrixAt(i, spark.matrix);
    }
    glints.instanceMatrix.needsUpdate = true;
  }
  return { root, update, lift };
}
export function makeMine(options) {
  const { scene, combat, p, relocate, sound, save, pay } = options;
  const lower = makeDescent(options);
  let art,
    hits,
    active = false,
    last = -1,
    rest = 0,
    bonus = false;
  const swarm = combat.reserveTrial(6);
  function enter() {
    active = true;
    hits = veins.map(() => 0);
    last = -1;
    bonus = false;
    rest = 0;
    art ??= cavern(scene);
    art.root.visible = true;
    relocate({ x: mineX, z: 17.8 }, { name: "Prism Hollow", pack: true });
    swarm.clear();
    save();
  }
  function exit() {
    active = false;
    lower.hide();
    swarm.clear();
    art.root.visible = false;
    relocate({ x: 27.58, z: 69.1 }, { name: "Mountain peaks" });
    save();
  }
  function update(dt, time, near, offer, meter) {
    rest = Math.max(0, rest - dt);
    art.root.visible = p.z > -63;
    art.lift.visible = lower.unlocked;
    if (art.root.visible) art.update(time, hits, last, rest);
    const below = lower.update(dt, time, near, offer, meter);
    if (below) return below;
    const remaining = swarm.crew.filter((g) => g.act !== "gone").length;
    const mined = hits.filter((k) => k === 4).length;
    if (near(mineX, 20, 3.3)) offer("↩  Waterfall", exit);
    if (mined === veins.length && !remaining && !bonus) {
      bonus = true;
      pay(125);
      save();
    }
    for (const [i, [x, z]] of veins.entries()) {
      if (hits[i] === 4 || !near(mineX + x, z, 3)) continue;
      if (remaining && last !== i)
        return "⚔  Clear the guardians · " + remaining;
      const perfect = meter(time * 3.5);
      offer("⛏  Mine  " + hits[i] + "/4", () => {
        if (rest > 0) return;
        rest = 0.34;
        last = i;
        if (!hits[i]) {
          const enemies = [
            "scrapper",
            "scrapper",
            "roller",
            ...(mined >= 1 ? ["slinger"] : []),
            ...(mined >= 2 ? ["hurler"] : []),
            ...(mined === 4 ? ["colossus"] : []),
          ];
          swarm.spawn(enemies, "spider", p, false, mineX, 0, 22);
          for (const g of swarm.crew)
            if (["roller", "hurler", "colossus"].includes(g.kind))
              g.breed = undefined;
        }
        hits[i] = Math.min(4, hits[i] + (perfect ? 2 : 1));
        sound.play(perfect ? "crack" : "work-hammer");
        if (hits[i] === 4) {
          pay(24 + mined * 5);
          save();
        }
      });
    }
    if (!remaining && p.z < -7) return "↓  Beyond the gold arch · Opal Falls";
    return bonus
      ? "★  Prism Hollow cleared · +125"
      : "◆  Prism Hollow   " +
          mined +
          "/5" +
          (remaining ? "    ⚔ " + remaining : "  ·  ↓ Opal Falls");
  }
  return {
    enter,
    update,
    snapshot: lower.snapshot,
    restore: lower.restore,
    get sky() {
      return floorAt(p.z)?.sky ?? 0x241a50;
    },
    get active() {
      return active;
    },
    get home() {
      return active ? { x: 27.58, z: 69.1 } : null;
    },
  };
}
