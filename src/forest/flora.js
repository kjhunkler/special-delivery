import * as T from "three";
import { box, cone, piece, rock } from "../model.js";
import { mount } from "../village/details.js";
import { leaf } from "../village/crops.js";

const pi = Math.PI,
  sides = [-1, 1];

// A colour brighter than white paint. It shines in the dim forest without
// a light source or a second material.
export const shine = (tint, power = 2.6) =>
  new T.Color(tint).multiplyScalar(power);

// A craggy trunk with flat facets, from rings of [height, radius, x, z].
export function column(profile, n = 7, twist = 0.3) {
  const at = (i, k) => {
    const [y, r, x = 0, z = 0] = profile[i];
    const a = (2 * pi * ((k % n) + i * twist)) / n,
      q = r * (1 + 0.13 * Math.sin((k % n) * 2.4 + i * 0.7));
    return [x + q * Math.sin(a), y, z + q * Math.cos(a)];
  };
  const points = [];
  for (let i = 0; i + 1 < profile.length; i++)
    for (let k = 0; k < n; k++) {
      const a = at(i, k),
        b = at(i, k + 1),
        c = at(i + 1, k),
        d = at(i + 1, k + 1);
      points.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// Foliage and pebbles with bigger facets than a rock, for large numbers.
const nugget = new T.IcosahedronGeometry(1, 0);
export const clump = (o, tint, ...dims) => piece(o, nugget, tint, ...dims);
// A tapered stick without end caps.
const stick = column(
  [
    [-0.5, 1],
    [0.5, 0.42],
  ],
  5,
  0,
);

// A root that leaves the trunk at a height and dives into the earth.
export function root(o, tint, yaw, r, height, length, w) {
  mount(o, 0, 0, 0, yaw, (f) => {
    const a = Math.atan2(length, height);
    piece(
      f,
      stick,
      tint,
      0,
      height * 0.42,
      r + length * 0.42,
      w,
      Math.hypot(height, length) * 1.1,
      w,
    ).rotation.x = pi - a;
  });
}

const bark = 0x5d4440,
  shade = 0x46373d;
const deep = 0x17494a,
  mid = 0x1f6054,
  high = 0x2f7a5c;

// Drawn at the scale where the trunk is 0.8 across the radius. The lowest
// leaves stay well above the camera.
export const giantSize = 0.8,
  giantLeaves = { low: 9.6, top: 16.5, w: 4.1 };
export function giant(o) {
  piece(
    o,
    column([
      [-0.3, 1.12],
      [0.5, 0.9],
      [2.4, 0.74, 0.06],
      [6.2, 0.62, -0.1, 0.1],
      [11, 0.44, 0.1],
      [14, 0.16],
    ]),
    bark,
  );
  for (let i = 0; i < 6; i++)
    root(o, i % 2 ? bark : shade, i * 1.05 + 0.3, 0.42, 0.85, 1.45, 0.33);
  for (let i = 0; i < 5; i++)
    mount(o, 0, 0, 0, i * 1.257 + 0.5, (f) => {
      piece(f, stick, shade, 0, 9.1 + (i % 2), 1.35, 0.2, 3.4, 0.2).rotation.x =
        0.95;
      clump(
        f,
        i % 2 ? deep : 0x1a5350,
        0,
        10.9 + (i % 2) * 0.8,
        2.5,
        2.15,
        1.35,
        2,
      ).rotation.y = i;
      // Trailing moss.
      piece(f, leaf, 0x5f9a78, 0.7, 9.7 + (i % 2) * 0.7, 3.1, 0.13, 1.35, 0.1);
    });
  for (let i = 0; i < 3; i++) {
    const a = i * 2.09;
    clump(
      o,
      i ? mid : 0x25695a,
      1.35 * Math.sin(a),
      13 + i * 0.35,
      1.35 * Math.cos(a),
      2.25,
      1.5,
      2.15,
    ).rotation.y = i * 2;
  }
  clump(o, high, 0.1, 15, 0, 1.8, 1.25, 1.7);
}

export const pineSize = 0.36,
  pineLeaves = { low: 4.7, top: 11, w: 1.7 };
export function darkPine(o) {
  piece(
    o,
    column(
      [
        [-0.2, 0.5],
        [0.7, 0.36],
        [9, 0.12],
      ],
      6,
    ),
    0x59403d,
  );
  // Short dead twigs under the needles.
  for (let i = 0; i < 2; i++)
    mount(o, 0, 0, 0, i * 2.4, (f) => {
      box(f, shade, 0, 3 + i * 0.42, 0.5, 0.06, 0.06, 0.75).rotation.x = -0.4;
    });
  for (let i = 0; i < 4; i++)
    cone(
      o,
      [0x164445, 0x1b5450, 0x246558, 0x337a60][i],
      0,
      5.7 + i * 1.5,
      0,
      2 - i * 0.4,
      2.3,
      0,
      7,
    ).rotation.y = i;
}

export const birchSize = 0.24,
  birchLeaves = { low: 5.6, top: 9.3, w: 1.5 };
export function birch(o) {
  piece(
    o,
    column(
      [
        [-0.2, 0.32],
        [0.5, 0.24],
        [3.6, 0.19, 0.14],
        [7.6, 0.08, 0.02],
      ],
      6,
    ),
    0xc9d6cf,
  );
  for (let i = 0; i < 4; i++)
    box(
      o,
      0x4b4a55,
      0.05 + 0.02 * i,
      0.8 + i * 1.05,
      0,
      0.44 - i * 0.02,
      0.1,
      0.2,
    ).rotation.y = i * 1.9;
  for (const [x, y, z, r, c] of [
    [0.7, 6.4, 0.3, 1.1, 0x4c8f6a],
    [-0.6, 6.9, -0.2, 1.2, 0x5ba173],
    [0.1, 7.3, 0.7, 1, 0x72b57b],
    [0.1, 8.2, 0, 1, 0x8cc985],
  ])
    clump(o, c, x, y, z, r, r * 0.85, r).rotation.y = x * 5;
}

export function fern(o) {
  for (let i = 0; i < 5; i++) {
    const frond = piece(
      o,
      leaf,
      [0x2f7a58, 0x3f9465, 0x55a872][i % 3],
      0.4 * Math.sin(i * 1.257),
      0.3,
      0.4 * Math.cos(i * 1.257),
      0.13,
      0.035,
      0.5,
    );
    frond.rotation.order = "YXZ";
    frond.rotation.set(-0.48 + 0.2 * (i % 2), i * 1.257, 0);
  }
}

// White, so that each cluster can take its own colour.
export function glowcaps(o) {
  for (const [x, z, h, r] of [
    [0, 0, 0.42, 0.24],
    [0.27, 0.12, 0.27, 0.16],
    [-0.2, 0.22, 0.2, 0.13],
  ]) {
    piece(o, stick, 0xdfe6e2, x, h / 2, z, 0.06, h, 0.06);
    cone(o, shine(0xffffff, 1.9), x, h + r * 0.24, z, r, r * 0.75, 0.25, 6);
  }
}

// Closes the edge of the walkable forest: a waist-high tangle with young
// firs growing out of the back. Local +Z faces away from the forest.
export const thicketFirs = [
  { x: -1.1, z: 2.6, h: 6.4, r: 1.5 },
  { x: 0.9, z: 4.9, h: 8.6, r: 1.9 },
];
export function thicket(o) {
  rock(o, 0x1f5a4d, -0.55, 0.45, 0.8, 1.15, 0.85, 0.85);
  rock(o, 0x2a6d55, 0.75, 0.38, 0.7, 1, 0.72, 0.8).rotation.y = 1;
  for (const s of sides)
    piece(o, stick, bark, s * 0.5, 0.4, 0.35, 0.09, 2.1, 0.09).rotation.z =
      s * 1.1 + 0.15;
  for (const { x, z, h, r } of thicketFirs)
    for (let j = 0; j < 2; j++)
      cone(
        o,
        j ? 0x226055 : 0x174846,
        x,
        h * (0.31 + 0.36 * j),
        z,
        r * (1 - j * 0.3),
        h * 0.64,
        0,
        6,
      ).rotation.y = j;
}

export function boulder(o, { x, z, r, yaw }) {
  mount(o, x, 0, z, yaw, (f) => {
    rock(f, 0x6f8288, 0, r * 0.42, 0, r * 1.05, r * 0.95, r);
    rock(f, 0x4d8465, 0.1 * r, r * 0.88, 0, r * 0.86, r * 0.52, r * 0.8);
    clump(f, 0x5c6d76, r * 0.75, r * 0.18, r * 0.45, r * 0.4, r * 0.4, r * 0.4);
  });
}

export function fallenLog(o, { x, z, w, yaw }) {
  mount(o, x, 0, z, yaw, (f) => {
    cone(f, 0x674a41, 0, 0.32, 0, 0.36, w * 2, 0.9, 8).rotation.z = pi / 2;
    for (const s of sides) {
      cone(f, 0xc99a66, s * w, 0.32, 0, 0.29, 0.05, 1, 8).rotation.z = pi / 2;
      cone(f, 0x8f6544, s * w, 0.32, 0, 0.15, 0.07, 1, 7).rotation.z = pi / 2;
    }
    for (let i = 0; i < 3; i++)
      rock(
        f,
        i % 2 ? 0x4d9169 : 0x3b7b5b,
        (i - 1) * w * 0.6,
        0.6,
        0.03,
        0.42,
        0.11,
        0.27,
      );
    cone(f, 0x674a41, w * 0.35, 0.66, -0.1, 0.08, 0.36, 0.7, 5).rotation.z =
      -0.5;
  });
}

export function lantern(o, x, y, z, s = 1) {
  cone(o, 0x343244, x, y + 0.27 * s, z, 0.2 * s, 0.16 * s, 0.25, 6);
  cone(o, shine(0xffb340, 2.8), x, y, z, 0.13 * s, 0.34 * s, 1, 6);
  cone(o, 0x343244, x, y - 0.2 * s, z, 0.17 * s, 0.07 * s, 1, 6);
}

// Flames stand on their own, so each frame can stretch them.
export function flame(o) {
  for (const [c, w, h, x] of [
    [0xff5a1c, 0.33, 0.62, 0],
    [0xff8a22, 0.22, 0.45, 0.17],
    [0xffb938, 0.2, 0.46, -0.08],
    [0xffef9a, 0.11, 0.29, 0.02],
  ])
    piece(
      o,
      leaf,
      shine(c, 2.4),
      x,
      h * 0.92,
      x * 0.8 + (w < 0.15 ? 0.2 : 0),
      w,
      h,
      w,
    );
}
