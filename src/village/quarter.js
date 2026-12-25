import * as T from "three";
import { box, cone, rock, bake, group, piece } from "../model.js";
import { beam, disc, panel, planter } from "./details.js";
import { doors } from "./doors.js";
import { ground } from "../terrain.js";
const brass = 0xffbf47,
  cream = 0xffe7af,
  wood = 0x67372e,
  ink = 0x313150,
  teal = 0x128586;
const sides = [-1, 1];
const star = new T.OctahedronGeometry();
const torus = new T.TorusGeometry(1, 0.055, 5, 24);
function ring(o, c, x, y, z, r) {
  return piece(o, torus, c, x, y, z, r, r, r);
}
export function blossom(o, x, y, z, r, c) {
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3;
    piece(
      o,
      star,
      c,
      x + r * 0.63 * Math.sin(a),
      y + r * 0.63 * Math.cos(a),
      z,
      r * 0.39,
      r * 0.62,
      r * 0.34,
    ).rotation.z = -a;
  }
  rock(o, brass, x, y, z + 0.05, r * 0.43, r * 0.43, r * 0.24);
}
export function anvil(o, x, y, z, s) {
  const base = group(o, x, y, z);
  base.scale.setScalar(s);
  panel(
    base,
    0x40475a,
    [
      [-1, 0.95],
      [0.87, 0.95],
      [0.87, 0.62],
      [0.42, 0.62],
      [0.23, 0.22],
      [0.63, 0],
      [-0.76, 0],
      [-0.35, 0.26],
      [-0.5, 0.58],
      [-1.43, 0.8],
    ],
    -0.29,
    0.58,
  );
  box(base, 0x93a6af, -0.05, 0.95, 0, 1.95, 0.1, 0.65);
  box(base, ink, 0, 0.08, 0, 1.55, 0.16, 0.8);
  // Fold the parts into their parent's static mesh.
  base.updateMatrix();
  for (const part of [...base.children]) {
    part.applyMatrix4(base.matrix);
    o.add(part);
  }
  o.remove(base);
}
export function makeGuild(o, kind) {
  const forge = kind === "forge",
    garden = kind === "garden";
  const trim = forge ? 0xac4031 : garden ? teal : 0x48458c;
  box(
    o,
    forge ? 0xca8262 : garden ? 0xa5e3c6 : 0xffddaa,
    0,
    2,
    -2.52,
    6.22,
    4.3,
    5.05,
  );
  for (const y of [0.25, 3.75, 4.11])
    box(o, y === 3.75 ? brass : wood, 0, y, -2.5, 6.42, 0.23, 5.3);
  for (const s of sides) {
    box(o, trim, s * 2.92, 2, 0, 0.3, 4, 0.37);
    for (const u of [1.49, 2.21]) {
      box(o, wood, s * u, 1.93, 0.05, 0.76, 2.12, 0.14);
      box(
        o,
        garden ? 0x49b6b8 : 0xffb351,
        s * u,
        1.93,
        0.145,
        0.57,
        1.91,
        0.08,
      );
      for (const y of [1.65, 2.38])
        box(o, wood, s * u, y, 0.2, 0.64, 0.07, 0.1);
    }
    for (let j = 0; j < 4; j++) {
      const z = -0.72 - j * 1.2;
      box(o, wood, s * 3.12, 2, z, 0.1, 2.89, 1.07);
      box(o, garden ? 0x55bbbb : 0xffb342, s * 3.18, 2, z, 0.04, 2.6, 0.88);
      box(o, wood, s * 3.22, 2, z, 0.06, 0.09, 0.94);
    }
    if (garden) planter(o, s * 1.91, 0.81, 0.18, 1.6);
  }
  for (const [r, c, z] of [
    [1.13, wood, 0.14],
    [0.91, trim, 0.23],
  ]) {
    box(o, c, 0, 1, z, r * 2, 2, 0.14);
    disc(o, c, 0, 2, z, r, 0.14);
  }
  for (let i = -3; i <= 3; i++)
    box(o, wood, i * 0.24, 1.23, 0.31, 0.024, 2.27, 0.04);
  for (const y of [0.5, 1.96]) box(o, brass, 0, y, 0.32, 1.86, 0.085, 0.04);
  disc(o, brass, 0.56, 1.13, 0.36, 0.104, 0.07);
  if (forge) {
    panel(
      o,
      0xeeb976,
      [
        [-3.08, 4.1],
        [0, 6.04],
        [3.08, 4.1],
      ],
      -5,
      5.04,
    );
    for (const s of sides) {
      beam(o, trim, s * 3.43, 4.04, 0, 6.32, -2.5, 0.34, 5.92);
      beam(o, wood, s * 3.43, 4.04, 0, 6.32, 0.49, 0.24, 0.13);
      for (let i = 0; i < 4; i++)
        box(
          o,
          0x7e3840,
          s * (0.51 + i * 0.78),
          6.16 - i * 0.52,
          -2.48,
          0.16,
          0.17,
          5.79,
        );
      box(o, 0x914139, s * 2.13, 5.62, -3, 1.05, 4.45, 0.99);
      for (let i = 0; i < 5; i++)
        box(
          o,
          i % 2 ? cream : ink,
          s * 2.13,
          6.52 + i * 0.33,
          -3,
          1.2,
          0.22,
          1.12,
        );
    }
    disc(o, brass, 0, 4.39, 0.46, 1.1, 0.19);
    disc(o, 0xfe8045, 0, 4.39, 0.58, 0.96, 0.13);
    anvil(o, 0.11, 4.05, 0.68, 0.71);
  } else {
    const roof = garden ? 0x54bfc3 : 0x36386f;
    for (let i = 0; i < 4; i++)
      cone(
        o,
        i % 2 ? trim : roof,
        0,
        4.35 + 0.47 * i,
        -2.5,
        3.52 - 0.48 * i,
        0.56,
        0.83,
        12,
      );
    const h = garden ? 6.25 : 8.12;
    if (!garden) {
      cone(o, 0xf7be81, 0, 6.77, -2.5, 1.86, 2.55, 1, 12);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        box(
          o,
          trim,
          1.8 * Math.sin(a),
          6.8,
          -2.5 + 1.8 * Math.cos(a),
          0.48,
          1.85,
          0.12,
        ).rotation.y = a;
      }
    }
    cone(o, brass, 0, h, -2.5, 2.15, 0.26, 1, 16);
    for (let i = 0; i < 5; i++) {
      const r = 2.14 * Math.cos((i * Math.PI) / 10);
      cone(
        o,
        i % 2 ? trim : roof,
        0,
        h + 0.31 + i * 0.32,
        -2.5,
        r,
        0.37,
        (Math.cos(((i + 1) * Math.PI) / 10) * 2.14) / r,
        16,
      );
    }
    if (garden) {
      for (let i = -2; i <= 2; i++)
        blossom(o, i * 1.15, 3.81, 0.32, 0.68, i % 2 ? 0xe34874 : cream);
      blossom(o, 0, h + 2, -2.5, 1.16, 0xff8ea0);
    } else {
      ring(o, brass, 0, h + 2.56, -2.5, 1.14);
      ring(o, brass, 0, h + 2.56, -2.5, 1.14).rotation.y = 1.45;
      rock(o, 0xffea70, 0, h + 2.56, -2.5, 0.67, 0.67, 0.67);
      for (let i = -2; i <= 2; i++)
        piece(o, star, brass, i * 1.02, 3.74, 0.39, 0.25, i ? 0.4 : 0.69, 0.23);
    }
  }
}
// Strings hung on the two market stalls and across the little squares.
function flags(o, x, z, span, y, drop, colors, yaw = 0) {
  const count = Math.round(span / 1.08),
    c = Math.cos(yaw),
    s = Math.sin(yaw);
  const point = (i) => [
    span * (i / count - 0.5),
    y - drop * Math.sin((Math.PI * i) / count),
  ];
  for (let i = 0; i < count; i++) {
    const [a, b] = point(i),
      [d, e] = point(i + 1),
      u = (a + d) / 2;
    const k = group(o, x + c * u, 0, z - s * u);
    k.rotation.y = yaw;
    beam(k, wood, a - u, b, d - u, e, 0, 0.044);
    panel(
      k,
      colors[i % colors.length],
      [
        [a - u + 0.085, b],
        [d - u - 0.085, e],
        [0, (b + e) / 2 - 0.74],
      ],
      0,
      0.04,
    );
    piece(k, star, cream, 0, (b + e) / 2 - 0.23, 0.06, 0.077, 0.12, 0.034);
    k.updateMatrix();
    for (const part of [...k.children]) {
      part.applyMatrix4(k.matrix);
      o.add(part);
    }
    o.remove(k);
  }
}
export function makeFestival(parent) {
  const flagsByStreet = [];
  for (const [x, z, w, y, drop, colors, angle] of [
    [0, -9.52, 21.8, 6.48, 0.89, [0xcc374e, brass, teal, cream], 0],
    [0, 5.1, 12.38, 4.58, 0.71, [0xb9355b, cream, 0xff9333], 0],
    [0, 21.87, 12.1, 4.35, 0.67, [0x3862ab, brass, 0xb64782], 0],
    [-14.47, 13.3, 8.1, 4.07, 0.63, [0x6552a4, cream, brass], 0],
    [14.47, 13.3, 8.1, 4.07, 0.63, [teal, cream, 0xe44851], 0],
  ]) {
    const batch = group(parent);
    flags(batch, x, z, w, y, drop, colors, angle);
    if (z < 0)
      for (const side of sides) {
        const at = x + (side * w) / 2;
        box(batch, wood, at, y / 2, z, 0.095, y, 0.095);
        cone(batch, brass, at, y + 0.18, z, 0.14, 0.42, 0, 6);
      }
    bake(batch, { cast: false });
    flagsByStreet.push({ batch, x, z, w });
  }
  const marks = group(parent);
  for (const d of doors) {
    const x = d.x + d.sin * 1.48,
      z = d.z + d.cos * 1.48;
    for (const [r, c, h] of [
      [0.95, 0x82452d, 0.02],
      [0.86, brass, 0.03],
      [0.76, teal, 0.04],
    ]) {
      cone(marks, c, x, ground(x, z) + h, z, r, 0.016, 1, 12);
    }
    for (const s of sides) {
      const u = s * 0.18;
      box(
        marks,
        cream,
        x + d.cos * u,
        ground(x, z) + 0.06,
        z - d.sin * u,
        0.53,
        0.02,
        0.14,
      ).rotation.y = d.yaw - s * 0.74;
    }
  }
  bake(marks, { cast: false });
  return (p, camera) => {
    marks.visible = Math.abs(p.x) < 50 && Math.abs(p.z) < 51;
    for (const { x, z, batch, w } of flagsByStreet) {
      const c = camera.position;
      batch.visible =
        Math.hypot(p.x - x, p.z - z) < 40 &&
        !(
          Math.abs(c.x - x) < w / 2 + 3 &&
          (Math.abs(c.z - z) < 4.6 || (c.z - z) * (p.z - z) < 0)
        );
    }
  };
}
export function specialSite(site) {
  return doors.find((d) => d.site === site && site.kind === "home")?.id;
}

// A wishing well by the forest gate, roofed in overlapping teal shingles.
export function makeWell(o) {
  for (const [y, r, h, c] of [
    [0.09, 1.35, 0.18, wood],
    [0.45, 1.17, 0.6, 0xab7865],
    [0.76, 1.29, 0.14, cream],
    [0.84, 1.111, 0.03, 0x39d6da],
  ])
    cone(o, c, 0, y, 0, r, h, 1, 16);
  for (const s of sides) {
    box(o, wood, s * 0.96, 1.72, 0, 0.17, 2.76, 0.18);
    box(o, brass, s * 0.96, 2.52, 0, 0.22, 0.24, 0.24);
    beam(o, wood, s * 0.97, 2.06, s * 0.38, 2.86, 0, 0.14);
  }
  cone(o, wood, 0, 2.09, 0, 0.09, 2.49, 1, 10).rotation.z = Math.PI / 2;
  box(o, cream, 0, 1.85, 0, 0.054, 0.56, 0.054);
  cone(o, 0xd67a37, 0, 1.41, 0, 0.22, 0.43, 1.22, 10);
  for (const y of [1.26, 1.55]) cone(o, brass, 0, y, 0, 0.27, 0.053, 1, 10);
  for (let i = 0; i < 4; i++)
    cone(
      o,
      i % 2 ? teal : 0x26617c,
      0,
      2.97 + 0.33 * i,
      0,
      1.67 - 0.38 * i,
      0.417,
      0.62,
      8,
    );
  piece(o, star, brass, 0, 4.28, 0, 0.27, 0.6, 0.27);
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7;
    piece(
      o,
      star,
      i % 2 ? cream : brass,
      1.18 * Math.sin(a),
      0.49,
      1.18 * Math.cos(a),
      0.105,
      0.18,
      0.105,
    );
  }
}
// A gilt sheaf of wheat on a stone plinth, ringed with red poppies.
export function makeHarvest(o) {
  for (const [y, r, h, c] of [
    [0.11, 1.39, 0.21, cream],
    [0.54, 1.16, 0.74, wood],
    [0.95, 1.25, 0.12, brass],
    [1.08, 1.18, 0.16, cream],
  ])
    cone(o, c, 0, y, 0, r, h, 1, 10);
  for (let i = -2; i <= 2; i++) {
    const u = i * 0.46;
    beam(o, brass, -u * 0.36, 1.11, u, 2.82, 0, 0.119);
    for (let j = 0; j < 6; j++) {
      const side = j % 2 ? 1 : -1;
      piece(
        o,
        star,
        i % 2 ? 0xf8aa20 : 0xffdd52,
        u + side * 0.12,
        2.59 + j * 0.163 - 0.13 * Math.abs(i),
        0,
        0.131,
        0.23,
        0.15,
      ).rotation.z = -side * 0.59;
    }
  }
  cone(o, 0xe84635, 0, 1.83, 0, 0.49, 0.23, 1, 10);
  for (let j = 0; j < 10; j++) {
    const a = (j * Math.PI) / 5;
    rock(
      o,
      0x518a35,
      Math.sin(a) * 0.88,
      1.19,
      Math.cos(a) * 0.88,
      0.35,
      0.27,
      0.31,
    );
    rock(
      o,
      0xe8373e,
      Math.sin(a) * 0.88,
      1.39,
      Math.cos(a) * 0.88,
      0.18,
      0.18,
      0.18,
    );
  }
}
