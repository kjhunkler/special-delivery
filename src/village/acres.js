// The shared map of the farmland east of the wheat gate. Scenery,
// collisions, animals and farmers all read these numbers.
export const bounds = { west: 42, east: 104, north: -32, south: 32 };

// Dirt lanes, as centre line and half width. Keep them clear for the cart.
export const lanes = [
  { x1: 66, z1: -31, x2: 66, z2: 31, half: 2 },
  { x1: 75, z1: -31, x2: 75, z2: 31, half: 2 },
  { x1: 48, z1: -15, x2: 103, z2: -15, half: 2 },
  { x1: 48, z1: 15, x2: 103, z2: 15, half: 2 },
];

// Low fences around each pen can be jumped. The gate is an opening
// centred at x on the edge with that z, wide enough for the cart.
const pen = (kind, x1, z1, x2, z2, gateX, gateZ, count) => ({
  kind,
  x1,
  z1,
  x2,
  z2,
  gate: { x: gateX, z: gateZ, half: 1.9 },
  count,
});
export const pens = [
  pen("chicken", 51, -28, 62, -19, 56, -19, 8),
  pen("cow", 79, -31, 95, -19, 83, -19, 5),
  pen("sheep", 48, 19, 62, 31, 54, 19, 7),
  pen("pig", 79, 19, 89, 28, 82, 19, 5),
  pen("horse", 90, -11, 103, 0, 98, -11, 3),
];
export const pond = { x: 97, z: 25, r: 4.5, kind: "duck", count: 5 };

// Open ground planted in rows. Fields can be walked through.
export const fields = [
  { crop: "pumpkin", x1: 79, z1: -11, x2: 88, z2: -2 },
  { crop: "carrot", x1: 79, z1: 3, x2: 88, z2: 11 },
  { crop: "apple", x1: 91, z1: 3, x2: 103, z2: 11.5 },
  { crop: "corn", x1: 69, z1: -30, x2: 72.5, z2: -19 },
  { crop: "wheat", x1: 97.5, z1: -30, x2: 103, z2: -19 },
  { crop: "honey", x1: 69, z1: 20, x2: 72.5, z2: 30 },
];

// Where each farmer works: [x, z, facing].
export const stations = {
  Clover: [86.8, -17.2, 0],
  Hazel: [59.6, -17.2, 0],
  Fern: [58.6, 17.2, Math.PI],
  Rusty: [86.4, 17.2, Math.PI],
  Colt: [93, -12.8, Math.PI],
  Poppy: [83, 12.8, 0],
  Russet: [83, -12.8, Math.PI],
  Juniper: [96, 13, 0],
  Dew: [71, 17.2, Math.PI],
};
