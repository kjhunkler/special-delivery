import * as T from "three";
import { box, cone, form, piece, rock } from "../model.js";

const cream = 0xffe9c3,
  sandstone = 0xd8b492,
  shade = 0x9b7669,
  enamel = 0x12617b,
  gold = 0xffaf24,
  honey = 0xffda69,
  water = 0x28c3d8,
  foam = 0xb0fff7;

const jewel = new T.OctahedronGeometry(1);
const tau = Math.PI * 2;

// Separate wedge stones keep the joints visible on both sides of a rim.
function coping(o, y, inner, outer, height, count) {
  const a = Math.PI / count - 0.007;
  const shape = new T.Shape(
    [
      [inner, -1],
      [outer, -1],
      [outer, 1],
      [inner, 1],
    ].map(
      ([r, sign]) => new T.Vector2(sign * r * Math.sin(a), r * Math.cos(a)),
    ),
  );
  const block = new T.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
  }).rotateX(-Math.PI / 2);
  for (let i = 0; i < count; i++)
    piece(o, block, i % 3 === 1 ? 0xf6d2a0 : cream, 0, y, 0).rotation.y =
      (i * tau) / count;
}

function waterJets(o) {
  // A shallow launch and the same gravity along each parabolic stream.
  const path = new T.CatmullRomCurve3(
    Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      return new T.Vector3(0, 2.16 + 0.92 * t - 2.47 * t * t, 0.81 + 0.78 * t);
    }),
  );
  const stream = new T.TubeGeometry(path, 12, 0.055, 6, false);
  const ring = new T.TorusGeometry(0.236, 0.025, 4, 12).rotateX(-Math.PI / 2);
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6;
    const x = Math.sin(a),
      z = Math.cos(a);
    piece(o, stream, 0x65eeff).rotation.y = a;
    piece(o, ring, foam, x * 1.59, 0.631, z * 1.59);
    for (let j = 0; j < 5; j++) {
      const b = a + (j * tau) / 5;
      const splash = piece(o, jewel, j % 2 ? water : foam);
      splash.position.set(
        x * 1.59 + 0.11 * Math.sin(b),
        0.711 + (j % 2) * 0.067,
        z * 1.59 + 0.11 * Math.cos(b),
      );
      splash.scale.set(0.068, 0.114 + (j % 2) * 0.088, 0.068);
      splash.rotation.set(0.48, b, 0, "YXZ");
    }
    for (const [r, h] of [
      [1.18, 2.19],
      [1.46, 1.39],
      [1.68, 0.972],
    ])
      piece(
        o,
        jewel,
        foam,
        x * r + 0.068 * z,
        h,
        z * r - 0.068 * x,
        0.043,
        0.08,
        0.043,
      );
  }
}

// The blue crystal and gold setting echo the heraldic diamonds at the keep.
export function makeFountain(o) {
  cone(o, shade, 0, 0.068, 0, 2.237, 0.218, 0.973, 24);
  cone(o, sandstone, 0, 0.379, 0, 2.07, 0.438, 1.012, 24);
  cone(o, enamel, 0, 0.404, 0, 2.088, 0.196, 1.006, 24);
  for (const y of [0.286, 0.516]) cone(o, cream, 0, y, 0, 2.121, 0.052, 1, 24);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    box(
      o,
      gold,
      2.09 * Math.sin(a),
      0.4,
      2.09 * Math.cos(a),
      0.162,
      0.162,
      0.058,
    ).rotation.set(0, a, Math.PI / 4, "YXZ");
  }
  coping(o, 0.58, 1.91, 2.19, 0.162, 24);
  cone(o, water, 0, 0.609, 0, 1.98, 0.052, 1, 24);
  cone(o, 0x1698c0, 0, 0.64, 0, 0.909, 0.02, 1, 16);
  cone(o, enamel, 0, 0.735, 0, 0.662, 0.228, 0.7, 12);
  form(
    o,
    cream,
    [
      [0.787, 0.522],
      [0.971, 0.366],
      [1.461, 0.271],
      [1.68, 0.36],
      [1.844, 0.653],
      [1.943, 0.844],
    ],
    12,
  );
  for (const [y, r] of [
    [0.886, 0.47],
    [1.492, 0.319],
    [1.704, 0.456],
    [1.937, 0.871],
  ])
    cone(o, gold, 0, y, 0, r, 0.069, 1, 12);
  cone(o, enamel, 0, 2.002, 0, 0.847, 0.11, 1.08, 12);
  coping(o, 2.049, 0.791, 0.953, 0.091, 12);
  cone(o, 0x45e3ed, 0, 2.091, 0, 0.834, 0.068, 1, 24);
  waterJets(o);

  cone(o, gold, 0, 2.38, 0, 0.312, 0.496, 0.58, 10);
  cone(o, honey, 0, 2.651, 0, 0.23, 0.24, 1.67, 10);
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    piece(
      o,
      jewel,
      i % 2 ? honey : gold,
      0.356 * Math.sin(a),
      2.861,
      0.356 * Math.cos(a),
      0.145,
      0.333,
      0.118,
    ).rotation.set(0.36, a, 0, "YXZ");
  }
  cone(o, 0x097cac, 0, 2.994, 0, 0.097, 0.464, 3.88, 8);
  cone(o, 0x19e3e5, 0, 3.524, 0, 0.377, 0.599, 0, 8);
}

const foliage = [
  [0x26643c, 0x418635, 0x76ad32, 0xa7cd3b],
  [0xa73652, 0xe5617d, 0xff99a7, 0xffd1c1],
  [0x9d4521, 0xe7721b, 0xffa91c, 0xffd649],
];

function branch(o, start, end, r) {
  const axis = new T.Vector3().subVectors(end, start);
  const mid = new T.Vector3().lerpVectors(start, end, 0.5);
  const limb = cone(
    o,
    0x76402d,
    mid.x,
    mid.y,
    mid.z,
    r,
    axis.length() + 0.082,
    0.638,
    7,
  );
  limb.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
}

export function makeTree(o, variant = 0) {
  const colors = foliage[variant];
  const h = [6.405, 5.69, 6.94][variant];
  // Planter, dark soil and a wreath of alternating leaves and blossoms.
  cone(o, shade, 0, -0.124, 0, 1.037, 0.894, 1.038, 12);
  coping(o, 0.313, 0.911, 1.141, 0.125, 12);
  cone(o, 0x437834, 0, 0.355, 0, 0.941, 0.073, 1, 12);
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14;
    const x = 0.675 * Math.sin(a),
      z = 0.675 * Math.cos(a);
    piece(
      o,
      jewel,
      i % 2 ? 0x579833 : 0x8fb536,
      x,
      0.479,
      z,
      0.266,
      0.21,
      0.306,
    ).rotation.y = a;
    if (i % 2 === 0)
      piece(
        o,
        jewel,
        variant === 1 ? colors[3] : i % 3 ? 0xffb813 : 0xfff0df,
        x,
        0.682,
        z,
        0.119,
        0.102,
        0.117,
      );
  }
  const fork = new T.Vector3(0.108, 1.973, 0.071);
  branch(o, new T.Vector3(-0.081, 0.35, 0), fork, 0.327);
  branch(o, fork, new T.Vector3(-0.235, 4.324, -0.078), 0.218);
  for (let i = 0; i < 4; i++) {
    const a = (tau * i) / 4 + variant * 0.863;
    branch(
      o,
      fork,
      new T.Vector3(
        1.119 * Math.sin(a),
        3.422 + 0.267 * Math.sin(3 * a),
        1.119 * Math.cos(a),
      ),
      0.157,
    );
  }
  // Three overlapping layers with offset centres and wider lower boughs.
  for (let j = 0; j < 3; j++) {
    const count = [6, 5, 3][j];
    const t = j / 2;
    const y = 3.49 + t * (h - 4.4);
    const spread = (1.222 - 0.774 * t) * (variant === 2 ? 0.885 : 1);
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count + 1.312 * j + variant;
      const r = spread * (0.945 + 0.055 * Math.sin(i * 5 + j));
      const w = 1.077 - t * 0.202;
      const height = 0.772 + t * (h - 5.61) * 0.26;
      rock(
        o,
        colors[j + (i % 2)],
        r * Math.sin(a),
        y + 0.139 * Math.cos(i * 1.991),
        r * Math.cos(a),
        w,
        height,
        w * 0.977,
      ).rotation.y = a + 0.38;
    }
  }
}

export function makeBench(o) {
  const iron = 0x293743,
    oak = 0xaa5531;
  for (const side of [-1, 1]) {
    const x = side * 1.021;
    for (const z of [-0.271, 0.264]) {
      box(o, iron, x, 0.304, z, 0.111, 0.61, 0.119);
      box(o, iron, x, 0.063, z, 0.187, 0.127, 0.192);
      box(o, gold, x, 0.16, z, 0.12, 0.057, 0.132);
    }
    box(o, iron, x, 0.531, 0, 0.143, 0.126, 0.785);
    box(o, iron, x, 0.917, -0.277, 0.119, 0.941, 0.094).rotation.x = -0.095;
    box(o, iron, x, 0.742, 0.231, 0.114, 0.376, 0.091);
    box(o, oak, x, 0.972, -0.027, 0.178, 0.09, 0.662);
    piece(o, jewel, honey, x, 1.411, -0.318, 0.116, 0.13, 0.079);
    for (const y of [0.847, 1.142]) {
      const z = -0.152 - 0.095 * (y - 0.87);
      piece(o, jewel, gold, x, y, z, 0.049, 0.049, 0.034);
    }
  }
  for (let i = 0; i < 3; i++)
    box(
      o,
      i === 1 ? oak : 0xc87239,
      0,
      0.633,
      0.25 - i * 0.235,
      2.589,
      0.096,
      0.22,
    );
  for (const y of [0.847, 1.142])
    box(
      o,
      y === 0.847 ? oak : 0xd07636,
      0,
      y,
      -0.189 - 0.095 * (y - 0.87),
      2.589,
      0.256,
      0.088,
    ).rotation.x = -0.095;
}
