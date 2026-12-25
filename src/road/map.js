// Clockwise from the northernmost point, in world units. Positive offsets
// are towards the outer verge. The narrowest spur takes two cart wheels.
export const radius = 126,
  half = 3.8,
  length = 2 * Math.PI * radius;
export const edge = Math.ceil(radius + half);
export function onRoad(distance, offset = 0) {
  const a = distance / radius,
    r = radius + offset;
  return { x: Math.sin(a) * r, z: -Math.cos(a) * r, yaw: Math.PI / 2 - a };
}

function spur(name, x, z, X, Z) {
  const dx = X - x,
    dz = Z - z;
  const d = Math.hypot(dx, dz);
  return {
    name,
    x,
    z,
    dx: dx / d,
    dz: dz / d,
    d,
    yaw: Math.atan2(dx, dz),
    half: 2.55,
  };
}
export const links = [
  spur("marsh", 8, -92, 30, -Math.sqrt(radius ** 2 - 30 ** 2)),
  spur("farm", 100, 15, Math.sqrt(radius ** 2 - 15 ** 2), 15),
  spur("peaks", -15, 99, -15, Math.sqrt(radius ** 2 - 15 ** 2)),
  spur("forest", -84, 0, -radius, 0),
];

export function fromLink(o, x, z) {
  const a = x - o.x,
    b = z - o.z;
  const t = Math.max(0, Math.min(o.d, a * o.dx + b * o.dz));
  return Math.hypot(a - t * o.dx, b - t * o.dz);
}

// Compare the nearest point on the road or spur with the region's own
// collision response. The union has no hard seam across the junction.
export function clearRoad(p, r, x, z) {
  const dist = Math.hypot(x, z);
  let best = Math.abs(dist - radius) - half + r;
  if (best <= 0) {
    p.x = x;
    p.z = z;
    return;
  }
  const k = (radius + Math.sign(dist - radius) * (half - r)) / dist;
  let px = x * k,
    pz = z * k;
  for (const o of links) {
    const a = x - o.x,
      b = z - o.z;
    const t = Math.max(0, Math.min(o.d, a * o.dx + b * o.dz));
    const u = a - o.dx * t,
      v = b - o.dz * t;
    const range = Math.hypot(u, v),
      gap = range - o.half + r;
    if (gap <= 0) {
      p.x = x;
      p.z = z;
      return;
    }
    if (gap < best) {
      best = gap;
      px = x - (u * gap) / range;
      pz = z - (v * gap) / range;
    }
  }
  if (best * best < (p.x - x) ** 2 + (p.z - z) ** 2) {
    p.x = px;
    p.z = pz;
  }
}
