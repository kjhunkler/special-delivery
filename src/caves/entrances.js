import * as T from "three";
import { box, cone, form, oval, piece, rock } from "../model.js";
import { beam, disc, mount, panel } from "../village/details.js";
import { leaf } from "../village/crops.js";
import { lantern, shine } from "../forest/flora.js";

const { PI: pi, sin, cos, min, max } = Math;
const sides = [-1, 1];
const gold = 0xffb932,
  slate = 0x233d67,
  cream = 0xffe6bc,
  ink = 0x2c2036,
  snow = 0xf6faff,
  chestnut = 0x5f3a33,
  oak = 0x9d5f38,
  cyan = 0x54e0ff,
  rose = 0xff7ad9;

// Local axes of an opening: x across, y up, z out toward whoever comes in.
// The opening is 3.1 wide and 3.4 high under a flat round arch, exactly
// between the collision boxes in portals.js.
export const half = 1.55,
  spring = 2.2;
const sunk = -1.3;
const bend = (a, out = 0) => [
  (half + out) * cos(a),
  spring + (1.2 + out) * sin(a),
];
// The outline of the opening from the right foot to the left one.
export function opening(inset, foot, n = 10) {
  const points = [[half - inset, foot]];
  for (let i = 0; i <= n; i++) points.push(bend((i * pi) / n, -inset));
  points.push([inset - half, foot]);
  return points;
}
// A mass of rock with the opening cut through it, closed at the back.
function shell(o, tint, side, back, front, end = back - 0.9) {
  const outline = [
    ...side,
    ...side
      .filter(([x]) => x)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
  const foot = side[0][1];
  panel(
    o,
    tint,
    [...outline, ...opening(0, foot).reverse()],
    back,
    front - back,
  );
  if (end < back) panel(o, tint, outline, end, back - end);
}
function wedges(o, tints, width, z, depth, n = 9) {
  for (let i = 0; i < n; i++) {
    const a = (i * pi) / n + 0.006,
      b = ((i + 1) * pi) / n - 0.006;
    panel(
      o,
      tints[i % tints.length],
      [bend(a), bend(a, width), bend(b, width), bend(b)],
      z,
      depth,
    );
  }
}

const up = new T.Vector3(0, 1, 0),
  along = new T.Vector3();
// A tapering root or neck through points of [x, y, z, radius].
function limb(o, tint, points, n = 7) {
  for (let i = 1; i < points.length; i++) {
    const [x, y, z, r] = points[i - 1],
      [a, b, c, q] = points[i];
    along.set(a - x, b - y, c - z);
    const length = along.length();
    cone(
      o,
      tint,
      (x + a) / 2,
      (y + b) / 2,
      (z + c) / 2,
      r,
      length + 0.16,
      q / r,
      n,
    ).quaternion.setFromUnitVectors(up, along.divideScalar(length));
  }
}
function shard(o, tint, x, y, z, size, lean = 0) {
  const w = size * 0.34;
  piece(o, leaf, shine(tint, 1.5), x, y, z, w, size, w).rotation.z = lean;
}
function toadstool(o, tint, x, y, z, s) {
  cone(o, 0xf3ead6, x, y + 0.3 * s, z, 0.17 * s, 0.7 * s, 0.7, 6);
  cone(o, shine(tint, 1.5), x, y + 0.76 * s, z, 0.52 * s, 0.42 * s, 0.3, 8);
  for (let i = -1; i <= 1; i++)
    rock(
      o,
      0xfff6df,
      x + 0.38 * s * sin(i),
      y + 0.77 * s,
      z + 0.38 * s * cos(i),
      0.09 * s,
      0.08 * s,
      0.09 * s,
    );
}
function timbers(o, wood, dark) {
  box(o, wood, 0, 3.62, 0.28, 4.1, 0.38, 0.46);
  for (const s of sides) {
    box(o, wood, s * 1.79, 0.55, 0.25, 0.36, 3.6, 0.42);
    beam(o, wood, s * 1.95, 2.1, s * 1.05, 3.5, 0.27, 0.34, 0.4);
    for (const y of [0.35, 1.9])
      box(o, dark, s * 1.79, y, 0.26, 0.42, 0.13, 0.46);
    box(o, dark, s * 1.96, 3.62, 0.28, 0.14, 0.44, 0.52);
    lantern(o, s * 2.02, 2.85, 0.68, 1.35);
    box(o, dark, s * 2.02, 3.3, 0.6, 0.05, 0.34, 0.05);
  }
}

// How each way down looks. Returns the height of its crystal emblem, how
// far that stands out, and the top of everything.
export const entrances = {
  // Royal masonry with battlements, banners and a golden crown.
  castle(o) {
    const stone = 0xdcbf9d,
      shade = 0xa98478,
      worn = 0xc7a591,
      red = 0xd22e32;
    const wall = [
      [2.47, sunk],
      [2.47, 4],
    ];
    shell(o, stone, wall, -2.5, 0.4);
    for (const s of sides) {
      box(o, shade, s * 2.05, -0.4, -1.45, 1, 1.8, 3.9);
      for (let i = 0; i < 7; i++)
        box(
          o,
          i % 2 ? cream : shade,
          s * 2.36,
          0.75 + i * 0.46,
          0.31,
          i % 2 ? 0.38 : 0.28,
          0.42,
          0.38,
        );
      // Long banners beside the arch, pointed at the foot.
      panel(
        o,
        red,
        [
          [-0.3, 2.95],
          [0.3, 2.95],
          [0.3, 1.45],
          [0, 1.12],
          [-0.3, 1.45],
        ].map(([x, y]) => [x + s * 2.02, y]),
        0.42,
        0.08,
      );
      box(o, gold, s * 2.02, 3, 0.48, 0.72, 0.1, 0.12);
      box(o, gold, s * 2.02, 2.15, 0.5, 0.26, 0.26, 0.05).rotation.z = pi / 4;
      lantern(o, s * 2.02, 3.48, 0.58, 1.2);
      for (let i = 0; i < 14; i++)
        box(
          o,
          i % 3 ? worn : cream,
          s * 2.475,
          0.85 + 0.42 * (i % 7),
          -0.35 - 0.62 * ((i * 3) % 5) - 0.2 * (i % 2),
          0.03,
          0.36,
          0.52,
        );
      for (const z of [-0.9, -1.95, -3])
        box(o, stone, s * 2.2, 4.42, z, 0.5, 0.6, 0.6);
      for (const x of [1.42, 2.2]) {
        box(o, stone, s * x, 4.42, 0.12, 0.5, 0.6, 0.5);
        box(o, cream, s * x, 4.75, 0.12, 0.58, 0.12, 0.58);
      }
      beam(o, slate, s * 1.3, 4.98, 0, 5.8, 0.18, 0.18, 0.72);
    }
    for (let i = 0; i < 9; i++)
      box(
        o,
        i % 2 ? worn : cream,
        -1.9 + 0.95 * ((i * 2) % 5),
        0.7 + 0.38 * i,
        -3.41,
        0.8,
        0.34,
        0.03,
      );
    wedges(o, [cream, stone, worn], 0.44, 0.3, 0.2, 11);
    box(o, cream, 0, 4.05, -1.48, 5.2, 0.18, 3.96);
    box(o, slate, 0, 4.16, -1.6, 4.3, 0.1, 3.2);
    panel(
      o,
      stone,
      [
        [-1.12, 3.75],
        [1.12, 3.75],
        [1.12, 5.05],
        [0, 5.75],
        [-1.12, 5.05],
      ],
      -0.1,
      0.55,
    );
    cone(o, gold, 0, 6.02, 0.18, 0.44, 0.34, 1.12, 10);
    cone(o, red, 0, 6.2, 0.18, 0.4, 0.1, 0.6, 10);
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 3,
        x = 0.46 * sin(a),
        z = 0.18 + 0.46 * cos(a);
      piece(o, leaf, gold, x, 6.28, z, 0.13, 0.3, 0.13);
      rock(o, i % 2 ? cyan : cream, x, 6.6, z, 0.075, 0.075, 0.075);
    }
    return { y: 4.55, z: 0.5, top: 6.7 };
  },

  // A root cellar under turf, with a giant turnip growing on it.
  farm(o) {
    const earth = [
        [2.35, sunk],
        [2.35, 2],
        [2.1, 3],
        [1.35, 3.8],
        [0, 4.1],
      ],
      turf = [
        [2.55, sunk],
        [2.55, 2.1],
        [2.3, 3.25],
        [1.5, 4.12],
        [0, 4.45],
      ];
    shell(o, 0x8f5d3c, earth, -2.5, 0.12);
    for (const s of sides) {
      for (let i = 1; i < turf.length; i++)
        panel(
          o,
          i % 2 ? 0x82b53d : 0x92c247,
          [turf[i - 1], turf[i], earth[i], earth[i - 1]].map(([x, y]) => [
            s * x,
            y,
          ]),
          -3.4,
          3.62,
        );
      // A ragged fringe of grass hangs over the front.
      for (let i = 0; i < 8; i++) {
        const t = (i / 7.4) * 3,
          k = min(2, Math.floor(t));
        const [x, y] = turf[k + 1],
          [a, b] = turf[k + 2];
        rock(
          o,
          [0x6ea233, 0x9ccb4f, 0x82b53d][i % 3],
          s * (x + (a - x) * (t - k) - 0.14),
          y + (b - y) * (t - k) - 0.12,
          0.16,
          0.27,
          0.2,
          0.22,
        );
      }
      for (let i = 0; i < 4; i++)
        rock(
          o,
          i % 2 ? 0xd9bd94 : 0xb9977a,
          s * 2.24,
          0.12 + i * 0.5,
          0.12,
          0.3,
          0.29,
          0.36,
        ).rotation.y = i;
      // Bushy turf and daisies break up the long sides.
      for (let i = 0; i < 9; i++) {
        const y = 0.35 + 0.62 * (i % 3) + 0.2 * (i % 2),
          z = -0.45 - 1.05 * Math.floor(i / 3) - 0.3 * (i % 2);
        rock(
          o,
          [0x6ea233, 0x9ccb4f, 0x5f9c35][i % 3],
          s * 2.5,
          y,
          z,
          0.15,
          0.36,
          0.5,
        );
        if (i % 2)
          piece(o, leaf, 0xfff3da, s * 2.64, y + 0.2, z, 0.04, 0.13, 0.13);
      }
    }
    for (let i = 0; i < 22; i++) {
      const t = (i * 0.618) % 1,
        x = (i % 2 ? 2.1 : -2.1) * t,
        y = 4.4 - 0.32 * t - max(0, t - 0.68) * 1.9,
        z = -0.2 - 3 * ((i * 0.755) % 1);
      for (const k of sides)
        piece(
          o,
          leaf,
          k > 0 ? 0x5f9c35 : 0x9ccb4f,
          x + k * 0.07,
          y + 0.12,
          z,
          0.07,
          0.24,
          0.07,
        ).rotation.z = -k * 0.45;
      if (i % 3 === 0)
        piece(
          o,
          leaf,
          [0xff6fa3, 0xffc933, 0xfff3da][(i / 3) % 3],
          x,
          y + 0.34,
          z,
          0.14,
          0.08,
          0.14,
        );
    }
    timbers(o, oak, chestnut);
    mount(o, 1.25, 4.85, -1.7, 0, (turnip) => {
      oval(turnip, 0xfff3df, 0, 0, 0, 0.98, 0.9, 0.98);
      oval(turnip, 0xc552ae, 0, 0.24, 0, 1, 0.73, 1);
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9;
        piece(
          turnip,
          leaf,
          i % 2 ? 0x4b9438 : 0x7fc043,
          0.42 * sin(a),
          1.5 + 0.12 * (i % 3),
          0.42 * cos(a),
          0.3,
          0.88,
          0.12,
        ).rotation.set(0.5, a, 0, "YXZ");
      }
    });
    return { y: 4.5, z: 0.36, top: 7.1 };
  },

  // The hollow under the roots of a broken giant tree.
  forest(o) {
    const bark = 0x6d4c42,
      dark = 0x4a3431,
      pale = 0x8a6552;
    const hollow = [
      [2.4, sunk],
      [2.45, 1.4],
      [2.2, 2.9],
      [1.6, 3.9],
      [0, 4.4],
    ];
    shell(o, dark, hollow, -2.5, 0);
    for (const s of sides) {
      limb(o, bark, [
        [s * 2.08, -0.9, 0.02, 0.48],
        [s * 2.05, 1, 0.05, 0.44],
        [s * 2.08, 2.4, 0.08, 0.46],
        [s * 1.5, 3.68, 0.1, 0.52],
        [s * 0.1, 4.45, -0.15, 0.62],
      ]);
      const vine = [
        [s * 1.79, -0.7, 0.26, 0.2],
        [s * 1.8, 2.1, 0.3, 0.17],
        [s * 1.28, 3.42, 0.42, 0.17],
        [s * 0.6, 4.1, 0.4, 0.1],
      ];
      limb(o, pale, vine, 5);
      for (const z of [-1.15, -2.55])
        limb(o, z < -2 ? pale : bark, [
          [s * 2.12, -0.9, z, 0.45],
          [s * 2.12, 1.8, z, 0.4],
          [s * 1.8, 3.5, z, 0.48],
          [s * 0.6, 4.8, z + 0.3, 0.6],
        ]);
      limb(o, bark, [
        [s * 0.95, -0.9, -3.04, 0.46],
        [s * 0.9, 2.4, -3, 0.42],
        [s * 0.5, 4.8, -2.3, 0.6],
      ]);
    }
    cone(o, bark, 0, 5.35, -1.45, 1.75, 2.5, 0.8, 10);
    cone(o, 0x2b1f2b, 0, 6.6, -1.45, 1.18, 0.06, 1, 10);
    for (let i = 0; i < 9; i++) {
      const a = (i * 2 * pi) / 9;
      cone(
        o,
        i % 2 ? pale : bark,
        1.28 * sin(a),
        6.75,
        -1.45 + 1.28 * cos(a),
        0.38,
        1.1 + 0.5 * sin(i * 5),
        0,
        4,
      ).rotation.y = a;
    }
    for (const [x, y, z, r] of [
      [-1.5, 4.35, -0.5, 0.75],
      [1.6, 4.3, -0.9, 0.7],
      [-1.9, 3.6, -2.1, 0.7],
      [2, 3.5, -2.3, 0.62],
      [0.9, 6.55, -0.8, 0.5],
      [-0.9, 6.5, -2, 0.55],
      [0, 4.55, -3, 0.7],
    ]) {
      const k = r * 0.7;
      rock(o, 0x3f8a5e, x, y, z, r, r * 0.42, r);
      rock(o, 0x63ab6c, x * 0.94, y + r * 0.2, z + 0.1, k, r * 0.32, k);
    }
    const blue = 0x5ad9ff,
      orange = 0xffa04f;
    for (const [c, x, y, z, s] of [
      [blue, 2.1, 0, 0.42, 0.42],
      [orange, -2.12, 0, 0.4, 0.5],
      [orange, 1.75, 4.45, -0.35, 1.1],
      [blue, -1.75, 4.45, -0.15, 0.95],
      [blue, 2.2, 3.75, -1.7, 0.8],
      [orange, -2.1, 3.85, -1.4, 0.75],
      [blue, 1.3, 5.6, -0.5, 0.6],
      [orange, -1.4, 5.8, -0.9, 0.55],
    ])
      toadstool(o, c, x, y, z, s);
    return { y: 4.35, z: 0.62, top: 7.8 };
  },

  // A crystal mine under snowy crags, with rails running out of it.
  peaks(o, level) {
    const amber = 0xc98848,
      rust = 0xa86a48,
      sand = 0xe2a95c;
    const crag = [
      [2.42, sunk],
      [2.42, 2.5],
      [2, 3.7],
      [1.1, 4.3],
      [0, 4.5],
    ];
    shell(o, rust, crag, -2.5, 0.1);
    for (const s of sides)
      for (const [x, y, z, w, h, d, c] of [
        [2.05, 0.1, 0.02, 0.48, 1.2, 0.46, amber],
        [2.05, 1.6, -0.05, 0.47, 0.9, 0.46, sand],
        [2.05, 0.3, -1.3, 0.52, 1.5, 0.8, sand],
        [2.05, 0.2, -2.6, 0.52, 1.6, 0.8, amber],
        [2.05, 2, -1.9, 0.52, 0.9, 1, rust],
        [1.95, 3.1, -0.45, 0.8, 0.85, 0.7, amber],
        [1.9, 3.3, -1.7, 0.9, 0.95, 0.95, sand],
        [1.7, 3.3, -2.8, 0.9, 1, 0.65, amber],
      ])
        rock(o, c, s * x, y, z, w, h, d);
    for (const [x, y, z, w, h, d, c] of [
      [-0.85, 4.35, -0.75, 1.15, 0.8, 1, sand],
      [0.95, 4.35, -1, 1.2, 0.95, 1, amber],
      [0, 4.7, -2, 1.5, 1.15, 1, rust],
      [0, 2.2, -3, 1.6, 2, 0.5, sand],
      [-1.95, 3.8, -0.5, 0.72, 0.28, 0.72, snow],
      [2, 4.05, -1.55, 0.78, 0.3, 0.78, snow],
      [-1.9, 4.12, -1.8, 0.8, 0.28, 0.8, snow],
      [-0.85, 5, -0.75, 0.85, 0.3, 0.85, snow],
      [0.95, 5.12, -1, 0.92, 0.34, 0.92, snow],
      [0, 5.62, -2, 1.08, 0.42, 1, snow],
      [1.95, 3.8, -0.4, 0.62, 0.22, 0.62, snow],
      [0, 3.88, 0.24, 1.9, 0.1, 0.28, snow],
    ])
      rock(o, c, x, y, z, w, h, d);
    timbers(o, oak, 0x4a5468);
    for (const [c, x, y, z, s, lean] of [
      [cyan, 1.75, 4.5, 0.05, 0.75, -0.35],
      [rose, 2.15, 4.3, -0.15, 0.55, -0.7],
      [cyan, 1.4, 4.5, 0.15, 0.45, 0.2],
      [rose, -1.75, 4.45, 0.05, 0.7, 0.4],
      [cyan, -2.15, 4.25, -0.1, 0.5, 0.8],
      [cyan, -0.1, 6.1, -1.9, 0.8, 0.1],
      [rose, 0.4, 5.95, -1.8, 0.55, -0.45],
      [cyan, 2.3, 0.3, 0.3, 0.4, -0.15],
      [rose, -2.3, 0.3, 0.3, 0.38, 0.15],
    ])
      shard(o, c, x, y, z, s, lean);
    for (let z = 0.35; z < 4.7; z += 0.55) {
      const pitch = -Math.atan2(level(0, z + 0.3) - level(0, z - 0.3), 0.6),
        roll = Math.atan2(level(1.2, z) - level(-1.2, z), 2.4);
      box(o, chestnut, 0, level(0, z) + 0.03, z, 2.5, 0.08, 0.2).rotation.set(
        pitch,
        0,
        roll,
      );
      for (const s of sides)
        box(
          o,
          0x8b98ac,
          s * 1.02,
          level(s * 1.02, z) + 0.1,
          z,
          0.1,
          0.08,
          0.57,
        ).rotation.x = pitch;
    }
    return { y: 4.5, z: 0.5, top: 6.9 };
  },

  // An old stone turtle that carries a lotus and guards its lanterns.
  marsh(o) {
    const stone = 0x7f9d92,
      column = 0x93b3a4,
      moss = 0x5f8a6c,
      jade = 0x2f9b83,
      deep = 0x24706c,
      skin = 0x9dc6a2;
    const wall = [
      [2.4, sunk],
      [2.4, 2.8],
      [2.1, 3.5],
      [0, 3.95],
    ];
    shell(o, stone, wall, -2.5, 0.1);
    box(o, moss, 0, -0.42, -2.95, 5.1, 0.95, 0.95);
    for (const s of sides) {
      box(o, moss, s * 2.05, -0.3, -1.2, 1, 0.9, 3.4);
      cone(o, column, s * 2.04, 1.35, 0.02, 0.46, 2.6, 0.9, 8);
      for (const y of [0.28, 2.5])
        cone(o, gold, s * 2.04, y, 0.02, 0.5, 0.13, 1, 8);
      disc(o, deep, s * 2.04, 1.4, 0.42, 0.29, 0.1, 6);
      disc(o, 0x8cffcb, s * 2.04, 1.4, 0.47, 0.17, 0.06, 6);
      // The feet of the turtle.
      oval(o, skin, s * 2.05, 0.08, 0.12, 0.47, 0.34, 0.46);
      for (const x of sides)
        rock(o, cream, s * 2.05 + x * 0.2, 0.1, 0.5, 0.1, 0.09, 0.1);
      for (const z of [-1, -2.3])
        cone(o, column, s * 2.12, 1.4, z, 0.42, 2.8, 0.94, 7);
      box(o, chestnut, s * 2.5, 3.1, 0.85, 0.05, 0.5, 0.05);
      lantern(o, s * 2.5, 2.62, 0.85, 1.7);
    }
    const mid = -1.35,
      ring = (y, w, d) => [y, w, d, mid];
    form(
      o,
      skin,
      [ring(3.05, 2.5, 1.7), ring(3.3, 3.12, 2.24), ring(3.56, 3, 2.14)],
      16,
    );
    form(
      o,
      jade,
      [
        ring(3.4, 2.98, 2.1),
        ring(4.1, 2.75, 1.95),
        ring(4.75, 2.1, 1.55),
        ring(5.2, 1.2, 0.9),
        ring(5.34, 0, 0),
      ],
      16,
    );
    const plate = (a, y, w, d, tilt, r, c) =>
      cone(o, c, w * sin(a), y, mid + d * cos(a), r, 0.16, 0.8, 6).rotation.set(
        tilt,
        a,
        0,
        "YXZ",
      );
    for (let i = 0; i < 9; i++) {
      const a = 0.62 + (i * (2 * pi - 1.24)) / 8;
      plate(a, 4.2, 2.72, 1.94, 1.1, 0.5, i % 2 ? 0x49b896 : deep);
    }
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + 0.5;
      plate(a, 4.93, 1.62, 1.22, 0.55, 0.42, i % 2 ? deep : 0x62c9a2);
    }
    mount(o, 0, 5.72, -1.5, 0, (lotus) => {
      for (let i = 0; i < 8; i++) {
        const a = (i * pi) / 4,
          x = sin(a),
          z = cos(a);
        const petal = (c, r, y, w, h, tilt) =>
          piece(lotus, leaf, c, r * x, y, r * z, w, h, w * 0.67).rotation.set(
            tilt,
            a,
            0,
            "YXZ",
          );
        petal(i % 2 ? 0xf56597 : 0xffa0af, 0.55, 0, 0.3, 0.72, 0.75);
        if (i % 2) petal(0xffd3dc, 0.24, 0.23, 0.2, 0.6, 0.3);
      }
      rock(lotus, shine(0xffed90, 1.6), 0, 0.28, 0, 0.26, 0.3, 0.26);
    });
    const neck = [
      [0, 4.7, -0.25, 0.62],
      [0, 5.45, 0.35, 0.5],
    ];
    limb(o, skin, neck, 9);
    oval(o, skin, 0, 5.72, 0.62, 0.76, 0.6, 0.72);
    oval(o, 0xb9dcb4, 0, 5.5, 0.86, 0.58, 0.34, 0.56);
    for (const s of sides) {
      rock(o, 0xffffff, s * 0.34, 5.92, 1.17, 0.2, 0.23, 0.13);
      rock(o, ink, s * 0.33, 5.91, 1.28, 0.11, 0.15, 0.07);
      rock(o, 0xffffff, s * 0.33 + 0.04, 5.97, 1.34, 0.035, 0.035, 0.03);
      rock(o, 0xff9f9a, s * 0.5, 5.62, 1.18, 0.13, 0.09, 0.09);
      box(o, ink, s * 0.12, 5.45, 1.4, 0.24, 0.05, 0.05).rotation.z = s * 0.3;
    }
    return { y: 4.2, z: 0.95, top: 6.7 };
  },
};

// The ring around the round blue crystal over every way down.
export function setting(o, y, z) {
  disc(o, slate, 0, y, z - 0.06, 0.94, 0.16, 18);
  disc(o, gold, 0, y, z, 0.84, 0.12, 18);
}

// Pictures over the ways back up, as on the town gates: a child sees where
// each stairway leads.
const crests = {
  castle(o) {
    panel(
      o,
      gold,
      [
        [-0.5, -0.3],
        [-0.72, 0.45],
        [-0.3, 0.15],
        [0, 0.68],
        [0.3, 0.15],
        [0.72, 0.45],
        [0.5, -0.3],
      ],
      0,
      0.05,
    );
    box(o, cream, 0, -0.42, 0.03, 1.04, 0.13, 0.06);
    box(o, 0xd22e32, 0, 0.05, 0.06, 0.22, 0.22, 0.04).rotation.z = pi / 4;
  },
  farm(o) {
    box(o, gold, 0, -0.08, 0, 0.1, 1.3, 0.05);
    for (let i = 0; i < 3; i++)
      for (const s of sides)
        box(
          o,
          cream,
          s * 0.24,
          -0.24 + i * 0.31,
          0.02,
          0.2,
          0.44,
          0.05,
        ).rotation.z = -s * 0.91;
    box(o, gold, 0, 0.6, 0.02, 0.26, 0.26, 0.05).rotation.z = pi / 4;
  },
  forest(o) {
    box(o, gold, 0, -0.42, 0, 0.18, 0.6, 0.05);
    for (let i = 0; i < 3; i++) {
      const w = 0.66 - i * 0.13,
        y = -0.4 + i * 0.33;
      const tier = [
        [-w, y],
        [w, y],
        [0, y + 0.62],
      ];
      panel(o, i % 2 ? 0xd3f2b4 : cream, tier, 0.02 + i * 0.012, 0.02);
    }
  },
  peaks(o) {
    [
      [0.33, -0.48, 0.5, 0.78],
      [-0.16, -0.5, 0.62, 1.14],
    ].forEach(([x, y, w, h], k) => {
      const at = (points) => points.map(([a, b]) => [x + a * w, y + b * h]);
      const peak = [
          [-1, 0],
          [1, 0],
          [0, 1],
        ],
        cap = [
          [-0.45, 0.55],
          [-0.15, 0.42],
          [0.1, 0.56],
          [0.45, 0.55],
          [0, 1],
        ];
      panel(o, k ? 0x7fa6d8 : 0x35507f, at(peak), k * 0.03, 0.03);
      panel(o, 0xffffff, at(cap), 0.02 + k * 0.03, 0.02);
    });
  },
  marsh(o) {
    const petal = (tint, level, points) =>
      panel(o, tint, points, level * 0.014, 0.014);
    for (const s of sides) {
      petal(0xf26e92, 0, [
        [0, -0.43],
        [s * 0.5, -0.4],
        [s * 0.88, 0.19],
        [s * 0.4, 0.14],
      ]);
      petal(0xffb2c6, 1, [
        [0, -0.43],
        [s * 0.42, -0.2],
        [s * 0.52, 0.55],
        [s * 0.1, 0.25],
      ]);
    }
    petal(0xfff4dd, 2, [
      [0, -0.42],
      [0.23, 0.03],
      [0, 0.76],
      [-0.23, 0.03],
    ]);
    disc(o, gold, 0, -0.24, 0.06, 0.17, 0.03, 8);
  },
};
export const lands = {
  castle: { field: slate, sky: 0x8fdcff, trim: [cream, 0xdcbf9d] },
  farm: { field: 0x237658, sky: 0xffe48a, trim: [0xb8743f, oak] },
  forest: { field: 0x31609a, sky: 0x86efd0, trim: [0x8a6552, 0x6d4c42] },
  peaks: { field: 0xc7503c, sky: 0xd6f1ff, trim: [snow, 0xe2a95c] },
  marsh: { field: 0x047976, sky: 0xb2ffd2, trim: [0x9dc6a2, 0x7f9d92] },
};
// What stands on either side of each stairway.
const markers = {
  castle(o, s) {
    box(o, 0xd22e32, 0, 1.35, 0.04, 0.36, 1.4, 0.05);
    box(o, gold, 0, 2.08, 0.06, 0.44, 0.09, 0.08);
  },
  farm(o) {
    for (let i = -1; i <= 1; i++)
      piece(
        o,
        leaf,
        0xffc832,
        i * 0.12,
        0.75,
        0.08,
        0.09,
        0.62,
        0.07,
      ).rotation.z = -i * 0.2;
  },
  forest(o, s) {
    toadstool(o, s > 0 ? 0x5ad9ff : 0xffa04f, 0, 0, 0.08, 0.75);
  },
  peaks(o, s) {
    shard(o, cyan, 0, 0.45, 0.04, 0.6, -s * 0.2);
    shard(o, rose, s * 0.16, 0.3, 0.08, 0.4, -s * 0.5);
  },
  marsh(o) {
    for (let i = 0; i < 5; i++)
      piece(
        o,
        leaf,
        i % 2 ? 0xffa0af : 0xf56597,
        0.17 * sin(i * 1.26),
        0.35,
        0.08 + 0.17 * cos(i * 1.26),
        0.13,
        0.38,
        0.1,
      );
  },
};
// The arch around a stairway up, set in the wall of its cave. It stands
// back so that nobody can touch it before the stairs take over.
export const stairs = -1.1;
export function gateway(o, id) {
  const { field, trim } = lands[id];
  const stone = [
    [2.5, 0],
    [2.55, 2.3],
    [2, 3.9],
    [0, 4.5],
  ];
  shell(o, 0x6b6078, stone, -2.3, stairs, -2.3);
  wedges(o, trim, 0.42, stairs - 0.1, 0.22);
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const w = i % 2 ? 0.44 : 0.52;
      box(
        o,
        trim[i % 2],
        s * (half + w / 2),
        0.27 + 0.54 * i,
        stairs,
        w,
        0.52,
        0.24,
      );
    }
    lantern(o, s * 2.28, 2.55, stairs + 0.2, 1.4);
    mount(o, s * 2.28, 0, stairs, 0, (f) => markers[id](f, s));
  }
  for (const [r, c, z] of [
    [1.08, slate, 0.06],
    [0.98, gold, 0.1],
    [0.88, field, 0.13],
  ])
    disc(o, c, 0, 4.42, stairs + z, r, 0.06, 18);
  mount(o, 0, 4.42, stairs + 0.17, 0, crests[id]);
}
