import * as T from "three";
import { cone, piece, box } from "../model.js";
import { mount } from "../village/details.js";
import { leaf } from "../village/crops.js";
import { blossom } from "./landmarks.js";

const { PI, sin, cos } = Math;
const bark = 0x4a343c,
  bough = 0x71483c;
const leaves = new T.IcosahedronGeometry();
const pad = new T.CircleGeometry(1, 11, 0.22, PI * 2 - 0.44).rotateX(-PI / 2);

// Bent trunks, arching roots and longest falling tendrils along the rim.
export function willow(o) {
  cone(o, bark, 0, 1.54, 0, 1.01, 4.4, 0.48, 7).rotation.z = -0.18;
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * PI) / 5;
    mount(o, 0, 0, 0, a, (w) => {
      cone(w, bark, 0, 0.65, 0.92, 0.31, 2.6, 1.15, 4).rotation.x = -0.72;
      cone(w, bough, 0, 0.1, 1.78, 0.29, 1.21, 0.76, 4).rotation.x = -0.16;
      const h = 5.58 + 0.98 * cos(i * 2.5);
      cone(w, bough, 0, 3.84, 0.93, 0.44, 3.28, 0.45, 5).rotation.x = 0.85;
      piece(
        w,
        leaves,
        i % 2 ? 0x267765 : 0x1a675d,
        0,
        h,
        2.01,
        2.28,
        1.91,
        2.32,
      );
      piece(
        w,
        leaves,
        i % 2 ? 0x4b9d64 : 0x369070,
        0,
        h + 0.93,
        2,
        1.81,
        1.28,
        1.9,
      );
      for (let j = -2; j <= 2; j++) {
        const length = 1.12 + 0.79 * cos(i + j * 4);
        const z = 3.71 - 0.18 * j * j;
        piece(
          w,
          leaf,
          j % 2 ? 0x2c896c : 0x509958,
          j * 0.82,
          h - 0.57,
          z,
          0.63,
          1.52 + length,
          0.59,
        ).rotation.x = 0.12 * j;
        if (j % 2)
          piece(
            w,
            leaf,
            0x95c652,
            j * 0.82,
            h - 1.42 - length,
            z + 0.12,
            0.27,
            0.73,
            0.22,
          );
      }
    });
  }
  piece(o, leaves, 0x76b558, 0.3, 7.88, 0.13, 2.75, 1.59, 2.85);
}

export function cypress(o) {
  cone(o, bark, 0, 2.56, 0, 0.83, 6.47, 0.42, 6);
  for (let i = 0; i < 3; i++) {
    piece(
      o,
      leaves,
      [0x214e4d, 0x26655e, 0x317c6a][i],
      0.37 * cos(i * 3),
      5.4 + i * 1.91,
      0,
      2.82 - 0.46 * i,
      3.51,
      2.67 - 0.45 * i,
    );
  }
}

export function reeds(o) {
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    piece(
      o,
      leaf,
      i % 2 ? 0x91b542 : 0x47843c,
      0.44 * sin(a),
      0.19,
      0.44 * cos(a),
      0.106,
      0.77 + 0.23 * cos(i),
      0.23,
    ).rotation.set(0.52, a, 0, "YXZ");
  }
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.32,
      y = 1.34 - 0.34 * (i % 2) - 0.14 * i;
    box(o, 0x709153, x, y * 0.5 - 0.17, 0, 0.064, y + 0.45, 0.066);
    cone(o, 0x913e27, x, y, 0, 0.106, 0.43, 0.91, 5);
  }
}

export function lilies(o) {
  for (let i = 0; i < 4; i++) {
    const r = 0.53 - i * 0.082;
    piece(
      o,
      pad,
      i % 2 ? 0x509635 : 0x96b545,
      i ? 0.97 * cos(2 * i) : 0,
      0,
      i ? 0.97 * sin(2 * i) : 0,
      r,
      1,
      r,
    ).rotation.y = i * 4;
  }
  mount(o, 0, 0.014, 0, 0, (w) => {
    blossom(w);
    for (const p of w.children) {
      p.position.multiplyScalar(0.38);
      p.scale.multiplyScalar(0.38);
    }
  });
}
