import { clearOfMouths, mouthWalls } from "../caves/sites.js";
import { bounds, camps, havens, paths } from "./trails.js";

// Everything solid in the mountains. The same numbers place the scenery,
// stop walkers and the cart, and block a golem's view of the courier.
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
const { PI: pi, min, max, abs, hypot } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const sides = [-1, 1];
// Thin or low things nobody hides behind.
const thin = { thin: true };

export function fromPath({ x1, z1, x2, z2 }, x, z) {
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

const placed = [];
const add = (...list) => {
  placed.push(...list);
  return list.length > 1 ? list : list[0];
};
// Walkers always fit between two rocks, so nobody can be wedged.
const gap = 0.95;
const open = (x, z, r) =>
  paths.every((t) => fromPath(t, x, z) > t.half + r + 0.45) &&
  camps.every((c) => hypot(x - c.x, z - c.z) > c.r + r + 0.25) &&
  havens.every((c) => hypot(x - c.x, z - c.z) > c.r + r - 0.45) &&
  clearOfMouths(x, z, r);
const roomy = (x, z, r) =>
  open(x, z, r) && placed.every((o) => away(o, x, z) > r + gap);

// The guide's camp beside the gate.
export const tent = add(slab("tent", 6.1, 48.2, 1.25, 1.3, -0.72));
export const telescope = add(round("telescope", 5.7, 55.8, 0.35, thin));
export const flag = add(round("flag", -6.4, 46.9, 0.22, thin));
export const campfire = add(round("fire", -5.1, 48.8, 0.5, thin));
export const packs = add(round("packs", -5.6, 56.9, 0.5, thin));

// The mine, with its rails running out to an ore cart.
export const mine = add(slab("mine", -28.6, 87, 2.4, 1.9, pi, { top: 4.6 }));
export const tub = add(slab("tub", -28.7, 84.25, 0.5, 0.6, 0, thin));
// The way down to the deep roads.
add(...mouthWalls("peaks"));
export const chalet = add(
  slab("chalet", 28.4, 91.4, 2.1, 1.75, pi, { top: 4.6 }),
);
export const cheeses = add(round("cheeses", 31.2, 87.6, 0.5, thin));
export const pool = add(round("pool", 31.9, 69.1, 1.5, thin));

// Two sleeping stone giants flank the stairway to the crystal camp. The
// biggest one of all snores at the far end of the land.
export const sleepers = add(
  round("sleeper", -5.7, 71.1, 1.75, { yaw: pi - 0.28, top: 4.4 }),
  round("sleeper", 5.7, 70.6, 1.75, { yaw: pi + 0.28, top: 4.4 }),
  round("sleeper", 0, 100, 2.6, { yaw: pi, top: 6.5 }),
);

// Caves behind the camps of the two colossal golems.
export const caves = [
  [3, 158],
  [4, 22],
].map(([camp, degrees]) => {
  const a = (degrees * pi) / 180,
    c = camps[camp],
    reach = c.r + 2.2;
  const x = c.x + reach * Math.cos(a),
    z = c.z + reach * Math.sin(a);
  return add(
    slab("cave", x, z, 2.3, 1.7, Math.atan2(c.x - x, c.z - z), { top: 4.2 }),
  );
});

// Picture signs beside a path, facing whoever is about to take it.
function sign(picture, index, t, side, back = false) {
  const p = paths[index],
    length = hypot(p.x2 - p.x1, p.z2 - p.z1);
  const dx = (p.x2 - p.x1) / length,
    dz = (p.z2 - p.z1) / length,
    off = side * (p.half + 0.62);
  const x = p.x1 + dx * length * t + dz * off,
    z = p.z1 + dz * length * t - dx * off;
  const s = back ? 1 : -1;
  return add(
    round("sign", x, z, 0.15, {
      picture,
      yaw: Math.atan2(s * dx, s * dz),
      ...thin,
    }),
  );
}
export const signs = [
  sign("lantern", 3, 0.29, 1),
  sign("lantern", 4, 0.29, -1),
  sign("lantern", 5, 0.1, 1),
  sign("lantern", 6, 0.09, -1),
  sign("golem", 1, 0.42, 1),
  sign("golem", 2, 0.42, -1),
  sign("golem", 0, 0.62, -1),
  sign("golem", 7, 0.62, 1, true),
  sign("golem", 8, 0.62, 1, true),
  sign("golem", 11, 0.42, -1),
  sign("golem", 12, 0.42, 1),
];

// Stone cairns with a lantern on top mark the way round the outside.
export const cairns = [];
for (const [index, spots] of [
  [3, [0.36, 0.55, 0.78]],
  [4, [0.36, 0.55, 0.78]],
  [5, [0, 0.2, 0.4, 0.6, 0.78]],
  [6, [0, 0.2, 0.4, 0.6, 0.8]],
])
  spots.forEach((t, i) => {
    const p = paths[index],
      dx = p.x2 - p.x1,
      dz = p.z2 - p.z1,
      off = ((i % 2 ? 1 : -1) * (p.half + 0.8)) / hypot(dx, dz);
    for (const s of index < 5 ? [1] : sides) {
      const x = p.x1 + dx * t + dz * off * s,
        z = p.z1 + dz * t - dx * off * s;
      if ((s > 0 || i % 2 === 0) && open(x, z, 0.3))
        cairns.push(add(round("cairn", x, z, 0.3, thin)));
    }
  });
for (const [x, z] of [
  [-3.6, 46.5],
  [3.4, 46.5],
  [-31.6, 81.6],
  [-22, 82.4],
  [31.6, 82.2],
  [19.8, 79.3],
])
  if (open(x, z, 0.3)) cairns.push(add(round("cairn", x, z, 0.3, thin)));
// Crystals cluster round the mine, the crystal camp and the caves.
const cyan = 0x54e0ff,
  rose = 0xff7ad9,
  amber = 0xffc04a;
export const crystals = [];
for (const [x, z, r, c] of [
  [-31.4, 84.4, 0.45, cyan],
  [-24.6, 87.4, 0.5, rose],
  [-7.2, 86.2, 0.5, cyan],
  [8.6, 85.4, 0.5, rose],
  [-9.7, 78.6, 0.5, cyan],
  [9.8, 79.6, 0.55, cyan],
  [-20, 101.8, 0.5, amber],
  [18.6, 102.6, 0.5, cyan],
  [4.6, 101.2, 0.5, rose],
  [-4.4, 101.4, 0.45, cyan],
  [-21.6, 66.8, 0.45, amber],
  [21.8, 65.6, 0.45, rose],
  [31.2, 72.6, 0.45, cyan],
])
  if (roomy(x, z, r))
    crystals.push(add(round("crystal", x, z, r, { yaw: x * 3, c, ...thin })));

// Old rune stones in a ring around every camp, except across the paths.
export const runes = [];
camps.forEach(({ x, z, r }, camp) => {
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.3 * camp) * 2 * pi) / n,
      reach = r + 0.78;
    const px = x + reach * Math.cos(a),
      pz = z + reach * Math.sin(a);
    if (roomy(px, pz, 0.42) && pz < bounds.south - 1.5)
      runes.push(
        add(
          round("rune", px, pz, 0.42, {
            yaw: Math.atan2(x - px, z - pz),
            size: 0.85 + 0.3 * Math.abs(Math.sin(i * 2.3 + camp)),
          }),
        ),
      );
  }
});

// Low ledges can be jumped, like the rail on the farm.
const ledge = (x, z, yaw, w = 1.6) =>
  add(slab("ledge", x, z, w, 0.32, yaw, { low: true }));
export const ledges = [
  ledge(-17.4, 77, 0.75),
  ledge(20.4, 59.8, -0.3),
  ledge(-20.6, 59.4, 0.3),
  ledge(9.6, 74.4, 0.5, 1.2),
  ledge(-3.9, 90.6, 0.1, 1.3),
];

// Goats doze and nibble near the chalet, out of the way of the path.
export const goats = [
  [24, 91.6, 0.5],
  [31.4, 78.9, -1.9],
  [31.2, 95.8, 2.6],
].map(([x, z, yaw]) => add(round("goat", x, z, 0.45, { yaw, ...thin })));

// Biggest first, spread evenly over whatever ground is left.
export const bluffs = [],
  pillars = [],
  boulders = [],
  pines = [],
  stones = [];
function strew(kind, count, smallest, range, list, seed, more) {
  for (let i = 1; count && i < 9000; i++) {
    const r = smallest + range * ((i * 0.569) % 1);
    const x = bounds.west + ((seed + i * 0.7548777) % 1) * 64,
      z = 45 + ((seed * 3 + i * 0.5698403) % 1) * 59;
    if (
      (z > 98 && abs(x + 15) < 3.2 + r) ||
      abs(x) + r > bounds.east - 1 ||
      z - r < 46.4 ||
      z + r > bounds.south - 1 ||
      // Keep the view of the biggest giant open.
      (r > 0.5 && abs(x) < 5.5 && z > 86) ||
      !roomy(x, z, r)
    )
      continue;
    list.push(add(round(kind, x, z, r, { yaw: i * 2.4, ...more?.(r, i) })));
    count--;
  }
}
strew("bluff", 9, 1.7, 0.9, bluffs, 0.37, (r, i) => ({
  top: 3.2 + 1.8 * ((i * 0.37) % 1),
}));
strew("pillar", 22, 0.7, 0.45, pillars, 0.11, (r, i) => ({
  top: 3.6 + 3.8 * ((i * 0.71) % 1),
}));
strew("boulder", 18, 0.55, 0.4, boulders, 0.77);
strew("pine", 62, 0.28, 0.1, pines, 0.23);
strew("stone", 20, 0.32, 0.13, stones, 0.59, () => ({ low: true }));

// A grid of 4 unit squares, each listing everything within pad of it. One
// lookup is enough for any radius up to pad.
const cell = 4,
  pad = 1.35,
  columns = 18,
  west = -36,
  north = 38;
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
  p.x = clamp(p.x, bounds.west + radius, bounds.east - radius);
  p.z = min(p.z, bounds.south - radius);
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
    // A landing on a ledge, or an old save inside a building.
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

export function clearPeaks(p, radius = 0.4) {
  if (p.z <= bounds.north) return;
  // The castle wall and gate handle the north boundary.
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

// Is there a rock, trunk, cave or building between two points? Ledges,
// posts and lanterns don't count.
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
