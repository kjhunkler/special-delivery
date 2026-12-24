import * as T from "three";
import { bake, box, cone, group, piece, rock } from "../model.js";
import {
  beam,
  disc,
  letter,
  mount,
  panel,
  parcel,
  planter,
} from "./details.js";

const walnut = 0x593035,
  oak = 0x94452a,
  cedar = 0xc07139,
  gold = 0xffb329,
  brass = 0xcd7826,
  linen = 0xffe5b5,
  plum = 0x442435,
  teal = 0x107882,
  pine = 0x134157,
  scarlet = 0xc63831,
  sides = [-1, 1];

function floor(o) {
  box(o, walnut, 0, -0.23, 0, 10.45, 0.36, 10.45);
  for (let row = 0; row < 23; row++) {
    const z = (row - 11) * 0.45;
    const offset = (row % 3) * 0.96;
    for (let col = -1; col < 4; col++) {
      const x = -5.18 + col * 3.1 + offset;
      const left = Math.max(-5.18, x),
        right = Math.min(5.18, x + 3.1);
      if (right - left < 0.03) continue;
      box(
        o,
        [0xd68c55, 0xdd995b, 0xcf8250, 0xd68e50, 0xe19759][
          (row * 3 + col + 1) % 5
        ],
        (left + right) / 2,
        -0.045,
        z,
        right - left - 0.019,
        0.09,
        0.439,
      );
    }
  }
  // A woven path from the exit to the counter.
  for (const [i, c] of [pine, gold, teal].entries())
    box(
      o,
      c,
      0,
      0.005 + i * 0.006,
      1.66,
      3.12 - i * 0.16,
      0.013,
      6.41 - i * 0.16,
    );
  for (const s of sides) {
    box(o, 0x319591, s * 1.15, 0.026, 1.66, 0.12, 0.007, 6.06);
    for (let i = 0; i < 13; i++)
      box(
        o,
        linen,
        s * 1.15,
        0.03,
        -1.02 + i * 0.445,
        0.108,
        0.009,
        0.108,
      ).rotation.y = Math.PI / 4;
    for (let i = -10; i <= 10; i++)
      box(o, linen, i * 0.14, 0.009, 1.66 + s * 3.24, 0.072, 0.013, 0.116);
  }
  for (const z of [-0.47, 1.66, 3.79]) {
    for (const [d, c] of [
      [1.03, 0x1b616c],
      [0.87, 0x319591],
      [0.48, teal],
    ])
      box(o, c, 0, 0.035 - 0.01 * d, z, d, 0.01, d).rotation.y = Math.PI / 4;
  }
}

// Every wall is built facing +Z and owns all the furniture along its edge.
function frame(o) {
  box(o, 0xffce89, 0, 3.8, -0.1, 10.2, 7.6, 0.2);
  box(o, oak, 0, 0.52, 0.035, 10, 1.04, 0.1);
  for (let i = -9; i <= 9; i++)
    box(o, cedar, i * 0.5, 0.54, 0.09, 0.45, 0.86, 0.039);
  for (const y of [0.11, 1.03, 5.05, 7.36])
    box(o, walnut, 0, y, 0.08, 10, 0.18, 0.17);
  box(o, cedar, 0, 1.14, 0.1, 10, 0.06, 0.16);
  for (const s of sides) {
    for (const x of [1.47, 4.81]) {
      box(o, walnut, s * x, 3.74, 0.064, 0.25, 7.48, 0.29);
      box(o, oak, s * x, 3.74, 0.213, 0.162, 7.48, 0.028);
      beam(o, walnut, s * x, 4.03, s * (x > 3 ? x - 1 : x + 1), 5, 0.055, 0.15);
      beam(
        o,
        oak,
        s * x,
        5.1,
        s * (x > 3 ? x - 1.65 : x + 1.65),
        7.34,
        0.046,
        0.18,
      );
    }
  }
  beam(o, walnut, -1.49, 5.02, 0, 7.4, 0.074, 0.177);
  beam(o, walnut, 1.49, 5.02, 0, 7.4, 0.074, 0.177);
}

function arch(o, color, y, base, z, radius) {
  box(o, color, 0, (base + y) / 2, z, radius * 2, y - base, 0.066);
  disc(o, color, 0, y, z, radius, 0.065, 24);
}

// A bright street glimpse in the arch and smaller windows. Keep the
// landscape inset inside each frame even when seen obliquely.
function windowBay(o, exit = false) {
  const floorY = exit ? 0 : 1.61;
  const y = exit ? 2.44 : 3.19;
  const w = exit ? 1.06 : 0.83;
  arch(o, walnut, y, floorY, 0.19, w + 0.21);
  arch(o, cedar, y, floorY, 0.228, w + 0.11);
  arch(o, pine, y, floorY, 0.26, w + 0.064);
  arch(o, 0x99e5fb, y, floorY, 0.293, w);
  box(o, 0xffefad, 0, floorY + 0.31, 0.33, w * 2, 0.62, 0.048);
  for (const s of sides) {
    panel(
      o,
      0x679495,
      [
        [s * w, floorY + 0.5],
        [s * w, floorY + 1.41],
        [-s * 0.35, floorY + 0.48],
      ],
      0.335,
      0.022,
    );
    for (let j = 0; j < 3; j++)
      rock(
        o,
        j % 2 ? 0x569c48 : 0x90bf38,
        s * (w - 0.184 - j * 0.249),
        floorY + 0.6,
        0.378,
        0.184,
        0.46 - j * 0.095,
        0.052,
      );
    if (exit) {
      box(o, teal, s * (w + 0.228), 1.14, 0.304, 0.321, 2.28, 0.21);
      for (const h of [0.22, 1.86])
        box(o, brass, s * (w + 0.228), h, 0.411, 0.324, 0.117, 0.05);
      disc(o, gold, s * (w + 0.151), 1.01, 0.431, 0.09, 0.066);
    } else {
      box(o, walnut, s * 0.284, 2.551, 0.444, 0.063, 1.88, 0.073);
      beam(o, oak, 0, y, s * 0.565, y + 0.604, 0.4, 0.062);
    }
  }
  if (exit) {
    box(o, linen, 0, 0.014, 0.33, 2.17, 0.045, 0.355);
    disc(o, linen, 0.44, 2.48, 0.344, 0.302, 0.048);
    letter(o, 0, 3.719, 0.362, 0.72);
  } else {
    for (const h of [2.356, y])
      box(o, walnut, 0, h, 0.437, w * 2, 0.076, 0.087);
    box(o, oak, 0, floorY, 0.224, 2.173, 0.165, 0.517);
    planter(o, 0, 1.38, 0.393, 1.34);
  }
}

function crest(o) {
  panel(
    o,
    scarlet,
    [
      [-0.72, 2.71],
      [0, 2.23],
      [0.72, 2.71],
      [0.72, 4.27],
      [-0.72, 4.27],
    ],
    0.105,
    0.042,
  );
  for (const s of sides) {
    beam(o, gold, 0, 2.33, s * 0.72, 2.81, 0.164, 0.06);
    for (let j = 0; j < 3; j++) {
      const x = s * (1.62 - j * 0.21),
        y = 4.18 - 0.31 * j;
      panel(
        o,
        j === 0 ? 0xffdd71 : gold,
        [
          [s * 0.62, y - 0.34],
          [x, y],
          [x - s * 0.14, y - 0.32],
          [s * 0.62, y - 0.55],
        ],
        0.27,
        0.091,
      );
    }
  }
  for (const [i, c] of [walnut, gold, pine, teal].entries())
    disc(o, c, 0, 3.72, 0.364 + i * 0.058, 0.897 - i * 0.079, 0.096, 24);
  letter(o, 0, 3.72, 0.596, 1.057);
}

// Teal drawers below the pigeonholes, stamped letters and rolls above.
function shelves(o, side) {
  box(o, plum, 0, 1.81, 0.249, 2.71, 3.56, 0.137);
  for (const s of sides)
    box(o, oak, s * 1.305, 1.86, 0.389, 0.122, 3.71, 0.555);
  for (let row = 0; row <= 6; row++) {
    const y = 0.114 + row * 0.58;
    box(o, oak, 0, y, 0.449, 2.65, 0.098, 0.484);
    box(o, cedar, 0, y, 0.694, 2.65, 0.037, 0.018);
    if (row === 6) break;
    for (let col = 0; col < 3; col++) {
      const x = (col - 1) * 0.836;
      if (col < 2) box(o, oak, x + 0.418, y + 0.29, 0.47, 0.068, 0.52, 0.425);
      const v = (col * 5 + row * 7 + side + 1) % 9;
      if (row < 2) {
        box(o, pine, x, y + 0.29, 0.585, 0.749, 0.441, 0.18);
        box(o, teal, x, y + 0.29, 0.675, 0.696, 0.368, 0.035);
        box(o, gold, x, y + 0.29, 0.701, 0.287, 0.123, 0.047);
        box(o, walnut, x, y + 0.299, 0.729, 0.202, 0.045, 0.02);
      } else if (v < 3) {
        box(o, 0xedc285, x, y + 0.232, 0.426, 0.618, 0.34, 0.196);
        letter(o, x, y + 0.266, 0.55, 0.6);
      } else if (v < 6) {
        parcel(
          o,
          x,
          y + 0.06,
          0.486,
          0.612,
          0.319,
          0.311,
          v === 5 ? 0xe2893f : 0xd89653,
          v === 4 ? pine : scarlet,
        );
      } else if (v === 6) {
        for (const dx of [-0.17, 0, 0.17]) {
          const h = y + (dx === 0 ? 0.393 : 0.19);
          disc(o, linen, x + dx, h, 0.526, 0.127, 0.386, 8);
          disc(o, cedar, x + dx, h, 0.72, 0.069, 0.018, 8);
        }
      } else if (v === 7) {
        for (let i = 0; i < 4; i++)
          box(
            o,
            i % 2 ? linen : 0xefa561,
            x,
            y + 0.096 + i * 0.064,
            0.498,
            0.61,
            0.062,
            0.31,
          ).rotation.y = i * 0.063;
      }
    }
  }
  box(o, walnut, 0, 3.659, 0.383, 2.87, 0.159, 0.702);
  box(o, gold, 0, 3.734, 0.404, 2.766, 0.045, 0.607);
  parcel(o, -0.614, 3.752, 0.412, 0.947, 0.501, 0.541, 0xe09353, scarlet);
  parcel(o, 0.222, 3.752, 0.413, 0.63, 0.375, 0.502, 0xd87a34, teal);
}

function counter(o) {
  box(o, oak, 0, 0.468, 0, 5.81, 0.915, 0.546);
  for (let j = -2; j <= 2; j++) {
    const x = j * 1.124;
    box(o, pine, x, 0.454, 0.282, 1.016, 0.615, 0.055);
    box(o, teal, x, 0.454, 0.314, 0.931, 0.522, 0.023);
    if (j === 0) letter(o, 0, 0.454, 0.341, 0.693);
    else
      box(o, gold, x, 0.454, 0.346, 0.152, 0.152, 0.052).rotation.z =
        Math.PI / 4;
  }
  for (const y of [0.079, 0.824]) box(o, walnut, 0, y, 0, 5.925, 0.141, 0.614);
  box(o, cedar, 0, 0.951, 0, 6, 0.138, 0.65);
  box(o, gold, 0, 0.919, 0.327, 5.97, 0.036, 0.024);
  // The middle and right-hand work area are reserved for the seed pouch.
  box(o, linen, -1.54, 1.028, 0, 0.753, 0.018, 0.477).rotation.y = -0.14;
  cone(o, scarlet, -1.341, 1.044, 0.134, 0.066, 0.022, 1);
  cone(o, brass, -1.912, 1.06, 0.116, 0.107, 0.07, 1);
  cone(o, scarlet, -1.912, 1.162, 0.116, 0.06, 0.152, 1.4);
  rock(o, scarlet, -1.912, 1.241, 0.116, 0.124, 0.084, 0.124);
  cone(o, pine, -2.48, 1.146, 0, 0.181, 0.24, 0.68);
  cone(o, gold, -2.48, 1.276, 0, 0.136, 0.066, 1);
  beam(o, oak, -2.48, 1.291, -2.083, 2.104, 0, 0.04);
  for (let i = 0; i < 5; i++)
    rock(
      o,
      i % 2 ? linen : 0xfff6da,
      -2.353 + i * 0.063,
      1.569 + i * 0.135,
      0,
      0.144 - i * 0.014,
      0.134,
      0.045,
    ).rotation.z = -0.4;
  parcel(o, 2.468, 1.025, 0, 0.785, 0.377, 0.489, 0xd2763f, scarlet);
  parcel(o, 2.37, 1.417, 0, 0.552, 0.248, 0.404, 0xebad66, teal);
}

function lantern(o, x) {
  box(o, walnut, x, 5.08, 0.76, 0.186, 0.192, 1.51);
  cone(o, brass, x, 4.75, 1.338, 0.039, 0.664, 1, 6);
  cone(o, pine, x, 4.292, 1.338, 0.406, 0.281, 0.158, 8);
  cone(o, gold, x, 4.174, 1.338, 0.413, 0.088, 1, 8);
  cone(o, 0xffec95, x, 3.826, 1.338, 0.233, 0.639, 1.424, 8);
  cone(o, brass, x, 3.528, 1.338, 0.266, 0.108, 1, 8);
  cone(o, pine, x, 3.404, 1.338, 0.059, 0.154, 4.1, 8);
  for (const s of sides)
    beam(o, brass, x + s * 0.19, 3.55, x + s * 0.254, 4.17, 1.521, 0.046);
}

export function makeSortingRoom() {
  const scene = new T.Scene();
  scene.background = new T.Color(0x34263c);
  const light = new T.DirectionalLight(0xffdfb0, 2.24);
  light.position.set(-4, 9, 4);
  light.castShadow = true;
  Object.assign(light.shadow.camera, {
    left: -8,
    right: 8,
    top: 8,
    bottom: -8,
    near: 0.5,
    far: 24,
  });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.normalBias = 0.016;
  light.shadow.bias = -0.00027;
  light.shadow.intensity = 0.68;
  const fill = new T.DirectionalLight(0xb8ecff, 0.88);
  fill.position.set(3, 3, -2);
  scene.add(light, fill, new T.HemisphereLight(0xfff7e5, 0xffc5c1, 1.68));
  const boards = group(scene);
  floor(boards);
  bake(boards, { cast: false });
  const desk = group(scene, 0, 0, -2.175);
  desk.name = "Sorting counter";
  counter(desk);
  bake(desk);
  const back = group(scene, 0, 0, -5),
    front = group(scene, 0, 0, 5);
  front.rotation.y = Math.PI;
  frame(back);
  frame(front);
  crest(back);
  windowBay(front, true);
  const walls = sides.map((s) => {
    const side = group(scene, s * 5, 0, 0);
    side.rotation.y = (-s * Math.PI) / 2;
    frame(side);
    for (const x of [-3.09, 0, 3.09]) {
      mount(side, x, 0, 0, 0, (w) => {
        if (x * s < 0) shelves(w, s);
        else windowBay(w);
      });
    }
    mount(back, s * 3.053, 0, 0, 0, (w) => shelves(w, s));
    mount(front, s * 3.053, 0, 0, 0, (w) => windowBay(w));
    lantern(back, s * 2.093);
    bake(side, { cast: false });
    return side;
  });
  bake(back, { cast: false });
  bake(front, { cast: false });
  return {
    scene,
    counter: desk,
    update(camera) {
      const { x, z } = camera.position;
      front.visible = z < 4.43;
      back.visible = z > -3.34;
      desk.visible = z > -1.76;
      walls[0].visible = x > -4.19;
      walls[1].visible = x < 4.19;
    },
  };
}
