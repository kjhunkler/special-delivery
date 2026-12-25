import * as T from "three";
import { group, bake, box, cone, rock, piece } from "./model.js";
import { panel, disc } from "./village/details.js";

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
function flag(parent, x, y, z, cloth = red) {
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
    cloth,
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

// Each jewel on the door has its counterpart on the throne inside.
const jewels = [0x19dcaa, 0x64caff, 0xff8736, 0xff557b];
const cut = new T.OctahedronGeometry(1);
function regalia(o) {
  panel(
    o,
    gold,
    [
      [-0.79, 2.72],
      [-1.04, 3.49],
      [-0.456, 3.15],
      [0, 3.847],
      [0.456, 3.15],
      [1.04, 3.49],
      [0.79, 2.72],
    ],
    -21.171,
    0.104,
  );
  for (const x of [-1.04, 0, 1.04])
    piece(o, cut, 0xfff3b5, x, x ? 3.49 : 3.847, -21.106, 0.104, 0.13, 0.101);
  box(o, 0xffef96, 0, 2.71, -21.093, 1.724, 0.087, 0.145);
  jewels.forEach((tint, i) => {
    const x = (i - 1.5) * 0.395;
    disc(o, trim, x, 2.937, -21.053, 0.151, 0.054, 8);
    piece(o, cut, tint, x, 2.937, -21.003, 0.117, 0.139, 0.082);
  });
  for (const side of [-1, 1]) {
    const x = side * 1.995,
      z = -21.043;
    box(o, trim, x, 1.774, -21.188, 0.193, 0.775, 0.222);
    cone(o, trim, x, 1.409, z, 0.057, 0.231, 4, 8);
    cone(o, gold, x, 1.564, z, 0.254, 0.078, 1, 8);
    cone(o, 0xffee91, x, 1.867, z, 0.174, 0.548, 1.29, 8);
    cone(o, gold, x, 2.167, z, 0.29, 0.089, 1, 8);
    cone(o, slate, x, 2.31, z, 0.329, 0.238, 0.1, 8);
    for (const s of [-1, 1])
      box(
        o,
        trim,
        x + 0.148 * s,
        1.858,
        z + 0.143,
        0.039,
        0.55,
        0.055,
      ).rotation.z = -0.075 * s;
  }
}

function gallery(o, side) {
  // Tall jewel windows echo the coloured light of the side chambers.
  for (let i = 0; i < 2; i++) {
    const x = (6.823 + 1.501 * i) * side;
    const c = jewels[i + (side > 0 ? 2 : 0)];
    arch(o, x, 1.23, -21.914, 0.584, 1.875, rim);
    arch(o, x, 1.394, -21.833, 0.468, 1.701, trim);
    arch(o, x, 1.456, -21.744, 0.362, 1.593, 0x4773a3);
    box(o, rim, x, 1.226, -21.788, 1.33, 0.158, 0.414);
    disc(o, gold, x, 3.041, -21.631, 0.276, 0.09, 10);
    disc(o, c, x, 3.041, -21.571, 0.206, 0.048, 10);
    for (let k = 0; k < 2; k++)
      piece(
        o,
        cut,
        k ? 0xffebac : c,
        x,
        1.824 + k * 0.61,
        -21.652,
        0.298,
        0.316,
        0.093,
      );
  }
  // Narrow watch turrets behind the parapets, between the outer drums.
  const x = side * 8.086,
    z = -24.41;
  for (const [h, r, d, top, c] of [
    [4.2, 1.1, 8.42, 0.885, stone],
    [7.194, 1.07, 0.154, 1, rim],
    [8.273, 1.062, 0.29, 1.118, rim],
    [8.478, 1.277, 0.161, 1, trim],
    [8.587, 1.29, 0.055, 1, gold],
    [9.229, 1.304, 1.229, 0.462, slate],
    [9.823, 0.729, 0.134, 1, trim],
    [10.838, 0.728, 1.981, 0.093, 0x3866a8],
    [11.896, 0.18, 0.24, 0.24, gold],
  ])
    cone(o, c, x, h, z, r, d, top, 10);
  for (const s of [-1, 1])
    box(o, trim, x + s * 0.276, 7.724, z + 0.948, 0.218, 0.654, 0.091);
  flag(o, x, 12.64, z, 0x14878e);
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
    if ((j + Math.abs(x)) % 3 === 1) {
      box(window, 0xffbd49, 0, 0.54, 0.107, 0.195, 0.856, 0.028);
      box(window, dark, 0, 0.7, 0.124, 0.22, 0.06, 0.024);
    }
    box(window, rim, 0, 0, 0.04, 0.5, 0.12, 0.22);
    box(window, stone, 0, -0.482, 0.01, 0.24, 0.327, 0.217);
    // Keep all the arched windows in the same draw as the stonework.
    window.updateMatrix();
    for (const detail of [...window.children]) {
      detail.applyMatrix4(window.matrix);
      parent.add(detail);
    }
    parent.remove(window);
  }
  // The high keep and the gate towers wear narrow gilded eaves.
  if (x === 0 || Math.abs(x) === 4)
    cone(parent, gold, x, h - 0.065, z, 1.24 * r, 0.09, 1, 16);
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

function keep(castle) {
  box(castle, stone, 0, 4, -29, 13, 8, 6);
  for (let i = -1; i <= 1; i++) tower(castle, i * 5, -28, i ? 9.66 : 12, 2.25);
  // A pair of narrow spires frame the main tower between the larger roofs.
  for (const x of [-2.5, 2.5]) {
    const z = -26.36;
    cone(castle, stone, x, 8.5, z, 0.537, 1.95, 1, 8);
    arch(castle, x, 8.37, z + 0.49, 0.137, 0.682, dark);
    cone(castle, rim, x, 9.42, z, 0.643, 0.19, 1, 8);
    cone(castle, trim, x, 9.56, z, 0.784, 0.119, 1, 8);
    cone(castle, 0x3b69a5, x, 10.36, z, 0.784, 1.51, 0, 8);
    rock(castle, gold, x, 11.11, z, 0.127, 0.183, 0.127);
  }
}

function clockHouse(castle) {
  const center = 6.24;
  box(castle, stone, 0, 3.36, -22.99, 4.61, 6.72, 2.69);
  for (const y of [4.83, 6.62])
    box(castle, rim, 0, y, -21.547, 4.75, 0.19, 0.24);
  const pediment = new T.Shape();
  pediment.moveTo(-2.31, 0);
  pediment.lineTo(2.31, 0);
  pediment.lineTo(0, 1.96);
  pediment.closePath();
  piece(
    castle,
    new T.ExtrudeGeometry(pediment, { depth: 2.69, bevelEnabled: false }),
    stone,
    0,
    6.72,
    -24.335,
  );
  for (const side of [-1, 1]) {
    const pitch = -side * 0.704;
    box(castle, slate, side * 1.15, 7.74, -22.86, 3.43, 0.23, 3.65).rotation.z =
      pitch;
    box(castle, trim, side * 1.15, 7.69, -21, 3.43, 0.26, 0.14).rotation.z =
      pitch;
    box(
      castle,
      gold,
      side * 1.15,
      7.72,
      -20.91,
      3.43,
      0.084,
      0.066,
    ).rotation.z = pitch;
  }
  // Nested rims cast real shadows over the enamel dial. All parts, including
  // the hands, stay in the single static draw for the distant castle.
  for (const [color, radius, z, depth] of [
    [shadow, 1.445, -21.357, 0.62],
    [trim, 1.397, -21.03, 0.147],
    [gold, 1.318, -20.937, 0.12],
    [0xffe595, 1.224, -20.87, 0.069],
    [0x193354, 1.14, -20.852, 0.063],
  ])
    cone(castle, color, 0, center, z, radius, depth, 1, 24).rotation.x =
      Math.PI / 2;
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    const major = j % 3 === 0;
    box(
      castle,
      gold,
      Math.sin(a) * 0.949,
      center + Math.cos(a) * 0.949,
      -20.79,
      major ? 0.129 : 0.084,
      major ? 0.31 : 0.16,
      0.07,
    ).rotation.z = -a;
  }
  for (const [angle, length] of [
    [-0.99, 0.575],
    [Math.PI / 3, 0.796],
  ]) {
    box(
      castle,
      rim,
      (Math.sin(angle) * length) / 2,
      center + (Math.cos(angle) * length) / 2,
      -20.691,
      0.124,
      length,
      0.112,
    ).rotation.z = -angle;
  }
  box(castle, gold, 0, center, -20.602, 0.273, 0.273, 0.145).rotation.z =
    Math.PI / 4;
  box(castle, red, 0, center, -20.517, 0.124, 0.124, 0.093).rotation.z =
    Math.PI / 4;
  box(castle, gold, 0, 8.68, -20.935, 0.399, 0.399, 0.31).rotation.z =
    Math.PI / 4;
}

export function makeCastle(scene) {
  const castle = group(scene, 0, 2.35, -13.1);
  castle.name = "Royal keep";
  box(castle, shadow, 0, -1.23, -25.3, 29, 2.5, 6.4);
  keep(castle);
  box(castle, 0xd1b69d, 0, 2.5, -23, 29, 5, 2);
  for (let i = -14; i <= 14; i++) {
    if (Math.abs(i) < 3) continue;
    box(castle, stone, i, 5.3, -23, 0.63, 0.6, 2);
    box(castle, rim, i, 5.612, -23, 0.752, 0.17, 2.19);
    box(castle, stone, i, 4.52, -21.946, 0.318, 0.54, 0.236);
  }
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
  clockHouse(castle);
  for (const s of [-1, 1]) {
    gallery(castle, s);
    tower(castle, s * 4, -22, 7.26, 1.85);
    tower(castle, s * 11, -23, 6.48, 1.622);
    // Long heraldic banners on the gatehouse.
    box(castle, red, s * 4, 3.97, -20.103, 1.1, 2.1, 0.073);
    box(castle, red, s * 4, 2.91, -20.104, 0.777, 0.777, 0.074).rotation.z =
      0.785;
    box(castle, gold, s * 4, 4.97, -20.04, 1.46, 0.119, 0.104);
    box(castle, gold, s * 4, 3.964, -20.028, 0.527, 0.527, 0.034).rotation.z =
      0.785;
    for (const edge of [-1, 1]) {
      box(
        castle,
        gold,
        s * 4 + edge * 0.47,
        3.97,
        -20.057,
        0.058,
        1.978,
        0.039,
      );
      box(
        castle,
        gold,
        s * 4 + edge * 0.236,
        2.74,
        -20.057,
        0.058,
        0.719,
        0.039,
      ).rotation.z = (-edge * Math.PI) / 4;
    }
    box(castle, 0xffedaa, s * 4, 3.964, -20, 0.218, 0.218, 0.048).rotation.z =
      Math.PI / 4;
  }
  arch(castle, 0, 0, -21.588, 2.129, 2.57, shadow);
  arch(castle, 0, 0, -21.43, 1.762, 2.57, dark);
  arch(castle, 0, 0, -21.33, 1.552, 2.57, oak);
  for (let j = -5; j <= 5; j++) {
    const x = j * 0.28,
      height = 2.54 + Math.sqrt(1.55 ** 2 - x * x);
    box(castle, 0x502e2a, x, height / 2, -21.22, 0.037, height, 0.066);
  }
  // Wedge stones meet at the arch shoulders without square gaps.
  const wedge = new T.Shape();
  wedge.moveTo(1.774, -0.17);
  wedge.lineTo(2.21, -0.212);
  wedge.lineTo(2.21, 0.212);
  wedge.lineTo(1.774, 0.17);
  wedge.closePath();
  const voussoir = new T.ExtrudeGeometry(wedge, {
    depth: 0.346,
    bevelEnabled: false,
  });
  for (let i = 0; i < 15; i++) {
    const block = piece(castle, voussoir, i % 2 ? rim : stone, 0, 2.57, -21.58);
    block.rotation.z = ((i + 0.5) * Math.PI) / 15;
  }
  box(castle, rim, 0, 4.553, -21.248, 0.48, 0.583, 0.239);
  box(castle, gold, 0, 4.545, -21.1, 0.263, 0.263, 0.135).rotation.z =
    Math.PI / 4;
  const knocker = new T.TorusGeometry(0.147, 0.041, 5, 12);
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
    box(castle, rim, s * 1.986, 2.544, -21.363, 0.612, 0.176, 0.511);
    box(castle, shadow, s * 1.986, 0.212, -21.397, 0.639, 0.422, 0.463);
    for (const y of [0.79, 2.36]) {
      box(castle, dark, s * 0.843, y, -21.164, 1.324, 0.141, 0.116);
      box(castle, dark, s * 0.217, y, -21.164, 0.203, 0.203, 0.115).rotation.z =
        Math.PI / 4;
      for (const x of [0.228, 0.819, 1.36])
        box(castle, gold, s * x, y, -21.091, 0.078, 0.078, 0.049).rotation.z =
          Math.PI / 4;
    }
    box(
      castle,
      dark,
      s * 0.376,
      1.623,
      -21.206,
      0.363,
      0.363,
      0.154,
    ).rotation.z = Math.PI / 4;
    rock(castle, gold, s * 0.376, 1.619, -21.106, 0.11, 0.11, 0.105);
    piece(castle, knocker, gold, s * 0.376, 1.478, -21.05);
  }
  regalia(castle);
  bake(castle);
  return castle;
}
