import { bounds, pens, pond } from "./acres.js";

// Footprints beyond the yard. The same numbers place the scenery, stop
// walkers and the cart, and cut buildings away in front of the camera.
// Buildings are centred boxes whose front faces yaw. A legacy position
// inside one leaves in the direction of out.
export const buildings = [
  {
    kind: "coop",
    x: 56,
    z: -30.1,
    w: 1.7,
    d: 1.95,
    top: 3,
    yaw: 0,
    out: [1, 0],
  },
  {
    kind: "sty",
    x: 84,
    z: 30.1,
    w: 2.3,
    d: 1.95,
    top: 2.7,
    yaw: Math.PI,
    out: [1, 0],
  },
  {
    kind: "byre",
    x: 96.3,
    z: -26,
    w: 1.15,
    d: 2.8,
    top: 3.1,
    yaw: -Math.PI / 2,
    out: [1, 0],
  },
  {
    kind: "stable",
    x: 87.6,
    z: 0.4,
    w: 2.05,
    d: 2,
    top: 4.8,
    yaw: -Math.PI / 2,
    out: [-1, 0],
  },
  {
    kind: "cottage",
    x: 47.3,
    z: -21.7,
    w: 2.05,
    d: 1.95,
    top: 4.6,
    yaw: 0,
    out: [0, 1],
  },
  {
    kind: "cottage",
    x: 80.4,
    z: 0.5,
    w: 1.95,
    d: 1.95,
    top: 4.6,
    yaw: -Math.PI / 2,
    out: [-1, 0],
    variant: 1,
  },
];

export const orchard = [];
for (let i = 0; i < 4; i++)
  for (let j = 0; j < 3; j++)
    orchard.push({ x: 92.6 + i * 3.3, z: 4.4 + j * 3, r: 0.34 });

export const hives = [
  [69.7, 22],
  [71.9, 24.3],
  [69.7, 26.6],
  [71.9, 28.9],
].map(([x, z]) => ({ x, z, r: 0.42 }));
export const scarecrows = [
  { x: 83.5, z: -6.5, r: 0.2, yaw: Math.PI },
  { x: 100.2, z: -22.4, r: 0.2, yaw: 0 },
];
export const hayRolls = [
  { x: 63, z: -29.6, r: 0.78 },
  { x: 63, z: 29.6, r: 0.78 },
];

// Picture boards stand where each crop meets its lane.
export const boards = [
  { picture: "pumpkin", x: 79.9, z: -11.5, yaw: Math.PI },
  { picture: "carrot", x: 79.9, z: 11.5, yaw: 0 },
  { picture: "apple", x: 93.4, z: 11.9, yaw: 0 },
  { picture: "corn", x: 70.7, z: -18.4, yaw: 0 },
  { picture: "wheat", x: 100.2, z: -18.4, yaw: 0 },
  { picture: "honey", x: 69.4, z: 19.3, yaw: Math.PI },
].map((board) => ({ ...board, r: 0.13 }));

// Troughs sit against the fence, clear of the animals' wandering.
export const troughs = [
  { x: 51.5, z: -24, w: 0.3, d: 0.8 },
  { x: 88, z: -30.5, w: 1.1, d: 0.3 },
  { x: 48.5, z: 25, w: 0.3, d: 1 },
  { x: 80.8, z: 27.5, w: 0.9, d: 0.3 },
  { x: 102.5, z: -6, w: 0.3, d: 0.9 },
].map((trough) => ({ ...trough, low: true }));

// The four sides of a pen as centred rails, split around the gate.
export const penRails = pens.flatMap(({ x1, z1, x2, z2, gate }) => {
  const rails = [];
  for (const z of [z1, z2]) {
    const spans =
      z === gate.z
        ? [
            [x1, gate.x - gate.half],
            [gate.x + gate.half, x2],
          ]
        : [[x1, x2]];
    for (const [a, b] of spans)
      rails.push({ x: (a + b) / 2, z, w: (b - a) / 2, d: 0.09, low: true });
  }
  for (const x of [x1, x2])
    rails.push({ x, z: (z1 + z2) / 2, w: 0.09, d: (z2 - z1) / 2, low: true });
  return rails;
});

// Close the sliver between a pen and the outer fence. Nobody can squeeze
// in or jump there, and landing on it slides back into the pen.
const margins = penRails.flatMap((rail) => {
  const { x, z, w, d } = rail;
  const edge =
    w > d ? (z < 0 ? z - bounds.north : bounds.south - z) : bounds.east - x;
  if (edge > 1.5) return [];
  const half = (edge + 1.09) / 2;
  if (w < d) return { x: x - 0.09 + half, z, w: half, d, out: [-1, 0] };
  const side = Math.sign(z);
  return { x, z: z + side * (half - 0.09), w, d: half, out: [0, -side] };
});

export const lots = [
  ...troughs,
  ...penRails,
  ...margins,
  ...buildings,
  ...orchard,
  ...hives,
  ...scarecrows,
  ...hayRolls,
  ...boards,
  pond,
];

// Does the sightline from the courier's head to the camera cross a box
// between two heights?
export function hides({ x, z, w, d, low = 0, top }, p, camera) {
  const eye = (p.y || 0) + 1.4;
  let enter = 0,
    exit = 1;
  for (const [from, to, a, b] of [
    [p.x, camera.x, x - w, x + w],
    [p.z, camera.z, z - d, z + d],
    [eye, camera.y, low, top],
  ]) {
    const step = to - from;
    if (Math.abs(step) < 1e-8) {
      if (from < a || from > b) return false;
      continue;
    }
    enter = Math.max(enter, Math.min((a - from) / step, (b - from) / step));
    exit = Math.min(exit, Math.max((a - from) / step, (b - from) / step));
  }
  return enter <= exit;
}
