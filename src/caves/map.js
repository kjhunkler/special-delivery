// The shared map of the deep roads. They mirror the land above at about
// half its size and lie far to the east of it in the same coordinates, so
// that carts, foes and coins need nothing special. Scenery, collisions,
// goblins, golems and the guide all read these numbers.
export const centre = { x: 300, z: 0 };
export const underground = (p) => p.x > 200;
export const bounds = { west: 222, east: 378, north: -78, south: 78 };

const at = (x, z) => ({ x: centre.x + x, z: centre.z + z });
const room = (x, z, r) => ({ ...at(x, z), r });
// The great hall lies right below the castle. Each arm runs from there to
// a gate chamber. Four caverns between the arms lead out to lower galleries.
export const hall = room(0, 0, 13);
export const gates = {
  farm: room(54, 3, 7),
  forest: room(-55, -2, 7),
  peaks: room(-3, 54, 7),
  marsh: room(4, -54, 7),
};
export const bends = {
  farm: room(30, -4, 5.5),
  forest: room(-28, 6, 5.5),
  peaks: room(5, 28, 5.5),
  marsh: room(-5, -28, 5.5),
};
// A loop off each corner. The first foe in a royal chamber is its boss.
// No new room intersects the old delivery lanes or stair landings.
function den(name, x, z, breed, foes, boss = false) {
  return {
    ...room(x, z, boss ? 12 : 10),
    name,
    breed,
    foes: foes.split(" "),
    boss,
  };
}
export const dens = {
  crypt: den(
    "Lantern Crypt",
    -62,
    -30,
    "bone",
    "guard slinger scrapper scrapper guard slinger",
  ),
  throne: den(
    "Court of Bones",
    -33,
    -62,
    "bone",
    "brute guard slinger scrapper guard",
    true,
  ),
  fen: den(
    "Sunken Shrine",
    31,
    -62,
    "bog",
    "brute bomber guard scrapper slinger",
    true,
  ),
  reef: den(
    "Claw Cove",
    62,
    -33,
    "crab",
    "brute scrapper slinger scrapper scrapper slinger",
    true,
  ),
  cellar: den(
    "Raider Cellar",
    62,
    31,
    "raider",
    "brute bomber scrapper guard scrapper slinger",
    true,
  ),
  silo: den(
    "The Old Granary",
    33,
    62,
    "corn",
    "colossus roller slinger scrapper roller",
    true,
  ),
  nest: den(
    "Silk Hollow",
    -31,
    62,
    "spider",
    "scrapper slinger scrapper slinger scrapper scrapper",
  ),
  forge: den(
    "Geode Forge",
    -62,
    34,
    undefined,
    "colossus roller hurler crystal roller",
    true,
  ),
};
export const caverns = {
  northeast: room(31, -33, 10),
  southeast: room(33, 31, 11),
  southwest: room(-31, 34, 10),
  northwest: room(-33, -29, 11),
  ...dens,
};
export const chambers = [
  hall,
  ...Object.values(gates),
  ...Object.values(bends),
  ...Object.values(caverns),
];

const tunnel = (a, b, half, fast = false) => ({
  x1: a.x,
  z1: a.z,
  x2: b.x,
  z2: b.z,
  half,
  fast,
});
// Glowing roads carry the courier and the cart along much faster.
export const roads = Object.keys(gates).flatMap((id) => [
  tunnel(hall, bends[id], 3.2, true),
  tunnel(bends[id], gates[id], 3.2, true),
]);
export const passages = [
  tunnel(bends.marsh, caverns.northeast, 2.3),
  tunnel(caverns.northeast, bends.farm, 2.3),
  tunnel(bends.farm, caverns.southeast, 2.3),
  tunnel(caverns.southeast, bends.peaks, 2.3),
  tunnel(bends.peaks, caverns.southwest, 2.3),
  tunnel(caverns.southwest, bends.forest, 2.3),
  tunnel(bends.forest, caverns.northwest, 2.3),
  tunnel(caverns.northwest, bends.marsh, 2.3),
];
export const wings = [
  ["northwest", "crypt", "throne"],
  ["northeast", "fen", "reef"],
  ["southeast", "cellar", "silo"],
  ["southwest", "nest", "forge"],
];
export const galleries = wings.flatMap(([start, a, b]) =>
  [
    [start, a],
    [a, b],
    [b, start],
  ].map(([from, to]) => ({
    ...tunnel(caverns[from], caverns[to], 2.8),
    from,
    to,
  })),
);
export const tunnels = [...roads, ...passages, ...galleries];

// Solid things inside the hall: the root crystal in the middle, and the
// foundation pillars of the castle around it.
export const crystal = room(0, 0, 2.5);
export const pillars = [
  room(8.3, 4.9, 1),
  room(4.9, 8.3, 1),
  room(-4.9, 8.3, 1),
  room(-8.3, 4.9, 1),
  room(-8.3, -4.9, 1),
  room(-4.9, -8.3, 1),
];

// Goblins and golems never come into the hall or the gate chambers.
export const havens = [
  { ...hall, r: 12 },
  ...Object.values(gates).map((g) => ({ ...g, r: 6.5 })),
];
const camp = ({ x, z, r }, foes) => ({ x, z, r: r - 1.5, foes });
export const camps = [
  camp(bends.farm, ["scrapper", "slinger"]),
  camp(bends.forest, ["scrapper", "bomber"]),
  camp(bends.peaks, ["roller", "hurler"]),
  camp(bends.marsh, ["roller", "slinger"]),
  camp(caverns.northeast, ["brute", "guard", "slinger", "scrapper"]),
  camp(caverns.southeast, ["colossus", "roller", "hurler"]),
  camp(caverns.southwest, ["crystal", "roller", "crystal"]),
  camp(caverns.northwest, ["brute", "bomber", "guard", "scrapper"]),
  ...Object.values(dens).map((o) => ({
    ...camp(o, o.foes),
    breed: o.breed,
    boss: o.boss,
    name: o.name,
  })),
];

// A way down in each territory. `yaw` faces out of the opening, on the
// surface and below. All stand at safe spots, deep inside their region.
const mouth = (x, z, yaw) => ({ x, z, yaw });
const quarter = Math.PI / 2;
const under = (x, z, yaw) => ({ ...at(x, z), yaw });
export const portals = [
  {
    id: "castle",
    above: mouth(-10.6, -30, quarter - 0.45),
    below: under(8.1, -8.1, -quarter / 2),
  },
  {
    id: "farm",
    above: mouth(100.2, -18.7, 0),
    below: under(59.2, 3, -quarter),
  },
  {
    id: "forest",
    above: mouth(-79, -20.4, Math.PI),
    below: under(-60.2, -2, quarter),
  },
  {
    id: "peaks",
    above: mouth(18.5, 83, quarter),
    below: under(-3, 59.2, Math.PI),
  },
  {
    id: "marsh",
    above: mouth(-11, -93.2, 0),
    below: under(4, -59.2, 0),
  },
];
