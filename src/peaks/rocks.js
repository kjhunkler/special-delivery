import { box, cone, piece, rock } from "../model.js";
import { mount } from "../village/details.js";
import { leaf } from "../village/crops.js";
import { clump, column, lantern, shine } from "../forest/flora.js";

const sides = [-1, 1];
export const gold = 0xe2a95c,
  amber = 0xc98848,
  rust = 0xa86a48,
  cream = 0xf4cf90,
  snow = 0xf6faff,
  turf = 0xa4bb52;

// Layered rock, from [bottom, top, radius, colour, x, z] for each bed. Every
// bed ends in a little shelf on which the next one stands.
function beds(o, list, w = 1, d = 1, n = 8) {
  list.forEach(([low, high, r, tint, x = 0, z = 0], i) => {
    piece(
      o,
      column(
        [
          [low, r * 1.04],
          [high, r * 0.95],
          [high + 0.001, r * 0.4],
        ],
        n,
        0.12,
      ),
      tint,
      x,
      0,
      z,
      w,
      1,
      d,
    ).rotation.y = i * 0.23;
    piece(
      o,
      column(
        [
          [high, r * 0.41],
          [high + 0.001, 0],
        ],
        n,
        0,
      ),
      tint,
      x,
      0,
      z,
      w,
      1,
      d,
    ).rotation.y = i * 0.23;
  });
}

// Drawn one unit wide and high, then stretched over each footprint.
export const bluff = (top) => (o) =>
  beds(o, [
    [-0.35, 0.2, 1.03, rust],
    [0.2, 0.42, 0.96, gold],
    [0.42, 0.55, 1, cream],
    [0.55, 0.78, 0.85, amber, 0.06, -0.04],
    [0.78, 0.93, 0.8, gold, 0.08, -0.06],
    [0.93, 1, 0.76, top, 0.08, -0.06],
  ]);

// A wind-carved column with a heavy cap that looks about to fall off.
export const pillar = (top) => (o) =>
  beds(o, [
    [-0.25, 0.14, 1.03, rust],
    [0.14, 0.3, 0.9, amber],
    [0.3, 0.4, 0.96, cream],
    [0.4, 0.58, 0.76, gold, 0.05],
    [0.58, 0.68, 0.64, amber, 0.08],
    [0.68, 0.9, 1.02, gold, 0.1, 0.04],
    [0.9, 1, 0.84, top, 0.1, 0.04],
  ]);

// A length of the cliffs that close the land. Local +Z faces away from it.
export const cliffSize = { w: 2.9, d: 1.7, top: 5.2 };
export const cliff = (top) => (o) => {
  beds(
    o,
    [
      [-2.6, 1.1, 1, rust, 0, 1.7],
      [1.1, 1.9, 0.95, gold, 0.1, 1.9],
      [1.9, 2.4, 0.98, cream, 0.1, 2],
      [2.4, 3.9, 0.84, amber, -0.3, 2.3],
      [3.9, 4.8, 0.76, gold, -0.4, 2.5],
      [4.8, 5.1, 0.72, top, -0.4, 2.5],
    ],
    2.9,
    1.6,
    7,
  );
  rock(o, amber, 1.9, 0.35, 0.5, 0.8, 0.7, 0.6).rotation.y = 1;
  clump(o, gold, -2, 0.2, 0.45, 0.6, 0.6, 0.5);
  clump(o, top, 1.5, 1.98, 0.75, 0.75, 0.16, 0.35);
};

// Snowy summits behind the cliffs.
export function summit(o) {
  const at = (y, r, x = 0, z = 0) => [y, r, x, z];
  piece(
    o,
    column([at(-3, 5.6), at(3.2, 4.2, 0.2), at(7.2, 2.7, -0.2, 0.2)], 8, 0.2),
    0xbd8559,
  );
  piece(o, column([at(7.2, 2.76, -0.2, 0.2), at(9, 2, 0.1)], 8, 0.2), cream);
  piece(o, column([at(9, 2.06, 0.1), at(11.2, 1, 0.3), at(13.6, 0)], 8), snow);
  mount(o, 3.4, 0, 0.8, 0, (f) => {
    piece(f, column([at(-3, 3), at(4.6, 1.6)], 7, 0.3), 0xa9724f);
    piece(f, column([at(4.6, 1.66), at(7.4, 0)], 7, 0.3), snow);
  });
}

export function boulder(o) {
  rock(o, gold, 0, 0.5, 0, 1.02, 0.92, 0.98);
  rock(o, cream, 0.12, 0.98, -0.05, 0.72, 0.5, 0.7).rotation.y = 1;
  clump(o, rust, 0.72, 0.12, 0.42, 0.42, 0.45, 0.4);
}

export function stone(o) {
  rock(o, amber, 0, 0.42, 0, 1, 0.62, 0.95);
  clump(o, turf, 0.15, 0.92, 0, 0.62, 0.22, 0.6);
}

// The wind has bent every tree the same way.
export const pineSize = 0.33,
  pineLeaves = { low: 1.5, top: 5.6, w: 1.25 };
export function bentPine(o) {
  piece(
    o,
    column(
      [
        [-0.5, 0.42],
        [0.5, 0.28, 0.02],
        [2.4, 0.19, 0.3],
        [4.8, 0.06, 1.15],
      ],
      6,
    ),
    0x8a5138,
  );
  for (let i = 0; i < 4; i++) {
    const y = 2 + i * 0.95,
      x = 0.32 + i * 0.12 + i * i * 0.075;
    cone(
      o,
      [0x2c7758, 0x388a62, 0x4c9f68, 0x74b878][i],
      x,
      y,
      0,
      1.35 - i * 0.25,
      1.35,
      0,
      7,
    ).rotation.z = -0.16 - 0.09 * i;
  }
}

export function flowers(o) {
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4,
      r = 0.09 + 0.055 * i,
      x = r * Math.sin(a),
      z = r * Math.cos(a),
      h = 0.18 + 0.05 * (i % 3);
    piece(
      o,
      leaf,
      i % 2 ? 0x6f9f43 : 0x8fb64c,
      x,
      h * 0.45,
      z,
      0.07,
      h * 0.6,
      0.05,
    );
    piece(
      o,
      leaf,
      [0xffffff, 0x4c78ff, 0xff6fae, 0xffd23f, 0xffffff][i],
      x,
      h + 0.03,
      z,
      0.12,
      0.05,
      0.12,
    ).rotation.y = i;
  }
}

export function tuft(o) {
  for (let i = -1; i <= 1; i++)
    piece(
      o,
      leaf,
      i ? 0xa9ad45 : 0xcbb950,
      i * 0.1,
      0.15,
      0.03 * i,
      0.045,
      0.24,
      0.045,
    ).rotation.z = -i * 0.42 - 0.16;
}

// Faces carved by nobody knows whom, each with a glowing sign.
export function rune(o) {
  piece(
    o,
    column(
      [
        [-0.5, 0.45],
        [0.9, 0.39],
        [1.75, 0.29, 0.05],
        [2, 0.02, 0.09],
      ],
      6,
      0.08,
    ),
    0x97908f,
  );
  clump(o, turf, 0.05, 0.03, 0.05, 0.6, 0.14, 0.55);
  mount(o, 0, 1.06, 0.37, 0, (f) => {
    const glow = shine(0x3fd9ff, 1.8);
    for (const [x, y, w, h, turn] of [
      [0, 0, 0.055, 0.6, 0],
      [0.09, 0.19, 0.055, 0.27, 0.8],
      [-0.09, 0.02, 0.055, 0.27, -0.8],
      [0.09, -0.12, 0.055, 0.27, 0.8],
    ])
      box(f, glow, x, y, 0, w, h, 0.07).rotation.z = turn;
  });
}

export function cairn(o) {
  for (const [y, r, c, x] of [
    [0.1, 0.42, rust, 0],
    [0.36, 0.35, gold, 0.03],
    [0.6, 0.29, cream, -0.03],
    [0.81, 0.23, amber, 0.02],
  ])
    clump(o, c, x, y, 0, r, 0.19, r * 0.95).rotation.y = y * 5;
  cone(o, 0x5b3632, 0, 0.98, 0, 0.13, 0.09, 1, 6);
  lantern(o, 0, 1.24, 0, 1.2);
}

export function crystal(o, { c, r }) {
  mount(o, 0, 0, 0, 0, (f) => {
    for (const [x, z, h, w, lean] of [
      [0, 0, 1.5, 0.24, 0.05],
      [0.3, 0.1, 0.95, 0.17, -0.42],
      [-0.28, 0.12, 1.05, 0.18, 0.4],
      [0.05, 0.32, 0.62, 0.14, -0.1],
      [-0.08, -0.3, 0.8, 0.15, 0.15],
    ]) {
      const s = r / 0.5;
      const shard = piece(
        f,
        prism,
        shine(c, h > 1 ? 1.25 : 1.6),
        x * s,
        -0.15,
        z * s,
        w * s,
        h * s,
        w * s,
      );
      shard.rotation.z = lean;
      shard.rotation.y = x * 4;
    }
    clump(f, 0x8d7a86, 0.12, 0.05, 0.05, r * 1.05, 0.2, r);
  });
}
const prism = column(
  [
    [0, 0.8],
    [0.72, 1],
    [1.15, 0],
  ],
  5,
  0,
);

// A drifting cloud, flat underneath.
export function cloud(o) {
  for (const [x, y, z, r] of [
    [0, 0.3, 0, 1.7],
    [1.7, 0.05, 0.3, 1.25],
    [-1.8, 0, -0.2, 1.3],
    [0.6, 0.1, 1, 1.2],
    [-0.7, 0.9, -0.1, 1.1],
    [2.8, -0.15, 0, 0.75],
  ])
    clump(o, y > 0.5 ? 0xffffff : 0xf1f7ff, x, y, z, r, r * 0.56, r * 0.85);
}

export function goat(o) {
  const wool = 0xfff6e4,
    dark = 0x6a4a45;
  rock(o, wool, 0, 0.62, -0.05, 0.3, 0.29, 0.45);
  clump(o, 0xf1dfc4, 0, 0.78, -0.3, 0.2, 0.17, 0.2);
  for (const s of sides)
    for (const z of [0.2, -0.3]) {
      cone(o, wool, s * 0.16, 0.26, z, 0.065, 0.5, 1.2, 5);
      box(o, dark, s * 0.16, 0.04, z + 0.02, 0.12, 0.1, 0.14);
    }
  rock(o, wool, 0, 0.95, 0.36, 0.17, 0.27, 0.18).rotation.x = 0.35;
  rock(o, wool, 0, 1.16, 0.53, 0.18, 0.18, 0.25);
  clump(o, 0xf0bfae, 0, 1.09, 0.75, 0.1, 0.09, 0.07);
  piece(o, leaf, 0xf1dfc4, 0, 0.91, 0.65, 0.05, 0.16, 0.05);
  for (const s of sides) {
    piece(o, leaf, 0x2c2030, s * 0.12, 1.21, 0.69, 0.035, 0.045, 0.03);
    piece(
      o,
      leaf,
      0xe7c9a8,
      s * 0.25,
      1.17,
      0.45,
      0.14,
      0.045,
      0.07,
    ).rotation.z = -s * 0.35;
    for (let i = 0; i < 3; i++)
      box(
        o,
        i % 2 ? 0x8d6b55 : 0xa98566,
        s * (0.08 + i * 0.03),
        1.37 + i * 0.09 - i * i * 0.02,
        0.45 - i * 0.12,
        0.07,
        0.1,
        0.14 - i * 0.02,
      ).rotation.x = -0.5 - i * 0.35;
  }
  piece(o, leaf, wool, 0, 0.85, -0.52, 0.07, 0.14, 0.07).rotation.x = -0.5;
  // A bell on a red collar.
  cone(o, 0xd8412f, 0, 0.86, 0.36, 0.19, 0.07, 1, 7).rotation.x = 0.35;
  clump(o, 0xffbf3a, 0, 0.76, 0.53, 0.07, 0.08, 0.07);
}

// A giant who sat down long ago. Moss for hair, closed eyes, a kind mouth.
export function sleeper(o) {
  const skin = 0xcda274,
    pale = 0xe3bd8c,
    dusk = 0x9c7056;
  rock(o, dusk, 0, 0.1, -0.35, 1.85, 1.5, 1.5);
  rock(o, skin, 0, 1.6, 0, 1.55, 1.75, 1.25).rotation.y = 0.32;
  rock(o, pale, 0, 0.75, 0.55, 1.12, 0.8, 0.85).rotation.y = 0.3;
  for (const s of sides) {
    rock(o, pale, s * 0.82, 1.35, 0.78, 0.5, 0.42, 0.42);
    box(o, dusk, s * 0.55, 2.27, 1.1, 0.95, 0.26, 0.42).rotation.z = s * 0.14;
    // Heavy lids over contented eyes.
    rock(o, pale, s * 0.53, 1.95, 1.06, 0.37, 0.24, 0.24);
    for (let i = -1; i <= 1; i++)
      box(
        o,
        0x553c3d,
        s * 0.53 + i * 0.2,
        1.83 + 0.06 * i * i,
        1.29 - 0.05 * i * i,
        0.24,
        0.07,
        0.07,
      ).rotation.z = i * 0.42;
    clump(o, skin, s * 1.58, 1.55, 0, 0.27, 0.52, 0.4);
  }
  rock(o, skin, 0, 1.58, 1.28, 0.3, 0.52, 0.42);
  for (let i = -2; i <= 2; i++)
    box(
      o,
      0x553c3d,
      i * 0.2,
      0.83 + 0.045 * i * i,
      1.4 - 0.035 * i * i,
      0.24,
      0.085,
      0.08,
    ).rotation.z = i * 0.24;
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.48;
    clump(
      o,
      i % 2 ? turf : 0x7fa14a,
      1.2 * Math.sin(a),
      3 + 0.25 * Math.cos(a) - 0.1 * (i % 2),
      0.35 * Math.cos(a),
      0.55,
      0.42,
      0.85,
    ).rotation.y = i;
  }
  for (const [x, y, z, c] of [
    [-0.5, 3.62, 0.5, 0xffffff],
    [0.35, 3.68, 0.55, 0xff7fb5],
    [0.95, 3.3, 0.6, 0xffd34a],
  ])
    piece(o, leaf, c, x, y, z, 0.16, 0.1, 0.16);
  // Arms folded in front.
  for (const s of sides)
    rock(
      o,
      s > 0 ? skin : dusk,
      s * 0.85,
      0.12,
      0.95,
      0.85,
      0.42,
      0.5,
    ).rotation.y = s * 0.4;
}
