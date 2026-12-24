import { bake, box, cone, group, piece } from "../model.js";
import {
  beam,
  disc,
  ivy,
  letter,
  mount,
  panel,
  parcel,
  planter,
} from "./details.js";
import { MathUtils, OctahedronGeometry } from "three";

const timber = 0x683427,
  oak = 0x9c4e29,
  plaster = 0xffdc99,
  milk = 0xffedbf,
  brass = 0xffb726,
  glint = 0xffdc6b,
  ink = 0x352435,
  pine = 0x12505b,
  teal = 0x178180,
  blue = 0x106879,
  sides = [-1, 1];

function windowBay(o, flowers) {
  box(o, timber, 0, 1.73, 0.034, 1.195, 1.6, 0.136);
  box(o, ink, 0, 1.73, 0.106, 1.036, 1.46, 0.073);
  for (const s of sides) {
    for (let j = 0; j < 3; j++)
      box(
        o,
        [0xffb347, 0xffd16e, 0xffe391][j],
        s * 0.239,
        1.268 + j * 0.46,
        0.14,
        0.422,
        0.4,
        0.04,
      );
    box(o, pine, s * 0.689, 1.747, 0.1, 0.266, 1.56, 0.118);
    for (let j = 0; j < 7; j++)
      box(
        o,
        j % 3 === 1 ? blue : teal,
        s * 0.69,
        1.14 + 0.2 * j,
        0.158,
        0.213,
        0.162,
        0.063,
      ).rotation.x = -0.33;
  }
  box(o, oak, 0, 2.55, 0.1, 1.41, 0.135, 0.21);
  box(o, timber, 0, 0.936, 0.112, 1.47, 0.13, 0.27);
  if (flowers) planter(o, 0, 0.819, 0.195, 1.37);
}

// Each leaf is a rigid batch in hinge-local space. Open far enough
// that the handles fold back clear of the courier at the threshold.
function doorLeaf(o, side) {
  const leaf = group(o, side * 0.96, 0, 0.307);
  const inward = -side;
  box(leaf, pine, inward * 0.48, 1.11, -0.02, 0.958, 1.85, 0.063);
  for (let j = 0; j < 4; j++)
    box(
      leaf,
      [blue, teal, 0x157572][j % 3],
      inward * (0.13 + j * 0.231),
      1.095,
      -0.01,
      0.218,
      1.78,
      0.105,
    );
  for (const v of [0.265, 1.955]) {
    box(leaf, timber, inward * 0.48, v, 0.044, 0.95, 0.15, 0.072);
    box(leaf, oak, inward * 0.48, v, -0.065, 0.95, 0.15, 0.028);
  }
  beam(
    leaf,
    oak,
    inward * 0.07,
    0.328,
    inward * 0.89,
    1.88,
    -0.069,
    0.106,
    0.02,
  );
  box(leaf, timber, inward * 0.079, 1.035, 0.047, 0.113, 1.815, 0.063);
  for (const v of [0.536, 1.705]) {
    box(leaf, ink, inward * 0.266, v, 0.079, 0.494, 0.084, 0.062);
    disc(leaf, brass, inward * 0.477, v, 0.121, 0.058, 0.044, 8);
  }
  disc(leaf, brass, inward * 0.805, 1.01, 0.096, 0.078, 0.15, 10);
  if (side > 0) {
    box(leaf, brass, inward * 0.49, 1.41, 0.073, 0.69, 0.187, 0.083);
    box(leaf, ink, inward * 0.49, 1.411, 0.118, 0.58, 0.083, 0.019);
  }
  bake(leaf);
  return leaf;
}

function entrance(o) {
  const y = 2.04;
  disc(o, timber, 0, y, 0.079, 1.153, 0.17, 24);
  box(o, timber, 0, y / 2, 0.079, 2.304, y, 0.17);
  disc(o, ink, 0, y, 0.157, 1.024, 0.069, 24);
  box(o, ink, 0, y / 2, 0.157, 2.048, y, 0.069);
  disc(o, 0xffc453, 0, y, 0.19, 0.908, 0.067, 24);
  for (let i = -2; i <= 2; i++) {
    const a = (i * Math.PI) / 6;
    beam(
      o,
      oak,
      0,
      y,
      0.89 * Math.sin(a),
      y + 0.89 * Math.cos(a),
      0.237,
      0.048,
      0.05,
    );
  }
  disc(o, brass, 0, y, 0.244, 0.266, 0.058);
  // A warm reveal and a glimpse of a runner lead into the sorting room.
  box(o, 0xdb792a, 0, 1.06, 0.226, 1.907, 1.951, 0.008);
  box(o, 0xffb749, 0, 1.071, 0.234, 1.692, 1.803, 0.008);
  box(o, 0xffe794, 0, 1.101, 0.242, 1.449, 1.526, 0.008);
  panel(
    o,
    0xb74136,
    [
      [-0.7, 0.164],
      [0.7, 0.164],
      [0.42, 0.427],
      [-0.42, 0.427],
    ],
    0.247,
    0.003,
  );
  box(o, oak, 0, 1.187, 0.253, 0.9, 0.586, 0.007);
  box(o, milk, 0, 1.187, 0.261, 0.828, 0.514, 0.007);
  for (const s of sides)
    beam(o, oak, s * 0.405, 1.417, 0, 1.15, 0.27, 0.041, 0.007);
  disc(o, 0xc92f31, 0, 1.15, 0.281, 0.096, 0.012, 10);
  for (const s of sides) {
    for (let i = 0; i < 5; i++)
      box(
        o,
        i % 2 ? 0xe8ba82 : milk,
        s * 1.152,
        0.24 + i * 0.401,
        0.144,
        0.293,
        0.383,
        0.319,
      );
    box(o, oak, s * 1.149, y, 0.153, 0.394, 0.137, 0.36);
  }
  for (let i = 0; i < 11; i++) {
    const a = ((i - 5) * Math.PI) / 11;
    box(
      o,
      i === 5 ? brass : i % 2 ? 0xe8ba82 : milk,
      1.143 * Math.sin(a),
      y + 1.143 * Math.cos(a),
      0.16,
      0.302,
      i === 5 ? 0.389 : 0.294,
      0.35,
    ).rotation.z = -a;
  }
  box(o, 0xaa7960, 0, 0.03, 0.27, 2.94, 0.142, 0.754);
  box(o, 0xe5bb87, 0, 0.126, 0.273, 2.729, 0.1, 0.636);
  const leaves = sides.map((s) => doorLeaf(o, s));
  return (p, site, hauling) => {
    const dx = p.x - site.x,
      dz = p.z - site.z;
    const forward = dx * site.sin + dz * site.cos;
    const across = dx * site.cos - dz * site.sin;
    const distance = Math.hypot(forward, across);
    const openness =
      hauling || forward < 0
        ? 0
        : 1 - MathUtils.smoothstep(distance, 2.46, 4.7);
    for (let i = 0; i < leaves.length; i++)
      leaves[i].rotation.y = sides[i] * 2.8 * openness;
  };
}

function badge(o) {
  for (const s of sides) {
    // Three swept feathers either side of the royal mail seal.
    for (let i = 0; i < 3; i++) {
      const w = 2.137 - i * 0.289,
        y = 0.535 - i * 0.302;
      panel(
        o,
        i === 0 ? glint : brass,
        [
          [s * 0.735, y - 0.219],
          [s * w, y + 0.127],
          [s * (w - 0.122), y - 0.119],
          [s * (w - 0.283), y - 0.197],
          [s * 0.748, y - 0.426],
        ],
        0.377,
        0.094,
      );
    }
    box(o, brass, s * 2.53, 0, 0.44, 0.24, 0.24, 0.107).rotation.z =
      Math.PI / 4;
  }
  for (const [r, z, c] of [
    [1.17, 0.411, timber],
    [1.084, 0.484, brass],
    [0.954, 0.537, pine],
    [0.85, 0.561, blue],
  ])
    disc(o, c, 0, 0, z, r, 0.117, 24);
  for (const v of [-0.717, 0.717])
    box(o, glint, 0, v, 0.666, 0.185, 0.185, 0.069).rotation.z = Math.PI / 4;
  letter(o, 0, 0, 0.648, 1.29);
}

function mailbox(o) {
  box(o, timber, 0, 0.542, 0, 0.216, 0.998, 0.226);
  box(o, ink, 0, 0.07, 0, 0.379, 0.31, 0.363);
  box(o, brass, 0, 0.259, 0, 0.27, 0.082, 0.265);
  box(o, 0xbc2734, 0, 1.118, 0, 0.65, 0.76, 0.495);
  disc(o, 0xbc2734, 0, 1.48, 0, 0.326, 0.5);
  box(o, 0xf3472b, 0, 1.159, 0.25, 0.539, 0.67, 0.044);
  disc(o, 0xf3472b, 0, 1.47, 0.25, 0.27, 0.047);
  for (const y of [0.74, 1.51]) box(o, brass, 0, y, 0, 0.725, 0.066, 0.596);
  box(o, ink, 0, 1.344, 0.28, 0.396, 0.081, 0.05);
  letter(o, 0, 1.064, 0.28, 0.34);
}

function belfry(o) {
  box(o, oak, 0, 0, 0, 1.12, 0.417, 1);
  box(o, brass, 0, 0.187, 0, 1.216, 0.102, 1.11);
  for (const x of sides)
    for (const z of sides)
      box(o, timber, x * 0.441, 0.732, z * 0.416, 0.133, 1.112, 0.153);
  cone(o, 0xcf7015, 0, 0.839, 0, 0.32, 0.596, 0.62);
  cone(o, brass, 0, 0.567, 0, 0.419, 0.251, 0.62);
  cone(o, glint, 0, 0.426, 0, 0.448, 0.07, 1);
  cone(o, oak, 0, 0.329, 0, 0.088, 0.17, 1);
  box(o, timber, 0, 1.256, 0, 1.411, 0.122, 1.352);
  for (let j = 0; j < 3; j++) {
    cone(
      o,
      [pine, blue, teal][j],
      0,
      1.452 + j * 0.308,
      0,
      1.086 - 0.32 * j,
      0.41,
      0.48,
      4,
    ).rotation.y = Math.PI / 4;
  }
  cone(o, brass, 0, 2.196, 0, 0.199, 0.38, 0.14, 8);
  piece(o, new OctahedronGeometry(1), glint, 0, 2.465, 0, 0.131, 0.199, 0.131);
}

function roof(o) {
  const shape = [
    [-3.23, 4.84],
    [3.23, 4.84],
    [0, 7.821],
  ];
  panel(o, plaster, shape, -5.373, 5.596);
  for (const s of sides) {
    beam(o, timber, s * 3.77, 4.418, 0, 7.928, -2.536, 0.226, 6.668);
    // Slightly different shingle colours and overlapping, graduated courses.
    const shades = [0x155469, 0x176276, 0x126c7d, 0x197c87, 0x268e97];
    for (let i = 0; i < 9; i++) {
      const x = s * (3.583 - i * 0.416),
        y = 4.79 + i * 0.385;
      for (let j = 0; j < 10; j++) {
        const stagger = i % 2 === 0;
        if (!stagger && j === 9) continue;
        const edge = stagger && (j === 0 || j === 9);
        const z =
          -2.558 +
          (j - (stagger ? 4.5 : 4)) * 0.762 +
          (edge ? (j === 0 ? 0.191 : -0.191) : 0);
        const color =
          shades[
            Math.min(
              4,
              Math.floor(i * 0.39) + ((17 * j + 13 * i) % 5 < 2 ? 1 : 0),
            )
          ];
        box(o, color, x, y, z, 0.695, 0.139, edge ? 0.377 : 0.757).rotation.z =
          -s * 0.641;
      }
    }
    box(o, timber, s * 3.736, 4.456, -2.55, 0.195, 0.207, 6.926);
    beam(o, oak, s * 3.884, 4.477, 0, 8.095, 0.912, 0.244, 0.171);
    beam(o, brass, s * 3.857, 4.525, 0, 8.116, 1.005, 0.054, 0.033);
    for (let i = 0; i < 6; i++) {
      const z = 0.48 - i * 1.165;
      beam(o, timber, s * 3.211, 3.885, s * 3.696, 4.45, z, 0.158, 0.176);
    }
  }
  for (let i = 0; i < 10; i++)
    disc(
      o,
      i % 2 ? oak : 0xb9602f,
      0,
      8.025,
      0.672 - i * 0.702,
      0.188,
      0.707,
      8,
    );
  disc(o, brass, 0, 8.02, 1.041, 0.193, 0.094, 8);
  mount(o, 0, 7.989, -0.98, 0, belfry);
}

export function makePostOffice(o) {
  // Front centre at the doorstep, local +Z faces the street.
  box(o, plaster, 0, 1.636, -2.65, 6.4, 3.51, 5.3);
  box(o, milk, 0, 4.066, -2.56, 6.47, 1.578, 5.558);
  box(o, 0xa57666, 0, 0.117, -2.64, 6.503, 0.636, 5.394);
  for (const s of sides) {
    for (const z of [-5.253, -0.051])
      box(o, timber, s * 3.108, 2.345, z, 0.238, 4.989, 0.25);
    for (const x of [1.269, 3.102])
      box(o, timber, s * x, 1.707, 0.069, 0.178, 3.44, 0.171);
    mount(o, s * 2.154, 0, 0, 0, (w) => windowBay(w, s < 0));
    beam(o, oak, s * 1.328, 2.619, s * 2.034, 3.283, 0.107, 0.128);
    beam(o, oak, s * 3.049, 2.619, s * 2.375, 3.283, 0.107, 0.128);
    beam(o, timber, s * 3.16, 3.511, s * 1.934, 4.851, 0.274, 0.164);
    box(o, timber, s * 1.806, 4.799, 0.271, 0.166, 2.62, 0.143);
    beam(o, timber, s * 3.23, 4.861, 0, 7.84, 0.279, 0.19);
    beam(o, timber, s * 1.873, 6.04, s * 0.104, 4.906, 0.299, 0.164);
    box(o, timber, s * 3.18, 4.132, 0.232, 0.187, 1.454, 0.22);
    mount(o, s * 3.2, 0, -2.65, (s * Math.PI) / 2, (wall) => {
      for (const y of [0.476, 3.337, 4.788])
        box(wall, timber, 0, y, 0.05, 5.327, 0.172, 0.168);
      box(wall, timber, 0, 2.377, 0.044, 0.227, 4.79, 0.211);
      for (const u of sides) {
        mount(wall, u * 1.333, 0, 0, 0, (w) => windowBay(w, s > 0));
        beam(wall, oak, u * 0.067, 3.443, u * 1.448, 4.737, 0.085, 0.134);
        beam(wall, oak, u * 2.626, 3.443, u * 1.448, 4.737, 0.085, 0.134);
      }
    });
  }
  for (const y of [3.331, 4.841])
    box(o, timber, 0, y, 0.241, 6.712, 0.219, 0.379);
  box(o, oak, 0, 3.488, 0.236, 6.712, 0.106, 0.399);
  for (let i = -3; i <= 3; i++) {
    if (!i) continue;
    box(o, timber, i * 0.939, 3.149, 0.27, 0.183, 0.297, 0.329);
    disc(o, brass, i * 0.939, 3.18, 0.445, 0.054, 0.031, 8);
  }
  box(o, timber, 0, 6.314, 0.257, 0.21, 2.925, 0.149);
  box(o, timber, 0, 6.112, 0.246, 3.699, 0.122, 0.141);
  roof(o);
  mount(o, 0, 4.719, 0, 0, badge);
  mount(o, 2.336, 0, 0.529, 0.071, mailbox);
  ivy(o, -3.13, 4.62, 0.438, 1, 13);
  ivy(o, 3.095, 4.58, 0.445, -1, 5);
  parcel(o, -2.44, 0.033, 0.456, 1.007, 0.421, 0.58, 0xc58144, 0x69362b);
  parcel(o, -2.515, 0.454, 0.463, 0.613, 0.267, 0.463, 0xfcc57a, 0xa52f29);
  return entrance(o);
}
