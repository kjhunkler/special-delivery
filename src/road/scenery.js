import * as T from "three";
import { group, bake, box, cone, piece } from "../model.js";

import { ground } from "../terrain.js";
import { half, length, onRoad, links, fromLink } from "./map.js";
const rim = new T.TorusGeometry(0.49, 0.069, 5, 12);
const jewel = new T.OctahedronGeometry();
const crown = new T.IcosahedronGeometry();
const sides = [-1, 1];
const { sin, cos, abs } = Math;
const stone = 0x827075,
  sand = 0xeec288,
  gold = 0xffb847,
  oak = 0x763d29;

// A pale central crown, wheel grooves and a broad grassy verge. Every
// strip follows the actual height of the approach, including its banks.
function roadbed(parent, at, n, width, accent, deck = false) {
  const pos = [],
    tints = [],
    paint = new T.Color();
  function triangle(a, b, c, color) {
    paint.set(color);
    for (const v of [a, b, c]) {
      pos.push(...v);
      tints.push(paint.r, paint.g, paint.b);
    }
  }
  const strips = [
    [-width - 1, -0.1],
    [-width, -0.01, accent],
    [-width + 0.28, 0.018, 0xb37447],
    [-1.05, 0.022, sand],
    [-0.82, 0.025, 0xcf995c],
    [0.82, 0.025, 0xf6d291],
    [1.05, 0.025, 0xcf995c],
    [width - 0.28, 0.022, sand],
    [width, 0.018, 0xb37447],
    [width + 1, -0.1, accent],
  ];
  let last;
  for (let i = 0; i <= n; i++) {
    const row = strips.map(([off, y]) => {
      const { x, z } = at(i / n, off);
      return [x, ground(x, z) + y + (deck ? 0.033 : 0), z];
    });
    if (last) {
      for (let j = 1; j < row.length; j++) {
        const col = strips[j][2];
        triangle(last[j - 1], row[j - 1], row[j], col);
        triangle(last[j - 1], row[j], last[j], col);
      }
      for (const j of [0, row.length - 1]) {
        const [x, , z] = row[j],
          [a, , b] = last[j];
        triangle(last[j], row[j], [x, -0.45, z], stone);
        triangle(last[j], [x, -0.45, z], [a, -0.45, b], stone);
      }
    }
    last = row;
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(tints, 3));
  g.computeVertexNormals();
  const lane = new T.Mesh(g, roadPaint);
  lane.receiveShadow = true;
  parent.add(lane);
}
const roadPaint = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
const colors = {
  farm: 0xde5629,
  forest: 0x39825e,
  peaks: 0x5066bb,
  marsh: 0x269999,
};
function biome({ x, z }) {
  if (abs(x) > abs(z)) return x > 0 ? "farm" : "forest";
  return z > 0 ? "peaks" : "marsh";
}
const verge = {
  marsh: 0x4fa78a,
  forest: 0x64923b,
  farm: 0xb9be4e,
  peaks: 0x96af81,
};

function marker(parent, p, name, wheel = false) {
  const o = group(parent, p.x, ground(p.x, p.z), p.z);
  o.name = "Road lantern";
  o.rotation.y = p.yaw;
  const flag = colors[name];

  cone(o, stone, 0, 0.32, 0, 0.51, 1.2, 0.8, 6);
  cone(o, oak, 0, 1.43, 0, 0.18, 1.75, 0.82, 6);
  box(o, flag, 0, 1.62, 0, 0.54, 0.97, 0.29);
  box(o, gold, 0, 1.62, 0, 0.28, 0.28, 0.31).rotation.z = 0.785;
  cone(o, 0x542c26, 0, 2.18, 0, 0.45, 0.17, 1, 6);
  cone(o, 0xffed89, 0, 2.53, 0, 0.31, 0.65, 1.12, 6);
  cone(o, flag, 0, 3, 0, 0.54, 0.45, 0.1, 6);
  piece(o, jewel, gold, 0, 3.24, 0, 0.132, 0.2, 0.132);
  if (wheel) {
    // A little brass cart wheel, readable in either direction.
    const spokes = 6;
    piece(o, rim, gold, 0, 1.6, 0);
    for (let i = 0; i < spokes / 2; i++)
      box(o, 0xffe398, 0, 1.6, 0, 0.075, 1, 0.38).rotation.z =
        (i * Math.PI) / 3;
    box(o, oak, 0, 1.6, 0, 0.23, 0.23, 0.42);
  }
  bake(o, { cast: false });
}

// Outer hedge clusters and a line of ridge firs on the horizon.
function grove(o, p, i, near) {
  const h = (near ? 1.1 : 4.8) + Math.abs(sin(i * 4)) * (near ? 0.89 : 6);
  const { x, z } = p;
  const name = biome(p);
  const y = near ? ground(x, z) - 0.42 : -0.4;
  if (near) {
    piece(
      o,
      crown,
      i % 2 ? 0x4d9841 : 0x86b239,
      x,
      y + 0.36,
      z,
      h,
      h * 0.6,
      h * 0.85,
    );
    for (let j = -1; j < 2; j++)
      piece(
        o,
        jewel,
        [0xffee99, 0xff7855, 0xffa4cc][j + 1],
        x + 0.51 * j,
        y + 0.36 + h * 0.58,
        z,
        0.16,
        0.15,
        0.16,
      );
  } else {
    cone(o, oak, x, y + h * 0.28, z, h * 0.046, h * 0.59, 0.85, 5);
    cone(
      o,
      name === "forest" ? 0x1b5449 : 0x286342,
      x,
      y + 0.45 * h,
      z,
      h * 0.38,
      h * 0.65,
      0,
      6,
    );
    cone(
      o,
      name === "peaks" ? 0xc8e5ef : name === "marsh" ? 0x31968c : 0x589543,
      x,
      y + 0.74 * h,
      z,
      h * 0.29,
      h * 0.63,
      0,
      6,
    );
  }
}

import { approach as crossingApproach } from "../frontier/map.js";
function section(root, start, span) {
  const at = (t, off) => onRoad(start + t * span, off);
  const middle = at(0.5),
    name = biome(middle);
  roadbed(root, at, 18, half, verge[name]);
  const set = group(root);
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12,
      seed = Math.round(start) + i;
    grove(set, at(t, 18 + 1.8 * sin(seed * 2)), seed, false);
    if (i % 2 && !crossingApproach(at(t, 6.2), 4))
      grove(set, at(t, 6.2), seed, true);
    if (i % 3 === 0) {
      const p = at(t, half + 0.34);
      cone(set, stone, p.x, ground(p.x, p.z) + 0.19, p.z, 0.29, 1.03, 0.92, 6);
      cone(set, 0xf9cf93, p.x, ground(p.x, p.z) + 0.72, p.z, 0.32, 0.13, 1, 6);
    }
    for (const side of sides) {
      const p = at(t, side * (half - 0.59 + 0.21 * cos(seed)));
      const { x, z } = p;
      piece(
        set,
        crown,
        seed % 2 ? 0xd29c65 : 0xffdea0,
        x,
        ground(x, z) + 0.02,
        z,
        0.29,
        0.047,
        0.17,
      );
      const hedge = at(t, -6.5);
      if (
        side === 1 &&
        i % 2 &&
        links.every((l) => fromLink(l, hedge.x, hedge.z) > 5)
      )
        grove(set, hedge, seed + 83, true);
    }
  }
  marker(root, at(0.04, half + 0.75), name);
  bake(set, { cast: false });
}

function approach(root, o) {
  const { dx, dz, name, yaw, d } = o;
  const at = (t, side = 0) => ({
    x: o.x + dx * t * d + side * dz,
    z: o.z + dz * t * d - side * dx,
    yaw,
  });
  const set = group(root);
  const cutoff = 1 - 2.7 / d;
  if (name === "marsh") {
    const count = 47;
    for (let i = 0; i < count; i++) {
      const t = ((i + 0.5) / count) * cutoff;
      if (t * d < 5) continue;
      const { x, z } = at(t);
      box(
        set,
        i % 2 ? 0xd68d52 : 0xc67b40,
        x,
        -0.07,
        z,
        o.half * 2,
        0.17,
        (d * cutoff) / count - 0.014,
      ).rotation.y = yaw;
      for (const s of sides) {
        const p = at(t, s * (o.half - 0.2));
        box(set, oak, p.x, 0.015, p.z, 0.08, 0.012, 0.08);
      }
    }
  } else
    roadbed(root, (t, s) => at(t * cutoff, s), 48, o.half, verge[name], true);
  for (const side of sides) {
    for (let i = 0; i < 8; i++) {
      const t = 0.24 + i * 0.076;
      const p = at(t, (o.half + 0.24) * side);
      if (i === 0 || i === 7) marker(root, p, name, true);
      else {
        const h = ground(p.x, p.z);
        cone(set, oak, p.x, h + 0.07, p.z, 0.18, 1.37, 1, 6);
        cone(set, gold, p.x, h + 0.76, p.z, 0.21, 0.11, 1, 6);
      }
    }
  }
  bake(set, { cast: false });
}

// Each block sleeps independently when the courier leaves its vicinity.
// Slabs and details share the same inexpensive culling decision.
export function makeRoad(parent) {
  parent.name = "Caravan road";
  const cells = [];
  function block(p, fn) {
    const root = group(parent);
    fn(root);
    const lamps = root.children.filter((o) => o.name === "Road lantern");
    cells.push({ root, lamps, x: p.x, z: p.z });
  }
  const n = 24;
  for (let i = 0; i < n; i++)
    block(onRoad(((i + 0.5) * length) / n), (root) =>
      section(root, (i * length) / n, length / n),
    );
  for (const o of links)
    block({ x: o.x + o.dx * o.d * 0.5, z: o.z + o.dz * o.d * 0.5 }, (root) =>
      approach(root, o),
    );
  return (p, camera) => {
    const dx = camera.position.x - p.x,
      dz = camera.position.z - p.z;
    const q = dx * dx + dz * dz || 1;
    for (const { root, lamps, x, z } of cells) {
      root.visible = (x - p.x) ** 2 + (z - p.z) ** 2 < 82 ** 2;
      if (!root.visible) continue;
      for (const lamp of lamps) {
        const u = lamp.position.x - p.x,
          v = lamp.position.z - p.z;
        const t = Math.max(0, Math.min(1, (dx * u + dz * v) / q));
        lamp.visible = (u - dx * t) ** 2 + (v - dz * t) ** 2 > 1.1;
      }
    }
  };
}
