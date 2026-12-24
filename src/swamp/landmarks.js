import * as T from "three";
import { box, cone, piece, rock } from "../model.js";
import { beam, mount, disc, planter, ivy } from "../village/details.js";
import { leaf } from "../village/crops.js";

const { PI, sin, cos } = Math;
const bark = 0x492e39,
  cedar = 0x985139,
  cream = 0xffd88d,
  gilt = 0xffac3b,
  teal = 0x245967,
  jade = 0x25a289,
  sun = 0xffed90;
const sides = [-1, 1],
  crown = new T.IcosahedronGeometry();
export function lantern(o) {
  box(o, bark, 0, 0.44, 0, 0.24, 1.5, 0.24);
  box(o, cedar, 0, 0.8, 0, 0.31, 0.09, 0.31);
  box(o, gilt, 0, 1.14, 0, 0.48, 0.13, 0.48);
  box(o, sun, 0, 1.43, 0, 0.41, 0.48, 0.41);
  for (const s of sides)
    for (const t of sides)
      box(o, cedar, s * 0.2, 1.44, t * 0.2, 0.05, 0.53, 0.05);
  cone(o, teal, 0, 1.83, 0, 0.49, 0.34, 0.25, 4).rotation.y = PI / 4;
  piece(o, leaf, gilt, 0, 2.06, 0, 0.12, 0.17, 0.12);
}

// A woven, upswept roof and a hanging potion sign above the landing.
// The hut stands on stilts at the water's edge with its own little pier.
export function apothecary(o) {
  for (const s of sides) {
    for (const z of [-1.8, 1.8, 2.8]) {
      cone(o, bark, s * 1.97, 0.15, z, 0.17, 1.18, 1, 7);
      cone(o, cedar, s * 1.97, 0.45, z, 0.2, 0.14, 1, 7);
    }
    box(o, bark, s * 1.97, 0.55, 0.39, 0.32, 0.29, 5.34);
  }
  for (let i = 0; i < 13; i++)
    box(
      o,
      i % 2 ? 0xc8874a : 0xb56e42,
      0,
      0.68,
      2.83 - i * 0.41,
      4.68,
      0.16,
      0.397,
    );
  for (let i = 0; i < 3; i++)
    box(o, cedar, 0, 0.1 + 0.24 * i, 3.74 - i * 0.32, 2.1, 0.24, 0.42);
  // Curved plaster walls with a chestnut frame and mullioned windows.
  cone(o, 0xf0b15a, 0, 2.3, 0, 2.58, 3.13, 0.95, 8).rotation.y = PI / 8;
  for (let i = 0; i < 8; i++)
    mount(o, 0, 0.76, 0, (i * PI) / 4, (w) => {
      box(w, bark, -0.94, 1.5, 2.36, 0.18, 3.1, 0.25);
      box(w, cedar, 0, 0.13, 2.4, 1.95, 0.25, 0.18);
      beam(w, bark, -0.95, 2, -0.19, 2.94, 2.33, 0.16, 0.16);
      beam(w, bark, 0.95, 2, 0.19, 2.94, 2.33, 0.16, 0.16);
      const face = 2.46;
      if (!i) {
        disc(w, bark, 0, 1.67, face, 0.85, 0.17);
        box(w, bark, 0, 0.83, face, 1.7, 1.67, 0.17);
        disc(w, jade, 0, 1.67, face + 0.1, 0.68, 0.17);
        for (let k = -2; k <= 2; k++)
          box(
            w,
            k % 2 ? 0x368887 : 0x30817e,
            k * 0.265,
            0.86,
            face + 0.11,
            0.252,
            1.74,
            0.16,
          );
        disc(w, gilt, 0, 1.7, face + 0.2, 0.41, 0.08, 8);
        disc(w, sun, 0, 1.7, face + 0.26, 0.32, 0.08, 8);
        box(w, bark, 0, 1.7, face + 0.31, 0.072, 0.67, 0.05);
        box(w, bark, 0, 1.7, face + 0.31, 0.68, 0.07, 0.05);
        disc(w, gilt, 0.43, 0.84, face + 0.2, 0.101, 0.15, 8);
      } else {
        disc(w, bark, 0, 1.6, face, 0.715, 0.15, 8);
        disc(w, gilt, 0, 1.6, face + 0.09, 0.618, 0.09, 8);
        disc(w, sun, 0, 1.6, face + 0.15, 0.555, 0.09, 8);
        box(w, bark, 0, 1.6, face + 0.21, 0.08, 1.14, 0.07);
        box(w, bark, 0, 1.6, face + 0.21, 1.14, 0.08, 0.07);
        if (i === 1 || i === 7) planter(w, 0, 0.87, face + 0.12, 1.5);
      }
    });
  // Layered green shingle skirts curl toward a golden chimney cap.
  for (const [y, r, h, c] of [
    [3.8, 3.21, 1.33, teal],
    [4.68, 2.67, 1.22, 0x29767a],
    [5.42, 2.06, 1.08, jade],
    [6, 1.58, 1.8, 0x275b6e],
  ]) {
    cone(o, c, 0, y + h / 2, 0, r, h, 0.43, 12);
    cone(o, y === 3.8 ? bark : teal, 0, y, 0, r, 0.16, 1, 12);
    cone(o, gilt, 0, y - 0.11, 0, r * 0.99, 0.058, 1, 12);
  }
  cone(o, bark, 0, 8.26, 0, 0.45, 1.35, 1, 8);
  for (const y of [7.83, 8.77]) cone(o, gilt, 0, y, 0, 0.59, 0.17, 1, 8);
  cone(o, teal, 0, 9.07, 0, 0.77, 0.36, 0.26, 8);
  for (const s of sides) ivy(o, s * 1.43, 3.72, 2.61, s, 8);
  mount(o, 0, 0, 0, 0.68, (w) => {
    box(w, bark, 0, 3.59, 3.56, 0.15, 0.2, 2.65);
    box(w, bark, 0, 3.22, 4.49, 0.072, 0.67, 0.078);
    disc(w, bark, 0, 2.45, 4.48, 0.83, 0.18, 10);
    disc(w, gilt, 0, 2.45, 4.6, 0.737, 0.11, 10);
    disc(w, teal, 0, 2.45, 4.67, 0.664, 0.09, 10);
    disc(w, cream, 0, 2.35, 4.75, 0.364, 0.084, 10);
    box(w, cream, 0, 2.68, 4.75, 0.31, 0.38, 0.08);
    box(w, cedar, 0, 2.9, 4.75, 0.42, 0.12, 0.08);
    disc(w, 0xe5538e, 0, 2.33, 4.83, 0.276, 0.045, 10);
    disc(w, 0xffd3ef, -0.12, 2.44, 4.87, 0.067, 0.047, 7);
  });
}

export function boat(o) {
  // Twin dark gunwales and gold trim rise at the bow and stern.
  for (let i = -4; i <= 4; i++) {
    const w = 0.92 - 0.034 * i * i;
    box(o, i % 2 ? 0xbc7947 : 0xb16d41, 0, 0.05, i * 0.535, w * 2, 0.23, 0.55);
    for (const s of sides) {
      const x = s * w,
        z = i * 0.535,
        h = 0.58 + 0.026 * i * i;
      for (const [y, t, c] of [
        [h / 2, h, teal],
        [h, 0.12, gilt],
        [h + 0.09, 0.087, bark],
      ])
        box(o, c, x, y - 0.23, z, 0.19, t, 0.67).rotation.y = -s * i * 0.124;
    }
    if (i === -2 || i === 1)
      box(o, cream, 0, 0.41, i * 0.535, 2 * w, 0.11, 0.28);
  }
  for (const s of sides) {
    box(o, bark, 0, 0.48, 2.5 * s, 0.87, 1.18, 0.19);
    box(o, gilt, 0, 1.08, 2.5 * s, 0.92, 0.13, 0.25);
  }
  mount(o, 0, 0.99, -2.45, 0, lantern);
  cone(o, bark, 0, 2.68, 0.24, 0.076, 5.1, 1, 7);
  box(o, bark, 0, 4.61, 0.26, 2.44, 0.125, 0.125).rotation.z = 0.32;
  for (let i = 0; i < 8; i++) {
    const x = -0.91 + i * 0.26;
    box(
      o,
      i % 2 ? cream : 0xed7541,
      x,
      3.4 + 0.32 * x,
      0.37 + 0.25 * cos(1.58 * x),
      0.28,
      2.19,
      0.065,
    ).rotation.y = 0.35 * sin(1.58 * x);
  }
  disc(o, teal, 0, 3.42, 0.69, 0.53, 0.093, 8);
  disc(o, sun, 0, 3.42, 0.75, 0.37, 0.093, 8);
  for (const s of sides) {
    box(o, cedar, s * 0.64, 0.77, 0.33, 0.092, 0.093, 3.49).rotation.y =
      s * 0.43;
    box(o, cream, s * 1.32, 0.77, 1.77, 0.27, 0.105, 0.84).rotation.y =
      s * 0.43;
  }
}

// Little water lilies have the same petal silhouette as the great lotus.
export function blossom(o) {
  for (let i = 0; i < 9; i++) {
    const a = (i * PI * 2) / 9;
    piece(
      o,
      leaf,
      i % 2 ? 0xf56597 : 0xffa0af,
      0.54 * sin(a),
      0.32,
      0.54 * cos(a),
      0.29,
      0.74,
      0.195,
    ).rotation.set(0.97, a, 0, "YXZ");
  }
  piece(o, crown, sun, 0, 0.43, 0, 0.5, 0.43, 0.5);
}

export function lotus(o) {
  for (const s of sides) {
    mount(o, s * 4.35, 0, 0, 0, (w) => {
      cone(w, 0x44616a, 0, 1.39, 0, 0.84, 3.45, 0.71, 5);
      for (const y of [0.39, 0.7, 2.89, 3.33])
        cone(
          w,
          y === 0.7 || y === 3.33 ? gilt : teal,
          0,
          y,
          0,
          0.93,
          0.22,
          1,
          5,
        );
      piece(w, leaf, 0x93ffe4, 0, 4.28, 0, 0.51, 1.09, 0.51);
      for (let i = 0; i < 3; i++)
        box(w, sun, 0, 1.36 + i * 0.43, 0.64, 0.21, 0.21, 0.07).rotation.z =
          PI / 4;
      ivy(w, -0.55, 3.28, 0.67, 1, 8);
    });
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 10; i++) {
      const a = ((i + j * 0.5) * PI) / 5,
        r = 2.16 - j * 0.62;
      const p = piece(
        o,
        crown,
        [0x267365, 0xe55084, 0xffb6b3][j],
        r * sin(a),
        0.15 + 0.69 * j,
        r * cos(a),
        1.13 - 0.22 * j,
        2.3 - 0.18 * j,
        0.59 - 0.062 * j,
      );
      p.rotation.set(1.48 - j * 0.43, a, 0, "YXZ");
    }
  rock(o, gilt, 0, 2.34, 0, 1.27, 0.93, 1.27);
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5;
    cone(o, gilt, sin(a) * 0.88, 2.78, cos(a) * 0.88, 0.059, 1, 0.91, 6);
    rock(o, sun, sin(a) * 0.88, 3.28, cos(a) * 0.88, 0.15, 0.21, 0.15);
  }
}
