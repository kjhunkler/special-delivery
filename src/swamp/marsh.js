import { islands, paths, bounds } from "./trails.js";

// Take the union of circular islands and thick line segments. Outside
// the union project to its nearest bank, sliding along boardwalk edges.
// Include the gate in the first segment to keep either direction seamless.
const regions = [
  ...islands.map(({ x, z, r }) => ({ x, z, r, dx: 0, dz: 0, inv: 0 })),
  ...paths.map(({ x1, z1, x2, z2, half }) => {
    const dx = x2 - x1,
      dz = z2 - z1;
    return { x: x1, z: z1, r: half, dx, dz, inv: 1 / (dx * dx + dz * dz) };
  }),
];
function bankDistance(x, z, radius, player) {
  let closest = Infinity,
    nearX = 0,
    nearZ = 0;
  for (const b of regions) {
    const t = Math.max(
      0,
      Math.min(1, ((x - b.x) * b.dx + (z - b.z) * b.dz) * b.inv),
    );
    const u = x - b.x - t * b.dx,
      v = z - b.z - t * b.dz;
    const d = Math.sqrt(u * u + v * v),
      gap = d - (b.r - radius);
    if (player && gap <= 0) return;
    if (gap < closest) {
      closest = gap;
      if (player) {
        nearX = x - (gap * u) / d;
        nearZ = z - (gap * v) / d;
      }
    }
  }
  if (player) {
    player.x = nearX;
    player.z = nearZ;
  }
  return closest;
}
export function clearSwamp(p, radius = 0.4) {
  if (p.z < bounds.south) bankDistance(p.x, p.z, radius, p);
}

export function fromBank(x, z) {
  return bankDistance(x, z, 0);
}
