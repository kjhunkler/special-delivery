// World coordinates keep the completed region separate from the linear voyage.
export const origin = 4000,
  gate = { x: origin, z: 0 },
  extent = 184;
export const inReach = (p) => p.x > 3700;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const towns = [
  ["Beacon Bay", 0, 0, 0x16899c, "Lyra", "Hugo", "letter", "bread"],
  ["Frostspire", 0, -148, 0x4556a4, "Neve", "Bjorn", "potion", "wool"],
  ["Opal Heights", 129, -77, 0x97459c, "Aura", "Flint", "gem", "gem"],
  ["Sunfruit", 128, 79, 0xdc6331, "Poppy", "Reed", "honey", "pumpkin"],
  ["Palmhaven", 0, 146, 0x148d81, "Coral", "Finn", "cloth", "milk"],
  ["Rosewood", -128, 76, 0xca4969, "Rosie", "Bram", "flowers", "apple"],
  ["Windmill Vale", -128, -76, 0x437e47, "Bess", "Gale", "cheese", "wheat"],
].map(([name, x, z, color, post, freight, parcel, bulk], id) => ({
  name,
  x: x + origin,
  z,
  color,
  id,
  post,
  freight,
  parcel,
  bulk,
}));
export const roads = towns.slice(1).flatMap((t) => [
  [towns[0], t],
  [t, towns[(t.id % 6) + 1]],
]);
export const people = towns.flatMap((t) =>
  [false, true].map((bulk) => ({
    town: t,
    bulk,
    x: t.x + (bulk ? 6 : -6),
    z: t.z - 5,
    name: bulk ? t.freight : t.post,
    good: bulk ? t.bulk : t.parcel,
  })),
);
export function roadDistance(p) {
  let best = Infinity;
  for (const [a, b] of roads) {
    const x = b.x - a.x,
      z = b.z - a.z;
    const t = Math.max(
      0,
      Math.min(1, ((p.x - a.x) * x + (p.z - a.z) * z) / (x * x + z * z)),
    );
    best = Math.min(best, (p.x - a.x - x * t) ** 2 + (p.z - a.z - z * t) ** 2);
  }
  return Math.sqrt(best);
}
// Place buildings between the roads so even a laden cart can get through.
export const buildings = towns.flatMap((t) => {
  const out = [];
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7 + 0.18,
      r = 20 + (i % 2) * 2;
    const b = { x: t.x + Math.sin(a) * r, z: t.z + Math.cos(a) * r, t, i };
    if (roadDistance(b) > 8.2) out.push(b);
  }
  return out;
});
export function clearReach(p, r) {
  p.x = Math.max(origin - extent + r, Math.min(origin + extent - r, p.x));
  p.z = Math.max(-extent + r, Math.min(extent - r, p.z));
  for (const b of buildings) {
    const x = p.x - b.x,
      z = p.z - b.z;
    if (Math.abs(x) >= 3.5 + r || Math.abs(z) >= 4.2 + r) continue;
    if (3.5 - Math.abs(x) < 4.2 - Math.abs(z))
      p.x = b.x + Math.sign(x || 1) * (3.5 + r);
    else p.z = b.z + Math.sign(z || 1) * (4.2 + r);
  }
}
