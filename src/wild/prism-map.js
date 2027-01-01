// One continuous walk from Echo Grotto. Floors and sloping causeways share
// the same heights for feet, shadows, aiming, particles and the camera.
export const mineX = 6400;
export const summit = { x: mineX, z: 0, r: 23 };
export const inMine = (x) => x > 6200;
const tiers = [
  {
    name: "Opal Falls",
    west: [-36, -15],
    east: [37, -19],
    guard: [0, -32],
    tint: 0x5dfff1,
    accent: 0xff85e4,
    sky: 0x142d49,
    stone: 0x34496d,
    breed: "spider",
    pack: ["scrapper", "slinger", "scrapper", "scrapper"],
    boss: "crystal",
  },
  {
    name: "The Violet Ossuary",
    west: [-51, -23],
    east: [34, -7],
    guard: [-11, -35],
    tint: 0xc08aff,
    accent: 0xffc258,
    sky: 0x261441,
    stone: 0x554265,
    breed: "bone",
    pack: ["scrapper", "guard", "slinger", "guard", "scrapper"],
    boss: "brute",
  },
  {
    name: "Pillars of Cinder",
    west: [-31, -8],
    east: [52, -22],
    guard: [10, -30],
    tint: 0xff9c36,
    accent: 0xff4e51,
    sky: 0x411430,
    stone: 0x644453,
    pack: ["roller", "hurler", "crystal", "roller"],
    boss: "colossus",
  },
  {
    name: "The Sunless Deep",
    west: [-41, -32],
    east: [41, -32],
    guard: [0, -32],
    tint: 0x57dbb3,
    accent: 0xb3d952,
    sky: 0x020914,
    stone: 0x273344,
    breed: "zombie",
    pack: Array(6).fill("scrapper"),
    boss: "brute",
  },
];
const footprint = [summit];
function connect(a, b, r) {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const path = { x: a.x, z: a.z, r, dx, dz, inv: 1 / (dx * dx + dz * dz) };
  footprint.push(path);
  return path;
}
export const floors = tiers.map((data, i) => {
  const z = -69 - i * 126;
  const mirror = i % 2 ? -1 : 1;
  const rooms = [
    [0, 0, 14, "lift"],
    [...data.west, 13, "west"],
    [...data.east, 13, "east"],
    [...data.guard, 13, "guard"],
    [-54 * mirror, i === 3 ? -61 : -49, 10, "chest"],
    [53 * mirror, i === 3 ? -61 : -48, 10, "echo"],
    [0, -64, 16, "seal"],
    ...(i === 3 ? [[0, -102, 13, "heart"]] : []),
  ].map(([x, dz, r, id]) => ({ id, x: mineX + x, z: z + dz, r }));
  footprint.push(...rooms);
  const edges = [
    [0, 1],
    [0, 2],
    ...(i === 1 ? [] : [[0, 3]]),
    [1, 3],
    [2, 3],
    ...(i === 2 ? [] : [[3, 6]]),
    [1, i % 2 ? 5 : 4],
    [2, i % 2 ? 4 : 5],
    [4, 6],
    [5, 6],
    ...(i === 3 ? [[6, 7]] : []),
  ];
  const bridges = edges.map(([a, b]) =>
    connect(rooms[a], rooms[b], a === 0 || a === 3 ? 3.3 : 2.45),
  );
  const top = z + 47,
    bottom = z + 13;
  connect({ x: mineX, z: top + 3 }, { x: mineX, z: bottom - 3 }, 3.5);
  return { ...data, i, z, y: -14 * (i + 1), top, bottom, bridges, rooms };
});
export function prismHeight(z) {
  let h = 0;
  for (const f of floors) {
    if (z >= f.top) break;
    if (z > f.bottom) return h - (14 * (f.top - z)) / (f.top - f.bottom);
    h -= 14;
  }
  return h;
}
export function floorAt(z) {
  return floors.findLast((f) => z <= (f.top + f.bottom) / 2);
}
// Slide along the union of the platforms and paths. Their luminous rims
// keep a dodging player (or a knocked-back monster) out of the abyss.
export function clearPrism(p, r) {
  let best = Infinity,
    x = p.x,
    z = p.z;
  for (const a of footprint) {
    const t = a.inv
      ? Math.min(
          1,
          Math.max(0, ((p.x - a.x) * a.dx + (p.z - a.z) * a.dz) * a.inv),
        )
      : 0;
    const cx = a.x + (a.dx || 0) * t,
      cz = a.z + (a.dz || 0) * t;
    const d = Math.hypot(p.x - cx, p.z - cz),
      gap = d - a.r + r;
    if (gap <= 0) return;
    if (gap < best) {
      best = gap;
      x = p.x - (gap * (p.x - cx)) / d;
      z = p.z - (gap * (p.z - cz)) / d;
    }
  }
  p.x = x;
  p.z = z;
}
