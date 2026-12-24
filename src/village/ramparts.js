import { PlaneGeometry, Shape, ShapeGeometry } from "three";
import { bake, box, cone, group, piece } from "../model.js";
import { disc, mount, panel } from "./details.js";

const stone = 0xd5b89d,
  light = 0xffe6bc,
  shade = 0xa98478;
const ink = 0x30283d,
  slate = 0x233d67,
  gold = 0xffb932;
const sides = [-1, 1];
const flat = new PlaneGeometry();
const blues = [0x244579, 0x315c93, 0x3f71ab];

function curtain(o, span, hasGate) {
  // +Z points into town. The stonework sits behind the walkable boundary.
  box(o, stone, 0, 2.5, -1, span, 5.4, 2);
  const gap = hasGate ? 5.4 : 0;
  for (const s of sides) {
    const w = span / 2 - gap;
    const x = s * (gap + w / 2);
    box(o, shade, x, 0.26, -0.94, w, 0.77, 2.08);
    box(o, light, x, 0.7, -0.94, w, 0.16, 2.2);
    box(o, shade, x, 4.98, -0.94, w, 0.24, 2.11);
    box(o, light, x, 5.23, -0.94, w, 0.26, 2.25);
  }
  // A broken bond of shaded stones. Flat faces avoid modelling hidden
  // surfaces in every brick along the full circumference of the town.
  const tones = [0xdec0a2, 0xc7a591, 0xe9d0ad, 0xbf9d8e];
  for (let i = 0; i < 8; i++)
    for (let j = 1; j < Math.floor(span); j++) {
      const x = j - span / 2 + (i % 2) * 0.49;
      if (Math.abs(x) < gap || (i * 7 + j * 5 + i * j) % 13 > 3) continue;
      piece(
        o,
        flat,
        tones[(j + i * 3) % 4],
        x,
        1.035 + i * 0.507,
        0.014,
        0.947,
        0.463,
      );
    }
  const count = Math.round(span / 1.63);
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * span;
    if (Math.abs(x) < gap) continue;
    box(o, stone, x, 5.705, -1, 0.83, 0.73, 1.88);
    box(o, light, x, 6.076, -1, 0.958, 0.147, 2.02);
    if (i % 3 === 1) {
      box(o, light, x, 2.78, 0.079, 0.657, 4.14, 0.172);
      box(o, stone, x, 4.61, 0.091, 0.849, 0.431, 0.235);
      box(o, shade, x, 3.26, 0.179, 0.303, 1.15, 0.034);
      box(o, ink, x, 3.27, 0.202, 0.144, 0.971, 0.03);
    }
  }
}

function lookout(o) {
  cone(o, stone, 0, 4.21, 0, 2.07, 8.78, 1, 12);
  // Fill the V where the inner wall faces meet the round tower.
  box(o, stone, 0, 2.522, 1.684, 1.126, 5.423, 1.842);
  box(o, light, 0, 5.26, 1.684, 1.315, 0.28, 1.91);
  for (const [y, r, c] of [
    [6.61, 2.2, shade],
    [6.8, 2.35, light],
    [8.39, 2.21, light],
    [8.59, 2.35, slate],
  ]) {
    cone(o, c, 0, y, 0, r, 0.21, 1, 12);
  }
  for (let i = -2; i <= 2; i++) {
    const a = (i * Math.PI) / 6;
    mount(o, Math.sin(a) * 2.035, 6.85, Math.cos(a) * 2.035, a, (window) => {
      box(window, shade, 0, 0.734, 0, 0.54, 1.166, 0.082);
      box(window, i % 2 ? ink : 0xffb953, 0, 0.72, 0.049, 0.324, 1.017, 0.04);
      box(window, light, 0, 0.166, 0.032, 0.657, 0.12, 0.263);
    });
  }
  for (let i = 0; i < 3; i++) {
    const radius = 2.54 - 0.773 * i;
    cone(
      o,
      blues[i],
      0,
      9.27 + i * 1.095,
      0,
      radius,
      1.25,
      1 - 0.973 / radius,
      12,
    );
  }
  cone(o, gold, 0, 12.08, 0, 0.192, 0.441, 0.34, 8);
  cone(o, ink, 0, 12.715, 0, 0.049, 1.55, 1, 6);
  panel(
    o,
    0xd22e32,
    [
      [0, 13.39],
      [1.61, 13.28],
      [1.269, 12.92],
      [1.61, 12.51],
      [0, 12.56],
    ],
    0,
    0.053,
  );
  box(o, gold, 0.466, 12.965, 0.06, 0.327, 0.327, 0.085).rotation.z =
    Math.PI / 4;
}

function gateTower(o, x, color) {
  box(o, stone, x, 3.86, -1.55, 2.66, 8.07, 3.29);
  for (const [y, c, h] of [
    [0.344, shade, 0.926],
    [0.881, light, 0.154],
    [5.886, shade, 0.316],
    [6.15, light, 0.21],
    [7.822, slate, 0.288],
  ]) {
    box(o, c, x, y, -1.56, 2.88, h, 3.53);
  }
  for (const s of sides) {
    box(o, ink, x + s * 0.506, 6.914, 0.125, 0.386, 1.081, 0.082);
    box(o, 0xffb849, x + s * 0.506, 6.914, 0.18, 0.24, 0.823, 0.049);
    box(o, light, x + s * 0.506, 6.4, 0.158, 0.54, 0.116, 0.164);
  }
  for (let i = 0; i < 3; i++) {
    const r = 2.518 - i * 0.77;
    cone(
      o,
      blues[i],
      x,
      8.408 + i * 0.902,
      -1.62,
      r,
      1.026,
      1 - 0.927 / r,
      4,
    ).rotation.y = Math.PI / 4;
  }
  cone(o, gold, x, 10.857, -1.62, 0.192, 0.707, 0, 8);
  box(o, gold, x, 5.536, 0.182, 1.931, 0.123, 0.119);
  const banner = [
    [x - 0.745, 5.52],
    [x + 0.745, 5.52],
    [x + 0.745, 2.62],
    [x, 1.88],
    [x - 0.745, 2.62],
  ];
  panel(o, color, banner, 0.124, 0.051);
  for (const s of sides)
    box(o, gold, x + s * 0.628, 4.041, 0.192, 0.054, 2.898, 0.023);
  for (const [size, c, z] of [
    [0.684, gold, 0.185],
    [0.361, ink, 0.203],
  ])
    box(o, c, x, 4.073, z, size, size, 0.024).rotation.z = Math.PI / 4;
}

// A pine, sunrise and ear of wheat distinguish the three routes without text.
function crest(o, emblem, color) {
  for (const [r, c, z] of [
    [1.23, slate, 0.089],
    [1.121, gold, 0.127],
    [1.024, color, 0.154],
  ])
    disc(o, c, 0, 6.079, z, r, 0.054, 16);
  if (emblem === "pine") {
    box(o, gold, 0, 5.751, 0.195, 0.179, 0.71, 0.021);
    for (let i = 0; i < 3; i++) {
      const w = 0.67 - i * 0.135,
        y = 5.686 + i * 0.34;
      panel(
        o,
        light,
        [
          [-w, y],
          [0, y + 0.642],
          [w, y],
        ],
        0.189 + i * 0.012,
        0.011,
      );
    }
  } else if (emblem === "sun") {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      box(
        o,
        gold,
        0.714 * Math.sin(a),
        6.079 + 0.714 * Math.cos(a),
        0.2,
        0.119,
        0.297,
        0.028,
      ).rotation.z = -a;
    }
    disc(o, light, 0, 6.079, 0.2, 0.46, 0.04, 12);
  } else {
    box(o, gold, 0, 5.986, 0.2, 0.103, 1.41, 0.031);
    for (let i = 0; i < 3; i++)
      for (const s of sides)
        box(
          o,
          light,
          s * 0.247,
          5.839 + i * 0.322,
          0.209,
          0.202,
          0.457,
          0.031,
        ).rotation.z = -s * 0.91;
    box(o, gold, 0, 6.701, 0.211, 0.277, 0.277, 0.034).rotation.z = 0.785;
  }
}

function gate(o, emblem, color) {
  for (const s of sides) gateTower(o, s * 4.186, color);
  box(o, stone, 0, 5.97, -1.232, 5.793, 2.351, 2.494);
  box(o, light, 0, 7.164, -1.259, 5.83, 0.237, 2.789);
  for (let i = -2; i <= 2; i++)
    box(o, stone, i * 1.124, 7.619, -1.234, 0.681, 0.682, 2.384);
  const shape = new Shape();
  shape.moveTo(-2.17, 0);
  shape.lineTo(2.17, 0);
  shape.absarc(0, 2.693, 2.17, 0, Math.PI, false);
  piece(o, new ShapeGeometry(shape, 8), ink, 0, 0, 0.033);
  for (let i = -5; i < 5; i++) {
    const x = (i + 0.5) * 0.414;
    const h = 2.679 + Math.sqrt(2.086 ** 2 - x * x);
    box(o, i % 2 ? 0x82412d : 0x753722, x, h / 2, 0.059, 0.396, h, 0.039);
  }
  // Taper each stone to leave narrow, even mortar joints around the arch.
  const corner = (r, a) => [r * Math.cos(a), 2.693 + r * Math.sin(a)];
  for (let i = 0; i < 15; i++) {
    const a = (Math.PI * i) / 15 + 0.006,
      b = (Math.PI * (i + 1)) / 15 - 0.006;
    panel(
      o,
      i % 2 ? stone : light,
      [corner(2.12, a), corner(2.649, a), corner(2.649, b), corner(2.12, b)],
      0.018,
      0.16,
    );
  }
  for (const s of sides) {
    for (let i = 0; i < 5; i++)
      box(
        o,
        i % 2 ? light : stone,
        s * 2.389,
        0.273 + i * 0.539,
        0.092,
        0.553,
        0.517,
        0.193,
      );
    for (const y of [0.534, 2.618]) {
      box(o, ink, s * 1.059, y, 0.116, 1.931, 0.16, 0.088);
      for (const u of [0.286, 1.074, 1.849])
        box(o, gold, s * u, y, 0.17, 0.089, 0.091, 0.045);
    }
    box(o, ink, s * 0.386, 1.563, 0.104, 0.442, 0.442, 0.067).rotation.z =
      0.785;
    disc(o, gold, s * 0.386, 1.582, 0.169, 0.135, 0.145, 8);
  }
  crest(o, emblem, color);
}

export function makeRamparts(scene) {
  const ring = group(scene);
  ring.name = "Town walls";
  const gates = {
    2: ["wheat", 0x237658],
    4: ["sun", 0xc72836],
    6: ["pine", 0x31609a],
  };
  const walls = [];
  for (let i = 0; i < 8; i++) {
    const yaw = (-i * Math.PI) / 4;
    const nx = Math.sin(yaw),
      nz = Math.cos(yaw);
    const offset = i % 2 ? 66 / Math.SQRT2 : 42;
    const span = i % 2 ? 18 * Math.SQRT2 : 48;
    const wall = group(ring, -nx * offset, 0, -nz * offset);
    wall.rotation.y = yaw;
    wall.name = gates[i]?.[0] ?? "Battlements";
    curtain(wall, span, !!gates[i]);
    if (gates[i]) gate(wall, ...gates[i]);
    // A tower on each joint, set out along the 45-degree corner's bisector.
    mount(wall, -span / 2 - 1.032, 0, -2.49, Math.PI / 8, lookout);
    bake(wall, { cast: false, receive: false });
    walls.push({ wall, nx, nz, offset });
  }
  return (_p, camera) => {
    // The ring is convex. Only a wall whose inward plane the camera
    // crossed can obstruct the segment back to a player inside it.
    const { x, z } = camera.position;
    for (const { wall, nx, nz, offset } of walls)
      wall.visible = nx * x + nz * z + offset > 0.349;
  };
}
