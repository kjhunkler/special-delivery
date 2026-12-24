// The boardwalks and moss banks are the shared map for the courier,
// delivery guide, cart, islands and vegetation. North is negative Z.
export const bounds = { west: -32, east: 32, north: -104, south: -42 };
export const stations = {
  Reed: [16, -55, 1.9],
  Iris: [-22, -78, 1.3],
  Luma: [8, -95, 0],
};
const bank = (x, z, r) => ({ x, z, r });
export const islands = [
  bank(19, -55, 6.8),
  bank(-1, -67, 6.1),
  bank(-21, -75, 6.9),
  bank(-11, -91, 5.4),
  bank(8, -92, 6.8),
  bank(23, -76, 5.6),
  bank(-19, -55, 5.7),
  bank(0, -81, 4.4),
];
const join = (i, j, half = 2.4) => {
  const { x: x1, z: z1 } = islands[i],
    { x: x2, z: z2 } = islands[j];
  return { x1, z1, x2, z2, half };
};
export const paths = [
  { x1: 19, z1: -42, x2: 19, z2: -55, half: 2.45 },
  join(0, 1),
  join(1, 2),
  join(2, 3),
  join(3, 4),
  join(4, 5),
  join(5, 0),
  join(1, 6),
  join(6, 2),
  join(1, 7),
  join(7, 4),
  join(7, 3),
];
