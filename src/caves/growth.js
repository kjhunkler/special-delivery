import * as T from "three";
import { box, cone, piece, rock } from "../model.js";
import { leaf } from "../village/crops.js";

const { PI, sin, cos } = Math;

// Models take one group for lit parts and one for parts that glow, stand
// at the origin and face +Z into the cave. `v` varies them.
function faceted(positions) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}
const spin = (r, y, a) => [r * sin(a), y, r * cos(a)];
const quad = (a, b, c, d) => [...a, ...b, ...c, ...a, ...c, ...d];

// A crystal one unit high and one in radius, with a slanted point.
export const shard = (() => {
  const out = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3,
      b = ((i + 1) * PI) / 3;
    out.push(
      ...quad(
        spin(0.72, 0, a),
        spin(0.72, 0, b),
        spin(1, 0.66, b),
        spin(1, 0.66, a),
      ),
      ...spin(1, 0.66, a),
      ...spin(1, 0.66, b),
      0.12,
      1,
      0.08,
    );
  }
  return faceted(out);
})();

// A tapering root or tendril along some points of [x, y, z, radius].
function tendril(o, tint, points, sides = 5) {
  const out = [];
  const ring = ([x, y, z, r], i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(points.length - 1, i + 1)];
    const along = new T.Vector3(
      b[0] - a[0],
      b[1] - a[1],
      b[2] - a[2],
    ).normalize();
    const u = new T.Vector3(0.37, 0.11, 0.92).cross(along).normalize(),
      v = along.clone().cross(u);
    return Array.from({ length: sides }, (_, k) => {
      const c = r * cos((k * 2 * PI) / sides),
        s = r * sin((k * 2 * PI) / sides);
      return [
        x + u.x * c + v.x * s,
        y + u.y * c + v.y * s,
        z + u.z * c + v.z * s,
      ];
    });
  };
  const rings = points.map(ring);
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const l = (k + 1) % sides;
      out.push(
        ...quad(rings[i - 1][k], rings[i - 1][l], rings[i][l], rings[i][k]),
      );
    }
  piece(o, faceted(out), tint);
}

export function gems(tints, tall = 1.5) {
  return (o, g, v) => {
    rock(o, 0x57496a, 0, 0.05, 0, 0.62, 0.26, 0.46);
    for (let i = 0; i < 4; i++) {
      const h = tall * [1, 0.68, 0.55, 0.42][i],
        a = i * 1.9 + v;
      const m = piece(
        g,
        shard,
        tints[(i + v) % tints.length],
        i ? 0.36 * sin(a) : 0,
        0.02,
        i ? 0.26 * cos(a) : -0.1,
        0.17 + 0.09 * h,
        h,
        0.17 + 0.09 * h,
      );
      m.rotation.set(i ? 0.42 * cos(a) : 0.08, a, i ? -0.42 * sin(a) : 0.06);
    }
  };
}
// Glittering ore, set in the wall.
export const ore = (tints) => (o, g, v) => {
  for (let i = 0; i < 3; i++)
    piece(
      g,
      leaf,
      tints[(i + v) % tints.length],
      0.36 * (i - 1),
      0.23 * sin(i * 3 + v),
      0,
      0.13,
      0.2 + 0.06 * sin(i + v),
      0.1,
    ).rotation.z = i + v;
};

export function stalagmite(tint, tip) {
  return (o, g, v) => {
    const h = 1.1 + 0.9 * ((v * 0.37) % 1);
    cone(o, tint, 0, h / 2, 0, 0.42, h, 0.08, 6);
    cone(o, tint, 0.45, h * 0.24, 0.12, 0.26, h * 0.5, 0.08, 5);
    cone(o, tint, -0.4, h * 0.16, 0.18, 0.22, h * 0.34, 0.1, 5);
    if (tip) piece(g, leaf, tip, 0, h + 0.04, 0, 0.07, 0.12, 0.07);
  };
}
export function stalactite(tint, tip) {
  return (o, g, v) => {
    const h = 1.2 + 1.3 * ((v * 0.43) % 1);
    for (const [x, k, r] of [
      [0, 1, 0.36],
      [0.5, 0.6, 0.24],
      [-0.42, 0.45, 0.22],
    ]) {
      cone(o, tint, x, 6.4 - (h * k) / 2, 0, r, h * k, 0, 5).rotation.x = PI;
      piece(g, leaf, tip, x, 6.36 - h * k, 0, 0.055, 0.12, 0.055);
    }
  };
}

const bark = [0x8a5a33, 0x9b6a3c, 0x774a30];
export function root(tints = bark, moss) {
  return (o, g, v) => {
    const s = v % 2 ? 1 : -1;
    tendril(o, tints[v % tints.length], [
      [-1.5 * s, 6.4, -1, 0.42],
      [-0.9 * s, 4.7, -0.3, 0.36],
      [-0.1 * s, 3.1, 0.02, 0.3],
      [0.2 * s, 1.4, 0.18, 0.27],
      [0.75 * s, 0.25, 0.42, 0.21],
      [1.4 * s, -0.08, 0.5, 0.1],
    ]);
    tendril(
      o,
      tints[(v + 1) % tints.length],
      [
        [0.9 * s, 6.2, -0.9, 0.26],
        [0.5 * s, 4.1, -0.2, 0.21],
        [0.75 * s, 2.5, 0.02, 0.17],
        [0.3 * s, 0.9, 0.2, 0.13],
        [-0.3 * s, -0.05, 0.45, 0.07],
      ],
      4,
    );
    if (moss)
      for (let i = 0; i < 4; i++)
        piece(
          g,
          leaf,
          moss,
          s * (0.18 - 0.2 * i),
          1.5 + i * 0.7,
          0.42 - i * 0.05,
          0.09,
          0.15,
          0.07,
        );
  };
}

// The vegetables of the fields above are giants from underneath.
export function carrot(o, g, v) {
  const h = 2;
  cone(o, 0xf07a1e, 0, 5.6 - h / 2, 0, 0.62, h, 0.12, 8).rotation.x = PI;
  for (let i = 0; i < 3; i++)
    cone(g, 0xffb14a, 0, 5.2 - i * 0.48, 0, 0.6 - i * 0.137, 0.07, 1, 8);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + v;
    piece(
      g,
      leaf,
      i % 2 ? 0x8ce04a : 0x5fbf45,
      0.3 * sin(a),
      6.05,
      0.3 * cos(a),
      0.17,
      0.62,
      0.17,
    ).rotation.set(0.35 * cos(a), 0, -0.35 * sin(a));
  }
  tendril(
    o,
    0xd9762a,
    [
      [0, 3.66, 0, 0.08],
      [0.1, 3.4, 0.05, 0.05],
      [0.02, 3.12, 0, 0.015],
    ],
    3,
  );
}
const bulb = new T.IcosahedronGeometry(1, 1);
export function turnip(o, g, v) {
  piece(g, bulb, 0xf28ad2, 0, 5.2, 0, 0.92, 0.74, 0.92);
  piece(g, bulb, 0xfff0dc, 0, 4.93, 0, 0.86, 0.72, 0.86);
  cone(g, 0xffe6c8, 0, 4.02, 0, 0.2, 0.62, 0, 6).rotation.x = PI;
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + v;
    piece(
      g,
      leaf,
      i % 2 ? 0x9be552 : 0x64c247,
      0.36 * sin(a),
      6.1,
      0.36 * cos(a),
      0.24,
      0.6,
      0.24,
    ).rotation.set(0.4 * cos(a), 0, -0.4 * sin(a));
  }
}
export function wheat(o, g, v) {
  for (let i = 0; i < 5; i++) {
    const x = 0.17 * (i - 2),
      h = 0.95 + 0.22 * sin(i * 3 + v),
      z = 0.12 * cos(i * 2 + v);
    cone(o, 0xb08a35, x, h / 2, z, 0.03, h, 0.7, 3);
    for (let j = 0; j < 3; j++)
      piece(
        g,
        leaf,
        j % 2 ? 0xffe07a : 0xffc03a,
        x + 0.05 * (j % 2 ? 1 : -1),
        h - 0.02 + j * 0.13,
        z,
        0.07,
        0.13,
        0.07,
      );
  }
}
export function barrels(o, g) {
  for (const [x, z, s] of [
    [-0.45, 0, 1],
    [0.5, 0.08, 0.82],
  ]) {
    cone(o, 0xa8642f, x, 0.48 * s, z, 0.44 * s, 0.96 * s, 0.92, 9);
    for (const y of [0.24, 0.74])
      cone(o, 0x5b4650, x, y * s, z, 0.46 * s, 0.09, 1, 9);
    for (let i = 0; i < 4; i++)
      piece(
        o,
        leaf,
        i % 2 ? 0xe2543b : 0xf0a63a,
        x + 0.2 * s * sin(i * 1.6),
        1 * s,
        z + 0.2 * s * cos(i * 1.6),
        0.2,
        0.19,
        0.2,
      );
  }
}

export function mushrooms(tints, size = 1) {
  return (o, g, v) => {
    for (let i = 0; i < 4; i++) {
      const k = size * [1, 0.62, 0.45, 0.3][i],
        a = i * 2.1 + v;
      const x = i ? 0.52 * size * sin(a) : 0,
        z = i ? 0.3 * size * cos(a) : -0.05;
      cone(o, 0xf2ddc0, x, 0.5 * k, z, 0.15 * k, k, 0.7, 6);
      const tint = tints[(i + v) % tints.length];
      cone(g, tint, x, 1.13 * k, z, 0.62 * k, 0.42 * k, 0.32, i < 2 ? 8 : 6);
      if (i < 2) cone(g, 0xfff1c9, x, 0.9 * k, z, 0.56 * k, 0.05 * k, 1, 6);
      if (i < 1)
        for (let j = 0; j < 3; j++)
          piece(
            g,
            leaf,
            0xffffff,
            x + 0.36 * k * sin(j * 2.1),
            1.22 * k,
            z + 0.36 * k * cos(j * 2.1),
            0.09 * k,
            0.09 * k,
            0.09 * k,
          );
    }
  };
}
export function fern(o, g, v) {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + v;
    piece(
      o,
      leaf,
      i % 2 ? 0x4fa85c : 0x7cc65a,
      0.28 * sin(a),
      0.32,
      0.28 * cos(a),
      0.12,
      0.5,
      0.06,
    ).rotation.set(0.75 * cos(a), a, -0.75 * sin(a));
  }
}

export function reeds(o, g, v) {
  for (let i = 0; i < 5; i++) {
    const x = 0.55 * sin(i * 2.4 + v),
      z = 0.25 * cos(i * 2.4),
      h = 1.1 + 0.5 * sin(i * 4 + v);
    cone(o, i % 2 ? 0x3f9a7a : 0x67b873, x, h / 2, z, 0.04, h, 0.4, 3);
    cone(g, i % 2 ? 0x7dffe0 : 0xffc56b, x, h, z, 0.075, 0.32, 0.8, 5);
  }
}
// A lotus with a light in its heart, on the floor or on a chain.
export function lotus(size = 1, y = 0.12) {
  return (o, g, v) => {
    for (const [n, r, h, tint, lean] of [
      [7, 0.52, 0.36, 0xf2699e, 0.95],
      [6, 0.3, 0.46, 0xff9fc6, 0.52],
    ])
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * PI) / n + v + lean;
        const m = piece(
          g,
          leaf,
          tint,
          size * r * sin(a),
          y + size * h * 0.62,
          size * r * cos(a),
          size * 0.17,
          size * h,
          size * 0.07,
        );
        m.rotation.order = "YXZ";
        m.rotation.set(lean, a, 0);
      }
    piece(
      g,
      leaf,
      0xffe27a,
      0,
      y + size * 0.28,
      0,
      size * 0.17,
      size * 0.2,
      size * 0.17,
    );
    if (y > 2) box(o, 0x4a5f6c, 0, y + 1.2, 0, 0.05, 2.4, 0.05);
    else cone(o, 0x3fae7c, 0, 0.05, 0, 0.8 * size, 0.05, 0.94, 9);
  };
}
