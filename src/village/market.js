import {
  ExtrudeGeometry,
  IcosahedronGeometry,
  OctahedronGeometry,
  Shape,
} from "three";
import { box, cone, piece } from "../model.js";

const oak = 0xb96734,
  walnut = 0x683525,
  honey = 0xe69c50,
  brass = 0xffbe48,
  iron = 0x313448,
  linen = 0xffefbb;
const sides = [-1, 1];
const bud = new IcosahedronGeometry(1);
const leaf = new OctahedronGeometry(1);

// Cut all nine bands from the same two patterns. The folded cross section
// includes an underside so a low camera can see into the stall.
const stripe = 3.45 / 9;
function pattern(points, depth) {
  const shape = new Shape();
  shape.moveTo(...points[0]);
  for (const point of points.slice(1)) shape.lineTo(...point);
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}
const slope = [
  [0, 2.96],
  [0.36, 3.06],
  [0.68, 3.24],
  [0.95, 3.51],
  [1.22, 3.24],
  [1.54, 3.06],
  [1.9, 2.96],
];
const canvas = pattern(
  [
    ...slope,
    ...slope
      .slice()
      .reverse()
      .map(([x, y]) => [x, y - 0.064]),
  ],
  stripe,
).rotateY(Math.PI / 2);
const scallop = pattern(
  [
    [-0.5, 0],
    [-0.5, -0.155],
    [-0.36, -0.25],
    [-0.17, -0.288],
    [0.17, -0.288],
    [0.36, -0.25],
    [0.5, -0.155],
    [0.5, 0],
  ],
  0.045,
);

function canopy(o, color) {
  for (let i = -4; i <= 4; i++) {
    const c = i % 2 ? linen : color;
    piece(o, canvas, c, (i - 0.5) * stripe, 0, 0);
    for (const z of [-1.9, -0.045])
      piece(o, scallop, c, i * stripe, 2.947, z, stripe, 1, 1);
  }
  // Peaked end frames, ridge pole and gold finials.
  box(o, walnut, 0, 3.465, -0.95, 3.44, 0.118, 0.158);
  for (const side of sides) {
    const x = side * 1.54;
    cone(o, honey, x, 3.48, -0.95, 0.066, 0.37, 1, 6);
    piece(o, leaf, brass, x, 3.664, -0.95, 0.102, 0.152, 0.102);
    box(o, oak, x, 3.1, -0.95, 0.12, 0.67, 0.126);
    for (const end of sides)
      box(
        o,
        walnut,
        x,
        3.086,
        -0.95 + end * 0.402,
        0.117,
        0.101,
        0.97,
      ).rotation.x = end * 0.545;
  }
}

function counter(o, color) {
  for (const side of sides) {
    const x = side * 1.54;
    for (const z of [-0.18, -1.71]) {
      box(o, walnut, x, 1.287, z, 0.164, 3.274, 0.164);
      box(o, iron, x, 0.033, z, 0.196, 0.38, 0.196);
      for (const y of [0.24, 2.38, 2.77])
        box(o, honey, x, y, z, 0.19, 0.08, 0.19);
      box(o, oak, x - side * 0.23, 2.61, z, 0.106, 0.684, 0.118).rotation.z =
        side * 0.77;
    }
    box(o, oak, x, 0.435, -0.95, 0.11, 0.72, 1.46);
    box(o, honey, x, 0.82, -0.95, 0.149, 0.1, 1.46);
    box(o, walnut, 0, 2.867, -0.95 + side * 0.765, 3.29, 0.134, 0.13);
  }
  box(o, walnut, 0, 0.46, -0.95, 3.05, 0.76, 1.41);
  for (let i = -5; i <= 5; i++)
    box(
      o,
      i % 2 ? oak : 0x9d5129,
      i * 0.266,
      0.47,
      -0.239,
      0.258,
      0.715,
      0.108,
    );
  box(o, honey, 0, 0.883, -0.95, 3.19, 0.118, 1.76);
  box(o, oak, 0, 1.132, -1.507, 2.94, 0.397, 0.526);
  box(o, honey, 0, 1.353, -1.507, 2.95, 0.084, 0.558);

  // Fold a matching cloth over the middle of the counter.
  box(o, color, 0, 0.59, -0.063, 0.76, 0.67, 0.04);
  box(o, color, 0, 0.901, -0.301, 0.76, 0.117, 0.516);
  for (const side of sides)
    box(o, linen, 0.303 * side, 0.59, -0.04, 0.041, 0.67, 0.018);
  for (const [size, z, c] of [
    [0.286, -0.038, brass],
    [0.16, -0.023, walnut],
  ])
    box(o, c, 0, 0.566, z, size, size, 0.022).rotation.z = Math.PI / 4;
}

function crate(o, x) {
  // Slope the fruit trays so the rear rows are visible over the first.
  box(o, walnut, x, x ? 1.091 : 1.017, -0.628, 0.89, 0.153, 0.845).rotation.x =
    x ? 0.242 : 0;
  for (const side of sides) {
    box(o, oak, x + side * 0.443, 1.079, -0.642, 0.062, 0.269, 0.938);
    for (let i = 0; i < 2; i++)
      box(
        o,
        i ? honey : oak,
        x,
        1.006 + i * 0.129,
        -0.642 + side * 0.456,
        0.907,
        0.111,
        0.059,
      );
    box(o, walnut, x + side * 0.403, 1.083, -0.143, 0.079, 0.269, 0.071);
  }
}

function produce(o) {
  for (const x of [-0.964, 0, 0.964]) crate(o, x);
  for (const side of sides) {
    const colors =
      side < 0
        ? [0xd62623, 0xf54226, 0xb51833]
        : [0xffb21b, 0xffda3f, 0xf2931e];
    for (let row = 0; row < 3; row++) {
      for (let j = -1; j <= 1; j++) {
        const x = side * 0.964 + j * 0.267 + 0.022 * Math.sin(j + row),
          y = 1.231 + row * 0.065,
          z = -0.335 - 0.264 * row;
        piece(
          o,
          bud,
          colors[(j + 1 + row) % 3],
          x,
          y,
          z,
          0.16,
          0.154,
          0.158,
        ).rotation.y = j + row;
        box(o, walnut, x, y + 0.15, z, 0.027, 0.084, 0.027);
        piece(
          o,
          leaf,
          0x659c24,
          x + 0.06 * side,
          y + 0.18,
          z,
          0.107,
          0.047,
          0.063,
        ).rotation.z = side * 0.45;
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.116,
      z = -0.599 - 0.16 * (i % 2),
      y = 1.228 + 0.147 * (i % 2);
    cone(
      o,
      i % 2 ? 0xff8126 : 0xfc5617,
      x,
      y,
      z,
      0.027,
      0.579,
      3.5,
      6,
    ).rotation.x = -0.966;
    for (const side of sides)
      piece(
        o,
        leaf,
        side < 0 ? 0x49761b : 0x85be30,
        x + side * 0.044,
        y + 0.236,
        z - 0.316,
        0.059,
        0.177,
        0.078,
      ).rotation.set(-0.55, 0, -side * 0.371);
  }
  // Terracotta honey jars with tied linen covers on the raised shelf.
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.538,
      h = i % 2 ? 0.38 : 0.513;
    piece(
      o,
      bud,
      i % 2 ? 0xa74221 : 0xe3751f,
      x,
      1.39 + h * 0.419,
      -1.506,
      0.259,
      h * 0.55,
      0.242,
    );
    cone(o, linen, x, 1.389 + h * 0.887, -1.506, 0.211, 0.161, 0.68, 8);
    cone(o, walnut, x, 1.413 + h * 0.887, -1.506, 0.176, 0.035, 1, 8);
  }
}

function bouquet(o, x, y, z, pot, petal) {
  cone(o, pot, x, y + 0.192, z, 0.231, 0.386, 1.31, 8);
  cone(o, honey, x, y + 0.352, z, 0.328, 0.092, 1, 8);
  cone(o, walnut, x, y + 0.398, z, 0.279, 0.013, 1, 8);
  // A fan of flowers, with the two taller ones behind the front row.
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 0.136,
      top = y + 0.912 - 0.067 * Math.abs(i) + (i % 2 ? 0.084 : -0.085),
      w = z + (i % 2 ? -0.065 : 0.096);
    const rise = top - y - 0.36,
      spread = i * 0.076;
    box(
      o,
      0x387044,
      u - spread * 0.5,
      top - rise * 0.5,
      w,
      0.035,
      Math.hypot(rise, spread),
      0.035,
    ).rotation.z = -Math.atan2(spread, rise);
    piece(
      o,
      leaf,
      i % 2 ? 0x8cbb33 : 0x3d9034,
      x + i * 0.129,
      y + 0.547,
      w + 0.038,
      0.132,
      0.239,
      0.128,
    ).rotation.z = -i * 0.59;
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI * 0.4 + i * 0.87;
      piece(
        o,
        leaf,
        petal,
        u + 0.092 * Math.sin(a),
        top + 0.092 * Math.cos(a),
        w,
        0.09,
        0.113,
        0.075,
      ).rotation.z = -a;
    }
    piece(
      o,
      leaf,
      0xffaf12,
      u,
      top,
      w + 0.055,
      0.092,
      0.092,
      0.072,
    ).rotation.z = i * 0.41;
  }
}

// The placement origin is the front edge of the stall, facing local +Z.
// Leave all parts on the caller's joint to share one static draw.
export function makeStall(parent, flowers = false) {
  const color = flowers ? 0xc32662 : 0x208752;
  canopy(parent, color);
  counter(parent, color);
  if (!flowers) return produce(parent);
  for (const side of sides) {
    bouquet(
      parent,
      side * 0.669,
      1.395,
      -1.509,
      0x396b9a,
      side < 0 ? 0xf25384 : 0xfff7ed,
    );
    bouquet(
      parent,
      side * 0.964,
      0.942,
      -0.606,
      0xb54d31,
      side < 0 ? 0xffdd28 : 0xec284b,
    );
  }
  bouquet(parent, 0, 0.942, -0.606, 0x237e7e, 0xab83f8);
}

export function makeLamp(parent) {
  // The honey glass and brass trim share the existing daylight material.
  // No point light or extra shadow pass is needed per lantern.
  const o = parent;
  cone(o, 0x847168, 0, -0.04, 0, 0.321, 0.55, 0.83, 8);
  cone(o, 0xdfb487, 0, 0.266, 0, 0.303, 0.092, 0.86, 8);
  cone(o, walnut, 0, 1.407, 0, 0.179, 2.22, 0.668, 8);
  for (const [y, r, h, c] of [
    [0.398, 0.206, 0.182, iron],
    [0.493, 0.201, 0.044, brass],
    [2.252, 0.157, 0.099, brass],
    [2.356, 0.202, 0.146, iron],
    [2.533, 0.316, 0.067, brass],
    [3.165, 0.41, 0.083, iron],
    [3.229, 0.436, 0.049, brass],
  ])
    cone(o, c, 0, y, 0, r, h, 1, 8);
  cone(o, iron, 0, 2.465, 0, 0.178, 0.094, 1.72, 8);
  cone(o, 0xffdf72, 0, 2.848, 0, 0.279, 0.577, 1.312, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    box(
      o,
      iron,
      Math.sin(a) * 0.321,
      2.848,
      Math.cos(a) * 0.321,
      0.048,
      0.607,
      0.046,
    ).rotation.set(0.146, a, 0, "YXZ");
  }
  cone(o, 0x1c505b, 0, 3.394, 0, 0.466, 0.288, 0.184, 8);
  piece(o, leaf, brass, 0, 3.578, 0, 0.095, 0.156, 0.095);
}
