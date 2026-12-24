// The shared map of the dark forest west of the pine gate. Scenery,
// collisions, residents and goblins all read these numbers.
export const bounds = { west: -104, east: -42, north: -32, south: 32 };

// Earth trails, as centre line and half width, all open to the cart. The
// long way round by the north or south edge passes the camps at a distance.
const trail = (x1, z1, x2, z2, half = 2) => ({ x1, z1, x2, z2, half });
export const trails = [
  trail(-45, 0, -80, 0, 2.2),
  trail(-58, 0, -64, -13),
  trail(-58, 0, -64, 13),
  trail(-53, 0, -53, -27),
  trail(-53, 0, -53, 27),
  trail(-53, -27, -77, -27),
  trail(-53, 27, -80, 27),
  trail(-64, -13, -77, -27),
  trail(-64, 13, -80, 27),
  trail(-80, 0, -94, -17),
  trail(-80, 0, -93, 15),
  trail(-77, -27, -94, -17),
  trail(-80, 27, -93, 15),
];

// Warm lantern-lit clearings. Goblins never come inside.
export const havens = [
  { x: -52, z: 0, r: 6 },
  { x: -77, z: -27, r: 5 },
  { x: -80, z: 27, r: 5 },
];
// Where the few forest residents work: [x, z, facing].
export const stations = {
  Rowan: [-54, 3.6, 2.4],
  Bram: [-77, -29.2, 0],
  Willow: [-80, 29.2, Math.PI],
};

// Goblin camps are open ground, without obstacles inside the radius.
export const camps = [
  { x: -64, z: -13, r: 6.5, foes: ["slinger", "slinger", "scrapper"] },
  { x: -64, z: 13, r: 6.5, foes: ["scrapper", "slinger", "scrapper"] },
  { x: -80, z: 0, r: 8, foes: ["guard", "slinger", "bomber", "scrapper"] },
  { x: -94, z: -17, r: 8, foes: ["brute", "slinger", "guard"] },
  { x: -93, z: 15, r: 9, foes: ["brute", "bomber", "scrapper", "slinger"] },
];
