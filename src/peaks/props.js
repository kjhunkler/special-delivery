import { box, cone, piece, rock } from "../model.js";
import { beam, disc, mount, panel } from "../village/details.js";
import { leaf } from "../village/crops.js";
import { clump, column, flame, lantern, shine } from "../forest/flora.js";
import { sign as forestSign } from "../forest/props.js";
import { amber, cream, crystal, gold, rust, turf } from "./rocks.js";

const pi = Math.PI,
  sides = [-1, 1];
const oak = 0x9d5f38,
  chestnut = 0x5f3a33,
  ink = 0x2c2230,
  iron = 0x4a5468,
  ivory = 0xfff0d2,
  brass = 0xffbf3a;

// A cracked block of a face with burning eyes: golems this way.
function golemFace(o) {
  box(o, 0x8f8a92, 0, 0.02, 0.03, 0.66, 0.6, 0.1);
  box(o, 0xb3adb0, 0, 0.27, 0.06, 0.74, 0.15, 0.1);
  box(o, 0xa7a1a6, 0, -0.27, 0.06, 0.54, 0.15, 0.1);
  for (const s of sides) {
    box(o, 0x77727c, s * 0.38, 0, 0.02, 0.13, 0.26, 0.09);
    box(o, ink, s * 0.16, 0.08, 0.09, 0.22, 0.17, 0.03);
    box(o, shine(0xffc02a, 1.6), s * 0.15, 0.07, 0.11, 0.14, 0.09, 0.03);
    box(o, 0x6d6873, s * 0.17, 0.19, 0.12, 0.27, 0.07, 0.05).rotation.z =
      s * 0.36;
  }
  box(o, 0x9c969c, 0, -0.03, 0.12, 0.12, 0.17, 0.07);
  box(o, ink, 0, -0.17, 0.09, 0.4, 0.09, 0.03);
  for (const x of [-0.12, 0, 0.12])
    box(o, ivory, x, -0.155, 0.11, 0.07, 0.06, 0.02);
  for (const [x, y, a] of [
    [0.22, 0.31, 0.5],
    [0.17, 0.25, -0.6],
  ])
    box(o, ink, x, y, 0.115, 0.03, 0.11, 0.015).rotation.z = a;
}

export function sign(o, { picture }) {
  if (picture === "lantern") return forestSign(o, { picture });
  box(o, chestnut, 0, 0.6, -0.04, 0.17, 1.7, 0.15);
  // Painted on both sides for a child coming back the other way.
  for (const yaw of [0, pi])
    mount(o, 0, 1.5, 0, yaw, (f) => {
      const board = (k, tint, z) =>
        panel(
          f,
          tint,
          [
            [0, -0.78],
            [0.76, 0.02],
            [0.05, 0.8],
            [-0.76, -0.02],
          ].map(([x, y]) => [x * k, y * k]),
          z,
          0.05,
        );
      board(1.08, 0x7a2433, 0.02);
      board(0.95, 0xf0563f, 0.05);
      mount(f, 0, 0, 0.09, 0, (g) => golemFace(g));
    });
}

// Tor's red mountain tent. The opening faces +Z.
export function tent(o) {
  const red = 0xe4543a;
  panel(
    o,
    red,
    [
      [-1.2, -0.1],
      [1.2, -0.1],
      [0.08, 1.95],
      [-0.08, 1.95],
    ],
    -1.2,
    2.4,
  );
  for (const [w, h, c, z] of [
    [0.92, 1.6, ivory, 1.2],
    [0.7, 1.28, 0x4b2b3a, 1.23],
  ])
    panel(
      o,
      c,
      [
        [-w, 0],
        [w, 0],
        [0, h],
      ],
      z,
      0.03,
    );
  for (const s of sides) {
    beam(o, chestnut, s * 1.28, -0.1, -s * 0.2, 2.25, 1.27, 0.09);
    beam(o, chestnut, s * 1.28, -0.1, -s * 0.2, 2.25, -1.27, 0.09);
    for (const z of [-0.75, 0.75])
      beam(o, ivory, s * 1.24, -0.02, s * 0.06, 2.02, z, 0.05, 0.3);
  }
  // A rolled blanket and a mountain painted over the entrance.
  disc(o, 0x4aa3b8, 0.1, 0.17, 1.3, 0.16, 0.6, 9);
  panel(
    o,
    0x5b8fc4,
    [
      [-0.36, 0],
      [0, 0.52],
      [0.36, 0],
    ].map(([x, y]) => [x, y + 1.35]),
    1.29,
    0.04,
  );
  panel(
    o,
    0xffffff,
    [
      [-0.13, 0.33],
      [0, 0.52],
      [0.13, 0.33],
    ].map(([x, y]) => [x, y + 1.35]),
    1.33,
    0.03,
  );
}

export function telescope(o) {
  for (let i = 0; i < 3; i++)
    mount(o, 0, 0, 0, i * 2.094, (f) => {
      box(f, chestnut, 0, 0.5, 0.22, 0.06, 1.12, 0.06).rotation.x = -0.4;
    });
  mount(o, 0, 1.12, 0, 0, (f) => {
    for (const [z, r, h, c] of [
      [0.42, 0.14, 0.5, brass],
      [0, 0.11, 0.5, 0x2f6fa0],
      [-0.36, 0.08, 0.4, brass],
      [0.68, 0.17, 0.07, ivory],
      [0.7, 0.13, 0.08, 0x9fe4ff],
    ]) {
      const tube = cone(f, c, 0, 0.3 * z, z * 0.95, r, h, 1, 9);
      tube.rotation.x = pi / 2 - 0.3;
    }
  });
  clump(o, iron, 0, 1.03, 0, 0.11, 0.11, 0.11);
}

export function flag(o) {
  cone(o, chestnut, 0, 2.1, 0, 0.075, 4.6, 0.6, 6);
  for (let i = 0; i < 5; i++)
    clump(
      o,
      i % 2 ? gold : rust,
      0.22 * Math.sin(i * 1.26),
      0.06,
      0.22 * Math.cos(i * 1.26),
      0.19,
      0.17,
      0.19,
    );
  panel(
    o,
    0x2f7fc0,
    [
      [0, 4.3],
      [1.7, 4.1],
      [1.35, 3.62],
      [1.7, 3.1],
      [0, 3.15],
    ],
    -0.03,
    0.06,
  );
  // The white mountain works from both sides.
  for (const z of [-0.05, 0.035])
    panel(
      o,
      0xffffff,
      [
        [0.25, 3.36],
        [0.68, 4.02],
        [0.84, 3.76],
        [0.95, 3.9],
        [1.24, 3.4],
      ],
      z,
      0.015,
    );
  clump(o, brass, 0, 4.45, 0, 0.13, 0.13, 0.13);
}

export function campfire(o) {
  for (let i = 0; i < 8; i++)
    clump(
      o,
      i % 2 ? rust : cream,
      0.44 * Math.sin(i * 0.785),
      0.07,
      0.44 * Math.cos(i * 0.785),
      0.16,
      0.15,
      0.15,
    );
  for (let i = 0; i < 3; i++) {
    const log = cone(o, chestnut, 0, 0.17, 0, 0.09, 0.76, 0.8, 5);
    log.rotation.order = "YXZ";
    log.rotation.set(1.35, i * 1.05, 0);
  }
  flame(o);
  // A kettle on a hook.
  for (const s of sides) beam(o, iron, s * 0.62, 0, s * 0.02, 1.45, 0, 0.055);
  box(o, iron, 0, 1.2, 0, 0.03, 0.4, 0.03);
  rock(o, 0x3f8fa8, 0, 0.94, 0, 0.21, 0.18, 0.21);
}

export function packs(o) {
  box(o, 0x3f8a72, -0.12, 0.36, 0, 0.6, 0.72, 0.42);
  box(o, 0xe8a03a, -0.12, 0.66, 0.03, 0.64, 0.22, 0.44);
  cone(o, 0xd9573f, -0.12, 0.86, 0, 0.14, 0.72, 1, 8).rotation.z = pi / 2;
  box(o, ivory, -0.12, 0.28, 0.23, 0.36, 0.28, 0.06);
  for (let i = 0; i < 3; i++)
    cone(
      o,
      i % 2 ? ivory : 0xe9bd72,
      0.36,
      0.07 + i * 0.1,
      0.12,
      0.25,
      0.1,
      1,
      9,
    );
  // Two walking sticks lean on the packs.
  for (const s of sides)
    box(o, oak, 0.1 + s * 0.08, 0.66, -0.3, 0.045, 1.35, 0.045).rotation.z =
      s * 0.13;
}

// Rough hill, timber frame and a warm glow inside. The mouth faces +Z.
function tunnel(o, w, h, glow) {
  const arch = [
    [-w, -0.3],
    [w, -0.3],
    [w * 0.94, h * 0.62],
    [w * 0.5, h],
    [-w * 0.5, h],
    [-w * 0.94, h * 0.62],
  ];
  panel(o, ink, arch, 0, 0.05);
  panel(
    o,
    glow,
    arch.map(([x, y]) => [x * 0.55, y * 0.6]),
    0.03,
    0.04,
  );
}
function hill(o, w, tones) {
  for (const s of sides) {
    rock(o, tones[0], s * w * 0.78, 0.9, 0, 1.05, 1.9, 1.6).rotation.y = s;
    rock(o, tones[1], s * w * 0.55, 2.5, -0.3, 1.35, 1.25, 1.5).rotation.y =
      s * 2;
    clump(o, tones[2], s * w * 0.92, 0.2, 1.25, 0.6, 0.6, 0.5);
  }
  rock(o, tones[1], 0, 3.1, -0.1, 1.5, 1.1, 1.55);
  rock(o, tones[3], 0.15, 3.85, -0.1, 1.25, 0.42, 1.25);
  rock(o, tones[0], 0, 1.4, -0.8, w * 0.8, 1.9, 1.1);
}

export function mine(o) {
  hill(o, 2.4, [amber, gold, rust, turf]);
  mount(o, 0, 0, 1.12, 0, (f) => {
    tunnel(f, 1.02, 2.2, 0x7a4a2e);
    for (const s of sides) {
      beam(f, oak, s * 1.12, -0.2, s * 1, 2.35, 0.3, 0.28);
      beam(f, chestnut, s * 0.98, 1.7, s * 0.45, 2.3, 0.32, 0.15);
    }
    box(f, oak, 0, 2.45, 0.3, 2.75, 0.32, 0.34);
    // Crossed picks over a gem say whose door this is.
    for (const s of sides) {
      box(f, 0xe3b273, 0, 2.86, 0.5, 0.1, 1.2, 0.08).rotation.z = s * 0.8;
      mount(f, s * 0.42, 3.27, 0.52, 0, (g) => {
        piece(g, leaf, 0xb9d2df, 0, 0, 0, 0.4, 0.11, 0.08).rotation.z =
          -s * 0.8;
      });
    }
    piece(f, leaf, shine(0x54e0ff, 1.5), 0, 2.85, 0.6, 0.21, 0.27, 0.1);
    lantern(f, -0.72, 1.95, 0.62, 1.1);
    lantern(f, 0.72, 1.95, 0.62, 1.1);
  });
  for (const [x, z, c] of [
    [1.85, 1.35, 0xff7ad9],
    [-1.95, 1.3, 0x54e0ff],
  ])
    mount(o, x, 0.1, z, 0, (f) => crystal(f, { c, r: 0.36 }));
  mount(o, 1.1, 3.1, 0.95, 0, (f) => crystal(f, { c: 0xffc04a, r: 0.35 }));
}

export function rails(o, length) {
  for (let i = 0; i <= length / 0.55; i++)
    box(o, chestnut, 0, 0.03, i * 0.55, 1.05, 0.06, 0.17);
  for (const s of sides)
    box(o, 0x9fb2c4, s * 0.34, 0.085, length / 2, 0.07, 0.07, length + 0.2);
}

export function tub(o) {
  for (const s of sides)
    for (const z of sides)
      mount(o, s * 0.37, 0.24, z * 0.33, pi / 2, (f) =>
        disc(f, iron, 0, 0, 0, 0.17, 0.09, 9),
      );
  panel(
    o,
    0x7e5a48,
    [
      [-0.33, 0.27],
      [0.33, 0.27],
      [0.48, 0.85],
      [-0.48, 0.85],
    ],
    -0.52,
    1.04,
  );
  for (const z of sides) box(o, iron, 0, 0.82, z * 0.53, 1.02, 0.1, 0.06);
  for (const s of sides) box(o, iron, s * 0.49, 0.82, 0, 0.06, 0.1, 1.1);
  for (let i = 0; i < 9; i++)
    piece(
      o,
      leaf,
      shine([0x54e0ff, 0xff7ad9, 0xffc04a][i % 3], 1.35),
      0.28 * Math.sin(i * 2.4),
      0.92 + 0.05 * (i % 3),
      0.38 * Math.cos(i * 2.4),
      0.15,
      0.22,
      0.15,
    ).rotation.z = i;
}

export function cave(o) {
  hill(o, 2.3, [0xa8735a, 0xc48f63, 0x8c5f52, 0xe8c48c]);
  mount(o, 0, 0, 1.2, 0, (f) => tunnel(f, 1.15, 2.15, 0x4b3038));
  // Teeth of stone around the mouth, eyes over it.
  for (let i = -2; i <= 2; i++)
    piece(o, leaf, cream, i * 0.42, 2.2 - 0.09 * i * i, 1.42, 0.16, 0.34, 0.13);
  for (const s of sides) {
    piece(o, leaf, cream, s * 0.8, 0.1, 1.45, 0.2, 0.45, 0.16);
    piece(
      o,
      leaf,
      shine(0xffa52a, 1.6),
      s * 0.55,
      2.98,
      1.2,
      0.27,
      0.15,
      0.12,
    ).rotation.z = -s * 0.25;
  }
}

// Edel's cheese dairy: stone below, dark timber above, red shutters. The
// door faces +Z.
export function chalet(o) {
  const w = 1.9,
    d = 1.6;
  box(o, 0xd9c2a4, 0, 0.45, 0, 2 * w, 1.5, 2 * d);
  for (let i = 0; i < 8; i++)
    clump(
      o,
      i % 2 ? 0xbfa58a : 0xeed9ba,
      ((i % 4) - 1.5) * 0.95,
      0.25 + 0.55 * (i > 3),
      d,
      0.36,
      0.2,
      0.06,
    );
  panel(
    o,
    0x9a5a38,
    [
      [-w - 0.08, 1.15],
      [w + 0.08, 1.15],
      [w + 0.08, 2.25],
      [0, 3.7],
      [-w - 0.08, 2.25],
    ],
    -d - 0.06,
    2 * d + 0.12,
  );
  for (let i = 0; i < 4; i++)
    box(o, 0x7f4730, 0, 1.38 + i * 0.3, d + 0.07, 2 * w + 0.2, 0.05, 0.04);
  for (const s of sides) {
    beam(o, 0x6b4038, 0, 3.86, s * 2.55, 1.86, 0, 0.15, 2 * d + 0.95);
    for (let i = 0; i < 3; i++) {
      const t = (i + 0.5) / 3;
      box(
        o,
        i % 2 ? 0x8a5744 : 0xa36a4d,
        s * 2.55 * t,
        3.97 - 2 * t,
        0,
        1.13,
        0.1,
        2 * d + 0.85,
      ).rotation.z = -s * 0.66;
      // Stones keep the shingles from blowing away.
      clump(o, cream, s * 2.4 * t, 4.12 - 2 * t, 1.2 - i * 0.9, 0.2, 0.15, 0.2);
    }
  }
  mount(o, 0, 0, d, 0, (f) => {
    box(f, chestnut, -0.75, 0.82, 0.03, 1, 1.7, 0.1);
    box(f, 0x3f8fb0, -0.75, 0.78, 0.08, 0.8, 1.56, 0.08);
    // A round window like a cheese, with a slice missing.
    disc(f, 0xffce45, -0.75, 1.18, 0.14, 0.24, 0.05, 12);
    for (const [x, y, r] of [
      [-0.83, 1.24, 0.055],
      [-0.68, 1.1, 0.045],
      [-0.72, 1.28, 0.035],
    ])
      disc(f, 0xd98d1f, x, y, 0.17, r, 0.03, 7);
    for (const [x, y, s] of [
      [0.85, 0.95, 1],
      [0, 2.35, 0.85],
    ]) {
      box(f, ivory, x, y, 0.1, 0.72 * s, 0.68 * s, 0.08);
      box(f, 0xffc85e, x, y, 0.14, 0.56 * s, 0.52 * s, 0.05);
      box(f, ivory, x, y, 0.17, 0.06, 0.52 * s, 0.03);
      for (const a of sides)
        box(f, 0xd8412f, x + a * 0.52 * s, y, 0.13, 0.27 * s, 0.7 * s, 0.07);
      box(f, oak, x, y - 0.42 * s, 0.22, 0.95 * s, 0.16, 0.24);
      for (let i = -2; i <= 2; i++)
        piece(
          f,
          leaf,
          i % 2 ? 0xff5f7a : 0xffffff,
          x + i * 0.18 * s,
          y - 0.28 * s,
          0.24,
          0.12,
          0.13,
          0.12,
        );
    }
    // The bell of the oldest goat hangs under the gable.
    box(f, chestnut, 0, 3.12, 0.3, 0.1, 0.1, 0.55);
    cone(f, brass, 0, 2.94, 0.45, 0.17, 0.26, 0.6, 8);
  });
  box(o, 0xd9c2a4, 1.05, 3.5, -0.6, 0.55, 1.5, 0.55);
  box(o, rust, 1.05, 4.27, -0.6, 0.7, 0.14, 0.7);
}

export function cheeses(o) {
  for (const y of [0.32, 0.86]) box(o, oak, 0, y, 0, 0.62, 0.07, 1.05);
  for (const s of sides) box(o, chestnut, 0, 0.55, s * 0.5, 0.6, 1.1, 0.08);
  for (const [y, z, r, c] of [
    [0.47, -0.2, 0.26, 0xffc63a],
    [0.45, 0.28, 0.2, 0xffe49a],
    [1.02, -0.18, 0.27, 0xffd968],
    [1, 0.27, 0.2, 0xf0a530],
    [1.21, -0.17, 0.2, 0xffe49a],
  ])
    cone(o, c, 0, y, z, r, 0.2, 1, 11);
}

export function ledge(o, { w }) {
  for (let i = 0; i < 3; i++)
    box(
      o,
      [gold, amber, cream][i],
      (i - 1) * w * 0.66,
      0.2 + 0.03 * (i % 2),
      0,
      w * 0.68,
      0.75 + 0.06 * i,
      0.6 - 0.04 * i,
    ).rotation.y = (i - 1) * 0.07;
  for (const s of sides)
    clump(o, rust, s * w * 0.9, 0.12, 0.1, 0.32, 0.36, 0.34);
  clump(o, turf, -w * 0.3, 0.6, 0, 0.5, 0.1, 0.3);
}

// Posts and two sagging ropes between places given as [x, y, z].
export function ropes(o, spots) {
  spots.forEach(([x, y, z], i) => {
    cone(o, chestnut, x, y + 0.35, z, 0.1, 1.5, 0.85, 6);
    cone(o, 0xe04f3a, x, y + 1.03, z, 0.115, 0.13, 1, 6);
    const next = spots[i + 1];
    if (!next) return;
    for (const lift of [0.52, 0.93])
      for (let k = 0; k < 4; k++) {
        const at = (t) => [
          x + (next[0] - x) * t,
          y + lift + (next[1] - y) * t - 0.2 * 4 * t * (1 - t) * 0.8,
          z + (next[2] - z) * t,
        ];
        const a = at(k / 4),
          b = at((k + 1) / 4);
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          dz = b[2] - a[2],
          flat = Math.hypot(dx, dz);
        const rope = box(
          o,
          k % 2 ? 0xf0d09a : 0xd9ac6a,
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          (a[2] + b[2]) / 2,
          0.055,
          0.055,
          Math.hypot(flat, dy) + 0.02,
        );
        rope.rotation.order = "YXZ";
        rope.rotation.set(-Math.atan2(dy, flat), Math.atan2(dx, dz), 0);
      }
  });
}

// The fall comes down a dark cleft in the cliffs. Local +Z faces the land.
export const drop = 7.6;
export function falls(o) {
  for (const s of sides) {
    piece(
      o,
      column(
        [
          [-2, 1.35],
          [2.6, 1.15],
          [5.2, 0.95],
          [8.2, 0.7],
          [8.7, 0],
        ],
        7,
        0.2,
      ),
      s > 0 ? amber : gold,
      s * 1.95,
      0,
      -0.6,
    );
    rock(o, cream, s * 1.9, 3.1, 0.15, 0.9, 0.35, 0.7);
    rock(o, turf, s * 1.9, 8.5, -0.6, 0.85, 0.25, 0.8);
    for (let j = 0; j < 3; j++) {
      const tip = rock(
        o,
        [0x67ffff, 0xbd81ff, 0x5bbbea][j],
        s * (1.25 + j * 0.3),
        0.4,
        0.67,
        0.23,
        j === 1 ? 1.15 : 0.66,
        0.27,
      );
      tip.rotation.z = s * (1 - j) * 0.33;
    }
  }
  box(o, 0x8a5f52, 0, drop / 2 - 1, -1, 2.6, drop + 1.6, 1.1);
  box(o, 0x5cbdf0, 0, drop / 2 - 0.4, -0.29, 2.64, drop + 0.8, 0.12);
  box(o, 0x86d3f5, 0, drop, -0.6, 2.76, 0.16, 0.8);
  for (let i = 0; i < 7; i++)
    clump(o, 0xf4fdff, (i - 3) * 0.42, 0.12, 0.05, 0.36, 0.3, 0.35);
}

export function pool(o, { r }) {
  cone(o, rust, 0, -0.12, 0, r + 0.12, 0.42, 0.95, 14);
  cone(o, 0x3fa9e0, 0, 0.06, 0, r - 0.16, 0.12, 1, 14);
  cone(o, 0x7fd4f7, 0.2, 0.08, 0, r * 0.55, 0.12, 1, 12);
  for (let i = 0; i < 9; i++) {
    const a = pi * 0.95 + (i * pi * 1.1) / 8;
    clump(
      o,
      i % 2 ? gold : cream,
      (r - 0.05) * Math.sin(a),
      0.08,
      (r - 0.05) * Math.cos(a),
      0.3,
      0.26,
      0.3,
    );
  }
}
