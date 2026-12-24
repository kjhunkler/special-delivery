import {
  chambers,
  tunnels,
  roads,
  crystal,
  pillars,
  underground,
} from "./map.js";

// Rooms and tunnels are one union of discs and thick lines, as in the
// marsh. Outside of it a walker slides along the nearest wall.
const areas = [
  ...chambers.map(({ x, z, r }) => ({ x, z, r, dx: 0, dz: 0, inv: 0 })),
  ...tunnels.map(({ x1, z1, x2, z2, half }) => {
    const dx = x2 - x1,
      dz = z2 - z1;
    return { x: x1, z: z1, r: half, dx, dz, inv: 1 / (dx * dx + dz * dz) };
  }),
];
const posts = [crystal, ...pillars];
const near = { x: 0, z: 0 };

// Signed distance to the wall, negative inside. Leaves the closest free
// position for a walker of this radius in `near`.
function wall(x, z, radius) {
  let closest = Infinity;
  for (const b of areas) {
    const t = Math.max(
      0,
      Math.min(1, ((x - b.x) * b.dx + (z - b.z) * b.dz) * b.inv),
    );
    const u = x - b.x - t * b.dx,
      v = z - b.z - t * b.dz;
    const d = Math.sqrt(u * u + v * v),
      gap = d - (b.r - radius);
    if (gap >= closest) continue;
    closest = gap;
    if (gap <= 0) continue;
    near.x = x - (gap * u) / d;
    near.z = z - (gap * v) / d;
  }
  return closest;
}
export const fromWall = (x, z) => wall(x, z, 0);

export function clearCaves(p, radius = 0.4) {
  for (const o of posts) {
    const dx = p.x - o.x,
      dz = p.z - o.z,
      r = o.r + radius,
      d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    const d = Math.sqrt(d2);
    p.x = o.x + (d ? (dx * r) / d : 0);
    p.z = o.z + (d ? (dz * r) / d : r);
  }
  if (wall(p.x, p.z, radius) <= 0) return;
  p.x = near.x;
  p.z = near.z;
}

// Whether rock lies between two points.
export function blocked(x1, z1, x2, z2) {
  const n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 0.6);
  for (let i = 1; i < n; i++) {
    const x = x1 + ((x2 - x1) * i) / n,
      z = z1 + ((z2 - z1) * i) / n;
    if (wall(x, z, 0) > 0) return true;
    for (const o of posts)
      if ((x - o.x) ** 2 + (z - o.z) ** 2 < o.r * o.r) return true;
  }
  return false;
}

// How much faster the glowing road carries whoever is on it.
export const roadSpeed = 1.7;
export function boost(p) {
  if (!underground(p)) return 1;
  let d = Infinity;
  for (const { x1, z1, x2, z2 } of roads) {
    const dx = x2 - x1,
      dz = z2 - z1;
    const t = Math.max(
      0,
      Math.min(1, ((p.x - x1) * dx + (p.z - z1) * dz) / (dx * dx + dz * dz)),
    );
    d = Math.min(d, Math.hypot(p.x - x1 - t * dx, p.z - z1 - t * dz));
  }
  // Around the crystal the road follows the wall of the hall.
  const fade = Math.max(0, Math.min(1, (3.4 - d) / 1.2));
  return 1 + (roadSpeed - 1) * fade;
}
