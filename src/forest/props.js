import { box, cone, piece, rock } from "../model.js";
import { beam, disc, mount, panel } from "../village/details.js";
import { leaf } from "../village/crops.js";
import { clump, column, lantern, root, shine } from "./flora.js";

const pi = Math.PI,
  sides = [-1, 1];
const oak = 0x94583a,
  chestnut = 0x5b3632,
  cream = 0xffe6b8,
  ink = 0x271f31,
  straw = 0xe8b95a,
  moss = 0x4d9169,
  stone = 0x7f9096,
  slate = 0x5f6f7b,
  skin = 0x86b53c;

// A grinning goblin, as a picture on a sign, a totem or a banner.
export function goblinFace(o, x, y, z, s = 1) {
  for (const a of sides) {
    panel(
      o,
      0x6b9a34,
      [
        [x + a * 0.2 * s, y + 0.13 * s],
        [x + a * 0.62 * s, y + 0.24 * s],
        [x + a * 0.24 * s, y - 0.09 * s],
      ],
      z - 0.01,
      0.03,
    );
  }
  disc(o, skin, x, y, z + 0.02, 0.3 * s, 0.05, 9);
  for (const a of sides) {
    disc(
      o,
      shine(0xffe14a, 1.5),
      x + a * 0.12 * s,
      y + 0.06 * s,
      z + 0.05,
      0.085 * s,
      0.03,
      6,
    );
    piece(
      o,
      leaf,
      ink,
      x + a * 0.1 * s,
      y + 0.05 * s,
      z + 0.07,
      0.04 * s,
      0.05 * s,
      0.02,
    );
    box(
      o,
      0x4c7327,
      x + a * 0.13 * s,
      y + 0.155 * s,
      z + 0.06,
      0.17 * s,
      0.045 * s,
      0.03,
    ).rotation.z = a * 0.4;
  }
  box(o, 0x4a2430, x, y - 0.13 * s, z + 0.05, 0.28 * s, 0.09 * s, 0.03);
  for (const a of sides)
    piece(
      o,
      leaf,
      cream,
      x + a * 0.09 * s,
      y - 0.1 * s,
      z + 0.07,
      0.035 * s,
      0.07 * s,
      0.015,
    );
  piece(
    o,
    leaf,
    0x6b9a34,
    x,
    y - 0.02 * s,
    z + 0.08,
    0.05 * s,
    0.09 * s,
    0.05 * s,
  );
}

export function sign(o, { picture }) {
  const goblin = picture === "goblin";
  box(o, chestnut, 0, 0.72, -0.04, 0.17, 1.44, 0.15);
  // Painted on both sides for a child coming back the other way.
  for (const yaw of [0, pi])
    mount(o, 0, 1.5, goblin ? 0 : -0.04 + 0.04, yaw, (f) => {
      if (goblin) {
        // A jagged red warning.
        panel(
          f,
          0x7a2433,
          [
            [-0.66, -0.5],
            [0, -0.68],
            [0.66, -0.5],
            [0.6, 0.05],
            [0.7, 0.52],
            [0.05, 0.64],
            [-0.7, 0.5],
            [-0.6, 0],
          ],
          0.02,
          0.06,
        );
        panel(
          f,
          0xf0563f,
          [
            [-0.55, -0.41],
            [0, -0.56],
            [0.55, -0.41],
            [0.5, 0.05],
            [0.57, 0.42],
            [0.04, 0.53],
            [-0.57, 0.41],
            [-0.5, 0],
          ],
          0.06,
          0.04,
        );
        goblinFace(f, 0, 0, 0.12, 0.92);
      } else {
        box(f, chestnut, 0, 0, 0.05, 1.06, 1.06, 0.06);
        box(f, 0x2b6f9a, 0, 0, 0.09, 0.92, 0.92, 0.04);
        for (let i = 0; i < 8; i++)
          box(
            f,
            0xffd97a,
            0.35 * Math.sin((i * pi) / 4),
            0.35 * Math.cos((i * pi) / 4),
            0.12,
            0.05,
            0.15,
            0.02,
          ).rotation.z = (-i * pi) / 4;
        disc(f, shine(0xffc04a, 1.7), 0, 0, 0.12, 0.21, 0.05, 10);
        box(f, ink, 0, 0.22, 0.13, 0.27, 0.07, 0.04);
        box(f, ink, 0, -0.21, 0.13, 0.27, 0.07, 0.04);
      }
    });
}

export function lampPost(o) {
  cone(o, slate, 0, 0.12, 0, 0.24, 0.24, 0.75, 6);
  cone(o, chestnut, 0, 1.3, 0, 0.09, 2.6, 0.7, 6);
  beam(o, chestnut, -0.08, 2.42, 0.56, 2.56, 0, 0.09);
  beam(o, oak, 0, 2.06, 0.34, 2.5, 0, 0.06);
  lantern(o, 0.5, 2.15, 0, 1.15);
}

export function campfire(o) {
  for (let i = 0; i < 8; i++)
    clump(
      o,
      i % 2 ? slate : stone,
      0.46 * Math.sin(i * 0.785),
      0.09,
      0.46 * Math.cos(i * 0.785),
      0.17,
      0.15,
      0.15,
    ).rotation.y = i;
  for (let i = 0; i < 3; i++) {
    const log = cone(o, chestnut, 0, 0.17, 0, 0.09, 0.78, 0.8, 5);
    log.rotation.order = "YXZ";
    log.rotation.set(1.35, i * 1.05, 0);
  }
  disc(o, shine(0xff6a22, 1.8), 0, 0.05, 0, 0.3, 0.05, 8);
}

// White cloth, tinted per tent. The opening faces +Z.
export function tent(o) {
  panel(
    o,
    0xffffff,
    [
      [-1.12, 0],
      [1.12, 0],
      [0.09, 1.85],
      [-0.09, 1.85],
    ],
    -1.15,
    2.3,
  );
  panel(
    o,
    0x3b2a3a,
    [
      [-0.62, 0],
      [0.62, 0],
      [0, 1.36],
    ],
    1.15,
    0.03,
  );
  for (const s of sides) {
    // The flaps are tied back, over crossed poles at both ends.
    panel(
      o,
      0xd8d0dd,
      [
        [s * 0.62, 0],
        [s * 0.98, 0],
        [s * 0.05, 1.6],
        [0, 1.36],
      ],
      1.17,
      0.05,
    );
    for (const z of sides)
      beam(o, chestnut, s * 1.22, 0, -s * 0.27, 2.2, z * 1.2, 0.09);
    for (let i = 0; i < 2; i++)
      mount(
        o,
        s * (0.75 - i * 0.28),
        0.68 + i * 0.52,
        s * 0.35 - i * 0.5,
        0,
        (f) => {
          box(
            f,
            i ? 0xb78b63 : 0x9a6a86,
            0,
            0,
            0,
            0.05,
            0.46,
            0.46,
          ).rotation.z = s * 0.51;
        },
      );
  }
}

// The bigger home of a brute: a mossy cave in front of which stands a
// throne made of whatever fell off a cart. The mouth faces +Z.
export function den(o) {
  for (const s of sides) {
    rock(o, slate, s * 1.95, 1.2, 0.5, 1.15, 1.9, 1.7).rotation.y = s;
    rock(o, stone, s * 1.4, 2.5, -0.4, 1.4, 1.2, 1.7).rotation.y = s * 2;
    rock(o, moss, s * 1.5, 3.4, -0.3, 1.2, 0.55, 1.2);
    cone(o, chestnut, s * 1.32, 1.5, 2.2, 0.2, 3, 0.8, 6).rotation.z = s * 0.05;
    // Curled wooden horns over the mouth.
    beam(o, straw, s * 1.2, 3, s * 1.95, 3.5, 2.2, 0.2);
    beam(o, straw, s * 1.95, 3.5, s * 1.85, 4.1, 2.2, 0.13);
  }
  rock(o, stone, 0, 3.2, 0, 1.7, 1, 1.7);
  rock(o, moss, 0.2, 3.9, 0, 1.3, 0.5, 1.4);
  box(o, ink, 0, 1.3, 1.3, 2.4, 2.6, 0.2);
  beam(o, oak, -1.6, 2.95, 1.6, 2.95, 2.25, 0.34);
  goblinFace(o, 0, 3, 2.45, 1.5);
  // Throne of crates with a red cushion and a pot on each arm.
  mount(o, 0, 0, 1.85, 0, (f) => {
    box(f, oak, 0, 0.35, 0, 1.25, 0.7, 0.8);
    box(f, 0xc63a40, 0, 0.76, 0.02, 1.02, 0.15, 0.68);
    box(f, chestnut, 0, 1.2, -0.36, 1.25, 1.3, 0.16);
    box(f, 0xc63a40, 0, 1.24, -0.26, 0.86, 0.86, 0.09);
    for (const s of sides) {
      box(f, chestnut, s * 0.67, 0.83, 0, 0.18, 0.28, 0.8);
      cone(f, 0x4b9aa4, s * 0.67, 1.1, 0.22, 0.17, 0.27, 0.75, 7);
      piece(f, leaf, shine(0xffc23a, 1.4), s * 0.52, 2, -0.36, 0.15, 0.25, 0.1);
    }
  });
}

export function totem(o) {
  cone(o, chestnut, 0, 0.5, 0, 0.27, 1, 0.9, 7);
  mount(o, 0, 0.62, 0.22, 0, (f) => {
    for (const s of sides)
      disc(f, shine(0xff8a2a, 1.5), s * 0.1, 0.05, 0.03, 0.055, 0.04, 6);
    box(f, ink, 0, -0.13, 0.03, 0.24, 0.07, 0.05);
  });
  cone(o, 0xb0783e, 0, 1.04, 0, 0.32, 0.12, 1, 7);
  cone(o, oak, 0, 1.5, 0, 0.26, 0.85, 1.05, 7);
  goblinFace(o, 0, 1.52, 0.26, 0.85);
  for (const s of sides) {
    beam(o, straw, s * 0.2, 1.93, s * 0.42, 2.35, 0, 0.09);
    piece(
      o,
      leaf,
      s > 0 ? 0xe2513d : 0x46a3a8,
      s * 0.13,
      2.18,
      -0.06,
      0.09,
      0.34,
      0.04,
    ).rotation.z = -s * 0.25;
  }
}

export function lootPile(o) {
  box(o, oak, -0.22, 0.28, -0.08, 0.68, 0.56, 0.6);
  for (const y of [0.07, 0.49])
    box(o, chestnut, -0.22, y, -0.08, 0.74, 0.08, 0.66);
  cone(o, 0x4b9aa4, 0.38, 0.24, -0.16, 0.24, 0.48, 0.72, 8);
  cone(o, 0x7cc4bd, 0.38, 0.5, -0.16, 0.2, 0.07, 1, 8);
  rock(o, 0xc79a62, 0.12, 0.2, 0.4, 0.3, 0.24, 0.25);
  cone(o, 0xe8c28c, 0.12, 0.46, 0.4, 0.09, 0.14, 1.5, 6);
  for (let i = 0; i < 6; i++)
    cone(
      o,
      shine(0xffbd2e, 1.5),
      -0.3 + 0.13 * i,
      0.04 + 0.02 * (i % 3),
      0.52 - 0.06 * (i % 2),
      0.09,
      0.03,
      1,
      7,
    ).rotation.x = i % 2 ? 0 : 0.3;
  piece(o, leaf, shine(0xff6b8a, 1.3), -0.2, 0.68, -0.05, 0.1, 0.13, 0.1);
}

// Bram's log cabin. Its door faces +Z.
export function cabin(o) {
  const w = 1.72,
    h = 2.1;
  box(o, slate, 0, 0.1, 0, 2 * w + 0.36, 0.24, 2 * w + 0.36);
  for (let i = 0; i < 7; i++) {
    const y = 0.32 + i * 0.27,
      c = i % 2 ? 0xa8683f : 0x8c5036;
    for (const s of sides) {
      cone(o, c, 0, y, s * w, 0.16, 2 * w + 0.5, 1, 6).rotation.z = pi / 2;
      cone(o, c, s * w, y + 0.09, 0, 0.16, 2 * w + 0.5, 1, 6).rotation.x =
        pi / 2;
    }
  }
  for (const s of sides)
    panel(
      o,
      0x9c5f3c,
      [
        [-w, h],
        [w, h],
        [0, h + 1.5],
      ],
      s * w - 0.08,
      0.16,
    );
  // A mossy shingle roof.
  for (const s of sides) {
    beam(o, 0x4a5a6b, 0, h + 1.62, s * 2.2, h - 0.3, 0, 0.18, 4.1);
    for (let i = 0; i < 3; i++) {
      const t = (i + 0.5) / 3;
      box(
        o,
        i % 2 ? 0x566a7a : 0x3f5061,
        s * 2.2 * t,
        h + 1.74 - 1.92 * t,
        0,
        1.06,
        0.12,
        3.9,
      ).rotation.z = -s * 0.67;
      rock(
        o,
        moss,
        s * 2.05 * t,
        h + 1.86 - 1.92 * t,
        1.1 - i * 1.05,
        0.55,
        0.13,
        0.7,
      ).rotation.z = -s * 0.7;
    }
  }
  box(o, stone, -0.95, 3.2, -0.8, 0.62, 1.7, 0.62);
  box(o, slate, -0.95, 4.08, -0.8, 0.78, 0.18, 0.78);
  mount(o, 0, 0, w + 0.14, 0, (f) => {
    box(f, chestnut, -0.45, 1.02, 0, 1.12, 1.82, 0.1);
    box(f, 0xc9512f, -0.45, 0.98, 0.05, 0.9, 1.66, 0.09);
    for (const y of [0.55, 1.4])
      box(f, 0x7a2f2a, -0.45, y, 0.11, 0.86, 0.1, 0.03);
    disc(f, 0xffc34a, -0.15, 0.98, 0.13, 0.06, 0.05, 6);
    box(f, chestnut, 0.95, 1.28, 0.02, 0.86, 0.8, 0.1);
    box(f, shine(0xffb84a, 2.3), 0.95, 1.28, 0.07, 0.66, 0.6, 0.06);
    box(f, chestnut, 0.95, 1.28, 0.11, 0.07, 0.6, 0.04);
    box(f, chestnut, 0.95, 1.28, 0.11, 0.66, 0.07, 0.04);
    // Crossed axes over the door say whose house this is.
    for (const s of sides) {
      box(f, straw, 0, 2.62, 0.1, 0.09, 1.05, 0.06).rotation.z = s * 0.75;
      mount(f, s * 0.31, 2.95, 0.12, 0, (a) => {
        box(a, 0xb9d2df, 0, 0, 0, 0.36, 0.24, 0.08).rotation.z = -s * 0.75;
      });
    }
  });
  lantern(o, 0.28, 1.95, w + 0.42, 0.9);
}

export function logPile(o) {
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 4 - row; i++) {
      const x = (i - (3 - row) / 2) * 0.62,
        y = 0.3 + row * 0.53;
      disc(o, row % 2 ? 0x7f4b38 : 0x693f36, x, y, 0, 0.3, 1.1, 8);
      disc(o, 0xe3b273, x, y, 0, 0.24, 1.14, 8);
      disc(o, 0xb67c49, x, y, 0, 0.12, 1.17, 7);
    }
}

export function choppingBlock(o) {
  cone(o, 0x7f4b38, 0, 0.28, 0, 0.38, 0.56, 0.92, 9);
  cone(o, 0xe3b273, 0, 0.57, 0, 0.31, 0.04, 1, 9);
  mount(o, 0.04, 0.72, 0, 0, (f) => {
    box(f, straw, 0.36, 0.3, 0, 0.95, 0.09, 0.09).rotation.z = 0.6;
    box(f, 0xa9c4d4, 0, 0.02, 0, 0.3, 0.32, 0.09).rotation.z = 0.6;
  });
  for (let i = 0; i < 5; i++)
    box(
      o,
      i % 2 ? 0xe3b273 : 0xb67c49,
      0.55 * Math.sin(i * 1.3),
      0.05,
      0.55 * Math.cos(i * 1.3),
      0.3,
      0.08,
      0.1,
    ).rotation.y = i * 2;
}

// Willow lives in the hollow of an enormous old tree, under the cap of an
// even odder mushroom. The door faces +Z.
export function hollowHome(o) {
  piece(
    o,
    column(
      [
        [-0.2, 2.15],
        [0.7, 1.85],
        [2.4, 1.6, 0.05],
        [3.7, 1.75],
        [4.1, 1.45],
      ],
      11,
      0.2,
    ),
    0x6d5049,
  );
  for (let i = 0; i < 7; i++)
    if (i !== 0)
      root(o, i % 2 ? 0x6d5049 : 0x553f42, i * 0.898, 1.45, 1.3, 0.75, 0.42);
  cone(o, 0xf1d8c4, 0, 4.05, 0, 2.25, 0.26, 1.05, 12);
  cone(o, 0xb2415c, 0, 4.5, 0, 2.55, 0.75, 0.72, 12);
  cone(o, 0xc9536b, 0, 5.15, 0, 1.84, 0.6, 0.5, 12);
  cone(o, 0xd96b7c, 0, 5.6, 0, 0.92, 0.34, 0.25, 12);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4,
      r = i % 2 ? 2.12 : 1.4;
    rock(
      o,
      0xffeacb,
      r * Math.sin(a),
      i % 2 ? 4.66 : 5.27,
      r * Math.cos(a),
      0.29,
      0.2,
      0.29,
    );
  }
  mount(o, 0, 0, 1.55, 0, (f) => {
    // A round-topped door.
    disc(f, chestnut, 0, 1.2, 0.2, 0.68, 0.16, 12);
    box(f, chestnut, 0, 0.6, 0.2, 1.36, 1.2, 0.16);
    disc(f, 0x3f8f7c, 0, 1.2, 0.25, 0.54, 0.16, 12);
    box(f, 0x3f8f7c, 0, 0.6, 0.25, 1.08, 1.2, 0.16);
    disc(f, shine(0xffc35a, 2.2), 0, 1.3, 0.31, 0.22, 0.12, 8);
    disc(f, 0xffc34a, 0.36, 0.75, 0.35, 0.06, 0.06, 6);
    // A leaf over the door.
    piece(f, leaf, 0x7cc46a, 0, 2.3, 0.2, 0.22, 0.4, 0.09).rotation.z = 0.5;
  });
  for (const a of [-0.95, 0.95])
    mount(o, 0, 0, 0, a, (f) => {
      disc(f, chestnut, 0, 2.35, 1.6, 0.44, 0.2, 9);
      disc(f, shine(0xffc35a, 2.3), 0, 2.35, 1.68, 0.32, 0.16, 9);
      box(f, chestnut, 0, 2.35, 1.77, 0.07, 0.6, 0.04);
    });
  // Bunches of herbs drying under the cap.
  for (let i = -2; i <= 2; i++)
    if (i)
      mount(o, 0, 0, 0, i * 0.33, (f) => {
        piece(
          f,
          leaf,
          [0x9b7bd0, 0x7cc46a, 0xe5a0c0, 0xffd257][i + 2 - (i > 0)],
          0,
          3.45,
          2.02,
          0.15,
          0.32,
          0.13,
        );
      });
  lantern(o, -1.05, 1.7, 1.75, 0.9);
}

export function berryBush(o) {
  rock(o, 0x2f7a55, 0, 0.42, 0, 0.62, 0.55, 0.6);
  rock(o, 0x46966a, 0.12, 0.74, 0.06, 0.42, 0.33, 0.42);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4,
      r = 0.6 - 0.02 * i;
    piece(
      o,
      leaf,
      shine(i % 3 ? 0x7a6bff : 0xff5f8f, 1.35),
      r * Math.sin(a),
      0.25 + i * 0.055,
      r * Math.cos(a),
      0.085,
      0.09,
      0.085,
    );
  }
}

// Rowan's canvas lodge, with a bow over the entrance at +Z.
export function lodge(o) {
  panel(
    o,
    0x3f8a62,
    [
      [-1.35, 0],
      [1.35, 0],
      [0.1, 2.25],
      [-0.1, 2.25],
    ],
    -1.4,
    2.7,
  );
  panel(
    o,
    0xf3d9a2,
    [
      [-0.78, 0],
      [0.78, 0],
      [0, 1.68],
    ],
    1.3,
    0.04,
  );
  panel(
    o,
    0x40303c,
    [
      [-0.56, 0],
      [0.56, 0],
      [0, 1.3],
    ],
    1.33,
    0.04,
  );
  for (const s of sides) {
    beam(o, chestnut, s * 1.45, 0, -s * 0.24, 2.6, 1.42, 0.11);
    beam(o, 0xf3d9a2, s * 1.35, 0.08, s * 0.05, 2.28, -0.6, 0.07, 0.35);
    beam(o, 0xf3d9a2, s * 1.35, 0.08, s * 0.05, 2.28, 0.6, 0.07, 0.35);
  }
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.36;
    box(
      o,
      straw,
      0.62 * Math.sin(a),
      1.72 + 0.62 * Math.cos(a),
      1.5,
      0.27,
      0.075,
      0.07,
    ).rotation.z = -a;
  }
  box(o, cream, 0, 1.98, 1.5, 1.12, 0.025, 0.025);
  beam(o, oak, 0, 1.75, 0, 2.55, 1.53, 0.05);
  piece(o, leaf, 0xb9d2df, 0, 2.6, 1.53, 0.08, 0.13, 0.05);
}

export function archeryTarget(o) {
  for (const s of sides)
    box(o, chestnut, s * 0.36, 0.6, -0.12, 0.1, 1.25, 0.1).rotation.z =
      -s * 0.2;
  for (const [r, c, z] of [
    [0.58, straw, 0],
    [0.5, 0xfff0d0, 0.05],
    [0.36, 0xe04c3c, 0.07],
    [0.22, 0xfff0d0, 0.09],
    [0.1, shine(0xffc02a, 1.4), 0.11],
  ])
    disc(o, c, 0, 1.02, z, r, 0.16, 12);
  box(o, oak, 0.05, 1.06, 0.42, 0.035, 0.035, 0.6);
  for (const s of sides)
    box(o, 0xe04c3c, 0.05 + s * 0.04, 1.06, 0.68, 0.07, 0.02, 0.15);
}

export const ruinModels = {
  wall(o, { w, d, top }) {
    const along = w > d,
      length = 2 * Math.max(w, d),
      n = Math.round(length / 0.8);
    mount(o, 0, 0, 0, along ? 0 : pi / 2, (f) => {
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n - 0.5) * length,
          h = top * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.9 + top)));
        const rows = Math.round(h / 0.5);
        for (let j = 0; j < rows; j++)
          box(
            f,
            [stone, slate, 0x8f9d9f][(i + j * 2) % 3],
            x,
            (j + 0.5) * 0.5,
            0,
            length / n - 0.03,
            0.47,
            0.64 + 0.07 * ((i + j) % 2),
          );
        clump(f, moss, x, rows * 0.5, 0, 0.42, 0.1, 0.36);
      }
    });
  },
  pillar(o, { r, top }) {
    cone(o, slate, 0, 0.14, 0, r * 1.15, 0.28, 0.9, 8);
    cone(o, stone, 0, top / 2, 0, r * 0.82, top, 0.94, 8);
    rock(o, moss, 0.05, top, 0, r * 0.9, 0.16, r * 0.85);
  },
  // Each standing stone wears a glowing blue spiral of dots.
  stone(o, { r, top }) {
    piece(
      o,
      column(
        [
          [-0.1, r],
          [top * 0.5, r * 0.92],
          [top * 0.9, r * 0.6],
          [top, 0.02],
        ],
        6,
        0.12,
      ),
      0x7a8b93,
    );
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05,
        q = 0.05 + i * 0.025;
      disc(
        o,
        shine(0x59d8ff, 2),
        q * Math.sin(a),
        top * 0.5 + q * Math.cos(a),
        r * 0.95,
        0.032,
        0.06,
        6,
      );
    }
    rock(o, moss, 0, 0.05, 0, r * 1.25, 0.12, r * 1.25);
  },
};

// A broken trunk, wider than the courier is tall, lit from within.
export function hollowStump(o, { r }) {
  piece(
    o,
    column(
      [
        [-0.2, r * 1.12],
        [0.8, r * 0.98],
        [2.6, r * 0.86],
        [3.5, r * 0.94],
        [3.1, r * 0.6],
      ],
      11,
      0.2,
    ),
    0x5f4744,
  );
  for (let i = 0; i < 7; i++)
    root(
      o,
      i % 2 ? 0x5f4744 : 0x4a3a40,
      i * 0.898 + 0.45,
      r * 0.8,
      1.2,
      0.95,
      0.38,
    );
  rock(o, moss, 0.5, 3.4, 0.3, 0.8, 0.22, 0.7);
  for (let i = 0; i < 4; i++)
    mount(o, 0, 0, 0, i * 1.6, (f) => {
      piece(f, leaf, 0x241c2c, 0, 1.15, r * 0.86, 0.42, 0.85, 0.16);
      piece(f, leaf, shine(0x59d8ff, 1.7), 0, 1.05, r * 0.9, 0.26, 0.55, 0.15);
      cone(f, shine(0xff9b45, 1.7), 0.75, 1.9, r * 0.8, 0.32, 0.14, 0.5, 8);
      cone(f, shine(0xff9b45, 1.5), 0.5, 2.3, r * 0.86, 0.22, 0.11, 0.5, 8);
    });
}
