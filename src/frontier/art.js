import * as T from "three";
import { group, box, cone, rock, piece, bake } from "../model.js";
import { ground } from "../terrain.js";
import { center, pads } from "./map.js";

const gem = new T.OctahedronGeometry(),
  gold = 0xffcd52,
  basalt = 0x4d425b;
const ring = new T.TorusGeometry(0.53, 0.11, 8, 24);
export function bridge(scene, g) {
  const o = group(scene, g.x, ground(g.x, g.z), g.z);
  o.rotation.y = Math.atan2(g.sin, g.cos);
  for (let i = 0; i < 18; i++)
    box(o, i % 2 ? 0xb06b43 : 0xc6834b, 0, -0.06, 3 + i * 0.52, 4.6, 0.24, 0.5);
  for (const s of [-1, 1]) {
    box(o, g.tunnel ? basalt : 0x723f28, s * 2.25, 0.78, 7.4, 0.18, 0.21, 9.6);
    for (let i = 0; i < 5; i++) {
      const z = 3 + i * 2;
      box(o, basalt, s * 2.25, 0.34, z, 0.46, 1.9, 0.46);
      piece(o, gem, g.color, s * 2.25, 1.56, z, 0.28, 0.48, 0.28);
      if (g.tunnel && i > 0) {
        rock(o, basalt, s * 3.35, 1.7, z, 1.24, 3.3, 1.63);
        rock(o, 0x776680, s * 1.46, 4.45, z, 2.28, 1.21, 1.58);
      }
    }
    for (let i = 0; i < 3; i++)
      box(o, gold, 0.45 * s, 0.08, 2.7 + i * 1.8, 1.14, 0.05, 0.25).rotation.y =
        0.55 * s;
  }
  box(o, basalt, 0, 3.95, 10, 5, 0.56, 0.8);
  piece(o, gem, g.color, 0, 3.78, 9.5, 0.62, 0.82, 0.34);
  for (let i = -1; i <= 1; i++)
    cone(o, gold, i * 0.62, 4.6, 10, 0.33, 1 - 0.3 * Math.abs(i));
  bake(o);
  return o;
}
export const colors = [0x57cdff, 0xffc339, 0xf25a95];
function prize(parent, g) {
  const o = group(parent);
  if (g.key === "sword") {
    box(o, gold, 0, -0.48, 0, 0.86, 0.15, 0.16);
    box(o, basalt, 0, -0.72, 0, 0.13, 0.46, 0.13);
    piece(o, gem, g.color, 0, 0.27, 0, 0.23, 1, 0.12);
    box(o, 0xffffff, 0, 0.24, 0.1, 0.05, 1.12, 0.04);
    o.rotation.z = -0.43;
  } else if (g.key === "ring") {
    piece(o, ring, gold, 0, 0, 0);
    piece(o, gem, g.color, 0, 0.62, 0, 0.32, 0.32, 0.32);
  } else if (g.key === "boots") {
    for (const s of [-1, 1]) {
      box(o, 0xb65327, 0.32 * s, 0, 0, 0.44, 0.81, 0.48);
      box(o, gold, 0.32 * s, 0.41, 0, 0.55, 0.16, 0.59);
      box(o, 0x6a3425, 0.32 * s, -0.37, 0.17, 0.5, 0.34, 0.88);
      box(o, 0xffffcb, 0.52 * s, 0.16, 0, 0.43, 0.19, 0.17).rotation.z =
        0.58 * s;
    }
  } else {
    box(o, 0x92462d, 0, -0.15, 0, 0.16, 1.79, 0.16);
    piece(o, ring, gold, 0, 0.59, 0, 0.68, 0.68, 0.68);
    piece(o, gem, g.color, 0, 0.74, 0, 0.27, 0.63, 0.25);
    o.rotation.z = 0.4;
  }
  const mesh = bake(o);
  mesh.material = new T.MeshBasicMaterial({ vertexColors: true });
  return o;
}
export function arena(scene, g) {
  const root = group(scene, center),
    land = group(root);
  cone(land, 0x685671, 0, -0.44, 0, 16.5, 0.86, 1, 64);
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16,
      x = Math.sin(a),
      z = Math.cos(a);
    box(land, g.color, 15.8 * x, 0.03, 15.8 * z, 3.1, 0.08, 0.34).rotation.y =
      a;
    if (i === 0) continue;
    const h = 2 + Math.sin(i * 11);
    rock(land, basalt, 17 * x, 0, 17 * z, 2, h, 2);
    if (g.key === "sword") cone(land, 0x18695d, 18 * x, h, 18 * z, 2, 5, 0, 7);
    else if (g.key === "boots")
      box(land, 0xad6340, 17 * x, h, 17 * z, 1.5, h, 1.5);
    else if (g.key === "ring")
      rock(land, 0x287575, 17 * x, h, 17 * z, 1.65, 0.54, 1.65);
    else piece(land, gem, 0xab3831, 17 * x, h, 17 * z, 1.3, h * 1.8, 1.3);
    piece(land, gem, g.color, 16 * x, h, 16 * z, 0.38, 0.84, 0.38);
  }
  for (const s of [-1, 1]) {
    box(land, gold, s * 2, 1.6, 14, 0.46, 3.2, 0.46);
    box(land, 0xffedaf, s * 0.52, 0.04, 13, 1.3, 0.08, 0.36).rotation.y =
      0.65 * s;
  }
  // Leave the sight line between the two return beacons open.
  for (const s of [-1, 1])
    piece(land, gem, 0xfff4ba, s * 2, 3.5, 14, 0.35, 0.64, 0.35);
  const stone = {
    sword: 0x415c77,
    boots: 0x896445,
    ring: 0x365d65,
    staff: 0x864545,
  }[g.key];
  for (const [r, y, c] of [
    [14, 0, stone],
    [10, 0.009, g.color],
    [9.82, 0.018, basalt],
    [6.7, 0.027, stone],
    [2.8, 0.035, basalt],
  ]) {
    cone(land, c, 0, y, 0, r, 0.01, 1, 48);
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    const x = Math.sin(a),
      z = Math.cos(a);
    box(
      land,
      g.color,
      11.4 * x,
      0.023,
      11.4 * z,
      0.16,
      0.03,
      i % 3 ? 1 : 2.7,
    ).rotation.y = a;
    if (i % 3 === 0)
      piece(land, gem, gold, 12.95 * x, 0.042, 12.95 * z, 0.39, 0.055, 0.39);
  }
  bake(land);
  const tiles = pads.map(([x, z], i) => {
    const pad = group(root, x, 0, z);
    cone(pad, basalt, 0, 0.05, 0, 1.72, 0.12, 1, 24);
    cone(pad, colors[i], 0, 0.13, 0, 1.51, 0.06, 1, 24);
    for (let j = 0; j <= i; j++)
      cone(pad, 0x32264a, (j - i * 0.5) * 0.69, 0.18, 0, 0.26, 0.05, 1, 12);
    const mesh = bake(pad);
    mesh.material = new T.MeshBasicMaterial({ vertexColors: true });
    return pad;
  });
  const drop = prize(root, g);
  const crown = group(root);
  for (let i = -1; i <= 1; i++)
    cone(crown, gold, i * 0.38, 0, 0, 0.25, 0.84 - 0.25 * Math.abs(i), 0, 6);
  bake(crown).material = new T.MeshBasicMaterial({ vertexColors: true });
  return { root, tiles, drop, crown };
}
