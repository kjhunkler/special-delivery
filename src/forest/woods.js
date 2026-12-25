import { clearOfMouths, mouthWalls } from "../caves/sites.js";
import { bounds, camps, havens, trails } from "./trails.js";

// Everything solid among the trees. The same numbers place the scenery,
// stop walkers and the cart, and block a goblin's view of the courier.
// Round obstacles have r. Slabs have half sizes w and d and may be turned.
const round = (kind, x, z, r, more) => ({ kind, x, z, r, ...more });
const slab = (kind, x, z, w, d, yaw = 0, more) => ({
  kind,
  x,
  z,
  w,
  d,
  yaw,
  sin: Math.sin(yaw),
  cos: Math.cos(yaw),
  ...more,
});
const sides = [-1, 1];
// Thin or low things nobody hides behind.
const thin = { thin: true };

export const hut = slab("hut", -83.5, -28.9, 1.9, 1.9, Math.PI / 2);
export const cottage = round("cottage", -86.4, 29.05, 1.9);
export const lodge = slab("lodge", -48.4, 8.3, 1.3, 1.5, -2.4);
export const stump = round("stump", -80, -14, 1.7);

// Props around the rim of a camp, turned to face the middle of it.
function rim(kind, camp, degrees, size, more) {
  const a = (degrees * Math.PI) / 180,
    { x, z, r } = camps[camp];
  const depth = size.d ?? size.r;
  const reach = r + 0.3 + depth;
  const px = x + reach * Math.cos(a),
    pz = z + reach * Math.sin(a);
  const yaw = Math.atan2(x - px, z - pz);
  return size.r
    ? round(kind, px, pz, size.r, { yaw, camp, ...more })
    : slab(kind, px, pz, size.w, size.d, yaw, { camp, ...more });
}
const tent = { w: 1.15, d: 1.25 },
  den = { w: 2.7, d: 2.5 },
  blaze = { r: 0.5 },
  pole = { r: 0.3 },
  heap = { r: 0.65 };
export const tents = [
  [0, 172],
  [0, 305],
  [1, 188],
  [1, 55],
  // Keep the western opening of the central camp clear for the road.
  [2, 56],
  [2, 304],
  [3, 104],
  [3, 262],
  [4, 258],
  [4, 98],
].map(([camp, a]) => rim("tent", camp, a, tent));
export const dens = [3, 4].map((camp) => rim("den", camp, 180, den));
const goblinFires = [
  [0, 342],
  [1, 18],
  [2, 90],
  [3, 140],
  [4, 222],
].map(([camp, a]) => rim("fire", camp, a, blaze, thin));
export const totems = [
  [0, 98],
  [0, 32],
  [1, 262],
  [1, 328],
  [2, 32],
  [2, 328],
  [3, 20],
  [4, 357],
].map(([camp, a]) => rim("totem", camp, a, pole, thin));
export const loot = [
  [0, 282],
  [1, 78],
  [2, 270],
  [3, 82],
  [3, 218],
  [4, 78],
  [4, 145],
].map(([camp, a]) => rim("loot", camp, a, heap, thin));

export const fires = [round("fire", -47.8, 4.9, 0.5, thin), ...goblinFires];

const lamp = (x, z) => round("lamp", x, z, 0.16, thin);
export const lamps = [
  ...sides.flatMap((s) => [
    lamp(-46.9, s * 3.3),
    lamp(-55.7, s * 11.6),
    lamp(-50.3, s * 14.6),
    lamp(-55.7, s * 17.4),
    lamp(-50.3, s * 21),
    lamp(-50.2, s * 29.7),
    lamp(-60, s * 24.3),
    lamp(-66.4, s * 29.7),
  ]),
  lamp(-48, -6.2),
  lamp(-69, -24.5),
  lamp(-72.7, 29.7),
  lamp(-75.3, -21.8),
  lamp(-79, 21.5),
];
// Picture signs, facing whoever is about to take that trail.
const sign = (picture, x, z, dx, dz) =>
  round("sign", x, z, 0.15, { picture, yaw: Math.atan2(-dx, -dz), ...thin });
export const signs = [
  ...sides.flatMap((s) => [
    sign("goblin", -57.9, s * 6, -6, s * 13),
    sign("lantern", -55.7, s * 7.6, 0, s),
    sign("lantern", -55.7, s * 24.2, -1, s),
  ]),
  sign("goblin", -65.6, -2.9, -1, 0),
  sign("goblin", -82.9, -21, -17, 10),
  sign("goblin", -83.7, 19.9, -13, -12),
  sign("goblin", -70.3, -23.7, 13, 14),
  sign("goblin", -76.5, 20.3, 16, -14),
];

// Mossy walls and standing stones in the two hollows between the camps.
export const ruins = [
  slab("wall", -79, 11.2, 2.4, 0.35, 0, { top: 2.5 }),
  slab("wall", -81.05, 13.3, 0.35, 2.1, 0, { top: 2 }),
  round("pillar", -76.4, 14.8, 0.45, { top: 2.7 }),
  round("pillar", -78.8, 16.9, 0.45, { top: 1.5 }),
  round("stone", -76.5, -12.4, 0.5, { top: 1.9 }),
  round("stone", -83.5, -14.7, 0.5, { top: 1.6 }),
  round("stone", -83.6, -17.6, 0.5, { top: 2.2 }),
  round("stone", -75.1, -16.1, 0.5, { top: 1.4 }),
];

// Fallen trunks can be jumped, like the rail on the farm.
const log = (x, z, yaw, w = 1.9) =>
  slab("log", x, z, w, 0.32, yaw, { low: true });
export const logs = [
  log(-66.6, -21.6, -0.82),
  log(-83.8, -10.2, -0.88),
  log(-83.2, 10, 0.86, 1.6),
  log(-47.9, -22, 1.4),
  log(-47.9, 23, 1.7),
];

export const bushes = [
  round("bush", -75.4, 30.2, 0.55, thin),
  round("bush", -83.6, 31.9, 0.55, thin),
];
export const block = round("block", -73.5, -30.6, 0.36, thin);
export const logpile = slab("logpile", -70.4, -30.3, 1.3, 0.5, 0);
export const target = round("target", -48.3, -8.6, 0.5, thin);

const placed = [
  hut,
  cottage,
  lodge,
  stump,
  ...tents,
  ...dens,
  ...fires,
  ...totems,
  ...loot,
  ...lamps,
  ...signs,
  ...ruins,
  ...logs,
  ...bushes,
  block,
  logpile,
  target,
  // The way down to the deep roads, a cave under giant roots.
  ...mouthWalls("forest"),
];

const { min, max, abs, hypot } = Math;
const clamp = (v, a, b) => max(a, min(b, v));

export function fromTrail({ x1, z1, x2, z2 }, x, z) {
  const dx = x2 - x1,
    dz = z2 - z1;
  const t = clamp(((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz), 0, 1);
  return hypot(x - x1 - t * dx, z - z1 - t * dz);
}
// From a point to the face of an obstacle.
function away(o, x, z) {
  const dx = x - o.x,
    dz = z - o.z;
  if (o.r) return hypot(dx, dz) - o.r;
  const u = abs(dx * o.cos - dz * o.sin) - o.w,
    v = abs(dx * o.sin + dz * o.cos) - o.d;
  return hypot(max(u, 0), max(v, 0));
}

// Walkers always fit between two trunks, so nobody can be wedged.
const gap = 0.93;
export function openGround(x, z, r, spare = gap) {
  return (
    trails.every((t) => fromTrail(t, x, z) > t.half + r + 0.45) &&
    camps.every((c) => hypot(x - c.x, z - c.z) > c.r + r + 0.35) &&
    havens.every((c) => hypot(x - c.x, z - c.z) > c.r + r + 0.3) &&
    clearOfMouths(x, z, r) &&
    placed.every((o) => away(o, x, z) > r + spare)
  );
}

// Biggest first, spread evenly over whatever ground is left.
export const trees = [],
  boulders = [];
function grow(kind, count, smallest, range, list, seed) {
  for (let i = 1; count && i < 20000; i++) {
    const r = smallest + range * ((i * 0.569) % 1);
    const x = -103 + ((seed + i * 0.7548777) % 1) * 56,
      z = -31 + ((seed * 3 + i * 0.5698403) % 1) * 62;
    if (
      (x < -82 && abs(z) < r + 2.8) ||
      x - r < bounds.west + 1 ||
      x + r > -47 ||
      abs(z) + r > bounds.south - 1 ||
      !openGround(x, z, r)
    )
      continue;
    const o = round(kind, x, z, r, { yaw: i * 2.4 });
    list.push(o);
    placed.push(o);
    count--;
  }
}
// Two pairs of colossal trees frame the way in and the road to the camps.
for (const [x, z] of [
  [-47.9, 13.2],
  [-48.4, -13],
  [-69.6, 4.2],
  [-69.6, -4.2],
]) {
  const o = round("giant", x, z, 1.25, { yaw: x + z });
  trees.push(o);
  placed.push(o);
}
grow("giant", 48, 0.62, 0.3, trees, 0.31);
grow("boulder", 13, 0.6, 0.5, boulders, 0.77);
grow("pine", 115, 0.3, 0.12, trees, 0.13);
grow("birch", 60, 0.2, 0.07, trees, 0.59);

// A grid of 4 unit squares, each listing everything within pad of it. One
// lookup is enough for any radius up to pad.
const cell = 4,
  pad = 1.35,
  columns = 20,
  west = -116,
  north = -40;
const grid = Array.from({ length: columns * columns }, () => []);
const square = (x, z) => {
  const i = Math.floor((x - west) / cell),
    j = Math.floor((z - north) / cell);
  return i >= 0 && j >= 0 && i < columns && j < columns ? i + columns * j : -1;
};
for (const o of placed) {
  const reach = o.r ?? hypot(o.w, o.d);
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < columns; j++) {
      const x = west + (i + 0.5) * cell,
        z = north + (j + 0.5) * cell;
      const far = cell / 2 + reach + pad;
      if (abs(x - o.x) < far && abs(z - o.z) < far)
        grid[i + columns * j].push(o);
    }
}
export const obstacles = () => placed;

function fence(p, radius) {
  p.x = max(p.x, bounds.west + radius);
  p.z = clamp(p.z, bounds.north + radius, bounds.south - radius);
}

function push(o, p, radius) {
  const x = p.x - o.x,
    z = p.z - o.z;
  if (o.r) {
    const reach = o.r + radius,
      d2 = x * x + z * z;
    if (d2 >= reach * reach) return false;
    const d = Math.sqrt(d2);
    p.x = o.x + (d ? (x * reach) / d : reach);
    p.z = o.z + (d ? (z * reach) / d : 0);
    return true;
  }
  const u = x * o.cos - z * o.sin,
    v = x * o.sin + z * o.cos;
  let du = u - clamp(u, -o.w, o.w),
    dv = v - clamp(v, -o.d, o.d);
  const d2 = du * du + dv * dv;
  if (d2 >= radius * radius) return false;
  if (d2) {
    const k = radius / Math.sqrt(d2) - 1;
    du *= k;
    dv *= k;
  } else if (o.w - abs(u) < o.d - abs(v)) {
    // A landing on a log, or an old save inside a building.
    du = (u < 0 ? -1 : 1) * (o.w + radius) - u;
    dv = 0;
  } else {
    du = 0;
    dv = (v < 0 ? -1 : 1) * (o.d + radius) - v;
  }
  p.x += du * o.cos + dv * o.sin;
  p.z += dv * o.cos - du * o.sin;
  return true;
}

export function clearForest(p, radius = 0.4) {
  if (p.x >= bounds.east) return;
  // The castle wall and gate handle the east boundary.
  fence(p, radius);
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const o of grid[square(p.x, p.z)] ?? [])
      if (!(o.low && p.y > 0.8) && push(o, p, radius)) moved = true;
    if (!moved) return;
    fence(p, radius);
  }
}

function crosses(o, x, z, dx, dz) {
  if (o.r) {
    const t = clamp(
      ((o.x - x) * dx + (o.z - z) * dz) / (dx * dx + dz * dz || 1),
      0,
      1,
    );
    return hypot(x + t * dx - o.x, z + t * dz - o.z) < o.r;
  }
  let enter = 0,
    exit = 1;
  const a = x - o.x,
    b = z - o.z;
  for (const [from, step, half] of [
    [a * o.cos - b * o.sin, dx * o.cos - dz * o.sin, o.w],
    [a * o.sin + b * o.cos, dx * o.sin + dz * o.cos, o.d],
  ]) {
    if (abs(step) < 1e-9) {
      if (abs(from) > half) return false;
      continue;
    }
    const s = (-half - from) / step,
      t = (half - from) / step;
    enter = max(enter, min(s, t));
    exit = min(exit, max(s, t));
  }
  return enter <= exit;
}

// Is there a trunk, boulder, building or ruin between two points? Logs,
// posts and fires don't count.
export function blocked(x1, z1, x2, z2) {
  const dx = x2 - x1,
    dz = z2 - z1;
  // Steps shorter than twice the padding can't skip over an obstacle.
  const n = Math.ceil(hypot(dx, dz) / 2.4);
  let last = -1;
  for (let i = 0; i <= n; i++) {
    const t = n ? i / n : 0;
    const at = square(x1 + dx * t, z1 + dz * t);
    if (at === last || at < 0) continue;
    last = at;
    for (const o of grid[at])
      if (!o.low && !o.thin && crosses(o, x1, z1, dx, dz)) return true;
  }
  return false;
}
