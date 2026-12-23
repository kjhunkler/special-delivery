import * as T from "three";
import { group, bake, box, cone, rock, piece } from "./model.js";

const stone = 0xe5cba7,
  rim = 0xffe9c1,
  shadow = 0xab887d,
  slate = 0x244579,
  trim = 0x183260,
  oak = 0x783b2a,
  gold = 0xffb528,
  red = 0xd32a32,
  dark = 0x29223a;

function arch(parent, x, y, z, r, h, color) {
  const shape = new T.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(r, 0);
  shape.lineTo(r, h);
  shape.absarc(0, h, r, 0, Math.PI, false);
  shape.lineTo(-r, 0);
  return piece(
    parent,
    new T.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: false,
      curveSegments: 6,
    }),
    color,
    x,
    y,
    z,
  );
}
function flag(parent, x, y, z) {
  cone(parent, oak, x, y, z, 0.044, 2.02, 1, 7);
  rock(parent, gold, x, y + 1.07, z, 0.139, 0.139, 0.139);
  const border = new T.Shape();
  border.moveTo(0, 0);
  border.lineTo(1.85, -0.07);
  border.lineTo(1.41, 0.37);
  border.lineTo(1.85, 0.88);
  border.lineTo(0, 0.83);
  border.closePath();
  piece(
    parent,
    new T.ExtrudeGeometry(border, { depth: 0.048, bevelEnabled: false }),
    red,
    x,
    y,
    z,
  );
  box(
    parent,
    0xffce52,
    x + 0.56,
    y + 0.42,
    z + 0.064,
    0.38,
    0.38,
    0.03,
  ).rotation.z = 0.785;
}

function tower(parent, x, z, h, r) {
  cone(parent, stone, x, h / 2, z, r, h, 1, 16);
  for (const [y, width, height, c] of [
    [0.6, 1.08, 1.2, shadow],
    [1.26, 1.12, 0.16, rim],
    [h - 2.27, 1.04, 0.21, shadow],
    [h - 2.1, 1.09, 0.17, rim],
    [h - 0.23, 1.08, 0.28, rim],
    [h, 1.22, 0.24, trim],
  ]) {
    cone(parent, c, x, y, z, r * width, height, 1, 16);
  }
  for (let j = 0; j < 7; j++) {
    const a = (Math.PI * (j - 3)) / 8;
    const window = group(
      parent,
      x + r * 0.993 * Math.sin(a),
      h - 1.92,
      z + r * 0.993 * Math.cos(a),
    );
    window.rotation.y = a;
    arch(window, 0, 0, 0, 0.227, 0.942, shadow);
    arch(window, 0, 0.04, 0.026, 0.153, 0.902, 0x232947);
    box(window, rim, 0, 0, 0.04, 0.5, 0.12, 0.22);
    // Keep all the arched windows in the same draw as the stonework.
    window.updateMatrix();
    for (const detail of [...window.children]) {
      detail.applyMatrix4(window.matrix);
      parent.add(detail);
    }
    parent.remove(window);
  }
  for (let i = 0; i < 5; i++) {
    const base = r * (1.36 - i * 0.266);
    const y = h + 0.1 + i * r * 0.391;
    cone(parent, trim, x, y, z, base, 0.081, 1, 16);
    cone(
      parent,
      [slate, 0x2b538d, 0x365e9c, 0x3b69a5, 0x4475ad][i],
      x,
      y + r * 0.21,
      z,
      base,
      r * 0.42,
      Math.max(0, 1 - (r * 0.329) / base),
      16,
    );
  }
  cone(parent, gold, x, h + r * 1.93, z, 0.21, 0.421, 0.3, 8);
  flag(parent, x, h + r * 2.09, z);
}

function cottage(parent, x, y, z, s) {
  const house = group(parent, x, y, z);
  house.rotation.y = -s * 0.41;
  box(house, 0xffcf8c, 0, 1.96, 0, 5.8, 3.9, 4.47);
  const roof = 0xbb4530;
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      box(
        house,
        j === 2 ? 0xd55833 : roof,
        side * (2.75 - j * 1.11),
        4.19 + j * 0.95,
        0,
        1.72,
        0.246,
        5.37,
      ).rotation.z = -side * 0.718;
    }
    for (const k of [-1, 1])
      box(house, oak, side * 2.82, 1.95, k * 2.21, 0.23, 3.91, 0.23);
    for (const y of [0.48, 2.24, 3.66])
      box(house, oak, 0, y, side * 2.201, 5.84, 0.19, 0.17);
    for (const y of [0.81, 2.62]) {
      box(house, dark, side * 1.68, y + 0.366, 2.252, 0.925, 0.947, 0.14);
      box(house, 0xffc04f, side * 1.68, y + 0.366, 2.327, 0.701, 0.767, 0.036);
      box(house, oak, side * 1.68, y + 0.366, 2.356, 0.077, 0.83, 0.074);
      box(house, oak, side * 1.68, y + 0.398, 2.356, 0.83, 0.077, 0.074);
      box(house, oak, side * 1.68, y - 0.14, 2.374, 1.26, 0.112, 0.342);
    }
  }
  const gable = new T.Shape();
  gable.moveTo(-2.9, 0);
  gable.lineTo(2.9, 0);
  gable.lineTo(0, 2.52);
  gable.closePath();
  piece(
    house,
    new T.ExtrudeGeometry(gable, { depth: 4.47, bevelEnabled: false }),
    0xffcf8c,
    0,
    3.84,
    -2.235,
  );
  for (const side of [-1, 1]) {
    box(
      house,
      oak,
      side * 0.968,
      4.495,
      2.251,
      0.146,
      2.228,
      0.128,
    ).rotation.z = -side * 0.87;
    box(house, oak, side * 1.41, 5.062, 2.294, 3.91, 0.176, 0.17).rotation.z =
      -side * 0.718;
  }
  box(house, oak, 0, 4.34, 2.24, 0.19, 4.34, 0.18);
  arch(house, 0, 0, 2.241, 0.68, 1.35, oak);
  box(house, shadow, 1.73, 5.48, -1.17, 0.69, 2.67, 0.7);
  box(house, 0x7d5144, 1.73, 6.85, -1.17, 0.89, 0.234, 0.91);
  bake(house);
}

export function makeCastle(scene) {
  const castle = group(scene, 0, 0, -7.5);
  box(castle, stone, 0, 4, -29, 13, 8, 6);
  for (let i = -1; i <= 1; i++) tower(castle, i * 5, -28, i ? 9.66 : 12, 2.25);
  box(castle, 0xd1b69d, 0, 2.5, -23, 29, 5, 2);
  for (let i = -14; i <= 14; i++) box(castle, rim, i, 5.35, -23, 0.63, 0.7, 2);
  for (const y of [0.42, 4.81])
    box(castle, shadow, 0, y, -21.93, 29, 0.32, 0.26);
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 28; j++) {
      if ((i * 19 + j * 13) % 11 < 3)
        box(
          castle,
          [0xe3c7a6, 0xb99c90, 0xdac0a9][j % 3],
          j - 14 + 0.5 * (i % 2),
          0.23 + i * 0.489,
          -21.997,
          0.967,
          0.455,
          0.021,
        );
    }
  for (const s of [-1, 1]) {
    tower(castle, s * 4, -22, 7.26, 1.85);
    tower(castle, s * 11, -23, 6.48, 1.622);
    // Long heraldic banners on the gatehouse.
    box(castle, red, s * 4, 3.97, -20.103, 1.1, 2.1, 0.073);
    box(castle, red, s * 4, 2.91, -20.104, 0.777, 0.777, 0.074).rotation.z =
      0.785;
    box(castle, gold, s * 4, 4.97, -20.04, 1.46, 0.119, 0.104);
    box(castle, gold, s * 4, 3.964, -20.028, 0.527, 0.527, 0.034).rotation.z =
      0.785;
    cottage(castle, s * 10.58, 0, -20.37, s);
    cottage(castle, s * 16.95, 0.12, -24.1, s);
  }
  arch(castle, 0, 0, -21.588, 2.129, 2.57, shadow);
  arch(castle, 0, 0, -21.43, 1.762, 2.57, dark);
  arch(castle, 0, 0, -21.33, 1.552, 2.57, oak);
  for (let j = -5; j <= 5; j++) {
    const x = j * 0.28,
      height = 2.54 + Math.sqrt(1.55 ** 2 - x * x);
    box(castle, 0x502e2a, x, height / 2, -21.22, 0.037, height, 0.066);
  }
  for (let i = 0; i < 13; i++) {
    const angle = (i * Math.PI) / 12;
    box(
      castle,
      i % 2 ? rim : stone,
      1.986 * Math.cos(angle),
      2.57 + 1.986 * Math.sin(angle),
      -21.403,
      0.447,
      0.427,
      0.31,
    ).rotation.z = angle;
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++)
      box(
        castle,
        rim,
        s * 1.986,
        j * 0.51 + 0.243,
        -21.401,
        0.452,
        0.462,
        0.31,
      );
    for (const y of [0.79, 2.36])
      box(castle, dark, s * 0.843, y, -21.164, 1.324, 0.141, 0.116);
    rock(castle, gold, s * 0.288, 1.619, -21.146, 0.114, 0.114, 0.114);
  }
  bake(castle);
}
