import * as T from "three";
import { box, bake, cone, group, piece, rock } from "../model.js";
import { bounds, fields, lanes, pens, pond } from "./acres.js";
import {
  boards,
  buildings,
  hayRolls,
  hides,
  hives,
  orchard,
  penRails,
  scarecrows,
  troughs,
} from "./acreage.js";
import {
  carrots,
  corn,
  leaf,
  pine,
  pumpkins,
  sow,
  tuft,
  wheat,
  wildflowers,
} from "./crops.js";
import { clearOfMouths } from "../caves/sites.js";
import { beam, disc, mount, panel, planter } from "./details.js";

const pi = Math.PI,
  sides = [-1, 1];
const oak = 0x9d512a,
  chestnut = 0x63312b,
  cream = 0xffebbb,
  gold = 0xffb421,
  straw = 0xffce47,
  ink = 0x342638;

export function picket(f, length, posts) {
  for (let i = 0; i <= posts; i++) {
    const x = (i / posts - 0.5) * length;
    box(f, cream, x, 0.577, 0, 0.203, 1.188, 0.215);
    cone(f, oak, x, 1.27, 0, 0.181, 0.249, 0.21, 4).rotation.y = pi / 4;
    if (i === posts) continue;
    const w = length / posts;
    box(f, 0xffd79d, x + w / 2, 0.787, 0, w, 0.208, 0.127);
    box(f, 0xf2bd82, x + w / 2, 0.352, 0, w, 0.172, 0.127);
  }
}

// Pictures for a child who cannot read, painted in low relief around the
// centre of a board that faces +Z.
const dot = (o, c, x, y, r, z = 0.06) => disc(o, c, x, y, z, r, 0.05, 10);
const pictures = {
  chicken(o) {
    piece(o, leaf, 0xfffaf0, 0, 0, 0.07, 0.2, 0.27, 0.05);
    dot(o, 0xfffaf0, 0, -0.05, 0.19);
    dot(o, 0xffd9a0, 0.05, 0.02, 0.06, 0.09);
  },
  cow(o) {
    box(o, 0xfffaf0, 0, -0.05, 0.07, 0.25, 0.32, 0.05);
    box(o, 0xfffaf0, 0, 0.17, 0.07, 0.13, 0.16, 0.05);
    box(o, 0x4aa3df, 0, 0.27, 0.07, 0.17, 0.06, 0.06);
    box(o, 0xbfe3f5, 0, -0.07, 0.1, 0.25, 0.12, 0.02);
  },
  sheep(o) {
    for (let i = 0; i < 7; i++)
      dot(
        o,
        i ? 0xfffaf0 : 0xf3e4d2,
        i && 0.17 * Math.sin(i * 1.05),
        0.04 + (i && 0.15 * Math.cos(i * 1.05)),
        i ? 0.1 : 0.16,
      );
    dot(o, 0x4b3541, 0, -0.02, 0.12, 0.1);
    for (const s of sides) dot(o, 0xffffff, s * 0.045, 0.01, 0.025, 0.14);
  },
  pig(o) {
    for (const s of sides)
      piece(o, leaf, 0xe5718c, s * 0.17, 0.19, 0.06, 0.1, 0.12, 0.04);
    dot(o, 0xff9fb0, 0, 0, 0.24);
    dot(o, 0xe5718c, 0, -0.05, 0.12, 0.1);
    for (const s of sides) {
      dot(o, ink, s * 0.045, -0.05, 0.026, 0.14);
      dot(o, ink, s * 0.11, 0.08, 0.029, 0.1);
    }
  },
  horse(o) {
    // An open horseshoe.
    for (let i = 0; i < 7; i++) {
      const a = -2.3 + i * 0.767;
      box(
        o,
        i % 2 ? 0x8fa3bb : 0x74879f,
        0.2 * Math.sin(a),
        0.02 + 0.22 * Math.cos(a),
        0.07,
        0.17,
        0.1,
        0.06,
      ).rotation.z = -a;
    }
  },
  pumpkin(o) {
    for (const s of [-1, 1, 0])
      piece(
        o,
        leaf,
        s ? 0xf06a14 : 0xff9a24,
        s * 0.12,
        -0.04,
        s ? 0.06 : 0.08,
        0.16,
        0.24,
        0.05,
      );
    box(o, 0x457539, 0.02, 0.22, 0.07, 0.07, 0.13, 0.05);
  },
  carrot(o) {
    cone(o, 0xf37318, 0, -0.07, 0.07, 0.14, 0.42, 1, 7).scale.z = 0.05;
    piece(o, leaf, 0xf37318, 0, -0.18, 0.07, 0.14, 0.16, 0.05);
    for (const s of [-1, 0, 1])
      piece(
        o,
        leaf,
        s ? 0x5da33a : 0x3f8637,
        s * 0.08,
        0.23,
        0.07,
        0.05,
        0.15,
        0.04,
      ).rotation.z = -s * 0.5;
  },
  apple(o) {
    for (const s of sides) dot(o, 0xe03423, s * 0.08, -0.04, 0.18);
    box(o, chestnut, 0, 0.19, 0.07, 0.04, 0.15, 0.05);
    piece(o, leaf, 0x6aa52e, 0.1, 0.23, 0.07, 0.12, 0.06, 0.04).rotation.z =
      0.4;
  },
  corn(o) {
    piece(o, leaf, 0xffc92e, 0, 0.05, 0.08, 0.13, 0.31, 0.05);
    for (const s of sides)
      piece(
        o,
        leaf,
        0x6aa53a,
        s * 0.11,
        -0.12,
        0.1,
        0.09,
        0.24,
        0.05,
      ).rotation.z = -s * 0.35;
  },
  wheat(o) {
    box(o, 0xb67b20, 0, -0.08, 0.06, 0.035, 0.42, 0.04);
    for (let i = 0; i < 3; i++)
      for (const s of sides)
        piece(
          o,
          leaf,
          0xf0a81f,
          s * 0.08,
          0.02 + i * 0.11,
          0.07,
          0.055,
          0.11,
          0.04,
        ).rotation.z = -s * 0.6;
    piece(o, leaf, 0xf0a81f, 0, 0.32, 0.07, 0.055, 0.11, 0.04);
  },
  honey(o) {
    for (const s of sides)
      piece(
        o,
        leaf,
        0xbfeaff,
        s * 0.09,
        0.17,
        0.06,
        0.11,
        0.17,
        0.03,
      ).rotation.z = -s * 0.5;
    piece(o, leaf, 0xffbe1f, 0, -0.03, 0.08, 0.17, 0.25, 0.06);
    for (const y of [-0.12, 0.02]) box(o, ink, 0, y, 0.12, 0.22, 0.06, 0.03);
  },
};
function board(o, picture, y = 1.16) {
  box(o, chestnut, 0, y / 2, 0, 0.14, y, 0.14);
  // Paint both faces so it also greets a child walking the other way.
  for (const yaw of [0, pi])
    mount(o, 0, y + 0.24, 0, yaw, (f) => {
      box(f, oak, 0, 0, 0.055, 0.92, 0.84, 0.06);
      box(f, 0xffe5ad, 0, 0, 0.09, 0.78, 0.7, 0.04);
      mount(f, 0, 0, 0.08, 0, pictures[picture]);
    });
}

const penColors = {
  chicken: 0xffc12f,
  cow: 0x4aa3df,
  sheep: 0x9b7bd0,
  pig: 0xff8fa8,
  horse: 0xd8502f,
};
function railFence(o, length) {
  const n = Math.max(1, Math.round(length / 2.1)),
    w = length / n;
  for (let i = 0; i <= n; i++)
    box(o, chestnut, (i - n / 2) * w, 0.39, 0, 0.17, 0.78, 0.17);
  for (const [y, c] of [
    [0.34, 0xb8692d],
    [0.62, 0xd98a3f],
  ])
    box(o, c, 0, y, 0, length, 0.12, 0.09);
}

function trough(o, { w, d }, kind) {
  box(o, chestnut, 0, 0.2, 0, w * 2, 0.4, d * 2);
  box(
    o,
    kind === "pig" || kind === "chicken" ? 0xf0b84a : 0x6cc9ea,
    0,
    0.4,
    0,
    w * 2 - 0.14,
    0.03,
    d * 2 - 0.14,
  );
}

function hayRoll(o) {
  for (const [r, h, c] of [
    [0.74, 1.14, 0xe0a030],
    [0.6, 1.18, straw],
    [0.36, 1.21, 0xd99627],
    [0.18, 1.24, 0xffe07a],
  ])
    disc(o, c, 0, 0.72, 0, r, h, 12);
  for (const s of sides) disc(o, oak, 0, 0.72, s * 0.28, 0.76, 0.07, 12);
}

function hive(o) {
  for (const s of sides) box(o, chestnut, s * 0.26, 0.17, 0, 0.1, 0.34, 0.5);
  box(o, oak, 0, 0.37, 0.03, 0.84, 0.09, 0.8);
  for (let i = 0; i < 4; i++)
    cone(
      o,
      i % 2 ? 0xf6b93b : 0xffd15c,
      0,
      0.52 + i * 0.2,
      0,
      [0.4, 0.38, 0.32, 0.21][i],
      0.21,
      0.86,
      9,
    );
  rock(o, 0xf6b93b, 0, 1.24, 0, 0.13, 0.08, 0.13);
  disc(o, ink, 0, 0.52, 0.37, 0.1, 0.06, 8);
}

function scarecrow(o) {
  box(o, oak, 0, 0.75, 0, 0.12, 1.5, 0.12);
  box(o, oak, 0, 1.28, 0, 1.7, 0.1, 0.1);
  cone(o, 0x3a78b5, 0, 1.12, 0, 0.36, 0.68, 0.66, 7);
  box(o, 0xffcf40, 0.12, 1.02, 0.29, 0.17, 0.17, 0.04);
  for (const s of sides) {
    box(o, 0xd8452f, s * 0.46, 1.28, 0, 0.6, 0.21, 0.23);
    for (let i = -1; i <= 1; i++)
      box(o, straw, s * 0.86, 1.28 + i * 0.06, 0, 0.26, 0.04, 0.05).rotation.z =
        i * s * 0.34;
    disc(o, ink, s * 0.1, 1.78, 0.25, 0.043, 0.05, 6);
  }
  rock(o, 0xffdc9a, 0, 1.72, 0, 0.29, 0.29, 0.27);
  piece(o, leaf, 0xf37318, 0, 1.69, 0.32, 0.05, 0.05, 0.14);
  box(o, 0xa8362b, 0, 1.6, 0.25, 0.2, 0.03, 0.04);
  cone(o, 0xe6a33a, 0, 1.93, 0, 0.52, 0.06, 0.9, 9);
  cone(o, straw, 0, 2.1, 0, 0.29, 0.34, 0.5, 8);
  cone(o, 0xa8362b, 0, 1.99, 0, 0.3, 0.08, 1, 8);
}

function appleTree(o) {
  cone(o, chestnut, 0, 0.85, 0, 0.21, 1.7, 0.62, 6);
  for (const [x, y, z, r, c] of [
    [-0.42, 2.16, 0.2, 0.93, 0x4e9335],
    [0.48, 2.28, -0.18, 0.95, 0x6faf39],
    [0, 2.95, 0.04, 0.92, 0x8cc335],
  ])
    rock(o, c, x, y, z, r, r * 0.9, r);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      y = 1.85 + (i % 4) * 0.34;
    piece(
      o,
      leaf,
      i % 4 ? 0xe03423 : 0xffc23a,
      1.17 * Math.sin(a),
      y,
      1.06 * Math.cos(a),
      0.16,
      0.17,
      0.16,
    );
  }
}

// A timber building with its gable facing +Z. The depth is centred.
function gable(o, w, d, h, rise, { wall, trim, roof, plinth = 0xa67353 }) {
  box(o, plinth, 0, 0.13, 0, w + 0.12, 0.26, d + 0.12);
  panel(
    o,
    wall,
    [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h],
      [0, h + rise],
      [-w / 2, h],
    ],
    -d / 2,
    d,
  );
  for (const x of sides)
    for (const z of sides)
      box(o, trim, (x * w) / 2, h / 2, (z * d) / 2, 0.17, h, 0.17);
  for (const s of sides) box(o, trim, 0, h, (s * d) / 2, w, 0.15, 0.12);
  const eave = w / 2 + 0.26,
    drop = (rise * 0.26) / (w / 2);
  for (const s of sides) {
    const x1 = 0,
      y1 = h + rise + 0.07,
      x2 = s * eave,
      y2 = h - drop + 0.07;
    beam(o, roof[0], x1, y1, x2, y2, 0, 0.13, d + 0.5);
    // Three overlapping courses of shingles.
    for (let i = 0; i < 3; i++) {
      const at = (a, b) => a + ((b - a) * (i + 0.5)) / 3;
      box(
        o,
        roof[i % 2],
        at(x1, x2),
        at(y1, y2) + 0.1,
        0,
        Math.hypot(x2, y2 - y1) / 3 + 0.07,
        0.1,
        d + 0.4,
      ).rotation.z = Math.atan2(y2 - y1, x2 - x1) + s * 0.05;
    }
    for (const z of sides)
      beam(o, trim, x1, y1, x2, y2, z * (d / 2 + 0.26), 0.17, 0.08);
  }
  box(o, trim, 0, h + rise + 0.19, 0, 0.22, 0.14, d + 0.54);
}
function pane(o, x, y, z, w, h, trim = cream) {
  box(o, trim, x, y, z, w + 0.2, h + 0.2, 0.1);
  box(o, 0xffc65a, x, y, z + 0.05, w, h, 0.05);
  box(o, trim, x, y, z + 0.08, 0.07, h, 0.04);
  box(o, trim, x, y, z + 0.08, w, 0.07, 0.04);
}

const models = {
  coop(o) {
    for (const x of sides)
      for (const z of sides)
        box(o, chestnut, x * 1.1, 0.4, z * 0.95, 0.17, 0.8, 0.17);
    mount(o, 0, 0.72, 0, 0, (hut) =>
      gable(hut, 2.7, 2.4, 1.15, 0.85, {
        wall: 0xffc84d,
        trim: cream,
        roof: [0xc5432f, 0xe05b36],
        plinth: oak,
      }),
    );
    disc(o, cream, 0, 1.4, 1.2, 0.42, 0.1, 12);
    disc(o, ink, 0, 1.4, 1.24, 0.33, 0.1, 12);
    mount(o, 0, 2.2, 1.18, 0, (f) => mount(f, 0, 0, 0, 0, pictures.chicken));
    for (const s of sides) pane(o, s * 0.89, 1.42, 1.22, 0.34, 0.38);
    // The ramp clears the top rail on its way down into the pen.
    const ramp = [
      [1.25, 0.98],
      [2.12, 0.86],
      [3.5, 0.03],
    ];
    for (let i = 0; i < 2; i++) {
      const [z1, y1] = ramp[i],
        [z2, y2] = ramp[i + 1];
      const slope = Math.atan2(y1 - y2, z2 - z1);
      box(
        o,
        oak,
        0,
        (y1 + y2) / 2,
        (z1 + z2) / 2,
        0.6,
        0.07,
        Math.hypot(z2 - z1, y2 - y1),
      ).rotation.x = slope;
      for (let j = 0; j < 4; j++) {
        const t = (j + 0.5) / 4;
        box(
          o,
          straw,
          0,
          y1 + (y2 - y1) * t + 0.05,
          z1 + (z2 - z1) * t,
          0.56,
          0.04,
          0.06,
        ).rotation.x = slope;
      }
    }
  },
  sty(o) {
    gable(o, 4.1, 3, 1.35, 1, {
      wall: 0xf19a86,
      trim: cream,
      roof: [0x7d4a9c, 0x9560b2],
    });
    for (const s of sides) {
      const x = s * 0.92;
      box(o, cream, x, 0.62, 1.52, 1.22, 1.2, 0.1);
      box(o, ink, x, 0.56, 1.57, 1, 1.08, 0.05);
      box(o, straw, x, 0.16, 1.64, 1, 0.16, 0.18);
    }
    mount(o, 0, 1.76, 1.5, 0, pictures.pig);
  },
  byre(o) {
    // Open along the front so the cows can put their heads in.
    box(o, 0xb9472f, 0, 1.2, -0.95, 5.3, 2.4, 0.16);
    for (const s of sides) box(o, 0xd05a38, s * 2.6, 1.1, 0, 0.16, 2.2, 2);
    for (const x of [-2.6, -0.87, 0.87, 2.6]) {
      box(o, cream, x, 1.15, 1, 0.19, 2.3, 0.19);
      if (x > 2) continue;
      const mid = x + 0.865;
      box(o, chestnut, mid, 0.35, 0.72, 1.5, 0.5, 0.42);
      box(o, straw, mid, 0.63, 0.72, 1.36, 0.17, 0.32);
      box(o, cream, mid, 0.86, 1, 1.6, 0.12, 0.1);
    }
    box(o, 0xe9bb62, 0, 0.03, 0, 5.1, 0.05, 1.8);
    for (let i = 0; i < 5; i++)
      box(
        o,
        i % 2 ? 0x2e7f8b : 0x206b80,
        0,
        2.42 + i * 0.13,
        1.08 - i * 0.53,
        5.7,
        0.12,
        0.62,
      ).rotation.x = 0.24;
    box(o, cream, 0, 2.3, 1.2, 5.6, 0.22, 0.12);
    disc(o, cream, 0, 2.42, 1.27, 0.42, 0.1, 12);
    mount(o, 0, 2.42, 1.28, 0, pictures.cow);
  },
  stable(o) {
    gable(o, 3.8, 3.8, 2.6, 1.65, {
      wall: 0xd46a35,
      trim: cream,
      roof: [0x35568f, 0x466fae],
    });
    for (const s of sides) {
      box(o, chestnut, s * 0.56, 1.02, 1.94, 1.1, 2.04, 0.1);
      box(o, 0x3d8f86, s * 0.56, 0.62, 2, 1, 1.16, 0.08);
      beam(
        o,
        cream,
        s * 0.1,
        0.1 + (s > 0 ? 1.05 : 0),
        s * 1.02,
        1.15 - (s > 0 ? 1.05 : 0),
        2.05,
        0.09,
        0.05,
      );
      box(o, ink, s * 0.56, 1.62, 1.99, 0.94, 0.72, 0.06);
      box(o, straw, s * 0.56, 1.27, 2.03, 0.98, 0.14, 0.1);
      for (const z of [-0.8, 0.9])
        mount(o, s * 1.92, 0, z, (s * pi) / 2, (f) =>
          pane(f, 0, 1.6, 0, 0.7, 0.7),
        );
    }
    disc(o, cream, 0, 3.12, 1.95, 0.5, 0.1, 14);
    mount(o, 0, 3.12, 1.96, 0, pictures.horse);
  },
  cottage(o, variant) {
    gable(o, 3.7, 3.3, 2.35, 1.85, {
      wall: variant ? 0xffd3a1 : 0xfff0cf,
      trim: 0x7a4030,
      roof: variant ? [0x2d7a64, 0x3f9777] : [0xb8432f, 0xd65c37],
    });
    const door = variant ? 0xd9553a : 0x2f7fa0;
    box(o, 0x7a4030, -0.75, 0.98, 1.68, 1.06, 1.96, 0.1);
    box(o, door, -0.75, 0.94, 1.73, 0.84, 1.84, 0.08);
    disc(o, door, -0.75, 1.86, 1.73, 0.42, 0.08, 12);
    disc(o, 0xffd669, -0.75, 1.62, 1.79, 0.17, 0.04, 8);
    disc(o, gold, -0.45, 0.95, 1.8, 0.06, 0.06, 6);
    box(o, 0xd9b48c, -0.75, 0.06, 1.8, 1.2, 0.12, 0.26);
    pane(o, 0.85, 1.38, 1.7, 0.84, 0.88, 0x7a4030);
    planter(o, 0.85, 0.77, 1.78, 1.1);
    disc(o, 0x7a4030, 0, 3.1, 1.67, 0.37, 0.09, 12);
    disc(o, 0xffc65a, 0, 3.1, 1.71, 0.27, 0.07, 12);
    for (const s of sides)
      mount(o, s * 1.86, 0, 0, (s * pi) / 2, (f) =>
        pane(f, 0, 1.38, 0, 0.8, 0.8, 0x7a4030),
      );
    box(o, 0xa8715b, 1.1, 3.7, -0.8, 0.56, 1.7, 0.56);
    box(o, cream, 1.1, 4.55, -0.8, 0.7, 0.16, 0.7);
  },
};

// Soft-edged dirt. The two directions sit at slightly different heights
// where they cross.
function paths(parent) {
  const vertices = [],
    colors = [],
    tint = new T.Color();
  for (const { x1, z1, x2, z2, half } of lanes) {
    const across = z1 === z2;
    const start = across ? x1 - 1.6 : z1 - 0.3,
      end = across ? x2 + 0.3 : z2 + 0.3;
    const n = Math.round((end - start) / 1.3);
    const edge = (i, s) =>
      s * (half - 0.08 + 0.13 * Math.sin(i * 1.9 + s + x1));
    const strip = (i) => {
      const [a, b] = [edge(i, -1), edge(i, 1)];
      return [start + ((end - start) * i) / n, a - 0.28, a, b, b + 0.28];
    };
    for (let i = 0; i < n; i++) {
      const rows = [strip(i), strip(i + 1)];
      for (let k = 1; k <= 3; k++) {
        tint.set(k === 2 ? (i % 2 ? 0xe6b16b : 0xe4ae68) : 0xc9b458);
        // Wind the triangles so that both directions face up.
        const corners = across
          ? [
              [0, 0],
              [0, 1],
              [1, 0],
              [0, 1],
              [1, 1],
              [1, 0],
            ]
          : [
              [0, 0],
              [1, 0],
              [0, 1],
              [0, 1],
              [1, 0],
              [1, 1],
            ];
        for (const [j, side] of corners) {
          const along = rows[j][0],
            u = rows[j][k + side];
          if (across) vertices.push(along, 0.018, z1 + u);
          else vertices.push(x1 + u, 0.004, along);
          colors.push(tint.r, tint.g, tint.b);
        }
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  );
  mesh.receiveShadow = true;
  mesh.name = "Lanes";
  parent.add(mesh);
}

function pool(o) {
  const { r } = pond;
  for (const [size, y, c] of [
    [r + 0.55, 0.003, 0xe9cf8f],
    [r + 0.12, 0.018, 0xc9a86a],
    [r - 0.02, 0.034, 0x3fa9d6],
    [r - 0.8, 0.044, 0x55c0e6],
    [r - 2.3, 0.054, 0x72d2f0],
  ])
    cone(o, c, 0, y - 0.05, 0, size, 0.1, 1, 28);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      d = 2.6 + (i % 3) * 0.6;
    const x = d * Math.sin(a),
      z = d * Math.cos(a);
    cone(o, i % 2 ? 0x4f9a3c : 0x76b843, x, 0.06, z, 0.38, 0.035, 1, 7);
    if (i % 3) continue;
    for (let j = 0; j < 4; j++)
      piece(
        o,
        leaf,
        j % 2 ? 0xffd9ec : 0xff8fc0,
        x + 0.1 * Math.sin(j * 1.57),
        0.15,
        z + 0.1 * Math.cos(j * 1.57),
        0.08,
        0.12,
        0.08,
      );
    piece(o, leaf, gold, x, 0.19, z, 0.06, 0.08, 0.06);
  }
  // Leave the side facing the lane open so the ducks can be seen.
  for (let i = 0; i < 26; i++) {
    const a = -2.35 + i * 0.188,
      d = r + 0.1 + 0.22 * Math.sin(i * 5);
    const x = d * Math.sin(a),
      z = d * Math.cos(a),
      h = 1.05 + 0.32 * Math.sin(i * 3.7);
    cone(o, 0x5d9a3a, x, h / 2, z, 0.035, h, 0.6, 4);
    piece(
      o,
      leaf,
      i % 2 ? 0x7fb648 : 0x4b8d39,
      x + 0.1,
      h * 0.36,
      z,
      0.05,
      h * 0.4,
      0.05,
    ).rotation.z = -0.24;
    if (i % 2) cone(o, 0x7a4326, x, h, z, 0.075, 0.3, 0.9, 6);
    if (i % 4 === 0)
      rock(o, i % 8 ? 0xb9b4ab : 0x95a0a3, x, 0.08, z + 0.2, 0.3, 0.17, 0.25);
  }
}

// Evenly spaced plants, with a little irregularity in turn and size.
function rows({ x1, z1, x2, z2 }, stepX, stepZ, add, skip = () => false) {
  const nx = Math.floor((x2 - x1) / stepX),
    nz = Math.floor((z2 - z1) / stepZ);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = x1 + ((i + 0.5) * (x2 - x1)) / nx,
        z = z1 + ((j + 0.5) * (z2 - z1)) / nz;
      if (skip(x, z)) continue;
      add(x, z, i * 2.1 + j * 1.3, 0.96 + 0.12 * Math.sin(i * 5 + j * 3));
    }
}
const near = (list, gap) => (x, z) =>
  list.some((o) => Math.hypot(o.x - x, o.z - z) < gap);

function planting(land, zone) {
  const [pumpkinField, carrotField, appleField, cornField, grain, meadow] = [
    "pumpkin",
    "carrot",
    "apple",
    "corn",
    "wheat",
    "honey",
  ].map((crop) => fields.find((f) => f.crop === crop));
  // The root cellar stands where the wheat would meet the lane.
  const wheatField = { ...grain, z2: -23.3 };
  const beside = near([...scarecrows, ...hives], 0.8);
  // Ploughed ridges run along each row.
  for (const [f, step, alongX] of [
    [pumpkinField, 1.25, true],
    [carrotField, 0.95, true],
    [cornField, 0.86, false],
    [wheatField, 0.9, false],
  ]) {
    const w = f.x2 - f.x1,
      d = f.z2 - f.z1,
      span = alongX ? d : w;
    const soil = zone(f.x1, f.z1),
      x = (f.x1 + f.x2) / 2,
      z = (f.z1 + f.z2) / 2;
    box(soil, 0xa56135, x, -0.028, z, w + 0.3, 0.09, d + 0.3);
    const n = Math.floor(span / step);
    for (let i = 0; i < n; i++) {
      const at = ((i + 0.5) / n - 0.5) * span;
      box(
        soil,
        0xc8834d,
        alongX ? x : x + at,
        0.035,
        alongX ? z + at : z,
        alongX ? w : step * 0.6,
        0.1,
        alongX ? step * 0.6 : d,
      );
    }
  }
  sow(land, pumpkins, (add) =>
    rows(pumpkinField, 1.25, 1.25, add, beside),
  ).name = "harvest-pumpkin";
  sow(land, carrots, (add) => rows(carrotField, 0.95, 0.95, add)).name =
    "harvest-carrot";
  sow(land, corn, (add) => rows(cornField, 0.86, 0.8, add)).name =
    "harvest-corn";
  sow(land, wheat, (add) => rows(wheatField, 0.7, 0.72, add, beside)).name =
    "harvest-wheat";
  sow(land, wildflowers, (add) => rows(meadow, 0.86, 0.9, add, beside));
  const grass = zone(appleField.x1, appleField.z1);
  for (const { x, z } of orchard)
    cone(grass, 0xb07843, x, 0.005, z, 0.72, 0.05, 1, 9);
  const trees = sow(land, appleTree, (add) =>
    orchard.forEach(({ x, z }, i) => add(x, z, i * 1.9, 0.98 + (i % 3) * 0.06)),
  );
  trees.name = "Orchard";
  return trees;
}

// Tufts and blossoms fill the open grass between everything else.
function grasses(land) {
  const busy = [...fields, ...pens, ...buildings].map((s) =>
    s.kind && s.w
      ? { x1: s.x - s.w, x2: s.x + s.w, z1: s.z - s.d, z2: s.z + s.d }
      : s,
  );
  const open = (x, z) =>
    Math.hypot(x - pond.x, z - pond.z) > pond.r + 0.8 &&
    lanes.every(
      (l) =>
        x < l.x1 - (l.x1 === l.x2 ? l.half + 0.3 : 9) ||
        x > l.x2 + (l.x1 === l.x2 ? l.half + 0.3 : 9) ||
        z < l.z1 - l.half - 0.3 ||
        z > l.z2 + l.half + 0.3,
    ) &&
    clearOfMouths(x, z, 0.4) &&
    // The yard has its own grass and flowers.
    (x > 72.4 || Math.abs(z) > 13.4) &&
    busy.every(
      (s) =>
        s.kind === "sheep" ||
        s.kind === "horse" ||
        x < s.x1 - 0.3 ||
        x > s.x2 + 0.3 ||
        z < s.z1 - 0.3 ||
        z > s.z2 + 0.3,
    );
  const spots = [];
  for (let i = 0; spots.length < 260 && i < 2400; i++) {
    const x = 46 + ((i * 0.618034) % 1) * 57.5,
      z = -31.5 + ((i * 0.754878) % 1) * 63;
    if (open(x, z)) spots.push([x, z]);
  }
  for (const west of [true, false])
    for (const north of [true, false]) {
      const here = spots.filter(([x, z]) => x < 74 === west && z < 0 === north);
      const plant = (model, list, size) =>
        sow(
          land,
          model,
          (add) =>
            list.forEach(([x, z], i) =>
              add(x, z, i, size + 0.25 * Math.sin(i * 7)),
            ),
          { cast: false },
        );
      plant(
        tuft,
        here.filter((_, i) => i % 5),
        1.3,
      );
      plant(
        wildflowers,
        here.filter((_, i) => i % 5 === 0),
        0.75,
      );
    }
}

// A hedge just outside the last fence, then pines below the mountains.
function belt(land) {
  const west = bounds.west + 5,
    north = bounds.north,
    south = bounds.south,
    east = bounds.east;
  const bush = (o) => {
    rock(o, 0x4a9638, 0, 0.62, 0, 1.12, 0.95, 0.92);
    rock(o, 0x337842, 0.95, 0.42, 0.2, 0.86, 0.72, 0.82);
  };
  const run = (x1, z1, x2, z2, seed) => {
    const length = Math.hypot(x2 - x1, z2 - z1),
      dx = (x2 - x1) / length,
      dz = (z2 - z1) / length;
    sow(
      land,
      bush,
      (add) => {
        const n = Math.round(length / 2.1);
        for (let i = 0; i <= n; i++)
          add(
            x1 + ((x2 - x1) * i) / n + dz * 1.7,
            z1 + ((z2 - z1) * i) / n - dx * 1.7,
            Math.atan2(-dz, dx),
            0.95 + 0.24 * Math.sin(i * 4 + seed),
          );
      },
      { cast: false },
    );
    sow(
      land,
      pine,
      (add) => {
        const n = Math.round(length / 1.45);
        for (let i = 0; i <= n; i++) {
          const out = 4.6 + 2.2 * (i % 3) + Math.sin(i * 7 + seed);
          add(
            x1 + ((x2 - x1) * i) / n + dz * out,
            z1 + ((z2 - z1) * i) / n - dx * out,
            i,
            5.4 + 2.2 * Math.sin(i * 5 + seed),
          );
        }
      },
      { cast: false },
    );
  };
  // Travelling clockwise keeps the outside on the left.
  run(west, north, 76, north, 1);
  run(76, north, east + 3, north, 2);
  run(east, north, east, 0, 3);
  run(east, 0, east, 10, 4);
  run(east, 20, east, south, 4);
  run(east + 3, south, 76, south, 5);
  run(76, south, west, south, 6);
}

export function makeFarmland(parent) {
  const land = group(parent);
  land.name = "Farmland";
  paths(land);
  // One merged mesh for the fences, soil and props in each quarter.
  const quarters = [0, 1, 2, 3].map(() => group(land));
  const zone = (x, z) => quarters[(x < 74 ? 0 : 1) + (z < 0 ? 0 : 2)];
  const place = ({ x, z, yaw = 0 }, build) =>
    mount(zone(x, z), x, 0, z, yaw, build);

  for (const z of [bounds.north, bounds.south]) {
    place({ x: 59.7, z }, (o) => picket(o, 28.6, 13));
    place({ x: 89, z }, (o) => picket(o, 30, 14));
  }
  for (const s of sides) {
    const spans =
      s < 0
        ? [[-16, 32]]
        : [
            [6, 12],
            [25, 14],
          ];
    for (const [z, w] of spans)
      place({ x: bounds.east, z, yaw: pi / 2 }, (o) =>
        picket(o, w, Math.round(w / 2)),
      );
    place({ x: 45.5, z: s * 28.4, yaw: pi / 2 }, (o) => picket(o, 7.2, 3));
  }
  for (const { x, z, w, d } of penRails)
    place({ x, z, yaw: w > d ? 0 : pi / 2 }, (o) =>
      railFence(o, 2 * Math.max(w, d)),
    );
  pens.forEach((pen, i) => {
    const { gate, kind } = pen;
    for (const s of sides)
      place({ x: gate.x + s * gate.half, z: gate.z }, (o) => {
        box(o, cream, 0, 0.62, 0, 0.26, 1.24, 0.26);
        rock(o, penColors[kind], 0, 1.4, 0, 0.21, 0.21, 0.21);
      });
    // A picture beside the gate, facing out toward the lane.
    const outside = gate.z === pen.z1 ? pi : 0;
    place({ x: gate.x - gate.half - 0.75, z: gate.z, yaw: outside }, (o) =>
      board(o, kind),
    );
    place(troughs[i], (o) => trough(o, troughs[i], kind));
  });
  for (const o of boards) place(o, (f) => board(f, o.picture));
  for (const o of hives) place({ ...o, yaw: o.x < 70 ? 1.57 : -1.57 }, hive);
  for (const o of scarecrows) place(o, scarecrow);
  for (const o of hayRolls) place({ ...o, yaw: 0.5 }, hayRoll);
  place(pond, pool);
  const trees = planting(land, zone);
  for (const quarter of quarters) bake(quarter);
  grasses(land);
  belt(land);

  const cutaways = buildings.map((site) => {
    const o = group(land, site.x, 0, site.z);
    o.name = site.kind;
    o.rotation.y = site.yaw;
    models[site.kind](o, site.variant);
    bake(o);
    return { o, box: { ...site, w: site.w + 0.45, d: site.d + 0.45 } };
  });
  // Instances can't be switched off, so sink a tree under the ground
  // while it stands between the courier and the camera.
  const shown = new T.Matrix4();
  const canopies = orchard.map(({ x, z }) => ({
    box: { x, z, w: 1.5, d: 1.5, low: 1.3, top: 3.8 },
    hidden: false,
  }));

  return (p, camera) => {
    land.visible = p.x > 20 && p.z < 46;
    if (!land.visible) return;
    for (const { o, box } of cutaways) o.visible = !hides(box, p, camera);
    canopies.forEach((tree, i) => {
      const hidden = hides(tree.box, p, camera);
      if (hidden === tree.hidden) return;
      tree.hidden = hidden;
      trees.getMatrixAt(i, shown);
      shown.elements[13] = hidden ? -40 : 0;
      trees.setMatrixAt(i, shown);
      trees.instanceMatrix.needsUpdate = true;
    });
  };
}
