// The shared map of the mountains south of the sun gate. Scenery,
// collisions, residents and golems all read these numbers. The land climbs
// away from the town, see ground() in terrain.js for the height.
export const bounds = { west: -32, east: 32, north: 42, south: 104 };

// Stony paths, as centre line and half width, all open to the cart. The
// outer pair passes the golem camps at a distance.
const path = (x1, z1, x2, z2, half = 2) => ({ x1, z1, x2, z2, half });
export const paths = [
  path(0, 45, 0, 80, 2.2),
  path(0, 58, -13, 66),
  path(0, 58, 13, 65),
  path(0, 52, -28, 54),
  path(0, 52, 28, 54),
  path(-28, 54, -27, 79),
  path(28, 54, 27, 84),
  path(-13, 66, -27, 79),
  path(13, 65, 27, 84),
  path(0, 80, -15, 94),
  path(0, 80, 14, 94),
  path(-27, 79, -15, 94),
  path(27, 84, 14, 94),
];

// Level, lamp-lit terraces. Golems never come inside.
export const havens = [
  { x: 0, z: 52, r: 6 },
  { x: -27, z: 79, r: 5 },
  { x: 26.5, z: 84, r: 5 },
];
// Where the mountain residents work: [x, z, facing].
export const stations = {
  Tor: [3.6, 54, -2.4],
  Garnet: [-27, 81.2, Math.PI],
  Edel: [26.5, 86.2, Math.PI],
};

// Golem camps are level ground, without obstacles inside the radius.
export const camps = [
  { x: -13, z: 66, r: 6.5, foes: ["roller", "roller", "hurler"] },
  { x: 13, z: 65, r: 6.5, foes: ["roller", "hurler", "roller"] },
  { x: 0, z: 80, r: 8, foes: ["crystal", "roller", "hurler", "roller"] },
  { x: -15, z: 94, r: 8, foes: ["colossus", "hurler", "roller"] },
  { x: 14, z: 94, r: 8, foes: ["colossus", "crystal", "roller"] },
];
