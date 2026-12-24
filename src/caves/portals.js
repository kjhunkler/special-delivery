import { centre, portals, underground } from "./map.js";

export { portals };
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const local = ({ x, z, yaw }, p) => {
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw);
  return {
    u: (p.x - x) * cos - (p.z - z) * sin,
    v: (p.x - x) * sin + (p.z - z) * cos,
  };
};
// A point so far out in front of an opening.
export const outside = ({ x, z, yaw }, distance) => ({
  x: x + Math.sin(yaw) * distance,
  z: z + Math.cos(yaw) * distance,
});
// Far enough out for the cart to stand behind the courier.
export const arrival = 3.9;

// Rock on both sides and at the back of each opening on the surface, as
// [centre u, centre v, half width, half depth].
export const cheeks = [
  [-2.05, -1.2, 0.5, 1.7],
  [2.05, -1.2, 0.5, 1.7],
  [0, -2.9, 2.55, 0.5],
];
const boxes = portals.flatMap(({ above }) =>
  cheeks.map(([u, v, w, d]) => {
    const sin = Math.sin(above.yaw),
      cos = Math.cos(above.yaw);
    return {
      x: above.x + u * cos + v * sin,
      z: above.z - u * sin + v * cos,
      w,
      d,
      sin,
      cos,
    };
  }),
);
export function clearMouths(p, radius = 0.4) {
  for (const b of boxes) {
    const x = p.x - b.x,
      z = p.z - b.z;
    if (Math.abs(x) > 5 || Math.abs(z) > 5) continue;
    const u = x * b.cos - z * b.sin,
      v = x * b.sin + z * b.cos;
    let du = u - Math.max(-b.w, Math.min(b.w, u)),
      dv = v - Math.max(-b.d, Math.min(b.d, v));
    const d2 = du * du + dv * dv;
    if (d2 >= radius * radius) continue;
    const d = Math.sqrt(d2);
    if (d) {
      du *= radius / d - 1;
      dv *= radius / d - 1;
    } else if (b.w - Math.abs(u) < b.d - Math.abs(v)) {
      du = Math.sign(u || 1) * (b.w + radius) - u;
      dv = 0;
    } else {
      du = 0;
      dv = Math.sign(v || 1) * (b.d + radius) - v;
    }
    p.x += du * b.cos + dv * b.sin;
    p.z += dv * b.cos - du * b.sin;
  }
}

// The opening that someone has just walked into, if any.
export function crossing(p) {
  const deep = underground(p);
  for (const portal of portals) {
    const { u, v } = local(deep ? portal.below : portal.above, p);
    if (Math.abs(u) < 1.5 && v < -0.55 && v > -2.5) return { portal, deep };
  }
  return null;
}

// Where to walk now to reach a goal that may lie on the other side. Picks
// the opening with the shortest way in total.
export function toward(p, goal) {
  const deep = underground(p);
  if (deep === underground(goal)) return { goal, portal: null };
  let best = Infinity,
    portal;
  for (const o of portals) {
    const [here, there] = deep ? [o.below, o.above] : [o.above, o.below];
    // The roads below are quicker than the ground above.
    const cost =
      apart(p, here) * (deep ? 0.7 : 1) + apart(there, goal) * (deep ? 1 : 0.7);
    if (cost < best) {
      best = cost;
      portal = o;
    }
  }
  return { goal: outside(deep ? portal.below : portal.above, 0.2), portal };
}

// Roughly what lies above someone down there, to judge distances by.
export const overhead = (p) =>
  underground(p) ? { x: (p.x - centre.x) * 1.6, z: (p.z - centre.z) * 1.6 } : p;

// The cloud only knows the surface, so report the closest way out.
export function surfacePoint(p) {
  if (!underground(p)) return p;
  const nearest = portals.reduce((a, b) =>
    apart(p, b.below) < apart(p, a.below) ? b : a,
  );
  return outside(nearest.above, arrival);
}
