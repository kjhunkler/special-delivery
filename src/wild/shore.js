import { clearPrism, inMine } from "./prism-map.js";
import * as T from "three";
import { group, box, cone, rock, oval, bake } from "../model.js";
export const island = 6000,
  dock = { x: 24, z: -57 },
  pool = { x: 15, z: -51 };
export const treasures = [
  [-16, -7],
  [15, -10],
  [1, -18],
];
export function clearIsland(p, r) {
  if (inMine(p.x)) return clearPrism(p, r);
  const center = island;
  const d = Math.hypot(p.x - center, p.z),
    k = Math.max(1, d / (23 - r));
  p.x = center + (p.x - center) / k;
  p.z /= k;
}
function boat(root, x, z) {
  const o = group(root, x, 0, z);
  const wood = 0x85432b;
  for (const s of [-1, 1]) {
    box(o, wood, s * 0.97, 0.2, 0, 0.2, 0.6, 3.7).rotation.z = -s * 0.22;
    box(o, 0xffcb65, s * 1.06, 0.51, 0, 0.17, 0.12, 3.85);
    for (const end of [-1, 1])
      box(o, wood, s * 0.53, 0.18, 2.21 * end, 0.17, 0.66, 1.27).rotation.y =
        -s * end * 0.9;
    box(o, 0xb85b31, 0, 0.36, 1.18 * s, 1.98, 0.16, 0.44);
  }
  box(o, wood, 0, -0.03, 0, 2, 0.19, 4.35);
  cone(o, wood, 0.68, 2, -1.1, 0.077, 4, 1);
  for (let i = 0; i < 6; i++) {
    const w = 2.55 - 0.34 * i;
    box(
      o,
      i % 2 ? 0xfff2c8 : 0xda3e44,
      0.68 - w / 2,
      1.47 + 0.4 * i,
      -1.1 - 0.22 * Math.sin(0.6 * i),
      w,
      0.405,
      0.083,
    );
  }
  box(o, 0xffbf46, 1.14, 3.84, -1.1, 0.9, 0.38, 0.075);
  bake(o);
  return o;
}
function palm(o, x, z, a) {
  const stem = group(o, x, 0, z);
  stem.rotation.y = a;
  for (let j = 0; j < 8; j++)
    cone(
      stem,
      0x864834,
      j * 0.13,
      0.38 + j * 0.69,
      0,
      0.44 - j * 0.018,
      0.8,
      0.72,
    ).rotation.z = -0.18;
  for (let j = 0; j < 9; j++) {
    const t = j * 2.4;
    const leaf = rock(
      stem,
      j % 2 ? 0x439b53 : 0x66c647,
      1 + 1.29 * Math.sin(t),
      5.55 + (j % 2) * 0.46,
      1.29 * Math.cos(t),
      0.64,
      0.2,
      2.08,
    );
    leaf.rotation.set(0.35 - (j % 2) * 0.52, t, 0, "YXZ");
  }
  for (let j = 0; j < 3; j++)
    rock(stem, 0x683a28, 0.71 + j * 0.4, 5, 0.32, 0.29, 0.39, 0.3);
  bake(stem);
}
export function shore(scene) {
  const pier = group(scene, dock.x, 0, dock.z);
  pier.rotation.y = Math.PI / 2;
  for (let j = 0; j < 9; j++)
    box(pier, j % 2 ? 0xb46c3d : 0xd4904e, 0, 0.046, j * 0.37, 2.1, 0.13, 0.34);
  for (const s of [-1, 1])
    for (const z of [0, 2.8]) cone(pier, 0x683f31, s, 0.01, z, 0.15, 1.57, 1);
  bake(pier);
  const skiff = boat(scene, dock.x + 4.3, dock.z);
  const pole = group(scene, pool.x, 0, pool.z);
  cone(pole, 0xffcc65, -0.7, 1, 0, 0.065, 2.6, 0.4).rotation.z = 0.65;
  cone(pole, 0xfce8be, -1.48, 1.3, 0, 0.014, 1.49, 1);
  oval(pole, 0xff4837, -1.48, 0.5, 0, 0.16, 0.21, 0.16);
  cone(pole, 0x884528, 0, 0.25, 0, 0.51, 0.53, 1.14);
  cone(pole, 0x3da2b9, 0, 0.54, 0, 0.52, 0.025, 1);
  bake(pole);
  const land = group(scene, island, 0, 0),
    base = group(land);
  land.visible = false;
  cone(base, 0x087fb2, 0, -0.55, 0, 167, 0.25, 1, 80);
  for (const [r, y, c] of [
    [32, -0.41, 0x15c1c7],
    [26, -0.35, 0x6deacc],
    [24, -0.32, 0xfff4bb],
    [23.5, -0.29, 0xf3ce81],
  ])
    cone(base, c, 0, y, 0, r, 0.56, 1, 60);
  for (let i = 0; i < 60; i++) {
    const a = i * 2.4,
      r = 36 + ((i * 19) % 39),
      x = r * Math.sin(a),
      z = r * Math.cos(a);
    if (Math.abs(x) > 6) {
      const h = 3 + (i % 8);
      cone(base, 0x447c8e, x, h / 2 - 0.4, z, 3 + (i % 4), h, 0.5, 6);
      cone(base, 0x429675, x, h - 0.35, z, (3 + (i % 4)) * 0.55, 0.65, 0.85, 6);
    }
  }
  for (let i = 0; i < 160; i++)
    box(
      base,
      0xb2fff8,
      Math.sin(i * 6.12) * (25 + (i % 16)),
      -0.24,
      Math.cos(i * 6.12) * (25 + (i % 16)),
      1 + (i % 4),
      0.035,
      0.11,
    );
  for (let j = 0; j < 12; j++) {
    const a = j * 2.4,
      r = 20 + Math.sin(j * 5);
    const x = r * Math.sin(a),
      z = r * Math.cos(a);
    if (Math.abs(x) < 4) continue;
    palm(land, x, z, a);
    for (let i = 0; i < 6; i++)
      rock(
        base,
        i % 2 ? 0x4ab76a : 0x50a583,
        x + Math.cos(i),
        0.31,
        z + Math.sin(i),
        0.42,
        0.78,
        0.42,
      ).rotation.z = i;
  }
  for (let i = 0; i < 57; i++) {
    const a = i * 2.4,
      r = 5 + (i % 13),
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    for (let j = 0; j < 5; j++)
      rock(
        base,
        i % 2 ? 0xff804a : 0xfff6d7,
        x + 0.18 * Math.sin(j * 1.257),
        0.035,
        z + 0.18 * Math.cos(j * 1.257),
        0.12,
        0.053,
        0.24,
      ).rotation.y = j * 1.257;
  }
  bake(base);
  const chests = treasures.map(([x, z]) => {
    const o = group(land, x, 0, z);
    box(o, 0x964327, 0, 0.42, 0, 1.66, 0.79, 1.08);
    box(o, 0xffb429, 0, 0.82, 0, 1.72, 0.13, 1.1);
    for (let j = 0; j < 8; j++)
      rock(
        o,
        0xffd841,
        0.65 * Math.sin(4 * j),
        0.94,
        0.4 * Math.cos(j),
        0.23,
        0.2,
        0.2,
      );
    bake(o);
    const lid = group(o, 0, 0.88, -0.54);
    box(lid, 0x8e3828, 0, 0.22, 0.54, 1.67, 0.46, 1.08);
    for (const s of [-1, 0, 1])
      box(lid, 0xffc744, s * 0.63, 0.24, 0.54, 0.17, 0.53, 1.15);
    bake(lid);
    return lid;
  });
  const ferry = boat(land, 0, 25);
  return {
    land,
    ferry,
    chests,
    update(time) {
      skiff.position.y = 0.03 + 0.09 * Math.sin(2 * time);
      skiff.rotation.z = 0.056 * Math.sin(time * 2.7);
      ferry.position.y = skiff.position.y;
      ferry.rotation.z = skiff.rotation.z;
    },
  };
}
