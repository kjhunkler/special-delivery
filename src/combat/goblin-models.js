import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bake, box, cone, form, group, piece, visibleGroup } from "../model.js";

const { PI, sin, cos, sqrt } = Math;
const steel = 0x8794a3,
  shade = 0x55616f,
  rust = 0xa9603a,
  wood = 0x9a6235,
  bark = 0x6b4630,
  pale = 0xdcae70,
  leather = 0x6d3f2b,
  strap = 0x46292a,
  brass = 0xe8ab3c,
  brow = 0x26331f,
  bone = 0xfff3cf,
  gum = 0x4a1626;

// Values past one stay bright on the shaded side, so eyes seem to glow.
export const glow = (hex, power) => new T.Color(hex).multiplyScalar(power);
const eyeshine = glow(0xffd92e, 1.55),
  ember = glow(0xff5a1c, 1.35),
  spot = glow(0xffe68a, 1.6),
  fizz = glow(0xfff3a0, 1.9);

// Each number is in units before `size`. Arms and legs give upper and lower
// lengths followed by thickness. The nose is width, height, length and droop.
export const builds = {
  slinger: {
    size: 1,
    skin: 0x9ccb3c,
    dark: 0x6d9a2c,
    cloth: 0xb4482f,
    trim: 0xe9a23b,
    leg: [0.17, 0.15, 0.062],
    torso: [0.165, 0.15, 0.33],
    arm: [0.29, 0.28, 0.05],
    shoulder: [0.18, 0.27],
    hand: 0.066,
    foot: [0.085, 0.05, 0.155],
    head: 0.235,
    neck: [0.36, 0.05],
    rise: 0.15,
    ear: [0.36, 0.115],
    nose: [0.05, 0.055, 0.2, 0.3],
    eye: 0.27,
  },
  scrapper: {
    size: 1,
    skin: 0x63b544,
    dark: 0x3f8436,
    cloth: 0x6a4a8c,
    trim: 0xd9b54a,
    leg: [0.18, 0.16, 0.066],
    torso: [0.185, 0.155, 0.34],
    arm: [0.25, 0.24, 0.056],
    shoulder: [0.2, 0.28],
    hand: 0.075,
    foot: [0.09, 0.05, 0.16],
    head: 0.24,
    neck: [0.36, 0.06],
    rise: 0.14,
    ear: [0.38, 0.12],
    nose: [0.07, 0.075, 0.14, 0.15],
    eye: 0.26,
  },
  guard: {
    size: 1.2,
    skin: 0x46a06b,
    dark: 0x2b7050,
    cloth: 0x7b5238,
    trim: 0xb9543a,
    leg: [0.2, 0.17, 0.074],
    torso: [0.215, 0.175, 0.38],
    arm: [0.25, 0.23, 0.066],
    shoulder: [0.24, 0.31],
    hand: 0.08,
    foot: [0.095, 0.055, 0.17],
    head: 0.22,
    neck: [0.41, 0.07],
    rise: 0.13,
    ear: [0.33, 0.1],
    nose: [0.06, 0.08, 0.17, 0.75],
    eye: 0.25,
  },
  bomber: {
    size: 1,
    skin: 0xbfc646,
    dark: 0x8b9034,
    cloth: 0x2f7f86,
    trim: 0xf0c04c,
    leg: [0.13, 0.13, 0.07],
    torso: [0.265, 0.25, 0.36],
    arm: [0.27, 0.26, 0.055],
    shoulder: [0.225, 0.29],
    hand: 0.073,
    foot: [0.095, 0.05, 0.155],
    head: 0.235,
    neck: [0.37, 0.05],
    rise: 0.15,
    ear: [0.33, 0.12],
    nose: [0.085, 0.085, 0.1, 0],
    eye: 0.27,
  },
  brute: {
    size: 1,
    skin: 0x5f9d5a,
    dark: 0x3f7347,
    cloth: 0x7a4a32,
    trim: 0xc98b46,
    leg: [0.44, 0.38, 0.23],
    torso: [0.7, 0.58, 1.2],
    arm: [0.68, 0.62, 0.21],
    shoulder: [0.82, 1.1],
    hand: 0.23,
    foot: [0.25, 0.13, 0.4],
    head: 0.36,
    neck: [1.32, 0.34],
    rise: 0.24,
    ear: [0.52, 0.16],
    nose: [0.13, 0.12, 0.15, 0.1],
    eye: 0.22,
  },
};

const balls = new Map();
export function blob(o, c, x, y, z, w, h = w, d = w, n = 8, m = 5) {
  const key = n * 100 + m;
  if (!balls.has(key)) balls.set(key, new T.SphereGeometry(1, n, m));
  return piece(o, balls.get(key), c, x, y, z, w, h, d);
}
// Only the front half of an eye ever shows.
const domes = new Map();
function dome(o, c, x, y, z, w, h, d, n = 5, m = 6) {
  const key = n * 100 + m;
  if (!domes.has(key)) domes.set(key, new T.SphereGeometry(1, n, m, 0, PI));
  return piece(o, domes.get(key), c, x, y, z, w, h, d);
}
const lidShape = new T.SphereGeometry(1, 8, 2, 0, 2 * PI, 0, PI / 2);

// Triangles from a list of points, counter-clockwise from the front.
export function facets(o, c, points, index) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points.flat(), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return piece(o, g, c);
}
function limb(o, c, length, thick, end = thick * 0.85, sides = 6) {
  return form(
    o,
    c,
    [
      [-length, end],
      [-length * 0.35, thick],
      [0, thick * 0.95],
      [thick * 0.8, 0],
    ],
    sides,
  );
}
function toadstool(o, x, y, z, r, n = 8) {
  const stem = cone(o, 0xffeccb, x, y, z, r * 0.42, r * 1.1, 0.75, 4);
  const cap = form(
    o,
    ember,
    [
      [0, r * 0.35],
      [-r * 0.12, r * 0.96],
      [r * 0.3, r],
      [r * 0.78, r * 0.62],
      [r * 0.95, 0],
    ],
    n,
  );
  cap.position.set(x, y + r * 0.42, z);
  return { stem, cap };
}

function acorn(o, r, fine) {
  const n = fine ? 9 : 6;
  blob(
    o,
    0xc9803a,
    0,
    -r * 0.2,
    0,
    r * 0.88,
    r * 1.15,
    r * 0.88,
    n,
    fine ? 6 : 4,
  );
  form(
    o,
    0x7a4b2a,
    [
      [0, r * 0.4],
      [r * 0.02, r * 1.08],
      [r * 0.5, r * 0.86],
      [r * 0.8, 0],
    ],
    n,
  );
  if (!fine) return;
  cone(o, bark, 0, r * 0.95, 0, r * 0.16, r * 0.45, 0.7, 5);
  cone(o, 0x7a4b2a, 0, -r * 1.4, 0, r * 0.2, r * 0.3, 0, 5).rotation.x = PI;
}
function bomb(o, r, fine) {
  toadstool(o, 0, -r * 0.45, 0, r, fine ? 10 : 7);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + 0.3;
    blob(
      o,
      spot,
      sin(a) * r * 0.8,
      r * 0.32,
      cos(a) * r * 0.8,
      r * 0.21,
      r * 0.19,
      r * 0.21,
      fine ? 6 : 4,
      fine ? 4 : 3,
    );
  }
  if (fine) cone(o, strap, 0, r * 1.02, 0, r * 0.08, r * 0.3, 0.8, 5);
  blob(o, fizz, 0, r * 1.24, 0, r * 0.15, r * 0.15, r * 0.15, 5, 2);
}
const projectiles = new Map();
export function projectile(parent, build) {
  if (!projectiles.has(build)) {
    const o = new T.Group();
    build(o);
    const { geometry, material } = bake(o);
    projectiles.set(build, { geometry, material });
  }
  const { geometry, material } = projectiles.get(build);
  const o = group(parent),
    mesh = new T.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.raycast = () => {};
  o.add(mesh);
  return o;
}
const flyingAcorn = (o) => acorn(o, 0.112, true),
  flyingBomb = (o) => bomb(o, 0.26, true);
export const makeAcorn = (parent) => projectile(parent, flyingAcorn);
export const makeBomb = (parent) => projectile(parent, flyingBomb);

let coin;
export function coinGeometry() {
  if (coin) return coin;
  const pos = [],
    colors = [],
    tint = new T.Color();
  const face = (hex, ...points) => {
    tint.set(hex);
    for (const p of points) {
      pos.push(...p);
      colors.push(tint.r, tint.g, tint.b);
    }
  };
  const at = (i, n, r, z) => [
    sin((2 * PI * i) / n) * r,
    cos((2 * PI * i) / n) * r,
    z,
  ];
  const n = 12,
    r = 0.21;
  // Clockwise seen from the front, so corners swap to face outward.
  const both = (hex, a, b, c) => {
    const back = ([x, y, z]) => [x, y, -z];
    face(hex, a, c, b);
    face(hex, back(a), back(b), back(c));
  };
  for (let i = 0; i < n; i++) {
    const a = at(i, n, r, 0.045),
      b = at(i + 1, n, r, 0.045),
      c = at(i, n, r, -0.045),
      d = at(i + 1, n, r, -0.045);
    face(0xd98a17, a, b, d);
    face(0xd98a17, a, d, c);
    const e = at(i, n, r * 0.8, 0.054),
      f = at(i + 1, n, r * 0.8, 0.054);
    both(0xffd23f, a, b, e);
    both(0xffd23f, b, f, e);
    both(0xf0a01f, e, f, [0, 0, 0.032]);
  }
  for (let i = 0; i < 10; i++) {
    const tip = (k) => at(k, 10, k % 2 ? 0.066 : 0.15, 0.05);
    both(i % 2 ? 0xffdf5e : 0xfff0a0, tip(i), tip(i + 1), [0, 0, 0.085]);
  }
  coin = new T.BufferGeometry();
  coin.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  coin.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  coin.computeVertexNormals();
  return coin;
}

function face(head, b, kind) {
  const r = b.head,
    big = kind === "brute";
  const w = r * 1.12,
    h = r * 0.94,
    d = r * 0.98;
  const front = (x, y) =>
    d * sqrt(Math.max(0.05, 1 - (x / w) ** 2 - (y / h) ** 2));
  const at = (name, x, y, z, parent = head) => {
    const o = group(parent, x, y, z);
    o.name = name;
    return o;
  };
  const y0 = b.rise;
  blob(head, b.skin, 0, y0, 0, w, h, d, big ? 12 : 10, big ? 8 : 7);
  // Cheeks and a pointed chin.
  blob(
    head,
    b.skin,
    0,
    y0 - r * 0.6,
    r * 0.3,
    r * (big ? 0.85 : 0.5),
    r * 0.42,
    r * (big ? 0.72 : 0.5),
    7,
    4,
  );
  const [nw, nh, nl, droop] = b.nose;
  const nose = blob(
    head,
    b.dark,
    0,
    y0 - r * 0.1 - nl * 0.4 * sin(droop),
    d + nl * 0.32 * cos(droop),
    nw,
    nh,
    nl,
    7,
    5,
  );
  nose.rotation.x = droop;
  const e = r * b.eye;
  for (const s of [-1, 1]) {
    const side = s < 0 ? "R" : "L";
    const ear = at("ear" + side, s * w * 0.86, y0 + r * 0.1, -r * 0.05);
    const [length, wide] = b.ear;
    const shell = form(
      ear,
      b.skin,
      [
        [-0.04, wide * 0.5, wide * 0.4],
        [length * 0.28, wide, wide * 0.34, -length * 0.03],
        [length * 0.66, wide * 0.55, wide * 0.2, -length * 0.1],
        [length, 0, 0, -length * 0.22],
      ],
      6,
    );
    const inner = facets(
      ear,
      0xd98a6a,
      [
        [0, 0.01, wide * 0.42],
        [wide * 0.62, length * 0.28, wide * 0.3],
        [0, length * 0.3, wide * 0.33],
        [-wide * 0.62, length * 0.28, wide * 0.3],
        [0, length * 0.84, wide * 0.1 - length * 0.14],
      ],
      [0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 3],
    );
    shell.rotation.z = inner.rotation.z = (-s * PI) / 2;
    const ex = s * r * 0.4,
      ey = r * 0.14,
      ez = front(ex, ey) - e * 0.3;
    dome(
      head,
      b.dark,
      ex,
      y0 + ey - e * 0.08,
      ez - e * 0.22,
      e * 1.3,
      e * 1.3,
      e,
      6,
      4,
    );
    dome(head, eyeshine, ex, y0 + ey, ez, e, e, e);
    if (kind === "bomber") {
      const ring = form(
        head,
        brass,
        [
          [-e * 0.5, e * 1.36],
          [e * 0.72, e * 1.34],
          [e * 0.72, e * 1.0],
        ],
        8,
      );
      ring.rotation.x = PI / 2;
      ring.position.set(ex, y0 + ey, ez);
    }
    const pupil = at("pupil" + side, ex, y0 + ey, ez);
    dome(pupil, 0x15161c, 0, 0, e * 0.72, e * 0.33, e * 0.52, e * 0.38, 4, 4);
    blob(
      pupil,
      0xffffff,
      e * 0.15,
      e * 0.24,
      e * 1.0,
      e * 0.13,
      e * 0.13,
      e * 0.1,
      4,
      3,
    );
    const swirl = at("dizzy" + side, ex, y0 + ey, ez);
    const points = [],
      index = [];
    for (let i = 0; i <= 10; i++) {
      const a = i * 1.1;
      for (const o of [-0.09, 0.09]) {
        const q = 0.1 + (i / 10) * 0.72 + o * (i ? 1 : 0.2);
        points.push([
          sin(a) * q * e,
          cos(a) * q * e,
          e * sqrt(1 - q * q * 0.96) * 1.06,
        ]);
      }
      if (i)
        index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
    }
    // The ribbon winds clockwise.
    for (let i = 0; i < index.length; i += 3)
      [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
    facets(swirl, 0x1c1830, points, index);
    const lid = at("lid" + side, ex, y0 + ey, ez);
    piece(lid, lidShape, b.dark, 0, 0, 0, e * 1.1, e * 1.1, e * 1.1);
    const by = r * (kind === "bomber" ? 0.58 : 0.5);
    const hair = at("brow" + side, ex, y0 + by, front(ex, by) + e * 0.42);
    const ridge = box(hair, brow, 0, 0, 0, e * 2.15, e * 0.42, e * 0.6);
    ridge.rotation.y = s * 0.35;
    const tuft = box(
      hair,
      brow,
      s * e * 1.05,
      e * 0.14,
      -e * 0.35,
      e * 0.8,
      e * 0.3,
      e * 0.45,
    );
    tuft.rotation.set(0, s * 0.6, s * 0.55);
  }
  // The grin follows the curve of the face. The jaw drops by stretching it.
  const my = -r * 0.36,
    mz = front(0, my),
    half = r * (big ? 0.62 : 0.6);
  const mouth = at("mouth", 0, y0 + my, mz);
  const points = [],
    index = [],
    jaw = big ? r * 0.22 : r * 0.03;
  const lip = (q) => r * 0.17 * q * q;
  const skinDepth = (x, y) =>
    front(x, my + y) - mz + jaw * (1 - (x / half) ** 2) + r * 0.05;
  for (let i = 0; i <= 8; i++) {
    const q = i / 4 - 1,
      x = q * half;
    for (const y of [lip(q) + r * 0.02, lip(q) - r * 0.2 * (1 - q * q)])
      points.push([x, y, skinDepth(x, y)]);
    if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
  }
  facets(mouth, gum, points, index);
  for (const [q, down, long] of big
    ? [
        [-0.25, 1, 0.1],
        [0.1, 1, 0.12],
        [0.35, 1, 0.09],
      ]
    : [
        [-0.62, 1, 0.1],
        [-0.3, 1, 0.15],
        [0.06, 1, 0.11],
        [0.4, 1, 0.16],
        [-0.12, -1, 0.1],
        [0.62, 1, 0.09],
      ]) {
    const x = q * half,
      top = lip(q) + (down > 0 ? r * 0.02 : -r * 0.17 * (1 - q * q));
    const y = top - down * long * r * 0.5;
    const tooth = cone(
      mouth,
      bone,
      x,
      y,
      skinDepth(x, y) + r * 0.01,
      r * 0.075,
      r * long,
      0,
      3,
    );
    tooth.rotation.x = down > 0 ? PI : 0;
  }
  if (big)
    for (const s of [-1, 1]) {
      const tusk = form(
        head,
        bone,
        [
          [0, r * 0.13],
          [r * 0.3, r * 0.1, r * 0.1, r * 0.06],
          [r * 0.62, 0, 0, r * 0.02],
        ],
        6,
      );
      tusk.position.set(s * r * 0.52, y0 - r * 0.5, r * 0.88);
      tusk.rotation.z = -s * 0.22;
    }
}

function hat(head, b, kind) {
  const r = b.head,
    y = b.rise;
  if (kind === "slinger") {
    const cowl = (from, to, low, c, n) =>
      piece(
        head,
        new T.SphereGeometry(1, n, 4, from, to, 0, low),
        c,
        0,
        y,
        -r * 0.05,
        r * 1.2,
        r * 1.06,
        r * 1.1,
      );
    cowl(PI / 2 + 0.95, 2 * PI - 1.9, 2.3, b.cloth, 9);
    cowl(0, 2 * PI, 0.92, b.cloth, 9);
    const tip = form(
      head,
      b.cloth,
      [
        [0, r * 0.72, r * 0.6],
        [r * 0.5, r * 0.4, r * 0.34, -r * 0.18],
        [r * 0.85, r * 0.2, r * 0.17, -r * 0.55],
        [r * 0.95, 0, 0, -r * 0.95],
      ],
      7,
    );
    tip.position.set(0, y + r * 0.66, -r * 0.2);
    tip.rotation.x = -0.5;
    const button = blob(
      head,
      b.trim,
      0,
      y + r * 0.86,
      r * 0.62,
      r * 0.13,
      r * 0.13,
      r * 0.08,
      6,
      4,
    );
    button.rotation.x = -0.8;
  } else if (kind === "scrapper") {
    const pot = form(
      head,
      steel,
      [
        [0, r * 1.12, r * 1.05],
        [r * 0.08, r * 1.26, r * 1.18],
        [r * 0.17, r * 1.14, r * 1.06],
        [r * 0.7, r * 1.02, r * 0.95],
        [r * 0.82, r * 0.82, r * 0.76],
        [r * 0.84, 0],
      ],
      10,
    );
    pot.position.y = y + r * 0.56;
    pot.rotation.set(-0.1, 0, 0.14);
    const handle = box(
      head,
      strap,
      -r * 1.55,
      y + r * 0.72,
      -r * 0.35,
      r * 1.0,
      r * 0.16,
      r * 0.22,
    );
    handle.rotation.set(0, -0.4, 0.14);
    const dent = blob(
      head,
      rust,
      r * 0.42,
      y + r * 1.05,
      r * 0.82,
      r * 0.2,
      r * 0.17,
      r * 0.1,
      6,
      4,
    );
    dent.rotation.y = 0.4;
  } else if (kind === "guard") {
    // A riveted cap with a nose guard and one crooked spike.
    form(
      head,
      rust,
      [
        [r * 0.5, r * 1.12, r * 1.04],
        [r * 0.66, r * 1.14, r * 1.06],
        [r * 0.95, r * 0.82, r * 0.78],
        [r * 1.16, 0],
      ],
      9,
    ).position.y = y;
    form(
      head,
      shade,
      [
        [r * 0.48, r * 1.17, r * 1.1],
        [r * 0.64, r * 1.18, r * 1.11],
      ],
      9,
    ).position.y = y;
    const spike = cone(
      head,
      bone,
      r * 0.2,
      y + r * 1.32,
      0,
      r * 0.17,
      r * 0.6,
      0,
      6,
    );
    spike.rotation.z = -0.25;
  } else if (kind === "bomber") {
    form(
      head,
      strap,
      [
        [r * 0.08, r * 1.15, r * 1.02],
        [r * 0.26, r * 1.14, r * 1.01],
      ],
      8,
    ).position.y = y;
    // Three singed hairs.
    for (const s of [-1, 0, 1]) {
      const lock = cone(
        head,
        0xd8542b,
        s * r * 0.24,
        y + r * 1.1,
        -r * 0.1,
        r * 0.15,
        r * 0.62,
        0,
        4,
      );
      lock.rotation.set(-0.25, 0, -s * 0.5);
    }
  } else {
    const lock = form(
      head,
      0x2e2a33,
      [
        [0, r * 0.2],
        [r * 0.32, r * 0.13],
        [r * 0.4, r * 0.28],
        [r * 0.85, 0, 0, -r * 0.35],
      ],
      6,
    );
    lock.position.set(0, y + r * 0.82, -r * 0.2);
    lock.rotation.x = -0.4;
  }
}

function clothes(torso, b, kind) {
  const [w, d, h] = b.torso;
  const big = kind === "brute";
  if (big) {
    form(
      torso,
      b.skin,
      [
        [-0.14, w * 0.7, d * 0.8],
        [h * 0.1, w * 0.98, d * 1.12, 0.05],
        [h * 0.3, w * 1.04, d * 1.2, 0.1],
        [h * 0.58, w * 0.98, d * 0.98, 0.04],
        [h * 0.82, w * 1.06, d * 0.84, 0],
        [h * 1.0, w * 0.72, d * 0.66, 0],
        [h * 1.12, 0],
      ],
      14,
    );
    // Pale belly and navel.
    blob(torso, 0x9fc488, 0, 0.32, 0.5, 0.5, 0.42, 0.4, 10, 6);
    blob(torso, b.dark, 0, 0.29, 0.895, 0.045, 0.06, 0.03, 6, 4);
    blob(torso, b.dark, 0, 1.12, -0.24, 0.66, 0.34, 0.42, 8, 5);
    form(
      torso,
      b.cloth,
      [
        [-0.42, w * 0.84, d * 1.0],
        [-0.08, w * 0.92, d * 1.08, 0.03],
        [0.06, w * 0.98, d * 1.13, 0.05],
      ],
      12,
    );
    form(
      torso,
      strap,
      [
        [-0.02, w * 1.0, d * 1.16, 0.05],
        [0.12, w * 1.03, d * 1.2, 0.05],
      ],
      12,
    );
    box(torso, brass, 0, 0.05, 0.75, 0.3, 0.2, 0.07);
    box(torso, strap, 0, 0.05, 0.785, 0.17, 0.09, 0.03);
    // Fur across one shoulder, held by a bone.
    blob(torso, b.cloth, 0.62, 1.2, 0, 0.42, 0.25, 0.42, 8, 5);
    for (let i = 0; i < 4; i++) {
      const a = i * 0.8 - 0.4;
      const tuft = cone(
        torso,
        i % 2 ? b.trim : b.cloth,
        0.66 + sin(a) * 0.34,
        1.07,
        cos(a) * 0.34,
        0.14,
        0.34,
        0,
        5,
      );
      tuft.rotation.set(PI - cos(a) * 0.3, 0, sin(a) * 0.3);
    }
    const pin = cone(torso, bone, 0.4, 1.22, 0.4, 0.045, 0.36, 0.8, 6);
    pin.rotation.z = 0.9;
    return;
  }
  form(
    torso,
    b.cloth,
    [
      [-0.12, w * 1.12, d * 1.12],
      [0, w * 1.08, d * 1.12, 0.01],
      [h * 0.3, w * 1.06, d * 1.14, 0.015],
      [h * 0.7, w * 0.92, d * 0.92],
      [h * 1.02, w * 0.55, d * 0.6],
      [h * 1.12, 0],
    ],
    9,
  );
  form(
    torso,
    strap,
    [
      [h * 0.05, w * 1.12, d * 1.19, 0.013],
      [h * 0.2, w * 1.12, d * 1.2, 0.014],
    ],
    9,
  );
  box(
    torso,
    b.trim,
    0,
    h * 0.125,
    d * 1.18 + 0.018,
    0.085,
    0.07,
    0.025,
  ).rotation.z = 0.12;
  if (kind === "slinger") {
    // Hood collar.
    form(
      torso,
      b.trim,
      [
        [h * 0.72, w * 1.24, d * 1.2],
        [h * 1.02, w * 0.72, d * 0.8],
      ],
      8,
    );
    const band = box(torso, strap, 0, h * 0.5, 0, 0.045, 0.43, d * 2.12);
    band.rotation.z = -0.62;
    box(torso, leather, 0.19, -0.02, 0.02, 0.1, 0.16, 0.19);
    box(torso, pale, 0.2, 0.03, 0.02, 0.11, 0.075, 0.2);
    const nut = group(torso, 0.2, 0.09, 0.05);
    acorn(nut, 0.045);
    nut.rotation.x = 0.5;
    carry(nut, torso);
  } else if (kind === "scrapper") {
    // Open waistcoat showing a patched vest.
    facets(
      torso,
      b.trim,
      [
        [-0.05, h * 0.92, d * 0.72],
        [-0.075, h * 0.24, d * 1.2],
        [0.075, h * 0.24, d * 1.2],
        [0.05, h * 0.92, d * 0.72],
      ],
      [0, 1, 2, 0, 2, 3],
    );
    box(
      torso,
      0xe5763d,
      w * 0.6,
      h * 0.42,
      d * 0.92,
      0.08,
      0.08,
      0.02,
    ).rotation.set(0, 0.6, 0.2);
  } else if (kind === "guard") {
    form(
      torso,
      steel,
      [
        [h * 0.3, w * 1.12, d * 1.2, 0.012],
        [h * 0.64, w * 1.1, d * 1.12, 0.012],
        [h * 0.86, w * 0.84, d * 0.9, 0.012],
      ],
      8,
    );
    for (const s of [-1, 1])
      blob(
        torso,
        brass,
        s * 0.1,
        h * 0.58,
        d * 1.08,
        0.024,
        0.024,
        0.024,
        4,
        2,
      );
    box(torso, rust, 0, -0.07, d * 1.18, 0.14, 0.15, 0.025).rotation.x = -0.06;
  } else {
    const basket = group(torso, 0, 0.13, -d - 0.12);
    form(
      basket,
      0xc0853f,
      [
        [-0.17, 0],
        [-0.17, 0.12],
        [0.06, 0.17],
        [0.15, 0.185],
      ],
      7,
    );
    form(
      basket,
      0x8b5528,
      [
        [0.08, 0.185],
        [0.14, 0.2],
        [0.15, 0.17],
      ],
      7,
    );
    toadstool(basket, -0.08, 0.2, 0.02, 0.105, 6);
    toadstool(basket, 0.085, 0.23, -0.02, 0.12, 6);

    for (const [x, y, z] of [
      [-0.08, 0.32, -0.05],
      [0.085, 0.36, -0.1],
    ])
      blob(basket, spot, x, y, z, 0.03, 0.022, 0.03, 4, 2);
    carry(basket, torso);
    for (const s of [-1, 1]) {
      const band = box(
        torso,
        strap,
        s * w * 0.55,
        h * 0.58,
        d * 0.72,
        0.045,
        h * 0.74,
        0.13,
      );
      band.rotation.x = -0.36;
    }
  }
}
// Move pieces from a helper group onto its joint before baking.
function carry(from, to) {
  from.updateMatrix();
  for (const m of [...from.children]) {
    m.updateMatrix();
    m.applyMatrix4(from.matrix);
    to.add(m);
  }
  from.removeFromParent();
}

function limbs(hips, torso, b, kind) {
  const big = kind === "brute",
    n = big ? 8 : 6,
    joints = {};
  const [thigh, shin, legWide] = b.leg,
    [upper, fore, armWide] = b.arm,
    [fw, fh, fd] = b.foot;
  for (const s of [-1, 1]) {
    const side = s < 0 ? "R" : "L";
    const add = (name, parent, ...at) => {
      const o = group(parent, ...at);
      o.name = name + side;
      return (joints[o.name] = o);
    };
    const leg = add("leg", hips, s * b.torso[0] * (big ? 0.58 : 0.55), 0, 0);
    const knee = add("knee", leg, 0, -thigh, 0);
    const foot = add("foot", knee, 0, -shin, 0);
    limb(leg, big ? b.skin : b.cloth, thigh, legWide * 1.12, legWide, n);
    limb(knee, b.skin, shin, legWide * 0.86, legWide * 0.66, n);
    blob(foot, b.skin, 0, -fh * 0.15, fd * 0.42, fw, fh * 0.95, fd, 7, 4);
    for (let i = -1; i < 2; i++) {
      const toe = cone(
        foot,
        b.dark,
        i * fw * 0.6,
        -fh * 0.42,
        fd * (1.4 - 0.14 * Math.abs(i)),
        fw * 0.36,
        fd * 0.6,
        0,
        4,
      );
      toe.rotation.x = PI / 2;
    }
    const [sx, sy] = b.shoulder;
    const arm = add("arm", torso, s * sx, sy, 0);
    const elbow = add("elbow", arm, 0, -upper, 0);
    const sleeve = big || kind === "guard" ? b.skin : b.cloth;
    limb(arm, sleeve, upper, armWide * (big ? 1.35 : 1.3), armWide, n);
    limb(elbow, b.skin, fore, armWide * (big ? 1.2 : 0.95), armWide * 0.9, n);
    blob(
      elbow,
      b.dark,
      0,
      -fore,
      0,
      b.hand,
      b.hand * 1.08,
      b.hand,
      big ? 8 : 6,
      big ? 5 : 4,
    );
    blob(
      elbow,
      b.dark,
      -s * b.hand * 0.75,
      -fore,
      b.hand * 0.55,
      b.hand * 0.4,
      b.hand * 0.55,
      b.hand * 0.42,
      4,
      3,
    );
    if (kind === "guard")
      // Dented pauldrons.
      blob(
        arm,
        s < 0 ? rust : steel,
        s * 0.012,
        0.01,
        0,
        0.115,
        0.1,
        0.12,
        7,
        3,
      );
    if (big || kind === "scrapper")
      form(
        elbow,
        leather,
        [
          [-fore * 0.86, armWide * 1.08],
          [-fore * 0.5, armWide * 1.22],
        ],
        n,
      );
  }
  return joints;
}

// A club points along +Z from the fist.
function club(tool, length, thick, big) {
  const shaft = form(
    tool,
    big ? bark : wood,
    big
      ? [
          [-0.34, 0],
          [-0.34, thick * 0.55],
          [length * 0.2, thick * 0.6],
          [length * 0.62, thick * 0.98],
          [length * 0.94, thick * 1.1],
          [length, thick],
        ]
      : [
          [-0.1, thick * 0.55],
          [length * 0.3, thick * 0.55],
          [length * 0.75, thick * 1.1],
          [length * 0.95, thick],
          [length, 0],
        ],
    big ? 9 : 7,
  );
  shaft.rotation.x = PI / 2;
  if (big) {
    for (const [r, c, o] of [
      [1, pale, 0.002],
      [0.62, 0xb97f45, 0.012],
      [0.34, pale, 0.02],
    ]) {
      const ring = cone(tool, c, 0, 0, length + o, thick * r, 0.012, 1, 9);
      ring.rotation.x = PI / 2;
    }
    const stub = cone(
      tool,
      bark,
      0.02,
      thick * 1.2,
      length * 0.66,
      thick * 0.36,
      thick * 0.9,
      0.8,
      6,
    );
    stub.rotation.x = 0.35;
    const twig = cone(
      tool,
      bark,
      thick * 1.2,
      0,
      length * 0.48,
      thick * 0.26,
      thick * 0.8,
      0.7,
      5,
    );
    twig.rotation.z = -1.3;
    for (const a of [-0.5, 0.5]) {
      const leaf = blob(
        tool,
        0x8fcf3e,
        thick * 1.75,
        a * 0.18,
        length * 0.48,
        0.15,
        0.03,
        0.08,
        6,
        4,
      );
      leaf.rotation.z = a;
    }
    form(
      tool,
      strap,
      [
        [-0.16, thick * 0.66],
        [0.2, thick * 0.7],
      ],
      8,
    ).rotation.x = PI / 2;
  } else {
    form(
      tool,
      shade,
      [
        [length * 0.68, thick * 1.14],
        [length * 0.78, thick * 1.2],
      ],
      7,
    ).rotation.x = PI / 2;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1;
      blob(
        tool,
        steel,
        sin(a) * thick * 1.1,
        cos(a) * thick * 1.1,
        length * 0.88,
        0.024,
        0.024,
        0.024,
        4,
        2,
      );
    }
  }
}

// The disc faces +Z.
function shield(o) {
  const r = 0.31;
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.122,
      tall = 2 * sqrt(r * r - (Math.abs(i) * 0.108) ** 2);
    box(
      o,
      i % 2 ? wood : 0xb47a44,
      x,
      i % 2 ? 0.012 : -0.006,
      0.02,
      0.116,
      tall,
      0.045,
    );
  }
  const lid = form(
    o,
    steel,
    [
      [0.03, r * 0.66],
      [0.06, r * 0.62],
      [0.085, r * 0.3],
      [0.095, 0],
    ],
    10,
  );
  lid.rotation.x = PI / 2;
  blob(o, rust, 0, 0, 0.12, 0.055, 0.055, 0.045, 6, 3);
  box(o, strap, 0, 0, -0.02, 0.2, 0.05, 0.05);
  // A cheerful, badly painted eye spots each side of the knob.
  for (const s of [-1, 1])
    blob(o, 0xe6503a, s * 0.105, 0.07, 0.078, 0.032, 0.04, 0.014, 5, 2);
}

function construct(kind) {
  const b = builds[kind];
  const rig = new T.Group();
  const legs = b.leg[0] + b.leg[1] + b.foot[1];
  const hips = group(rig, 0, legs, 0);
  hips.name = "hips";
  const torso = group(hips);
  torso.name = "torso";
  const head = group(torso, 0, ...b.neck);
  head.name = "head";
  clothes(torso, b, kind);
  face(head, b, kind);
  hat(head, b, kind);
  const joints = limbs(hips, torso, b, kind);
  const fist = -b.arm[1];
  const attach = (name, parent, ...at) => {
    const o = group(parent, ...at);
    o.name = name;
    return o;
  };
  if (kind === "slinger") {
    const tool = attach("tool", joints.elbowR, 0, fist, 0);
    for (const s of [-1, 1]) {
      const cord = box(tool, 0xead9a8, s * 0.028, -0.2, 0, 0.02, 0.4, 0.02);
      cord.rotation.z = s * 0.16;
    }
    blob(tool, leather, 0, -0.42, 0, 0.1, 0.05, 0.07, 7, 4);
    acorn(attach("ammo", tool, 0, -0.35, 0), 0.095);
  } else if (kind === "bomber") {
    bomb(attach("ammo", torso), 0.21);
  } else {
    const tool = attach("tool", joints.elbowR, 0, fist, 0);
    if (kind === "brute") club(tool, 1.75, 0.23, true);
    else if (kind === "guard") club(tool, 0.44, 0.06);
    else club(tool, 0.6, 0.082);
    if (kind === "guard")
      shield(attach("shield", joints.elbowL, 0, fist, 0.02));
  }
  return { b, rig, legs };
}

// Closed ends of a form leave slivers with no area behind.
function solid({ index, attributes: { position } }) {
  const [a, b, c] = [0, 1, 2].map(() => new T.Vector3());
  const keep = [];
  for (let i = 0; i < index.count; i += 3) {
    const face = [0, 1, 2].map((k) => index.getX(i + k));
    a.fromBufferAttribute(position, face[0]);
    b.fromBufferAttribute(position, face[1]).sub(a);
    c.fromBufferAttribute(position, face[2]).sub(a);
    if (b.cross(c).lengthSq() > 1e-16) keep.push(...face);
  }
  return keep;
}

// Every vertex follows one joint and is stored relative to it, so a foe is
// a single draw and all of a kind share the same geometry.
export function skinned(rig, inspect) {
  const nodes = [];
  rig.traverse((o) => {
    if (o.isGroup && o !== rig) nodes.push(o);
  });
  let material;
  const geometries = [];
  nodes.forEach((o, i) => {
    const mesh = bake(o);
    if (!mesh) return;
    material = mesh.material;
    const g = mesh.geometry,
      n = g.attributes.position.count;
    const indices = new Uint8Array(n * 4),
      weights = new Uint8Array(n * 4);
    for (let j = 0; j < n; j++) {
      indices[4 * j] = i;
      weights[4 * j] = 1;
    }
    g.setIndex(solid(g));
    g.setAttribute("skinIndex", new T.BufferAttribute(indices, 4));
    g.setAttribute("skinWeight", new T.BufferAttribute(weights, 4));
    g.computeBoundingBox();
    inspect(o, g.boundingBox);
    geometries.push(g);
  });
  const joints = nodes.map((o) => ({
    name: o.name,
    parent: nodes.indexOf(o.parent),
    at: o.position.toArray(),
  }));
  return { joints, material, geometry: mergeGeometries(geometries) };
}

const models = new Map();
export function goblinModel(kind) {
  if (models.has(kind)) return models.get(kind);
  const { b, rig, legs } = construct(kind);
  const parts = skinned(rig, (o, bounds) => {
    if (o.name === "head") b.top = bounds.max.y;
  });
  const model = {
    kind,
    build: b,
    legs,
    ...parts,
    crown: (legs + b.neck[0] + b.top) * b.size,
  };
  models.set(kind, model);
  return model;
}

// The foes of the deep roads share every shape with those above. Only the
// colours are their own: `swaps` lists pairs of old and new, and whatever is
// left turns a little darker and cooler.
const key = (r, g, b) => [r, g, b].map((v) => Math.round(v * 2e3)).join();
export function repaint(model, build, swaps) {
  const next = new Map(
    swaps.map(([from, to]) => [
      key(...new T.Color(from).toArray()),
      new T.Color(to),
    ]),
  );
  const { array } = model.geometry.attributes.color,
    colors = new Float32Array(array.length);
  for (let i = 0; i < array.length; i += 3) {
    const [r, g, b] = array.subarray(i, i + 3),
      c = next.get(key(r, g, b));
    if (c) c.toArray(colors, i);
    else colors.set([r * 0.7, g * 0.66, b * 0.9], i);
  }
  const geometry = new T.BufferGeometry();
  for (const [name, attribute] of Object.entries(model.geometry.attributes))
    geometry.setAttribute(name, attribute);
  geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
  geometry.setIndex(model.geometry.index);
  return {
    ...model,
    fierce: true,
    build: { ...model.build, ...build },
    geometry,
  };
}
export const dusk = (hex, toward, k) =>
  new T.Color(hex).lerp(new T.Color(toward), k);
// Colours past one shine by themselves, however dark the cave.
function shineThrough(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <emissivemap_fragment>",
    `#include <emissivemap_fragment>
    totalEmissiveRadiance += vColor.rgb * 0.6 *
      smoothstep(1.0, 1.4, max(vColor.r, max(vColor.g, vColor.b)));`,
  );
}

const fierce = new Map();
export function fierceGoblin(kind) {
  if (!fierce.has(kind)) {
    const model = goblinModel(kind),
      b = model.build;
    fierce.set(
      kind,
      repaint(model, {}, [
        [b.skin, dusk(b.skin, 0x35327c, 0.62)],
        [b.dark, dusk(b.dark, 0x231f5c, 0.55)],
        [b.cloth, dusk(b.cloth, 0x231b40, 0.6)],
        [b.trim, glow(0xa445ff, 1.5)],
        [eyeshine, glow(0xff35dc, 1.9)],
        [0xd98a6a, glow(0x9440ff, 1.3)],
      ]),
    );
  }
  return fierce.get(kind);
}

export const makeGoblin = (parent, kind, tint, wild) =>
  embody(
    parent,
    "Goblin " + kind,
    (wild ? fierceGoblin : goblinModel)(kind),
    tint,
  );
export function embody(parent, name, model, tint = 0xffffff) {
  const hero = visibleGroup(parent);
  hero.name = name;
  // Turn first, then topple.
  hero.rotation.order = "YXZ";
  const joints = {};
  const bones = model.joints.map(({ name, parent, at }) => {
    const o = new T.Bone();
    o.name = name;
    o.position.fromArray(at);
    joints[name] = o;
    return { o, parent };
  });
  for (const { o, parent } of bones)
    (parent < 0 ? hero : bones[parent].o).add(o);
  // One material each, made once, lets a single foe flash.
  const material = model.material.clone();
  material.color.set(tint);
  material.emissive.set(0xfff6dd);
  material.emissiveIntensity = 0;
  if (model.fierce) material.onBeforeCompile = shineThrough;
  const body = new T.SkinnedMesh(model.geometry, material);
  body.bind(
    new T.Skeleton(
      bones.map(({ o }) => o),
      bones.map(() => new T.Matrix4()),
    ),
    new T.Matrix4(),
  );
  const tall = model.crown / model.build.size;
  body.boundingSphere = new T.Sphere(
    new T.Vector3(0, tall * 0.62, 0),
    tall * 1.15,
  );
  body.castShadow = body.receiveShadow = true;
  body.raycast = () => {};
  hero.add(body);
  return { kind: model.kind, model, hero, body, joints, material };
}

export function starGeometry() {
  const points = [
      [0, 0, 0.35],
      [0, 0, -0.35],
    ],
    index = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5,
      r = i % 2 ? 0.45 : 1;
    points.push([sin(a) * r, cos(a) * r, 0]);
    const p = i + 2,
      q = ((i + 1) % 10) + 2;
    index.push(0, q, p, 1, p, q);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points.flat(), 3));
  g.setIndex(index);
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}
// A lumpy little cloud.
export function puffGeometry() {
  const o = new T.Group();
  for (const [x, y, z, r] of [
    [0, 0, 0, 0.8],
    [0.55, -0.15, 0.2, 0.52],
    [-0.5, -0.05, 0.3, 0.55],
    [0.05, 0.5, -0.1, 0.55],
  ])
    blob(o, 0xffffff, x, y, z, r, r, r, 7, 5);
  return bake(o).geometry;
}
export function leafGeometry() {
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [0, 1, 0, -0.5, 0, 0.18, 0, -0.9, 0, 0.5, 0, 0.18],
      3,
    ),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  return g;
}
