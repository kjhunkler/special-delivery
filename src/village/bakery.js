import * as T from "three";
import { box, cone, piece, rock } from "../model.js";
import { ivy } from "./details.js";

export const chimney = new T.Vector3(2.17, 8.84, -2.56);

const timber = 0x643229,
  oak = 0xa44e28,
  plaster = 0xffdda0,
  shadow = 0x39212b,
  brass = 0xffb838,
  crust = 0xe98c30,
  flour = 0xffe6ab,
  sides = [-1, 1];
const gem = new T.OctahedronGeometry();

function prism(outline, depth) {
  return new T.ExtrudeGeometry(outline, {
    depth,
    bevelEnabled: false,
    curveSegments: 5,
  });
}

function roof(o) {
  const gable = new T.Shape();
  gable.moveTo(-3.2, 0);
  gable.lineTo(3.2, 0);
  gable.lineTo(0, 3);
  piece(o, prism(gable, 5.5), plaster, 0, 5.44, -5.3);
  const slope = Math.atan2(3, 3.2);
  const reds = [0xb73625, 0xc04024, 0xda532a, 0xc94828, 0xb93b20];
  for (const s of sides) {
    box(o, timber, 1.82 * s, 6.77, -2.5, 5, 0.22, 6.33).rotation.z = -s * slope;
    // Start each alternating course with a half tile for staggered seams.
    for (let row = 0; row < 8; row++) {
      const x = (row + 0.5) * 0.455;
      const count = 9 + (row % 2);
      for (let j = 0; j < count; j++) {
        const start = Math.max(0, j - 0.5 * (row % 2));
        const end = Math.min(9, j + 1 - 0.5 * (row % 2));
        const tint = reds[(17 * j + 13 * row + j * row) % reds.length];
        box(
          o,
          tint,
          s * x,
          8.697 - (x * 3) / 3.2,
          -5.7 + 0.36 * (start + end) + 0.016 * (row % 2),
          0.695,
          0.166,
          0.72 * (end - start) - 0.014,
        ).rotation.z = -s * (slope - 0.12);
      }
    }
    box(o, oak, s * 1.82, 6.77, 0.68, 5.07, 0.24, 0.14).rotation.z = -s * slope;
    box(o, timber, s * 3.58, 5, -2.5, 0.23, 0.23, 6.45);
    for (const z of [-5, -3.8, -2.6, -1.4, -0.2]) {
      box(o, timber, s * 3.32, 4.88, z, 0.14, 0.68, 0.17).rotation.z =
        -s * 0.78;
    }
    box(o, timber, 1.47 * s, 6.87, 0.24, 4.21, 0.16, 0.14).rotation.z =
      -s * slope;
    box(o, timber, s * 0.79, 6.26, 0.24, 0.16, 2.19, 0.14).rotation.z =
      -s * 0.72;
  }
  box(o, timber, 0, 6.81, 0.26, 0.22, 2.87, 0.17);
  for (let i = 0; i < 9; i++) {
    cone(
      o,
      i % 2 ? 0xd45931 : 0xbc4027,
      0,
      8.71,
      -5.34 + i * 0.72,
      0.21,
      0.74,
      0.86,
      8,
    ).rotation.x = Math.PI / 2;
  }

  // A brick chimney breaks the roofline on the street side.
  const { x, z } = chimney;
  box(o, 0xb85b41, x, 7.27, z, 0.94, 2.9, 0.96);
  for (let i = 0; i < 6; i++) {
    box(
      o,
      i % 2 ? 0xe58a57 : 0x964331,
      x - 0.48,
      7.04 + i * 0.23,
      z + 0.19 * Math.cos(i * 2),
      0.033,
      0.194,
      0.42,
    );
    box(
      o,
      i % 2 ? 0x964331 : 0xe58a57,
      x + 0.19 * Math.sin(i * 2),
      7.04 + i * 0.23,
      z + 0.48,
      0.42,
      0.194,
      0.033,
    );
  }
  box(o, timber, x, 8.48, z, 1.11, 0.14, 1.09);
  box(o, 0xdc7951, x, 8.69, z, 1.28, 0.29, 1.25);
  box(o, shadow, x, 8.84, z, 0.8, 0.04, 0.8);
}

function windowBox(o, x, y, z, bloom) {
  box(o, timber, x, y, z, 1.21, 1.39, 0.13);
  box(o, 0xffb94d, x, y, z + 0.069, 0.92, 1.14, 0.032);
  box(o, 0xffdd6f, x, y + 0.27, z + 0.09, 0.91, 0.54, 0.023);
  box(o, oak, x, y, z + 0.11, 1.04, 0.074, 0.1);
  box(o, oak, x, y, z + 0.11, 0.074, 1.2, 0.1);
  box(o, timber, x, y - 0.68, z + 0.05, 1.46, 0.14, 0.4);
  for (const s of sides) {
    box(o, 0x277576, x + s * 0.8, y, z, 0.37, 1.22, 0.12);
    for (const k of sides)
      box(o, 0x134751, x + s * 0.8, y + k * 0.44, z + 0.082, 0.39, 0.1, 0.065);
  }
  if (!bloom) return;
  box(o, oak, x, y - 0.61, z + 0.24, 1.39, 0.3, 0.32);
  box(o, timber, x, y - 0.49, z + 0.24, 1.46, 0.078, 0.39);
  for (let j = -3; j <= 3; j++) {
    const a = x + j * 0.207;
    piece(
      o,
      gem,
      j % 2 ? 0x3f802f : 0x829d29,
      a,
      y - 0.42,
      z + 0.25,
      0.15,
      0.25,
      0.154,
    ).rotation.z = j * 0.55;
    box(o, 0x4e7623, a, y - 0.373, z + 0.339, 0.035, 0.288, 0.034);
    piece(
      o,
      gem,
      j % 2 ? 0xff5f59 : 0xfff6c8,
      a,
      y - 0.29 - 0.08 * Math.cos(4 * j),
      z + 0.379,
      0.099,
      0.103,
      0.08,
    );
  }
}

function structure(o) {
  box(o, 0xb28870, 0, 0.12, -2.65, 6.4, 0.84, 5.3);
  box(o, plaster, 0, 1.96, -2.65, 6.4, 2.84, 5.3);
  box(o, plaster, 0, 4.4, -2.55, 6.4, 2.08, 5.5);
  for (const s of sides) {
    box(o, timber, s * 3.11, 2.72, -0.04, 0.24, 5.43, 0.29);
    box(o, timber, s * 3.11, 2.72, -5.23, 0.24, 5.43, 0.27);
    box(o, timber, s * 3.14, 2.73, -2.65, 0.21, 5.42, 0.19);
    box(
      o,
      timber,
      s * 3.17,
      1.08,
      -2.65 + s * 0.41,
      0.18,
      1.34,
      0.18,
    ).rotation.x = s * 0.71;
    box(o, timber, s * 1.16, 4.45, 0.22, 0.166, 1.93, 0.18);
    box(o, timber, s * 3.076, 4.45, 0.22, 0.25, 1.93, 0.18);
  }
  box(o, timber, 0, 0.53, -2.66, 6.53, 0.18, 5.41);
  for (const y of [3.42, 5.44])
    box(o, timber, 0, y, -2.54, 6.59, y === 3.42 ? 0.29 : 0.18, 5.75);
  box(o, oak, 0, 3.61, -2.54, 6.62, 0.105, 5.81);
  for (const x of [-3, -1.56, 0, 1.04, 3]) {
    box(o, timber, x, 3.21, 0.12, 0.18, 0.41, 0.41).rotation.x = 0.69;
  }
  for (const s of sides) windowBox(o, s * 2.1, 4.51, 0.226, true);
  // Apply the side elevation once so the caller can bake the entire shop.
  const side = new T.Group();
  for (const x of [-1.3, 1.3]) {
    windowBox(side, x, 1.91, 0.02, true);
    windowBox(side, x, 4.48, 0.022, false);
  }
  side.position.set(-3.2, 0, -2.65);
  side.rotation.y = -Math.PI / 2;
  side.updateMatrix();
  for (const part of [...side.children]) {
    part.applyMatrix4(side.matrix);
    o.add(part);
  }
}

function door(o) {
  const x = 1.98;
  const arch = new T.Shape();
  arch.moveTo(-1, 0);
  arch.lineTo(1, 0);
  arch.absarc(0, 2.04, 1, 0, Math.PI, false);
  const shape = prism(arch, 0.1);
  piece(o, shape, shadow, x, 0, 0.065, 0.975, 1, 1);
  piece(o, shape, oak, x, 0, 0.15, 0.839, 0.959, 1);
  for (let j = -2; j <= 2; j++) {
    const h = 1.95 + 0.959 * Math.sqrt(1 - ((0.28 * j) / 0.839) ** 2);
    box(o, timber, x + j * 0.28, h / 2, 0.25, 0.021, h, 0.014);
  }
  for (const y of [0.58, 1.65]) {
    box(o, shadow, x + 0.534, y, 0.29, 0.6, 0.133, 0.068);
    piece(o, gem, brass, x + 0.31, y, 0.33, 0.048, 0.048, 0.03);
  }
  for (const [color, r, z] of [
    [timber, 0.44, 0.299],
    [0xffcb55, 0.335, 0.341],
  ])
    cone(o, color, x, 2.19, z, r, 0.086, 1, 12).rotation.x = Math.PI / 2;
  for (const s of sides)
    box(o, timber, x, 2.19, 0.391 + s * 0.007, 0.062, 0.74, 0.052).rotation.z =
      (s * Math.PI) / 4;
  rock(o, brass, x - 0.54, 1.16, 0.34, 0.119, 0.119, 0.116);
  box(o, 0xdeaf83, x, 0.054, 0.29, 1.91, 0.18, 0.68);
}

function display(o) {
  const x = -1.01;
  box(o, shadow, x, 1.84, 0.071, 3.86, 2.44, 0.155);
  box(o, 0x773632, x, 2, 0.16, 3.53, 1.98, 0.045);
  for (const s of sides)
    box(o, timber, x + s * 1.9, 1.66, 0.095, 0.21, 3.32, 0.29);
  for (let i = 0; i < 10; i++)
    box(
      o,
      i % 2 ? oak : 0xbc6736,
      x + (i - 4.5) * 0.369,
      0.47,
      0.338,
      0.355,
      0.905,
      0.622,
    );
  for (const y of [0.18, 0.91, 1.7])
    box(o, timber, x, y, 0.378, 3.8, 0.147, 0.706);
  for (const y of [1, 1.79]) {
    box(o, 0xe1974d, x, y, 0.38, 3.78, 0.047, 0.689);
    for (let j = -2; j <= 2; j++) {
      const a = x + j * 0.675;
      // The longer loaves lean against the back of the bottom shelf.
      const lean = y === 1 ? 0.38 : 0;
      rock(
        o,
        j % 2 ? crust : 0xf7b04a,
        a,
        y + 0.234,
        0.448,
        0.337,
        0.222 + lean * 0.28,
        0.224,
      ).rotation.z = lean;
      for (const s of sides)
        box(
          o,
          flour,
          a + s * 0.102,
          y + 0.317 + s * lean * 0.096,
          0.64,
          0.042,
          0.147,
          0.039,
        ).rotation.set(-0.38, 0, -0.47);
    }
  }
  const hem = new T.Shape();
  hem.moveTo(-0.23, 0);
  hem.lineTo(0.23, 0);
  hem.absarc(0, -0.075, 0.23, 0, -Math.PI, true);
  const fabric = prism(hem, 0.054);
  for (let i = -4; i <= 4; i++) {
    const stripe = i % 2 ? 0xffefbc : 0xc62e29;
    const a = x + i * 0.46;
    box(o, stripe, a, 2.987, 0.473, 0.46, 0.092, 0.864).rotation.x = 0.54;
    box(o, stripe, a, 2.716, 1.082, 0.46, 0.091, 0.529).rotation.x = 0.229;
    piece(o, fabric, stripe, a, 2.68, 1.309);
  }
  box(o, timber, x, 2.585, 1.218, 4.3, 0.081, 0.083);
  for (const s of sides)
    box(o, timber, x + s * 1.88, 2.44, 0.698, 0.081, 0.081, 1.102).rotation.x =
      -0.288;
}

function pretzel(o) {
  const y = 4.5;
  box(o, timber, 0, y, 0.27, 1.19, 1.19, 0.21);
  for (const [r, z, c] of [
    [1.046, 0.39, timber],
    [0.992, 0.457, brass],
    [0.925, 0.5, 0x88212f],
  ])
    cone(o, c, 0, y, z, r, 0.109, 1, 24).rotation.x = Math.PI / 2;
  // The two tails cross at different depths, like a knot in bread dough.
  const path = new T.CatmullRomCurve3(
    [
      [-0.44, -0.36, 0.74],
      [0, 0, 0.78],
      [0.36, 0.443, 0.693],
      [0.668, 0.32, 0.68],
      [0.639, -0.09, 0.68],
      [0.33, -0.354, 0.652],
      [0, -0.419, 0.656],
      [-0.33, -0.354, 0.652],
      [-0.639, -0.09, 0.68],
      [-0.668, 0.32, 0.68],
      [-0.36, 0.443, 0.689],
      [0, 0, 0.59],
      [0.44, -0.36, 0.74],
    ].map(([x, h, z]) => new T.Vector3(x, h, z)),
  );
  piece(o, new T.TubeGeometry(path, 42, 0.113, 7), 0xffb324, 0, y);
  for (const s of sides) {
    rock(o, brass, s * 0.44, y - 0.36, 0.74, 0.124, 0.125, 0.11);
    for (const [x, h] of [
      [0.36, 0.454],
      [0.66, 0.213],
      [0.116, -0.414],
    ]) {
      piece(o, gem, flour, x * s, y + h, 0.782, 0.039, 0.039, 0.036);
    }
  }
}

// Origin on the street, centered between the corner posts. Faces +Z.
export function makeBakery(parent) {
  structure(parent);
  roof(parent);
  display(parent);
  door(parent);
  pretzel(parent);
  ivy(parent, 3.13, 5.28, 0.335, -1, 10);
}
