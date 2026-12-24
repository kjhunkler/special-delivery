import * as T from "three";
import { cone, form, group, piece } from "../model.js";
import {
  blob,
  dusk,
  embody,
  facets,
  glow,
  projectile,
  repaint,
  skinned,
} from "./goblin-models.js";

const { PI, sin, cos, min, max, abs, floor: whole } = Math;
const { clamp, smoothstep, lerp } = T.MathUtils;
const hollow = 0x1d2230,
  chalk = 0xf1ead6,
  crackle = glow(0xffe2a0, 2.2);

// Upper and lower lengths for limbs, `at` places the middle of the chest
// above the hips and `eye` is a radius.
export const builds = {
  roller: {
    eye: 0.088,
    size: 0.93,
    stone: [0xb7a88f, 0xa59780, 0xc6b89e],
    moss: [0x7fae3e, 0x93c24a],
    joint: 0x7d715f,
    shine: glow(0x35e6d2, 1.5),
    heart: glow(0xd8fff6, 1.6),
    leg: [0.1, 0.1],
    foot: [0.125, 0.065, 0.16],
    stance: 0.17,
    at: [0, 0.29, 0],
    arm: [0.15, 0.13],
    shoulder: [0.39, -0.02],
    hand: 0.115,
    ball: 0.39,
  },
  hurler: {
    eye: 0.07,
    size: 1.1,
    stone: [0xb0764f, 0x9b6545, 0xc28a5e],
    moss: [0x8a9c35, 0xa3b445],
    joint: 0x6b4634,
    shine: glow(0xffb52b, 1.5),
    heart: glow(0xfff2b8, 1.6),
    leg: [0.19, 0.17],
    foot: [0.16, 0.085, 0.2],
    stance: 0.22,
    at: [0, 0.4, 0],
    arm: [0.4, 0.38],
    shoulder: [0.56, 0.58],
    hand: 0.21,
  },
  crystal: {
    eye: 0.066,
    size: 1,
    stone: [0x8d89b8, 0x7c78a6, 0xa09ccb],
    moss: [0x5f8f86, 0x74a596],
    joint: 0x403d60,
    shine: glow(0x7fd4ff, 1.5),
    heart: glow(0xf0fbff, 1.6),
    leg: [0.23, 0.2],
    foot: [0.145, 0.08, 0.19],
    stance: 0.19,
    at: [0, 0.42, 0],
    arm: [0.29, 0.27],
    shoulder: [0.46, 0.55],
    hand: 0.17,
  },
  colossus: {
    eye: 0.105,
    size: 1.04,
    stone: [0x8796a3, 0x76848f, 0x9aa9b3],
    moss: [0x5f9a3c, 0x78b349],
    joint: 0x4d5a66,
    shine: glow(0x57f08a, 1.5),
    heart: glow(0xeaffe0, 1.6),
    leg: [0.44, 0.38],
    foot: [0.42, 0.2, 0.5],
    stance: 0.5,
    at: [0, 0.98, 0],
    arm: [0.82, 0.76],
    shoulder: [1.25, 1.3],
    hand: 0.47,
  },
};

// A boulder: a ball with flat faces chopped off it, painted by which way
// each one looks. Moss settles wherever it is level enough.
const from = new T.Vector3(),
  ray = new T.Ray(),
  met = new T.Vector3();
function stone(
  o,
  b,
  seed,
  x,
  y,
  z,
  w,
  h,
  d,
  { fine = 1, moss = 2, back = 0 } = {},
) {
  const g = new T.IcosahedronGeometry(1, fine),
    { position } = g.attributes;
  const chance = (n) => abs((sin(seed * 78.2 + n * 37.7) * 43758.5453) % 1);
  const cuts = Array.from({ length: 11 }, (_, i) => {
    const up = 1 - (2 * i + 1) / 11,
      a = i * 2.4 + seed * 1.7,
      r = Math.sqrt(1 - up * up);
    const n = new T.Vector3(sin(a) * r, up, cos(a) * r);
    return { n, at: 0.8 + 0.12 * chance(i) };
  });
  const v = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    v.multiplyScalar(
      1 + 0.05 * sin(3 * v.x + seed) + 0.05 * sin(3.4 * v.z - seed * 2),
    );
    for (const { n, at } of cuts) {
      const over = v.dot(n) - at;
      if (over > 0) v.addScaledVector(n, -over);
    }
    position.setXYZ(i, x + v.x * w, y + v.y * h, z + v.z * d);
  }
  g.computeVertexNormals();
  const { normal } = g.attributes,
    sorted = new Map();
  for (let i = 0; i < position.count; i += 3) {
    const [nx, ny, nz] = normal.array.slice(3 * i, 3 * i + 3);
    const q = chance(Math.round(nx * 6) + Math.round(nz * 6) * 1.7 + ny);
    const c =
      ny - nz * back > moss
        ? b.moss[q > 0.5 ? 1 : 0]
        : b.stone[whole(q * 2.99)];
    if (!sorted.has(c)) sorted.set(c, []);
    sorted.get(c).push(...position.array.slice(3 * i, 3 * i + 9));
  }
  for (const [c, points] of sorted) {
    const side = new T.BufferGeometry();
    side.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    side.computeVertexNormals();
    piece(o, side, c);
  }
  const corners = [0, 1, 2].map(() => new T.Vector3());
  function cast(origin, dir) {
    let best = null;
    ray.set(origin, dir);
    for (let i = 0; i < position.count; i += 3) {
      corners.forEach((c, k) => c.fromBufferAttribute(position, i + k));
      if (!ray.intersectTriangle(...corners, false, met)) continue;
      if (!best || met.distanceTo(origin) > best.distanceTo(origin))
        best = met.clone();
    }
    return best;
  }
  const middle = new T.Vector3(x, y, z);
  return {
    middle,
    out: (dir) => cast(middle, dir.clone().normalize()) ?? middle.clone(),
    // How far forward the stone comes at a point seen from the front.
    front: (px, py) =>
      cast(from.set(px, py, z), new T.Vector3(0, 0, 1))?.z ?? z,
  };
}

// A jagged line hugging a boulder, given as directions from its middle. The
// joint sits there too, so shrinking it a little hides the line inside.
function vein(o, s, c, dirs, wide, raise = 1.025) {
  const line = dirs.map((d) => new T.Vector3(...d).normalize());
  const path = [];
  const steps = 4;
  for (let i = 0; i < line.length - 1; i++)
    for (let k = 0; k < steps; k++)
      path.push(line[i].clone().lerp(line[i + 1], k / steps));
  path.push(line.at(-1).clone());
  const points = [],
    index = [];
  path.forEach((d, i) => {
    d.normalize();
    const side = path[min(i + 1, path.length - 1)]
      .clone()
      .sub(path[max(i - 1, 0)])
      .cross(d)
      .normalize();
    const w = wide * (0.25 + 0.75 * sin((PI * i) / (path.length - 1)));
    for (const s1 of [-w, w])
      points.push(
        s
          .out(d.clone().addScaledVector(side, s1))
          .sub(s.middle)
          .multiplyScalar(raise)
          .toArray(),
      );
    const n = 2 * i;
    if (i) index.push(n - 2, n - 1, n + 1, n - 2, n + 1, n);
  });
  return facets(o, c, points, index);
}

const up = new T.Vector3(0, 1, 0);
function flat(mesh) {
  const g = mesh.geometry.toNonIndexed();
  g.computeVertexNormals();
  mesh.geometry = g;
  return mesh;
}
const gems = [0x8b5cf0, 0x6a6df5, 0xa86bf2, 0x4f8df7];
function gem(o, n, x, y, z, dir, r, long) {
  const turn = new T.Quaternion().setFromUnitVectors(
    up,
    new T.Vector3(...dir).normalize(),
  );
  for (const [c, profile] of [
    [
      glow(gems[n % 4], 1.15),
      [
        [-0.12 * long, r * 0.72],
        [long * 0.62, r],
      ],
    ],
    [
      glow(n % 2 ? 0xbfd6ff : 0xdcc4ff, 1.12),
      [
        [long * 0.62, r],
        [long, 0],
      ],
    ],
  ]) {
    const m = flat(form(o, c, profile, 5));
    m.position.set(x, y, z);
    m.quaternion.copy(turn);
  }
}

function spiral(o, c, e) {
  const points = [],
    index = [];
  for (let i = 0; i <= 12; i++) {
    const a = i * 1.05,
      r = 0.08 + (i / 12) * 0.8;
    for (const w of [-0.1, 0.1])
      points.push([sin(a) * (r + w) * e, cos(a) * (r + w) * e, 0]);
    const n = 2 * i;
    if (i) index.push(n - 2, n, n - 1, n - 1, n, n + 1);
  }
  facets(o, c, points, index);
}

function named(name, parent, ...at) {
  const o = group(parent, ...at);
  o.name = name;
  return o;
}
// Eyes sit in dark sockets under heavy slabs of brow.
function face(o, s, b, { x, y, my, half }) {
  const e = b.eye;
  for (const k of [-1, 1]) {
    const side = k < 0 ? "R" : "L",
      ex = k * x;
    const z =
      max(
        s.front(ex, y),
        s.front(ex - e, y),
        s.front(ex + e, y),
        s.front(ex, y - e),
      ) +
      e * 0.12;
    const socket = cone(
      o,
      hollow,
      ex,
      y,
      z - e * 0.6,
      e * 1.42,
      e * 1.2,
      0.92,
      8,
    );
    socket.rotation.x = PI / 2;
    // What remains of the glow behind a closed eye.
    const slit = new T.Color(b.shine).multiplyScalar(0.42);
    facets(
      o,
      slit,
      [
        [ex - e * 0.8, y, z + 0.004],
        [ex, y - e * 0.24, z + 0.004],
        [ex + e * 0.8, y, z + 0.004],
        [ex, y - e * 0.1, z + 0.004],
      ],
      [0, 1, 3, 1, 2, 3],
    );
    const eye = named("eye" + side, o, ex, y, z + e * 0.1);
    const rim = cone(eye, b.shine, 0, 0, 0, e, e * 0.16, 0.86, 8);
    rim.rotation.x = PI / 2;
    const pupil = named("pupil" + side, eye, 0, 0, e * 0.13);
    facets(
      pupil,
      b.heart,
      [
        [0, -e * 0.62, 0],
        [e * 0.4, 0, 0],
        [0, e * 0.62, 0],
        [-e * 0.4, 0, 0],
      ],
      [0, 1, 2, 0, 2, 3],
    );
    spiral(named("dizzy" + side, o, ex, y, z + e * 0.16), b.shine, e);
    const slab = named(
      "brow" + side,
      o,
      ex,
      y + e * 1.32,
      max(z, s.front(ex, y + e * 1.3)) + e * 0.1,
    );
    stone(slab, b, k * 3 + 9, k * e * 0.1, 0, 0, e * 1.75, e * 0.62, e * 0.85, {
      fine: 0,
    });
  }
  // A crooked grin with two blunt teeth.
  const mz = s.front(0, my),
    mouth = named("mouth", o, 0, my, mz);
  const points = [],
    index = [],
    n = 6;
  for (let i = 0; i <= n; i++) {
    const q = (2 * i) / n - 1,
      px = q * half;
    const bow = half * 0.3 * q * q,
      zig = (i % 2 ? 1 : -1) * half * 0.07;
    const tall = half * 0.44 * (1 - q * q * 0.85);
    for (const py of [bow - tall + zig, bow + zig])
      points.push([px, py, s.front(px, my + py) - mz + e * 0.12]);
    const k = 2 * i;
    if (i) index.push(k - 2, k, k - 1, k - 1, k, k + 1);
  }
  facets(mouth, hollow, points, index);
  for (const [q, tall] of [
    [-0.36, 0.19],
    [0.3, 0.15],
  ]) {
    const px = q * half,
      tooth = cone(
        mouth,
        chalk,
        px,
        half * (0.02 - tall * 0.5),
        s.front(px, my) - mz + e * 0.14,
        half * 0.16,
        half * tall,
        0.75,
        4,
      );
    tooth.rotation.set(PI, PI / 4, 0);
  }
}

const spark = new T.OctahedronGeometry(1, 0);
// Arms and legs are separate stones with a spark of light in the gaps.
function limbs(hips, torso, b, kind) {
  const big = kind === "colossus",
    [thigh, shin] = b.leg,
    [upper, fore] = b.arm,
    [fw, fh, fd] = b.foot;
  const joints = {};
  const thick = {
    roller: [0.085, 0.085],
    hurler: [0.15, 0.17],
    crystal: [0.13, 0.13],
    colossus: [0.34, 0.4],
  }[kind];
  for (const s of [-1, 1]) {
    const side = s < 0 ? "R" : "L",
      odd = s < 0 ? 0 : 5;
    const add = (name, parent, ...at) =>
      (joints[name + side] = named(name + side, parent, ...at));
    const leg = add("leg", hips, s * b.stance, 0, 0),
      knee = add("knee", leg, 0, -thigh, 0),
      foot = add("foot", knee, 0, -shin, 0);
    const lw = fw * 0.78;
    stone(leg, b, 11 + odd, 0, -thigh * 0.5, 0, lw, thigh * 0.62, lw, {
      fine: big ? 1 : 0,
    });
    stone(
      knee,
      b,
      12 + odd,
      0,
      -shin * 0.52,
      0,
      lw * 0.88,
      shin * 0.56,
      lw * 0.9,
      { fine: 0 },
    );
    stone(foot, b, 13 + odd, 0, 0, fd * 0.3, fw, fh, fd, {
      fine: big ? 1 : 0,
      moss: big ? 0.8 : 2,
    });

    const arm = add("arm", torso, s * b.shoulder[0], b.shoulder[1], 0),
      elbow = add("elbow", arm, 0, -upper, 0);
    const [aw, ew] = thick;
    if (kind !== "roller") {
      const r = { hurler: 0.25, crystal: 0.2, colossus: 0.62 }[kind];
      stone(arm, b, 14 + odd, s * r * 0.12, r * 0.12, 0, r, r * 0.92, r, {
        fine: big ? 2 : 1,
        moss: kind === "crystal" ? 2 : 0.5,
      });
    }
    const top = kind === "roller" ? 0.3 : 0.62;
    stone(arm, b, 15 + odd, 0, -upper * top, 0, aw, upper * 0.42, aw, {
      fine: big ? 1 : 0,
    });
    piece(elbow, spark, b.shine, 0, 0, 0, aw * 0.6, aw * 0.6, aw * 0.6);
    stone(elbow, b, 16 + odd, 0, -fore * 0.48, 0, ew, fore * 0.44, ew, {
      fine: big ? 1 : 0,
    });
    const r = b.hand;
    stone(elbow, b, 17 + odd, 0, -fore - r * 0.15, 0, r, r, r * 1.05, {
      fine: big ? 2 : 1,
    });
    // Knuckles.
    if (kind !== "roller")
      for (let i = -1; i < 2; i++)
        stone(
          elbow,
          b,
          20 + i + odd,
          i * r * 0.56,
          -fore - r * 0.55,
          r * 0.72,
          r * 0.34,
          r * 0.38,
          r * 0.34,
          { fine: 0 },
        );
  }
  return joints;
}

const zigzag = [
  [-0.75, 0.62, 0.4],
  [-0.55, 0.12, 0.8],
  [-0.2, 0.2, 0.95],
  [-0.12, -0.22, 0.95],
  [0.3, -0.12, 0.9],
  [0.4, -0.6, 0.65],
];
const fracture = [
  [
    [0.05, 0.95, 0.35],
    [0.24, 0.6, 0.7],
    [0.02, 0.36, 0.9],
    [0.2, 0.02, 1],
    [-0.06, -0.3, 0.9],
  ],
  [
    [0.2, 0.02, 1],
    [0.52, -0.1, 0.8],
    [0.66, -0.4, 0.6],
  ],
  [
    [0.02, 0.36, 0.9],
    [-0.32, 0.3, 0.85],
    [-0.5, 0.52, 0.65],
  ],
];
function marks(torso, s, b, lines) {
  const at = s.middle.toArray(),
    seam = named("seam", torso, ...at);
  for (const line of lines) vein(seam, s, b.shine, line, 0.05);
  const crack = named("crack", torso, ...at);
  for (const line of fracture) vein(crack, s, crackle, line, 0.06, 1.04);
}
function sprout(o, r) {
  cone(o, 0x5d8a2e, 0, r * 0.45, 0, r * 0.1, r, 0.6, 5);
  for (const s of [-1, 1]) {
    const leaf = blob(
      o,
      s < 0 ? 0x8ccf3f : 0xa5dd55,
      s * r * 0.42,
      r * 1.08,
      0,
      r * 0.5,
      r * 0.12,
      r * 0.27,
      6,
      4,
    );
    leaf.rotation.z = s * 0.45;
  }
}

function construct(kind) {
  const b = builds[kind];
  const rig = new T.Group();
  const legs = b.leg[0] + b.leg[1] + b.foot[1] * 0.85;
  const hips = named("hips", rig, 0, legs, 0);
  const torso = named("torso", hips, 0, 0, 0),
    [, cy] = b.at;
  let head, chest;
  if (kind === "roller") {
    // All face, so it turns about its own middle.
    torso.position.y = cy;
    chest = stone(torso, b, 2, 0, 0, 0, 0.44, 0.42, 0.42, {
      fine: 3,
      moss: 0.62,
    });
    face(torso, chest, b, {
      x: 0.15,
      y: 0.07,
      my: -0.12,
      half: 0.15,
    });
    marks(torso, chest, b, [
      [
        [0.75, 0.5, 0.35],
        [0.95, 0.15, 0.1],
        [0.8, 0.1, -0.4],
        [0.85, -0.4, -0.3],
      ],
      [
        [-0.8, -0.35, 0.4],
        [-0.95, 0, 0.1],
        [-0.8, 0.05, -0.4],
        [-0.6, 0.5, -0.5],
      ],
      [
        [0.35, 0.4, -0.8],
        [0, 0.1, -1],
        [0.2, -0.3, -0.9],
        [-0.25, -0.6, -0.7],
      ],
    ]);
    sprout(named("tree", torso, 0.04, 0.33, -0.05), 0.16);
  } else if (kind === "hurler") {
    stone(hips, b, 4, 0, 0.02, 0, 0.27, 0.17, 0.23, { fine: 0 });
    chest = stone(torso, b, 5, 0, cy, -0.03, 0.5, 0.38, 0.39, {
      fine: 2,
      moss: 0.72,
    });
    marks(torso, chest, b, [zigzag]);
    head = named("head", torso, 0, 0.66, 0.24);
    const skull = stone(head, b, 6, 0, 0.12, 0, 0.27, 0.23, 0.24, {
      fine: 2,
      moss: 0.75,
    });
    face(head, skull, b, { x: 0.115, y: 0.15, my: 0.02, half: 0.13 });
    // A lopsided chin.
    stone(head, b, 8, 0.02, -0.1, 0.05, 0.19, 0.09, 0.18, { fine: 0 });
    // Mushrooms have moved in at the back.
    for (const [x, z, r] of [
      [0.2, -0.2, 0.1],
      [0.05, -0.27, 0.07],
    ]) {
      cone(torso, 0xffeccb, x, cy + 0.36, z, r * 0.4, r * 1.5, 0.75, 5);
      const cap = form(
        torso,
        0xe08a3a,
        [
          [0, r * 0.3],
          [-r * 0.1, r],
          [r * 0.45, r * 0.75],
          [r * 0.8, 0],
        ],
        7,
      );
      cap.position.set(x, cy + 0.36 + r * 0.7, z);
    }
  } else if (kind === "crystal") {
    stone(hips, b, 4, 0, 0.03, 0, 0.22, 0.17, 0.19, { fine: 0 });
    chest = stone(torso, b, 7, 0, cy, 0, 0.37, 0.33, 0.29, { fine: 2 });
    marks(torso, chest, b, [zigzag]);
    head = named("head", torso, 0, 0.74, 0.08);
    const skull = stone(head, b, 3, 0, 0.13, 0, 0.22, 0.21, 0.2, { fine: 1 });
    face(head, skull, b, { x: 0.1, y: 0.13, my: 0, half: 0.11 });
  } else {
    stone(hips, b, 4, 0, 0.05, 0, 0.66, 0.38, 0.56);
    chest = stone(torso, b, 5, 0, cy, -0.05, 1.08, 0.86, 0.84, {
      fine: 3,
      moss: 0.55,
      back: 0.8,
    });
    marks(torso, chest, b, [
      zigzag,
      [
        [0.8, 0.35, 0.4],
        [0.62, 0.1, 0.72],
        [0.7, -0.2, 0.6],
      ],
    ]);
    head = named("head", torso, 0, 1.48, 0.62);
    const skull = stone(head, b, 6, 0, 0.18, 0, 0.42, 0.36, 0.37, {
      fine: 2,
      moss: 0.7,
    });
    face(head, skull, b, {
      x: 0.175,
      y: 0.22,
      my: 0.02,
      half: 0.2,
    });
    // Moss for a beard.
    for (const s of [-1, 0, 1])
      cone(
        head,
        glow(b.moss[s ? 0 : 1], 1.5),
        s * 0.17,
        -0.2,
        0.22,
        0.18,
        s ? 0.26 : 0.36,
        0,
        5,
      ).rotation.x = PI - 0.15;
    const tree = named("tree", torso, -0.32, cy + 0.72, -0.34);
    cone(tree, 0x7a5236, 0, 0.16, 0, 0.075, 0.5, 0.65, 6);
    for (const [x, y, z, r, c] of [
      [0, 0.52, 0, 0.3, 0x5fae3f],
      [0.17, 0.44, 0.1, 0.2, 0x7cc653],
      [-0.05, 0.76, -0.03, 0.2, 0x8fd35f],
    ])
      stone(tree, { ...b, stone: [c, c, c] }, 31 + r * 9, x, y, z, r, r, r, {
        fine: 1,
      });
  }
  const joints = limbs(hips, torso, b, kind);

  if (kind === "hurler") {
    const o = named("ammo", torso);
    o.position.set(0, 0, 0);
    boulder(o, 0.4);
  } else if (kind === "crystal") {
    // Behind the crystals beats a warm heart.
    const z = chest.front(0, cy + 0.02),
      core = named("core", torso, 0, cy + 0.02, z - 0.02);
    const rim = cone(core, hollow, 0, 0, -0.02, 0.2, 0.08, 0.9, 8);
    rim.rotation.x = PI / 2;
    flat(blob(core, glow(0xff8a1f, 1.6), 0, 0, 0.01, 0.16, 0.16, 0.1, 6, 4));
    flat(blob(core, glow(0xffe27a, 1.9), 0, 0, 0.055, 0.09, 0.09, 0.08, 5, 3));
    let n = 0;
    const shell = (name, parent, x, y, z1, list) => {
      const o = named(name, parent, x, y, z1);
      for (const [dir, r, long, from = 0.5] of list) {
        const v = new T.Vector3(...dir).normalize().multiplyScalar(from);
        gem(o, n++, v.x, v.y, v.z, dir, r, long);
      }
    };
    shell("shardF", torso, 0, cy, 0.05, [
      [[0, 0.15, 1], 0.12, 0.3, 0.17],
      [[-0.55, 0.5, 0.8], 0.095, 0.3, 0.2],
      [[0.55, 0.4, 0.8], 0.1, 0.33, 0.2],
      [[-0.4, -0.45, 0.9], 0.085, 0.25, 0.2],
      [[0.42, -0.5, 0.85], 0.08, 0.24, 0.2],
    ]);
    shell("shardB", torso, 0, cy, -0.05, [
      [[0, 0.75, -0.8], 0.12, 0.5, 0.2],
      [[-0.55, 0.65, -0.65], 0.1, 0.42, 0.2],
      [[0.55, 0.6, -0.7], 0.1, 0.45, 0.2],
      [[0.1, -0.05, -1], 0.1, 0.32, 0.2],
      [[-0.95, -0.25, -0.2], 0.08, 0.25, 0.28],
      [[0.95, -0.3, -0.15], 0.08, 0.25, 0.28],
    ]);
    shell("shardH", head, 0, 0.13, -0.02, [
      [[0, 1, -0.15], 0.07, 0.27, 0.15],
      [[-0.6, 0.85, -0.2], 0.055, 0.2, 0.16],
      [[0.6, 0.85, -0.2], 0.06, 0.22, 0.16],
    ]);
    for (const s of [-1, 1]) {
      const side = s < 0 ? "R" : "L";
      shell("shard" + side, joints["arm" + side], s * 0.03, 0.03, 0, [
        [[s * 0.4, 1, 0.1], 0.1, 0.4, 0.1],
        [[s * 1, 0.5, 0.25], 0.085, 0.32, 0.12],
        [[s * 0.75, 0.5, -0.75], 0.08, 0.3, 0.12],
        [[s * 0.35, 0.5, 0.9], 0.07, 0.22, 0.12],
      ]);
      // These stay out, because they do the hitting.
      const fist = joints["elbow" + side],
        fore = b.arm[1];
      gem(fist, 1, s * 0.09, -fore * 0.55, 0, [s, 0.7, 0], 0.055, 0.2);
      gem(fist, 0, 0, -fore * 0.6, -0.08, [0, 0.8, -1], 0.055, 0.2);
    }
  }
  return { b, rig, legs };
}

function boulder(o, r) {
  const b = builds.hurler;
  const s = stone(o, b, 23, 0, 0, 0, r, r * 0.92, r, { moss: 0.7 });
  vein(o, s, b.shine, zigzag, 0.05);
}
const flyingRock = (o) => boulder(o, 0.3);
export const makeRock = (parent) => projectile(parent, flyingRock);
export function chipGeometry() {
  const g = new T.IcosahedronGeometry(1, 0).scale(1, 0.7, 0.85);
  g.computeVertexNormals();
  return g;
}

const models = new Map();
export function golemModel(kind) {
  if (models.has(kind)) return models.get(kind);
  const { b, rig, legs } = construct(kind);
  let crown = 0;
  const pieces = new Map(),
    at = new T.Vector3();
  rig.updateMatrixWorld(true);
  const parts = skinned(rig, (o, bounds) => {
    const size = bounds.getSize(new T.Vector3());
    pieces.set(o.name, {
      middle: bounds.getCenter(new T.Vector3()),
      radius: min(size.x, size.y, size.z) / 2,
    });
    if (o.name !== "ammo")
      crown = max(crown, o.getWorldPosition(at).y + bounds.max.y);
  });
  const model = {
    kind,
    build: b,
    legs,
    pieces,
    ...parts,
    crown: crown * b.size,
  };
  models.set(kind, model);
  return model;
}
const fierce = new Map();
export function fierceGolem(kind) {
  if (fierce.has(kind)) return fierce.get(kind);
  const model = golemModel(kind),
    b = model.build,
    shine = glow(0xc93bff, 1.9),
    stone = b.stone.map((c) => dusk(c, 0x29264f, 0.58)),
    moss = b.moss.map((c) => dusk(c, 0x3b2b70, 0.7));
  const wild = repaint(model, { stone, moss, shine }, [
    ...b.stone.map((c, i) => [c, stone[i]]),
    ...b.moss.map((c, i) => [c, moss[i]]),
    ...b.moss.map((c, i) => [glow(c, 1.5), moss[i]]),
    [b.joint, dusk(b.joint, 0x18152e, 0.6)],
    [b.shine, shine],
    [new T.Color(b.shine).multiplyScalar(0.42), glow(0xc93bff, 0.8)],
    [b.heart, glow(0xffd2fb, 1.8)],
    ...[0xb32fd6, 0x8a2fe0, 0xd63bc4, 0x7a35d8].map((c, i) => [
      glow(gems[i], 1.15),
      glow(c, 1.3),
    ]),
    [glow(0xbfd6ff, 1.12), glow(0xff9af0, 1.25)],
    [glow(0xdcc4ff, 1.12), glow(0xffb4f6, 1.25)],
  ]);
  fierce.set(kind, wild);
  return wild;
}
export function makeGolem(parent, kind, tint, wild) {
  const model = (wild ? fierceGolem : golemModel)(kind),
    rig = embody(parent, "Golem " + kind, model, tint);
  rig.bones = rig.body.skeleton.bones.map((bone, i) => ({
    bone,
    ...rig.model.joints[i],
    piece: loose.test(bone.name) && rig.model.pieces.get(bone.name),
    now: new T.Matrix4(),
  }));
  return rig;
}
// What comes apart when a golem crumbles.
const loose = /^(hips|torso|head|tree|(arm|elbow|leg|knee|foot)[RL])$/;

// Poses follow the goblins' numbers: rx swings the right arm forward when
// negative, rz out to the side. `ball` tucks everything in, `cover` grows
// the crystals and `core` bares the light behind them.
export const still = {
  lift: 0,
  roll: 0,
  squash: 0,
  shake: 0,
  tx: 0.06,
  ty: 0,
  tz: 0,
  hx: 0,
  hy: 0,
  hz: 0,
  rx: -0.1,
  ry: 0,
  rz: 0.16,
  re: -0.35,
  lx: -0.1,
  ly: 0,
  lz: 0.16,
  le: -0.35,
  hipR: -0.2,
  kneeR: 0.4,
  hipL: -0.2,
  kneeL: 0.4,
  splay: 0.08,
  brow: 0.1,
  arch: 0,
  lid: 0.12,
  eye: 1,
  mouth: 1,
  gx: 0,
  dizzy: 0,
  seam: 1,
  crack: 0,
  cover: 0,
  core: 0,
  ammo: 0,
  ball: 0,
  spin: 0,
};
export function mix(p, target, k) {
  if (!target || !k) return;
  for (const key in target) p[key] += (target[key] - p[key]) * k;
}
// Zero at both ends of the span and one in the middle of it.
export const bump = (t, from, to, edge = 0.2) => {
  const q = clamp((t - from) / (to - from), 0, 1);
  return smoothstep(q, 0, edge) * (1 - smoothstep(q, 1 - edge, 1));
};
const both = (x, z, e, y = 0) => ({
  rx: x,
  lx: x,
  rz: z,
  lz: z,
  re: e,
  le: e,
  ry: y,
  ly: y,
});
const legs = (hip, knee) => ({
  hipR: hip,
  kneeR: knee,
  hipL: hip,
  kneeL: knee,
});

const asleep = { lid: 1, seam: 0.9, brow: -0.2, mouth: 0.55, eye: 0.8 };
const angry = { brow: 1, arch: -0.25, lid: 0.12, eye: 1.08 };
const styles = {
  roller: {
    pile: { ...asleep, ball: 1, spin: 0.45, tx: 0, squash: 0.06 },
    ready: { ...both(-0.7, 0.75, -0.9), tx: 0.12 },
    windup: { ball: 1, tx: 0, brow: 1, lid: 0.3 },
    spent: { ...both(-0.1, 1, -0.2), mouth: 1.6 },
  },
  hurler: {
    pile: {
      ...asleep,
      ...legs(-2.05, 2.35),
      ...both(-0.75, 0.4, -1.05, 0.35),
      tx: 0.75,
      hx: 0.5,
      splay: 0.35,
    },
    ready: {
      ...both(-0.45, 0.3, -0.5),
      ...legs(-0.4, 0.75),
      tx: 0.3,
      hx: -0.25,
    },
    dig: {
      ...both(-1.42, -0.12, -0.1),
      ...legs(-0.95, 1.55),
      splay: 0.2,
      tx: 0.78,
      hx: -0.15,
      mouth: 0.8,
    },
    windup: {
      ...both(-2.85, -0.14, -0.3),
      ...legs(-0.15, 0.3),
      splay: 0.2,
      tx: -0.2,
      hx: 0.1,
      mouth: 2,
      ammo: 1,
    },
    strike: {
      ...both(-1.3, -0.05, -0.05),
      hipR: 0.4,
      kneeR: 0.4,
      hipL: -0.75,
      kneeL: 0.75,
      tx: 0.62,
      hx: -0.45,
      mouth: 2.1,
      ammo: 0,
    },
    spent: { ...both(-0.75, 0.05, -0.1), tx: 0.6, hx: -0.1 },
  },
  crystal: {
    pile: {
      ...asleep,
      ...legs(-2.05, 2.35),
      ...both(-0.7, 0.2, -1.3, 0.5),
      tx: 0.55,
      hx: 0.55,
      splay: 0.3,
    },
    ready: { ...both(-0.65, 0.35, -1.1), ...legs(-0.4, 0.8), tx: 0.16 },
    windup: {
      ...both(-2.75, 0.12, -0.4),
      ...legs(0, 0.1),
      splay: 0.14,
      tx: -0.24,
      hx: 0.12,
      mouth: 1.9,
    },
    strike: {
      ...both(-1.2, -0.1, -0.05),
      ...legs(-1.15, 1.9),
      splay: 0.3,
      tx: 0.9,
      hx: -0.6,
      mouth: 2,
    },
    spent: { mouth: 1.7 },
  },
  colossus: {
    pile: {
      ...asleep,
      ...legs(-2.05, 2.35),
      ...both(-0.75, 0.2, -0.8, 0.25),
      tx: 0.6,
      hx: 0.5,
      splay: 0.35,
    },
    ready: {
      ...both(-0.5, 0.25, -0.6),
      ...legs(-0.3, 0.55),
      tx: 0.2,
      hx: -0.15,
    },
    windup: {
      ...both(-2.8, 0.05, -0.35),
      ...legs(-0.02, 0.06),
      splay: 0.14,
      tx: -0.3,
      hx: 0.25,
      mouth: 2.2,
    },
    strike: {
      ...both(-1.55, -0.12, -0.05),
      ...legs(-0.95, 1.6),
      splay: 0.25,
      tx: 0.9,
      hx: -0.6,
      mouth: 2.1,
    },
    spent: { mouth: 1.6 },
  },
};
const turns = 6 * PI,
  coiled = -0.55;

// Some keep still as a heap of stones until somebody comes along.
export const sleeps = (seed) => ((seed % 3) + 3) % 3 !== 1;

function idle(p, g, seed, time) {
  const breath = sin(time * 1.6 + seed);
  p.brow = -0.65;
  p.arch = 0.25;
  p.tx += 0.02 * breath;
  p.squash -= 0.012 * breath;
  p.rz += 0.03 * breath;
  p.lz += 0.03 * breath;
  const clock = time / 5.2 + seed * 0.37,
    q = clock - whole(clock),
    k = bump(q, 0.14, 0.86, 0.18);
  const trick = (((whole(clock) + seed) % 3) + 3) % 3;
  if (trick === 0) {
    // Scratch, scattering a little grit.
    mix(p, { rx: -2.3, rz: 0.5, ry: -0.3, re: -1.5, hz: -0.22, lid: 0.6 }, k);
    p.re += k * 0.2 * sin(time * 13);
  } else if (trick === 1) {
    // Gaze about.
    const glance = clamp(sin(time * 1.3) * 1.8, -1, 1);
    p.hy += k * 0.6 * glance;
    p.gx += k * 0.4 * glance;
    p.arch += k * 0.6;
    p.lid -= k * 0.1;
  } else {
    // A slow stretch, then settle with a grunt.
    mix(p, { ...both(-1.5, 1.2, -0.5), tx: -0.2, hx: -0.3, mouth: 2 }, k);
    p.lid += k * 0.6;
    p.squash += 0.08 * bump(q, 0.84, 0.98, 0.4);
  }
}

function gait(p, g, walk) {
  const a = g.phase ?? 0,
    s = sin(a),
    c = cos(a);
  const small = g.kind === "roller",
    heavy = g.kind === "colossus" ? 1.25 : 1;
  const swing = small ? 0.8 : 0.5,
    bend = small ? 0.9 : 0.85;
  mix(
    p,
    {
      hipR: -swing * s - 0.12,
      kneeR: 0.24 + bend * max(0, c),
      hipL: swing * s - 0.12,
      kneeL: 0.24 + bend * max(0, -c),
    },
    walk,
  );
  // Drop onto each foot, then heave over it.
  const land = max(0, s * s - 0.55) / 0.45;
  p.squash += walk * 0.05 * heavy * land * land;
  p.lift += walk * 0.05 * (1 - s * s);
  p.roll += walk * (small ? 0.2 : 0.1) * c;
  p.tx += walk * (0.06 + 0.05 * heavy * land);
  p.hx -= walk * 0.05 * land;
  p.ty += walk * 0.14 * s;
  p.hy -= walk * 0.12 * s;
  p.rx += walk * 0.35 * s;
  p.lx -= walk * 0.35 * s;
}

// Fill `p` with a golem's pose and `rig` with what the dust needs to know.
export function pose(p, g, rig, dt, fresh) {
  const { kind, act } = g,
    t = g.t ?? 0,
    time = g.time ?? 0,
    { seed } = rig,
    style = styles[kind];
  Object.assign(p, still);
  const walk = clamp(g.walk ?? 0, 0, 1),
    calm = act === "idle" && !g.aggro;
  // Doze off slowly, and get up a little faster than that.
  if (calm) {
    const goal = sleeps(seed) && walk < 0.05 ? 1 : 0;
    rig.doze = fresh
      ? goal
      : clamp((rig.doze ?? 0) + (goal ? dt / 1.1 : -dt / 0.5), 0, 1);
  } else if (act === "alert") {
    if (fresh) rig.doze = sleeps(seed) ? 1 : 0;
  } else rig.doze = 0;

  const base =
    act === "retreat" || calm ? 0 : act === "alert" ? smoothstep(t, 0.6, 1) : 1;
  mix(p, style.ready, base);
  mix(p, angry, base);
  if (kind === "crystal") {
    p.cover = g.shieldUp ? 1 : 0;
    p.core = g.shieldUp ? 0 : 1;
  }

  if (act === "idle" || act === "chase" || act === "retreat") {
    if (act === "retreat") {
      mix(p, { brow: -0.8, arch: 0.5, lid: 0.3 }, 1);
      p.tx += 0.08;
    }
    if (calm) idle(p, g, seed, time);
    else p.squash += 0.018 * (1 - walk) * sin(time * 4 + seed);
    gait(p, g, walk);
    const k = smoothstep(rig.doze, 0, 1);
    mix(p, style.pile, k);
    p.squash += k * 0.02 * sin(time * 1.2 + seed);
  } else if (act === "alert") {
    const k = bump(t, 0.2, 1, 0.3);
    mix(
      p,
      {
        ...both(-0.9, 1.05, -0.7),
        tx: -0.2,
        hx: -0.1,
        brow: -0.4,
        arch: 1,
        lid: -0.1,
        mouth: 2.1,
      },
      k,
    );
    const asleepStill = rig.doze * (1 - smoothstep(t, 0.12, 0.55));
    mix(p, style.pile, asleepStill);
    p.eye += 0.45 * bump(t, 0.18, 0.95, 0.25);
    p.seam += 0.02 * bump(t, 0.1, 0.9, 0.3);
    p.shake = (1 - smoothstep(t, 0.3, 0.75)) * sin(t * 70);
    p.squash += 0.1 * bump(t, 0.75, 1, 0.4);
  } else if (act === "windup") {
    // Everything trembles, then freezes just before the blow.
    const quiver = smoothstep(t, 0.15, 0.5) * (1 - smoothstep(t, 0.84, 0.92));
    if (kind === "roller") {
      mix(p, style.windup, smoothstep(t, 0, 0.2));
      const u = clamp(t / 0.8, 0, 1);
      p.spin = turns * u * u * (2 - u) + coiled * smoothstep(t, 0.8, 0.93);
      p.shake = quiver * sin(t * 95);
      p.squash += 0.1 * smoothstep(t, 0.8, 0.93) - 0.05 * quiver;
    } else if (kind === "hurler") {
      const down = smoothstep(t, 0, 0.26),
        heave = smoothstep(t, 0.44, 0.78);
      mix(p, style.dig, down);
      const tug = bump(t, 0.24, 0.5, 0.3);
      p.shake = tug * sin(t * 90);
      p.tx -= tug * 0.12 * sin(t * 45) ** 2;
      mix(p, style.windup, heave);
      p.ammo = smoothstep(t, 0.2, 0.36);
      p.tz += 0.05 * heave * quiver * sin(t * 38);
      p.squash += 0.08 * bump(t, 0.7, 0.92, 0.45);
    } else {
      const k = smoothstep(t, 0, 0.78);
      p.squash += 0.09 * bump(t, 0.02, 0.4, 0.4) - 0.05 * k;
      mix(p, style.windup, k);
      p.tz += 0.03 * quiver * sin(t * 62);
      p.shake = 0.5 * quiver * sin(t * 80);
      p.seam += 0.015 * k;
      p.eye += 0.2 * k;
    }
  } else if (act === "strike") {
    if (kind === "roller") {
      mix(p, style.windup, 1);
      p.spin = lerp(coiled, turns, t);
      p.lift = 0.16 * abs(sin(t * 3 * PI)) * (1 - t * 0.6);
      p.squash = -0.06;
    } else {
      mix(p, style.windup, 1);
      // The blow has already landed as this begins, so waste no time.
      const k = 1 - (1 - clamp(t / 0.34, 0, 1)) ** 2;
      mix(p, style.strike, k);
      p.ammo = 0;
      p.squash += (kind === "hurler" ? 0.05 : 0.13) * bump(t, 0.2, 0.8, 0.4);
    }
  } else if (act === "recover") {
    const tired = bump(t, 0, 0.98, 0.22);
    if (kind === "roller") {
      const open = smoothstep(t, 0.02, 0.32),
        giddy = 1 - smoothstep(t, 0.72, 1);
      mix(p, style.spent, giddy);
      mix(p, style.windup, 1 - open);
      p.dizzy = giddy;
      p.tz += 0.26 * giddy * open * sin(t * 17);
      p.tx += 0.18 * giddy * open * cos(t * 17);
      p.roll += 0.14 * giddy * open * sin(t * 17 - 0.8);
    } else {
      const back =
        kind === "hurler" ? smoothstep(t, 0.3, 1) : smoothstep(t, 0.68, 1);
      mix(p, style.windup, 1 - back);
      mix(p, style.strike, 1 - back);
      p.ammo = 0;
      mix(p, style.spent, tired);
      p.squash += tired * 0.025 * sin(t * 18);
      if (kind !== "hurler") {
        // Heave at fists that will not budge.
        const tug = max(0, sin(t * 21)) * bump(t, 0.12, 0.7, 0.15);
        p.hipR += tug * 0.2;
        p.hipL += tug * 0.2;
        p.kneeR -= tug * 0.35;
        p.kneeL -= tug * 0.35;
        p.shake = tug * 0.7 * sin(t * 90);
      }
    }
    mix(p, { brow: -0.7, arch: 0.2, lid: 0.35 }, tired);
  } else if (act === "hurt") {
    const k = smoothstep(t, 0, 0.1) * (1 - smoothstep(t, 0.4, 1));
    mix(
      p,
      {
        ...both(-0.8, 1.05, -0.5),
        tx: -0.42,
        hx: -0.25,
        brow: -1,
        arch: 0.4,
        lid: 0.9,
        mouth: 2.2,
      },
      k * (kind === "colossus" ? 0.7 : 1),
    );
    p.squash += 0.2 * k;
    p.shake = k * sin(t * 40);
  } else if (act === "stunned") {
    const k = smoothstep(t, 0, 0.08) * (1 - smoothstep(t, 0.92, 1)),
      a = t * 12;
    mix(
      p,
      {
        ...both(0.05, 0.22, -0.1),
        ...legs(-0.35, 0.7),
        splay: 0.2,
        tx: 0.14,
        brow: -0.9,
        arch: 0.7,
        lid: 0,
        mouth: 1.8,
        dizzy: 1,
      },
      k,
    );
    p.tz += k * 0.15 * sin(a);
    p.tx += k * 0.1 * cos(a);
    p.hz += k * 0.24 * sin(a - 0.7);
    p.hx += k * 0.15 * cos(a - 0.7);
    p.rx += k * 0.2 * cos(a);
    p.lx -= k * 0.2 * cos(a);
    p.roll += k * 0.06 * sin(a);
    p.seam -= k * 0.08 * (0.5 + 0.5 * sin(t * 50));
    p.dizzy = k;
  } else if (act === "fall") {
    const k = smoothstep(t, 0, 0.14);
    mix(
      p,
      {
        ...both(-1.4, 0.9, -0.4),
        tx: -0.15,
        brow: -1,
        arch: 0.8,
        lid: 0,
        mouth: 2.2,
        dizzy: 1,
      },
      k,
    );
    p.shake = k * (1 - smoothstep(t, 0.15, 0.25)) * sin(t * 80);
    if (kind === "crystal") p.cover = 0;
  }
  const sore = act === "fall" ? 1 - smoothstep(t, 0.3, 0.6) : 0;
  p.crack = max(
    sore,
    clamp(g.flash ?? 0, 0, 1),
    act === "hurt" ? 1 - smoothstep(t, 0.5, 1) : 0,
    act === "stunned" ? 0.96 * bump(t, 0, 1, 0.08) : 0,
  );

  p.tx -= clamp(g.lean ?? 0, -1, 1) * (kind === "colossus" ? 0.2 : 0.36);
  const look = clamp(g.look ?? 0, -1, 1) * (1 - p.ball);
  p.hy += look;
  p.gx += clamp(look * 0.4, -0.3, 0.3);
  if (p.lid < 0.8 && !p.dizzy && act !== "windup")
    p.lid = max(p.lid, bump((time * 0.23 + seed * 0.29) % 1, 0, 0.05, 0.4));
}

const tiny = 0.001;
export function apply(p, g, rig, floor, shrink) {
  const { joints: j, model, hero, material, kind } = rig,
    { build: b, legs: tall } = model,
    [thigh, shin] = b.leg,
    t = g.t ?? 0,
    time = g.time ?? 0;
  for (const { bone, at } of rig.bones) {
    bone.position.fromArray(at);
    bone.rotation.set(0, 0, 0);
    bone.scale.setScalar(1);
  }
  const round = kind === "roller";
  const reach = (hip, knee) => thigh * cos(hip) + shin * cos(hip + knee);
  // Bend the knees and the hips follow, so a foot is always planted.
  const sink =
    thigh + shin - max(reach(p.hipR, p.kneeR), reach(p.hipL, p.kneeL));
  const low = tall - sink + p.lift * tall * 1.4;
  j.hips.position.y = low;
  j.hips.position.x = p.shake * b.hand * 0.1;
  j.hips.rotation.z = p.roll * 0.5;
  j.torso.rotation.order = j.head?.rotation.order ?? "YXZ";
  j.torso.rotation.set(p.tx + p.spin, p.ty, p.tz + p.roll * 0.5, "YXZ");
  if (round) {
    j.torso.rotation.y += p.hy;
    j.torso.rotation.x += p.hx * 0.5;
    j.torso.rotation.z += p.hz * 0.6;
    j.hips.position.y = lerp(low, b.ball - b.at[1] + p.lift, p.ball);
  } else j.head.rotation.set(p.hx, p.hy, p.hz, "YXZ");
  for (const s of [-1, 1]) {
    const r = s < 0,
      n = r ? "R" : "L";
    const hip = r ? p.hipR : p.hipL,
      knee = r ? p.kneeR : p.kneeL;
    j["leg" + n].rotation.set(hip, 0, s * p.splay);
    j["knee" + n].rotation.x = knee;
    j["foot" + n].rotation.set(-(hip + knee), s * 0.22, -s * p.splay);
    const arm = j["arm" + n];
    arm.rotation.set(
      r ? p.rx : p.lx,
      s * (r ? p.ry : p.ly),
      s * (r ? p.rz : p.lz),
    );
    j["elbow" + n].rotation.x = r ? p.re : p.le;
    if (p.ball) {
      const small = max(tiny, 1 - p.ball),
        leg = j["leg" + n];
      arm.scale.setScalar(small);
      arm.position.multiplyScalar(1 - 0.5 * p.ball);
      leg.scale.setScalar(small);
      leg.position.y += b.at[1] * p.ball;
    }
    const open = max(tiny, 1 - p.dizzy),
      eye = j["eye" + n];
    eye.scale.set(p.eye * open, p.eye * open * max(tiny, 1 - p.lid), open);
    j["pupil" + n].position.x += p.gx * b.eye;
    const swirl = j["dizzy" + n];
    swirl.rotation.z = p.dizzy ? -s * t * 15 : 0;
    swirl.scale.setScalar(max(tiny, p.dizzy));
    const frown = j["brow" + n];
    frown.position.y += p.arch * b.eye * 0.35;
    frown.rotation.z = s * p.brow * 0.36;
  }
  j.mouth.scale.set(1 - 0.1 * max(0, p.mouth - 1), max(0.2, p.mouth), 1);
  j.seam.scale.setScalar(max(tiny, p.seam + 0.004 * sin(time * 3)));
  // Rises out of the stone as it splits.
  j.crack.scale.setScalar(p.crack < 0.02 ? tiny : 0.92 + 0.08 * p.crack);
  if (j.tree) {
    j.tree.rotation.set(
      -p.tx * 0.5 + 0.05 * sin(time * 1.7),
      0,
      -(p.tz + p.roll) * 0.9 + 0.06 * sin(time * 2.3) + p.shake * 0.15,
    );
    if (round) j.tree.scale.setScalar(max(tiny, 1 - p.ball));
  }
  if (kind === "crystal") {
    const grown = 0.3 + 0.7 * p.cover;
    for (const n of "FBHRL") j["shard" + n].scale.setScalar(grown);
    j.shardF.scale.setScalar(max(tiny, p.cover));
    j.core.scale.setScalar(max(tiny, p.core * (1 + 0.07 * sin(time * 6))));
  } else if (kind === "hurler") {
    // Clasped between both fists.
    j.armR.updateMatrix();
    j.elbowR.updateMatrix();
    j.ammo.position
      .set(0, -b.arm[1] - b.hand * 1.1, 0.05)
      .applyMatrix4(j.elbowR.matrix)
      .applyMatrix4(j.armR.matrix);
    j.ammo.position.x = 0;
    j.ammo.scale.setScalar(max(tiny, p.ammo));
  }
  if (g.act === "fall") crumble(rig, t);

  hero.position.set(g.x, floor + max(0, g.y ?? 0), g.z);
  hero.rotation.set(0, g.yaw ?? 0, 0);
  const size = max(tiny, b.size * shrink),
    wide = 1 + p.squash * 0.55;
  hero.scale.set(size * wide, size * (1 - p.squash), size * wide);
  material.emissiveIntensity = 0.52 * clamp(g.flash ?? 0, 0, 1);
}

const start = new T.Vector3(),
  centre = new T.Vector3(),
  size = new T.Vector3(),
  spot = new T.Vector3(),
  axis = new T.Vector3(),
  turn = new T.Quaternion(),
  held = new T.Quaternion(),
  posed = new T.Matrix4(),
  upright = new Map();
// Every stone drops, bounces and rolls away on its own.
function crumble(rig, t) {
  const { crown } = rig.model,
    fade = max(tiny, 1 - smoothstep(t, 0.62, 0.97));
  upright.clear();
  rig.bones.forEach((o, i) => {
    const { bone, parent, piece: chunk } = o;
    bone.updateMatrix();
    const whole = (
      parent < 0 ? posed.identity() : posed.copy(upright.get(parent))
    )
      .multiply(bone.matrix)
      .clone();
    upright.set(i, whole);
    if (!chunk) {
      if (parent < 0) o.now.copy(bone.matrix);
      else o.now.multiplyMatrices(rig.bones[parent].now, bone.matrix);
      return;
    }
    whole.decompose(spot, held, size);
    start.copy(chunk.middle).applyMatrix4(whole);
    const r = chunk.radius,
      rest = min(start.y, r * 0.85);
    const wait = 0.13 + 0.09 * (1 - start.y / crown) * (i % 2),
      time = 0.16 + 0.2 * clamp(start.y / crown, 0, 1);
    const q = max(0, t - wait) / time;
    const hop = clamp((q - 1) / 0.7, 0, 1);
    const height =
      lerp(start.y, rest, min(1, q * q)) +
      0.25 * (start.y - rest) * 4 * hop * (1 - hop) * 0.6;
    const a = Math.atan2(start.x, start.z) + (((i * 0.37) % 1) - 0.5) * 1.6,
      far =
        0.24 *
        crown *
        (0.4 + ((i * 0.61) % 1)) *
        (1 - (1 - min(1, q / 2)) ** 2);
    centre.set(start.x + sin(a) * far, height, start.z + cos(a) * far);
    axis.set(cos(a), 0.3 * sin(i * 2.1), -sin(a)).normalize();
    turn.setFromAxisAngle(axis, min(2, q) * (0.5 + ((i * 0.43) % 1)));
    held.premultiply(turn);
    size.multiplyScalar(fade);
    spot.copy(chunk.middle).multiply(size).applyQuaternion(held);
    o.now.compose(centre.sub(spot), held, size);
    if (parent < 0) posed.copy(o.now);
    else posed.copy(rig.bones[parent].now).invert().multiply(o.now);
    posed.decompose(bone.position, bone.quaternion, bone.scale);
  });
}
