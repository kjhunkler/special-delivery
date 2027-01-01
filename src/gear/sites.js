export const counters = [
  { name: "Copper’s Forge", room: "forge", id: "cinder" },
  { name: "Glass Garden", room: "garden", id: "ash" },
  { name: "Star Tower", room: "stars", id: "gust", code: [1, 2, 0] },
  { name: "Meadow Outfitters", x: 69, z: 12.35, id: "rush" },
  { name: "Lantern Marsh", x: 22, z: -51.5, id: "leap", code: [2, 0, 1, 0] },
  { name: "Crystal Hall", x: 294, z: 5, id: "shock", code: [2, 1, 0, 2, 1] },
  { name: "Frostspire Market", x: 4006, z: -138, id: "well" },
  { name: "Rosewood", x: 3864, z: 82, id: "flare", code: [0, 2, 0, 1, 2, 1] },
];
// The three town rooms already have a central display. Stand at its front.
export function counterAt(p, room, gear) {
  return counters.find(
    (c) =>
      !gear.has(c.id) &&
      c.room === room &&
      (c.room
        ? p.z < 2.75 && p.z > 0.3 && Math.abs(p.x) < 1.5
        : Math.hypot(p.x - c.x, p.z - c.z) < 3.3),
  );
}

// Keep carts and players clear of new counters. Door displays are part
// of the existing buildings and already have collision.
export function avoidCounters(p, r) {
  for (const c of counters) {
    if (c.room || Math.abs(c.x - p.x) > 2 + r || Math.abs(c.z - p.z) > 2 + r)
      continue;
    const x = p.x - c.x,
      z = p.z - c.z;
    if (c.code) {
      const d = Math.hypot(x, z);
      if (d < 1.15 + r) {
        p.x = c.x + (d ? x / d : 0) * (1.15 + r);
        p.z = c.z + (d ? z / d : 1) * (1.15 + r);
      }
    } else {
      const w = 1.6 + r - Math.abs(x),
        h = 0.68 + r - Math.abs(z);
      if (w <= 0 || h <= 0) continue;
      if (w < h) p.x += Math.sign(x || 1) * w;
      else p.z += Math.sign(z || 1) * h;
    }
  }
}
