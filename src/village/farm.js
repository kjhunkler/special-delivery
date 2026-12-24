import * as T from "three";
import { bake, box, cone, group, piece, rock } from "../model.js";
import { beam, disc, mount, panel, planter } from "./details.js";
import { bounds, lanes } from "./acres.js";
import { lots as acreage } from "./acreage.js";
import { carrots, leaf, pumpkins, sow, sunflower, wheat } from "./crops.js";
import { makeFarmland, picket } from "./farmland.js";

const { clamp } = T.MathUtils;
const pi = Math.PI,
  sides = [-1, 1];
const oak = 0x9d512a,
  chestnut = 0x63312b,
  cream = 0xffebbb,
  gold = 0xffb421,
  pine = 0x166464,
  ink = 0x342638;
const west = -pi / 2;

// The farmer stands in the yard between the barn and the mill. Leave
// both shoulders of the lane open for a loaded cart around the low rail.
export const rail = { x: 52, z: 0, halfWidth: 3 };
const hurdle = {
  x: rail.x,
  z: 0,
  w: 0.115,
  d: rail.halfWidth + 0.1,
  low: true,
};
const barn = { x: 69.77, z: 0.65, w: 2.23, d: 3.72, out: [-1, 0] };
const mill = { x: 61.7, z: -8.43, r: 2.18 };
const apple = { x: 68.2, z: 8.9, r: 0.55 };
const stacks = [
  { x: 48.78, z: -9.36, w: 1.25, d: 0.59 },
  { x: 62.7, z: 6.83, w: 1.25, d: 0.59 },
];
// The yard keeps its low fences, open where the long lane crosses.
const yardFences = [-13, 13].flatMap((z) =>
  [
    [45.4, 63.5],
    [68.5, 72],
  ].map(([a, b]) => ({
    x: (a + b) / 2,
    z,
    w: (b - a) / 2,
    d: 0.09,
    low: true,
  })),
);
const lots = [hurdle, barn, mill, apple, ...stacks, ...yardFences, ...acreage];

function fence(p, radius) {
  p.x = Math.min(p.x, bounds.east - radius);
  p.z = clamp(p.z, bounds.north + radius, bounds.south - radius);
}

export function clearFarm(p, radius = 0.4) {
  if (p.x <= bounds.west) return;
  // The castle wall and gate handle the west boundary.
  fence(p, radius);
  for (const lot of lots) {
    if (lot.low && p.y > 0.8) continue;
    const x = p.x - lot.x,
      z = p.z - lot.z;
    const w = lot.w ?? 0,
      d = lot.d ?? 0;
    const dx = x - clamp(x, -w, w),
      dz = z - clamp(z, -d, d);
    const reach = radius + (lot.r ?? 0);
    if (dx * dx + dz * dz >= reach * reach) continue;
    const distance = Math.hypot(dx, dz);
    if (distance) {
      p.x += dx * (reach / distance - 1);
      p.z += dz * (reach / distance - 1);
    } else if (lot.out) {
      // A legacy save inside a building leaves by its open side.
      const [ox, oz] = lot.out;
      if (ox) p.x = lot.x + ox * (w + reach);
      else p.z = lot.z + oz * (d + reach);
    } else if (w - Math.abs(x) <= d - Math.abs(z)) {
      // A reload or a landing on top of a rail.
      p.x = lot.x + (x <= 0 ? -1 : 1) * (w + reach);
    } else p.z = lot.z + Math.sign(z || 1) * (d + reach);
  }
  fence(p, radius);
}

// A Dutch gambrel, double stable doors, hayloft and little roof lantern.
// Local +Z faces down the road toward the castle.
function makeBarn(o) {
  const red = 0xb62f28;
  const slopes = [
    [0, 6.04],
    [2.77, 4.79],
    [3.87, 2.81],
  ];
  panel(
    o,
    red,
    [
      [-3.59, 0],
      [3.59, 0],
      [3.59, 3.2],
      [2.77, 4.79],
      [0, 6.04],
      [-2.77, 4.79],
      [-3.59, 3.2],
    ],
    -2.19,
    4.38,
  );
  for (const s of sides) {
    mount(o, 0, 0, 2.19 * s, s < 0 ? pi : 0, (face) => {
      for (let i = -8; i <= 8; i++) {
        const h =
          5.95 - Math.abs(i) * 0.188 - Math.max(0, Math.abs(i) - 6.4) * 0.57;
        box(
          face,
          i % 2 ? 0xc93f2c : 0xd54c33,
          i * 0.42,
          h / 2,
          0.018,
          0.394,
          h,
          0.066,
        );
      }
      box(face, chestnut, 0, 1.51, 0.076, 3.64, 3.02, 0.12);
      for (let i = -5; i <= 5; i++)
        box(
          face,
          i % 2 ? 0x863125 : 0xa23929,
          0.31 * i,
          1.46,
          0.15,
          0.293,
          2.9,
          0.07,
        );
      for (const side of sides) {
        box(face, cream, 1.76 * side, 1.58, 0.194, 0.197, 3.16, 0.157);
        for (const v of sides)
          beam(
            face,
            cream,
            side * 0.065,
            1.47 + 1.32 * v,
            side * 1.635,
            1.47 - 1.32 * v,
            0.219,
            0.114,
            0.088,
          );
        box(face, cream, 0.089 * side, 1.49, 0.241, 0.152, 2.936, 0.096);
        box(face, ink, side * 0.225, 1.42, 0.318, 0.104, 0.35, 0.103);
        box(face, cream, 3.492 * side, 1.68, 0.09, 0.21, 3.37, 0.215);
        for (const h of [0.42, 2.43]) {
          box(face, chestnut, side * 1.43, h, 0.265, 0.589, 0.087, 0.071);
          disc(face, gold, side * 1.24, h, 0.31, 0.042, 0.032, 6);
        }
        const u = side * 2.64;
        box(face, chestnut, u, 1.83, 0.105, 1.11, 1.25, 0.14);
        box(face, 0xffbe59, u, 1.83, 0.181, 0.903, 1.054, 0.069);
        box(face, cream, u, 1.83, 0.237, 0.069, 1.06, 0.069);
        box(face, cream, u, 1.83, 0.237, 0.97, 0.069, 0.069);
        planter(face, u, 1.136, 0.244, 1.247);
      }
      box(face, cream, 0, 3.134, 0.147, 7.33, 0.203, 0.279);
      box(face, chestnut, 0, 4.21, 0.12, 1.98, 1.942, 0.139);
      box(face, ink, 0, 4.21, 0.198, 1.66, 1.778, 0.036);
      for (const side of sides) {
        box(face, cream, side * 0.953, 4.21, 0.249, 0.125, 1.99, 0.105);
        beam(face, cream, side * 1.115, 4.813, side * 2.59, 3.22, 0.217, 0.116);
      }
      box(face, cream, 0, 5.148, 0.248, 2.112, 0.168, 0.164);
      bale(face, 0, 3.3, 0.105, 0.58);
      box(face, oak, 0, 5.496, 0.531, 0.168, 0.177, 1.151);
      disc(face, chestnut, 0, 5.247, 0.963, 0.18, 0.081);
      disc(face, gold, 0, 5.247, 1.021, 0.076, 0.07);
      box(face, oak, 0.144, 4.86, 1.004, 0.039, 0.749, 0.042);
    });
    mount(o, 3.59 * s, 0, 0, (s * pi) / 2, (side) => {
      for (let i = -5; i <= 5; i++)
        box(
          side,
          i % 2 ? 0xde4a2d : 0xbf392b,
          i * 0.395,
          1.67,
          0.026,
          0.362,
          3.33,
          0.11,
        );
      for (const y of [0.33, 2.9])
        box(side, cream, 0, y, 0.091, 4.4, 0.136, 0.176);
      for (const x of [-1, 1]) {
        box(side, chestnut, x, 1.716, 0.145, 1.43, 1.339, 0.125);
        box(side, 0xffcf60, x, 1.716, 0.216, 1.22, 1.132, 0.065);
        box(side, cream, x, 1.716, 0.262, 1.26, 0.083, 0.059);
        box(side, cream, x, 1.716, 0.262, 0.083, 1.205, 0.059);
      }
    });
    for (let k = 0; k < 2; k++) {
      const [x, y] = slopes[k],
        [u, v] = slopes[k + 1];
      beam(o, chestnut, s * x, y, s * u, v, 0, 0.249, 5.376);
      for (const sign of sides)
        beam(o, cream, s * x, y, s * u, v, sign * 2.693, 0.239, 0.103);
      for (let j = 0; j < 4; j++) {
        const point = (a, b) => a + ((b - a) * (j + 0.5)) / 4;
        const shingle = box(
          o,
          [0x196476, 0x227786, 0x206b80, 0x297c83][j],
          s * point(x, u),
          point(y, v) + 0.207,
          0,
          Math.hypot(u - x, v - y) / 4 + 0.11,
          0.139,
          5.219,
        );
        shingle.rotation.z = s * (Math.atan2(v - y, u - x) + 0.094);
      }
    }
  }
  box(o, pine, 0, 6.235, 0, 0.404, 0.266, 5.51);
  box(o, cream, 0, 6.59, 0, 1.061, 1.493, 1.064);
  for (let j = 0; j < 4; j++)
    mount(o, 0, 6.817, 0, (j * pi) / 2, (a) => {
      box(a, chestnut, 0, 0, 0.546, 0.702, 0.694, 0.083);
      for (let i = -1; i <= 1; i++)
        box(a, oak, 0, i * 0.189, 0.612, 0.635, 0.076, 0.123).rotation.x =
          -0.22;
    });
  cone(o, pine, 0, 7.776, 0, 1.185, 0.923, 0.087, 4).rotation.y = pi / 4;
  cone(o, chestnut, 0, 8.409, 0, 0.038, 1.072, 1, 6);
  rock(o, gold, 0, 8.971, 0, 0.14, 0.177, 0.14);
  panel(
    o,
    0xffba2a,
    [
      [0, 8.83],
      [0.928, 8.701],
      [0.634, 8.562],
      [0.944, 8.377],
      [0, 8.401],
    ],
    0,
    0.047,
  );
}

function bale(o, x, y, z, scale = 1) {
  box(
    o,
    0xd88b28,
    x,
    y + 0.344 * scale,
    z,
    1.179 * scale,
    0.681 * scale,
    0.969 * scale,
  );
  for (let i = 0; i < 4; i++)
    box(
      o,
      i % 2 ? 0xf3b332 : 0xffce47,
      x,
      y + (0.13 + i * 0.17) * scale,
      z,
      (1.225 - 0.031 * (i % 2)) * scale,
      0.164 * scale,
      1.054 * scale,
    );
  for (const s of sides)
    box(
      o,
      chestnut,
      x + 0.346 * s * scale,
      y + 0.388 * scale,
      z,
      0.074 * scale,
      0.735 * scale,
      1.083 * scale,
    );
}

function windmill(o) {
  cone(o, 0xffe8b2, 0, 3.974, 0, 2.053, 7.99, 0.716, 16);
  for (const [y, r, h, tint] of [
    [0.27, 2.115, 0.645, 0xa67353],
    [0.647, 2.089, 0.155, oak],
    [3.33, 1.905, 0.19, chestnut],
    [5.49, 1.738, 0.184, chestnut],
    [5.714, 1.986, 0.275, oak],
    [7.7, 1.599, 0.29, chestnut],
  ])
    cone(o, tint, 0, y, 0, r, h, 1, 16);
  for (let i = 0; i < 16; i++) {
    mount(o, 0, 0, 0, (i * pi) / 8, (side) => {
      box(side, chestnut, 0, 6.167, 1.901, 0.076, 0.86, 0.073);
      box(side, oak, 0, 6.547, 1.9, 0.771, 0.104, 0.106);
      if (i % 2) return;
      box(side, oak, 0, 4.39, 1.73, 0.77, 1.295, 0.173);
      box(side, 0xffb139, 0, 4.39, 1.846, 0.56, 1.11, 0.081);
      box(side, chestnut, 0, 4.39, 1.901, 0.074, 1.122, 0.096);
      box(side, chestnut, 0, 4.39, 1.901, 0.664, 0.082, 0.096);
      if (i === 0) return;
      box(side, chestnut, 0, 1.844, 1.891, 0.884, 1.4, 0.311);
      box(side, 0xffc14a, 0, 1.844, 2.068, 0.627, 1.184, 0.053);
      box(side, pine, 0, 1.844, 2.114, 0.063, 1.192, 0.057);
      box(side, pine, 0, 1.844, 2.114, 0.71, 0.077, 0.057);
    });
  }
  for (const [r, c, z] of [
    [1.023, oak, 1.98],
    [0.85, pine, 2.042],
  ]) {
    disc(o, c, 0, 1.869, z, r, 0.142, 16);
    box(o, c, 0, 0.949, z, 2 * r, 1.921, 0.144);
  }
  disc(o, chestnut, 0, 2.135, 2.143, 0.329, 0.093);
  disc(o, 0xffdb87, 0, 2.135, 2.201, 0.23, 0.065);
  disc(o, gold, 0.524, 1.021, 2.186, 0.095, 0.147);
  for (let i = 0; i < 4; i++) {
    const r = 1.98 - i * 0.458;
    cone(
      o,
      [0xa33127, 0xbc4327, 0xd35728, 0xdf6a26][i],
      0,
      8.057 + i * 0.645,
      0,
      r,
      0.765,
      1 - 0.579 / r,
      16,
    );
  }
  rock(o, gold, 0, 10.42, 0, 0.139, 0.27, 0.139);
  disc(o, chestnut, 0, 7.16, 2.003, 0.328, 1.57);
  bake(o);
  const rotor = group(o, 0, 7.16, 2.57);
  disc(rotor, pine, 0, 0, 0.139, 0.464, 0.337);
  disc(rotor, gold, 0, 0, 0.341, 0.349, 0.091);
  disc(rotor, oak, 0, 0, 0.391, 0.175, 0.144);
  for (let i = 0; i < 4; i++) {
    const sail = group(rotor);
    sail.rotation.z = (i * pi) / 2;
    box(sail, chestnut, 0, 2.345, 0, 0.153, 4.764, 0.154);
    box(sail, oak, 1.006, 3.057, 0, 0.093, 3.249, 0.122);
    for (let j = 0; j < 7; j++) {
      const y = 1.416 + j * 0.54;
      box(sail, oak, 0.504, y, 0.006, 1.259, 0.081, 0.091);
      if (j < 6)
        box(
          sail,
          j === 5 ? 0xe74126 : j % 2 ? cream : 0xfff8de,
          0.502,
          y + 0.272,
          -0.026,
          0.974,
          0.536,
          0.048,
        );
    }
    sail.updateMatrix();
    for (const slat of [...sail.children]) {
      slat.applyMatrix4(sail.matrix);
      rotor.add(slat);
    }
    rotor.remove(sail);
  }
  bake(rotor);
  return rotor;
}

function fences(o) {
  for (const { x, z, w } of yardFences)
    mount(o, x, 0, z, 0, (f) => picket(f, 2 * w, Math.round(w)));

  // A loose split rail in the lane, with white and yellow bindings to
  // make both ends and the jump height easy to see against the dirt.
  mount(o, rail.x, 0, rail.z, west, (f) => {
    box(f, chestnut, 0, 0.532, 0, 6.23, 0.249, 0.167);
    box(f, 0xd07832, 0, 0.593, 0, 6.243, 0.134, 0.183);
    for (const s of sides) {
      for (const x of [1, 2, 3]) {
        box(f, oak, s * x, 0.4, 0, 0.209, 0.8, 0.229);
        box(f, gold, s * x, 0.691, 0, 0.235, 0.08, 0.273);
        box(f, cream, s * (x - 0.36), 0.53, 0, 0.161, 0.284, 0.204);
      }
    }
  });
}

function meadow(o) {
  // Widen the lane into a soft-edged threshing yard in front of the doors.
  box(o, 0x9bc94b, 76.5, -0.073, 0, 68, 0.118, 80);
  const points = [],
    colors = [];
  for (let i = 0; i < 54; i++) {
    const x = 41.91 + i * 0.5;
    const width =
      2.21 +
      0.13 * Math.sin(i * 0.73) +
      2.793 * T.MathUtils.smoothstep(x, 55, 62);
    const mid = 0.202 * Math.cos(i * 0.41);
    points.push([x, mid - width, mid + width]);
  }
  const vertices = [];
  const tint = new T.Color();
  for (let i = 0; i < points.length - 1; i++) {
    for (const side of [-1, 0, 1]) {
      tint.set(side ? 0xd2af56 : 0xe6b16b);
      for (const [j, k] of [
        [0, 0],
        [0, 1],
        [1, 0],
        [0, 1],
        [1, 1],
        [1, 0],
      ]) {
        const [x, left, right] = points[i + j];
        const z =
          side < 0
            ? left - (1 - k) * 0.25
            : side > 0
              ? right + k * 0.25
              : k
                ? right
                : left;
        vertices.push(x, 0.013, z);
        colors.push(tint.r, tint.g, tint.b);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const road = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  );
  road.receiveShadow = true;
  // Let the fields roll on beyond the last fence instead of ending at a
  // bare horizon.
  for (let i = -5; i <= 5; i++) {
    const h = 4.1 + 1.72 * Math.cos(1.64 * i);
    rock(
      o,
      i % 2 ? 0x70aa43 : 0x96b944,
      118 + Math.sin(i * 3) * 2,
      -1,
      i * 8.4,
      9.5,
      h,
      8.6,
    );
  }
  bake(o, { cast: false });
  o.add(road);
}

function appleTree(o) {
  cone(o, chestnut, 0, 1.802, 0, 0.414, 3.675, 0.496, 8);
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * pi) / 5;
    mount(o, 0, 0, 0, a, (b) => {
      beam(b, oak, 0, 1.85, 1.292, 3.12, 0, 0.27);
      rock(
        b,
        i % 2 ? 0x4e9335 : 0x6faf39,
        1.294,
        3.675 + 0.181 * Math.sin(4 * i),
        0,
        1.428,
        1.308,
        1.327,
      );
      for (let j = 0; j < 4; j++) {
        const x = 2.378 - 0.295 * Math.sin(1.8 * j),
          z = (j - 1.5) * 0.495;
        const y = 3.073 + 0.368 * Math.cos(j * 4 + i);
        rock(b, 0xe03423, x, y, z, 0.222, 0.22, 0.198);
        piece(
          b,
          leaf,
          0x7eb424,
          x + 0.081,
          y + 0.21,
          z,
          0.092,
          0.181,
          0.069,
        ).rotation.z = -0.874;
      }
    });
  }
  for (let i = -1; i <= 1; i++)
    rock(
      o,
      i ? 0x8cc335 : 0xb2cf44,
      1.057 * i,
      4.946 - 0.776 * Math.abs(i),
      0.213 * i,
      1.675,
      1.375,
      1.561,
    );
}

function garden(farm) {
  const plant = (build, place) => sow(farm, build, place);
  plant(sunflower, (add) => {
    for (const [x, z] of [
      [46, 4.16],
      [46.4, -4.31],
      [58.15, -4.11],
      [58.57, 4.54],
      [69.3, 5.7],
      [69.3, -4.4],
      [60.55, 8.56],
    ]) {
      for (let i = 0; i < 3; i++)
        add(
          x + 0.28 * Math.cos(2 * i),
          z + Math.sign(z) * i * 0.698,
          west + Math.sin(i * 5 + z) * 0.74,
          0.708 + 0.114 * i,
        );
    }
  });
  const earth = group(farm);
  // Leave the ends of the rail clear for steering around it.
  for (const s of sides)
    for (let i = 0; i < 4; i++) {
      const z = s * (6.45 + i * 1.404);
      box(earth, 0xa56135, 54, -0.031, z, 7.326, 0.173, 1.076);
      box(earth, 0xc8834d, 54, 0.052, z, 7.08, 0.111, 0.827);
    }
  for (let i = 0; i < 155; i++) {
    const x = 45 + ((i * 171) % 209) / 9.63,
      z = 1.874 * Math.sin(i * 27.8);
    piece(
      earth,
      leaf,
      i % 3 ? 0xeebf7f : 0xcf9459,
      x,
      0.013,
      z,
      0.085 + 0.07 * Math.sin(i * 4),
      0.017,
      0.041 + (i % 4) * 0.016,
    ).rotation.y = i;
  }
  for (let i = 0; i < 311; i++) {
    const x = 44 + ((i * 193) % 577) / 20.61,
      z = 12.6 * Math.sin(i * 13.81);
    if (
      Math.abs(z) < (x < 55 ? 2.68 : 5.55) ||
      (x > 50 && x < 58 && Math.abs(z) > 5.75) ||
      Math.abs(x - lanes[0].x1) < lanes[0].half + 0.3
    )
      continue;
    for (const s of sides)
      piece(
        earth,
        leaf,
        s > 0 ? 0x6cae36 : 0x4b8d39,
        x + 0.061 * s,
        0.096,
        z,
        0.067,
        0.151,
        0.071,
      ).rotation.z = -0.38 * s;
    if (i % 3 === 0)
      piece(
        earth,
        leaf,
        [0xffc425, 0xff4c37, 0xfff5d6][(i % 5) % 3],
        x,
        0.23,
        z,
        0.106,
        0.088,
        0.098,
      );
  }
  bake(earth, { cast: false });
  plant(wheat, (add) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 12; j++)
        for (let k = 0; k < 2; k++)
          add(
            50.74 + j * 0.578,
            -6.226 - i * 1.404 - k * 0.435,
            j * 1.714 + i,
            0.924 + 0.102 * Math.sin(k + i * 4 + j * 5),
          );
  });
  plant(carrots, (add) => {
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 9; j++)
        add(
          50.838 + j * 0.779,
          6.45 + i * 2.808,
          j * 2.3,
          0.99 + 0.143 * Math.sin(i + j * 2),
        );
  });
  plant(pumpkins, (add) => {
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 2; i++)
        add(
          51 + j * 1.142,
          7.854 + i * 2.808,
          j,
          1 + 0.136 * Math.sin(3 * i + j * 5),
        );
  });
}

function obscures(site, p, c) {
  const dx = c.x - p.x,
    dz = c.z - p.z;
  if (site.r) {
    const t = clamp(
      ((site.x - p.x) * dx + (site.z - p.z) * dz) / (dx * dx + dz * dz || 1),
      0,
      1,
    );
    const distance = (u) =>
      Math.hypot(p.x + u * dx - site.x, p.z + u * dz - site.z);
    if (distance(t) < site.r + 0.23) return true;
    if (site === mill && c.y > 6.5 && distance(t) < 2.96 && t > 0.45)
      return true;
    // The high camera can see through the trunk but clip the wide canopy.
    // Check only the part of the sightline above the lowest branches.
    if (site !== apple || c.y < 2.08) return false;
    const eye = (p.y || 0) + 1.625;
    const start = eye >= 2.08 ? 0 : (2.08 - eye) / (c.y - eye);
    return distance(Math.max(start, t)) < 2.87;
  }
  let enter = 0,
    exit = 1;
  function clip(x, d, r) {
    // The hayloft and the roof project further over the street. Grow
    // the box slightly as the sightline rises away from the player's head.
    for (const s of sides) {
      const step = d * s - 1.035,
        gap = r - x * s;
      if (step > 0) exit = Math.min(exit, gap / step);
      else if (step < 0) enter = Math.max(enter, gap / step);
      else if (gap < 0) return false;
    }
    return enter <= exit;
  }
  return (
    clip(p.x - site.x, dx, site.w + 0.28) &&
    clip(p.z - site.z, dz, site.d + 0.28)
  );
}

export function makeFarm(scene) {
  const farm = group(scene);
  farm.name = "Wheatfields";
  meadow(group(farm));
  const pickets = group(farm);
  fences(pickets);
  bake(pickets);
  garden(farm);
  const house = group(farm, barn.x, 0, barn.z);
  house.name = "Barn";
  house.rotation.y = west;
  makeBarn(house);
  bake(house);
  const tower = group(farm, mill.x, 0, mill.z);
  tower.name = "Mill";
  tower.rotation.y = -1.127;
  const rotor = windmill(tower);
  const across = Math.cos(tower.rotation.y),
    forward = Math.sin(tower.rotation.y);
  const tree = group(farm, apple.x, 0, apple.z);
  appleTree(tree);
  bake(tree);
  for (const stack of stacks) {
    const hay = group(farm, stack.x, 0, stack.z);
    for (const s of sides) bale(hay, s * 0.62, 0, 0);
    bale(hay, 0, 0.753, 0);
    bake(hay);
  }
  const farmland = makeFarmland(farm);
  return (p, camera, time = 0) => {
    // Nothing of the farm shows over the wall from the mountains.
    farm.visible = p.z < 50;
    if (!farm.visible) return;
    farmland(p, camera.position);
    rotor.rotation.z = 0.63 - 0.529 * time;
    house.visible = !obscures(barn, p, camera.position);
    tower.visible = !obscures(mill, p, camera.position);
    // Clip the swept disc separately from the tower. The camera can
    // cross the sails while the building itself is beside the player.
    const c = camera.position;
    const along = (v) => (v.x - mill.x) * forward + (v.z - mill.z) * across;
    const t = clamp(
      (rotor.position.z - along(p)) / (along(c) - along(p) || 1e-6),
      0,
      1,
    );
    const x = p.x + (c.x - p.x) * t - mill.x,
      z = p.z + (c.z - p.z) * t - mill.z;
    const h = (p.y || 0) + 1.625;
    rotor.visible =
      Math.abs(x * forward + z * across - rotor.position.z) > 0.55 ||
      Math.hypot(
        x * across - z * forward,
        h + t * (c.y - h) - rotor.position.y,
      ) > 5.21;
    tree.visible = !obscures(apple, p, camera.position);
  };
}
