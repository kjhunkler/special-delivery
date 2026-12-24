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
// All three gates stand open.
const passes = new Set(["wheat", "sun", "pine"]);
const flat = new PlaneGeometry();
const blues = [0x244579, 0x315c93, 0x3f71ab];

function curtain(o, span, emblem) {
  // +Z points into town. The stonework sits behind the walkable boundary.
  const open = passes.has(emblem);
  if (!open) box(o, stone, 0, 2.5, -1, span, 5.4, 2);
  const gap = emblem ? 5.4 : 0;
  for (const s of sides) {
    const w = span / 2 - gap;
    const x = s * (gap + w / 2);
    if (open) box(o, stone, x, 2.5, -1, w, 5.4, 2);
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
      const c = tones[(j + i * 3) % 4];
      if (open)
        piece(
          o,
          flat,
          c,
          x,
          1.035 + i * 0.507,
          -2.014,
          0.947,
          0.463,
        ).rotation.y = Math.PI;
      piece(o, flat, c, x, 1.035 + i * 0.507, 0.014, 0.947, 0.463);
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

function gateTower(o, x) {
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
}

function towerFace(o, x, color) {
  for (const s of sides) {
    box(o, ink, x + s * 0.506, 6.914, 0.125, 0.386, 1.081, 0.082);
    box(o, 0xffb849, x + s * 0.506, 6.914, 0.18, 0.24, 0.823, 0.049);
    box(o, light, x + s * 0.506, 6.4, 0.158, 0.54, 0.116, 0.164);
  }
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
  } else if (emblem === "crown") {
    panel(
      o,
      gold,
      [
        [-0.51, 5.8],
        [-0.73, 6.57],
        [-0.31, 6.25],
        [0, 6.8],
        [0.31, 6.25],
        [0.73, 6.57],
        [0.51, 5.8],
      ],
      0.188,
      0.047,
    );
    box(o, light, 0, 5.68, 0.218, 1.05, 0.122, 0.042);
    box(o, 0xd22e32, 0, 6.16, 0.246, 0.223, 0.223, 0.035).rotation.z =
      Math.PI / 4;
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

// 5.2 wide through the full depth of the towers. The low, elliptical
// arch clears a jump at the sides and the cart camera on the centreline.
function passage(o) {
  const corner = (a, extra) => [
    (2.6 + extra) * Math.cos(a),
    3.55 + (1.23 + extra) * Math.sin(a),
  ];
  const fill = [
    [-2.9, 5],
    [2.9, 5],
    [2.9, 3.55],
  ];
  for (let i = 0; i <= 15; i++) {
    const a = (i * Math.PI) / 15;
    fill.push(corner(a, 0.03));
    if (i === 15) break;
    const b = a + Math.PI / 15 - 0.004;
    panel(
      o,
      i === 7 ? gold : i % 2 ? stone : light,
      [
        corner(a + 0.004, 0),
        corner(a + 0.004, 0.37),
        corner(b, 0.37),
        corner(b, 0),
      ],
      -3.28,
      3.46,
    );
  }
  fill.push([-2.9, 3.55]);
  panel(o, shade, fill, -3.18, 3.21);
  for (const s of sides) {
    box(o, shade, s * 2.77, 1.77, -1.55, 0.29, 3.56, 3.3);
    for (let i = 0; i < 7; i++)
      box(
        o,
        i % 2 ? stone : light,
        s * 2.78,
        0.238 + i * 0.506,
        -1.55,
        0.36,
        0.483,
        3.46,
      );
  }
  // From the farm, the forest or the mountains, the crown on the return arch points home.
  mount(o, 0, 0, -3.1, Math.PI, (outer) => {
    for (const s of sides) towerFace(outer, s * 4.186, 0xb3253c);
    crest(outer, "crown", slate);
  });
}

function gate(o, emblem, color) {
  for (const s of sides) {
    gateTower(o, s * 4.186);
    towerFace(o, s * 4.186, color);
  }
  const open = passes.has(emblem);
  const depth = open ? 3.13 : 2.494;
  box(o, stone, 0, 5.97, 0.015 - depth / 2, 5.793, 2.351, depth);
  box(o, light, 0, 7.164, 0.015 - depth / 2, 5.83, 0.237, depth + 0.295);
  for (let i = -2; i <= 2; i++)
    box(
      o,
      stone,
      i * 1.124,
      7.619,
      0.015 - depth / 2,
      0.681,
      0.682,
      depth - 0.11,
    );
  crest(o, emblem, color);
  if (open) return passage(o);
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
}

// Clip the player-to-camera line against the wall thickness. The arch
// is convex, so the view is clear if both ends fit inside its opening.
// `side` is 1 for the wheat gate in the east and the sun gate in the south,
// -1 for the pine in the west. The road runs along the x or the z axis.
function passVisible(p, camera, side, along = "x") {
  const across = along === "x" ? "z" : "x";
  const inner = 41.65,
    outer = 45.52;
  const from = p[along] * side,
    to = camera[along] * side;
  if (Math.max(from, to) < inner || Math.min(from, to) > outer) return true;
  const dx = to - from;
  function clear(t) {
    const z = p[across] + t * (camera[across] - p[across]);
    if (Math.abs(z) > 2.35) return false;
    const y = (2.32 + (p.y || 0)) * (1 - t) + camera.y * t;
    return y < 3.48 + 1.21 * Math.sqrt(1 - (z / 2.45) ** 2);
  }
  if (!dx) return clear(0) && clear(1);
  const at = (x) => Math.max(0, Math.min(1, (x - from) / dx));
  return clear(at(inner)) && clear(at(outer));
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
    curtain(wall, span, gates[i]?.[0]);
    if (gates[i]) gate(wall, ...gates[i]);
    // A tower on each joint, set out along the 45-degree corner's bisector.
    mount(wall, -span / 2 - 1.032, 0, -2.49, Math.PI / 8, lookout);
    bake(wall, { cast: false, receive: false });
    walls.push({ wall, nx, nz, offset });
  }
  return (p, camera) => {
    // The farm, forest and mountains lie outside the convex ring. A camera there
    // can cross the extended corner planes, but only the wall with the
    // gate on that side can be in the way.
    const { x, z } = camera.position;
    for (const { wall, nx, nz, offset } of walls)
      wall.visible = passes.has(wall.name)
        ? wall.name === "sun"
          ? passVisible(p, camera.position, 1, "z")
          : passVisible(p, camera.position, -nx)
        : Math.abs(p.x) > 42 || p.z > 42 || nx * x + nz * z + offset > 0.349;
  };
}
