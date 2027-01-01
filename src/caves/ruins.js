import * as T from "three";
import { box, cone, piece, rock } from "../model.js";
import { mount } from "../village/details.js";
import { leaf } from "../village/crops.js";
import { shard } from "./growth.js";

const { PI, sin, cos } = Math;
const sides = [-1, 1];
const gold = 0xffc23f,
  cream = 0xfff0cf,
  dark = 0x2c2540;

function shape(o, tint, points, z) {
  const path = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  return piece(o, new T.ShapeGeometry(path), tint, 0, 0, z);
}
const round = (r, n, x = 0, y = 0) =>
  Array.from({ length: n }, (_, i) => [
    x + r * sin((i * 2 * PI) / n),
    y + r * cos((i * 2 * PI) / n),
  ]);
const diamond = (x, y, w, h, turn = 0) =>
  [
    [0, h],
    [w, 0],
    [0, -h],
    [-w, 0],
  ].map(([u, v]) => [
    x + u * cos(turn) - v * sin(turn),
    y + u * sin(turn) + v * cos(turn),
  ]);

// The signs of the gates in the town wall, and two faces that warn.
const fields = {
  skull: 0x4c2869,
  crab: 0x184a85,
  spider: 0x462163,
  farm: 0x1f7a56,
  forest: 0x2f66a6,
  peaks: 0xc8452f,
  marsh: 0x04807c,
  hall: 0x34498c,
  goblin: 0x7b1f55,
  golem: 0x7b1f55,
};
const pictures = {
  skull(draw) {
    draw(cream, round(0.76, 12, 0, 0.17));
    draw(
      cream,
      [
        [-0.49, 0.06],
        [0.49, 0.06],
        [0.42, -0.76],
        [-0.42, -0.76],
      ],
      1,
    );
    for (const s of sides) {
      draw(dark, round(0.218, 7, 0.307 * s, 0.11), 2);
      draw(dark, diamond(0.15 * s, -0.69, 0.046, 0.19), 2);
    }
    draw(dark, diamond(0, -0.27, 0.083, 0.14), 2);
  },
  crab(draw) {
    const red = 0xff633c;
    draw(red, round(0.54, 8, 0, -0.21));
    for (const s of sides) {
      draw(
        red,
        [
          [0.22, 0.03],
          [0.46, 0.68],
          [0.65, 0.39],
          [0.91, 0.64],
          [0.94, 0.13],
          [0.4, -0.27],
        ].map(([x, y]) => [x * s, y]),
      );
      for (const y of [-0.21, -0.46])
        draw(red, diamond(s * 0.56, y, 0.39, 0.08, -s * 0.47));
      draw(cream, round(0.088, 6, s * 0.2, -0.01), 1);
    }
  },
  spider(draw) {
    for (const s of sides)
      for (let i = -1; i <= 2; i++) {
        const y = 0.15 - i * 0.19;
        draw(
          cream,
          [
            [0.13, y],
            [0.67, y * 2],
            [0.87, y * 2 - 0.34],
            [0.63, y * 2 - 0.14],
            [0.13, y - 0.08],
          ].map(([x, z]) => [s * x, z]),
        );
      }
    draw(cream, round(0.42, 9, 0, 0.26), 1);
    draw(cream, round(0.33, 9, 0, -0.32), 1);
    for (const s of sides) draw(0x922364, round(0.081, 6, s * 0.14, -0.38), 2);
  },
  farm(draw) {
    draw(0xe0912a, [
      [-0.05, -0.8],
      [0.05, -0.8],
      [0.05, 0.4],
      [-0.05, 0.4],
    ]);
    for (let i = 0; i < 3; i++)
      for (const s of sides)
        draw(
          s > 0 ? 0xffe27c : 0xffcf45,
          diamond(s * 0.25, -0.22 + i * 0.33, 0.13, 0.29, -s * 0.6),
          1,
        );
    draw(0xffe27c, diamond(0, 0.68, 0.14, 0.28), 1);
  },
  forest(draw) {
    draw(0xc98343, [
      [-0.12, -0.82],
      [0.12, -0.82],
      [0.12, -0.3],
      [-0.12, -0.3],
    ]);
    for (let i = 0; i < 3; i++) {
      const w = 0.66 - i * 0.15,
        y = -0.48 + i * 0.4;
      draw(
        [0x4fce62, 0x7be070, 0xb4f58a][i],
        [
          [-w, y],
          [w, y],
          [0, y + 0.62],
        ],
        i + 1,
      );
    }
  },
  peaks(draw) {
    draw(0xffb25a, [
      [0.02, -0.55],
      [0.88, -0.55],
      [0.42, 0.28],
    ]);
    draw(
      0xffe0b0,
      [
        [-0.86, -0.55],
        [0.5, -0.55],
        [-0.2, 0.72],
      ],
      1,
    );
    draw(
      0xffffff,
      [
        [-0.43, 0.28],
        [-0.25, 0.14],
        [-0.13, 0.3],
        [0.04, 0.12],
        [0.03, 0.29],
        [-0.2, 0.72],
      ],
      2,
    );
  },
  marsh(draw) {
    for (const s of sides) {
      draw(0xf46d9c, [
        [0, -0.5],
        [s * 0.5, -0.45],
        [s * 0.9, 0.14],
        [s * 0.4, 0.06],
      ]);
      draw(
        0xffa6c8,
        [
          [0, -0.5],
          [s * 0.42, -0.24],
          [s * 0.56, 0.5],
          [s * 0.1, 0.2],
        ],
        1,
      );
    }
    draw(0xfff2df, diamond(0, 0.14, 0.24, 0.64), 2);
    draw(gold, diamond(0, -0.28, 0.13, 0.2), 3);
  },
  hall(draw) {
    draw(gold, [
      [-0.55, -0.42],
      [0.55, -0.42],
      [0.78, 0.46],
      [0.34, 0.1],
      [0, 0.72],
      [-0.34, 0.1],
      [-0.78, 0.46],
    ]);
    draw(cream, [
      [-0.55, -0.6],
      [0.55, -0.6],
      [0.55, -0.46],
      [-0.55, -0.46],
    ]);
    draw(0xf0344a, diamond(0, -0.08, 0.17, 0.2), 1);
  },
  goblin(draw) {
    for (const s of sides)
      draw(0x9be04a, [
        [s * 0.4, 0.3],
        [s * 1.0, 0.5],
        [s * 0.44, -0.12],
      ]);
    draw(0x7ccb3c, round(0.58, 9), 1);
    for (const s of sides) {
      draw(
        0xffe64a,
        [
          [s * 0.08, 0.06],
          [s * 0.44, 0.28],
          [s * 0.36, -0.02],
        ],
        2,
      );
      draw(
        0xffffff,
        [
          [s * 0.13, -0.27],
          [s * 0.29, -0.27],
          [s * 0.21, -0.08],
        ],
        3,
      );
    }
    draw(
      dark,
      [
        [-0.36, -0.2],
        [0.36, -0.2],
        [0.2, -0.38],
        [-0.2, -0.38],
      ],
      2,
    );
  },
  golem(draw) {
    draw(0x9d92b4, [
      [-0.6, -0.5],
      [0.5, -0.6],
      [0.7, 0.1],
      [0.36, 0.62],
      [-0.42, 0.56],
      [-0.72, 0.02],
    ]);
    for (const s of sides)
      draw(
        0xffa23a,
        [
          [s * 0.12, 0.02],
          [s * 0.48, 0.22],
          [s * 0.44, -0.02],
        ],
        1,
      );
    draw(
      dark,
      [
        [-0.36, -0.26],
        [-0.12, -0.18],
        [0.1, -0.28],
        [0.36, -0.2],
        [0.3, -0.38],
        [-0.3, -0.4],
      ],
      1,
    );
    draw(0xe05cff, diamond(0, 0.38, 0.1, 0.13), 1);
  },
};
export function emblem(g, kind, size, y, z, step = 0.02) {
  shape(g, gold, round(1.2 * size, 16, 0, y), z);
  shape(g, fields[kind], round(1.07 * size, 16, 0, y), z + step);
  const danger = kind === "goblin" || kind === "golem";
  const scale = danger ? 0.95 : 0.88;
  pictures[kind]((tint, points, level = 0) => {
    shape(
      g,
      tint,
      points.map(([u, v]) => [u * size * scale, y + v * size * scale]),
      z + step * (2 + level),
    );
  });
}
// Inlaid in the floor, to be seen from the courier's side.
export function medallion(kind, size, arrow) {
  return (o, g) => {
    const laid = new T.Group();
    emblem(laid, kind, size, 0, 0, 0.0025);
    if (arrow) {
      for (const side of sides) {
        const x = side * size * 1.57;
        shape(
          laid,
          arrow,
          [
            [x - 0.26, -0.32],
            [x, 0.06],
            [x + 0.26, -0.32],
            [x + 0.26, 0.03],
            [x, 0.41],
            [x - 0.26, 0.03],
          ],
          0.003,
        );
      }
    }
    laid.rotation.x = -PI / 2;
    laid.updateMatrix();
    for (const child of [...laid.children]) {
      child.applyMatrix4(laid.matrix);
      g.add(child);
    }
  };
}

// Arches come in three parts, so that each can give way to the camera.
const cut = {
  farm: [0xa8733c, 0xd6a552],
  forest: [0x5c7a4a, 0x8fb866],
  peaks: [0x9c5a3c, 0xe09050],
  marsh: [0x3c7f8c, 0x7fd0c0],
  hall: [0xb79c8b, 0xe6cda8],
};
export const archLeg = (id) => (o, g, v) => {
  const [stone, light] = cut[id];
  box(o, stone, 0, 0.3, 0, 0.98, 0.6, 1.02);
  for (let i = 0; i < 5; i++)
    box(o, i % 2 ? stone : light, 0, 0.95 + i * 0.72, 0, 0.74, 0.7, 0.8);
  box(o, light, 0, 4.42, 0, 0.96, 0.26, 1);
  for (const s of sides) lantern(o, g, 0, 2.7, s * 0.56);
};
function lantern(o, g, x, y, z) {
  box(o, dark, x, y - 0.26, z, 0.27, 0.07, 0.27);
  box(o, dark, x, y + 0.27, z, 0.31, 0.09, 0.31);
  piece(g, leaf, 0xffe08a, x, y, z, 0.15, 0.25, 0.15);
}
export const lintel = (id, half) => (o) => {
  const [stone, light] = cut[id];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * 2 * (half + 0.4);
    box(
      o,
      i % 2 ? stone : light,
      x,
      4.86 + 0.26 * cos((x / half) * 1.3),
      0,
      (2 * (half + 0.4)) / n - 0.03,
      0.66,
      0.84,
    );
  }
};
// The picture ahead on one side, and on the other side what lies behind.
export const crest = (front, back) => (o, g) => {
  emblem(g, front, 1.12, 5.35, 0.5);
  mount(g, 0, 0, 0, PI, (h) => emblem(h, back, 1.12, 5.35, 0.5));
};
export function fang(tint, light) {
  return (o, g) => {
    // Leans over the way in, so the side to the right mirrors the left.
    for (const [x, y, r, h, tilt] of [
      [0, 0.8, 0.52, 1.9, 0.02],
      [-0.12, 2.35, 0.4, 1.7, -0.22],
      [-0.62, 3.65, 0.27, 1.5, -0.62],
    ])
      cone(o, tint, x, y, 0, r, h, 0.5, 6).rotation.z = -tilt;
    cone(o, tint, -1.32, 4.36, 0, 0.17, 1.2, 0, 5).rotation.z = 1.05;
    for (const s of sides) {
      piece(
        g,
        shard,
        light,
        0.08,
        0.02,
        s * 0.52,
        0.24,
        1.15,
        0.24,
      ).rotation.x = s * 0.3;
      piece(g, leaf, light, 0, 2, s * 0.4, 0.11, 0.24, 0.06);
      piece(g, leaf, light, -0.2, 2.85, s * 0.33, 0.09, 0.19, 0.06);
    }
  };
}

function flame(g, x, y, z, s = 1) {
  piece(g, leaf, 0xff8a24, x, y + 0.2 * s, z, 0.17 * s, 0.36 * s, 0.17 * s);
  piece(g, leaf, 0xffdf6a, x, y + 0.12 * s, z, 0.12 * s, 0.24 * s, 0.19 * s);
}
export function torch(o, g, y = 2.5) {
  const z = 0.32;
  box(o, dark, 0, y - 0.3, 0.12, 0.12, 0.5, 0.26);
  cone(o, 0x8a5230, 0, y - 0.18, z, 0.09, 0.55, 1.3, 5);
  cone(o, gold, 0, y + 0.06, z, 0.17, 0.12, 1.25, 6);
  flame(g, 0, y + 0.16, z, 1.15);
}
export function banner(o, g, v) {
  const tint = [0xc22a42, 0x3a58a8][v % 2];
  box(o, gold, 0, 5.05, 0.14, 1.75, 0.11, 0.11);
  for (const [k, c, z] of [
    [1, gold, 0.12],
    [0.9, tint, 0.135],
  ])
    shape(
      o,
      c,
      [
        [-0.78 * k, 5],
        [-0.78 * k, 2.3],
        [0, 1.55 + (1 - k) * 1.6],
        [0.78 * k, 2.3],
        [0.78 * k, 5],
      ],
      z,
    );
  shape(
    g,
    gold,
    [
      [-0.4, 3.35],
      [0.4, 3.35],
      [0.56, 4.1],
      [0.24, 3.8],
      [0, 4.3],
      [-0.24, 3.8],
      [-0.56, 4.1],
    ],
    0.15,
  );
  shape(g, cream, diamond(0, 3.05, 0.13, 0.16), 0.15);
}
// The foundations of the castle, deep under the keep.
export function pillar(o, g, v) {
  const stone = 0xc4aa94,
    light = 0xe9d3b0;
  cone(o, 0x8f7a83, 0, 0.18, 0, 1.02, 0.36, 0.98, 8);
  cone(o, light, 0, 0.45, 0, 0.94, 0.2, 0.94, 8);
  for (let i = 0; i < 6; i++)
    cone(
      o,
      i % 2 ? stone : 0xd4bba0,
      0,
      1.05 + i * 0.98,
      0,
      0.79,
      0.94,
      1,
      8,
    ).rotation.y = i * 0.03;
  cone(o, gold, 0, 1.6, 0, 0.83, 0.1, 1, 8);
  cone(o, 0x8f7a83, 0, 6.6, 0, 0.8, 0.5, 1.3, 8);
  for (const yaw of [0, PI])
    mount(o, 0, 0, 0, yaw, (h) =>
      mount(g, 0, 0, 0, yaw, (l) => {
        for (const p of [h, l])
          p.position.set(sin(yaw) * 0.72, 0, cos(yaw) * 0.72);
        banner(h, l, v + (yaw ? 1 : 0));
      }),
    );
  for (const yaw of [PI / 2, -PI / 2])
    mount(o, sin(yaw) * 0.72, 0, 0, yaw, (h) =>
      mount(g, sin(yaw) * 0.72, 0, 0, yaw, (l) => torch(h, l, 2.7)),
    );
}
export function candles(o, g, v) {
  for (let i = 0; i < 5; i++) {
    const h = 0.3 + 0.28 * ((i * 0.61 + v * 0.3) % 1),
      x = 0.24 * (i - 2),
      z = 0.14 * sin(i * 3 + v);
    cone(o, cream, x, h / 2, z, 0.085, h, 0.92, 5);
    piece(g, leaf, 0xffc84a, x, h + 0.13, z, 0.055, 0.15, 0.055);
  }
}

// Mines under the mountains.
const wood = [0xa8683a, 0xc88748, 0x8a5434];
export function prop(o, g, v) {
  box(o, wood[v % 3], 0, 2.3, 0, 0.34, 4.6, 0.34);
  box(o, wood[2], 0, 0.12, 0, 0.6, 0.24, 0.6);
  box(o, 0x53444f, 0, 3.4, 0, 0.4, 0.12, 0.4);
  lantern(o, g, 0, 2.65, 0.36);
}
export const beam = (half) => (o, g, v) => {
  box(o, wood[(v + 1) % 3], 0, 4.75, 0, 2 * half + 1.1, 0.36, 0.38);
  for (const s of sides)
    box(o, wood[2], s * (half - 0.45), 4.36, 0, 0.18, 1.05, 0.2).rotation.z =
      s * 0.8;
};
export function mineCart(o, g) {
  for (const x of [-0.42, 0.42])
    for (const z of [-0.34, 0.34])
      cone(o, 0x3b3444, x, 0.2, z, 0.2, 0.1, 1, 8).rotation.x = PI / 2;
  box(o, 0x6a5a68, 0, 0.42, 0, 1.3, 0.14, 0.72);
  cone(o, 0x8a7580, 0, 0.82, 0, 0.58, 0.7, 1.28, 4).rotation.y = PI / 4;
  for (let i = 0; i < 5; i++)
    piece(
      g,
      shard,
      i % 2 ? 0xffb04a : 0x6fe6ff,
      0.3 * sin(i * 1.7),
      1,
      0.22 * cos(i * 1.7),
      0.17,
      0.5,
      0.17,
    ).rotation.set(0.5 * cos(i), i, 0.5 * sin(i));
}
export function crate(o, g, v) {
  for (const [x, y, s] of [
    [-0.32, 0.36, 0.7],
    [0.42, 0.28, 0.55],
    [-0.2, 0.94, 0.46],
  ]) {
    box(o, wood[1], x, y, 0, s, s, s).rotation.y = 0.2 * sin(v + x * 9);
    box(o, wood[2], x, y, 0, s * 1.05, s * 0.16, s * 1.05).rotation.y =
      0.2 * sin(v + x * 9);
  }
  // A pick leans against them.
  box(o, 0xc58a4c, 0.75, 0.6, 0.12, 0.08, 1.2, 0.08).rotation.z = 0.25;
  cone(o, 0xb9c4d4, 0.6, 1.16, 0.12, 0.09, 0.9, 0.2, 4).rotation.z = 1.8;
}

// Homes of goblins and golems.
export function tent(o, g, v) {
  const [a, b] = [
    [0xc04fc4, 0xffa05a],
    [0xd8425a, 0xffc45a],
  ][v % 2];
  for (let i = 0; i < 7; i++) {
    const t = ((i - 3) * PI) / 5;
    if (i === 3) continue;
    const u = t - PI / 10,
      w = t + PI / 10;
    const flat = new T.BufferGeometry();
    flat.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          1.35 * sin(u),
          0,
          1.2 * cos(u) - 0.55,
          1.35 * sin(w),
          0,
          1.2 * cos(w) - 0.55,
          0,
          2.7,
          -0.6,
        ],
        3,
      ),
    );
    flat.computeVertexNormals();
    piece(o, flat, i % 2 ? a : b);
  }
  shape(
    g,
    0xffa13a,
    [
      [-0.38, 0],
      [0.38, 0],
      [0, 1.65],
    ],
    0.18,
  ).rotation.x = -0.3;
  for (const s of sides)
    box(o, 0x6b4a34, s * 0.14, 2.8, -0.6, 0.07, 0.9, 0.07).rotation.z = s * 0.4;
}
export function totem(o, g, v) {
  const tints = [0xb06a44, 0x7fb84a, 0xc45590];
  for (let i = 0; i < 3; i++) {
    const y = 0.5 + i * 0.95;
    cone(o, tints[(i + v) % 3], 0, y, 0, 0.42, 0.9, 1.12, 6);
    for (const s of sides) {
      piece(
        g,
        leaf,
        i % 2 ? 0xff5470 : 0xffd84a,
        s * 0.17,
        y + 0.12,
        0.4,
        0.11,
        0.1,
        0.06,
      );
      if (i === 2)
        cone(o, 0xe8d3a8, s * 0.52, y + 0.35, 0, 0.12, 0.8, 0, 5).rotation.z =
          -s * 0.7;
    }
    box(o, dark, 0, y - 0.2, 0.36, 0.36, 0.12, 0.1);
  }
  cone(o, 0xb04a3a, 0, 3.15, 0, 0.4, 0.6, 0, 5);
}
export function spikes(o, g, v) {
  for (let i = 0; i < 5; i++) {
    const m = cone(
      o,
      wood[(i + v) % 3],
      (i - 2) * 0.36,
      0.72,
      0.08 * sin(i * 3),
      0.13,
      1.6,
      0.02,
      5,
    );
    m.rotation.set(0.2, 0, 0.12 * sin(i * 5 + v));
  }
  box(o, 0xc9a26a, 0, 0.6, 0.16, 1.9, 0.12, 0.1);
}
export function brazier(o, g) {
  for (let i = 0; i < 3; i++)
    box(
      o,
      dark,
      0.2 * sin(i * 2.1),
      0.45,
      0.2 * cos(i * 2.1),
      0.08,
      0.95,
      0.08,
    ).rotation.set(-0.2 * cos(i * 2.1), 0, 0.2 * sin(i * 2.1));
  cone(o, 0x4a3a52, 0, 0.98, 0, 0.3, 0.3, 1.5, 7);
  piece(g, leaf, 0xd13cff, 0, 1.45, 0, 0.3, 0.62, 0.3);
  piece(g, leaf, 0xff8ae0, 0, 1.32, 0.05, 0.2, 0.42, 0.26);
}
export function monolith(light) {
  return (o, g, v) => {
    const h = 2.7 + 0.7 * sin(v * 3);
    cone(o, 0xa094b8, 0, h / 2, 0, 0.72, h, 0.62, 5).rotation.y = PI / 5;
    rock(o, 0x655879, 0.55, 0.2, 0.3, 0.4, 0.34, 0.34);
    for (let i = 0; i < 3; i++) {
      const y = 0.8 + i * 0.62,
        z = 0.66 - 0.085 * y;
      for (const s of sides)
        box(g, light, s * 0.13, y, z, 0.07, 0.38, 0.06).rotation.z =
          s * (i % 2 ? 0.7 : -0.7);
      if ((i + v) % 2) piece(g, leaf, light, 0, y, z, 0.08, 0.1, 0.05);
    }
  };
}
// The head of an old golem, asleep against the wall.
export function sleeper(o, g) {
  rock(o, 0xb0a4c2, 0, 1.05, -0.2, 1.2, 1.15, 0.85);
  box(o, 0xc6bbd6, 0, 1.55, 0.46, 1.5, 0.32, 0.4);
  box(o, 0x74678a, 0, 0.55, 0.42, 1.2, 0.42, 0.44);
  for (const s of sides) {
    box(g, 0xff9a3a, s * 0.38, 1.27, 0.6, 0.36, 0.09, 0.08);
    rock(o, 0x74678a, s * 1.12, 0.4, 0.05, 0.5, 0.46, 0.5);
  }
  for (let i = 0; i < 3; i++)
    piece(
      g,
      shard,
      0xff6ad8,
      (i - 1) * 0.42,
      1.95,
      -0.2,
      0.17,
      0.75,
      0.17,
    ).rotation.z = -(i - 1) * 0.4;
}
// Signs scratched into the floor of a lair.
export const circle = (light, r) => (o, g) => {
  for (const [inner, outer] of [
    [r, r + 0.13],
    [r * 0.74, r * 0.74 + 0.07],
  ])
    piece(
      g,
      new T.RingGeometry(inner, outer, 32).rotateX(-PI / 2),
      light,
      0,
      0.02,
      0,
    );
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5;
    const m = shape(
      g,
      light,
      i % 2
        ? diamond(0, 0, 0.13, 0.36)
        : [
            [-0.3, -0.3],
            [0.3, -0.3],
            [0, 0.32],
          ],
      0,
    );
    m.rotation.set(-PI / 2, 0, a);
    m.position.set(-sin(a) * r * 0.88, 0.022, -cos(a) * r * 0.88);
  }
};

// Wall reliefs in the outer galleries.
export function tomb(o, g) {
  box(o, 0x292541, 0, 1.35, 0, 1.53, 2.7, 0.72);
  box(o, 0x514567, 0, 1.56, 0.34, 1.23, 2.61, 0.22);
  for (const s of sides) {
    box(o, 0x827494, s * 0.73, 1.47, 0.37, 0.19, 2.94, 0.27);
    cone(o, gold, s * 0.73, 3.16, 0.37, 0.18, 0.61, 0, 4);
  }
  box(o, 0x827494, 0, 2.88, 0.24, 1.94, 0.32, 0.79);
  emblem(g, "skull", 0.426, 2, 0.49);
  for (const s of sides)
    box(g, 0x51fdff, s * 0.2, 0.86, 0.47, 0.044, 0.84, 0.03);
}
export function standard(o, g) {
  box(o, 0x801937, 0, 2.07, 0, 1.72, 3.68, 0.18);
  box(o, gold, 0, 3.94, 0, 2.16, 0.14, 0.24);
  for (const s of sides) box(o, gold, s * 0.76, 2.07, 0.1, 0.084, 3.69, 0.067);
  emblem(g, "skull", 0.57, 2.46, 0.14);
  for (const i of [-1, 0, 1])
    cone(g, gold, 0.24 * i, 3.38, 0.18, 0.172, 0.42, 0, 4);
}
export function coral(o, g, v) {
  const red = v % 2 ? 0xfe6475 : 0xff9653;
  for (const s of sides) {
    box(o, red, s * 0.43, 0.76, 0.2, 0.24, 1.75, 0.29).rotation.z = -s * 0.49;
    for (let i = 0; i < 3; i++) {
      const x = s * (0.31 + i * 0.31),
        y = 0.66 + i * 0.45;
      box(o, red, x, y + 0.35, 0.23, 0.17, 0.85, 0.18);
      rock(g, 0xffd49a, x, y + 0.8, 0.23, 0.124, 0.163, 0.124);
    }
  }
  cone(o, red, 0, 1, 0.18, 0.23, 2.14, 0.58, 6);
  rock(g, 0xfff2a1, 0, 2.1, 0.18, 0.163, 0.18, 0.163);
}
export function web(o, g) {
  // Concentric silks and spokes cling to the wall above the egg sacs.
  const n = 8,
    tint = 0xbfc9ff;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * PI) / n;
    box(
      g,
      tint,
      0.86 * sin(a),
      2.42 + 0.86 * cos(a),
      0.36,
      0.038,
      1.76,
      0.03,
    ).rotation.z = -a;
    for (const r of [0.45, 0.88, 1.31]) {
      const b = a + PI / n;
      box(
        g,
        tint,
        r * sin(b),
        2.42 + r * cos(b),
        0.36,
        0.84 * r,
        0.026,
        0.026,
      ).rotation.z = -b;
    }
  }
  for (const s of sides)
    rock(o, 0xd3c4f3, s * 0.36, 0.58, 0.36, 0.44, 0.64, 0.4);
}
