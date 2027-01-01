import { Color } from "three";
import {
  bends,
  caverns,
  gates,
  galleries,
  hall,
  passages,
  portals,
  roads,
} from "./map.js";

// Split each outer gallery at its midpoint. Light, fog, rock and scenery
// follow the nearest chamber, blending where two zones meet.
const disc = ({ x, z, r }) => ({ x1: x, z1: z, dx: 0, dz: 0, inv: 0, r });
const line = ({ x1, z1, x2, z2, half }) => {
  const dx = x2 - x1,
    dz = z2 - z1;
  return { x1, z1, dx, dz, inv: 1 / (dx * dx + dz * dz), r: half };
};
const ends = (o, { x, z }) =>
  (o.x1 === x && o.z1 === z) || (o.x2 === x && o.z2 === z);
export const arms = Object.keys(gates);
export const lairs = Object.keys(caverns);
export const zones = [
  { id: "hall", areas: [disc(hall)] },
  ...arms.map((id) => ({
    id,
    areas: [
      disc(gates[id]),
      disc(bends[id]),
      ...roads.filter((o) => ends(o, bends[id])).map(line),
    ],
  })),
  ...lairs.map((id) => ({
    id,
    areas: [
      disc(caverns[id]),
      ...passages.filter((o) => ends(o, caverns[id])).map(line),
      ...galleries
        .filter((o) => o.to === id || o.from === id)
        .map((o) =>
          line({
            ...o,
            x1: caverns[id].x,
            z1: caverns[id].z,
            x2: (o.x1 + o.x2) / 2,
            z2: (o.z1 + o.z2) / 2,
          }),
        ),
    ],
  })),
];

// Distance from the edge of a zone, negative inside.
export function reach({ areas }, x, z) {
  let best = Infinity;
  for (const o of areas) {
    const t = Math.max(
      0,
      Math.min(1, ((x - o.x1) * o.dx + (z - o.z1) * o.dz) * o.inv),
    );
    best = Math.min(
      best,
      Math.hypot(x - o.x1 - t * o.dx, z - o.z1 - t * o.dz) - o.r,
    );
  }
  return best;
}
export function zoneAt(x, z) {
  let best = 0,
    least = Infinity;
  zones.forEach((zone, i) => {
    const d = reach(zone, x, z);
    if (d < least) {
      least = d;
      best = i;
    }
  });
  return best;
}

// How much each zone counts at a point. The shares add up to one and
// change smoothly on the way from one zone into the next.
const shares = zones.map(() => 0);
function share(x, z) {
  let least = Infinity,
    sum = 0;
  zones.forEach((zone, i) => {
    shares[i] = reach(zone, x, z);
    least = Math.min(least, shares[i]);
  });
  for (let i = 0; i < shares.length; i++)
    sum += shares[i] = Math.exp((least - shares[i]) / 1.7);
  for (let i = 0; i < shares.length; i++) shares[i] /= sum;
  return shares;
}

const palette = {
  crypt: [0x121128, 0xbee6ff, 0x544479, 0xb9e5ff, 0x68faff, 0x516984, 0x4a4a78],
  throne: [
    0x230926, 0xffccd8, 0x75395a, 0xffb596, 0xff6154, 0x765166, 0x6e354f,
  ],
  fen: [0x041e24, 0xa5ffe1, 0x316b68, 0xaffeae, 0x77ffef, 0x37695e, 0x285264],
  reef: [0x072038, 0xb5faff, 0x42518d, 0xffdec3, 0x6beeff, 0x648ca2, 0x395375],
  cellar: [
    0x241222, 0xffdbb2, 0x844650, 0xffab75, 0xff7e4a, 0x945b4e, 0x6f4253,
  ],
  silo: [0x20170d, 0xfff0ad, 0x7a6520, 0xffdd6e, 0xb1ff58, 0x927f43, 0x7e5834],
  nest: [0x110c2d, 0xf5c1ff, 0x73418b, 0xc997ff, 0xff7dff, 0x56427a, 0x392960],
  forge: [0x220e1a, 0xffc893, 0x893245, 0xff9737, 0xff5334, 0x72484b, 0x643948],
  // void, sky light, ground light, sun, rim, floor, rock
  hall: [0x11111f, 0xffeedb, 0x77688c, 0xffe2b4, 0xbfd8ff, 0xa08c86, 0x8d7c99],
  farm: [0x14121a, 0xffe9b4, 0x7d6549, 0xffd67e, 0xffe6a0, 0xb0914f, 0x9a6c3c],
  forest: [
    0x08171c, 0xbdfbd2, 0x3d6b68, 0xb4f2b2, 0x86e9ff, 0x5f9460, 0x3f7562,
  ],
  peaks: [0x17111b, 0xffd5b2, 0x84545a, 0xffbd7c, 0xffc9a0, 0x94705c, 0xbb6438],
  marsh: [0x071824, 0xb0fff1, 0x35677f, 0x9cf1e0, 0x8af6f0, 0x4f9a90, 0x35788c],
  northeast: [
    0x140b1f, 0xecccff, 0x663a6c, 0xeeb0ee, 0xff8fd0, 0x5f5a7a, 0x66457f,
  ],
  southeast: [
    0x1a0b17, 0xffc8d2, 0x743647, 0xffaaa0, 0xff8f7c, 0x66566a, 0x744066,
  ],
  southwest: [
    0x120c26, 0xdcccff, 0x4f4088, 0xd2b0ff, 0xb59cff, 0x565a84, 0x5a4a94,
  ],
  northwest: [
    0x140b1f, 0xecccff, 0x663a6c, 0xeeb0ee, 0xff8fd0, 0x5f5a7a, 0x66457f,
  ],
};
// The rock carries most of the colour. Light that is too strong a green
// would turn a red cap brown.
const pale = new Color(0xffffff);
const tints = zones.map(({ id }) =>
  palette[id].map((hex, i) =>
    new Color(hex).lerp(pale, i === 1 || i === 3 ? 0.42 : 0),
  ),
);
export const shade = { fog: 0, sky: 1, ground: 2, sun: 3, rim: 4 };
export const ink = { floor: 5, rock: 6 };

// Mix one or more colours of the palette for a point, given as pairs of a
// target colour and its place in the palette.
export function blend(x, z, targets) {
  share(x, z);
  for (const [target, k] of targets) {
    let r = 0,
      g = 0,
      b = 0;
    for (let i = 0; i < tints.length; i++) {
      const c = tints[i][k];
      r += c.r * shares[i];
      g += c.g * shares[i];
      b += c.b * shares[i];
    }
    target.setRGB(r, g, b);
  }
}

// The colour of each arm, of its road and of its markers.
export const glow = {
  crypt: 0x51fdff,
  throne: 0xff4156,
  fen: 0x49ffc7,
  reef: 0x61cfff,
  cellar: 0xff833a,
  silo: 0xffdf3a,
  nest: 0xee77ff,
  forge: 0xff522b,
  hall: 0xffd36b,
  farm: 0xffcb3d,
  forest: 0x6df07a,
  peaks: 0xff9a45,
  marsh: 0x4df0dd,
  northeast: 0xe05cff,
  southeast: 0xff5470,
  southwest: 0xa877ff,
  northwest: 0xe05cff,
};

// The middle of each road from the hall to its gate, rounded at the bend.
export const lines = Object.fromEntries(
  arms.map((id) => {
    const b = bends[id],
      g = gates[id];
    const length = Math.hypot(b.x - hall.x, b.z - hall.z),
      rest = Math.hypot(g.x - b.x, g.z - b.z);
    const from = (a, c, d, l) => ({
      x: a.x + ((c.x - a.x) * d) / l,
      z: a.z + ((c.z - a.z) * d) / l,
    });
    const points = [];
    const straight = (p, q) => {
      const n = Math.round(Math.hypot(q.x - p.x, q.z - p.z) / 1.2);
      for (let i = 0; i < n; i++)
        points.push({
          x: p.x + ((q.x - p.x) * i) / n,
          z: p.z + ((q.z - p.z) * i) / n,
        });
    };
    const enter = from(b, hall, 5, length),
      leave = from(b, g, 5, rest);
    straight(from(hall, b, 5.3, length), enter);
    for (let i = 0; i < 8; i++) {
      const t = i / 8,
        u = 1 - t;
      points.push({
        x: u * u * enter.x + 2 * u * t * b.x + t * t * leave.x,
        z: u * u * enter.z + 2 * u * t * b.z + t * t * leave.z,
      });
    }
    straight(leave, from(g, b, 2.1, rest));
    points.push(from(g, b, 2.1, rest));
    let s = 0;
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)],
        c = points[Math.min(points.length - 1, i + 1)];
      const d = Math.hypot(c.x - a.x, c.z - a.z);
      p.dx = (c.x - a.x) / d;
      p.dz = (c.z - a.z) / d;
      if (i) s += Math.hypot(p.x - a.x, p.z - a.z);
      p.s = s;
    });
    return [id, points];
  }),
);

// Leaves the stairways free. Their own rock takes the place of the wall.
export function atStairs(x, z, spare = 0) {
  return portals.some(({ below }) => {
    const sin = Math.sin(below.yaw),
      cos = Math.cos(below.yaw),
      u = (x - below.x) * cos - (z - below.z) * sin,
      v = (x - below.x) * sin + (z - below.z) * cos;
    return Math.abs(u) < 2.05 + spare && v < 0.6 + 4 * spare && v > -6;
  });
}
