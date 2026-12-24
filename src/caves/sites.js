import { cheeks, portals } from "./portals.js";

// The ground kept free in front of and around each way down, so that a cart
// can turn into it: a rectangle across the opening and out from it.
const plot = { half: 3.4, back: -4, front: 5.5 };

// Is something of this size at x, z clear of every plot?
export function clearOfMouths(x, z, r = 0) {
  return portals.every(({ above: { x: px, z: pz, yaw } }) => {
    const dx = x - px,
      dz = z - pz,
      sin = Math.sin(yaw),
      cos = Math.cos(yaw);
    const u = Math.abs(dx * cos - dz * sin) - plot.half,
      v = dx * sin + dz * cos;
    return (
      Math.hypot(Math.max(u, 0), Math.max(plot.back - v, v - plot.front, 0)) >=
      r
    );
  });
}

// The rock around one opening as turned slabs, for the maps of a region.
export function mouthWalls(id) {
  const { x, z, yaw } = portals.find((o) => o.id === id).above;
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw);
  return cheeks.map(([u, v, w, d]) => ({
    kind: "mouth",
    x: x + u * cos + v * sin,
    z: z - u * sin + v * cos,
    w,
    d,
    yaw,
    sin,
    cos,
  }));
}
