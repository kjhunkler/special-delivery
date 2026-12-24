import { camps, havens, paths } from "./trails.js";

// The height of the mountains is settled once, on a half unit grid. Camps
// and havens are level, the paths are even ramps between them, and the open
// land hangs smoothly between those. A quadratic spline through the grid
// makes every lookup cheap, without a step or a crease.
const step = 0.5,
  west = -34,
  north = 41,
  columns = 137,
  rows = 133;
const { abs, hypot, max, min, round } = Math;

// Camps and havens in the order of trails.js.
const levels = [
  ...havens.map((c, i) => ({ ...c, h: [0, 4.1, 5.1][i] })),
  ...camps.map((c, i) => ({ ...c, h: [2.1, 2, 3.7, 4.7, 4.5][i] })),
];
const spare = 0.5;
const levelAt = (x, z) =>
  levels.find((c) => hypot(x - c.x, z - c.z) <= c.r + spare);

const ramps = paths.map(({ x1, z1, x2, z2, half }, i) => {
  // The main road is level as far as the first haven.
  if (!i) z1 = havens[0].z;
  const length = hypot(x2 - x1, z2 - z1),
    dx = (x2 - x1) / length,
    dz = (z2 - z1) / length;
  // Bends that belong to no clearing.
  const a = levelAt(x1, z1)?.h ?? 1.7,
    b = levelAt(x2, z2)?.h ?? 1.7;
  let from = 0,
    to = length;
  for (let s = 0; s < length; s += 0.05) {
    if (levelAt(x1 + dx * s, z1 + dz * s)?.h === a) from = s;
    if (levelAt(x2 - dx * s, z2 - dz * s)?.h === b) to = length - s;
  }
  return { x1, z1, dx, dz, length, half: half + 0.4, a, b, from, to };
});

function settle() {
  const h = new Float32Array(columns * rows),
    pinned = new Uint8Array(columns * rows),
    level = new Uint8Array(columns * rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const x = west + i * step,
        z = north + j * step,
        k = i + j * columns;
      const pin = (value, flat) => {
        h[k] = value;
        pinned[k] = 1;
        level[k] = flat;
      };
      const flat = levelAt(x, z);
      if (z <= 45.9) pin(0, 1);
      else if (flat) pin(flat.h, 1);
      // The ends of the land climb to the snow.
      else if (z > 103.5 && abs(x) < 3) pin(7.8, 0);
      else if (z > 101 && abs(x) > 29) pin(8.4, 0);
      else {
        let sum = 0,
          weight = 0;
        for (const r of ramps) {
          const u = x - r.x1,
            v = z - r.z1;
          const s = max(0, min(r.length, u * r.dx + v * r.dz));
          const d = hypot(u - s * r.dx, v - s * r.dz);
          if (d > r.half) continue;
          const t = max(0, min(1, (s - r.from) / (r.to - r.from)));
          const w = 1 / (0.1 + d * d);
          sum += w * (r.a + (r.b - r.a) * t);
          weight += w;
        }
        // Leaving a terrace at an angle, the ramp stays gentle to the side.
        let value = sum / weight;
        if (weight)
          for (const c of levels) {
            const reach = 0.46 * (hypot(x - c.x, z - c.z) - c.r - spare);
            value = max(c.h - reach, min(c.h + reach, value));
          }
        if (weight) pin(value, 0);
        else h[k] = max(0, (z - 46) * 0.12);
      }
    }
  const at = (i, j) =>
    max(0, min(columns - 1, i)) + columns * max(0, min(rows - 1, j));
  const sweep = (each) => {
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < columns; i++) each(i + j * columns, i, j);
  };
  for (let n = 0; n < 160; n++)
    sweep((k, i, j) => {
      if (pinned[k]) return;
      const mean =
        (h[at(i - 1, j)] +
          h[at(i + 1, j)] +
          h[at(i, j - 1)] +
          h[at(i, j + 1)]) /
        4;
      h[k] += 1.88 * (mean - h[k]);
    });
  // Round off the open land, then where the ramps meet it.
  for (let n = 0; n < 12; n++) {
    const old = h.slice();
    sweep((k, i, j) => {
      if (level[k] || (n < 8 && pinned[k])) return;
      let sum = 0;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++)
          sum += old[at(i + a, j + b)] * (2 - abs(a)) * (2 - abs(b));
      h[k] = sum / 16;
    });
  }
  return h;
}
const heights = settle();

// For z > 42. Past the edge of the walkable land the height carries on.
export function slope(x, z) {
  const u = max(1, min(columns - 2, (x - west) / step)),
    v = max(1, min(rows - 2, (z - north) / step));
  const i = round(u),
    j = round(v),
    s = u - i,
    t = v - j;
  const a = 0.5 * (0.5 - s) * (0.5 - s),
    b = 0.75 - s * s,
    c = 0.5 * (0.5 + s) * (0.5 + s);
  const k = i - 1 + (j - 1) * columns;
  const row = (n) => a * heights[n] + b * heights[n + 1] + c * heights[n + 2];
  return (
    0.5 * (0.5 - t) * (0.5 - t) * row(k) +
    (0.75 - t * t) * row(k + columns) +
    0.5 * (0.5 + t) * (0.5 + t) * row(k + 2 * columns)
  );
}
